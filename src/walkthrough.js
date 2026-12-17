import { contributions } from './contributions.js';
import './walkthrough.css';

const sceneNames = ['Problem', 'What I changed', 'Result'];
const sceneDuration = 6800;
export const logoPath = (id) =>
  `${import.meta.env.BASE_URL}brands/${id === 'layer5' ? 'layer5.svg' : id + '.webp'}`;

export function mountWalkthrough(root) {
  root.innerHTML = `
    <nav class="contribution-picker" aria-label="Open-source organizations">
      ${contributions
        .map(
          (entry, index) => `
        <button class="org-option" type="button" data-org="${index}" aria-pressed="false" aria-controls="walkthrough-player">
          <img src="${logoPath(entry.id)}" alt="" width="32" height="32" loading="lazy" decoding="async">
          <span>${entry.name}</span>
        </button>
      `,
        )
        .join('')}
    </nav>
    <section class="walkthrough-player" id="walkthrough-player" aria-labelledby="walkthrough-title">
      <header class="walkthrough-header">
        <div>
          <div class="walkthrough-identity">
            <img class="walkthrough-logo" alt="" width="44" height="44">
            <div><p class="walkthrough-organization"></p><p class="micro walkthrough-area"></p></div>
          </div>
          <h3 id="walkthrough-title"></h3>
        </div>
        <span class="merge-count"></span>
      </header>
      <div class="walkthrough-scene">
        <div class="walkthrough-copy" aria-live="polite" aria-atomic="true">
          <p class="micro scene-kicker"></p><h4 class="scene-title"></h4><p class="scene-description"></p>
        </div>
        <ol class="scene-diagram" aria-hidden="true"></ol>
      </div>
      <div class="walkthrough-controls">
        <button class="scene-play" type="button"><span class="play-icon" aria-hidden="true"></span><span class="play-label">Play</span></button>
        <div class="scene-steps" role="group" aria-label="Choose a walkthrough step">
          ${sceneNames.map((name, index) => `<button type="button" data-scene="${index}" aria-pressed="false"><span>${name}</span></button>`).join('')}
        </div>
        <div class="scene-navigation">
          <button type="button" class="previous-scene" aria-label="Previous step">‹</button>
          <button type="button" class="next-scene" aria-label="Next step">›</button>
        </div>
      </div>
      <div class="walkthrough-sources"></div>
    </section>
  `;

  const panel = root.querySelector('.walkthrough-player');
  const stage = root.querySelector('.walkthrough-scene');
  const copy = root.querySelector('.walkthrough-copy');
  const options = [...root.querySelectorAll('[data-org]')];
  const stepButtons = [...root.querySelectorAll('[data-scene]')];
  const play = root.querySelector('.scene-play');
  const previous = root.querySelector('.previous-scene');
  const next = root.querySelector('.next-scene');
  let org = 0;
  let scene = 0;
  let timer = null;
  let playing = false;
  let elapsed = 0;
  let started;
  panel.style.setProperty('--scene-duration', sceneDuration + 'ms');

  function updatePlayback(active) {
    if (playing && !active) elapsed = Math.min(sceneDuration, performance.now() - started + elapsed);
    playing = active;
    clearTimeout(timer);
    play.classList.toggle('playing', active);
    play.querySelector('.play-label').textContent = active ? 'Pause' : 'Play';
    panel.classList.toggle('playing', active);
    if (active) {
      panel.style.setProperty('--elapsed', -elapsed + 'ms');
      started = performance.now();
      timer = setTimeout(() => {
        if (scene === sceneNames.length - 1) updatePlayback(false);
        else showScene(scene + 1);
      }, sceneDuration - elapsed);
    }
  }

  function showScene(index) {
    scene = index;
    elapsed = 0;
    const entry = contributions[org];
    const [title, description] = entry.steps[index];
    stage.dataset.step = index;
    copy.querySelector('.scene-kicker').textContent = sceneNames[index];
    copy.querySelector('.scene-title').textContent = title;
    copy.querySelector('.scene-description').textContent = description;
    const diagram = stage.querySelector('.scene-diagram');
    diagram.innerHTML = entry.steps
      .map(
        ([label], step) => `
      <li class="${step === index ? 'current' : ''}">
        <span class="diagram-mark"></span><div><span class="micro">${sceneNames[step]}</span><strong>${label}</strong></div>
      </li>`,
      )
      .join('');
    stepButtons.forEach((button, step) => button.setAttribute('aria-pressed', String(step === index)));
    previous.disabled = index === 0;
    next.disabled = index === sceneNames.length - 1;
    if (typeof copy.animate === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      copy.getAnimations().forEach((animation) => animation.cancel());
      copy.animate(
        [
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 280, easing: 'ease-out' },
      );
    }
    updatePlayback(playing);
  }

  function selectOrg(index) {
    updatePlayback(false);
    org = index;
    const entry = contributions[index];
    options.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
    panel.querySelector('.walkthrough-logo').src = logoPath(entry.id);
    panel.querySelector('.walkthrough-organization').textContent = entry.name;
    panel.querySelector('.walkthrough-area').textContent = entry.area;
    panel.querySelector('#walkthrough-title').textContent = entry.title;
    panel.querySelector('.merge-count').textContent = entry.kind;
    const sources = panel.querySelector('.walkthrough-sources');
    sources.replaceChildren();
    for (const [url, label] of [
      [entry.source, entry.sourceLabel ?? 'Upstream repository'],
      [entry.extraSource, entry.extraLabel],
    ]) {
      if (!url) continue;
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = label;
      sources.append(link);
    }
    showScene(0);
  }

  function selectScene(index) {
    updatePlayback(false);
    showScene(index);
  }

  options.forEach((button, index) => button.addEventListener('click', () => selectOrg(index)));
  stepButtons.forEach((button, index) => button.addEventListener('click', () => selectScene(index)));
  previous.addEventListener('click', () => selectScene(scene - 1));
  next.addEventListener('click', () => selectScene(scene + 1));
  play.addEventListener('click', () => {
    if (!playing && elapsed >= sceneDuration) showScene(0);
    updatePlayback(!playing);
  });

  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && playing) updatePlayback(false);
  }).observe(panel);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) updatePlayback(false);
  });

  selectOrg(0);

  return (id) => {
    const index = contributions.findIndex((entry) => entry.id === id);
    if (index < 0) return;
    selectOrg(index);
    return panel;
  };
}

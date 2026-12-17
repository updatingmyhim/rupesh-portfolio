import { contributions } from './contributions.js';
import { upstream } from './upstream.js';
import { orgPlaces, locationText, locationMark } from './places.js';
import { diagram } from './diagrams.js';
import './walkthrough.css';

const sceneNames = ['Problem', 'What I changed', 'Result'];
const sceneDuration = 6800;
export const logoPath = (id) =>
  `${import.meta.env.BASE_URL}brands/${id === 'layer5' ? 'layer5.svg' : id + '.webp'}`;

export function mountWalkthrough(root) {
  root.innerHTML = `
    <nav class="contribution-picker" aria-label="Open-source organizations">
      <select class="location-filter" aria-label="Filter organizations by country">
        <option value="all">All locations (${contributions.length})</option>
        ${[...new Map(contributions.flatMap((e) => orgPlaces(e.id).map((p) => [p.code, p.name])))]
          .sort((a, b) => a[1].localeCompare(b[1]))
          .map(([code, name]) => `<option value="${code}">${name}</option>`)
          .join('')}
      </select>
      <div class="org-list" id="org-list">
      ${contributions
        .map(
          (entry, index) => `
        <button class="org-option" type="button" data-org="${index}" aria-label="${entry.name}" aria-describedby="bases-${entry.id}" aria-pressed="false" aria-controls="walkthrough-player">
          <img src="${logoPath(entry.id)}" alt="" width="32" height="32" loading="lazy" decoding="async">
          <span class="org-label">${entry.name}<span class="base-tags" id="bases-${entry.id}">${locationText(entry.id, 'merge', true)}</span></span>
        </button>
      `,
        )
        .join('')}
      </div>
      <button type="button" class="toggle-org-list" aria-expanded="false" aria-controls="org-list"></button>
    </nav>
    <section class="walkthrough-player" id="walkthrough-player" aria-labelledby="walkthrough-title">
      <div class="highlight-track" hidden>
        <span aria-live="polite"></span>
        <button type="button">End highlights</button>
      </div>
      <header class="walkthrough-header">
        <div>
          <div class="walkthrough-identity">
            <img class="walkthrough-logo" alt="" width="44" height="44">
            <div><p class="walkthrough-organization"></p><div class="walkthrough-locations"></div></div>
          </div>
          <h3 id="walkthrough-title"></h3>
          <p class="micro walkthrough-area"></p>
        </div>
        <span class="merge-count"></span>
      </header>
      <div class="walkthrough-scene">
        <div class="walkthrough-copy" aria-live="polite" aria-atomic="true">
          <p class="micro scene-kicker"></p><h4 class="scene-title"></h4><p class="scene-description"></p>
        </div>
        <div class="scene-visual" aria-hidden="true"></div>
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
      <div class="evidence">
        <div class="evidence-caption">
          <span><i data-lucide="github"></i><span class="evidence-label"></span></span>
          <a class="case-permalink" aria-label="Link to this contribution"><i data-lucide="link"></i> Permalink</a>
        </div>
        <div class="walkthrough-sources"></div>
      </div>
    </section>
  `;

  const panel = root.querySelector('.walkthrough-player');
  const filter = root.querySelector('.location-filter');
  const stage = root.querySelector('.walkthrough-scene');
  const copy = root.querySelector('.walkthrough-copy');
  const options = [...root.querySelectorAll('[data-org]')];
  const stepButtons = [...root.querySelectorAll('[data-scene]')];
  const play = root.querySelector('.scene-play');
  const previous = root.querySelector('.previous-scene');
  const next = root.querySelector('.next-scene');
  const track = panel.querySelector('.highlight-track');
  const featured = [...document.querySelectorAll('[data-feature]')];
  const highlights = featured.map((button) =>
    contributions.findIndex((e) => e.id === button.dataset.feature),
  );
  let highlight = -1;
  let org = -1;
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
        if (scene < sceneNames.length - 1) showScene(scene + 1);
        else if (highlight >= 0 && highlight < highlights.length - 1) startHighlight(highlight + 1);
        else {
          updatePlayback(false);
          elapsed = sceneDuration;
        }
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
    stage.querySelector('.scene-visual').innerHTML = diagram(entry.id, index);
    stepButtons.forEach((button, step) => button.setAttribute('aria-pressed', String(step === index)));
    previous.disabled = index === 0 && highlight <= 0;
    next.disabled = index === sceneNames.length - 1 && (highlight < 0 || highlight === highlights.length - 1);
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

  function selectOrg(index, position = -1, step = 0) {
    updatePlayback(false);
    const entry = contributions[index];
    if (org !== -1 && location.hash.startsWith('#oss-') && location.hash !== '#oss-' + entry.id)
      history.replaceState(null, '', '#oss-' + entry.id);
    org = index;
    highlight = position;
    track.hidden = position < 0;
    track.querySelector('span').textContent =
      position < 0 ? '' : 'Highlight ' + (position + 1) + ' of ' + highlights.length;
    if (options[index].hidden) {
      filter.value = 'all';
      options.forEach((button) => (button.hidden = false));
    }
    sizeList(false);
    options.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
    panel.querySelector('.walkthrough-locations').innerHTML = orgPlaces(entry.id)
      .map((place) => {
        const base = place.entries.find((e) => e.id === entry.id);
        const details =
          place.code === 'GL' ? 'No confirmed country base' : base.note.split(' · ').slice(0, -1).join(' · ');
        return `<button data-base="${place.code}" title="${details}" aria-label="Explore ${place.name} on the globe" aria-haspopup="dialog">${locationMark(place)}${place.name}</button>`;
      })
      .join('');
    panel.querySelector('.case-permalink').href = '#oss-' + entry.id;
    const heroLogo = panel.querySelector('.walkthrough-logo');
    if (heroLogo.getAttribute('src') !== logoPath(entry.id)) {
      heroLogo.src = logoPath(entry.id);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        heroLogo.getAnimations().forEach((animation) => animation.cancel());
        heroLogo.animate(
          [{ transform: 'perspective(140px) rotateY(65deg) rotateZ(-14deg)', opacity: 0.25 }, {}],
          { duration: 400, easing: 'ease-out' },
        );
      }
    }
    panel.querySelector('.walkthrough-organization').textContent = entry.name;
    panel.querySelector('.walkthrough-area').textContent = entry.area;
    panel.querySelector('#walkthrough-title').textContent = entry.title;
    panel.querySelector('.merge-count').textContent = entry.kind;
    const sources = panel.querySelector('.walkthrough-sources');
    sources.replaceChildren();
    const changes = upstream[entry.id];
    panel.querySelector('.evidence-label').textContent = changes
      ? 'View the code on GitHub'
      : 'Project on GitHub';
    const links = changes || [[entry.name + ' repository', entry.source]];
    for (const [label, url] of links) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      const detail = document.createElement('span');
      detail.textContent = label;
      link.append(detail);
      if (changes) {
        const hash = document.createElement('code');
        hash.textContent = url.split('/').at(-1).slice(0, 7);
        link.append(hash);
      }
      sources.append(link);
    }
    showScene(step);
  }

  function selectScene(index) {
    updatePlayback(false);
    if (index >= 0 && index < sceneNames.length) showScene(index);
    else if (highlight >= 0) {
      const target = highlight + (index < 0 ? -1 : 1);
      if (highlights[target] === undefined) return;
      selectOrg(highlights[target], target, index < 0 ? sceneNames.length - 1 : 0);
      revealOrg(org);
    }
  }

  const orgList = root.querySelector('.org-list');
  const expand = root.querySelector('.toggle-org-list');
  function sizeList(expanded) {
    const count = options.filter((button) => !button.hidden).length;
    expand.hidden = count <= 6;
    expand.setAttribute('aria-expanded', String(expanded));
    expand.textContent = expanded ? 'Show fewer' : 'Show all ' + count + ' organizations';
    orgList.classList.toggle('expanded', expanded);
  }
  expand.addEventListener('click', () => {
    const expanded = expand.getAttribute('aria-expanded') !== 'true';
    sizeList(expanded);
    if (!expanded) {
      revealOrg(org);
      filter.scrollIntoView({ block: 'nearest' });
    }
  });
  function revealOrg(index) {
    const el = options[index];
    const bottom = el.offsetTop + el.offsetHeight;
    if (el.offsetTop < orgList.scrollTop || bottom > orgList.scrollTop + orgList.clientHeight)
      orgList.scrollTop = el.offsetTop - orgList.clientHeight / 2 + el.offsetHeight / 2;
  }
  function jump(index, step = 0) {
    if (index < 0) return;
    selectOrg(index, -1, step);
    revealOrg(index);
    panel.scrollIntoView({ block: panel.offsetHeight > innerHeight ? 'start' : 'center' });
  }
  function openHash() {
    if (!location.hash.startsWith('#oss-')) return;
    jump(contributions.findIndex((entry) => '#oss-' + entry.id === location.hash));
  }
  // Repeating an existing fragment doesn't dispatch another hashchange.
  document.querySelectorAll('.medallion').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (link.hash !== location.hash || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      openHash();
    });
  });
  window.addEventListener('hashchange', openHash);
  if (location.hash.startsWith('#oss-')) requestAnimationFrame(openHash);

  filter.addEventListener('change', () => {
    options.forEach((button, i) => {
      button.hidden =
        filter.value !== 'all' && !orgPlaces(contributions[i].id).some((p) => p.code === filter.value);
    });
    orgList.scrollTop = 0;
    selectOrg(options.findIndex((button) => !button.hidden));
  });
  featured.forEach((button, index) => {
    button.addEventListener('click', () => jump(highlights[index], 2));
  });
  function startHighlight(position) {
    selectOrg(highlights[position], position);
    revealOrg(org);
    updatePlayback(true);
  }
  document.getElementById('start-highlights').addEventListener('click', () => {
    startHighlight(0);
    play.focus({ preventScroll: true });
    panel.scrollIntoView({ block: panel.offsetHeight > innerHeight ? 'start' : 'center' });
  });
  track.querySelector('button').addEventListener('click', () => {
    selectOrg(org, -1, scene);
    play.focus({ preventScroll: true });
  });
  document.querySelector('.map-dialog').addEventListener('beforetoggle', (event) => {
    if (event.newState === 'open' && playing) updatePlayback(false);
  });
  options.forEach((button, index) =>
    button.addEventListener('click', () => {
      selectOrg(index);
      revealOrg(index);
      if (matchMedia('(max-width: 820px)').matches || panel.getBoundingClientRect().top < -100)
        panel.scrollIntoView({ block: 'start' });
    }),
  );
  stepButtons.forEach((button, index) => button.addEventListener('click', () => selectScene(index)));
  previous.addEventListener('click', () => selectScene(scene - 1));
  next.addEventListener('click', () => selectScene(scene + 1));
  play.addEventListener('click', () => {
    if (!playing && elapsed >= sceneDuration) {
      if (highlight >= 0) return startHighlight(0);
      showScene(0);
    }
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
    revealOrg(index);
    return panel;
  };
}

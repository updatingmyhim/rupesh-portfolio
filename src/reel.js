import { projects } from './content.js';
import { paint } from './visuals.js';
import './reel.css';

const secondsPerProject = 6;
const duration = projects.length * secondsPerProject;
const stamp = (seconds) => '0:' + String(Math.floor(seconds)).padStart(2, '0');

export function setupReel(viewProject) {
  const dialog = document.querySelector('.reel');
  const frame = dialog.querySelector('.reel-frame');
  const play = dialog.querySelector('[data-play]');
  const previous = dialog.querySelector('[data-previous]');
  const next = dialog.querySelector('[data-next]');
  const range = dialog.querySelector('input');
  const clock = dialog.querySelector('.timestamp');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let position = 0;
  let index = -1;
  let playing = false;
  let origin;
  let animation;
  let lastPaint = 0;

  document.querySelector('.duration').textContent = stamp(duration);
  range.max = duration;
  frame.innerHTML = `
    <div class="reel-text">
      <p class="micro"></p>
      <h2></h2>
      <p class="reel-summary"></p>
      <div class="reel-steps"></div>
    </div>
    <div class="reel-art"><canvas width="1500" height="960" aria-hidden="true"></canvas></div>
  `;
  const canvas = frame.querySelector('canvas');
  const steps = frame.querySelector('.reel-steps');

  function draw() {
    const current = Math.min(projects.length - 1, Math.floor(position / secondsPerProject));
    const project = projects[current];
    if (current !== index) {
      index = current;
      frame.querySelector('.micro').textContent = project.category;
      frame.querySelector('h2').textContent = project.name;
      frame.querySelector('.reel-summary').textContent = project.summary;
      steps.innerHTML = project.diagram.map((step) => `<span>${step}</span>`).join('');
      frame.dataset.theme = project.theme;
      previous.disabled = index === 0;
      next.disabled = index === projects.length - 1;
    }

    const phase = position / secondsPerProject - index;
    const beat = Math.min(2, Math.floor(phase * 3));
    for (const [i, step] of [...steps.children].entries()) step.classList.toggle('lit', i <= beat);

    const transition = Math.min(1, phase * 15);
    frame.style.opacity = reduced.matches || !playing ? 1 : 0.4 + 0.6 * transition;
    frame.style.setProperty('--camera', reduced.matches ? 1 : 1 + 0.05 * phase);
    paint(canvas, project.theme, reduced.matches ? [0.11, 0.5, 0.9][beat] : phase);
    range.value = position;
    range.style.setProperty('--progress', (100 * position) / duration + '%');
    clock.textContent = stamp(position) + ' / ' + stamp(duration);
    range.setAttribute('aria-valuetext', stamp(position) + ', ' + project.name);
  }

  function tick(now) {
    position = Math.min(duration, Math.max(0, (now - origin) / 1000));
    if (position >= duration) {
      setPlaying(false);
      return;
    }
    if (now - lastPaint >= 1000 / 30) {
      draw();
      lastPaint = now;
    }
    animation = requestAnimationFrame(tick);
  }

  function setPlaying(active) {
    cancelAnimationFrame(animation);
    if (active && position === duration) position = 0;
    playing = active;
    const action = playing ? 'Pause' : position === duration ? 'Replay' : 'Play';
    play.dataset.action = action;
    play.setAttribute('aria-label', action + ' showreel');
    draw();
    if (active) {
      origin = performance.now() - position * 1000;
      animation = requestAnimationFrame(tick);
    }
  }

  function seek(seconds) {
    position = Math.min(duration, Math.max(0, seconds));
    setPlaying(playing && position < duration);
  }

  range.addEventListener('input', () => seek(range.valueAsNumber));
  previous.addEventListener('click', () => seek((index - 1) * secondsPerProject));
  next.addEventListener('click', () => seek((index + 1) * secondsPerProject));
  play.addEventListener('click', () => setPlaying(!playing));
  dialog.addEventListener('keydown', (event) => {
    if (event.target === range) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      seek(position + (event.key === 'ArrowLeft' ? -2 : 2));
    }
  });
  dialog.querySelector('.details-link').addEventListener('click', () => {
    dialog.close();
    viewProject(index);
  });
  document.querySelectorAll('#start-reel, #work-reel').forEach((button) => {
    button.addEventListener('click', () => {
      position = 0;
      dialog.showModal();
      setPlaying(true);
      play.focus({ preventScroll: true });
    });
  });
  dialog.addEventListener('close', () => {
    playing = false;
    cancelAnimationFrame(animation);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) setPlaying(false);
  });
}

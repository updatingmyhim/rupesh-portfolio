import './style.css';
import './atlas.css';
import {
  createIcons,
  ArrowUp,
  CirclePlay,
  FileText,
  Github,
  Linkedin,
  Layers,
  Mail,
  Menu,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  X,
} from 'lucide';
import { projects, experiences, skills } from './content.js';
import { mountWalkthrough } from './walkthrough.js';
import { createCovers } from './visuals.js';
import { setupReel } from './reel.js';

const timeInChennai = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
});
const clock = document.querySelector('#local-time');
function updateTime() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = timeInChennai.format(now) + ' IST';
}
updateTime();
setInterval(updateTime, 10000);

document.querySelector('#project-list').innerHTML = projects
  .map(
    (project, index) => `
  <article class="project">
    <button class="project-open" type="button" data-project="${index}" aria-haspopup="dialog" aria-label="Explore ${project.name}">
      <div class="project-art" aria-hidden="true">
        <canvas width="1500" height="960" data-theme="${project.theme}"></canvas>
      </div>
      <div class="project-caption">
        <h3>${project.name}</h3>
        <p class="project-category">${project.category
          .split(' · ')
          .map((category) => `<span>${category}</span>`)
          .join('')}</p>
        <span class="project-icon"><i data-lucide="plus"></i></span>
      </div>
    </button>
  </article>
`,
  )
  .join('');

document.querySelector('#experience-list').innerHTML = experiences
  .map(
    (experience) => `
  <article>
    <p class="micro">${experience.date} · ${experience.place}</p>
    <h3>${experience.organization}</h3>
    <p class="role">${experience.role}</p>
    <p>${experience.text}</p>
  </article>
`,
  )
  .join('');
document.querySelector('#skill-list').innerHTML = skills.map((skill) => `<span>${skill}</span>`).join('');
mountWalkthrough(document.querySelector('#contribution-list'));
createIcons({
  icons: {
    ArrowUp,
    CirclePlay,
    FileText,
    Github,
    Linkedin,
    Layers,
    Mail,
    Menu,
    Pause,
    Play,
    Plus,
    RotateCcw,
    SkipBack,
    SkipForward,
    X,
  },
  attrs: { 'aria-hidden': 'true' },
});
createCovers();

const projectDialog = document.querySelector('.case-dialog');
function viewProject(index) {
  const project = projects[index];
  projectDialog.querySelector('#case-category').textContent = project.category;
  projectDialog.querySelector('#case-title').textContent = project.name;
  projectDialog.querySelector('#case-summary').textContent = project.summary;
  projectDialog.querySelector('#case-metrics').innerHTML = project.metrics
    .map(([value, label]) => `<div><strong>${value}</strong><span>${label}</span></div>`)
    .join('');
  projectDialog.querySelector('#case-details').innerHTML = project.details
    .map((detail) => `<li>${detail}</li>`)
    .join('');
  projectDialog.querySelector('#case-link').href = project.url;
  projectDialog.showModal();
  projectDialog.scrollTop = 0;
}

document.querySelectorAll('[data-project]').forEach((button) => {
  button.addEventListener('click', () => viewProject(Number(button.dataset.project)));
});
setupReel(viewProject);

const map = document.querySelector('.map-dialog');
let atlasRequested = false;
document.querySelector('.map-open').addEventListener('click', () => {
  map.showModal();
  if (atlasRequested) return;
  atlasRequested = true;
  import('./atlas.js')
    .then(({ createAtlas }) => createAtlas(map.querySelector('.atlas-stage')))
    .catch(() => {
      atlasRequested = false;
    });
});
map.querySelectorAll('.map-pin').forEach((pin) => {
  pin.addEventListener('click', () => map.close());
});
for (const dialog of [projectDialog, map]) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const header = document.querySelector('.header');
const toggle = header.querySelector('.menu-toggle');
function menu(open) {
  header.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => menu(!header.classList.contains('is-open')));
document.addEventListener('click', (event) => {
  if (!toggle.contains(event.target)) menu(false);
});
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('is-open')) {
    menu(false);
    toggle.focus();
  }
});
header.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) menu(false);
});

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const landscape = document.querySelector('.landscape');
const railLinks = [...document.querySelectorAll('.rail nav a')];
const sections = railLinks.map((link) => document.querySelector(link.hash));
let currentSection = 0;

function highlightSection() {
  const index = Math.max(
    0,
    sections.findLastIndex((section) => section.getBoundingClientRect().top <= innerHeight * 0.4),
  );
  if (currentSection !== index) {
    railLinks[currentSection].removeAttribute('aria-current');
    railLinks[index].setAttribute('aria-current', 'location');
    currentSection = index;
  }
}
function drift() {
  const offset = reduce.matches ? 0 : Math.min(window.scrollY, innerHeight) * 0.19;
  if (landscape.style.getPropertyValue('--drift') !== offset + 'px') {
    landscape.style.setProperty('--drift', offset + 'px');
  }
  highlightSection();
}
window.addEventListener('scroll', drift, { passive: true });
window.addEventListener('resize', drift);
reduce.addEventListener('change', drift);
drift();

const reveals = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('waiting');
      reveals.unobserve(entry.target);
    }
  },
  { rootMargin: '0px 0px 20px' },
);
document.querySelectorAll('.project, .orbit, .timeline article, .bio-grid article').forEach((element) => {
  element.classList.add('waiting');
  reveals.observe(element);
});

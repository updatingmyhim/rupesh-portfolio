import './style.css';
import './atlas.css';
import { mountFlight } from './flight.js';
import './flight.css';
import './sections.css';
import './journey.css';
import {
  createIcons,
  ArrowUp,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  Copy,
  Download,
  Link,
  MapPin,
  Maximize2,
  QrCode,
  CirclePlay,
  FileText,
  Github,
  Linkedin,
  Earth,
  Move,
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
import { projects } from './content.js';
import { mountWalkthrough } from './walkthrough.js';
import { setupGlobe } from './globe-menu.js';
import { setupReel } from './reel.js';
import { mountFolders } from './folders.js';
import { mountExperience } from './experience.js';
import { mountJourney } from './journey-view.js';
import { mountRatings } from './ratings-view.js';
import { mountAlbum } from './album.js';
import { mountCards } from './card.js';
import { mountBadges } from './badge.js';
import { mountTerrain } from './terrain.js';
import { mountViewer } from './viewer.js';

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

const openContribution = mountWalkthrough(document.querySelector('#contribution-list'));
createIcons({
  icons: {
    ArrowUp,
    ArrowDownRight,
    ArrowLeft,
    ArrowRight,
    Copy,
    Download,
    Link,
    MapPin,
    Maximize2,
    QrCode,
    CirclePlay,
    FileText,
    Github,
    Linkedin,
    Earth,
    Move,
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
mountFlight();
const openViewer = mountViewer();
mountFolders(openViewer);
mountExperience();
mountJourney();
mountRatings();
mountAlbum(openViewer);
mountCards();
mountBadges();
mountTerrain();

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
setupGlobe(map, openContribution, viewProject);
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

// The rail appears twice, before and after the full-width Journey section.
const railLinks = [...document.querySelectorAll('.rail nav a')];
const sections = [...new Set(railLinks.map((link) => link.hash))]
  .map((hash) => document.querySelector(hash))
  .filter(Boolean);
let currentSection;

function highlightSection() {
  const section =
    sections.findLast((section) => section.getBoundingClientRect().top <= innerHeight * 0.4) || sections[0];
  if (currentSection === section) return;
  currentSection = section;
  for (const link of railLinks) {
    if (link.hash === '#' + section.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);
highlightSection();

const toTop = document.querySelector('.to-top');
let lastY = scrollY;
// Shows on the way up, so it never covers text while someone reads down.
addEventListener(
  'scroll',
  () => {
    if (Math.abs(scrollY - lastY) < 6) return;
    const footer = document.querySelector('.footer').getBoundingClientRect().top;
    toTop.classList.toggle('is-visible', scrollY < lastY && scrollY > innerHeight * 1.5 && footer > innerHeight);
    lastY = scrollY;
  },
  { passive: true },
);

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
document.querySelectorAll('.orbit, .timeline article, .bio-grid article, .beyond-grid article').forEach((element) => {
  element.classList.add('waiting');
  reveals.observe(element);
});

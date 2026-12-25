import { projects } from './content.js';
import { develop, ready, whenSeen } from './halftone.js';
import { playScene } from './visuals.js';

const base = import.meta.env.BASE_URL;
const ZOOM = 2.1;

export function mountFolders(openViewer) {
  const list = document.querySelector('.folders');
  const folders = [...list.querySelectorAll('.folder')];

  // Stuck folders report their stuck position, so work out where each one
  // rests in the document instead of asking the browser to scroll to it.
  function goTo(index, behavior) {
    const folder = folders[index];
    const style = getComputedStyle(folder);
    if (style.position !== 'sticky') return folder.scrollIntoView({ behavior });
    const step = folder.offsetHeight + parseFloat(style.marginBottom);
    const top = list.getBoundingClientRect().top + scrollY + index * step - parseFloat(style.top);
    scrollTo({ top: top + 2, behavior });
  }
  list.addEventListener('click', (event) => {
    const tab = event.target.closest('.folder-tab');
    if (!tab) return;
    event.preventDefault();
    history.replaceState(null, '', tab.hash);
    goTo(Number(tab.dataset.folder));
  });
  const linked = folders.findIndex((folder) => '#' + folder.id === location.hash);
  if (linked >= 0) addEventListener('load', () => goTo(linked, 'instant'));
  // Tabbing into a covered folder brings it to the front.
  folders.forEach((folder, i) =>
    folder.querySelector('.folder-body').addEventListener('focusin', (event) => {
      if (event.target.matches(':focus-visible')) goTo(i, 'instant');
    }),
  );

  for (const view of list.querySelectorAll('.folder-view')) {
    const project = projects[view.dataset.shots];
    const image = view.querySelector('.shot-image');
    const screen = view.querySelector('.halftone');
    const art = view.querySelector('.project-art');
    const scene = art.querySelector('canvas');
    const open = view.querySelector('.shot-open');
    const lens = view.querySelector('.lens');
    const caption = view.querySelector('.shot-caption');
    const shot = view.querySelector('.shot');
    const buttons = [...view.querySelectorAll('[data-shot]')];
    let current = 0;
    let stop = () => {};

    const print = (duration) =>
      develop(screen, image, { ink: project.folder.accent, paper: '#fff', duration });
    whenSeen(shot, () => ready(image).then(() => print(1100)), 0.45);

    async function show(key) {
      current = key;
      stop();
      buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.shot === String(key))));
      const animated = key === 'scene';
      art.hidden = !animated;
      open.hidden = animated;
      if (animated) {
        caption.textContent = project.diagram.join(', then ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
        stop = playScene(scene);
        return;
      }
      const { file, caption: text } = project.shots[key];
      caption.textContent = text;
      image.alt = project.name + ': ' + text;
      image.srcset = `${base}work/${file}-800.webp 800w, ${base}work/${file}.webp 1600w`;
      image.src = `${base}work/${file}-800.webp`;
      lens.style.backgroundImage = '';
      await ready(image);
      if (current === key) print(520);
    }
    buttons.forEach((button) =>
      button.addEventListener('click', () => show(button.dataset.shot === 'scene' ? 'scene' : Number(button.dataset.shot))),
    );

    open.addEventListener('click', () =>
      openViewer(
        project.shots.map((item) => ({
          src: `${base}work/${item.file}.webp`,
          alt: project.name + ': ' + item.caption,
          caption: `${project.name}. ${item.caption}.`,
          width: 1600,
          height: 1000,
        })),
        current,
      ),
    );
    open.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const rect = shot.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (!lens.style.backgroundImage)
        lens.style.backgroundImage = `url("${base}work/${project.shots[current].file}.webp")`;
      const r = lens.offsetWidth / 2;
      lens.style.backgroundSize = `${rect.width * ZOOM}px ${rect.height * ZOOM}px`;
      lens.style.backgroundPosition = `${r - x * ZOOM}px ${r - y * ZOOM}px`;
      lens.style.transform = `translate(${x - r}px, ${y - r}px)`;
      shot.classList.add('is-looking');
    });
    open.addEventListener('pointerleave', () => shot.classList.remove('is-looking'));
  }
}

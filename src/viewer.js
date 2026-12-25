import { photos } from './photos.js';

const base = import.meta.env.BASE_URL;
const library = photos.map((photo) => ({
  src: base + photo.src,
  alt: photo.alt,
  caption: photo.caption,
  width: photo.width,
  height: photo.height,
}));

export function mountViewer() {
  const dialog = document.querySelector('.viewer');
  const image = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  const count = dialog.querySelector('output');
  const controls = dialog.querySelector('.viewer-controls');
  let items = [];
  let index = 0;

  function show(next) {
    index = (next + items.length) % items.length;
    const item = items[index];
    image.removeAttribute('src');
    image.width = item.width;
    image.height = item.height;
    image.src = item.src;
    image.alt = item.alt;
    caption.textContent = item.caption;
    count.textContent = `${index + 1} of ${items.length}`;
  }
  function open(list, start = 0) {
    items = list;
    controls.hidden = items.length < 2;
    show(start);
    dialog.showModal();
  }
  dialog.addEventListener('click', (event) => {
    const step = event.target.closest('[data-step]');
    if (step) show(index + Number(step.dataset.step));
    else if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (items.length < 2) return;
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  let down = 0;
  dialog.addEventListener('pointerdown', (event) => (down = event.clientX));
  dialog.addEventListener('pointerup', (event) => {
    const moved = event.clientX - down;
    if (event.pointerType === 'touch' && Math.abs(moved) > 50 && items.length > 1) show(index - Math.sign(moved));
  });
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-view]');
    if (button)
      open(
        library,
        photos.findIndex((photo) => photo.id === button.dataset.view),
      );
  });
  return (list, start) => open(list || library, start);
}

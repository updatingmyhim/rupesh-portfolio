import { calm, develop, ready, whenSeen } from './halftone.js';

export function mountExperience() {
  // Drawings arrive in pieces and assemble. After that, a tap takes them apart.
  for (const button of document.querySelectorAll('.iso')) {
    if (!calm.matches) {
      button.classList.add('is-open');
      whenSeen(button, () => setTimeout(() => button.classList.remove('is-open'), 260), 0.5);
    }
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(open));
      button.classList.toggle('is-open', open);
    });
  }

  for (const photo of document.querySelectorAll('[data-halftone]')) {
    const image = photo.querySelector('img');
    const canvas = document.createElement('canvas');
    canvas.className = 'halftone';
    canvas.setAttribute('aria-hidden', 'true');
    image.after(canvas);
    whenSeen(photo, () => ready(image).then(() => develop(canvas, image, { ink: '#17304c', duration: 1500 })));
  }
}

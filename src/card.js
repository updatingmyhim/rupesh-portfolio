const still = matchMedia('(prefers-reduced-motion: reduce)');

export function mountCards({ showCode = false } = {}) {
  for (const card of document.querySelectorAll('.contact-card')) {
    const scene = card.querySelector('.card-scene');
    const front = card.querySelector('.card-front');
    const back = card.querySelector('.card-back');
    const flip = card.querySelector('[data-card="flip"]');
    const copy = card.querySelector('[data-card="copy"]');
    const url = card.dataset.url;

    function turn(open) {
      card.classList.toggle('is-flipped', open);
      flip.setAttribute('aria-pressed', String(open));
      flip.querySelector('span').textContent = open ? 'Show card' : 'Show QR code';
      front.setAttribute('aria-hidden', String(open));
      back.setAttribute('aria-hidden', String(!open));
    }
    flip.addEventListener('click', () => turn(!card.classList.contains('is-flipped')));
    scene.addEventListener('click', () => turn(!card.classList.contains('is-flipped')));
    turn(showCode);

    // The front leans toward the pointer. The code always stays flat to scan.
    scene.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || still.matches || card.classList.contains('is-flipped')) return;
      const box = scene.getBoundingClientRect();
      scene.style.setProperty('--ry', ((event.clientX - box.left) / box.width - 0.5) * 12 + 'deg');
      scene.style.setProperty('--rx', (0.5 - (event.clientY - box.top) / box.height) * 9 + 'deg');
    });
    scene.addEventListener('pointerleave', () => {
      scene.style.removeProperty('--rx');
      scene.style.removeProperty('--ry');
    });

    let reset;
    copy.addEventListener('click', async () => {
      const text = copy.querySelector('span');
      try {
        await navigator.clipboard.writeText(url);
        text.textContent = 'Link copied';
      } catch {
        text.textContent = url.replace('https://www.', '');
      }
      clearTimeout(reset);
      reset = setTimeout(() => (text.textContent = 'Copy link'), 4000);
    });

    card.querySelector('[data-card="save"]').addEventListener('click', () => {
      const svg = card.querySelector('.qr');
      const [, , box] = svg.getAttribute('viewBox').split(' ').map(Number);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = box * 32;
      const ctx = canvas.getContext('2d');
      ctx.scale(32, 32);
      for (const path of svg.querySelectorAll('path')) {
        ctx.fillStyle = path.getAttribute('fill');
        ctx.fill(new Path2D(path.getAttribute('d')));
      }
      canvas.toBlob((blob) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'rupesh-kumar-linkedin-qr.png';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      });
    });
  }
}

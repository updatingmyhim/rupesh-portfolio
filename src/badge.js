const still = matchMedia('(prefers-reduced-motion: reduce)');

// Drag to turn a badge, or press it to flip. It always settles on a flat side.
export function mountBadges() {
  for (const badge of document.querySelectorAll('[data-badge]')) {
    const card = badge.querySelector('.badge-card');
    const spin = badge.querySelector('.badge-spin');
    const hint = badge.closest('.pass-slot')?.querySelector('[data-turn-badge]');
    let angle = 0;
    let speed = 0;
    let goal = 0;
    let frame = 0;
    let last = 0;
    let drag = null;
    let dragged = false;

    const paint = () => (spin.style.transform = `rotateY(${angle.toFixed(2)}deg)`);

    function settle(next) {
      goal = next;
      const back = Math.abs(Math.round(goal / 180)) % 2 === 1;
      badge.dataset.side = back ? 'back' : 'front';
      card.setAttribute('aria-label', (back ? card.dataset.back : card.dataset.front) + ' Turn it over.');
      if (still.matches) {
        angle = goal;
        speed = 0;
        paint();
        return;
      }
      last = performance.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(step);
    }

    function step(now) {
      const time = Math.min((now - last) / 1000, 0.032);
      last = now;
      speed += ((goal - angle) * 62 - speed * 9) * time;
      angle += speed * time;
      if (Math.abs(goal - angle) < 0.05 && Math.abs(speed) < 0.5) {
        angle = goal;
        speed = 0;
      } else frame = requestAnimationFrame(step);
      paint();
    }

    const flip = () => settle(goal + 180);

    card.addEventListener('pointerdown', (event) => {
      if (event.button) return;
      cancelAnimationFrame(frame);
      drag = { x: event.clientX, from: angle, at: event.timeStamp, moved: false };
      dragged = false;
      card.setPointerCapture(event.pointerId);
    });
    card.addEventListener('pointermove', (event) => {
      if (!drag) return;
      const distance = event.clientX - drag.x;
      if (!drag.moved && Math.abs(distance) < 6) return;
      drag.moved = true;
      const next = drag.from + distance * 0.7;
      const time = Math.max(event.timeStamp - drag.at, 1) / 1000;
      speed = Math.max(-900, Math.min(900, (next - angle) / time));
      drag.at = event.timeStamp;
      angle = next;
      paint();
    });
    const release = () => {
      if (!drag) return;
      dragged = drag.moved;
      drag = null;
      if (dragged) settle(Math.round((angle + speed * 0.16) / 180) * 180);
    };
    card.addEventListener('pointerup', release);
    card.addEventListener('pointercancel', () => {
      release();
      if (!dragged) settle(goal);
      dragged = false;
    });
    card.addEventListener('click', () => {
      if (!dragged) flip();
      dragged = false;
    });
    hint?.addEventListener('click', flip);
  }
}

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

  const road = document.querySelector('.road');
  const svg = road.querySelector('.road-line');
  const bed = svg.querySelector('.road-bed');
  const dash = svg.querySelector('.road-dash');
  const done = svg.querySelector('.road-done');
  const car = svg.querySelector('.road-car');
  const stops = [...road.querySelectorAll('.stop')];
  let samples = [];
  let length = 0;

  function lay() {
    const box = road.getBoundingClientRect();
    const narrow = box.width < 700;
    const points = stops.map((stop) => {
      const art = stop.querySelector('.stop-art').getBoundingClientRect();
      const y = art.top - box.top + art.height * (narrow ? 0.5 : 0.62);
      return [narrow ? 17 : art.left - box.left + art.width / 2, y];
    });
    let d = `M${points[0][0]} ${points[0][1]}`;
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const pull = (y1 - y0) * 0.62;
      d += `C${x0} ${y0 + pull} ${x1} ${y1 - pull} ${x1} ${y1}`;
    }
    if (narrow) d += `V${box.height}`;
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    for (const path of [bed, dash, done]) path.setAttribute('d', d);
    length = bed.getTotalLength();
    samples = Array.from({ length: 161 }, (_, i) => {
      const at = (length * i) / 160;
      return [at, bed.getPointAtLength(at)];
    });
    drive();
  }

  // The marker keeps to the same height on screen, so it follows the reader.
  function drive() {
    if (!samples.length) return;
    const target = innerHeight * 0.56 - road.getBoundingClientRect().top;
    const [at, point] = calm.matches
      ? samples.at(-1)
      : samples.findLast(([, p]) => p.y <= target) || samples[0];
    done.style.strokeDasharray = `${at} ${length}`;
    car.setAttribute('transform', `translate(${point.x} ${point.y})`);
    stops.forEach((stop) => {
      const art = stop.querySelector('.stop-art');
      stop.classList.toggle('is-reached', art.offsetTop + stop.offsetTop <= point.y);
    });
  }
  let queued = false;
  addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        drive();
      });
    },
    { passive: true },
  );
  new ResizeObserver(lay).observe(road);
}

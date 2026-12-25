import { calm } from './halftone.js';

const KNIGHT =
  'M29 93H79V85L73 80C76 62 77 47 69 33 62 22 52 16 45 14L42 4 35 14C27 18 24 27 20 36L11 51C8 57 12 64 18 63L25 60C30 59 34 57 37 53L46 50C46 60 35 68 33 80L27 85V93Z';

function sample(name, count, aspect) {
  const size = 260;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = Math.round(size / aspect);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (name === 'knight') {
    const scale = (canvas.height * 0.94) / 100;
    ctx.translate((size - 88 * scale) / 2, canvas.height * 0.03);
    ctx.scale(scale, scale);
    ctx.fill(new Path2D(KNIGHT));
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(37, 31, 3, 0, 7);
    ctx.fill();
  } else {
    ctx.font = "700 100px 'DM Sans'";
    ctx.letterSpacing = '-4px';
    const fit = (size * 0.96) / ctx.measureText(name).width;
    ctx.font = `700 ${100 * fit}px 'DM Sans'`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, size / 2, canvas.height / 2);
  }
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const inside = [];
  for (let i = 3; i < data.length; i += 4) if (data[i] > 130) inside.push((i - 3) / 4);
  // One dot per equal slice of the filled area, at a random point in the slice.
  return Array.from({ length: count }, (_, i) => {
    const pixel = inside[Math.floor(((i + Math.random()) / count) * inside.length)];
    return [((pixel % width) + Math.random()) / width, (Math.floor(pixel / width) + Math.random()) / height];
  });
}

function mountDots(canvas) {
  const ctx = canvas.getContext('2d');
  const shapes = JSON.parse(canvas.dataset.shapes);
  let width, height, dots, frame, visible;
  let shape = 0;
  let pointer = null;
  let last = 0;

  function aim() {
    const targets = sample(shapes[shape], dots.length, width / height);
    dots.forEach((dot, i) => {
      dot.tx = targets[i][0] * width;
      dot.ty = targets[i][1] * height;
      dot.wait = (dot.tx / width) * 16 + Math.random() * 12;
    });
    if (calm.matches) dots.forEach((dot) => Object.assign(dot, { x: dot.tx, y: dot.ty, wait: 0 }));
    run();
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    width = box.width;
    height = box.height;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    dots ||= Array.from({ length: width < 420 ? 1500 : 2400 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 0,
      r: 0.9 + Math.random() * 1.25,
      red: i % 17 === 0,
    }));
    document.fonts.ready.then(aim);
  }
  function step() {
    let moving = 0;
    for (const dot of dots) {
      if (dot.wait > 0) dot.wait--;
      else {
        dot.vx += (dot.tx - dot.x) * 0.028;
        dot.vy += (dot.ty - dot.y) * 0.028;
      }
      if (pointer) {
        const dx = dot.x - pointer[0];
        const dy = dot.y - pointer[1];
        const l = Math.hypot(dx, dy) || 1;
        if (l < 70) {
          const push = (1 - l / 70) * 2.6;
          dot.vx += (dx / l) * push;
          dot.vy += (dy / l) * push;
        }
      }
      dot.x += dot.vx *= 0.8;
      dot.y += dot.vy *= 0.8;
      moving += Math.abs(dot.vx) + Math.abs(dot.vy) + (dot.wait > 0 ? 1 : 0);
    }
    return moving;
  }
  function tick(now) {
    frame = 0;
    // Fixed steps, so the shape takes the same time on any screen.
    const steps = Math.max(1, Math.min(6, Math.round((now - last) / 16.7)));
    last = now;
    let moving = 0;
    for (let i = 0; i < steps; i++) moving = step();
    ctx.clearRect(0, 0, width, height);
    for (const red of [false, true]) {
      ctx.fillStyle = red ? '#ef3828' : '#131312';
      ctx.beginPath();
      for (const dot of dots)
        if (dot.red === red) {
          ctx.moveTo(dot.x + dot.r, dot.y);
          ctx.arc(dot.x, dot.y, dot.r, 0, 7);
        }
      ctx.fill();
    }
    if (visible && (pointer || moving > dots.length * 0.012)) run();
  }
  function run() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }
  canvas.addEventListener('pointermove', (event) => {
    if (calm.matches) return;
    const box = canvas.getBoundingClientRect();
    pointer = [event.clientX - box.left, event.clientY - box.top];
    run();
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = null;
    run();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  return (next) => {
    shape = next % shapes.length;
    if (dots) aim();
  };
}

export function mountRatings() {
  const section = document.querySelector('.ratings');
  const show = mountDots(section.querySelector('canvas'));
  const tabs = [...section.querySelectorAll('[role="tab"]')];
  function select(index, focus) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== index;
    });
    if (focus) tabs[index].focus();
    show(index + 1);
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      select((to + tabs.length) % tabs.length, true);
    });
  });
  // The knight holds for a moment, then becomes the peak rating.
  let greeted = false;
  new IntersectionObserver(
    ([entry]) => {
      section.classList.toggle('is-drawn', entry.isIntersecting || greeted);
      if (!entry.isIntersecting || greeted) return;
      greeted = true;
      setTimeout(() => tabs[0].getAttribute('aria-selected') === 'true' && show(1), 2600);
    },
    { threshold: 0.4 },
  ).observe(section.querySelector('.ratings-grid'));
}

import { calm } from './halftone.js';
import { makeDots } from './dots.js';
import { makeStars } from './stars.js';
import { equations, morse } from './equations.js';

// Each row spells equation names in Morse: 1 is a dot, 2 a dash, 0 a gap.
// All three are drawn as dots, and a dash is the biggest.
const signal = equations.map(([, name]) => [...morse(name)].map((c) => (c === '.' ? 1 : c === '-' ? 2 : 0)).concat(0, 0));

// A slope of Morse code where every mark opens an equation, under a
// field of stars, with the name set in square pixels below.
export function mountTerrain() {
  const host = document.querySelector('.terrain');
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let width, height, scale, cells, unit, ground, above, stars;
  let frame = 0;
  let visible = false;
  let pointer = null;
  let lift = 0;
  const ROWS = 46;
  const lines = Array.from({ length: ROWS }, (_, row) => {
    const line = [];
    for (let i = row * 5; line.length < 240; i++) line.push(...signal[i % signal.length]);
    return line;
  });
  // Everything about a dot that never moves is worked out once per size.
  let cols = 0;
  let X, Y, lifted, kinds, sinA, cosA, sinB, cosB, dots;
  let moved = false;
  let nameLit = true;
  let picked = null;
  let box = null;
  let loading;
  const card = host.querySelector('.equation');
  const load = () =>
    (loading ??= Promise.all([
      fetch(host.dataset.equations).then((response) => response.json()),
      import('katex/dist/katex.min.css'),
    ]).then(([list]) => list));

  // The front rows draw on the first equations and the far rows on the last.
  // Neighbouring dots always land on different ones.
  function equationAt(row, i) {
    const span = 18;
    const first = Math.round((1 - row / (ROWS - 1)) * (equations.length - span));
    return first + ((i * 7 + row * 5) % span);
  }
  // Each equation is built and measured once, then swapped in.
  const built = new Map();
  const [field, title, text, code] = ['.equation-field', 'h3', '.equation-text', '.equation-morse'].map((part) =>
    card.querySelector(part),
  );
  const math = card.querySelector('.equation-math');
  function fill(index, item) {
    let made = built.get(index);
    if (!made) {
      const holder = document.createElement('template');
      holder.innerHTML = item.html;
      made = { node: holder.content.firstElementChild, morse: item.morse.replaceAll('.', '·').replaceAll('-', '●') };
      built.set(index, made);
    }
    field.textContent = item.field;
    title.textContent = item.name;
    text.textContent = item.text;
    code.textContent = made.morse;
    math.replaceChildren(made.node);
    math.style.fontSize = made.font ?? '';
    card.hidden = false;
    if (!made.w) {
      // Long equations shrink to fit.
      const wide = math.scrollWidth;
      made.font = wide > math.clientWidth ? Math.floor((math.clientWidth / wide) * 96) + '%' : '';
      math.style.fontSize = made.font;
      made.w = card.offsetWidth;
      made.h = card.offsetHeight;
    }
    return made;
  }
  const forget = () => built.forEach((made) => (made.w = made.font = undefined));
  // Sizes measured before the maths fonts arrived are wrong.
  document.fonts.addEventListener('loadingdone', forget);
  async function show(index, x, y) {
    box = index;
    const list = await load().catch(() => (loading = null));
    if (!list || box !== index) return;
    const { w, h } = fill(index, list[index]);
    const left = Math.max(12, Math.min(width - w - 12, x - w / 2));
    const over = y - h - 24;
    card.style.transform = `translate(${left}px, ${over > -160 ? over : Math.min(y + 24, height - h - 4)}px)`;
  }
  function hide() {
    if (!picked && card.hidden) return;
    box = picked = null;
    card.hidden = true;
    if (calm.matches && cells) paint(performance.now());
  }
  function pick(x, y, reach) {
    if (!cols) return;
    let best = null;
    let near = reach;
    // Only the columns around the pointer can be close enough.
    for (let row = 0; row < ROWS; row++) {
      const step = (width * spreadOf(row)) / (cols - 1);
      const middle = (x - width / 2) / step + (cols - 1) / 2;
      const last = Math.min(cols - 1, Math.floor(middle + reach / step));
      for (let i = Math.max(0, Math.ceil(middle - reach / step)); i <= last; i++) {
        const at = row * cols + i;
        const far = Math.hypot(X[at] - x, Y[at] - y);
        if (far < near && X[at] >= -4 && X[at] <= width + 4) {
          near = far;
          best = [X[at], Y[at], row, i];
        }
      }
    }
    if (!best) return hide();
    if (picked && picked[0] === best[2] && picked[1] === best[3]) return;
    picked = [best[2], best[3]];
    show(equationAt(best[2], best[3]), best[0], best[1]);
    if (calm.matches) paint(performance.now());
  }

  const spreadOf = (row) => 1 + (row / (ROWS - 1)) * 0.5;

  function letters() {
    const columns = width < 600 ? 96 : 150;
    unit = width / columns;
    const small = document.createElement('canvas');
    small.width = columns;
    small.height = 60;
    const type = small.getContext('2d', { willReadFrequently: true });
    type.font = "700 40px 'DM Sans'";
    const size = (40 * columns) / type.measureText(host.dataset.word).width;
    type.font = `700 ${size}px 'DM Sans'`;
    type.textBaseline = 'alphabetic';
    const m = type.measureText(host.dataset.word);
    type.fillText(host.dataset.word, 0, Math.ceil(m.actualBoundingBoxAscent) + 1);
    const { data } = type.getImageData(0, 0, columns, 60);
    cells = [];
    let rows = 0;
    for (let i = 3; i < data.length; i += 4)
      if (data[i] > 118) {
        const at = (i - 3) / 4;
        const y = Math.floor(at / columns);
        rows = Math.max(rows, y + 1);
        cells.push([at % columns, y]);
      }
    ground = height - rows * unit;
    // Room over the peaks for the stars.
    above = width < 600 ? 40 : Math.min(80, width * 0.05);
    plan();
    stars = makeStars(width, above + (ground - above) * 0.17);
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    if (!width) return;
    scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    document.fonts.ready.then(() => {
      letters();
      paint(performance.now());
      wake();
    });
  }
  const peak = (x, at, wide) => Math.exp(-((Math.abs(x - at) / wide) ** 1.35) * 2.6);

  function plan() {
    const top = (ground - above) * 0.94;
    cols = Math.round(Math.min(210, width / 6.2)) + 1;
    X = new Float32Array(ROWS * cols);
    Y = new Float32Array(ROWS * cols);
    lifted = new Float32Array(ROWS * cols);
    kinds = new Uint8Array(ROWS * cols);
    [sinA, cosA, sinB, cosB] = [0, 0, 0, 0].map(() => new Float32Array(cols));
    for (let i = 0; i < cols; i++) {
      const u = i / (cols - 1);
      sinA[i] = Math.sin(u * 11);
      cosA[i] = Math.cos(u * 11);
      sinB[i] = Math.sin(u * 5);
      cosB[i] = Math.cos(u * 5);
      const range =
        peak(u, 0.64, 0.2) * 1.05 + peak(u, 0.4, 0.15) * 0.62 + peak(u, 0.86, 0.13) * 0.55 + peak(u, 0.14, 0.17) * 0.42;
      for (let row = 0; row < ROWS; row++) {
        const depth = row / (ROWS - 1);
        const ridge = range * Math.exp(-((depth - 0.24) ** 2) / 0.035);
        const rough = 1 + 0.11 * Math.sin(u * 47 + row * 0.55) + 0.05 * Math.sin(u * 101 - row * 0.9);
        const at = row * cols + i;
        X[at] = (u - 0.5) * width * spreadOf(row) + width / 2;
        lifted[at] = above + top * (0.62 + 0.35 * depth ** 1.45) - ridge * rough * top * 0.42;
        kinds[at] = lines[row][i % lines[row].length];
      }
    }
    dots = makeDots(ctx, canvas.width, Math.floor(ground * scale), scale);
    nameLit = true;
    forget();
  }

  function paint(now) {
    const t = now / 1000;
    const top = (ground - above) * 0.94;
    lift += ((pointer ? 1 : 0) - lift) * 0.08;
    for (let row = 0; row < ROWS; row++) {
      const depth = row / (ROWS - 1);
      const base = above + top * (0.62 + 0.35 * depth ** 1.45);
      // sin(a + b) and cos(a + b) from parts, so no trigonometry per dot.
      const sa = Math.sin(t * 0.8 + row * 0.42);
      const ca = Math.cos(t * 0.8 + row * 0.42);
      const sb = Math.sin(t * -0.5 + row * 0.2);
      const cb = Math.cos(t * -0.5 + row * 0.2);
      const high = 3 + 11 * depth;
      const first = row * cols;
      for (let i = 0; i < cols; i++)
        Y[first + i] = lifted[first + i] - (sinA[i] * ca + cosA[i] * sa) * (cosB[i] * cb - sinB[i] * sb) * high;
      if (!pointer) continue;
      const dy = (base - pointer[1]) / 70;
      const push = Math.exp(-dy * dy) * 42 * lift;
      if (push < 0.01) continue;
      for (let i = 0; i < cols; i++) {
        const dx = (X[first + i] - pointer[0]) / 95;
        if (dx > -3.2 && dx < 3.2) Y[first + i] -= Math.exp(-dx * dx) * push;
      }
    }
    dots.clear();
    // Front rows first. Each row hides what is behind and below it.
    for (let row = ROWS - 1; row >= 0; row--) {
      const depth = row / (ROWS - 1);
      dots.row(X, Y, kinds, row * cols, cols, row, 0.75 + depth * 0.95, 0.38 + depth * 0.5);
    }
    dots.show();
    stars(ctx, t, pointer, lift);
    if (picked) {
      const at = picked[0] * cols + picked[1];
      ctx.fillStyle = '#ef3828';
      ctx.beginPath();
      ctx.arc(X[at], Y[at], 5, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#ef382866';
      ctx.beginPath();
      ctx.arc(X[at], Y[at], 11, 0, 7);
      ctx.stroke();
    }
    // The name only changes while the pointer is close to it.
    const lit = Boolean(pointer) && pointer[1] > ground - 100;
    if (lit || nameLit) paintName();
    nameLit = lit;
  }

  function paintName() {
    const edge = Math.floor(ground * scale) / scale;
    ctx.clearRect(0, edge, width, height - edge + 1);
    const gap = Math.max(0.5, unit * 0.1);
    const plain = new Path2D();
    ctx.fillStyle = '#ef3828';
    for (const [cx, cy] of cells) {
      const x = cx * unit;
      const y = ground + cy * unit;
      const near = pointer ? Math.max(0, 1 - Math.hypot(x - pointer[0], y - pointer[1]) / 100) * lift : 0;
      const inset = gap + near * unit * 0.28;
      if (near > 0.12) ctx.fillRect(x + inset / 2, y + inset / 2, unit - inset, unit - inset);
      else plain.rect(x + inset / 2, y + inset / 2, unit - inset, unit - inset);
    }
    ctx.fillStyle = '#131312';
    ctx.fill(plain);
  }
  function tick(now) {
    frame = 0;
    // However often the pointer reports, look once a frame.
    if (moved && pointer) pick(...pointer, 16);
    moved = false;
    paint(now);
    wake();
  }
  function wake() {
    if (visible && cells && !frame && !calm.matches) frame = requestAnimationFrame(tick);
  }
  const spot = (event) => {
    const area = canvas.getBoundingClientRect();
    return [event.clientX - area.left, event.clientY - area.top];
  };
  host.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer = spot(event);
    if (calm.matches) pick(...pointer, 16);
    else moved = true;
  });
  host.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer = null;
    hide();
  });
  // A tap opens the closest dot. A tap away from the slope closes it.
  host.addEventListener('click', (event) => pick(...spot(event), 30));
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.terrain, #next-equation')) hide();
  });
  document.addEventListener('keydown', (event) => event.key === 'Escape' && hide());
  // The button walks through all of them in order, for keyboards.
  let turn = -1;
  document.querySelector('#next-equation').addEventListener('click', () => {
    turn = (turn + 1) % equations.length;
    const climb = 1 - turn / (equations.length - 1);
    const row = Math.round(climb * (ROWS - 1));
    const inside = [];
    for (let i = 0; i < cols; i++) if (X[row * cols + i] > width * 0.2 && X[row * cols + i] < width * 0.8) inside.push(i);
    if (!inside.length) return;
    const i = inside[(turn * 13) % inside.length];
    picked = [row, i];
    show(turn, X[row * cols + i], Y[row * cols + i]);
    if (calm.matches) paint(performance.now());
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(canvas);
  // The equations arrive a little before anyone reaches the slope.
  new IntersectionObserver(([entry]) => entry.isIntersecting && load().catch(() => (loading = null)), {
    rootMargin: '1200px 0px',
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
}

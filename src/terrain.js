import { calm } from './halftone.js';
import { paintSky } from './sky.js';
import { equations, morse } from './equations.js';

// Each row spells equation names in Morse: 1 is a dot, 2 a dash, 0 a gap.
const signal = equations.map(([, name]) => [...morse(name)].map((c) => (c === '.' ? 1 : c === '-' ? 2 : 0)).concat(0, 0));

// A slope of Morse code where every mark opens an equation, under a
// night sky, with the name set in square pixels below.
export function mountTerrain() {
  const host = document.querySelector('.terrain');
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let width, height, cells, unit, ground, above, sky;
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
  let marks = [];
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
  async function show(index, x, y) {
    box = index;
    const list = await load().catch(() => (loading = null));
    if (!list || box !== index) return;
    const item = list[index];
    card.querySelector('.equation-field').textContent = item.field;
    card.querySelector('h3').textContent = item.name;
    card.querySelector('.equation-text').textContent = item.text;
    card.querySelector('.equation-morse').textContent = item.morse.replaceAll('.', '·').replaceAll('-', '–');
    const math = card.querySelector('.equation-math');
    math.innerHTML = item.html;
    math.style.cssText = '';
    card.hidden = false;
    // Long equations shrink to fit.
    const wide = math.scrollWidth;
    if (wide > math.clientWidth) math.style.fontSize = Math.floor((math.clientWidth / wide) * 96) + '%';
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    const left = Math.max(12, Math.min(width - w - 12, x - w / 2));
    const over = y - h - 24;
    card.style.transform = `translate(${left}px, ${over > -160 ? over : y + 24}px)`;
  }
  function hide() {
    box = picked = null;
    card.hidden = true;
    if (calm.matches && cells) paint(performance.now());
  }
  function pick(x, y, reach) {
    let best = null;
    let near = reach;
    for (const mark of marks) {
      const far = Math.hypot(mark[0] - x, mark[1] - y);
      if (far < near) [near, best] = [far, mark];
    }
    if (!best) return hide();
    if (picked && picked[0] === best[2] && picked[1] === best[3]) return;
    picked = [best[2], best[3]];
    show(equationAt(best[2], best[3]), best[0], best[1]);
    if (calm.matches) paint(performance.now());
  }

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
    // Room over the peaks for the night sky.
    above = width < 600 ? 110 : Math.min(230, width * 0.13);
    sky = paintSky(width, above + (ground - above) * 0.66, Math.min(devicePixelRatio, 2));
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    if (!width) return;
    const scale = Math.min(devicePixelRatio, 2);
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

  function paint(now) {
    const t = now / 1000;
    ctx.clearRect(0, 0, width, height);
    const top = (ground - above) * 0.94;
    ctx.drawImage(sky.canvas, 0, 0, width, above + (ground - above) * 0.66);
    for (const [x, y, size, phase] of sky.bright) {
      const shine = 0.5 + 0.5 * Math.sin(t * 1.3 + phase);
      ctx.fillStyle = `rgba(255,255,255,${0.06 + shine * 0.5})`;
      ctx.beginPath();
      ctx.arc(x, y, size * (0.9 + shine * 0.45), 0, 7);
      ctx.fill();
    }
    marks = [];

    // Mist, so the sky melts into the ridges.
    const mist = ctx.createLinearGradient(0, above + top * 0.3, 0, above + top * 0.66);
    mist.addColorStop(0, '#fff0');
    mist.addColorStop(1, '#fff');
    ctx.fillStyle = mist;
    ctx.fillRect(0, above + top * 0.3, width, top * 0.7);

    lift += ((pointer ? 1 : 0) - lift) * 0.08;
    const rows = ROWS;
    const columns = Math.round(Math.min(210, width / 6.2));
    // Back rows first. Each row clears the space under it, so near ridges
    // cover far ones.
    for (let row = 0; row < rows; row++) {
      const depth = row / (rows - 1);
      const base = above + top * (0.62 + 0.35 * depth ** 1.45);
      const spread = 1 + depth * 0.5;
      const points = [];
      for (let i = 0; i <= columns; i++) {
        const u = i / columns;
        const x = (u - 0.5) * width * spread + width / 2;
        const ridge =
          (peak(u, 0.64, 0.2) * 1.05 + peak(u, 0.4, 0.15) * 0.62 + peak(u, 0.86, 0.13) * 0.55 + peak(u, 0.14, 0.17) * 0.42) *
          Math.exp(-((depth - 0.24) ** 2) / 0.035);
        const rough = 1 + 0.11 * Math.sin(u * 47 + row * 0.55) + 0.05 * Math.sin(u * 101 - row * 0.9);
        const wave = Math.sin(u * 11 + t * 0.8 + row * 0.42) * Math.cos(u * 5 - t * 0.5 + row * 0.2) * (3 + 11 * depth);
        let y = base - ridge * rough * top * 0.42 - wave;
        if (pointer) {
          const dx = (x - pointer[0]) / 95;
          const dy = (base - pointer[1]) / 70;
          y -= Math.exp(-(dx * dx + dy * dy)) * 42 * lift;
        }
        points.push([x, y]);
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.lineTo(points.at(-1)[0], ground);
      ctx.lineTo(points[0][0], ground);
      ctx.fill();
      ctx.fillStyle = `rgba(19,19,18,${0.38 + depth * 0.5})`;
      const size = 0.75 + depth * 0.95;
      ctx.beginPath();
      const code = lines[row];
      for (let i = 0; i <= columns; i++) {
        const [x, y] = points[i];
        if (x < -4 || x > width + 4) continue;
        const kind = code[i % code.length];
        marks.push([x, y, row, i]);
        const dot = kind ? size : size * 0.55;
        ctx.moveTo(x + dot, y);
        ctx.arc(x, y, dot, 0, 7);
        if (kind === 2 && i < columns) {
          // A dash leans along the slope towards the next point.
          const [nx, ny] = points[i + 1];
          const w = dot * 0.8;
          const ex = x + (nx - x) * 0.72;
          const ey = y + (ny - y) * 0.72;
          ctx.moveTo(x, y - w);
          ctx.lineTo(ex, ey - w);
          ctx.lineTo(ex, ey + w);
          ctx.lineTo(x, y + w);
        }
      }
      ctx.fill();
    }
    if (picked) {
      const at = marks.find((m) => m[2] === picked[0] && m[3] === picked[1]);
      if (at) {
        ctx.fillStyle = '#ef3828';
        ctx.beginPath();
        ctx.arc(at[0], at[1], 5, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#ef382866';
        ctx.beginPath();
        ctx.arc(at[0], at[1], 11, 0, 7);
        ctx.stroke();
      }
    }

    const gap = Math.max(0.5, unit * 0.1);
    for (const [cx, cy] of cells) {
      const x = cx * unit;
      const y = ground + cy * unit;
      const near = pointer ? Math.max(0, 1 - Math.hypot(x - pointer[0], y - pointer[1]) / 100) * lift : 0;
      ctx.fillStyle = near > 0.12 ? '#ef3828' : '#131312';
      const inset = gap + near * unit * 0.28;
      ctx.fillRect(x + inset / 2, y + inset / 2, unit - inset, unit - inset);
    }
  }
  function tick(now) {
    frame = 0;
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
    pick(...pointer, 16);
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
    const inside = marks.filter((m) => m[2] === row && m[0] > width * 0.2 && m[0] < width * 0.8);
    const mark = inside[(turn * 13) % inside.length];
    if (!mark) return;
    picked = [mark[2], mark[3]];
    show(turn, mark[0], mark[1]);
    if (calm.matches) paint(performance.now());
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) load().catch(() => (loading = null));
    wake();
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
}

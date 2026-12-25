import { calm } from './halftone.js';

// A ridge of dots under a red sun, with the name set in square pixels below.
export function mountTerrain() {
  const host = document.querySelector('.terrain');
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let width, height, cells, unit, ground;
  let frame = 0;
  let visible = false;
  let pointer = null;
  let lift = 0;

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
    const top = ground * 0.94;
    const r = Math.min(74, width * 0.075);
    const sx = width * 0.7;
    const sy = top * 0.3;
    ctx.fillStyle = '#ef3828';
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, 7);
    ctx.fill();

    lift += ((pointer ? 1 : 0) - lift) * 0.08;
    const rows = 46;
    const columns = Math.round(Math.min(210, width / 6.2));
    // Back rows first. Each row clears the space under it, so near ridges
    // cover far ones and the sun sets behind the range.
    for (let row = 0; row < rows; row++) {
      const depth = row / (rows - 1);
      const base = top * (0.62 + 0.35 * depth ** 1.45);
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
      for (const [x, y] of points)
        if (x > -4 && x < width + 4) {
          ctx.moveTo(x + size, y);
          ctx.arc(x, y, size, 0, 7);
        }
      ctx.fill();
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
  host.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect();
    pointer = [event.clientX - box.left, event.clientY - box.top];
  });
  host.addEventListener('pointerleave', () => (pointer = null));
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
}

// Each plate uses the same 1000 × 640 composition for project covers and the reel.
// The scene time drives the drawing directly, so scrubbing has no hidden animation state.
const tau = 2 * Math.PI;
const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => 1 - (1 - clamp(value)) ** 3;
const mono = '"IBM Plex Mono", monospace';
const sans = '"DM Sans", sans-serif';

function box(ctx, x, y, width, height, radius, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
}

function circle(ctx, x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, tau);
  ctx.fillStyle = fill;
  ctx.fill();
}

function type(ctx, text, x, y, size, color, weight = 500, font = sans) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function line(ctx, points, color, width = 2) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function light(ctx, x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function paper(ctx, x, y, width, height, radius = 23) {
  ctx.save();
  ctx.shadowColor = '#1218262b';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 16;
  box(ctx, x, y, width, height, radius, '#fff');
  ctx.restore();
}

function check(ctx, x, y, color) {
  circle(ctx, x, y, 15, color);
  line(
    ctx,
    [
      [x - 7, y],
      [x - 1, y + 6],
      [x + 8, y - 6],
    ],
    '#fff',
    3,
  );
}

function grid(ctx, spacing, color) {
  for (let x = 0; x < 1000; x += spacing)
    line(
      ctx,
      [
        [x, 0],
        [x, 640],
      ],
      color,
      1,
    );
  for (let y = 0; y < 640; y += spacing)
    line(
      ctx,
      [
        [0, y],
        [1000, y],
      ],
      color,
      1,
    );
}

function payment(ctx, time) {
  const ink = '#142d26';
  const green = '#00825a';
  ctx.fillStyle = '#b6d9ca';
  ctx.fillRect(0, 0, 1000, 640);
  light(ctx, 190, 180, 670, '#f2fff6');
  grid(ctx, 45, '#ffffff55');
  ctx.save();
  ctx.translate(495, 324);
  ctx.rotate(-0.09 + 0.025 * time);
  paper(ctx, -286, -227, 438, 490);
  type(ctx, 'INVOICE', -241, -158, 22, ink, 400, mono);
  type(ctx, 'Payment', -241, -89, 42, ink, 650);
  for (let row = 0; row < 4; row++) {
    const y = -32 + 58 * row;
    box(ctx, -241, y, [109, 135, 81, 102][row], 12, 4, '#d4ddd7');
    box(ctx, -35, y, 103, 12, 4, '#96b4a5');
    line(
      ctx,
      [
        [-241, y + 33],
        [70, y + 33],
      ],
      '#dce6df',
      2,
    );
  }
  const scan = -175 + 372 * clamp(time * 1.6);
  ctx.globalAlpha = 1 - clamp((time - 0.65) * 8);
  box(ctx, -302, scan - 28, 470, 29, 0, '#0ad89725');
  box(ctx, -302, scan, 470, 4, 2, '#00ab70');
  ctx.restore();
  const checks = Math.floor(clamp(time * 1.4) * 7);
  const y = 210 - 52 * ease(time * 3.2);
  ctx.save();
  ctx.translate(482, y);
  ctx.rotate(0.037);
  box(ctx, 0, 0, 358, 321, 20, ink);
  type(ctx, 'PayeeProof', 34, 60, 31, '#fff', 600);
  type(ctx, checks === 7 ? 'Verified' : 'Verifying', 34, 165, 55, '#c2ffdc', 580);
  for (let i = 0; i < 7; i++) box(ctx, 34 + i * 42, 202, 35, 9, 4, i < checks ? '#7ce5ac' : '#35594e');
  type(ctx, checks + ' / 7 checks', 34, 267, 22, '#defff1', 400, mono);
  if (checks === 7) check(ctx, 307, 258, green);
  ctx.restore();
}

function night(ctx, time) {
  ctx.fillStyle = '#090c21';
  ctx.fillRect(0, 0, 1000, 640);
  light(ctx, 730, 670, 680, '#414ac2');
  light(ctx, 200, 80, 530, '#273676');
  for (let i = 1; i <= 140; i++) {
    circle(ctx, (i * 731.3) % 1000, (i ** 2 * 3.7) % 640, 0.5 + (i % 13) / 16, '#ffffff52');
  }
  ctx.textAlign = 'center';
  type(ctx, 'Night Shift', 500, 137, 42, 'white', 550);
  type(ctx, 'AWS  /  VOICE RESPONSE', 500, 179, 18, '#becbf9', 400, mono);
  for (let i = 0; i < 85; i++) {
    const x = 122 + i * 9;
    const center = (i - 42) / 42;
    const amplitude = (1 - center ** 2) * (time > 0.76 ? 26 : 99);
    const modulation = Math.sin(i * 0.38 - time * 28) * Math.cos(i * 0.095 + time * 11);
    const height = 6 + amplitude * (0.28 + Math.abs(modulation));
    box(ctx, x, 326 - height, 5, height * 2, 3, i / 85 < time ? '#a0f8ed' : '#aebdff');
  }
  const state = time < 0.32 ? 'CloudWatch alarm' : time < 0.76 ? 'Voice approval' : 'Recovery verified';
  box(ctx, 333, 475, 334, 65, 35, '#ffffff18');
  circle(ctx, 378, 508, 8, time > 0.76 ? '#73f2c4' : '#ffa999');
  type(ctx, state, 516, 516, 24, 'white');
}

function flags(ctx, time) {
  ctx.fillStyle = '#ffb789';
  ctx.fillRect(0, 0, 1000, 640);
  light(ctx, 310, 520, 730, '#ffe8b9');
  const probe = Math.min(4, Math.floor(time * 5));
  paper(ctx, 99, 94, 802, 452);
  type(ctx, 'Flag-bisect', 148, 167, 36, '#2e211d', 620);
  type(
    ctx,
    probe === 4 ? 'Flag isolated' : 'Canary probe ' + (probe + 1),
    660,
    163,
    22,
    '#ad4415',
    400,
    mono,
  );
  line(
    ctx,
    [
      [148, 207],
      [852, 207],
    ],
    '#eee4dc',
  );
  const target = 19;
  for (let column = 0; column < 30; column++) {
    for (let row = 0; row < 9; row++) {
      const distance = Math.abs(column - target);
      const inside = distance < 16 / 2 ** probe;
      const pulse = Math.cos(column * 0.5 + row * 0.2 - time * 24);
      const size = inside ? 7 + 1.6 * pulse : 5.5;
      circle(ctx, 166 + column * 23, 252 + row * 23, size, inside ? '#ff6028' : '#e8e3df');
    }
  }
  type(ctx, '5,004 identities', 148, 505, 23, '#523c32');
  if (probe === 4) type(ctx, '95.2% posterior', 664, 505, 22, '#963b18');
}

function ripple(ctx, time) {
  ctx.fillStyle = '#4538a8';
  ctx.fillRect(0, 0, 1000, 640);
  light(ctx, 510, 330, 540, '#9085ef');
  ctx.textAlign = 'center';
  for (let i = 0; i < 7; i++) {
    const radius = 32 + ((i * 78 + time * 235) % 546);
    ctx.beginPath();
    ctx.arc(500, 320, radius, 0, tau);
    ctx.strokeStyle = `rgba(245,240,255,${0.72 * (1 - radius / 590)})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (const [index, name] of ['Review', 'Codex', 'Owners', 'Claude', 'Audit', 'Switch'].entries()) {
    const angle = (index * tau) / 6 - 0.21 + time * 0.17;
    const x = 500 + Math.cos(angle) * 325;
    const y = 320 + Math.sin(angle) * 245;
    line(
      ctx,
      [
        [500, 320],
        [x, y],
      ],
      '#ffffff75',
    );
    const position = (time * 2 + index * 0.2) % 1;
    circle(ctx, 500 + (x - 500) * position, 320 + (y - 320) * position, 6, '#fff');
    box(ctx, x - 78, y - 29, 156, 58, 30, '#fafaff');
    type(ctx, name, x, y + 8, 23, '#322573', 550);
  }
  circle(ctx, 500, 320, 105, '#231857');
  type(ctx, 'RIPPLE', 500, 333, 38, '#fff', 650);
}

function context(ctx, time) {
  ctx.fillStyle = '#bddaff';
  ctx.fillRect(0, 0, 1000, 640);
  light(ctx, 790, 280, 640, '#ebefff');
  grid(ctx, 44, '#ffffff44');
  for (let i = 0; i < 2; i++) {
    ctx.save();
    const slide = ease(time * 3 - i * 0.3);
    ctx.translate(128 + i * 388, 123 + i * 47 + (1 - slide) * 65);
    ctx.rotate(i ? 0.065 : -0.06);
    paper(ctx, 0, 0, 367, 318, 15);
    type(ctx, i ? 'Confluence' : 'Jira', 34, 58, 30, '#1853ac', 600);
    type(ctx, i ? 'Recorded decision' : 'Proposed work', 34, 115, 28, '#1e2e46', 550);
    for (let j = 0; j < 4; j++) {
      if (j === 1) box(ctx, 26, 183, 280 * ease(time * 4 - 1.3), 30, 5, i ? '#ffddab' : '#ffc7c3');
      box(ctx, 34, 157 + j * 35, [282, 246, 285, 147][j], 11, 5, j === 1 ? '#605864' : '#dce2eb');
    }
    ctx.restore();
  }
  box(ctx, 242, 460, 516, 83, 14, '#102954');
  type(ctx, time > 0.74 ? 'Conflict verified' : 'Evidence gates', 270, 511, 25, '#fff');
  for (let i = 0; i < 8; i++) {
    circle(ctx, 508 + i * 30, 501, 9, time > (i + 1) * 0.092 ? '#80e9da' : '#415781');
  }
}

function realtime(ctx, time) {
  ctx.fillStyle = '#191b1a';
  ctx.fillRect(0, 0, 1000, 640);
  grid(ctx, 40, '#ffffff15');
  type(ctx, 'QNX-TWIG', 76, 107, 41, '#fff', 650);
  type(ctx, '100 Hz  /  CONTROL LOOP', 76, 151, 20, '#ccc', 400, mono);
  const sweep = 75 + clamp(time * 1.45) * 850;
  const points = [];
  for (let x = 75; x < 927; x++) {
    const offset = x - 521;
    const spike = 1 + 2.9 * Math.exp(-((offset / 49) ** 2));
    points.push([x, 319 + 38 * spike * Math.sin(offset / 13)]);
  }
  line(ctx, points, '#525454', 3);
  line(ctx, points.slice(0, Math.floor(sweep - 75)), '#bcf9ce', 4);
  line(
    ctx,
    [
      [540, 176],
      [540, 462],
    ],
    '#ff6659',
  );
  circle(ctx, 540, points[465][1], 8, '#ff6659');
  type(ctx, 'Deadline', 557, 193, 22, '#ff9386', 400, mono);
  type(ctx, sweep > 540 ? 'Rollback' : 'Test variant', 76, 546, 32, '#eee', 500);
  if (sweep > 540) type(ctx, '1.59 ms median', 670, 546, 30, '#b8ffcc', 400, mono);
}

const plates = { payee: payment, night, flag: flags, ripple, context, qnx: realtime };

export function paint(canvas, theme, time) {
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(canvas.width / 1000, canvas.height / 640);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  plates[theme](ctx, time);
  ctx.restore();
}

export function createCovers() {
  const covers = document.querySelectorAll('.project-open canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const previous = new WeakMap();
  let frame = 0;
  // Scrub from first appearance to the center of the viewport. Keep the
  // result readable as the card continues up the page.
  function render() {
    frame = 0;
    for (const canvas of visible) {
      const { top, height } = canvas.closest('article').getBoundingClientRect();
      const progress = clamp((innerHeight - top - height * 0.055) / (innerHeight * 0.34 + height * 0.42));
      const smooth = progress * progress * (3 - 2 * progress);
      const time = reduced.matches ? 0.89 : 0.055 + 0.865 * smooth;
      if (previous.get(canvas) === time) continue;
      previous.set(canvas, time);
      const tilt = reduced.matches ? 0 : 1 - smooth;
      canvas.closest('button').style.transform = tilt
        ? 'perspective(1200px) translateY(' +
          22 * tilt +
          'px) rotateX(' +
          tilt * 10 +
          'deg) scale(' +
          (1 - 0.055 * tilt) +
          ')'
        : '';
      paint(canvas, canvas.dataset.theme, time);
    }
  }
  function schedule() {
    if (visible.size && !frame) frame = requestAnimationFrame(render);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      schedule();
    },
    { rootMargin: '90px 0px' },
  );
  for (const canvas of covers) observer.observe(canvas);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  reduced.addEventListener('change', schedule);
  document.fonts.ready.then(() => {
    for (const canvas of covers) previous.delete(canvas);
    schedule();
  });
}

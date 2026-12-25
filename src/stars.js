// Stars on the white page: ink dots, each with a soft glow that breathes.
function glow() {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext('2d');
  const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, 'rgba(19,19,18,0.55)');
  fade.addColorStop(0.3, 'rgba(19,19,18,0.2)');
  fade.addColorStop(1, 'rgba(19,19,18,0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

export function makeStars(width, height) {
  // The same stars on every visit.
  let seed = 11;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const halo = glow();
  const stars = [];
  const count = width < 600 ? 4 : 8;
  for (let tries = 0; stars.length < count && tries < 2000; tries++) {
    const x = (0.04 + random() * 0.92) * width;
    const y = 6 + random() * (height - 6);
    const size = 0.9 + random() ** 2 * 1.1;
    // A few stars, well apart.
    if (stars.some((s) => Math.hypot(s.x - x, s.y - y) < width * (width < 600 ? 0.2 : 0.1))) continue;
    stars.push({ x, y, size, phase: random() * 6.3, pace: 0.6 + random() * 1.3 });
  }
  return (ctx, t, pointer, lift) => {
    for (const { x, y, size, phase, pace } of stars) {
      const near = pointer ? Math.max(0, 1 - Math.hypot(x - pointer[0], y - pointer[1]) / 120) * lift : 0;
      const shine = 0.5 + 0.5 * Math.sin(t * pace + phase);
      const r = size * (5 + shine * 4 + near * 6);
      ctx.globalAlpha = Math.min(1, 0.35 + shine * 0.5 + near * 0.4);
      ctx.drawImage(halo, x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 0.6 + shine * 0.4;
      ctx.fillStyle = '#131312';
      ctx.beginPath();
      ctx.arc(x, y, size, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

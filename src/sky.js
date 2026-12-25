// A night sky smudged onto the white page like wet ink: stars and galaxies
// inside it, edges that dissolve into the paper. Painted once per size.
const INK = [13, 16, 27];

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function paintSky(width, height, scale) {
  const random = seeded(7);
  const normal = () => (random() + random() + random() + random() - 2) * 0.9;
  const grid = Float32Array.from({ length: 4096 }, random);
  const noise = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smooth(0, 1, x - ix);
    const fy = smooth(0, 1, y - iy);
    const at = (i, j) => grid[(i & 63) + (j & 63) * 64];
    const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * fx;
    const low = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * fx;
    return top + (low - top) * fy;
  };
  const cloud = (x, y) =>
    noise(x, y) * 0.5 + noise(x * 2.1 + 9, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3 + 5) * 0.15 + noise(x * 9, y * 9) * 0.08;

  // The smudge is soft, so it is worked out small and scaled up.
  const w = Math.min(480, Math.round(width / 2));
  const h = Math.max(2, Math.round((w * height) / width));
  const wash = document.createElement('canvas');
  wash.width = w;
  wash.height = h;
  const small = wash.getContext('2d');
  const image = small.createImageData(w, h);
  const depth = new Float32Array(w * h);
  const zoom = width / w / 150;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const v = y / h;
      const n = noise(x * zoom * 0.7, y * zoom * 0.7) * 0.7 + cloud(x * zoom * 1.6, y * zoom * 1.6) * 0.3;
      // It runs off both sides and thins out unevenly towards the top.
      const edge = v * 2.9 - 0.1 + (n - 0.5) * 0.75 - Math.abs(u - 0.5) * 0.35;
      const dark = smooth(0, 1.05, edge) * smooth(0, 0.14, v) * (1 - smooth(0.66, 1, v) * 0.75);
      // A faint Milky Way crosses from low left to high right.
      const band = Math.exp(-(((v - 0.72 + u * 0.55) / 0.2) ** 2)) * smooth(0.28, 0.85, cloud(x * zoom * 3 + 20, y * zoom * 4));
      const i = y * w + x;
      depth[i] = dark;
      image.data.set([INK[0] + band * 84, INK[1] + band * 88, INK[2] + band * 104, dark * 250], i * 4);
    }
  small.putImageData(image, 0, 0);

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(wash, 0, 0, width, height);
  const darkAt = (x, y) => depth[Math.min(h - 1, Math.floor((y / height) * h)) * w + Math.min(w - 1, Math.floor((x / width) * w))] || 0;
  const dot = (x, y, r) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  };

  // White stars in the ink, ink stars on the paper around it.
  const bright = [];
  const count = Math.round((width * height) / 210);
  for (let i = 0; i < count; i++) {
    const x = random() * width;
    const y = random() * height * 0.95;
    const dark = darkAt(x, y);
    const size = 0.3 + random() ** 5 * 1.25;
    if (dark > 0.5) {
      ctx.fillStyle = `rgba(255,255,255,${(0.35 + random() * 0.6) * dark})`;
      dot(x, y, size);
      if (size > 0.95) bright.push([x, y, size, random() * 6]);
    } else if (dark < 0.22 && y < height * 0.6 && random() < 0.3) {
      ctx.fillStyle = `rgba(19,19,18,${0.25 + random() * 0.4})`;
      dot(x, y, size * 0.8);
    }
  }

  // Star dust along the Milky Way.
  const dust = Math.round(width * 1.6);
  for (let i = 0; i < dust; i++) {
    const u = random();
    const x = u * width;
    const y = (0.72 - u * 0.55 + normal() * 0.13) * height;
    ctx.fillStyle = `rgba(235,238,255,${0.45 * darkAt(x, Math.max(0, y))})`;
    dot(x, y, 0.3 + random() * 0.35);
  }

  // Galaxies: a soft core, then stars scattered along two winding arms.
  function galaxy(cx, cy, size, tilt, flat, stars) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(1, flat);
    ctx.globalCompositeOperation = 'lighter';
    for (const [r, a] of [
      [1.15, 0.2],
      [0.5, 0.34],
      [0.2, 0.85],
    ]) {
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * r);
      glow.addColorStop(0, `rgba(255,240,220,${a})`);
      glow.addColorStop(0.4, `rgba(190,200,235,${a * 0.36})`);
      glow.addColorStop(1, 'rgba(150,170,230,0)');
      ctx.fillStyle = glow;
      dot(0, 0, size * r);
    }
    for (let i = 0; i < stars; i++) {
      const far = random() ** 0.75;
      const turn = far * 5.4 + (i % 2) * Math.PI + normal() * 0.42;
      const r = size * (0.08 + far * 0.95);
      ctx.fillStyle = `rgba(225,232,255,${(1 - far * 0.72) * 0.55})`;
      dot(Math.cos(turn) * r + normal() * size * 0.05, Math.sin(turn) * r + normal() * size * 0.05, 0.35 + random() * 0.55);
    }
    ctx.restore();
  }
  const unit = Math.min(width * 0.115, height * 0.4);
  galaxy(width * 0.27, height * 0.47, unit, -0.42, 0.46, 2600);
  galaxy(width * 0.79, height * 0.45, unit * 0.45, 0.6, 0.34, 600);
  galaxy(width * 0.5, height * 0.38, unit * 0.2, -0.9, 0.55, 130);
  return { canvas, bright };
}

// Draws thousands of round dots straight into pixels. Rows arrive front to
// back, and a skyline per column hides whatever sits behind a nearer row.
const INK = 19;
const STEPS = 8;

export function makeDots(ctx, width, height, scale) {
  const image = ctx.createImageData(width, height);
  const pixels = new Uint32Array(image.data.buffer);
  const skyline = new Float32Array(width);
  // White paper to ink, for every amount of cover.
  const shades = Uint32Array.from({ length: 256 }, (_, i) => {
    const red = 255 - i;
    const blue = Math.round(255 - Math.min(1, i / (255 - INK)) * (256 - INK));
    return ((255 << 24) | (Math.max(0, blue) << 16) | (red << 8) | red) >>> 0;
  });
  // A dot of each size at each fraction of a pixel, made when first needed.
  const stamps = new Map();
  function stamp(radius, fx, fy) {
    const side = Math.ceil(2 * radius + 1);
    const cover = new Float32Array(side * side);
    const cx = radius + (fx + 0.5) / STEPS;
    const cy = radius + (fy + 0.5) / STEPS;
    for (let i = 0; i < side * 6; i++)
      for (let j = 0; j < side * 6; j++) {
        const dx = (i + 0.5) / 6 - cx;
        const dy = (j + 0.5) / 6 - cy;
        if (dx * dx + dy * dy <= radius * radius) cover[Math.floor(j / 6) * side + Math.floor(i / 6)] += 1 / 36;
      }
    return { side, cover };
  }
  return {
    clear() {
      pixels.fill(0xffffffff);
      skyline.fill(height);
    },
    row(X, Y, kinds, first, count, row, size, alpha) {
      for (let i = first; i < first + count; i++) {
        const kind = kinds[i];
        const radius = size * (kind === 2 ? 1.5 : kind ? 0.95 : 0.6) * scale;
        const left = X[i] * scale - radius;
        const top = Y[i] * scale - radius;
        const x0 = Math.floor(left);
        const y0 = Math.floor(top);
        if (x0 + 2 * radius + 2 < 0 || x0 >= width) continue;
        const fx = Math.floor((left - x0) * STEPS);
        const fy = Math.floor((top - y0) * STEPS);
        const key = ((row * 3 + kind) * STEPS + fx) * STEPS + fy;
        let made = stamps.get(key);
        if (!made) stamps.set(key, (made = stamp(radius, fx, fy)));
        const { side, cover } = made;
        for (let a = 0; a < side; a++) {
          const x = x0 + a;
          if (x < 0 || x >= width) continue;
          const sky = skyline[x];
          for (let b = 0; b < side; b++) {
            const y = y0 + b;
            const seen = sky - y;
            if (seen <= 0) break;
            const ink = cover[b * side + a];
            if (!ink || y < 0) continue;
            const at = y * width + x;
            const now = pixels[at] & 255;
            pixels[at] = shades[Math.round(255 - now + (now - INK) * ink * alpha * (seen < 1 ? seen : 1))];
          }
        }
      }
      for (let i = first; i < first + count - 1; i++) {
        const x0 = X[i] * scale;
        const x1 = X[i + 1] * scale;
        const slope = ((Y[i + 1] - Y[i]) * scale) / (x1 - x0);
        const end = Math.min(width, Math.ceil(x1 - 0.5));
        for (let x = Math.max(0, Math.ceil(x0 - 0.5)); x < end; x++) {
          const y = Y[i] * scale + (x + 0.5 - x0) * slope;
          if (y < skyline[x]) skyline[x] = y;
        }
      }
    },
    show: () => ctx.putImageData(image, 0, 0),
  };
}

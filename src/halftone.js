// Prints an image as halftone dots on a canvas above it, then clears the canvas
// cell by cell from left to right until the real picture shows.
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function develop(canvas, image, { ink = '#131312', paper = '#ffffff', duration = 950 } = {}) {
  cancelAnimationFrame(canvas.frame);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (calm.matches || !width || !image.naturalWidth) {
    canvas.width = canvas.width;
    return;
  }
  const scale = Math.min(devicePixelRatio, 2);
  const cell = Math.max(6, width / 110);
  const columns = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Match object-fit: cover when sampling brightness.
  const small = document.createElement('canvas');
  small.width = columns;
  small.height = rows;
  const sample = small.getContext('2d', { willReadFrequently: true });
  const fit = Math.max(columns / image.naturalWidth, rows / image.naturalHeight);
  const [fx, fy] = getComputedStyle(image).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
  const w = image.naturalWidth * fit;
  const h = image.naturalHeight * fit;
  sample.drawImage(image, (columns - w) * fx, (rows - h) * fy, w, h);
  const { data } = sample.getImageData(0, 0, columns, rows);

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = ink;
  ctx.beginPath();
  const order = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x++) {
      const i = (y * columns + x) * 4;
      const dark = 1 - (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
      const r = cell * 0.66 * Math.sqrt(dark);
      if (r > 0.4) {
        ctx.moveTo((x + 0.5) * cell + r, (y + 0.5) * cell);
        ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, r, 0, 7);
      }
      order.push([(x / columns) * 0.62 + Math.random() * 0.38, x, y]);
    }
  ctx.fill();
  order.sort((a, b) => a[0] - b[0]);
  let done = 0;
  let start;
  function tick(now) {
    start ??= now;
    const progress = (now - start) / duration;
    while (done < order.length && order[done][0] < progress) {
      const [, x, y] = order[done++];
      ctx.clearRect(x * cell - 0.5, y * cell - 0.5, cell + 1, cell + 1);
    }
    if (done < order.length) canvas.frame = requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, width, height);
  }
  canvas.frame = requestAnimationFrame(tick);
}

// Runs `action` once, when the element is well inside the viewport.
export function whenSeen(element, action, threshold = 0.35) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      action();
    },
    { threshold },
  );
  observer.observe(element);
}

export async function ready(image) {
  image.loading = 'eager';
  try {
    await image.decode();
  } catch {
    /* A failed image keeps its alt text. */
  }
  return image;
}

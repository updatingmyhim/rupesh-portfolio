import { strToU8, zipSync } from 'fflate';

export const perSheet = 9;
export const maxPhotos = 24;
export const number = (n) => String(n).padStart(2, '0');
const maxEdge = 1920;

function canvas(width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

function fit(source, width, height) {
  const scale = Math.min(1, width / source.width, height / source.height);
  const c = canvas(
    Math.max(1, Math.round(source.width * scale)),
    Math.max(1, Math.round(source.height * scale)),
  );
  const context = c.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, c.width, c.height);
  return c;
}

function encode(c, type, quality) {
  return new Promise((resolve, reject) =>
    c.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not encode the photo.'));
      },
      type,
      quality,
    ),
  );
}

async function decode(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // Some browsers only decode HEIC via an image element.
    const img = new Image();
    img.src = URL.createObjectURL(file);
    try {
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(img.src);
    }
  }
}

// Draw only the pixels into a fresh canvas. Source names, EXIF and original
// files never enter the archive. Hold one decoded original at a time.
export async function prepare(file) {
  if (
    !/\.(jpe?g|png|webp|avif|heic|heif)$/i.test(file.name) &&
    !/^image\/(jpeg|png|webp|avif|heic|heif)$/i.test(file.type)
  )
    throw new Error('Use JPG, PNG, WebP or AVIF.');
  if (file.size > 32 * 1024 * 1024) throw new Error('Choose a file under 32 MB.');
  const original = await decode(file);
  let image;
  try {
    if (!original.width || !original.height) throw new Error('Could not read this image.');
    image = fit(original, maxEdge, maxEdge);
  } finally {
    original.close?.();
  }
  const { width, height } = image;
  let photo = await encode(image, 'image/webp', 0.89);
  // WebKit can return PNG when WebP export is unavailable.
  if (photo.type === 'image/png' && photo.size > 1024 * 1024) {
    const ctx = image.getContext('2d');
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);
    photo = await encode(image, 'image/jpeg', 0.9);
  }
  const thumb = fit(image, 240, 154);
  image.width = image.height = 1;
  return { photo, thumb, width, height };
}

// A maximum of nine uncropped views share one 768 × 576 JPEG.
// Numeric references correspond to the manifest and the order in the editor.
export async function sheets(items) {
  const result = [];
  for (let start = 0; start < items.length; start += perSheet) {
    const group = items.slice(start, start + perSheet);
    const cols = Math.min(3, group.length);
    const c = canvas(cols * 256, Math.ceil(group.length / cols) * 192);
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.font = 'bold 14px system-ui, sans-serif';
    group.forEach(({ thumb, section }, i) => {
      const x = (i % cols) * 256,
        y = Math.floor(i / cols) * 192;
      ctx.fillStyle = '#f1f2f3';
      ctx.fillRect(x + 6, y + 6, 244, 156);
      ctx.drawImage(
        thumb,
        x + Math.round((256 - thumb.width) / 2),
        y + 7 + Math.round((154 - thumb.height) / 2),
      );
      ctx.fillStyle = '#151515';
      ctx.fillText(number(start + i + 1), x + 9, y + 181);
      ctx.fillStyle = '#4a4a4a';
      ctx.fillText(section, x + 38, y + 181, 203);
    });
    result.push({
      name: 'review-' + number(result.length + 1) + '.jpg',
      blob: await encode(c, 'image/jpeg', 0.8),
    });
  }
  return result;
}

export async function pack(items, previews) {
  const files = {};
  const index = { version: 1, previews: previews.map((p) => p.name), photos: [] };
  for (const page of previews) files[page.name] = new Uint8Array(await page.blob.arrayBuffer());
  for (const [i, item] of items.entries()) {
    const { photo, section, note, width, height } = item;
    const ext = { 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' }[photo.type];
    const id = number(i + 1);
    const path = 'photos/' + id + '.' + ext;
    files[path] = new Uint8Array(await photo.arrayBuffer());
    index.photos.push({ id, path, width, height, section, note });
  }
  files['manifest.json'] = strToU8(JSON.stringify(index, null, 2));
  // The photos are already compressed. Store them without re-compressing.
  return new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' });
}

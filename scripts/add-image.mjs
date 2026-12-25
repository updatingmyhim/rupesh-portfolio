// Prepares images for the site. Location and camera metadata are left out.
//
//   npm run add-photo -- ~/Pictures/taipei.jpg taipei
//   npm run add-screenshot -- ~/Desktop/dashboard.png payee-dashboard
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const [kind, input, id] = process.argv.slice(2);
if (!['photo', 'screenshot'].includes(kind) || !input || !/^[a-z0-9-]+$/.test(id || '')) {
  console.error('Usage: npm run add-photo -- <file> <name>   (lowercase letters, numbers and hyphens)');
  process.exit(1);
}

if (kind === 'photo') {
  await mkdir('public/photos', { recursive: true });
  // rotate() applies the phone's rotation before the metadata goes.
  const upright = await sharp(input).rotate().toBuffer({ resolveWithObject: true });
  const { width, height } = upright.info;
  const wide = width / height > 1.4;
  const full = Math.min(width, wide ? 2880 : 1600);
  const sizes = [...new Set([Math.round(full / 4), Math.round(full / 2), full])];
  const files = [];
  for (const size of sizes) {
    const file = `photos/${id}${size === full ? '' : '-' + size}.webp`;
    await sharp(upright.data).resize({ width: size }).webp({ quality: 84 }).toFile('public/' + file);
    files.push([file, size]);
  }
  if (full < 1080) console.warn(`This photo is only ${width} pixels wide. Use the original file for a sharper result.\n`);
  console.log(`Saved. Add this to src/photos.js and write the alt text, title and caption:

  {
    id: '${id}',
    src: 'photos/${id}.webp',
    width: ${full},
    height: ${Math.round((height * full) / width)},
    sizes: [
${files.map(([file, size]) => `      ['${file}', ${size}],`).join('\n')}
    ],
    alt: '',
    title: '',
    caption: '',
    focus: '50% 50%',${wide ? '\n    wide: true,' : ''}
  },`);
} else {
  await mkdir('public/work', { recursive: true });
  for (const [size, suffix] of [[1600, ''], [800, '-800'], [320, '-320']])
    await sharp(input)
      .resize({ width: size, height: size / 1.6, fit: 'cover', position: 'top' })
      .webp({ quality: size === 320 ? 76 : 88 })
      .toFile(`public/work/${id}${suffix}.webp`);
  console.log(`Saved. Add this to the project's shots in src/content.js:

      { file: '${id}', label: '', caption: '' },`);
}

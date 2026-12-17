import {
  Archive,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Download,
  LayoutGrid,
  LockKeyhole,
  Plus,
  Trash2,
  X,
  createIcons,
} from 'lucide';
import { maxPhotos, number, pack, perSheet, prepare, sheets } from './photo-pack.js';

const $ = (s) => document.querySelector(s);
const picker = $('#picker'),
  drop = $('#drop'),
  list = $('#items'),
  status = $('#status'),
  errors = $('#errors');
const modal = $('#sheets'),
  pages = $('#pages');
const items = [];
const links = new Set();
let busy = false;
let exportMessage = '';

function size(bytes) {
  return bytes < 1024 * 1024
    ? Math.max(1, Math.round(bytes / 1024)) + ' KB'
    : (bytes / 1048576).toFixed(1) + ' MB';
}
function update() {
  const count = items.length;
  drop.classList.toggle('compact', count > 0);
  $('#batch').hidden = !count;
  $('#add span').textContent = count ? 'Add photos' : 'Choose photos';
  $('#add').disabled = busy || count >= maxPhotos;
  $('#count').textContent = 'Photos (' + count + '/' + maxPhotos + ')';
  const n = Math.ceil(count / perSheet);
  $('#total').textContent =
    size(items.reduce((total, item) => total + item.photo.size, 0)) + ' of site images';
  $('#sheet-count').textContent = exportMessage || n + ' preview sheet' + (n === 1 ? '' : 's') + ' included';
  $('#clear').disabled = $('#preview').disabled = $('#download').disabled = busy || !count;
  list.inert = busy;
  for (const [index, item] of items.entries()) {
    const row = item.row;
    row.querySelector('.photo span').textContent = number(index + 1);
    row.querySelector('[data-op="up"]').disabled = index === 0;
    row.querySelector('[data-op="down"]').disabled = index === count - 1;
  }
}

function addRow(name, image) {
  const row = $('#row').content.firstElementChild.cloneNode(true);
  row.querySelector('strong').textContent = name;
  row.querySelector('small').textContent =
    image.width + ' × ' + image.height + ' · ' + size(image.photo.size);
  row.querySelector('img').replaceWith(image.thumb);
  image.thumb.setAttribute('aria-label', 'Preview of ' + name);
  list.append(row);
  return row;
}

function icons() {
  createIcons({
    icons: {
      Archive,
      ArrowUpRight,
      ChevronDown,
      ChevronUp,
      Download,
      LayoutGrid,
      LockKeyhole,
      Plus,
      Trash2,
      X,
    },
    attrs: { 'aria-hidden': 'true' },
  });
}

async function addFiles(files) {
  if (busy || !files.length || modal.open) return;
  busy = true;
  edited();
  const skipped = [];
  let duplicates = 0;
  update();
  for (const [i, file] of files.entries()) {
    if (items.length >= maxPhotos) {
      skipped.push('Batch full. Add the remaining ' + (files.length - i) + ' photos to another ZIP.');
      break;
    }
    status.textContent = 'Preparing photo ' + (i + 1) + ' of ' + files.length + '…';
    try {
      const image = await prepare(file);
      const digest = await crypto.subtle.digest('SHA-256', await image.photo.arrayBuffer());
      const key = new Uint8Array(digest).join('-');
      if (items.some((item) => item.key === key)) {
        duplicates++;
        continue;
      }
      const row = addRow(file.name, image);
      items.push({ ...image, key, row });
      update();
    } catch (e) {
      const message =
        e instanceof DOMException ? 'This browser couldn’t read it. Try a JPG or PNG.' : e.message;
      skipped.push(file.name + ' — ' + message);
    }
  }
  icons();
  busy = false;
  status.textContent = duplicates
    ? 'Skipped ' + duplicates + ' duplicate' + (duplicates === 1 ? '' : 's') + '.'
    : '';
  errors.textContent =
    skipped.slice(0, 3).join(' ') + (skipped.length > 3 ? ' And ' + (skipped.length - 3) + ' more.' : '');
  update();
}

$('#add').onclick = () => picker.click();
picker.onchange = () => {
  const files = Array.from(picker.files);
  picker.value = '';
  addFiles(files);
};
window.addEventListener('paste', (e) => {
  const files = Array.from(e.clipboardData?.files || []);
  if (files.length) {
    e.preventDefault();
    addFiles(files);
  }
});
window.addEventListener('dragover', (e) => {
  if (!e.dataTransfer.types.includes('Files')) return;
  e.preventDefault();
  drop.classList.add('over');
});
window.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) drop.classList.remove('over');
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  drop.classList.remove('over');
  addFiles(Array.from(e.dataTransfer.files));
});

function edited() {
  if (exportMessage) {
    exportMessage = '';
    update();
  }
  status.textContent = '';
  errors.textContent = '';
}
list.addEventListener('input', edited);
list.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button || busy) return;
  const row = button.closest('li');
  const i = items.findIndex((item) => item.row === row);
  const action = button.dataset.op;
  if (action === 'remove') {
    items.splice(i, 1);
    row.remove();
  } else {
    const j = i + (action === 'up' ? -1 : 1);
    if (!items[j]) return;
    if (j < i) items[j].row.before(row);
    else items[j].row.after(row);
    [items[i], items[j]] = [items[j], items[i]];
  }
  edited();
  update();
  if (action === 'remove') {
    (items[Math.min(i, items.length - 1)]?.row.querySelector('[data-op="remove"]') || $('#add')).focus();
  } else {
    (button.disabled ? row.querySelector('select') : button).focus({ preventScroll: true });
  }
});
$('#clear').onclick = () => {
  if (!confirm('Clear this batch and its labels? The original photos will stay on your device.')) return;
  items.length = 0;
  list.replaceChildren();
  edited();
  update();
  $('#add').focus();
};

function download(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

function showSheets(previews) {
  for (const { name, blob } of previews) {
    const url = URL.createObjectURL(blob);
    links.add(url);
    const section = document.createElement('section');
    const img = new Image();
    img.src = url;
    img.alt = name;
    const a = document.createElement('a');
    a.className = 'link';
    a.href = url;
    a.download = name;
    a.textContent = 'Save ' + name + ' · ' + size(blob.size);
    section.append(img, a);
    pages.append(section);
  }
  modal.showModal();
  modal.scrollTop = 0;
}
$('#close').onclick = () => modal.close();
modal.onclose = () => {
  pages.replaceChildren();
  for (const url of links) URL.revokeObjectURL(url);
  links.clear();
};

async function build(onlyPreview) {
  if (busy || !items.length) return;
  busy = true;
  errors.textContent = '';
  exportMessage = onlyPreview ? 'Making preview…' : 'Preparing ZIP…';
  status.textContent = '';
  update();
  try {
    const photos = items.map(({ row, ...item }) => ({
      ...item,
      section: row.querySelector('select').value,
      note: row.querySelector('input').value.trim(),
    }));
    const previews = await sheets(photos);
    if (onlyPreview) {
      exportMessage = '';
      showSheets(previews);
    } else {
      const archive = await pack(photos, previews);
      const name = 'portfolio-photos-' + Date.now() + '.zip';
      download(name, archive);
      exportMessage = 'ZIP ready (' + size(archive.size) + '). Attach it in chat.';
    }
  } catch {
    exportMessage = 'Export failed. Try fewer photos at once.';
  } finally {
    busy = false;
    update();
  }
}
$('#preview').onclick = () => build(true);
$('#download').onclick = () => build(false);
icons();
update();

// Small visual explanations. The playback controls advance the same scene
// that the step buttons select. Numbers come from the documented examples.
const colors = {
  redhat: '#c40000',
  juspay: '#165ceb',
  kestra: '#7139ca',
  tiled: '#315bb3',
  stable: '#b15419',
  shopstr: '#813cb7',
  'scikit-hep': '#18699c',
  python: '#285f8c',
  openmetadata: '#145fca',
  kartograf: '#b04033',
  layer5: '#007867',
  mostro: '#14634c',
  jam: '#a45024',
  citadel: '#5b429e',
  nostream: '#4b4c62',
  kern: '#245b8c',
};
const txt = (x, y, label, size = 13, fill = '#202329', weight = 550, anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}">${label}</text>`;
const box = (x, y, w, h, fill, r = 5, delay = 0) =>
  `<rect class="grow" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" style="--delay:${delay}ms"/>`;
const accent = 'currentColor',
  dim = '#6a6c73',
  faint = '#eceff2',
  ink = '#202329';
const center = (y, label, size = 14, fill = ink) => txt(136, y, label, size, fill, 600, 'middle');
const bar = (y, label, value, fraction, color = accent) =>
  txt(18, y, label, 12, dim) +
  txt(254, y, value, 13, ink, 600, 'end') +
  box(18, y + 10, 236, 11, faint) +
  box(18, y + 10, 236 * fraction, 11, color, 5, y * 1.5);
const pair = (y, left, right, active = false) =>
  box(14, y - 22, 244, 34, active ? '#edf3fc' : '#f4f5f6') +
  txt(25, y, left, 13, dim) +
  txt(247, y, right, 13, active ? accent : ink, 600, 'end');
const trio = (s, labels, values) =>
  labels.map((label, i) => pair(57 + i * 42, label, values[i], s === i)).join('');
const top = (label) => txt(18, 23, label, 11, dim, 500);

function scene(id, s) {
  switch (id) {
    case 'redhat':
      return (
        top('pnpm install  /  Server startup') +
        pair(65, s ? 'vscode-languageserver' : '…server-protocol', s ? 'Declared' : 'Undeclared', s === 1) +
        pair(109, s === 2 ? 'Server' : 'Undeclared imports', ['Crash', '9 → 0', 'Starts'][s], s !== 0) +
        center(151, ['ERR_MODULE_NOT_FOUND', 'One shared copy', '1,455 tests passed'][s], 14, accent)
      );
    case 'juspay':
      return (
        top('Kolu  /  Finished work') +
        Array.from({ length: 20 }, (_, i) =>
          box(
            18 + 24 * (i % 10),
            41 + Math.floor(i / 10) * 26,
            19,
            19,
            i === 0 && s === 0 ? '#f0aa8a' : accent,
            4,
            i * 28,
          ),
        ).join('') +
        center(122, ['File write stalled', 'Cap before copy', '20 records retained'][s], 18, accent) +
        center(147, ['Cleanup waiting', 'Ignore stale copies', 'Startup · Finish · Restore'][s], 12, dim)
      );
    case 'kestra':
      return (
        top('Docker  /  Bind mount') +
        trio(
          s,
          ['Source path', 'Container', 'Feedback'],
          s === 0
            ? ['Missing', 'Starts empty', 'Task fails later']
            : ['Missing', 'Start blocked', 'Path required'],
        )
      );
    case 'tiled':
      return (
        top('Load time  /  Relative to baseline') +
        bar(55, 'Original parser', '100%', 1, '#9ba8ba') +
        bar(111, '128 objects × 16 points', s === 0 ? 'Baseline' : '79%', s === 0 ? 1 : 0.79) +
        center(156, ['1 vector per point', 'Parse directly', '21% less time'][s], 13, accent)
      );
    case 'stable':
      return (
        top('Daily candle  /  Example') +
        trio(
          s,
          ['Timestamp', 'Local · UTC−8', 'Daily label'],
          ['Jan 2 · 00:00 UTC', 'Jan 1 · 16:00', s === 0 ? 'Jan 1' : 'Jan 2'],
        )
      );
    case 'shopstr':
      return (
        top('Order total  /  Test fixture') +
        center(66, '50,000 KRW', 24) +
        center(
          93,
          ['Quote below 1 sat per won', 'Convert before rounding', 'Test rate · 5/7 sats per won'][s],
          13,
          dim,
        ) +
        center(135, ['Value lost', '50,000 × 5/7', '35,714 sats'][s], 23, accent)
      );
    case 'scikit-hep':
      return (
        top('Quantile  /  100 samples') +
        center(57, 'p = 0.07', 19) +
        Array.from(
          { length: 10 },
          (_, i) =>
            box(18 + i * 24, 79, 19, 28, i === (s ? 6 : 7) ? accent : faint, 4, 25 * i) +
            txt(27 + i * 24, 97, i + 1, 11, i === (s ? 6 : 7) ? '#fff' : ink, 500, 'middle'),
        ).join('') +
        center(142, s ? '7th observation' : '8th observation', 17, accent)
      );
    case 'python':
      return (
        top('xmltodict  /  Callback input') +
        pair(65, 'force_cdata', 'str', s !== 0) +
        pair(109, 'force_list', s ? 'object' : 'Mismatch', s !== 0) +
        center(151, 'Postprocessor → force_list', 12, dim)
      );
    case 'openmetadata':
      return (
        top('Impact Analysis  /  Illustration') +
        ['Filtered table', 'CSV file']
          .map((label, i) => {
            const x = 16 + 126 * i;
            return (
              box(x, 41, 114, 79, faint, 6) +
              box(x, 41, 114, 15, accent, 3) +
              (i === 0 || s
                ? [0, 1, 2]
                    .map(
                      (r) =>
                        box(x + 8, 65 + r * 17, 32, 7, '#96a8c2', 2, 70 * r) +
                        box(x + 50, 65 + r * 17, 54, 7, '#bcc9d9', 2, 70 * r),
                    )
                    .join('')
                : txt(x + 57, 94, 'Empty', 13, dim, 500, 'middle')) +
              txt(x + 57, 143, label, 13, ink, 550, 'middle')
            );
          })
          .join('')
      );
    case 'kartograf':
      return (
        top('Routing registry  /  Example path') +
        center(64, 'marina / data / ripe', 19) +
        box(s ? 179 : 62, 75, s ? 35 : 34, 3, accent) +
        center(109, s ? 'Read the filename' : 'Match in folder name', 13, dim) +
        center(143, s ? 'RIPE' : 'ARIN', 21, accent)
      );
    case 'layer5':
      return (
        top('WidgetPicker  /  Preview') +
        box(21, 41, 230, 106, faint, 8) +
        box(21, 41, 230, 30, s ? accent : '#7c8188') +
        txt(32, 61, s ? 'Tenant header' : 'Default header', 13, '#fff') +
        Array.from(
          { length: 3 },
          (_, i) =>
            box(31 + 70 * i, 84, 63, 51, '#fff', 5, 130 * i) +
            box(40 + 70 * i, 93, 24, 9, '#c6d8db') +
            box(40 + 70 * i, 114, 40, 7, '#e2e3e4'),
        ).join('')
      );
    case 'mostro':
      return (
        top('MCP  /  Counterparty rating') +
        center(63, 'rate_counterparty', 19, accent) +
        Array.from(
          { length: 5 },
          (_, i) =>
            box(35 + i * 42, 84, 34, 31, s && i === 3 ? accent : faint, 6, 60 * i) +
            txt(52 + i * 42, 104, i + 1, 13, s && i === 3 ? 'white' : ink, 550, 'middle'),
        ).join('') +
        center(147, s ? 'Example · 4 out of 5' : 'Rating range · 1 to 5', 12, dim)
      );
    case 'jam':
      return (
        top('package.json  /  Minimum versions') +
        pair(66, 'Node.js', s ? '26.7.0' : '26.3.0', !!s) +
        pair(111, 'npm', s ? '11.19.0' : '11.16.0', !!s) +
        center(151, s ? 'Aligned with lockfile' : 'Version mismatch', 12, dim)
      );
    case 'citadel':
      return (
        top('OpenSwap  /  Example list') +
        center(64, 'Suppressed makers', 17) +
        (s === 2
          ? center(101, 'List cleared', 15, accent)
          : [0, 1, 2, 3].map((i) => box(49 + i * 46, 81, 36, 20, '#c2bee1', 6, i * 35)).join('')) +
        (s === 1
          ? box(71, 118, 130, 32, accent, 16) + center(139, 'Clear records', 13, 'white')
          : center(139, s === 2 ? 'No records left' : 'No clear action', 13, dim))
      );
    case 'nostream':
      return (
        top('Migration guide  /  Illustration') +
        [175, 230, 148, 208, 162]
          .map((w, i) => box(18, 40 + i * 16, w, 8, i === 2 ? accent : faint, 4, 40 * i))
          .join('') +
        center(147, s ? 'Portable instructions' : 'Machine-specific path', 15, accent)
      );
    case 'kern':
      return (
        top('Board previews  /  Illustration') +
        [
          [36, 53, 56, 72],
          [108, 40, 57, 85],
          [181, 63, 54, 62],
        ]
          .map(
            ([x, y, w, h], i) =>
              box(x, y, w, h, '#2e3843', 6, i * 100) +
              box(x + 6, y + 7, w - 12, h - 23, s ? '#aad8e5' : '#676f78', 3, 100 * i + 180),
          )
          .join('') +
        center(153, ['Desktop simulator', 'Offscreen capture', 'Published by CI'][s], 14, accent)
      );
  }
}

export function diagram(id, step) {
  return `<svg viewBox="0 0 272 172" width="272" height="172" style="color:${colors[id]}" aria-hidden="true">${scene(id, step)}</svg>`;
}

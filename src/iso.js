// Isometric line drawings, generated as SVG at build time. Each drawing is a
// list of parts. A part carries the offset it moves by when taken apart.
const C = Math.cos(Math.PI / 6);
const at = ([x, y, z = 0]) => [(x - y) * C, (x + y) / 2 - z];
const n = (v) => Math.round(v * 10) / 10;
const path = (points, close = true) =>
  'M' + points.map((p) => at(p).map(n).join(' ')).join('L') + (close ? 'Z' : '');

const face = (points, tone = '') => ({ d: path(points), tone, points });
const line = (points, tone = 'line') => ({ d: path(points, false), tone, points });

// Axis-aligned box. Only the three visible faces are drawn.
function box(x, y, z, w, d, h, tones = {}) {
  const top = z + h;
  return [
    face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, top], [x, y + d, top]], tones.left || 'mid'),
    face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, top], [x + w, y, top]], tones.right || 'dark'),
    face([[x, y, top], [x + w, y, top], [x + w, y + d, top], [x, y + d, top]], tones.top || ''),
  ];
}
const circle = (cx, cy, z, r, from = 0, to = 360, step = 10) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => {
    const a = ((from + i * step) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a), z];
  });
const disc = (cx, cy, z, r, tone) => face(circle(cx, cy, z, r), tone);
// Visible half of a cylinder wall runs from -45° to 135° in this projection.
function drum(cx, cy, z, r, h, tones = {}) {
  return [
    face([...circle(cx, cy, z, r, -45, 135), ...circle(cx, cy, z + h, r, -45, 135).reverse()], tones.side || 'mid'),
    disc(cx, cy, z + h, r, tones.top || ''),
  ];
}
const grid = (x, y, z, w, d, cols, rows) => [
  ...Array.from({ length: cols - 1 }, (_, i) => line([[x + (w * (i + 1)) / cols, y, z], [x + (w * (i + 1)) / cols, y + d, z]], 'thin')),
  ...Array.from({ length: rows - 1 }, (_, i) => line([[x, y + (d * (i + 1)) / rows, z], [x + w, y + (d * (i + 1)) / rows, z]], 'thin')),
];
const part = (shapes, move = [0, 0, 0], delay = 0) => ({ shapes: shapes.flat(), move, delay });

const board = (z, tone) => [
  ...box(8, 8, z, 84, 84, 4, { top: tone }),
  ...box(20, 22, z + 4, 26, 20, 5, { top: 'dark' }),
  ...box(56, 50, z + 4, 22, 28, 8),
  ...box(24, 62, z + 4, 14, 14, 10, { top: 'red' }),
  ...[0, 1, 2, 3].map((i) => line([[56 + i * 6, 18, z + 4], [56 + i * 6, 40, z + 4]], 'thin')),
];
const panelX = () => [
  face([[100, 0, 0], [100, 100, 0], [100, 100, 100], [100, 0, 100]], 'ink'),
  ...[1, 2, 3].map((i) => line([[100, i * 25, 4], [100, i * 25, 96]], 'cell')),
  ...[1, 2, 3, 4].map((i) => line([[100, 4, i * 20], [100, 96, i * 20]], 'cell')),
];
const panelY = () => [
  face([[0, 100, 0], [100, 100, 0], [100, 100, 100], [0, 100, 100]], 'ink'),
  ...[1, 2, 3].map((i) => line([[i * 25, 100, 4], [i * 25, 100, 96]], 'cell')),
  ...[1, 2, 3, 4].map((i) => line([[4, 100, i * 20], [96, 100, i * 20]], 'cell')),
];
const sheet = (z, mark = -1) => [
  ...box(0, 0, z, 110, 86, 3, { top: 'white' }),
  ...(mark >= 0
    ? [face([[0, mark * 14.3, z + 3], [110, mark * 14.3, z + 3], [110, (mark + 1) * 14.3, z + 3], [0, (mark + 1) * 14.3, z + 3]], 'red')]
    : []),
  ...grid(0, 0, z + 3, 110, 86, 4, 6),
];
const store = (z, tone) => [
  ...drum(55, 55, z, 50, 26, { top: tone }),
  line(circle(55, 55, z + 13, 50, -45, 135), 'thin'),
  disc(90, 90, z + 13, 2.6, 'red'),
];

export const drawings = {
  // Drawn from back to front: parts later in the list cover earlier ones.
  cubesat: [
    part(box(0, 0, 0, 100, 100, 6), [0, 0, -46]),
    part(board(14), [0, 0, -14], 1),
    part(board(42), [0, 0, 24], 2),
    part(board(70), [0, 0, 62], 3),
    part(panelY(), [-10, 74, -10], 1),
    part(panelX(), [74, -10, -10], 1),
    part([...box(0, 0, 100, 100, 100, 7), disc(50, 50, 107, 33, 'mid')], [0, 0, 100], 4),
    part([...drum(50, 50, 107, 27, 20, { top: 'ink' }), disc(50, 50, 127, 17, 'dark'), disc(46, 46, 127, 6, 'red')], [0, 0, 134], 5),
  ],
  bank: [
    part([...box(-10, -10, 0, 140, 110, 8), ...box(0, 0, 8, 120, 90, 7)], [0, 0, -34]),
    part([...box(16, 12, 15, 88, 60, 52, { left: 'dark', right: 'mid' }), face([[50, 72, 15], [70, 72, 15], [70, 72, 50], [50, 72, 50]], 'ink')], [0, 0, 0], 1),
    part([0, 1, 2, 3].map((i) => drum(14 + i * 30.6, 81, 15, 5.5, 52)).flat(), [0, 34, 0], 1),
    part(box(2, 2, 67, 116, 88, 9), [0, 0, 40], 2),
    part([
      face([[2, 90, 76], [118, 90, 76], [60, 90, 106]], ''),
      face([[118, 2, 76], [118, 90, 76], [60, 90, 106], [60, 2, 106]], 'mid'),
      face([[52, 90, 82], [68, 90, 82], [60, 90, 92]], 'red'),
    ], [0, 0, 74], 3),
    part([...box(128, 34, 58, 46, 34, 4, { top: 'white' }), line([[136, 42, 62], [164, 42, 62]], 'thin'), line([[136, 50, 62], [154, 50, 62]], 'thin'), disc(167, 60, 62, 4, 'red')], [40, 0, 16], 4),
    part([...box(128, 34, 86, 46, 34, 4, { top: 'white' }), line([[136, 42, 90], [164, 42, 90]], 'thin'), line([[136, 50, 90], [148, 50, 90]], 'thin'), disc(167, 60, 90, 4, 'red')], [40, 0, 52], 5),
  ],
  database: [
    part(box(-8, -8, 0, 126, 126, 7), [0, 0, -30]),
    part(store(7), [0, 0, 0], 1),
    part(store(36), [0, 0, 34], 2),
    part(store(65), [0, 0, 68], 3),
    part([
      line([[42, 55, 118], [42, 55, 136], [48, 55, 144], [62, 55, 144], [68, 55, 136], [68, 55, 118]], 'shackle'),
      ...box(35, 42, 94, 40, 26, 26, { left: 'red', right: 'redder', top: 'red' }),
      line([[55, 68, 110], [55, 68, 102]], 'lock'),
    ], [0, 0, 108], 4),
  ],
  sheets: [
    part(sheet(0), [0, 0, -30]),
    part(sheet(14, 3), [0, 0, 8], 1),
    part(sheet(28), [0, 0, 46], 2),
    part(sheet(42), [0, 0, 84], 3),
    part([
      face(circle(78, 58, 64, 25), 'glass'),
      line(circle(78, 58, 64, 25), 'shackle'),
      line([[96, 76, 64], [122, 102, 64]], 'shackle'),
    ], [26, 26, 112], 4),
  ],
  archery: [
    part(drum(60, 60, 0, 62, 8, { top: 'white' }), [0, 0, -22]),
    part(drum(60, 60, 8, 48, 5, { top: 'ink', side: 'dark' }), [0, 0, 8], 1),
    part(drum(60, 60, 13, 34, 5, { top: 'white' }), [0, 0, 38], 2),
    part(drum(60, 60, 18, 18, 5, { top: 'red', side: 'redder' }), [0, 0, 68], 3),
    part([
      line([[60, 60, 23], [60, 60, 118]], 'shackle'),
      face([[60, 60, 118], [60, 72, 130], [60, 72, 106], [60, 60, 94]], 'red'),
      face([[60, 60, 118], [72, 60, 130], [72, 60, 106], [60, 60, 94]], 'redder'),
    ], [0, 0, 104], 4),
  ],
  lectern: [
    part(box(10, 10, 0, 90, 70, 8), [0, 0, -24]),
    part(box(38, 28, 8, 30, 30, 58), [0, 0, 6], 1),
    part([
      face([[22, 70, 66], [86, 70, 66], [86, 70, 72], [22, 70, 72]], 'mid'),
      face([[86, 18, 88], [86, 70, 66], [86, 70, 72], [86, 18, 94]], 'dark'),
      face([[22, 18, 94], [86, 18, 94], [86, 70, 72], [22, 70, 72]], 'white'),
      line([[34, 34, 88], [74, 34, 88]], 'thin'), line([[34, 44, 84], [74, 44, 84]], 'thin'), line([[34, 54, 79.5], [60, 54, 79.5]], 'thin'),
    ], [0, 0, 36], 2),
    part([line([[54, 18, 94], [54, 18, 122], [54, 30, 134]], 'shackle'), ...drum(54, 33, 130, 7, 15, { top: 'red', side: 'redder' })], [0, 0, 70], 3),
    part([line(circle(54, 33, 140, 20, -70, 160), 'thin'), line(circle(54, 33, 140, 32, -60, 150), 'thin'), line(circle(54, 33, 140, 44, -50, 140), 'thin')], [0, 0, 70], 4),
  ],
  laptop: [
    part([
      ...box(0, 0, 0, 120, 84, 6, { top: 'white' }),
      ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 9 }, (_, c) => face([[10 + c * 11.4, 14 + r * 11, 6], [19 + c * 11.4, 14 + r * 11, 6], [19 + c * 11.4, 22.6 + r * 11, 6], [10 + c * 11.4, 22.6 + r * 11, 6]], r === 1 && c === 4 ? 'red' : 'mid'))).flat(),
      face([[42, 62, 6], [78, 62, 6], [78, 78, 6], [42, 78, 6]], 'mid'),
    ], [0, 30, -20]),
    part([
      ...box(0, -5, 6, 120, 5, 82, { left: 'ink', top: '' }),
      ...[0, 1, 2, 3, 4].map((i) => line([[12 + (i % 3) * 8, 0, 74 - i * 13], [[70, 92, 58, 84, 40][i], 0, 74 - i * 13]], i === 2 ? 'code-red' : 'code')),
    ], [0, -26, 26], 1),
    part([...drum(142, 20, 0, 14, 22, { top: 'dark' }), line([[156, 24, 18], [166, 24, 16], [166, 24, 8], [155, 24, 6]], 'shackle')], [30, -10, 0], 2),
  ],
  certificate: [
    part(box(0, 0, 0, 124, 90, 4, { top: 'mid' }), [0, 0, -20]),
    part([
      ...box(6, 6, 6, 112, 78, 3, { top: 'white' }),
      face([[13, 13, 9], [111, 13, 9], [111, 77, 9], [13, 77, 9]], 'white'),
      line([[34, 28, 9], [90, 28, 9]], 'shackle'), line([[26, 40, 9], [98, 40, 9]], 'thin'), line([[26, 49, 9], [98, 49, 9]], 'thin'), line([[26, 58, 9], [70, 58, 9]], 'thin'),
    ], [0, 0, 22], 1),
    part([
      face([[84, 66, 12], [92, 66, 12], [92, 96, 12], [88, 91, 12], [84, 96, 12]], 'red'),
      face([[95, 66, 12], [103, 66, 12], [103, 96, 12], [99, 91, 12], [95, 96, 12]], 'redder'),
      ...drum(94, 64, 10, 15, 6, { top: 'red', side: 'redder' }), disc(94, 64, 16, 9, 'white'),
    ], [0, 0, 62], 2),
  ],
};

// Returns the markup and a viewBox that fits the assembled and open states.
export function draw(name) {
  const parts = drawings[name];
  let box = [Infinity, Infinity, -Infinity, -Infinity];
  const groups = parts.map(({ shapes, move, delay }) => {
    const [dx, dy] = at(move);
    for (const shape of shapes)
      for (const point of shape.points) {
        const [x, y] = at(point);
        for (const [a, b] of [[x, y], [x + dx, y + dy]])
          box = [Math.min(box[0], a), Math.min(box[1], b), Math.max(box[2], a), Math.max(box[3], b)];
      }
    const body = shapes.map(({ d, tone }) => `<path d="${d}"${tone ? ` class="${tone}"` : ''}/>`).join('');
    return `<g style="--dx:${n(dx)}px;--dy:${n(dy)}px;--order:${delay}">${body}</g>`;
  });
  const [x0, y0, x1, y1] = box;
  return { viewBox: [x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12].map(n).join(' '), markup: groups.join('') };
}

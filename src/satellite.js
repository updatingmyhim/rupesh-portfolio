// Illustrative 1U stack. Most small features share geometry within a moving part.
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  PMREMGenerator,
  ACESFilmicToneMapping,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const Pi = Math.PI;
const signs = [-1, 1];
function decal(draw, w = 512, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function panelTexture() {
  return decal((ctx, w, h) => {
    ctx.fillStyle = '#151c25';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        ctx.save();
        ctx.translate(16 + j * 246, 15 + i * 166);
        ctx.beginPath();
        ctx.moveTo(12, 0);
        for (const [x, y] of [
          [222, 0],
          [234, 12],
          [234, 140],
          [222, 152],
          [12, 152],
          [0, 140],
          [0, 12],
        ])
          ctx.lineTo(x, y);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 200, 180);
        grad.addColorStop(0, '#16274a');
        grad.addColorStop(0.47, '#283657');
        grad.addColorStop(1, '#0d162e');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = '#927446';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.clip();
        ctx.fillStyle = '#98a4b480';
        for (let y = 4; y < 152; y += 5) ctx.fillRect(0, y, 235, 1);
        for (const x of [14, 116, 218]) {
          ctx.fillStyle = '#9fa3a5';
          ctx.fillRect(x, 0, 2, 154);
          ctx.fillStyle = '#d4ac60';
          ctx.fillRect(x - 2, 56, 6, 34);
        }
        ctx.restore();
      }
  });
}

function circuitTexture() {
  return decal((ctx, w, h) => {
    ctx.fillStyle = '#0b3734';
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 36; i++) {
      ctx.strokeStyle = i % 3 ? '#206057' : '#789475';
      ctx.beginPath();
      ctx.moveTo(i * 13, 0);
      ctx.lineTo(i * 13, 82 + i * 6);
      ctx.lineTo(i * 13 + 60, 142 + i * 6);
      ctx.lineTo(i * 13 + 60, h);
      ctx.stroke();
      ctx.fillStyle = '#d9b76e';
      ctx.fillRect(i * 13 - 2, 80 + i * 6, 5, 5);
    }
    ctx.fillStyle = '#dbca8a';
    for (let i = 0; i < 24; i++) ctx.fillRect(50 + i * 18, 460, 12, 31);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 21px monospace';
    ctx.fillText('BYOS  01  /  PCB', 32, 43);
  });
}

function materials() {
  const mat = (color, metalness = 0.6, roughness = 0.35, map = null) =>
    new MeshStandardMaterial({ color, metalness, roughness, map });
  return {
    silver: mat(0xd1d4d6, 0.92, 0.28),
    polish: mat(0xe3e6ec, 0.95, 0.15),
    alloy: mat(0x747b84, 0.86, 0.38),
    gold: mat(0xffbf54, 0.86, 0.25),
    brass: mat(0xc79542, 0.78, 0.38),
    black: mat(0x131820, 0.52, 0.31),
    glass: mat(0x14265a, 0.78, 0.11),
    red: mat(0xf43f25, 0.26, 0.27),
    board: mat(0x073d36, 0.35, 0.54),
    pcb: mat(0xffffff, 0.25, 0.52, circuitTexture()),
    solar: mat(0xffffff, 0.48, 0.31, panelTexture()),
    name: mat(
      0xffffff,
      0.38,
      0.38,
      decal(
        (ctx, w, h) => {
          ctx.fillStyle = '#f4f4f0';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#151515';
          ctx.font = 'bold 70px monospace';
          ctx.fillText('BYOS-1', 24, 90);
          ctx.fillStyle = '#ef3828';
          ctx.fillRect(309, 35, 11, 64);
          for (let i = 0; i < 25; i++) {
            ctx.fillStyle = '#151515';
            ctx.fillRect(342 + i * 6, 30, (i % 3) + 1, 72);
          }
        },
        512,
        128,
      ),
    ),
  };
}

function buildModel(scene) {
  const hub = new Group();
  scene.add(hub);
  const m = materials();
  const bodies = [];
  function group(x, y, z, dy, dx = 0, dz = 0) {
    const obj = new Group();
    hub.add(obj);
    bodies.push({ obj, x, y, z, dy, dx, dz });
    return obj;
  }
  function box(parent, mat, x, y, z, w, h, d, bevel = 0) {
    const geo = bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new BoxGeometry(w, h, d).toNonIndexed();
    const item = new Mesh(geo, mat);
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }
  function tube(parent, mat, x, y, z, r, h, axis = 'y', n = 32) {
    const geo = new CylinderGeometry(r, r, h, n).toNonIndexed();
    const item = new Mesh(geo, mat);
    item.position.set(x, y, z);
    if (axis === 'x') item.rotation.z = Pi / 2;
    if (axis === 'z') item.rotation.x = Pi / 2;
    parent.add(item);
    return item;
  }
  function screw(parent, x, y, z, axis = 'y') {
    tube(parent, m.alloy, x, y, z, 0.044, 0.018, axis, 16);
    tube(
      parent,
      m.black,
      x,
      y + (axis === 'y' ? 0.01 : 0),
      z + (axis === 'z' ? 0.01 : 0),
      0.022,
      0.019,
      axis,
      6,
    );
  }
  // Four internal boards, separately populated so the rotation reveals new details.
  for (let i = 0; i < 4; i++) {
    const board = group(0, -0.6 + 0.4 * i, 0, (i - 1.5) * 0.54);
    board.rotation.y = Pi * 0.5 * i;
    box(board, m.board, 0, 0, 0, 1.66, 0.067, 1.66, 0.021);
    box(board, m.pcb, 0, 0.035, 0, 1.62, 0.008, 1.62);
    for (const a of signs)
      for (const b of signs) {
        tube(board, m.brass, 0.745 * a, 0.177, 0.745 * b, 0.053, 0.34, 'y', 6);
        screw(board, 0.745 * a, 0.355, 0.745 * b);
      }
    if (i === 0) {
      for (const x of [-0.47, 0, 0.47]) {
        tube(board, m.black, x, 0.18, 0, 0.175, 1.27, 'z');
        tube(board, m.gold, x, 0.18, 0.63, 0.16, 0.04, 'z');
        tube(board, m.alloy, x, 0.18, 0.56, 0.178, 0.06, 'z');
        box(board, m.red, x, 0.35, 0, 0.075, 0.01, 0.64);
      }
    } else {
      box(board, m.black, -0.08, 0.11, -0.02, 0.62, 0.14, 0.61, 0.02);
      box(board, i === 2 ? m.silver : m.alloy, -0.08, 0.185, -0.02, 0.46, 0.025, 0.46, 0.01);
      for (const a of signs)
        for (let j = 0; j < 10; j++) {
          box(board, m.gold, -0.08 + a * 0.339, 0.07, -0.25 + j * 0.052, 0.085, 0.052, 0.023);
          box(board, m.gold, -0.31 + j * 0.052, 0.07, -0.02 + a * 0.34, 0.023, 0.052, 0.085);
        }
      for (let k = 0; k < 6; k++) {
        box(board, m.black, -0.54 + k * 0.197, 0.09, 0.53, 0.137, 0.1, 0.156);
        box(board, m.silver, -0.54 + k * 0.197, 0.1, 0.612, 0.108, 0.06, 0.018);
        box(board, m.brass, 0.56, 0.073, -0.6 + k * 0.165, 0.19, 0.081, 0.092);
      }
      if (i === 1) tube(board, m.alloy, 0.1, 0.211, 0, 0.398, 0.21);
      box(board, m.alloy, -0.56, 0.123, -0.12, 0.165, 0.18, 0.78, 0.025);
    }
    box(board, m.black, 0, 0.106, -0.69, 0.97, 0.135, 0.118);
    for (let k = 0; k < 18; k++) box(board, m.gold, -0.43 + k * 0.05, 0.214, -0.69, 0.024, 0.105, 0.028);
  }
  // Rail extrusions and photovoltaic side plates.
  for (const a of signs)
    for (const b of signs) {
      const rail = group(a * 0.932, 0, b * 0.932, 0, a * 0.39, b * 0.39);
      box(rail, m.silver, 0, 0, 0, 0.144, 2.22, 0.144, 0.017);
      box(rail, m.alloy, 0, 0, b * 0.073, 0.048, 1.75, 0.006);
      box(rail, m.alloy, a * 0.073, 0, 0, 0.006, 1.75, 0.048);
      for (const y of [-0.95, 0, 0.95]) {
        tube(rail, m.black, 0, y, b * 0.074, 0.033, 0.01, 'z', 8);
        tube(rail, m.black, a * 0.074, y, 0, 0.033, 0.01, 'x', 8);
      }
    }
  for (let i = 0; i < 4; i++) {
    const angle = (i * Pi) / 2,
      a = Math.sin(angle),
      b = Math.cos(angle);
    const side = group(a * 0.944, 0, b * 0.944, 0, a * 1.43, b * 1.43);
    side.rotation.y = angle;
    box(side, m.alloy, 0, 0, 0, 1.73, 1.79, 0.061, 0.019);
    box(side, m.black, 0, 0, 0.035, 1.655, 1.725, 0.025);
    box(side, m.solar, 0, 0, 0.054, 1.581, 1.656, 0.016);
    box(side, m.pcb, 0, 0, -0.038, 1.57, 1.62, 0.013);
    for (const x of signs)
      for (const y of signs) {
        tube(side, m.gold, x * 0.77, y * 0.805, 0.067, 0.036, 0.022, 'z', 12);
        tube(side, m.black, x * 0.77, y * 0.805, 0.08, 0.017, 0.016, 'z', 6);
      }
    for (let j = -1; j < 2; j++)
      for (const a of signs) box(side, m.gold, a * 0.812, j * 0.55, 0.067, 0.05, 0.115, 0.017);
    if (!i) box(side, m.name, 0, -0.64, 0.076, 0.81, 0.196, 0.022);
  }
  for (const a of signs) {
    const end = group(0, 0.966 * a, 0, a * 1.43);
    box(end, m.silver, 0, 0, 0, 1.816, 0.16, 1.816, 0.046);
    box(end, m.black, 0, a * 0.09, 0, 1.62, 0.046, 1.62, 0.03);
    box(end, m.brass, 0, a * 0.121, 0, 1.495, 0.032, 1.495, 0.018);
    box(end, m.alloy, 0, a * 0.143, 0, 1.42, 0.028, 1.42, 0.012);
    for (const x of signs)
      for (const z of signs) {
        box(end, m.silver, x * 0.87, 0, z * 0.87, 0.27, 0.22, 0.27, 0.026);
        screw(end, x * 0.876, a * 0.116, z * 0.876);
        screw(end, x * 0.55, a * 0.166, z * 0.55);
        tube(end, m.gold, x * 0.808, a * 0.13, z * 0.3, 0.067, 0.09, 'y', 6);
        tube(end, m.black, x * 0.808, a * 0.173, z * 0.3, 0.041, 0.019);
      }
    for (let j = -3; j <= 3; j++) {
      box(end, m.black, j * 0.194, 0, 0.91, 0.118, 0.066, 0.012, 0.007);
      box(end, m.black, 0.91, 0, j * 0.194, 0.012, 0.066, 0.118, 0.007);
    }
    if (a === 1) {
      for (const [r, y, h, mat] of [
        [0.485, 0.21, 0.1, m.black],
        [0.453, 0.263, 0.095, m.polish],
        [0.391, 0.326, 0.11, m.black],
        [0.386, 0.397, 0.045, m.gold],
        [0.353, 0.455, 0.103, m.black],
        [0.364, 0.514, 0.035, m.polish],
        [0.333, 0.534, 0.028, m.black],
        [0.269, 0.55, 0.023, m.glass],
        [0.174, 0.563, 0.009, m.black],
        [0.114, 0.569, 0.008, m.glass],
      ])
        tube(end, mat, 0, y, 0, r, h, 'y', 56);
      for (let k = 0; k < 32; k++) {
        const angle = (k * Pi) / 16;
        tube(end, m.alloy, 0.392 * Math.cos(angle), 0.339, 0.392 * Math.sin(angle), 0.012, 0.084, 'y', 6);
      }
      box(end, m.red, -0.56, 0.188, 0.22, 0.109, 0.07, 0.456, 0.012);
      box(end, m.silver, 0.57, 0.18, -0.16, 0.12, 0.08, 0.552, 0.009);
    } else {
      tube(end, m.black, 0, -0.21, 0, 0.41, 0.14);
      tube(end, m.gold, 0, -0.3, 0, 0.28, 0.065);
      for (const side of signs) {
        const x = side * 0.7;
        tube(end, m.gold, x, -0.192, 0.43, 0.085, 0.162, 'y', 6);
        tube(end, m.polish, x + side * 0.47, -0.273, 0.43, 0.012, 1.21, 'x');
        tube(end, m.black, x + side * 0.16, -0.27, 0.43, 0.028, 0.27, 'x');
      }
    }
  }
  // A single draw per material per moving section.
  for (const { obj } of bodies) {
    const buckets = new Map();
    for (const item of [...obj.children]) {
      item.updateMatrix();
      const g = item.geometry.applyMatrix4(item.matrix);
      if (!buckets.has(item.material)) buckets.set(item.material, []);
      buckets.get(item.material).push(g);
      obj.remove(item);
    }
    for (const [mat, parts] of buckets) {
      obj.add(new Mesh(mergeGeometries(parts), mat));
      parts.forEach((p) => p.dispose());
    }
  }
  return function pose(t, spread, dx, dy) {
    hub.rotation.set(0.51 + t * 0.13 + dy * 0.085, -0.54 + 1.52 * t + dx * 0.13, -0.29 + 0.48 * t, 'ZXY');
    hub.scale.setScalar(1 / (1 + spread * 1.04));
    for (const b of bodies) b.obj.position.set(b.x + spread * b.dx, b.y + spread * b.dy, b.z + spread * b.dz);
  };
}

export function createSatellite(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.z = 7;
  const room = new RoomEnvironment();
  const environment = new PMREMGenerator(renderer);
  const target = environment.fromScene(room, 0.025);
  scene.environment = target.texture;
  scene.environmentIntensity = 1.35;
  room.dispose();
  environment.dispose();
  const key = new DirectionalLight(new Color(0xfff8ec), 2.25);
  key.position.set(4, 7, 5);
  const edge = new DirectionalLight(0xd4e6ff, 2.7);
  edge.position.set(-5, 3, -3);
  scene.add(new HemisphereLight(0xebf2ff, 0xc7c2c0, 1.3), key, edge);
  const pose = buildModel(scene);
  let size = 0;
  return (t, spread, dx = 0, dy = 0, pixels = 900) => {
    if (size !== pixels) {
      size = pixels;
      renderer.setSize(size, size, false);
    }
    pose(t, spread, dx, dy);
    renderer.render(scene, camera);
  };
}

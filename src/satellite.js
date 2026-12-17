// A 1U CubeSat concept. All dimensions are in units of half the chassis width.
import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  LatheGeometry,
  Vector2,
  ACESFilmicToneMapping,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lightStudio, materials } from './optics.js';

const Pi = Math.PI;
const signs = [-1, 1];
function buildModel(scene) {
  const hub = new Group();
  scene.add(hub);
  const m = materials(scene.environment);
  const bodies = [];
  const internals = [];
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
  function screw(parent, x, y, z, scale = 0.76) {
    tube(parent, m.shade, x, y + 0.003, z, 0.067 * scale, 0.009, 'y', 18);
    tube(parent, m.alloy, x, y + 0.01, z, 0.055 * scale, 0.012, 'y', 18);
    tube(parent, m.silver, x, y + 0.018, z, 0.042 * scale, 0.009, 'y', 18);
    tube(parent, m.shade, x, y + 0.023, z, 0.024 * scale, 0.005, 'y', 6);
  }
  // Four internal boards, separately populated so the rotation reveals new details.
  for (let i = 0; i < 4; i++) {
    const board = group(0, -0.6 + 0.4 * i, 0, (i - 1.5) * 0.505);
    internals.push(board);
    board.rotation.y = Pi * 0.5 * i;
    box(board, m.board, 0, 0, 0, 1.66, 0.067, 1.66, 0.021);
    box(board, m.pcb, 0, 0.035, 0, 1.62, 0.008, 1.62);
    for (const a of signs)
      for (const b of signs) {
        tube(board, m.brass, 0.745 * a, 0.177, 0.745 * b, 0.053, 0.34, 'y', 6);
        tube(board, m.gold, a * 0.745, 0.049, b * 0.745, 0.078, 0.028, 'y', 16);
        tube(board, m.polish, a * 0.745, 0.316, b * 0.745, 0.061, 0.028, 'y', 10);
        screw(board, 0.745 * a, 0.341, 0.745 * b, 0.72);
      }
    if (i === 0) {
      for (const x of [-0.47, 0, 0.47]) {
        tube(board, m.housing, x, 0.18, 0, 0.169, 1.27, 'z');
        for (const s of signs) {
          tube(board, m.black, x, 0.18, s * 0.44, 0.174, 0.107, 'z');
          tube(board, m.silver, x, 0.18, s * 0.44, 0.176, 0.023, 'z');
          tube(board, m.steel, x, 0.18, s * 0.64, 0.153, 0.019, 'z');
        }
        tube(board, m.black, x, 0.18, 0.65, 0.121, 0.018, 'z');
        tube(board, m.gold, x, 0.18, 0.661, 0.085, 0.014, 'z');
        tube(board, m.polish, x, 0.18, 0.67, 0.053, 0.013, 'z');
        tube(board, m.alloy, x, 0.18, 0.56, 0.178, 0.06, 'z');
        box(board, m.alloy, x, 0.349, 0, 0.036, 0.006, 0.46);
      }
    } else {
      box(board, m.chip, -0.08, 0.11, -0.02, 0.62, 0.14, 0.61, 0.02);
      if (i === 3) {
        box(board, m.steel, -0.08, 0.195, -0.02, 0.543, 0.032, 0.543, 0.01);
        for (let n = -4; n <= 4; n++)
          box(board, m.alloy, n * 0.058 - 0.08, 0.24, -0.02, 0.028, 0.063, 0.508, 0.006);
      } else if (i === 2) {
        box(board, m.silver, -0.08, 0.185, -0.02, 0.46, 0.025, 0.46, 0.01);
        box(board, m.chip, -0.08, 0.199, -0.02, 0.34, 0.014, 0.34, 0.005);
      }
      for (const a of signs)
        for (let j = 0; j < 10; j++) {
          box(board, m.gold, -0.08 + a * 0.339, 0.07, -0.25 + j * 0.052, 0.085, 0.052, 0.023);
          box(board, m.gold, -0.31 + j * 0.052, 0.07, -0.02 + a * 0.34, 0.023, 0.052, 0.085);
        }
      for (let k = 0; k < 6; k++) {
        box(board, m.chip, -0.54 + k * 0.197, 0.09, 0.53, 0.137, 0.1, 0.156, 0.009);
        box(board, m.silver, -0.54 + k * 0.197, 0.1, 0.612, 0.108, 0.06, 0.018);
        box(board, m.chip, 0.56, 0.078, -0.565 + k * 0.165, 0.19, 0.08, 0.092, 0.006);
        for (const a of signs)
          box(board, m.brass, 0.56 + a * 0.09, 0.08, -0.565 + k * 0.165, 0.041, 0.084, 0.091);
      }
      if (i === 1) {
        tube(board, m.housing, 0, 0.197, 0, 0.389, 0.216);
        tube(board, m.polish, 0, 0.31, 0, 0.376, 0.028);
        tube(board, m.steel, 0, 0.33, 0, 0.33, 0.032);
        tube(board, m.brass, 0, 0.351, 0, 0.106, 0.023);
      }
      box(board, m.steel, -0.563, 0.129, -0.12, 0.194, 0.184, 0.78, 0.013);
      for (let j = -3; j <= 3; j++) {
        box(board, m.shade, -0.565, 0.225, j * 0.091 - 0.12, 0.123, 0.012, 0.064);
        box(board, m.gold, -0.568, 0.236, j * 0.091 - 0.12, 0.017, 0.024, 0.022);
      }
    }
    box(board, m.black, 0, 0.106, -0.69, 0.97, 0.135, 0.118);
    for (let k = 0; k < 18; k++) box(board, m.gold, -0.43 + k * 0.05, 0.214, -0.69, 0.024, 0.105, 0.028);
  }
  // Revolve a radius / height cross section around the local Y axis.
  function lathe(parent, material, outline, count = 88) {
    const shape = new LatheGeometry(
      outline.map(([x, y]) => new Vector2(x, y)),
      count,
    );
    const item = new Mesh(shape.toNonIndexed(), material);
    parent.add(item);
    return item;
  }
  function optic() {
    // The base flange stays on the plate as the optical assembly lifts.
    const barrel = group(0, 1.13, 0, 2.04);
    lathe(barrel, m.black, [
      [0, 0],
      [0.548, 0],
      [0.59, 0.018],
      [0.59, 0.075],
      [0.55, 0.11],
      [0.55, 0.307],
      [0.51, 0.323],
      [0.4, 0.323],
      [0.4, 0.04],
      [0, 0.04],
    ]);
    lathe(barrel, m.polish, [
      [0.575, 0.018],
      [0.601, 0.029],
      [0.608, 0.042],
      [0.608, 0.064],
      [0.599, 0.075],
      [0.565, 0.078],
    ]);
    lathe(barrel, m.housing, [
      [0.554, 0.08],
      [0.572, 0.09],
      [0.572, 0.17],
      [0.56, 0.18],
    ]);
    // Fine radial grooves around the focus collar.
    for (let i = 0; i < 100; i++) {
      const a = (i * Pi) / 50;
      box(barrel, m.alloy, Math.sin(a) * 0.575, 0.124, Math.cos(a) * 0.575, 0.013, 0.079, 0.013).rotation.y =
        a;
    }
    lathe(barrel, m.polish, [
      [0.546, 0.162],
      [0.587, 0.172],
      [0.594, 0.187],
      [0.594, 0.198],
      [0.589, 0.202],
      [0.582, 0.204],
      [0.582, 0.206],
      [0.591, 0.21],
      [0.594, 0.218],
      [0.594, 0.271],
      [0.591, 0.285],
      [0.583, 0.295],
      [0.571, 0.303],
      [0.558, 0.305],
      [0.533, 0.305],
      [0.524, 0.296],
    ]);
    lathe(barrel, m.black, [
      [0.539, 0.298],
      [0.548, 0.307],
      [0.547, 0.322],
      [0.534, 0.334],
      [0.496, 0.334],
      [0.479, 0.314],
    ]);
    lathe(barrel, m.polish, [
      [0.494, 0.316],
      [0.498, 0.338],
      [0.492, 0.345],
      [0.473, 0.345],
      [0.459, 0.338],
      [0.458, 0.323],
    ]);
    lathe(barrel, m.shade, [
      [0.473, 0.324],
      [0.456, 0.335],
      [0.417, 0.303],
      [0.384, 0.266],
      [0.373, 0.23],
      [0.37, 0.174],
      [0, 0.174],
    ]);
    // Subtle stepped light baffles around a convex coated front element.
    for (let i = 0; i < 4; i++) {
      const r = 0.45 - i * 0.016,
        y = 0.327 - i * 0.015;
      lathe(barrel, m.housing, [
        [r, y - 0.009],
        [r, y],
        [r - 0.006, y + 0.001],
        [r - 0.015, y - 0.012],
      ]);
    }
    const profile = [];
    for (let i = 0; i <= 18; i++) {
      const r = 0.402 * (1 - i / 18);
      profile.push([r, 0.208 + Math.sqrt(0.76 * 0.76 - r * r) - 0.64]);
    }
    const lens = lathe(barrel, m.glass, profile);
    const { position, uv } = lens.geometry.attributes;
    for (let i = 0; i < position.count; i++)
      uv.setXY(i, 0.5 + position.getX(i) / 0.804, 0.5 - position.getZ(i) / 0.804);
    // Rear element and coupler become visible in the exploded view.
    lathe(barrel, m.steel, [
      [0, -0.12],
      [0.315, -0.12],
      [0.35, -0.09],
      [0.35, 0],
    ]);
    lathe(barrel, m.polish, [
      [0.34, -0.08],
      [0.367, -0.075],
      [0.367, -0.046],
      [0.35, -0.044],
    ]);
  }

  // Extruded corner rails with inset bolt seats and polished edges.
  for (const a of signs)
    for (const b of signs) {
      const rail = group(a * 0.926, 0, b * 0.926, 0, a * 0.38, b * 0.38);
      box(rail, m.alloy, 0, 0, 0, 0.15, 2.11, 0.15, 0.018);
      for (const y of [-0.95, 0, 0.95]) {
        tube(rail, m.shade, 0, y, b * 0.077, 0.043, 0.01, 'z', 20);
        tube(rail, m.shade, a * 0.077, y, 0, 0.043, 0.01, 'x', 20);
        tube(rail, m.silver, 0, y, b * 0.085, 0.035, 0.012, 'z', 18);
        tube(rail, m.silver, a * 0.085, y, 0, 0.035, 0.012, 'x', 18);
        tube(rail, m.shade, 0, y, b * 0.092, 0.021, 0.006, 'z', 6);
        tube(rail, m.shade, a * 0.092, y, 0, 0.021, 0.006, 'x', 6);
      }
      for (const i of signs) {
        box(rail, m.steel, 0, i * 0.475, b * 0.076, 0.09, 0.8, 0.007, 0.003);
        box(rail, m.steel, a * 0.076, i * 0.475, 0, 0.007, 0.8, 0.09, 0.003);
        box(rail, m.silver, 0, i * 0.475, b * 0.08, 0.065, 0.796, 0.011, 0.005);
        box(rail, m.silver, a * 0.08, i * 0.475, 0, 0.011, 0.796, 0.065, 0.005);
        box(rail, m.polish, 0.059 * i, 0, b * 0.073, 0.026, 2.086, 0.015, 0.006);
        box(rail, m.polish, a * 0.073, 0, 0.059 * i, 0.015, 2.086, 0.026, 0.006);
      }
    }
  for (let i = 0; i < 4; i++) {
    const angle = (i * Pi) / 2,
      a = Math.sin(angle),
      b = Math.cos(angle);
    const side = group(a * 0.939, 0, b * 0.939, 0, a * 1.55, b * 1.55);
    side.rotation.y = angle;
    box(side, m.steel, 0, 0, 0, 1.708, 1.805, 0.07, 0.025);
    box(side, m.black, 0, 0, 0.032, 1.684, 1.79, 0.028, 0.013);
    box(side, m.solar, 0, 0, 0.048, 1.57, 1.745, 0.012);
    box(side, m.pcb, 0, 0, -0.037, 1.678, 1.79, 0.014);
    for (const x of signs) {
      box(side, m.alloy, x * 0.823, 0, 0.058, 0.036, 1.745, 0.023, 0.009);
      box(side, m.polish, x * 0.847, 0, 0.042, 0.009, 1.773, 0.014);
      box(side, m.steel, 0, x * 0.882, 0.052, 1.64, 0.014, 0.012);
      for (const y of [-0.81, -0.284, 0.284, 0.81]) {
        tube(side, m.shade, x * 0.795, y, 0.061, 0.048, 0.024, 'z', 18);
        tube(side, m.silver, x * 0.795, y, 0.072, 0.038, 0.015, 'z', 14);
        tube(side, m.shade, x * 0.795, y, 0.081, 0.022, 0.005, 'z', 6);
      }
      for (const y of [-0.56, 0, 0.56]) {
        box(side, m.gold, x * 0.794, y, 0.059, 0.049, 0.1, 0.019, 0.005);
        box(side, m.steel, x * 0.794, y, 0.07, 0.026, 0.02, 0.003);
      }
      box(side, m.steel, x * 0.734, 0, -0.044, 0.036, 1.66, 0.023);
      for (const y of [-0.806, 0.806]) tube(side, m.brass, x * 0.734, y, -0.059, 0.036, 0.027, 'z', 14);
    }
    if (i === 0) {
      box(side, m.shade, 0, -0.713, 0.061, 0.75, 0.175, 0.016, 0.007);
      box(side, m.name, 0, -0.709, 0.074, 0.726, 0.152, 0.009);
    }
  }
  for (const a of signs) {
    const end = group(0, 0.964 * a, 0, a * 1.43);
    if (a === -1) end.rotation.x = Pi;
    box(end, m.shade, 0, -0.036, 0, 1.701, 0.11, 1.701, 0.035);
    box(end, m.silver, 0, 0.015, 0, 1.875, 0.129, 1.875, 0.05);
    box(end, m.shade, 0, 0.084, 0, 1.699, 0.028, 1.699, 0.013);
    box(end, m.polish, 0, 0.096, 0, 1.675, 0.022, 1.675, 0.011);
    box(end, m.deck, 0, 0.11, 0, 1.644, 0.014, 1.644, 0.007);
    for (const x of signs)
      for (const z of signs) {
        box(end, m.silver, x * 0.87, 0.035, z * 0.87, 0.205, 0.13, 0.205, 0.02);
        screw(end, 0.871 * x, 0.099, 0.871 * z);
        screw(end, 0.683 * x, 0.117, 0.683 * z);
        tube(end, m.steel, 0.689 * x, -0.105, 0.689 * z, 0.065, 0.071, 'y', 10);
        tube(end, m.brass, 0.689 * x, -0.155, 0.689 * z, 0.044, 0.038, 'y', 8);
      }
    for (const sign of signs) {
      for (const offset of [-0.37, 0.37]) {
        screw(end, offset, 0.117, sign * 0.732);
        screw(end, 0.732 * sign, 0.117, offset);
      }
      for (let j = -3; j <= 3; j++) {
        box(end, m.steel, j * 0.19, 0.016, sign * 0.936, 0.134, 0.058, 0.005);
        box(end, m.shade, j * 0.19, 0.016, sign * 0.94, 0.112, 0.04, 0.005);
        box(end, m.steel, sign * 0.936, 0.016, j * 0.19, 0.005, 0.058, 0.134);
        box(end, m.shade, sign * 0.94, 0.016, j * 0.19, 0.005, 0.04, 0.112);
      }
    }
    if (a === 1) {
      box(end, m.steel, 0, -0.103, 0, 1.5, 0.032, 1.5, 0.01);
      lathe(end, m.steel, [
        [0.68, 0.116],
        [0.675, 0.14],
        [0.656, 0.158],
        [0.603, 0.165],
        [0.36, 0.165],
        [0.331, 0.144],
      ]);
      lathe(end, m.shade, [
        [0.57, 0.16],
        [0.515, 0.168],
        [0.465, 0.168],
        [0.428, 0.153],
        [0, 0.153],
      ]);
      lathe(end, m.housing, [
        [0.355, 0.15],
        [0.329, 0.164],
        [0.268, 0.164],
        [0.252, 0.155],
      ]);
      lathe(end, m.steel, [
        [0.243, 0.145],
        [0.218, 0.162],
        [0.191, 0.165],
        [0.18, 0.152],
      ]);
      lathe(end, m.gold, [
        [0.436, 0.153],
        [0.433, 0.171],
        [0.421, 0.172],
        [0.414, 0.15],
      ]);
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * Pi) / 4;
        screw(end, Math.sin(a) * 0.625, 0.155, Math.cos(a) * 0.625, 0.61);
      }
      tube(end, m.steel, -0.52, 0.122, 0.52, 0.063, 0.019);
      tube(end, m.red, -0.52, 0.134, 0.52, 0.042, 0.012);
      optic();
    } else {
      box(end, m.steel, 0, -0.109, 0, 1.636, 0.028, 1.62, 0.01);
      box(end, m.pcb, 0, -0.13, 0, 1.518, 0.022, 1.515, 0.009);
      for (const side of signs) {
        box(end, m.chip, side * 0.49, -0.166, 0, 0.21, 0.057, 1.05, 0.014);
        for (let i = -4; i <= 4; i++) box(end, m.brass, side * 0.49, -0.2, i * 0.116, 0.09, 0.02, 0.034);
      }
      tube(end, m.housing, 0, -0.168, 0, 0.299, 0.058);
      tube(end, m.polish, 0, -0.203, 0, 0.24, 0.025);
      tube(end, m.steel, 0, -0.217, 0, 0.171, 0.015);
      lathe(end, m.steel, [
        [0.566, 0.113],
        [0.552, 0.184],
        [0.518, 0.195],
        [0, 0.195],
      ]);
      lathe(end, m.black, [
        [0.355, 0.193],
        [0.341, 0.209],
        [0.3, 0.209],
        [0.27, 0.2],
        [0, 0.2],
      ]);
      for (const sign of signs) {
        const x = sign * 0.735;
        tube(end, m.steel, x, 0.175, -0.34, 0.081, 0.119, 'y', 6);
        tube(end, m.gold, x, 0.224, -0.34, 0.066, 0.079);
        tube(end, m.steel, x + sign * 0.151, 0.235, -0.34, 0.045, 0.34, 'x');
        tube(end, m.polish, x + sign * 0.496, 0.235, -0.34, 0.011, 0.948, 'x');
        tube(end, m.steel, x + sign * 0.969, 0.235, -0.34, 0.019, 0.048, 'x');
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
      obj.add(new Mesh(parts.length === 1 ? parts[0] : mergeGeometries(parts), mat));
      if (parts.length > 1) parts.forEach((p) => p.dispose());
    }
  }
  return function pose(t, spread, dx, dy) {
    // Skip the internal electronics until the chassis opens.
    for (const board of internals) board.visible = spread > 0;
    // Turn the optic toward the visitor just before the panels part.
    const tilt = Math.sin(Pi * Math.min(1, t / 0.74)) ** 2;
    hub.rotation.set(
      0.784 - t * 0.22 + tilt * 0.59 + dy * 0.085,
      -0.62 + 1.53 * t + dx * 0.16,
      -0.277 + 0.465 * t,
      'ZXY',
    );
    hub.scale.setScalar(1 / (1 + spread * 1.06));
    for (const b of bodies) b.obj.position.set(b.x + spread * b.dx, b.y + spread * b.dy, b.z + spread * b.dz);
  };
}

export function createSatellite(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 40);
  camera.position.z = 9.75;
  lightStudio(scene, renderer);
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

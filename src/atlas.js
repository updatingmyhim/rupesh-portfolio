import {
  AmbientLight, BoxGeometry, BufferGeometry, Color, DirectionalLight, Float32BufferAttribute,
  Group, HemisphereLight, LineBasicMaterial, LineDashedMaterial, LineSegments, Line,
  Mesh, MeshStandardMaterial, OrthographicCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer,
} from 'three';

const width = 8.5;
const depth = 6.3;
const resolution = 110;
const peaks = [
  [-2.3, -1.32, 2.06, 1.22, 0.9], [-0.75, -1.7, 1.66, 1.3, 0.83],
  [1.05, -1.54, 1.3, 1.65, 0.86], [2.9, -0.57, 1.48, 0.76, 1.02],
  [-2.7, 1.4, 1.0, 1.04, 0.82], [0.1, 1.6, 1.16, 1.08, 0.89],
  [2.25, 1.53, 1.69, 0.91, 0.85], [0.1, 0.1, 0.43, 1.11, 0.8],
];
const stations = [[-1.92, -1.36], [2.9, -0.53], [-2.65, 1.64], [1.65, 1.88]];

function heightAt(x, z) {
  let height = 0.15;
  for (const [px, pz, elevation, sx, sz] of peaks) {
    height += elevation * Math.exp(-(((x - px) / sx) ** 2 + ((z - pz) / sz) ** 2));
  }
  const detail = Math.sin(x * 5.9 + Math.sin(z * 5)) * Math.sin(z * 6.8 - Math.cos(x * 3.8)) * 0.093;
  const edge = Math.min(1, (width / 2 - Math.abs(x)) * 1.7, (depth / 2 - Math.abs(z)) * 1.7);
  return 0.19 + Math.max(0, edge) * (height + detail) * 0.89;
}

function makeTerrain(world) {
  const surface = new PlaneGeometry(width, depth, resolution, resolution);
  surface.rotateX(-Math.PI / 2);
  const positions = surface.attributes.position;
  const colors = [];
  const valley = new Color('#6a6966');
  const grass = new Color('#c5c3be');
  const summit = new Color('#f9f9f7');
  const shade = new Color();

  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index);
    const z = positions.getZ(index);
    const y = heightAt(x, z);
    positions.setY(index, y);
    shade.copy(valley).lerp(grass, Math.min(1, y / 1.5));
    shade.lerp(summit, Math.max(0, y - 1.35) / 1.35);
    shade.multiplyScalar(0.98 + Math.sin(x * 223.5 + z * 187.3) * 0.035);
    colors.push(shade.r, shade.g, shade.b);
  }

  surface.setAttribute('color', new Float32BufferAttribute(colors, 3));
  surface.computeVertexNormals();
  world.add(new Mesh(surface, new MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })));

  // Trace iso-elevation lines through each terrain triangle.
  const contours = [];
  const face = [new Vector3(), new Vector3(), new Vector3()];
  for (let index = 0; index < surface.index.count; index += 3) {
    face.forEach((point, corner) => point.fromBufferAttribute(positions, surface.index.getX(index + corner)));
    const low = Math.min(...face.map((point) => point.y));
    const high = Math.max(...face.map((point) => point.y));
    for (let level = Math.ceil(low / 0.13) * 0.13; level < high; level += 0.13) {
      for (let edge = 0; edge < 3; edge++) {
        const start = face[edge];
        const end = face[(edge + 1) % 3];
        if ((start.y <= level) === (end.y <= level)) continue;
        const fraction = (level - start.y) / (end.y - start.y);
        contours.push(start.x + fraction * (end.x - start.x), level + 0.008, start.z + fraction * (end.z - start.z));
      }
    }
  }
  const lines = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(contours, 3));
  world.add(new LineSegments(lines, new LineBasicMaterial({ color: '#33322e', transparent: true, opacity: 0.28 })));

  const bands = [
    [0.27, 0.057, '#898982'], [0.075, -0.115, '#eee'],
    [0.10, -0.203, '#84837f'], [0.10, -0.303, '#74736e'],
    [0.17, -0.438, '#51514c'], [0.055, -0.55, '#a8a7a3'],
  ];
  for (const [thickness, y, color] of bands) {
    const layer = new Mesh(new BoxGeometry(width, thickness, depth), new MeshStandardMaterial({ color, roughness: 1 }));
    layer.position.y = y;
    world.add(layer);
  }
}

function makeRoutes(world) {
  const stationPositions = stations.map(([x, z]) => new Vector3(x, heightAt(x, z) + 0.07, z));
  const split = [0.18, 0.68];

  for (const [index, [x, z]] of stations.entries()) {
    const coordinates = [];
    for (let step = 0; step <= 42; step++) {
      const t = step / 42;
      const a = (1 - t) * x + t * split[0] + Math.sin(t * Math.PI) * (index % 2 === 0 ? 0.34 : -0.34);
      const b = (1 - t) * z + t * split[1] + Math.sin(t * Math.PI * 2) * 0.19;
      coordinates.push(new Vector3(a, heightAt(a, b) + 0.04, b));
    }
    const route = new Line(new BufferGeometry().setFromPoints(coordinates),
      new LineDashedMaterial({ color: '#e63224', dashSize: 0.095, gapSize: 0.065, transparent: true, opacity: 0.94 }));
    route.computeLineDistances();
    world.add(route);
  }

  return stationPositions;
}

export function createAtlas(stage) {
  const canvas = stage.querySelector('canvas');
  const pins = [...stage.querySelectorAll('.map-pin')];
  const reset = stage.querySelector('.map-reset');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;

  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return;
  }

  const scene = new Scene();
  const camera = new OrthographicCamera(-6, 6, 4, -4, 0.1, 80);
  const world = new Group();
  scene.add(world);
  makeTerrain(world);
  const points = makeRoutes(world);
  scene.add(new AmbientLight('#fafafa', 0.27));
  scene.add(new HemisphereLight('#f8f8f7', '#777770', 2.0));
  const sun = new DirectionalLight('#fff', 2.1);
  sun.position.set(-7, 10, -3);
  scene.add(sun);

  const initialAngle = 0.60;
  const initialElevation = 0.69;
  let angle = initialAngle;
  let elevation = initialElevation;
  let targetAngle = initialAngle;
  let targetElevation = initialElevation;
  let frame = 0;
  let drag = null;
  let viewWidth = 1;
  let viewHeight = 1;
  let active = true;
  let contextLost = false;
  const projected = new Vector3();
  const lookAt = new Vector3(0, 0.72, 0);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function render() {
    frame = 0;
    if (!active || contextLost) return;
    const ease = motion.matches ? 1 : 0.14;
    angle += (targetAngle - angle) * ease;
    elevation += (targetElevation - elevation) * ease;
    camera.position.set(
      Math.sin(angle) * Math.cos(elevation) * 17,
      Math.sin(elevation) * 17 + lookAt.y,
      Math.cos(angle) * Math.cos(elevation) * 17,
    );
    camera.lookAt(lookAt);
    renderer.render(scene, camera);
    stage.style.setProperty('--compass', `${angle}rad`);

    pins.forEach((pin, index) => {
      projected.copy(points[index]).project(camera);
      const x = (projected.x * 0.5 + 0.5) * viewWidth;
      const y = (-projected.y * 0.5 + 0.5) * viewHeight;
      pin.style.setProperty('--pin-x', `${x}px`);
      pin.style.setProperty('--pin-y', `${y}px`);
      pin.classList.toggle('pin-flip', x > viewWidth - pin.offsetWidth);
    });

    if (Math.abs(targetAngle - angle) + Math.abs(targetElevation - elevation) > 0.001) requestRender();
  }

  function requestRender() {
    if (!frame && active && !contextLost) frame = requestAnimationFrame(render);
  }

  function resize() {
    viewWidth = stage.clientWidth;
    viewHeight = stage.clientHeight;
    if (!viewWidth || !viewHeight) return;
    const ratio = viewWidth / viewHeight;
    const halfWidth = Math.max(6.0, 4.24 * ratio);
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = halfWidth / ratio;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(viewWidth, viewHeight, false);
    requestRender();
  }

  function resetView() {
    targetAngle = initialAngle;
    targetElevation = initialElevation;
    requestRender();
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || drag) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
    stage.classList.add('dragging');
  });

  canvas.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    targetAngle -= (event.clientX - drag.x) * 0.009;
    if (event.pointerType !== 'touch') {
      targetElevation = clamp(targetElevation + (event.clientY - drag.y) * 0.006, 0.47, 1.14);
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
    requestRender();
  });

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, (event) => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      stage.classList.remove('dragging');
    });
  }

  reset.addEventListener('click', resetView);
  reset.disabled = false;
  stage.tabIndex = 0;
  stage.setAttribute('role', 'region');
  stage.setAttribute('aria-label', 'Interactive portfolio map. Use arrow keys to rotate or tilt.');
  stage.addEventListener('keydown', (event) => {
    if (event.target !== stage) return;
    const adjustments = {
      ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.11], ArrowDown: [0, -0.11],
    };
    if (!adjustments[event.key]) return;
    event.preventDefault();
    const [rotation, tilt] = adjustments[event.key];
    targetAngle += rotation;
    targetElevation = clamp(targetElevation + tilt, 0.47, 1.14);
    requestRender();
  });

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    contextLost = true;
    stage.classList.remove('is-3d');
    stage.tabIndex = -1;
    reset.disabled = true;
    stage.querySelector('.map-instruction').textContent = 'Choose a map pin';
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    enable();
    resize();
  });

  function enable() {
    stage.classList.add('is-3d');
    stage.tabIndex = 0;
    reset.disabled = false;
    stage.querySelector('.map-instruction').textContent = 'Drag to rotate · Select a pin';
  }

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    requestRender();
  }).observe(stage);

  enable();
  resize();
}

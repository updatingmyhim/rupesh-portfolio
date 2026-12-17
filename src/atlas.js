import { Matrix4, Vector3 } from 'three';
import { feature, mesh } from 'topojson-client';
import earth from 'world-atlas/countries-110m.json';

const rad = Math.PI / 180;
const tau = Math.PI * 2;
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

const origin = point(80.27, 13.08); // Chennai

function point(lon, lat) {
  const ring = Math.cos(lat * rad);
  return new Vector3(Math.sin(lon * rad) * ring, Math.sin(lat * rad), Math.cos(lon * rad) * ring);
}

// Sample the country polygons only once. Rings taper towards the poles so
// the distance between dots stays approximately constant on the sphere.
function buildWorld(places) {
  const ids = Object.fromEntries(places.map((p) => [p.iso, p.code]));
  const map = document.createElement('canvas');
  map.width = 1440;
  map.height = 720;
  const ctx = map.getContext('2d', { willReadFrequently: true });
  const countries = earth.objects.countries;
  const codes = [];
  feature(earth, countries).features.forEach(({ id, geometry }, index) => {
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    codes[index + 1] = ids[Number(id)];
    ctx.fillStyle = `rgb(${index + 1} 0 0)`;
    for (const polygon of polygons) {
      ctx.beginPath();
      for (const ring of polygon) {
        for (const [i, [lon, lat]] of ring.entries()) {
          const x = (lon + 180) * 4,
            y = (90 - lat) * 4;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      }
      ctx.fill('evenodd');
    }
  });
  const pixels = ctx.getImageData(0, 0, map.width, map.height).data;
  const dots = [];
  for (let lat = -89; lat < 90; lat += 0.99) {
    const count = Math.round(310 * Math.cos(lat * rad));
    for (let i = 0; i < count; i++) {
      const lon = ((i + 0.5) * 360) / count - 180;
      const at = (Math.floor((90 - lat) * 4) * map.width + Math.floor((180 + lon) * 4)) * 4;
      if (pixels[at + 3] < 128) continue;
      const dot = point(lon, lat);
      dot.code = codes[pixels[at]];
      dots.push(dot);
    }
  }
  const borders = mesh(earth, countries).coordinates.map((line) => line.map((p) => point(...p)));
  const grid = [];
  for (let lon = -180; lon < 180; lon += 20) {
    grid.push(Array.from({ length: 91 }, (_, i) => point(lon, i * 2 - 90)));
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    grid.push(Array.from({ length: 181 }, (_, i) => point(i * 2, lat)));
  }
  function countryAt(p) {
    const lon = Math.atan2(p.x, p.z) / rad;
    const lat = Math.asin(clamp(p.y, -1, 1)) / rad;
    const x = clamp(Math.floor((180 + lon) * 4), 0, map.width - 1);
    const y = clamp(Math.floor((90 - lat) * 4), 0, map.height - 1);
    return codes[pixels[(y * map.width + x) * 4]];
  }
  return { dots, borders, grid, countryAt };
}

function arcTo(end) {
  const angle = origin.angleTo(end);
  const axis = new Vector3().crossVectors(origin, end).normalize();
  return Array.from({ length: 101 }, (_, i) => {
    const t = i / 100;
    const height = Math.sin(t * Math.PI) * Math.min(0.12, 0.135 * angle);
    return origin
      .clone()
      .applyAxisAngle(axis, t * angle)
      .multiplyScalar(1 + height);
  });
}

export function createGlobe(dialog, countries, select) {
  const canvas = dialog.querySelector('.planet');
  const ctx = canvas.getContext('2d');
  const { dots, borders, grid, countryAt } = buildWorld(countries);
  let enabled = new Set(countries.map((c) => c.code));
  const spin = dialog.querySelector('.globe-spin');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const markers = countries.map((country) => {
    const anchor = point(...country.point);
    return {
      ...country,
      anchor,
      arc: arcTo(anchor),
      el: dialog.querySelector(`.globe-pin[data-country="${country.code}"]`),
      x: 0,
      y: 0,
    };
  });
  const camera = new Matrix4(),
    rotation = new Matrix4();
  const screen = new Vector3();
  let w, h, cx, cy, radius;
  let lon = 36,
    lat = 27,
    goalLon = lon,
    goalLat = lat;
  let frame = 0,
    active = false,
    drag = null,
    spinning = false,
    last = 0,
    started = 0;
  let selected = 'IN';
  let scale = 1;

  function project(p) {
    return screen.copy(p).applyMatrix4(camera);
  }
  function path(points, raised = false) {
    let inside = false;
    for (const p of points) {
      const v = project(p);
      // The far hemisphere is occluded except where an elevated arc clears the limb.
      if (v.z < 0 && (!raised || v.x * v.x + v.y * v.y < 1)) {
        inside = false;
        continue;
      }
      const x = cx + v.x * radius,
        y = cy - v.y * radius;
      if (inside) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
      inside = true;
    }
  }
  function lines(paths, color, width) {
    ctx.beginPath();
    for (const group of paths) path(group);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function circle(x, y, size, fill) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function drawPlanet() {
    const r = radius;
    ctx.save();
    ctx.shadowBlur = (r * 0.085 * canvas.width) / w;
    ctx.shadowOffsetY = (r * 0.05 * canvas.width) / w;
    ctx.shadowColor = '#14283c24';
    circle(cx, cy, r, '#fff');
    ctx.restore();
    const ocean = ctx.createRadialGradient(cx - 0.31 * r, cy - 0.37 * r, 0.07 * r, cx, cy, r);
    ocean.addColorStop(0, '#fff');
    ocean.addColorStop(0.7, '#f4f5f6');
    ocean.addColorStop(0.96, '#e0e4e8');
    ocean.addColorStop(1, '#f9fafb');
    circle(cx, cy, r, ocean);
    ctx.strokeStyle = '#cdd2d8';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    lines(grid, '#59657124', 0.65);
    lines(borders, '#52607052', 0.68);

    const size = Math.max(0.6, r * 0.0058);
    const paths = [new Path2D(), new Path2D(), new Path2D()];
    for (const dot of dots) {
      const v = project(dot);
      if (v.z < 0) continue;
      const x = cx + v.x * r,
        y = cy - v.y * r;
      const bucket = dot.code && selected === dot.code ? 2 : enabled.has(dot.code) ? 1 : 0;
      const d = size * (0.48 + 0.52 * v.z);
      paths[bucket].moveTo(x + d, y);
      paths[bucket].arc(x, y, d, 0, tau);
    }
    ['#88919b', '#3a424e', '#ed4937'].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fill(paths[i]);
    });
  }

  function drawConnections(now) {
    for (const marker of markers) {
      if (!enabled.has(marker.code)) {
        marker.el.hidden = true;
        marker.visible = false;
        continue;
      }
      const v = project(marker.anchor);
      marker.x = cx + v.x * radius;
      marker.y = cy - v.y * radius;
      marker.visible = v.z >= 0.04;
      marker.depth = v.z;
      marker.el.hidden = !marker.visible;
      if (!marker.visible && selected !== marker.code) continue;
      const emphasis = marker.code === selected;
      ctx.beginPath();
      path(marker.arc, true);
      ctx.strokeStyle = emphasis ? '#ef3828' : '#e449387a';
      ctx.lineWidth = emphasis ? 1.8 : 1.1;
      ctx.stroke();
      if (!motion.matches && now - started < 3200) {
        const t = ((now - started) / 3200) % 1;
        const p = project(marker.arc[clamp(Math.floor(t * 100), 0, 100)]);
        if (p.z > 0 || p.x * p.x + p.y * p.y > 1)
          circle(cx + p.x * radius, cy - p.y * radius, 2.6, '#e93121');
      }
    }
    const home = project(origin);
    if (home.z > 0) {
      const x = cx + home.x * radius,
        y = cy - home.y * radius;
      circle(x, y, 10, '#ef38282b');
      circle(x, y, 5, '#fff');
      circle(x, y, 3.5, '#ef3828');
    }
  }

  // Labels slide along the sides of the sphere. Keep nearby European
  // countries independently selectable even on narrow phone screens.
  function placeLabels() {
    const compact = w < 500;
    const gap = compact ? 36 : 45;
    const capacity = Math.max(1, Math.floor((h - 5) / gap));
    const visible = markers.filter((m) => m.visible);
    for (const side of [-1, 1]) {
      const onSide = visible.filter((m) => (m.x < cx ? -1 : 1) === side);
      // At very small sizes keep the selected label and the nearest
      // countries. Unlabelled dots still work by touch or via the list.
      const priority = (m) =>
        m.code === selected ? 10 : m.depth + (m.entries[0].type === 'office' ? 0 : 0.23);
      onSide.sort((a, b) => priority(b) - priority(a));
      onSide.forEach((m, i) => (m.el.hidden = i >= capacity));
      const items = onSide.slice(0, capacity).sort((a, b) => a.y - b.y);
      let prev = gap / 2 + 2;
      for (const item of items) {
        item.top = Math.max(prev, item.y);
        prev = item.top + gap;
      }
      let bottom = h - gap / 2 - 2;
      for (const item of items.reverse()) {
        item.top = Math.min(bottom, item.top);
        bottom = item.top - gap;
        const width = item.width;
        const edge =
          side < 0
            ? Math.max(7 + width, Math.min(cx - radius * 0.5, item.x - 25))
            : Math.min(w - 7 - width, Math.max(cx + radius * 0.5, item.x + 25));
        const left = side < 0 ? edge - width : edge;
        item.el.style.transform = `translate3d(${Math.round(left)}px,${Math.round(item.top)}px,0) translateY(-50%)`;
        ctx.beginPath();
        ctx.moveTo(item.x, item.y);
        ctx.lineTo(edge + side * 3, item.top);
        ctx.strokeStyle = item.code === selected ? '#e23222' : '#484c5288';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    for (const item of visible) {
      circle(item.x, item.y, 5.2, '#fff');
      circle(item.x, item.y, 3.8, item.code === selected ? '#ef3828' : '#21262d');
    }
  }

  // Invert the camera rotation for hit testing on the visible hemisphere.
  function pick(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left,
      y = event.clientY - bounds.top;
    const a = (x - cx) / radius,
      b = (cy - y) / radius;
    if (a * a + b * b > 1) return;
    const normal = new Vector3(a, b, Math.sqrt(1 - a * a - b * b));
    normal.applyMatrix4(camera.clone().transpose());
    const code = countryAt(normal);
    if (enabled.has(code)) return countries.find((country) => country.code === code);
    return markers
      .filter((marker) => marker.visible)
      .map((marker) => ({
        marker,
        distance: Math.hypot(marker.x - x, marker.y - y),
      }))
      .filter((item) => item.distance < 11)
      .sort((a, b) => a.distance - b.distance)[0]?.marker;
  }

  function draw(now) {
    frame = 0;
    if (!active || !w || !h) return;
    const step = clamp(now - last, 0, 60);
    last = now;
    if (spinning && !drag) goalLon += step * 0.008;
    const blend = motion.matches || drag ? 1 : 1 - Math.exp(-step / 155);
    lon += (goalLon - lon) * blend;
    lat += (goalLat - lat) * blend;
    scale += (1 - scale) * blend;
    radius = Math.min(w * 0.417, h * 0.452) * scale;
    camera.makeRotationX(lat * rad).multiply(rotation.makeRotationY(-lon * rad));
    ctx.clearRect(0, 0, w, h);
    drawPlanet();
    drawConnections(now);
    placeLabels();
    if (
      spinning ||
      Math.abs(lon - goalLon) + Math.abs(lat - goalLat) > 0.01 ||
      (!motion.matches && now - started < 3200)
    )
      request();
  }
  function request() {
    if (frame || !active) return;
    frame = requestAnimationFrame((now) => {
      if (!drag && now - last < 30 && !motion.matches) {
        frame = 0;
        request();
        return;
      }
      draw(now);
    });
  }
  function resize() {
    if (!active) return;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    cx = w / 2;
    cy = h / 2;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    for (const item of markers) item.el.hidden = !enabled.has(item.code);
    for (const item of markers) item.width = item.el.offsetWidth;
    // Finish projection in the same paint as measurement. Otherwise markers
    // on the far hemisphere can flash at (0, 0) until the next frame.
    cancelAnimationFrame(frame);
    draw(performance.now());
  }
  function rotate(state) {
    spinning = state;
    spin.setAttribute('aria-pressed', String(state));
    spin.title = state ? 'Pause rotation' : 'Start rotation';
    spin.setAttribute('aria-label', spin.title);
    request();
  }
  function moveTo(x, y) {
    goalLon = lon + ((((x - lon) % 360) + 540) % 360) - 180;
    goalLat = y;
    rotate(false);
  }
  function focus(country) {
    selected = country.code;
    started = performance.now();
    if (!country.point) {
      if (!motion.matches) rotate(true);
      else moveTo(0, 20);
      return;
    }
    if (country.code === 'US') moveTo(-86, 33);
    else moveTo(...country.point);
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (drag || event.button !== 0) return;
    rotate(false);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, lon, lat };
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('turning');
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag) {
      if (event.pointerType === 'mouse') canvas.classList.toggle('on-country', Boolean(pick(event)));
      return;
    }
    if (event.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
    drag.moved = true;
    goalLon = drag.lon - ((event.clientX - drag.x) * 68) / radius;
    goalLat = clamp(drag.lat + ((event.clientY - drag.y) * 68) / radius, -80, 80);
    request();
  });
  function release() {
    canvas.classList.remove('turning');
    drag = null;
  }
  canvas.addEventListener('pointerup', (event) => {
    if (event.pointerId !== drag?.id || drag.moved) return;
    const country = pick(event);
    if (country) select(country);
  });
  canvas.addEventListener('lostpointercapture', release);
  canvas.addEventListener('keydown', (event) => {
    const delta = { ArrowUp: [0, 12], ArrowDown: [0, -12], ArrowLeft: [-20, 0], ArrowRight: [20, 0] }[
      event.key
    ];
    if (!delta) return;
    event.preventDefault();
    rotate(false);
    goalLon += delta[0];
    goalLat = clamp(goalLat + delta[1], -80, 80);
  });
  spin.addEventListener('click', () => rotate(!spinning));
  spin.disabled = false;
  dialog.querySelector('.globe-reset').disabled = false;
  new ResizeObserver(resize).observe(canvas);
  motion.addEventListener('change', () => rotate(false));
  return {
    filter(groups) {
      enabled = new Set(groups.map((group) => group.code));
      if (active) resize();
    },
    focus,
    open(country) {
      active = true;
      last = started = performance.now();
      lon = motion.matches ? 36 : 13;
      lat = 27;
      scale = motion.matches ? 1 : 0.84;
      selected = country.code;
      if (country.code === 'IN') moveTo(36, 27);
      else focus(country);
      resize();
    },
    reset() {
      moveTo(36, 27);
    },
    overview() {
      selected = null;
      moveTo(36, 27);
    },
    close() {
      active = false;
      cancelAnimationFrame(frame);
      frame = 0;
      release();
    },
  };
}

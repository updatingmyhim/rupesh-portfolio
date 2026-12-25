import * as THREE from 'three';
import { home, stops } from './journey.js';
import { calm } from './halftone.js';

const base = import.meta.env.BASE_URL + 'earth/';
const RED = new THREE.Color('#ff4a36');
const FOV = 24;

const onSphere = ([lat, lon], radius = 1) => {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
};

const surface = {
  vertexShader: `
    varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vT;
    void main(){
      vUv=uv; vN=normalize(normalMatrix*normal);
      vT=normalize(normalMatrix*vec3(normal.z,0.,-normal.x)+vec3(1e-5));
      vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p;
    }`,
  fragmentShader: `
    uniform sampler2D day, night, maps; uniform vec3 sun; uniform float drift;
    varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vT;
    void main(){
      vec3 N=normalize(vN), T=normalize(vT), B=cross(N,T), V=normalize(-vP);
      vec2 px=vec2(1./2048.,1./1024.);
      // maps: red is cloud, green is water, blue is height.
      float h=texture2D(maps,vUv).b;
      float hx=texture2D(maps,vUv+vec2(px.x,0.)).b-h, hy=texture2D(maps,vUv+vec2(0.,px.y)).b-h;
      vec3 bump=normalize(N-(T*hx+B*hy)*3.4);
      float water=smoothstep(.35,.65,texture2D(maps,vUv).g);
      float raw=dot(N,sun), lit=dot(mix(bump,N,water),sun);
      float dayside=smoothstep(-.16,.2,raw);
      vec3 ground=pow(texture2D(day,vUv).rgb,vec3(1.75));
      ground=mix(ground*1.55,mix(vec3(dot(ground,vec3(.3,.5,.2))),ground,.72)*vec3(.72,.98,1.02)*1.35+vec3(.002,.008,.02),water);
      vec2 cu=vUv+vec2(drift,0.);
      float cloud=smoothstep(.1,.85,texture2D(maps,cu).r);
      float shade=smoothstep(.1,.85,texture2D(maps,cu+vec2(.0022,.0014)).r);
      vec3 H=normalize(sun+V);
      float spec=pow(max(dot(N,H),0.),46.)*water*(1.-cloud)*.55;
      vec3 c=ground*(max(lit,0.)*1.25+.035)*(1.-shade*.42);
      c=mix(c,vec3(.93,.96,1.)*(max(raw,0.)*1.5+.02),cloud*.86);
      c+=vec3(1.,.9,.72)*spec*dayside;
      vec3 city=pow(texture2D(night,vUv).rgb,vec3(1.5))*vec3(1.35,1.02,.66)*2.1;
      c+=city*(1.-dayside)*(1.-cloud*.65);
      float rim=pow(1.-max(dot(N,V),0.),3.2);
      c+=vec3(.24,.52,1.)*rim*(dayside*.95+.05);
      c+=vec3(1.,.36,.14)*smoothstep(.17,0.,abs(raw))*.055*(1.-water*.4);
      gl_FragColor=vec4(pow(c,vec3(1./2.05)),1.);
    }`,
};
const halo = {
  vertexShader: `varying vec3 vN; varying vec3 vP;
    void main(){ vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`,
  fragmentShader: `uniform vec3 sun; varying vec3 vN; varying vec3 vP;
    void main(){
      vec3 N=normalize(vN); float edge=max(dot(N,normalize(vP)),0.);
      float glow=pow(edge,4.6)*2.1; float side=smoothstep(-.55,.55,dot(N,sun));
      gl_FragColor=vec4(mix(vec3(.12,.3,.75),vec3(.36,.66,1.),side)*glow*(.12+side), glow*(.12+side));
    }`,
};

function route(stop) {
  const a = onSphere(home.at);
  const b = onSphere(stop.at);
  const angle = a.angleTo(b);
  const lift = 0.06 + angle * 0.27;
  const points = Array.from({ length: 97 }, (_, i) => {
    const t = i / 96;
    const s = Math.sin(angle);
    const p = a
      .clone()
      .multiplyScalar(Math.sin((1 - t) * angle) / s)
      .addScaledVector(b, Math.sin(t * angle) / s);
    return p.multiplyScalar(1.004 + Math.sin(Math.PI * t) * lift);
  });
  const curve = new THREE.CatmullRomCurve3(points);
  const uniforms = { head: { value: 0 }, live: { value: 0 }, color: { value: RED }, time: { value: 0 } };
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 160, 0.0052, 8),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: 'varying float vT; void main(){ vT=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float head, live, time; uniform vec3 color; varying float vT;
        void main(){
          if(vT>head) discard;
          float comet=smoothstep(.3,0.,mod(time-vT,1.))*live;
          vec3 c=mix(vec3(.85,.9,1.),color,live);
          gl_FragColor=vec4(mix(c,vec3(1.,.92,.88),comet*.85), mix(.3,1.,live));
        }`,
    }),
  );
  return { mesh, uniforms };
}

export async function createEarth(canvas, labels, { onGrab }) {
  const fine = innerWidth > 760 && devicePixelRatio * canvas.clientWidth > 900;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const loader = new THREE.TextureLoader();
  const load = async (name) => {
    const texture = await loader.loadAsync(base + name);
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.wrapS = THREE.RepeatWrapping;
    return texture;
  };
  const big = fine && renderer.capabilities.maxTextureSize >= 4096;
  const [day, night, maps] = await Promise.all([
    load(big ? 'day.webp' : 'day-2k.webp'),
    load(big ? 'night.webp' : 'night-2k.webp'),
    load('maps.webp'),
  ]);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 20);
  camera.position.z = 5.9;
  const globe = new THREE.Group();
  scene.add(globe);
  const sun = new THREE.Vector3(-0.62, 0.42, 0.66).normalize();
  const material = new THREE.ShaderMaterial({
    ...surface,
    uniforms: { day: { value: day }, night: { value: night }, maps: { value: maps }, sun: { value: sun }, drift: { value: 0 } },
  });
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), material));
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.17, 96, 64),
    new THREE.ShaderMaterial({
      ...halo,
      uniforms: { sun: { value: sun } },
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(glow);

  const routes = stops.map((stop) => {
    const made = route(stop);
    globe.add(made.mesh);
    return made;
  });
  const places = [{ ...home, country: home.name, home: true }, ...stops].map((place) => {
    const point = onSphere(place.at, 1.004);
    const pin = new THREE.Group();
    const color = place.home ? 0xffffff : RED;
    pin.add(new THREE.Mesh(new THREE.CircleGeometry(0.0125, 24), new THREE.MeshBasicMaterial({ color })));
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 1, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }),
    );
    pin.add(ring);
    pin.position.copy(point);
    pin.lookAt(point.clone().multiplyScalar(2));
    globe.add(pin);
    const label = document.createElement('span');
    label.textContent = place.home ? 'Chennai' : place.country;
    label.className = place.home ? 'is-home' : '';
    labels.append(label);
    return { point, ring, label, wide: 0, shown: null };
  });

  const facing = (index) => {
    // Center between home and the stop so the whole route is in view.
    const middle = onSphere(home.at).add(onSphere(stops[index].at)).normalize();
    const lat = Math.asin(middle.y);
    const lon = Math.atan2(middle.x, middle.z);
    return { x: lat * 0.82, y: -lon };
  };
  let active = 0;
  let from = facing(2);
  let to = from;
  let mix = 1;
  let clock = performance.now();
  let head = 1;
  let frame = 0;
  let running = false;
  let drag = null;
  let turn = { ...from };
  let spin = { x: 0, y: 0 };

  function size() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width) return;
    [wide, tall] = [width, height];
    for (const place of places) place.wide = place.label.offsetWidth;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    edge = document.documentElement.clientWidth - labels.getBoundingClientRect().left;
    draw(performance.now());
  }
  // On a machine that cannot keep up, draw fewer pixels until it can.
  let ratio = Math.min(devicePixelRatio, 2);
  let slow = 0;
  let last = 0;
  function pace(now) {
    const gap = now - last;
    last = now;
    if (gap > 400) return;
    // 30 frames a second can be a battery saver, so only slower counts.
    slow = Math.max(0, slow + (gap > 38 ? Math.min(4, gap / 38) : -1));
    if (slow < 12 || ratio <= 0.5) return;
    slow = 0;
    ratio = Math.max(0.5, ratio * Math.min(0.8, Math.max(0.5, Math.sqrt(24 / gap))));
    renderer.setPixelRatio(ratio);
  }
  let edge = Infinity;
  let wide = 0;
  let tall = 0;
  const eye = new THREE.Vector3();
  const spot = new THREE.Vector3();
  function draw(now) {
    const step = Math.min(50, now - clock) / 1000;
    clock = now;
    if (mix < 1) {
      mix = Math.min(1, mix + step / 1.9);
      const e = mix < 0.5 ? 4 * mix ** 3 : 1 - (-2 * mix + 2) ** 3 / 2;
      turn = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
    } else if (!drag) {
      turn.x = THREE.MathUtils.clamp(turn.x + spin.x, -1.2, 1.2);
      turn.y += spin.y + (calm.matches ? 0 : step * 0.012);
      spin.x *= 0.93;
      spin.y *= 0.93;
    }
    camera.position.z = 5.9 + (mix < 1 ? Math.sin(Math.PI * mix) * 0.5 : 0);
    globe.rotation.set(turn.x, turn.y, 0);
    globe.updateMatrixWorld();
    if (!calm.matches) material.uniforms.drift.value = (now / 1000) * 0.00042;
    head = Math.min(1, head + step / 1.7);
    routes.forEach(({ uniforms }, i) => {
      uniforms.live.value += ((i === active ? 1 : 0) - uniforms.live.value) * (calm.matches ? 1 : 0.12);
      uniforms.head.value = i === active ? 1 - (1 - head) ** 3 : 1;
      uniforms.time.value = calm.matches ? 0.5 : (now / 2600) % 1;
    });
    places.forEach((place, i) => {
      const { point, ring, label } = place;
      const on = i === 0 || i - 1 === active;
      const beat = calm.matches ? 0.6 : ((now / 1900 + i * 0.3) % 1);
      ring.scale.setScalar(on ? 0.014 + beat * 0.05 : 0.02);
      ring.material.opacity = on ? 1 - beat : 0.55;
      spot.copy(point).applyMatrix4(globe.matrixWorld);
      const front = spot.dot(eye.copy(camera.position).sub(spot).normalize()) > 0.12;
      spot.project(camera);
      const x = ((spot.x + 1) / 2) * wide;
      // A label that would leave the screen sits left of its pin.
      const left = x + place.wide + 20 > edge ? x - place.wide - 28 : x;
      label.style.transform = `translate(${left}px, ${((1 - spot.y) / 2) * tall}px)`;
      if (place.shown !== (front && on)) label.classList.toggle('is-shown', (place.shown = front && on));
    });
    renderer.render(scene, camera);
  }
  function tick(now) {
    pace(now);
    draw(now);
    frame = running ? requestAnimationFrame(tick) : 0;
  }

  canvas.addEventListener('pointerdown', (event) => {
    onGrab();
    mix = 1;
    drag = { x: event.clientX, y: event.clientY };
    spin = { x: 0, y: 0 };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const speed = 3.4 / canvas.clientWidth;
    spin = { x: event.pointerType === 'touch' ? 0 : (event.clientY - drag.y) * speed, y: (event.clientX - drag.x) * speed };
    drag = { x: event.clientX, y: event.clientY };
    turn.x = THREE.MathUtils.clamp(turn.x + spin.x, -1.2, 1.2);
    turn.y += spin.y;
  });
  const release = () => (drag = null);
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('keydown', (event) => {
    const move = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[event.key];
    if (!move) return;
    event.preventDefault();
    onGrab();
    mix = 1;
    spin = { x: move[0] * 0.022, y: move[1] * 0.03 };
  });
  canvas.addEventListener('webglcontextlost', () => canvas.parentElement.classList.remove('is-live'));
  new ResizeObserver(size).observe(canvas);
  size();

  return {
    go(index, animate) {
      active = index;
      const goal = facing(index);
      // Take the short way round.
      goal.y = turn.y + Math.atan2(Math.sin(goal.y - turn.y), Math.cos(goal.y - turn.y));
      from = { ...turn };
      to = goal;
      mix = animate ? 0 : 1;
      head = animate ? 0 : 1;
      spin = { x: 0, y: 0 };
      if (!animate) turn = { ...goal };
      if (!running) draw(performance.now());
    },
    run(on) {
      running = on;
      clock = performance.now();
      if (on && !frame) frame = requestAnimationFrame(tick);
    },
  };
}

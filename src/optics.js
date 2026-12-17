import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
} from 'three';

// A small, linear HDR reflection studio. A dark gap between the large diffusion
// panels and strip lights draws out the curvature of the polished metal.
export function lightStudio(scene, renderer) {
  const room = new Scene();
  const rig = new Mesh(
    new BoxGeometry(10, 10, 10),
    new ShaderMaterial({
      side: BackSide,
      vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
      fragmentShader: `
      varying vec3 ray;
      float panel(vec3 d,vec3 aim,vec2 size,float edge) {
        vec3 z=normalize(aim);
        vec3 x=normalize(cross(z,vec3(0,1,0)));
        vec3 y=cross(x,z);
        float front=dot(d,z);
        vec2 c=vec2(dot(d,x),dot(d,y))/max(.001,front);
        vec2 a=abs(c)/size;
        return step(.01,front)*(1.-smoothstep(1.-edge,1.,max(a.x,a.y)))*(.76+.24*c.y/size.y);
      }
      void main() {
        vec3 d=normalize(ray);
        vec3 cool=vec3(.86,.93,1.);
        vec3 warm=vec3(1.,.972,.915);
        vec3 light=cool*(.018+.12*max(0.,d.y)+.22*max(0.,-d.y));
        light+=cool*.42*pow(max(0.,1.-abs(d.y+.4)),4.);
        light+=warm*5.2*panel(d,vec3(-1.,.76,.58),vec2(.72,.96),.61);
        light+=cool*3.4*panel(d,vec3(.94,.18,.7),vec2(.29,1.23),.36);
        light+=warm*1.5*panel(d,vec3(-.78,.1,-1.),vec2(.9,.86),.89);
        light+=cool*9.0*panel(d,vec3(.94,.54,-1.),vec2(.21,1.38),.27);
        light+=warm*3.2*panel(d,vec3(.01,.13,-1.),vec2(.43,.088),.24);
        light+=warm*6.5*panel(d,vec3(-.38,.92,-.2),vec2(.55,.19),.35);
        light+=cool*1.45*panel(d,vec3(.2,.96,.52),vec2(.72,.31),.9);
        light+=cool*5.2*panel(d,vec3(-1.,-.42,-.17),vec2(.6,.06),.33);
        light+=warm*1.42*panel(d,vec3(.02,-.79,.36),vec2(1.55,.57),.58);
        gl_FragColor=vec4(light,1.);
      }`,
    }),
  );
  room.add(rig);
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0, 0.1, 12, { size: 128 });
  scene.environment = target.texture;
  scene.environmentIntensity = 1;
  generator.dispose();
  rig.material.dispose();
  rig.geometry.dispose();
  const key = new DirectionalLight(0xfff7ef, 1.65);
  key.position.set(-4, 6, 3.8);
  const rim = new DirectionalLight(0xe7efff, 1.85);
  rim.position.set(4, 3, -3);
  scene.add(new HemisphereLight(0xedf5ff, 0xc3c7d1, 0.32), key, rim);
}

function surface(width, height, paint) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  paint(c.getContext('2d'), width, height);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function gradient(g, colors) {
  for (const [stop, color] of colors) g.addColorStop(stop, color);
  return g;
}

function brush(ctx, w, h) {
  let seed = 219;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < h * 9; i++) {
    ctx.fillStyle = rand() < 0.48 ? '#12171c10' : '#ffffff17';
    ctx.fillRect(rand() * w * 1.5 - w / 2, rand() * h, rand() * w * 0.65, 0.76);
  }
}

function solar(ctx, w, h) {
  ctx.fillStyle = '#101215';
  ctx.fillRect(0, 0, w, h);
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 2; col++) {
      const cw = 361,
        ch = 239;
      ctx.save();
      ctx.translate(17 + col * 373, 15 + row * 250);
      ctx.beginPath();
      for (const [x, y] of [
        [14, 0],
        [cw - 14, 0],
        [cw, 14],
        [cw, ch - 14],
        [cw - 14, ch],
        [14, ch],
        [0, ch - 14],
        [0, 14],
      ])
        ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fillStyle = gradient(ctx.createLinearGradient(-100, 0, 380, 245), [
        [0, '#141b23'],
        [0.48, row === 2 ? '#1f2835' : '#26303d'],
        [1, '#141922'],
      ]);
      ctx.fill();
      ctx.strokeStyle = '#9a9990';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.clip();
      ctx.fillStyle = '#97a7b981';
      for (let y = 3; y < ch; y += 5) ctx.fillRect(0, y, cw, 1);
      for (const x of [12, 181, cw - 12]) {
        ctx.fillStyle = '#898d8d';
        ctx.fillRect(x - 1.25, 0, 2.5, ch);
        ctx.fillStyle = '#d8dad6';
        for (const y of [9, 111, 213]) ctx.fillRect(x - 2, y, 4.5, 19);
      }
      ctx.restore();
    }
  for (const i of [0, 1, 2, 3]) {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((i * Math.PI) / 2);
    ctx.fillStyle = gradient(ctx.createLinearGradient(-w / 2, 0, -w / 2 + 68, 0), [
      [0, '#000f'],
      [0.44, '#0006'],
      [1, '#0000'],
    ]);
    ctx.fillRect(-w / 2, -h / 2, 68, h);
    ctx.restore();
  }
}

// The annular shadow belongs to the lens foot, which stays on the top plate.
function deck(ctx, w, h) {
  ctx.fillStyle = '#bfc1c3';
  ctx.fillRect(0, 0, w, h);
  brush(ctx, w, h);
  ctx.translate(w / 2, h / 2);
  ctx.fillStyle = gradient(ctx.createRadialGradient(0, 0, 218, 0, 0, 337), [
    [0, '#080909'],
    [0.16, '#141619b8'],
    [0.36, '#0b0c0d45'],
    [1, '#15161900'],
  ]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = gradient(ctx.createRadialGradient(20, 23, 215, 20, 23, 337), [
    [0, '#08090bcd'],
    [1, '#0e0e1000'],
  ]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    for (const [x, y] of [
      [-266, 266],
      [-144, 285],
      [144, 285],
    ]) {
      ctx.fillStyle = gradient(ctx.createRadialGradient(x, y, 14, x, y, 34), [
        [0, '#000c'],
        [1, '#0000'],
      ]);
      ctx.fillRect(x - 36, y - 36, 72, 72);
    }
    ctx.fillStyle = gradient(ctx.createLinearGradient(0, 291, 0, 320), [
      [0, '#0000'],
      [1, '#0008'],
    ]);
    ctx.fillRect(-320, 291, 640, 29);
  }
}

function iris(ctx, w, h) {
  ctx.translate(w / 2, h / 2);
  ctx.fillStyle = gradient(ctx.createRadialGradient(0, 0, 0, 0, 0, w / 2), [
    [0, '#020305'],
    [0.34, '#010205'],
    [0.37, '#192933'],
    [0.38, '#293b48'],
    [0.395, '#11171f'],
    [0.52, '#151d31'],
    [0.6, '#162333'],
    [0.64, '#263941'],
    [0.67, '#080c10'],
    [0.77, '#050811'],
    [0.81, '#203140'],
    [0.84, '#111822'],
    [1, '#030407'],
  ]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    ctx.rotate(Math.PI / 5);
    ctx.strokeStyle = '#97b2ce26';
    ctx.beginPath();
    ctx.moveTo(0, 81);
    ctx.lineTo(123, 81);
    ctx.stroke();
  }
  for (const [x, y, r, base] of [
    [-77, -96, 106, '#5d6da46e'],
    [41, 111, 82, '#14b2b331'],
  ]) {
    ctx.fillStyle = gradient(ctx.createRadialGradient(x, y, 0, x, y, r), [
      [0, base],
      [1, '#123a7200'],
    ]);
    ctx.fillRect(-w / 2, -h / 2, w, h);
  }
}

function circuits(ctx, w, h) {
  ctx.fillStyle = '#142125';
  ctx.fillRect(0, 0, w, h);
  for (let n = 0; n < 4; n++) {
    ctx.translate(w, 0);
    ctx.rotate(Math.PI / 2);
    for (let j = 0; j < 21; j++) {
      const x = 42 + j * 9,
        y = 40 + ((j + 7 * n) % 6) * 16;
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = j % 7 === 0 ? '#867762' : '#314347';
      ctx.beginPath();
      ctx.moveTo(x + 50, 209);
      ctx.lineTo(x + 50, y + 50);
      ctx.lineTo(x, y);
      ctx.lineTo(x, 16);
      ctx.stroke();
      ctx.fillStyle = '#b3956b';
      ctx.fillRect(x - 1.6, 15, 3.2, 5);
      ctx.fillStyle = '#d5d3bd';
      ctx.fillRect(x + 37, 160, 4, 16);
    }
  }
  ctx.fillStyle = gradient(ctx.createRadialGradient(256, 256, 114, 256, 256, 191), [
    [0, '#000a'],
    [1, '#0000'],
  ]);
  ctx.fillRect(0, 0, w, h);
}

export function materials(envMap) {
  const mat = (color, metalness, roughness, map = null, envMapIntensity = 1) =>
    new MeshStandardMaterial({ color, metalness, roughness, map, envMapIntensity, envMap });
  const name = surface(512, 110, (ctx, w, h) => {
    ctx.fillStyle = '#dbdbda';
    ctx.fillRect(0, 0, w, h);
    brush(ctx, w, h);
    ctx.fillStyle = '#15161a';
    ctx.font = 'bold 73px monospace';
    ctx.fillText('BYOS-1', 98, 80);
    ctx.fillStyle = '#c23823';
    ctx.beginPath();
    ctx.arc(400, 55, 15, 0, Math.PI * 2);
    ctx.fill();
  });
  const brushed = surface(256, 384, (ctx, w, h) => {
    ctx.fillStyle = '#c9cacb';
    ctx.fillRect(0, 0, w, h);
    brush(ctx, w, h);
  });
  return {
    silver: mat(0xffffff, 0.93, 0.275, brushed),
    polish: mat(0xe8e9ea, 1, 0.125),
    alloy: mat(0x85878b, 0.92, 0.3),
    steel: mat(0x494b4e, 0.91, 0.27),
    gold: mat(0xe1bb7c, 0.95, 0.29),
    brass: mat(0xb09160, 0.86, 0.325),
    black: mat(0x131517, 0.58, 0.29, null, 0.55),
    shade: new MeshBasicMaterial({ color: 0x090a0b }),
    red: mat(0xd72212, 0.23, 0.28),
    board: mat(0x141e21, 0.63, 0.48, null, 0.49),
    glass: mat(0xffffff, 0.12, 0.058, surface(448, 448, iris), 0.48),
    pcb: mat(0xffffff, 0.69, 0.44, surface(512, 512, circuits), 0.61),
    solar: mat(0xffffff, 0.85, 0.22, surface(768, 768, solar), 0.53),
    name: mat(0xffffff, 0.58, 0.31, name),
    deck: mat(0xffffff, 0.78, 0.31, surface(640, 640, deck)),
    housing: mat(0x292b31, 0.96, 0.21, null, 0.75),
    chip: mat(0x1b1d21, 0.71, 0.4, null, 0.48),
  };
}

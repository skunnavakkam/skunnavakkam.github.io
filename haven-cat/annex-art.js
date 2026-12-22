// The House Below. The courier passages are built at the scale of the old
// hotel. All the subsequent brass fittings are within a paw's reach.
import { THREE as T, model, mat, flat, IMG, box, cyl, canvasTex } from './engine.js';
import { at, mesh, rod as sharedRod, turned } from './details.js';
import { makeCritter } from './critter.js';
import { flatten } from './batch.js';

const { PI, sin, cos } = Math;
export { at, mesh, turned, box, cyl, flat, mat, T };
const shared = new WeakSet();
export function rod(...args) {
  const piece = sharedRod(...args);
  shared.add(piece.geometry);
  return piece;
}
const motifs = new Map();
const remember = (key, create) => {
  if (!motifs.has(key)) motifs.set(key, create());
  return motifs.get(key);
};
export const brass = () => flat(0xc5995b, { metalness: 0.5, roughness: 0.38 });
export const copper = () => flat(0xb8653f, { metalness: 0.41, roughness: 0.54 });
export const iron = () => flat(0x263739, { metalness: 0.28, roughness: 0.54 });
export const oak = () => mat('laminate', 0x936444);
export const trim = () => mat('oak', 0x613e31);
export const marble = () => mat('sandstone', 0xffe8ba);
export const glass = () => flat(0x7bc6bd, { transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false });
export const luminous = (color, amount = 1) =>
  flat(color, { emissive: color, emissiveIntensity: amount, roughness: 0.63 });
export const pale = () => flat(0xf3dfb5);
export const shades = [0x39766f, 0x455c75, 0xac5440, 0x967042, 0x747946, 0x815666];
export const houseColor = (i) => shades[i % shades.length];

export function sprig(g, name, x, y, z, size, yaw = 0, fit = 'h') {
  const object = model(name, size, fit);
  object.traverse((o) => {
    if (o.geometry) shared.add(o.geometry);
    if (o.material) shared.add(o.material);
  });
  object.position.set(x, y, z);
  object.rotation.y = yaw;
  g.add(object);
  return object;
}

export function ring(g, x, y, z, r, t, material = brass(), horizontal = false) {
  const a = mesh(g, new T.TorusGeometry(r, t, 6, 32), material, x, y, z);
  if (horizontal) a.rotation.x = -PI / 2;
  return a;
}
export function disc(g, x, y, z, r, t, material = brass()) {
  const a = mesh(g, new T.CylinderGeometry(r, r, t, 28), material, x, y, z);
  a.rotation.x = Math.PI / 2;
  return a;
}
export function wheel(g, x, y, z, r, m = brass(), crank = true) {
  const group = at(x, y, z, 0, g);
  ring(group, 0, 0, 0, r, 0.046 * r, m);
  ring(group, 0, 0, 0, r * 0.88, 0.029 * r, m);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 4;
    rod(
      group,
      [-0.94 * r * cos(a), -0.94 * r * sin(a), 0],
      [0.94 * r * cos(a), 0.94 * r * sin(a), 0],
      0.036 * r,
      m,
    );
  }
  disc(group, 0, 0, 0, 0.22 * r, 0.19 * r, m);
  disc(group, 0, 0, 0.11 * r, 0.106 * r, 0.12 * r, iron());
  if (crank) disc(group, 0, r * 0.92, 0.13 * r, r * 0.071, r * 0.33, m);
  return weld(group);
}
export function fan(g, x, y, z, r, tint) {
  const f = at(x, y, z, 0, g);
  for (let i = 0; i < 8; i++) {
    const blade = at(0, 0, 0, 0, f);
    blade.rotation.z = (i * PI) / 4;
    const leaf = mesh(blade, new T.SphereGeometry(1, 12, 6), tint, 0, r * 0.565, 0);
    leaf.scale.set(r * 0.186, r * 0.427, r * 0.032);
    leaf.rotation.y = 0.55;
  }
  disc(f, 0, 0, 0.037, 0.156 * r, 0.12 * r, brass());
  return f;
}

export function painted(data, w, h, draw, params = {}) {
  return remember(data, () => {
    const map = canvasTex(w, h, draw);
    const m = new T.MeshStandardMaterial({ map, roughness: 0.84, ...params });
    return m;
  });
}
export function face(g, x, y, z, w, h, m, yaw = 0) {
  const a = mesh(g, new T.PlaneGeometry(w, h), m, x, y, z);
  a.rotation.y = yaw;
  a.castShadow = false;
  return a;
}
export function textPlate(g, x, y, z, label, w = 1.22, h = 0.24, yaw = 0, style = 'night') {
  const pale = style === 'paper',
    red = style === 'clay';
  const aspect = label.length <= 3 ? Math.min(4, Math.max(1, Math.round(w / h))) : 4;
  const m = painted(
    'sign/' + label + '/' + style + '/' + aspect,
    aspect * 80,
    80,
    (c, W, H) => {
      c.fillStyle = pale ? '#f2deb1' : red ? '#732e20' : '#102d34';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = pale ? '#925932' : '#ceaa69';
      c.lineWidth = 3;
      c.strokeRect(4, 4, W - 8, H - 8);
      for (const u of [12, W - 12])
        for (const v of [12, H - 12]) {
          c.fillStyle = '#d2b276';
          c.beginPath();
          c.arc(u, v, 2.1, 0, 2 * PI);
          c.fill();
        }
      c.fillStyle = pale ? '#352722' : '#fff5d6';
      c.font = '700 48px Alegreya, Georgia,serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(label, W / 2, H * 0.52, W - 33);
    },
    { emissive: 0xffffff, emissiveIntensity: 0.34 },
  );
  m.emissiveMap = m.map;
  return face(g, x, y, z, w, h, m, yaw);
}
export function tablet(g, x, y, z, label, width = 1.2, angle = 0, style = 'night') {
  const p = at(x, y, z, angle, g);
  box(p, width + 0.066, 0.324, 0.064, brass(), 0, -0.162, 0);
  textPlate(p, 0, 0, 0.034, label, width, 0.27, 0, style);
  return p;
}
export function haze(g, x, y, z, size, color = 0xffc168, opacity = 0.26) {
  const tex = remember('glow', () =>
    canvasTex(64, 64, (c, w) => {
      const a = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      a.addColorStop(0, '#fff');
      a.addColorStop(0.23, '#ffffffa0');
      a.addColorStop(0.63, '#ffffff2c');
      a.addColorStop(1, '#ffffff00');
      c.fillStyle = a;
      c.fillRect(0, 0, w, w);
    }),
  );
  const a = new T.Sprite(
    new T.SpriteMaterial({
      map: tex,
      color,
      opacity,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  );
  a.position.set(x, y, z);
  a.scale.setScalar(size);
  g.add(a);
  return a;
}
export function contact(g, x, y, z, w, d, opacity = 0.47) {
  const m = remember('contact/' + opacity, () => {
    const map = canvasTex(96, 96, (c, W) => {
      const radial = c.createRadialGradient(48, 48, 0, 48, 48, 48);
      for (const [t, col] of [
        [0, '#0b0e16'],
        [0.52, '#11131dca'],
        [0.84, '#12101840'],
        [1, '#100e1600'],
      ])
        radial.addColorStop(t, col);
      c.fillStyle = radial;
      c.fillRect(0, 0, W, W);
    });
    return new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      opacity,
      polygonOffset: true,
      polygonOffsetUnits: -1,
    });
  });
  const p = face(g, x, y + 0.003, z, w, d, m);
  p.rotation.x = -PI / 2;
  return p;
}
export function vase(g, x, z, height = 1.45, kind = 'fern', y = 0) {
  const k = height * 0.23;
  turned(
    g,
    x,
    y,
    z,
    [
      [0.41 * k, 0],
      [0.46 * k, 0.078 * k],
      [0.67 * k, 0.796 * k],
      [0.73 * k, 0.816 * k],
      [0.73 * k, 0.969 * k],
      [0.55 * k, 0.969 * k],
      [0.54 * k, 0.82 * k],
    ],
    mat('stucco', 0xc57c57),
  );
  cyl(g, k * 0.54, k * 0.54, 0.02, mat('mulch'), x, y + k * 0.86, z);
  ring(g, x, y + 0.78 * k, z, k * 0.673, 0.027 * k, brass(), true);
  sprig(g, kind, x, y + k * 0.68, z, height - k * 0.68, x + z);
  contact(g, x, y, z, k * 2.8, k * 2.8);
}
export function post(g, x, z, bottom, height, r = 0.125, m = brass()) {
  turned(
    g,
    x,
    bottom,
    z,
    [
      [0.88 * r, 0],
      [r, height * 0.036],
      [0.97 * r, height * 0.074],
      [0.68 * r, height * 0.13],
      [0.54 * r, height * 0.56],
      [0.71 * r, height * 0.89],
      [r, height * 0.943],
      [r, height],
    ],
    m,
  );
}
export function sideTable(g, x, z, width = 1.6, height = 0.65, depth = 0.8, y = 0) {
  const a = at(x, y, z, 0, g);
  for (const px of [-1, 1])
    for (const pz of [-1, 1])
      post(a, px * (width / 2 - 0.096), pz * (depth / 2 - 0.096), 0, height - 0.05, 0.065, trim());
  box(a, width - 0.047, 0.116, depth - 0.041, trim(), 0, height - 0.18, 0);
  box(a, width, 0.036, depth, brass(), 0, height - 0.081, 0);
  box(a, width + 0.03, 0.059, depth + 0.029, mat('woodtable', 0xc98c54), 0, height - 0.059, 0, 1.46);
  contact(a, 0, 0, 0, width * 1.44, depth * 1.71);
  return a;
}
export function cabinet(g, x, z, w = 1.3, h = 0.79, d = 0.75, y = 0, yaw = 0) {
  const a = at(x, y, z, yaw, g);
  box(a, w - 0.086, h - 0.06, d - 0.075, trim(), 0, 0.012, 0);
  box(a, w, 0.065, d, mat('woodtable', 0xae764c), 0, h - 0.065, 0);
  box(a, w - 0.055, 0.066, d - 0.034, oak(), 0, 0.028, 0);
  const n = Math.max(1, Math.floor(h / 0.231));
  const size = (h - 0.184) / n;
  for (let i = 0; i < n; i++) {
    const top = 0.103 + i * size;
    box(a, w - 0.191, size - 0.022, 0.039, oak(), 0, top, d / 2 - 0.04);
    for (const s of [-1, 1]) disc(a, s * w * 0.286, top + size * 0.5, d / 2 - 0.015, 0.027, 0.045, brass());
  }
  contact(a, 0, 0, 0, w * 1.5, d * 1.64);
  return a;
}
export function rug(g, x, z, w, d, idx = 0, y = 0.00068) {
  const paint = painted('rug/' + idx, 768, 768, (c, W) => {
    c.scale(1.5, 1.5);
    W = 512;
    c.fillStyle = ['#823c32', '#254f50', '#2e4563', '#a26832'][idx % 4];
    c.fillRect(0, 0, W, W);
    c.strokeStyle = '#ddb681';
    c.lineWidth = 2;
    for (const t of [7, 14, 44, 48, 55]) c.strokeRect(t, t, W - 2 * t, W - 2 * t);
    c.translate(256, 256);
    for (let i = 0; i < 4; i++) {
      for (let j = -7; j <= 7; j++) {
        c.save();
        c.translate(j * 30, -226);
        c.rotate(PI / 4);
        c.strokeRect(-7, -7, 14, 14);
        c.restore();
      }
      c.rotate(PI / 2);
    }
    for (let i = 0; i < 12; i++) {
      c.beginPath();
      c.ellipse(0, 76, 21, 72, 0, 0, 2 * PI);
      c.stroke();
      c.rotate(PI / 6);
    }
    for (const r of [36, 39, 152, 165]) {
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * PI);
      c.stroke();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 0.78;
    const tile = IMG.wool_d;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.drawImage(tile, 192 * i, 192 * j, 192, 192);
    c.globalAlpha = 0.25;
    c.globalCompositeOperation = 'color-burn';
    c.drawImage(IMG.carpet_d, 0, 0, 768, 768);
  });
  const o = face(g, x, y, z, w, d, paint);
  o.rotation.x = -PI / 2;
  return o;
}
export function tube(g, a, b, r = 0.044, m = copper()) {
  const pipe = rod(g, a, b, r, m);
  for (const k of [0.052, 0.943]) {
    const u = a.map((v, i) => v + (b[i] - v) * k),
      v = b.map((v, i) => u[i] + (v - a[i]) * 0.018);
    rod(g, u, v, 1.28 * r, brass());
  }
  return pipe;
}
export function lantern(g, x, y, z, s = 1, light = 0xffcf89) {
  const a = at(x, y, z, 0, g);
  a.scale.setScalar(s);
  for (const py of [0, 0.33]) cyl(a, 0.143, 0.143, 0.036, brass(), 0, py, 0, 12);
  cyl(a, 0.115, 0.115, 0.309, luminous(light, 1.24), 0, 0.029, 0, 12).castShadow = false;
  for (let i = 0; i < 4; i++) {
    const t = (i * PI) / 2 + 0.785;
    rod(a, [0.121 * sin(t), 0, 0.121 * cos(t)], [0.121 * sin(t), 0.366, 0.121 * cos(t)], 0.012, iron());
  }
  cyl(a, 0.051, 0.142, 0.093, iron(), 0, 0.366, 0, 8);
  ring(a, 0, 0.494, 0, 0.054, 0.009);
  return a;
}
export function rack(g, x, z, w = 2.4, h = 2.4, d = 0.47, yaw = 0) {
  const a = at(x, 0, z, yaw, g);
  box(a, w, h, 0.043, trim(), 0, 0, -d / 2 + 0.029);
  for (const y of [0.046, h - 0.083]) box(a, w + 0.061, 0.073, d + 0.052, oak(), 0, y, 0);
  for (const v of [-1, 1]) box(a, 0.068, h, d, trim(), v * (w / 2 - 0.058), 0, 0);
  const n = Math.round(h / 0.447);
  for (let i = 1; i < n; i++) box(a, w - 0.12, 0.041, d - 0.033, oak(), 0, (h * i) / n, 0);
  return a;
}
export function scroll(g, x, y, z, r = 0.071, len = 0.55, color = 0xd9ba8b) {
  const paper = mesh(g, new T.CylinderGeometry(r, r, len, 10), flat(color), x, y + r, z);
  paper.rotation.x = PI / 2;
  ring(g, x, y + r, z + len * 0.42, r, 0.006, copper());
  disc(g, x, y + r, z + len * 0.5, 0.48 * r, 0.005, flat(0x67402c));
}
// The old hotel colours. These pieces are fitted in the source rat's
// bone coordinates and move with the shoulders instead of the camera.
const cloth = {
  Fen: [0x267b59, 0xf3d684],
  Brine: [0xac5038, 0xffdba3],
  Vale: [0x33496d, 0xffce6c],
  Sedge: [0xcb7d2c, 0x7e2f28],
  Madder: [0x6f53a3, 0xd6e4f8],
  Orlo: [0x2b6c74, 0x83ded7],
  Wick: [0x628bc6, 0xffdd81],
};
function neckwear(body, name) {
  if (!cloth[name]) return;
  const [tint, edge] = cloth[name];
  const band = at(0, 0.00264, 0.00471, 0, body.mesh.skeleton.bones[1]);
  band.scale.setScalar(0.001);
  const fabric = mat('wool', tint),
    stripe = flat(edge);
  if (name === 'Fen' || name === 'Brine' || name === 'Sedge') {
    for (const [depth, radius] of [
      [-1.68, 11.73],
      [0.195, 10.996],
      [2.1, 10.461],
    ]) {
      const loop = ring(band, 0, 0.216, depth, radius, 1.712, fabric);
      loop.scale.y = 1.04;
    }
    ring(band, 0, 0.216, 0.488, 12.596, 0.289, stripe).scale.y = 1.038;
    const knot = at(11.75, 1.117, 0.12, 0, band);
    mesh(knot, new T.IcosahedronGeometry(2.741, 1), fabric).scale.y = 1.277;
    for (const i of [-1, 1]) {
      const tail = at(1.442, -0.774, -1.263, 0, knot);
      tail.rotation.y = -0.282;
      tail.rotation.x = -i * 0.257;
      box(tail, 0.972, 4.112, 10.145 + i * 2, fabric, 0, -2.066, -5.173 - i);
      box(tail, 0.99, 4.114, 0.782, stripe, 0, -2.067, -8.878 - 2 * i);
    }
  } else {
    const rim = mesh(band, new T.CylinderGeometry(11.44, 12.146, 3.81, 24, 1, true), fabric);
    rim.rotation.x = PI / 2;
    for (const side of [-1, 1]) ring(band, 0, 0, 1.852 * side, 11.79 - 0.351 * side, 0.461, stripe);
    if (name === 'Vale' || name === 'Orlo') {
      const pin = at(11.962, -0.663, 0.192, PI / 2, band);
      disc(pin, 0, 0, 0, 2.631, 0.832, brass());
      disc(pin, 0, 0, 0.478, 1.844, 0.126, name === 'Vale' ? iron() : stripe);
      disc(pin, 0, 0, 0.611, 0.639, 0.245, brass());
    }
  }
  weld(band);
}
export function character(group, name, skin, size, px, py, pz, initial = 0) {
  const body = makeCritter('rat');
  body.group.name = name;
  neckwear(body, name);
  body.group.userData.resident = true;
  body.group.scale.setScalar(size);
  body.mesh.material.color.setRGB(...skin);
  body.group.position.set(px, py, pz);
  body.group.rotation.y = initial;
  body.update(0.05, 0, 0, false);
  group.add(body.group);
  const shade = contact(group, px, py, pz, 0.26 * size, 0.34 * size, 0.63);
  return {
    body,
    shade,
    pose(dt, now, x, z, visible = true, pace = 0, swim = false) {
      body.group.visible = shade.visible = visible;
      if (!visible) return;
      const angle =
        Math.atan2(x - body.group.position.x, z - body.group.position.z) + 0.117 * sin(now * 1.48 + px);
      const old = body.group.rotation.y;
      body.group.rotation.y += Math.atan2(sin(angle - old), cos(angle - old)) * (1 - Math.exp(-dt * 5));
      body.update(dt, pace / size, 0, false, 0, 0, false, 0, null, swim);
    },
  };
}

// Rigid sections of moving machinery can move as one local mesh.
export function weld(group) {
  group.updateWorldMatrix(true, true);
  const inverse = group.matrixWorld.clone().invert();
  const pieces = new Map();
  group.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || Array.isArray(o.material)) return;
    const k = o.material.id;
    if (!pieces.has(k)) pieces.set(k, []);
    pieces.get(k).push({ o, custom: true });
  });
  for (const list of pieces.values()) {
    if (list.length < 2) continue;
    const first = list[0].o;
    const merged = new T.Mesh(flatten(list).applyMatrix4(inverse), first.material);
    merged.castShadow = first.castShadow;
    merged.receiveShadow = first.receiveShadow;
    group.add(merged);
  }
  return group;
}

// Quantities such as turning wheels and shutters live in a separate group.
// Merge fixed carpentry one material at a time, in room-local coordinates.
export function compile(room) {
  const src = room.fixed;
  src.updateWorldMatrix(true, true);
  const lists = new Map();
  src.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || Array.isArray(o.material)) return;
    const key = o.material.id + '|' + Number(o.castShadow);
    if (!lists.has(key)) lists.set(key, []);
    lists.get(key).push({ o, custom: true });
  });
  for (const list of lists.values()) {
    if (list.length < 2) continue;
    const first = list[0].o,
      geometry = flatten(list);
    geometry.translate(-room.x, 0, -room.z);
    const merged = new T.Mesh(geometry, first.material);
    merged.castShadow = first.castShadow;
    merged.receiveShadow = first.receiveShadow;
    src.add(merged);
  }
  const prune = (o) => {
    for (const child of [...o.children]) {
      prune(child);
      if (child.isGroup && !child.children.length) child.removeFromParent();
    }
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  };
  prune(src);
}

export function clock(g, x, y, z, hand, r = 0.36, yaw = 0) {
  const a = at(x, y, z, yaw, g);
  disc(a, 0, 0, 0, r, 0.072, trim());
  disc(a, 0, 0, 0.043, r * 0.902, 0.049, pale());
  ring(a, 0, 0, 0.068, r * 0.932, r * 0.056, brass());
  for (let i = 0; i < 12; i++) {
    const t = (i * PI) / 6;
    rod(
      a,
      [0.726 * r * sin(t), 0.726 * r * cos(t), 0.079],
      [0.837 * r * sin(t), 0.837 * r * cos(t), 0.079],
      0.019 * r,
      trim(),
    );
  }
  for (const [t, length] of [
    [hand, 0.54],
    [hand * 12, 0.762],
  ]) {
    rod(a, [0, 0, 0.097], [sin(t) * length * r, cos(t) * length * r, 0.097], 0.029 * r, iron());
  }
  disc(a, 0, 0, 0.093, 0.074 * r, 0.043, brass());
  return a;
}

export function easel(r, x, z, title, lines, yaw = 0) {
  const g = at(x, 0, z, yaw, r.fixed);
  cyl(g, 0.12, 0.24, 0.089, trim(), 0, 0, 0);
  post(g, 0, 0, 0.074, 0.657, 0.075, brass());
  const paper = at(0, 0.705, 0, 0, g);
  paper.rotation.x = -0.793;
  box(paper, 0.914, 0.461, 0.084, oak(), 0, -0.23, 0);
  textPlate(paper, 0, 0.029, 0.045, title, 0.849, 0.319, 0, 'paper');
  box(paper, 0.911, 0.042, 0.106, brass(), 0, -0.219, 0.022);
  contact(g, 0, 0, 0, 0.57, 0.56);
  r.block(x, z, 0.169, 0.169, 0.813);
  r.action(
    x,
    0.671,
    z,
    'Read ' + title,
    () => {
      r.ctx.clear();
      r.say(typeof lines === 'function' ? lines() : lines);
    },
    { radius: 1.24, lip: 0.421 },
  );
  return g;
}

// Static props and metal finishes borrow the campus's geometry and texture
// caches. Release only buffers, paint and skeletons owned by this floor.
export function releaseGroup(root) {
  const keep = new Set(motifs.values()),
    resources = new Set();
  for (const m of keep) if (m.map) keep.add(m.map);
  root.traverse((o) => {
    if (o.isMesh && !shared.has(o.geometry)) resources.add(o.geometry);
    if (o.isInstancedMesh) resources.add(o);
    if (o.skeleton) resources.add(o.skeleton);
    const m = o.material;
    if (!m || shared.has(m) || keep.has(m)) return;
    if (o.isSkinnedMesh || o.isSprite || m.isShaderMaterial || m.isMeshBasicMaterial || m.map?.isCanvasTexture)
      resources.add(m);
    if (m.map?.isCanvasTexture && !keep.has(m.map)) resources.add(m.map);
  });
  for (const item of resources) item.dispose();
  root.clear();
}

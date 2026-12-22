// Shared carpentry and planting. In these helpers +Z is the front of a piece.
import { THREE as T, scene, mat, flat, canvasTex, box, cyl, prop, solid } from './engine.js';
import { coverWithMesh } from './shapes.js';
import { localBoxes } from './scenery-contact.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
const { sin, cos, PI } = Math;
const Y = new T.Vector3(0, 1, 0);

export function at(x, y, z, yaw = 0, parent = scene) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  parent.add(g);
  return g;
}
export function mesh(g, geo, material, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

const rounded = new Map();
export function cushion(g, x, y, z, w, h, d, fabric, radius = 0.075) {
  const k = [w, h, d, radius].join('/');
  if (!rounded.has(k)) rounded.set(k, new RoundedBoxGeometry(w, h, d, 2, radius));
  return mesh(g, rounded.get(k), fabric, x, y, z);
}
const cylinders = new Map();
export function rod(g, a, b, r, material, square = false) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const len = v.length();
  const key = square ? 'square' : 'round';
  if (!cylinders.has(key))
    cylinders.set(key, square ? new T.BoxGeometry(2, 1, 2) : new T.CylinderGeometry(1, 1, 1, 6));
  const m = mesh(g, cylinders.get(key), material, (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
  m.scale.set(r, len, r);
  m.quaternion.setFromUnitVectors(Y, v.normalize());
  return m;
}
export function arc(g, points, r, material, n = 12) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  return mesh(g, new T.TubeGeometry(curve, n, r, 5, false), material);
}
export function turned(g, x, y, z, profile, material, sides = 12) {
  return mesh(
    g,
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      sides,
    ),
    material,
    x,
    y,
    z,
  );
}

// Planter sizes are in metres. Some plants have a wide horizontal canopy.
export function plant(name, x, z, height, y = 0, yaw = 0, tint, spread = 1) {
  const p = prop(scene, name, x, z, { size: height, y, yaw, tint, collide: false });
  p.scale.set(spread, 1, spread);
  return p;
}
export function planter(x, z, h, kind = 'pot', y = 0, style = 0) {
  const r = Math.min(0.33, 0.18 * h + 0.084),
    ph = Math.min(0.47, 0.28 * h + 0.058);
  if (kind === 'pot') {
    plant('pot', x, z, h, y, x - z, undefined, 0.79);
    solid(x - r * 0.76, z - r * 0.76, x + r * 0.76, z + r * 0.76, y + h * 0.33, y);
    return;
  }
  const m = [mat('stucco', 0xfff6e1), mat('sail', 0xbc6148), mat('cane'), mat('sail', 0x34777a)][style];
  cyl(scene, r, 0.7 * r, ph, m, x, y, z, 14);
  cyl(scene, r * 1.09, r * 1.07, 0.047, m, x, y + ph - 0.045, z, 14);
  cyl(scene, r * 0.96, r * 0.96, 0.015, mat('mulch'), x, y + ph, z, 14);
  const a = x * 3.17 - z;
  plant(kind, x, z, h - ph + 0.07, y + ph - 0.065, a, undefined, kind === 'caladium' ? 0.53 : 0.95);
  if (kind === 'caladium') plant(kind, x, z, (h - ph) * 0.86, y + ph - 0.04, a + PI, 0xd3e39a, 0.6);
  solid(x - r * 0.84, z - r * 0.84, x + r * 0.84, z + r * 0.84, y + ph, y);
}
export function flowers(x, z, h, y = 0) {
  const a = 1.3 * x - z * 0.2;
  plant('leaves', x, z, h * 0.62, y, a, 0x83a76a);
  for (let i = 0; i < 3; i++) {
    plant(
      'marigold',
      x + cos(a + i * 2) * h * 0.29,
      z + sin(a + i * 2) * h * 0.29,
      h * (1 - i * 0.15),
      y,
      a + i,
      undefined,
      0.93,
    );
  }
}

// Brass lettering on painted timber outside each hall.
const signCache = new Map();
export function sign(g, title, x, y, z, yaw, w = 1.38, h = 0.32, light = false) {
  const key = title + light;
  if (!signCache.has(key)) {
    const map = canvasTex(512, 128, (c, W, H) => {
      c.fillStyle = light ? '#f4e5c0' : '#113c3c';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = c.fillStyle = light ? '#5e3025' : '#ffdf9b';
      c.lineWidth = 3;
      c.strokeRect(9, 9, W - 18, H - 18);
      for (const a of [25, 487]) {
        c.beginPath();
        c.arc(a, 64, 4, 0, 2 * PI);
        c.fill();
      }
      c.font = 'bold 52px Georgia, serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(title, 256, 68, 420);
    });
    signCache.set(key, flat(0xffffff, { map, roughness: 0.66, emissiveMap: map, emissive: 0x352813 }));
  }
  const frame = at(x, y, z, yaw, g);
  box(frame, w + 0.035, h + 0.035, 0.04, mat('oak', 0x744432), 0, -h / 2 - 0.0175, 0);
  mesh(frame, new T.PlaneGeometry(w, h), signCache.get(key), 0, 0, 0.021);
}

// Slender cane frame, radial reeds, seat pads, loose pillows and a throw.
export function wicker(x, z, yaw = 0, width = 1.64, y = 0, accent = 0xe4aa65) {
  const g = at(x, y, z, yaw),
    half = width * 0.5,
    frame = flat(0xb58552),
    rim = flat(0xe5bf84);
  const cover = mat('sail', 0xfff8ec),
    fabric = mat('wool', 0xfffee8);
  const sides = [-1, 1];
  for (const s of sides) {
    for (const f of sides)
      rod(g, [s * (half - 0.03), 0.01, 0.35 * f], [s * (half - 0.13), 0.42, 0.27 * f], 0.026, frame);
    const hoop = [
      [s * (half - 0.13), 0.32, 0.33],
      [s * (half - 0.01), 0.62, 0.385],
      [s * half, 0.71, 0.1],
      [s * half, 0.76, -0.21],
      [s * (half - 0.1), 0.8, -0.39],
    ];
    arc(g, hoop, 0.019, rim);
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      rod(
        g,
        [s * (half - 0.125), 0.29, 0.265 - t * 0.52],
        [s * (half - 0.009), 0.64 + t * 0.123, 0.34 - t * 0.64],
        0.0095,
        frame,
      );
    }
  }
  const w = width - 0.22;
  cushion(g, 0, 0.317, 0, w, 0.095, 0.75, mat('cane'), 0.029);
  const count = width > 1.3 ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const cx = w * ((i + 0.5) / count - 0.5);
    cushion(g, cx, 0.425, 0.035, w / count - 0.008, 0.158, 0.697, cover);
    cushion(g, cx, 0.665, -0.239, w / count - 0.012, 0.407, 0.17, fabric).rotation.x = -0.21;
  }
  arc(
    g,
    [
      [-half + 0.1, 0.8, -0.39],
      [0, 0.85, -0.43],
      [half - 0.1, 0.8, -0.39],
    ],
    0.02,
    rim,
  );
  rod(g, [-half + 0.107, 0.53, -0.385], [half - 0.107, 0.53, -0.385], 0.015, frame);
  for (let i = 0; i <= 14; i++) {
    const t = (i / 14) * 2 - 1;
    rod(
      g,
      [t * (half - 0.14), 0.32, -0.32],
      [t * (half - 0.1), 0.85 - t * t * 0.05, -0.425 + t * t * 0.036],
      0.01,
      frame,
    );
  }
  cushion(g, half - 0.309, 0.636, 0.039, 0.36, 0.362, 0.157, mat('sail', accent)).rotation.set(-0.28, 0.56, -0.21);
  if (count > 1)
    cushion(g, -half + 0.29, 0.639, 0.06, 0.32, 0.323, 0.16, mat('plaid')).rotation.set(-0.26, -0.63, 0.15);
  const part = localBoxes(x, y, z, yaw);
  part(0, 0.025, width - 0.166, 0.658, 0.5, 0.26);
  part(0, -0.314, width - 0.16, 0.18, 0.843, 0.31);
  for (const side of sides) {
    part(side * (half - 0.045), -0.01, 0.073, 0.658, 0.687, 0.322);
    for (const end of sides) part(side * (half - 0.066), 0.321 * end, 0.072, 0.071, 0.32);
  }
  return g;
}

export function stool(x, z, y = 0) {
  const m = mat('cane');
  turned(
    scene,
    x,
    y,
    z,
    [
      [0.27, 0],
      [0.29, 0.038],
      [0.182, 0.19],
      [0.21, 0.26],
      [0.3, 0.35],
      [0.29, 0.385],
      [0, 0.385],
    ],
    m,
    16,
  );
  solid(x - 0.22, z - 0.22, x + 0.22, z + 0.22, y + 0.385, y);
}

// Backlighting on the sails represents transmitted sunlight, not a lamp.
const sails = new Map();
function canvasCloth(color, strength) {
  const m = mat('sail', color, { side: T.DoubleSide, emissive: color, emissiveIntensity: strength });
  m.userData.live = true;
  sails.set(m, strength);
  return m;
}
export function canvasLight(night) {
  for (const [m, strength] of sails) m.emissiveIntensity = strength * (1 - night) ** 3;
}

export function umbrella(x, z, r = 1.9, h = 2.88, color = 0xfff4d6) {
  const frame = flat(0xddd3bd),
    fabric = canvasCloth(color, 0.14);
  const g = at(x, 0, z);
  cyl(g, 0.029, 0.035, h, frame, 0, 0, 0, 10);
  cyl(g, 0.264, 0.32, 0.077, mat('cane'), 0, 0, 0, 12);
  solid(x - 0.044, z - 0.044, x + 0.044, z + 0.044, h);
  const geo = new T.ConeGeometry(r, 0.48, 10, 1, true);
  mesh(g, geo, fabric, 0, h - 0.24, 0);
  for (let i = 0; i < 10; i++) {
    const a = i * PI * 0.2;
    rod(g, [0, h - 0.035, 0], [sin(a) * r, h - 0.496, cos(a) * r], 0.012, frame);
    rod(g, [0, h - 0.72, 0], [sin(a) * r * 0.51, h - 0.28, cos(a) * r * 0.51], 0.009, frame);
  }
  cyl(g, 0.105, 0.46, 0.146, fabric, 0, h - 0.073, 0, 10);
}

// Hemmed triangular sails. Their concave edges pull toward the three cleats.
export function shade(a, b, c, color) {
  const v = [],
    uv = [],
    indices = [],
    d = 10;
  const p = [a, b, c],
    center = a.map((n, i) => (n + b[i] + c[i]) / 3);
  for (let row = 0; row <= d; row++) {
    const start = v.length / 3;
    for (let j = 0; j <= d - row; j++) {
      const w = [row / d, j / d, (d - row - j) / d];
      const sag = 1 - w.reduce((s, n) => s + n * n, 0);
      for (let axis = 0; axis < 3; axis++) {
        const n = w.reduce((sum, t, i) => sum + t * p[i][axis], 0);
        v.push(axis === 1 ? n - 0.32 * sag : n + (center[axis] - n) * 0.48 * sag);
      }
      uv.push(w[0] * 3, w[1] * 3);
      const k = start + j,
        next = k + d - row + 1;
      if (j < d - row) indices.push(k, next, k + 1);
      if (j < d - row - 1) indices.push(next, next + 1, k + 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const axis = (i, op) => op(...v.filter((_, j) => j % 3 === i));
  coverWithMesh(
    solid(
      axis(0, Math.min),
      axis(2, Math.min),
      axis(0, Math.max),
      axis(2, Math.max),
      axis(1, Math.max) + 0.01,
      axis(1, Math.min) - 0.025,
    ),
    v,
    indices,
  );
  const cloth = canvasCloth(color, 0.29);
  mesh(scene, geo, cloth);
  for (let i = 0; i < 3; i++) {
    const f = p[i],
      t = p[(i + 1) % 3];
    const mid = f.map((n, axis) =>
      axis === 1 ? (n + t[axis]) / 2 - 0.16 : 0.38 * (n + t[axis]) + 0.24 * center[axis],
    );
    arc(scene, [f, mid, t], 0.013, flat(0xbd8b49), 10);
  }
}

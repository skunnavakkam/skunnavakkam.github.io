// The hill travels with the active file. Keep the photo texture cache owned
// by the campus, but retire this landscape’s meshes and hand-painted maps.
import { THREE as T, mat, flat, box as baseBox, canvasTex, tex } from './engine.js';
import { flatten } from './batch.js';
import { roll } from './orchard-land.js';
const { sin, cos, PI, max, abs } = Math;
export { T, mat, flat, canvasTex, tex };
// Model coordinates place every primitive at its centre.
export const box = (parent, w, h, d, m, x, y, z, tile) => baseBox(parent, w, h, d, m, x, y - h / 2, z, tile);
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const grain = (tint = 0xbe9668) => mat('laminate', tint);
export const board = (tint = 0x805139) => mat('deck', tint);
export const trim = () => mat('woodtable', 0xf2c59e);
export const metal = (tint = 0x294349) => flat(tint, { roughness: 0.52, metalness: 0.4 });
export const bronze = () => metal(0xb38a49);
export const button = () => flat(0x141517, { roughness: 0.19 });
export const glow = (tint = 0xffbd57, k = 0.8) => flat(tint, { emissive: tint, emissiveIntensity: k });
const privateMaterials = new WeakSet();
export function own(material) {
  privateMaterials.add(material);
  return material;
}
export function release(root) {
  if (!root) return;
  root.removeFromParent();
  const items = new Set();
  root.traverse((o) => {
    if (o.geometry) items.add(o.geometry);
    if (o.isInstancedMesh) items.add(o);
    const m = o.material;
    if (!m || !privateMaterials.has(m)) return;
    items.add(m);
    if (m.map?.isCanvasTexture) items.add(m.map);
  });
  for (const thing of items) thing.dispose();
  root.clear();
}
export function group(root, x = 0, y = 0, z = 0, yaw = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  root?.add(g);
  return g;
}
export function mesh(root, geom, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geom, m);
  o.position.set(x, y, z);
  o.castShadow = !m.transparent && !m.isMeshBasicMaterial;
  o.receiveShadow = !m.isMeshBasicMaterial;
  root.add(o);
  return o;
}
export function oval(root, x, y, z, w, h, d, m, n = 10) {
  const g = new T.SphereGeometry(1, n, max(4, n >> 1));
  const o = mesh(root, g, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function pot(g, x, y, z, r, h, m, b = r, n = 12) {
  return mesh(g, new T.CylinderGeometry(r, b, h, n), m, x, y, z);
}
export function arc(g, x, y, z, r, d, m, level = false, n = 22, start = 0, length = 2 * PI) {
  const geo = new T.TorusGeometry(r, d, 6, n, length);
  if (start) geo.rotateZ(start);
  if (level) geo.rotateX(PI * 0.5);
  return mesh(g, geo, m, x, y, z);
}
export function spindle(g, x, y, z, r, t, m, n = 12) {
  const o = pot(g, x, y, z, r, t, m, r, n);
  o.rotation.x = PI / 2;
  return o;
}
export function turned(g, x, y, z, profile, m, steps = 18) {
  return mesh(
    g,
    new T.LatheGeometry(
      profile.map(([u, v]) => new T.Vector2(u, v)),
      steps,
    ),
    m,
    x,
    y,
    z,
  );
}
const up = V(0, 1, 0);
export function link(g, a, b, r, m, r2 = r, n = 7) {
  const d = V(...b).sub(V(...a)),
    h = max(0.0001, d.length());
  const o = pot(g, a[0] + d.x / 2, a[1] + d.y / 2, a[2] + d.z / 2, r2, h, m, r, n);
  o.quaternion.setFromUnitVectors(up, d.normalize());
  return o;
}
export function beam(g, a, b, w, d, m, tile) {
  const delta = V(...b).sub(V(...a)),
    h = max(0.0001, delta.length());
  const o = box(g, w, h, d, m, a[0] + delta.x / 2, a[1] + delta.y / 2, a[2] + delta.z / 2, tile);
  o.quaternion.setFromUnitVectors(up, delta.normalize());
  return o;
}
export function bend(g, points, r, m, n = 12, k = 6) {
  return mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => V(...p))), n, r, k), m);
}
export function paint(w, h, draw, params = {}) {
  return own(new T.MeshStandardMaterial({ map: canvasTex(w, h, draw), roughness: 0.87, ...params }));
}
export function face(g, x, y, z, w, h, m, yaw = 0) {
  const o = mesh(g, new T.PlaneGeometry(w, h), m, x, y, z);
  o.rotation.y = yaw;
  return o;
}

// Baked vertex tint lets a whole building keep the individual stain of
// every plank without a draw call for each. Animated children are kept out.
export function join(g) {
  g.updateWorldMatrix(true, true);
  const inv = new T.Matrix4().copy(g.matrixWorld).invert();
  const bins = new Map();
  function visit(o) {
    if (o !== g && o.userData.live) return;
    const m = o.material;
    if (
      o.isMesh &&
      o.geometry.attributes.position &&
      m?.isMeshStandardMaterial &&
      !o.isInstancedMesh &&
      !m.vertexColors &&
      !m.transparent &&
      (!m.map?.isCanvasTexture || m.map.userData.skin) &&
      !m.alphaTest
    ) {
      const k = [
        m.map?.uuid ?? 0,
        m.normalMap?.uuid ?? 0,
        m.side,
        m.roughness,
        m.metalness,
        m.emissive.getHex(),
        m.emissiveIntensity,
        o.castShadow,
        o.receiveShadow,
      ].join('/');
      if (!bins.has(k)) bins.set(k, []);
      bins.get(k).push({ o });
    } else for (const child of o.children) visit(child);
  }
  visit(g);
  for (const list of bins.values()) {
    if (list.length < 2) continue;
    const first = list[0].o;
    const m = own(first.material.clone());
    m.color.set(0xffffff);
    m.vertexColors = true;
    for (const { o } of list) o.matrixWorld.premultiply(inv);
    const geo = flatten(list);
    const o = mesh(g, geo, m);
    o.castShadow = first.castShadow;
    o.receiveShadow = first.receiveShadow;
  }
  function clean(h) {
    for (const o of h.children.slice())
      if (o.isGroup && !o.userData.live) {
        clean(o);
        if (!o.children.length) o.removeFromParent();
      }
  }
  clean(g);
  return g;
}
export function live(g) {
  g.userData.live = true;
  return g;
}
export function instanced(g, geo, m, n, fill, cast = true) {
  const o = new T.InstancedMesh(geo, m, n);
  const matrix = new T.Object3D(),
    color = new T.Color();
  for (let i = 0; i < n; i++) {
    matrix.rotation.set(0, 0, 0);
    matrix.position.set(0, 0, 0);
    matrix.scale.setScalar(1);
    color.set(0xffffff);
    fill(i, matrix, color);
    matrix.updateMatrix();
    o.setMatrixAt(i, matrix.matrix);
    o.setColorAt(i, color);
  }
  o.castShadow = cast;
  o.receiveShadow = true;
  o.computeBoundingSphere();
  g.add(o);
  return o;
}
export function postSign(root, x, y, z, yaw, text, sub = '', palette = 'pine') {
  const width = max(0.78, text.length * 0.079 + (sub ? 0.15 : 0)),
    height = sub ? 0.332 : 0.249;
  const g = group(root, x, y, z, yaw);
  const faceColor = palette === 'ox' ? '#783628' : palette === 'cobalt' ? '#314861' : '#18433f';
  const sign = paint(512, 152, (p, w, h) => {
    p.fillStyle = faceColor;
    p.fillRect(0, 0, w, h);
    const next = roll(text.length * 403);
    for (let i = 0; i < 1500; i++) {
      p.fillStyle = next() > 0.4 ? 'rgba(238,216,141,.065)' : 'rgba(2,21,17,.08)';
      p.fillRect(next() * w, next() * h, 1 + 22 * next(), 0.92 + 1.56 * next());
    }
    p.strokeStyle = '#cba362';
    p.lineWidth = 5;
    p.strokeRect(7, 7, w - 14, h - 14);
    p.fillStyle = '#fff1bf';
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.font = 'bold ' + (sub ? 66 : 86) + 'px Georgia,serif';
    p.fillText(text, w / 2, sub ? 56 : 80, w - 52);
    if (sub) {
      p.fillStyle = '#eab568';
      p.font = 'bold 33px sans-serif';
      p.fillText(sub.toUpperCase(), w / 2, 114, w - 44);
    }
  });
  box(g, width + 0.052, height + 0.052, 0.056, grain(), 0, 0, 0, 0.76);
  face(g, 0, 0, 0.029, width, height, sign);
  for (const s of [-1, 1]) spindle(g, s * (width / 2 - 0.032), 0, 0.034, 0.012, 0.009, bronze(), 8);
  return g;
}
export function wheel(g, x, y, z, r, spokes = 10) {
  const h = group(g, x, y, z);
  arc(h, 0, 0, 0, r, r * 0.078, trim());
  arc(h, 0, 0, 0, r * 1.055, r * 0.041, metal());
  for (let k = 0; k < spokes; k++) {
    const a = (k * PI * 2) / spokes;
    link(h, [0, 0, 0], [r * sin(a), r * cos(a), 0], 0.048 * r, grain(), r * 0.035);
  }
  spindle(h, 0, 0, 0, r * 0.172, r * 0.248, metal());
  spindle(h, 0, 0, r * 0.126, r * 0.108, r * 0.073, bronze());
  return h;
}
export function lightAt(a, parent, x, y, z, tint = 0xedaa50, amount = 0.84, range = 3.18) {
  const where = V(x, y, z);
  if (parent) where.applyMatrix4(parent.matrixWorld);
  a.lights.push({ where, tint, amount, range });
}
export function lantern(g, x, y, z, scale = 1, tint = 0xffb34f) {
  const h = group(g, x, y, z);
  h.scale.setScalar(scale);
  const iron = metal();
  pot(h, 0, 0.021, 0, 0.087, 0.042, iron, 0.076, 8);
  pot(h, 0, 0.133, 0, 0.067, 0.184, glow(tint), 0.065, 8);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) pot(h, 0.047 * i, 0.13, 0.047 * j, 0.007, 0.19, iron, 0.008, 5);
  pot(h, 0, 0.253, 0, 0.042, 0.062, iron, 0.102, 8);
  arc(h, 0, 0.31, 0, 0.04, 0.007, iron, false, 14);
  return h;
}
export function crate(g, x, y, z, angle = 0, w = 0.76, d = 0.54, h = 0.365, m = grain(), open = true) {
  const p = group(g, x, y, z, angle);
  const gap = 0.015,
    t = 0.028;
  for (let i = 0; i < 4; i++) box(p, w, 0.035, d / 4 - 0.008, m, 0, 0.018, ((i - 1.5) * d) / 4, 0.68);
  for (const sign of [-1, 1]) {
    for (const j of [-1, 1]) box(p, 0.046, h, 0.045, m, (w / 2 - 0.046) * sign, h / 2, (d / 2 - 0.039) * j, 0.6);
    for (let k = 0; k < 3; k++) {
      box(p, w, h / 3 - gap, t, m, 0, (h * (k + 0.5)) / 3, (d / 2 - t * 0.5) * sign, 0.7);
      box(p, t, h / 3 - gap, d - 2 * t, m, (w / 2 - t * 0.5) * sign, (h * (k + 0.5)) / 3, 0, 0.7);
      for (const j of [-1, 1])
        spindle(p, (w / 2 - 0.053) * j, (h * (k + 0.5)) / 3, sign * (d / 2), 0.005, 0.008, metal(), 6);
    }
    if (!open) box(p, w, 0.024, d / 2 - 0.008, m, 0, h + 0.013, (sign * d) / 4, 0.61);
  }
  return p;
}
// A soft, local contact darkening for objects too small for the sun map.
export function shade(g, x, y, z, r, depth = r, k = 0.48) {
  const map = canvasTex(48, 48, (p) => {
    const s = p.createRadialGradient(24, 24, 0, 24, 24, 24);
    s.addColorStop(0, '#000f');
    s.addColorStop(0.46, '#0008');
    s.addColorStop(1, '#0000');
    p.fillStyle = s;
    p.fillRect(0, 0, 48, 48);
  });
  const m = own(new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: k }));
  const o = face(g, x, y, z, 2 * r, 2 * depth, m);
  o.rotation.x = -PI / 2;
  return o;
}
export function fruit(g, x, y, z, r = 0.044, kind = 0) {
  const m = flat([0xb43329, 0xe9ac27, 0x83ae37, 0x48305c][kind % 4], { roughness: 0.6 });
  const h = group(g, x, y, z);
  h.scale.setScalar(r);
  turned(
    h,
    0,
    0,
    0,
    [
      [0, -0.78],
      [0.37, -0.88],
      [0.68, -0.74],
      [0.94, -0.25],
      [1.03, 0.21],
      [0.88, 0.72],
      [0.48, 0.91],
      [0.16, 0.71],
      [0, 0.67],
    ],
    m,
    14,
  );
  link(h, [0, 0.68, 0], [0.11, 1.36, 0.03], 0.061, trim(), 0.047, 6);
  oval(h, 0.42, 1.16, 0.014, 0.42, 0.06, 0.242, flat(0x638034), 9).rotation.z = 0.37;
  return h;
}
export function stone(g, x, y, z, u, v, w, tint = 0xd8cea1, seed = 1) {
  const geo = new T.DodecahedronGeometry(1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const r = 0.86 + 0.13 * sin(5.2 * p.getX(i) + 3.4 * p.getY(i) + 7.68 * p.getZ(i) + seed);
    p.setXYZ(i, p.getX(i) * r, p.getY(i) * r, p.getZ(i) * r);
  }
  geo.computeVertexNormals();
  const b = mesh(g, geo, mat('slate', tint), x, y, z);
  b.scale.set(u, v, w);
  b.rotation.y = (seed * 0.583) % PI;
  return b;
}
export function place(g, h, x, z, yaw = 0, rise = 0) {
  const o = group(g, x, h(x, z) + rise, z, yaw);
  const d = 0.103,
    dx = (h(x + d, z) - h(x - d, z)) / (2 * d),
    dz = (h(x, z + d) - h(x, z - d)) / (2 * d);
  if (abs(dx) + abs(dz) > 0.001) {
    const q = new T.Quaternion().setFromUnitVectors(up, V(-dx, 1, -dz).normalize());
    o.quaternion.premultiply(q);
  }
  return o;
}

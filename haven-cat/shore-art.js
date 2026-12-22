// Apricot Pier was built by a boatyard. A lot of the same weathered wood,
// painted iron and knotted rope turns up in quite different places.
import { THREE as T, flat, mat, box, cyl, model, canvasTex } from './engine.js';
import { at, rod, arc, mesh, turned } from './details.js';
import { flatten } from './batch.js';

export { T, flat, mat, box, cyl, at, rod, arc, mesh, turned, canvasTex };
const { sin, cos, PI, min, max, round } = Math;
export const tau = PI * 2;
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export function dice(seed) {
  let state = seed | 0;
  return () => ((state = (Math.imul(1664525, state) + 1013904223) | 0) >>> 0) / 4294967296;
}
export const iron = () => flat(0x243c44, { roughness: 0.64, metalness: 0.31 });
export const brass = () => flat(0xc49356, { roughness: 0.43, metalness: 0.5 });
export const line = () => flat(0x947453);
export const white = () => mat('stucco', 0xfff1d2);
export const oak = () => mat('oak', 0x926547);
export const cedar = (tint = 0xdba779) => mat('cedar', tint);
export const timber = () => mat('bark', 0x514643);
export const red = () => mat('stucco', 0xcb5034);
export const blue = () => mat('stucco', 0x237983);
export const boards = () => mat('deck', 0xeecdb0);
export const linen = () => mat('sail', 0xfff0ce);
export const glass = () =>
  flat(0x448696, { transparent: true, opacity: 0.36, depthWrite: false, roughness: 0.13 });
export const lamp = (color = 0xffe0a3, n = 1) => flat(color, { emissive: color, emissiveIntensity: n });
export const boatColors = [0xb64731, 0xecbe72, 0x427072, 0x6f8b6d, 0x3b4a69, 0xecdfc0];
const stock = new Map();
export function once(key, make) {
  if (!stock.has(key)) stock.set(key, make());
  return stock.get(key);
}
export function tint(color, weight) {
  return new T.Color(color).multiplyScalar(weight).getHex();
}
export function object(g, kind, x, y, z, size, dir = 0, fit = 'h') {
  const o = model(kind, size, fit);
  o.position.set(x, y, z);
  o.rotation.y = dir;
  o.traverse((m) => {
    if (m.isMesh) m.userData.borrowed = true;
  });
  g.add(o);
  return o;
}
export function egg(g, x, y, z, rx, ry, rz, m, steps = 10) {
  const b = mesh(
    g,
    once('egg/' + steps, () => new T.SphereGeometry(1, steps, Math.max(5, round(steps * 0.55)))),
    m,
    x,
    y,
    z,
  );
  b.scale.set(rx, ry, rz);
  return b;
}
export function ring(g, x, y, z, r, t, m = brass(), horizontal = false, n = 24) {
  const a = mesh(g, new T.TorusGeometry(r, t, 6, n), m, x, y, z);
  if (horizontal) a.rotation.x = -PI / 2;
  return a;
}
export function disc(g, x, y, z, r, t, m = brass(), n = 18) {
  const a = mesh(g, new T.CylinderGeometry(r, r, t, n), m, x, y, z);
  a.rotation.x = PI / 2;
  return a;
}
export function face(g, x, y, z, w, h, m, dir = 0) {
  const a = mesh(g, new T.PlaneGeometry(w, h), m, x, y, z);
  a.rotation.y = dir;
  a.castShadow = false;
  return a;
}
export function laid(g, x, y, z, w, d, m, dir = 0) {
  const a = face(g, x, y, z, w, d, m);
  a.rotation.order = 'YXZ';
  a.rotation.x = -PI / 2;
  a.rotation.y = dir;
  return a;
}
export function paint(key, w, h, draw, amount = 0.16, extras = {}) {
  return once('paint/' + key, () => {
    const map = canvasTex(w, h, draw);
    map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
    return new T.MeshStandardMaterial({
      map,
      roughness: 0.86,
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: amount,
      ...extras,
    });
  });
}
export function plaque(g, x, y, z, w, h, s, dir = 0, bg = '#274a52', fg = '#fff0c5', style = 'serif') {
  const size = round(clamp(w / h, 0.5, 10) * 96);
  const m = paint(
    ['sign', s, bg, fg, size, style].join('/'),
    size,
    96,
    (p, W, H) => {
      p.fillStyle = bg;
      p.fillRect(0, 0, W, H);
      p.strokeStyle = fg;
      p.globalAlpha = 0.72;
      p.lineWidth = 2;
      p.strokeRect(5, 5, W - 10, H - 10);
      const r = dice(W);
      p.globalAlpha = 0.18;
      for (let i = 0; i < W * 0.47; i++) p.fillRect(1 + r() * W, r() * H, 1 + r() * 5, 1);
      p.globalAlpha = 1;
      p.fillStyle = fg;
      p.font = 'bold ' + (style === 'serif' ? '64px Alegreya,Georgia,serif' : '56px Lato,sans-serif');
      p.textAlign = 'center';
      p.textBaseline = 'middle';
      p.fillText(s, W / 2, H * 0.548, W - 27);
    },
    0.28,
  );
  return face(g, x, y, z, w, h, m, dir);
}
export function haze(g, x, y, z, size, color = 0xffdab0, opacity = 0.36) {
  const map = once('glow', () =>
    canvasTex(64, 64, (c) => {
      const a = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      for (const [t, k] of [
        [0, 1],
        [0.23, 0.61],
        [0.63, 0.14],
        [1, 0],
      ])
        a.addColorStop(t, 'rgba(255,255,255,' + k + ')');
      c.fillStyle = a;
      c.fillRect(0, 0, 64, 64);
    }),
  );
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color,
      opacity,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  );
  s.position.set(x, y, z);
  s.scale.setScalar(size);
  g.add(s);
  return s;
}
export function shade(g, x, y, z, w, d, o = 0.48) {
  const m = once('shade/' + o, () => {
    const map = once('shade', () =>
      canvasTex(96, 96, (c) => {
        const a = c.createRadialGradient(48, 48, 0, 48, 48, 48);
        for (const [t, k] of [
          [0, 1],
          [0.46, 0.8],
          [0.73, 0.35],
          [1, 0],
        ])
          a.addColorStop(t, 'rgba(19,19,28,' + k + ')');
        c.fillStyle = a;
        c.fillRect(0, 0, 96, 96);
      }),
    );
    return new T.MeshBasicMaterial({
      map,
      transparent: true,
      opacity: o,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetUnits: -1,
    });
  });
  return laid(g, x, y + 0.004, z, w, d, m);
}
// Quads in the order one walks around the edge. The UVs follow the first
// and last edges, including on sloping flanks, roofs and curved hulls.
export function panel(g, m, a, b, c, d, u = 1, v = 1) {
  const f = new T.BufferGeometry();
  f.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...d], 3));
  f.setAttribute('uv', new T.Float32BufferAttribute([0, 0, u, 0, u, v, 0, v], 2));
  f.setIndex([0, 1, 2, 0, 2, 3]);
  f.computeVertexNormals();
  return mesh(g, f, m);
}
export function beam(g, a, b, w, h, m, tile = 2) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const l = box(g, w, v.length(), h, m, 0, 0, 0, tile);
  l.position.set((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
  l.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return l;
}
export function slack(g, a, b, sag, thickness, m = line(), n = 16) {
  const pts = [];
  for (let i = 0; i <= 4; i++) {
    const t = i / 4;
    pts.push(a.map((u, k) => u * (1 - t) + b[k] * t - (k === 1 ? sag * 4 * t * (1 - t) : 0)));
  }
  return arc(g, pts, thickness, m, n);
}
export function coil(g, x, y, z, r = 0.22, t = 0.014) {
  const m = line();
  for (let i = 0; i < 5; i++) {
    const a = ring(g, x + t * sin(i), y + t * (1 + i * 1.16), z + t * cos(i), r - t * i * 0.42, t, m, true);
    a.rotation.z = i;
  }
  arc(
    g,
    [
      [x + r * 0.8, y + t * 5, z],
      [x + r * 1.12, y + 1.2 * t, z + r * 0.15],
      [x + r * 1.64, y + t, z - 0.2 * r],
      [x + r * 2.46, y + t, z + r],
    ],
    t,
    m,
  );
}
export function bollard(g, x, y, z, h = 0.32) {
  const m = iron();
  cyl(g, h * 0.41, h * 0.53, h * 0.15, m, x, y, z);
  cyl(g, h * 0.22, h * 0.34, h * 0.72, m, x, y + h * 0.12, z);
  cyl(g, h * 0.41, h * 0.41, h * 0.18, m, x, y + h * 0.82, z);
  ring(g, x, y + h * 0.71, z, h * 0.25, h * 0.043, line(), true);
}
export function preserver(g, x, y, z, r = 0.27, dir = 0) {
  const b = at(x, y, z, dir, g);
  ring(b, 0, 0, 0, r * 0.8, r * 0.2, red(), false, 32);
  ring(b, 0, 0, -r * 0.11, r * 1.127, r * 0.026, line(), false, 32);
  for (let i = 0; i < 4; i++) {
    const p = at(0, 0, 0, 0, b);
    p.rotation.z = ((i + 0.5) * PI) / 2;
    mesh(p, new T.TorusGeometry(r * 0.8, r * 0.218, 10, 6, 0.29), linen()).rotation.z = -0.145;
    box(p, r * 0.134, r * 0.114, r * 0.074, line(), r * 1.067, -r * 0.057, -r * 0.1);
  }
  return b;
}
// Merge the scenery in local tiles. Instances are retained for trees and
// furnishings. Simple variations of stain share one draw and vertex colour.
const pos = new T.Vector3();
export function join(g, spatial = false) {
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert(),
    buckets = new Map();
  g.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || o.userData.loose) return;
    const m = o.material;
    if (o.geometry.getAttribute('color')) return;
    const instance = o.userData.borrowed;
    const tintable =
      !instance &&
      m.isMeshStandardMaterial &&
      !m.emissive.getHex() &&
      !m.transparent &&
      !m.alphaTest &&
      m.side === T.FrontSide;
    pos.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv);
    const tile = spatial ? [Math.floor(pos.x / 24), Math.floor(pos.z / 26)].join('/') : '';
    const k = [
      tile,
      instance ? o.geometry.id : '',
      tintable ? [m.map?.id, m.normalMap?.id, m.roughness, m.metalness].join('.') : 'm' + m.id,
      !!o.castShadow,
    ].join('|');
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push({ o, custom: !tintable });
  });
  const matrix = new T.Matrix4();
  for (const list of buckets.values()) {
    if (list.length < 2) continue;
    const { o: first, custom } = list[0];
    let result;
    if (first.userData.borrowed) {
      result = new T.InstancedMesh(first.geometry, first.material, list.length);
      list.forEach(({ o }, i) => {
        matrix.multiplyMatrices(inv, o.matrixWorld);
        result.setMatrixAt(i, matrix);
        o.removeFromParent();
      });
    } else {
      let m = first.material;
      if (!custom)
        m = once('color/' + m.id, () => {
          const tint = m.clone();
          tint.color.set(0xffffff);
          tint.vertexColors = true;
          return tint;
        });
      const geom = flatten(list).applyMatrix4(inv);
      result = new T.Mesh(geom, m);
    }
    result.castShadow = first.castShadow;
    result.receiveShadow = first.receiveShadow;
    g.add(result);
  }
  const prune = (o) => {
    for (const c of [...o.children]) {
      prune(c);
      if (!c.isMesh && !c.isSprite && !c.children.length) c.removeFromParent();
    }
    if (spatial) {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    }
  };
  prune(g);
  return g;
}

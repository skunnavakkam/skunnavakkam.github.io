// The scale here is 1 unit to the metre. A thimble makes a good stool.
import { THREE as T, box, cyl, mat, flat, canvasTex } from './engine.js';
export { T, box, cyl, mat, flat, canvasTex };
export const { sin, cos, PI, abs, max, min, atan2, hypot } = Math;
export const tau = 2 * PI;
export const place = (g, x = 0, y = 0, z = 0, r = 0) => {
  const o = new T.Group();
  o.position.set(x, y, z);
  o.rotation.y = r;
  g.add(o);
  return o;
};
export const mesh = (g, geo, m, x = 0, y = 0, z = 0) => {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  g.add(o);
  o.castShadow = o.receiveShadow = true;
  return o;
};
export function rng(n) {
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
const ball = new T.SphereGeometry(1, 12, 8);
export function egg(g, m, x, y, z, w, h = w, d = w) {
  const o = mesh(g, ball, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function disk(g, r, d, m, x, y, z, count = 16) {
  const o = cyl(g, r, r, d, m, x, y - d / 2, z, count);
  o.rotation.x = PI / 2;
  return o;
}
export function wire(g, points, r, m, smooth = 18, n = 7) {
  let c;
  if (points.length === 2) c = new T.LineCurve3(...points.map((a) => new T.Vector3(...a)));
  else c = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)));
  return mesh(g, new T.TubeGeometry(c, points.length === 2 ? 1 : smooth, r, n), m);
}
export const ring = (g, r, d, m, x, y, z) => mesh(g, new T.TorusGeometry(r, d, 6, 24), m, x, y, z);
export function metal(color = 0xc48143) {
  return flat(color, { metalness: 0.46, roughness: 0.37 });
}
export const wood = (color = 0xb7875e) => mat('oak', color);
export const brass = () => metal(0xe4b460),
  copper = () => metal(0xc37449),
  rust = () => metal(0x784134);
export const coal = () => metal(0x35322b);
export function nail(g, x, y, z, r = 0.0055) {
  disk(g, r, 0.004, metal(0x5e5145), x, y, z);
  box(g, r * 1.7, 0.0014, 0.001, flat(0x30231f), x, y - 0.0005, z + 0.0021).rotation.z = sin(x * 24 + y * 34);
}
let shade, light;
export function soft(halo = false) {
  if (halo ? light : shade) return halo ? light : shade;
  const tex = canvasTex(128, 128, (ctx) => {
    const grd = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    const rgb = halo ? '255,225,155,' : '19,11,8,';
    for (const [k, w] of halo
      ? [
          [0, 1],
          [0.14, 0.5],
          [0.47, 0.132],
          [1, 0],
        ]
      : [
          [0, 1],
          [0.32, 0.83],
          [0.7, 0.3],
          [1, 0],
        ])
      grd.addColorStop(k, 'rgba(' + rgb + w + ')');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 128, 128);
  });
  if (halo) light = tex;
  else shade = tex;
  return tex;
}
const plane = new T.PlaneGeometry(1, 1);
export function shadow(g, x, y, z, w, d, a = 0.58, vertical = false) {
  const m = new T.MeshBasicMaterial({ map: soft(), opacity: a, transparent: true, depthWrite: false });
  const o = mesh(g, plane, m, x, y, z);
  o.scale.set(w, d, 1);
  if (!vertical) o.rotation.x = -PI / 2;
  o.castShadow = o.receiveShadow = false;
  return o;
}
export function glow(g, x, y, z, w, a = 0.435, color = 0xffd28a) {
  const o = new T.Sprite(
    new T.SpriteMaterial({
      map: soft(true),
      color,
      opacity: a,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  o.position.set(x, y, z);
  o.scale.setScalar(w);
  g.add(o);
  return o;
}
export function label(g, x, y, z, words, w, h, back = '#ead6a6', ink = '#472927', motif = 0) {
  const map = canvasTex(512, 196, (c, a, b) => {
    c.fillStyle = back;
    c.fillRect(0, 0, a, b);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeRect(11, 11, a - 22, b - 22);
    c.fillStyle = ink;
    if (motif) {
      c.lineWidth = 1.7;
      c.strokeRect(18, 18, a - 36, b - 36);
      for (const u of [44, 468]) {
        c.beginPath();
        c.arc(u, 98, 7, 0, tau);
        c.fill();
      }
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold ' + (words.length < 8 ? 101 : 75) + 'px Georgia, serif';
    c.fillText(words, a / 2, 102, a - (motif ? 130 : 72));
  });
  const o = mesh(g, new T.PlaneGeometry(w, h), flat(0xffffff, { map }), x, y, z);
  return o;
}
export function spool(g, x, y, z, h = 0.096, r = 0.045, tone = 0xb53a28) {
  const b = place(g, x, y, z),
    oak = wood(0xebbb7e),
    lace = mat('linen', tone);
  for (const m of [0, h - 0.009]) {
    cyl(b, r, r, 0.009, oak, 0, m, 0, 24);
    cyl(b, r * 0.98, r * 0.97, 0.002, brass(), 0, m + 0.003, 0, 24);
  }
  cyl(b, r * 0.86, r * 0.86, h - 0.016, lace, 0, 0.008, 0, 24);
  cyl(b, 0.009, 0.009, 0.002, coal(), 0, h - 0.0019, 0, 16);
  for (let i = 0; i < 13; i++) {
    const r0 = ring(b, r * (0.852 + cos(i * 8) * 0.021), 0.0026, lace, 0, 0.012 + ((h - 0.024) * i) / 12, 0);
    r0.rotation.x = PI / 2 + 0.073 * sin(i * 12.1);
  }
  return b;
}
export function book(g, x, y, z, w, d, h, color, turn = 0) {
  const b = place(g, x, y, z, turn),
    cover = mat('linen', color);
  box(b, w - 0.005, h - 0.005, d - 0.003, mat('sail', 0xfadfa7), 0.001, 0.0025, 0, 0.103);
  for (const a of [0, h - 0.003]) box(b, w, 0.003, d, cover, 0, a, 0, 0.127);
  box(b, w, h, d * 0.123, cover, 0, 0, d * 0.47, 0.149);
  for (const i of [-0.43, -0.36, 0.43, 0.36])
    box(b, 0.0026, h * 0.914, 0.003, brass(), i * w, h * 0.043, d * 0.533);
  box(b, w * 0.425, h * 0.486, 0.002, wood(0xd1a058), 0, h * 0.257, d * 0.535);
  return b;
}
export function thimble(g, x, y, z, color) {
  const b = place(g, x, y, z);
  const m = metal(color ?? 0xaea390);
  cyl(b, 0.013, 0.017, 0.043, m, 0, 0, 0, 16);
  for (const h of [0.002, 0.006, 0.041])
    ring(b, h < 0.03 ? 0.017 : 0.013, 0.0014, brass(), 0, h, 0).rotation.x = PI / 2;
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.62 + 0.12 * sin(4 * j);
      egg(b, rust(), (0.0158 - 0.00075 * j) * sin(a), 0.013 + j * 0.007, (0.0158 - 0.00075 * j) * cos(a), 0.0017);
    }
  return b;
}

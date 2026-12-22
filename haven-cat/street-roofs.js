import { T, mat, flat, mesh, rod, cyl, box } from './street-craft.js';
import { pitchRoof } from './shapes.js';
const { PI } = Math;
export function hip(b, x1, z1, x2, z2, y, dy, pitch, material = mat('shingle', 0x8f5942), tile = 1.88) {
  const g = b.fixed;
  const along = x2 - x1 >= z2 - z1;
  const r = along ? [x1 + pitch, y + dy, (z1 + z2) / 2] : [(x1 + x2) / 2, y + dy, z1 + pitch];
  const l = along ? [x2 - pitch, y + dy, (z1 + z2) / 2] : [(x1 + x2) / 2, y + dy, z2 - pitch];
  const corners = [
    [x1, y, z1],
    [x2, y, z1],
    [x2, y, z2],
    [x1, y, z2],
  ];
  const ridge = along ? [r, l, l, r] : [r, r, l, l];
  const p = [],
    uv = [];
  // Repeat each elevation's tiles down its own slope.
  for (let i = 0; i < 4; i++) {
    const v = corners[i],
      u = corners[(i + 1) % 4],
      a = ridge[i],
      c = ridge[(i + 1) % 4];
    const index = i % 2 === 0 ? 0 : 2,
      k = i % 2 === 0 ? 2 : 0;
    const point = (q) => {
      p.push(...q);
      uv.push((q[index] - v[index]) / tile, Math.hypot(q[k] - v[k], q[1] - y) / tile);
    };
    point(v);
    point(a);
    point(u);
    if (a !== c) {
      point(u);
      point(a);
      point(c);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  mesh(g, geo, material);
  const cap = flat(0x754937);
  for (let i = 0; i < 4; i++) rod(g, corners[i], ridge[i], 0.081, cap);
  rod(g, r, l, 0.09, cap);
  b.wall(x1, z1, x2, z2, y - 0.101, 0.101, mat('cedar', 0x5a4035));
  pitchRoof(b.hit(x1, z1, x2, z2, y + dy, y - 0.09), y, along, pitch);
}
export function rainpipe(b, x, z, h, base = 0.081) {
  const { fixed: g, iron } = b;
  cyl(g, 0.052, 0.052, h, iron, x, base, z);
  b.round(x, z, 0.052, base, h);
  for (let j = 0.087; j < h; j += 1.531)
    cyl(g, 0.066, 0.066, 0.079, flat(0x784d31, { metalness: 0.35, roughness: 0.49 }), x, base + j, z);
  rod(g, [x, 0.331, z], [x + 0.169, 0.134, z], 0.057, iron);
  cyl(g, 0.057, 0.057, 0.179, iron, x + 0.244, 0.042, z).rotation.z = PI / 2;
}
export function bracketLamp(b, x, y, z, lit = true) {
  const g = b.fixed;
  box(g, 0.045, 0.27, 0.059, b.iron, x, y, z);
  rod(g, [x, y + 0.164, z], [x, y + 0.343, z + 0.259], 0.026, b.iron);
  rod(g, [x, y + 0.343, z + 0.259], [x, y + 0.304, z + 0.387], 0.026, b.iron);
  const glass = flat(0xf2d994, { emissive: 0xffbf43, emissiveIntensity: lit ? 1.33 : 0.14 });
  cyl(g, 0.092, 0.071, 0.229, glass, x, y + 0.025, z + 0.376, 8);
  cyl(g, 0.052, 0.137, 0.093, b.iron, x, y + 0.234, z + 0.376, 8);
  cyl(g, 0.082, 0.072, 0.037, b.iron, x, y, z + 0.376, 8);
}

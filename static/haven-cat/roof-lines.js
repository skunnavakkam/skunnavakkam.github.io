// The roofers' rope cradles. One curve drives the side stays, boards,
// cloth triangles, camera and footholds, even on the returning slope.
import { THREE as T, box, cyl, flat, mat, solid } from './engine.js';
import { coverWithMesh } from './shapes.js';
import { arc, mesh, rod } from './details.js';
import { shop } from './roof-work.js';
import { lamp } from './weather-house.js';
const { cos, hypot, ceil, atan2 } = Math;

function pendant(g, x, y, z, flip, i, alongX) {
  const m = flat([0xb84631, 0x137578, 0xd58930, 0xe7d6ab][i % 4], { side: T.DoubleSide });
  const pts = [];
  const taper = (a, h, b) => pts.push(x + (alongX ? a : b), y + h, z + (alongX ? b : a));
  const tri = [];
  for (let j = 0; j <= 6; j++) {
    const a = (j / 6 - 0.5) * 0.168,
      top = 0.005 * cos(j * 1.714 + i);
    taper(a, 0, 0);
    taper(a + 0.083, -0.326 + Math.abs(a) * 0.907, (0.097 + top) * flip);
    if (j < 6) tri.push(j * 2, j * 2 + 1, j * 2 + 3, j * 2, j * 2 + 3, j * 2 + 2);
  }
  const cloth = new T.BufferGeometry();
  cloth.setIndex(tri);
  cloth.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  cloth.computeVertexNormals();
  mesh(g, cloth, m);
}
export function cradle(g, from, to, { sag = 1, width = 0.536, planks = true } = {}) {
  const { iron, brass, cord, plank } = shop(g);
  const [x, y, z] = from,
    [u, v, w] = to,
    len = hypot(x - u, z - w);
  const ux = (u - x) / len,
    uz = (w - z) / len;
  const n = ceil(len / 0.186);
  const pts = [],
    idx = [];
  const at = (t, offset = 0, height = 0) => [
    x + (u - x) * t - uz * offset,
    y + (v - y) * t - sag * 4 * t * (1 - t) + height,
    z + (w - z) * t + ux * offset,
  ];
  const radius = width / 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(...at(t, -radius), ...at(t, radius));
    if (!i) continue;
    const k = i * 2;
    idx.push(k - 2, k - 1, k, k - 1, k + 1, k);
    const [px, py, pz] = at((i - 0.5) / n, 0, -0.02);
    if (planks) {
      const dy = at(t)[1] - at(t - 1 / n)[1];
      const d = box(
        g,
        ux ? hypot(len / n, dy) - 0.018 : width,
        0.043,
        uz ? hypot(len / n, dy) - 0.018 : width,
        plank[i % 3],
        px,
        py - 0.022,
        pz,
        0.576,
      );
      d.rotation.z = ux * atan2(dy, len / n);
      d.rotation.x = -uz * atan2(dy, len / n);
    }
    for (const s of [-1, 1]) {
      const base = s * radius * 0.795;
      if (planks) {
        const [a, b, c] = at((i - 0.5) / n, base, 0.002);
        cyl(g, 0.012, 0.013, 0.006, i % 4 ? iron : brass, a, b, c, 6);
      }
      if (i % 5 === 0) {
        const [a, b, c] = at(t, s * radius, -0.034);
        rod(g, at(t, base, -0.048), at(t, s * (radius + 0.029), -0.06), 0.016, iron);
        if (i % 10 === (s === 1 ? 5 : 0)) pendant(g, a, b, c, s, i / 5, !!ux);
      }
    }
  }
  for (const s of [-1, 1]) {
    const offset = s * radius * 0.795;
    const cordPts = Array.from({ length: 13 }, (_, i) => at(i / 12, offset, planks ? -0.064 : -0.021));
    arc(g, cordPts, planks ? 0.024 : 0.028, cord, n);
    if (!planks)
      arc(
        g,
        Array.from({ length: 12 }, (_, i) => at(i / 11, 0, -0.019)),
        0.036,
        iron,
        n,
      );
    for (const t of [0, 1]) {
      for (let i = 0; i < 3; i++)
        rod(
          g,
          at(t ? 1 - 0.013 * i : 0.013 * i, offset, -0.047),
          at(t ? 0.996 - 0.013 * i : 0.013 * i + 0.004, offset, -0.047),
          0.036,
          brass,
        );
    }
  }
  const c = solid(
    Math.min(x, u) - Math.abs(uz * radius),
    Math.min(z, w) - Math.abs(ux * radius),
    Math.max(x, u) + Math.abs(uz * radius),
    Math.max(z, w) + Math.abs(ux * radius),
    Math.max(y, v) + 0.025,
    Math.min(y, v) - sag - 0.083,
  );
  c.beam = { x, z, ux, uz, width };
  coverWithMesh(c, pts, idx);
}
export function hallCrossing(g) {
  const { pad, rail, iron, zinc } = shop(g);
  pad(-10.603, 13.349, -9.182, 14.149, 8.562);
  cradle(g, [-9.186, 8.562, 13.736], [0.431, 7.289, 13.736], { sag: 1.242 });
  pad(0.425, 12.519, 1.806, 14.664, 7.289);
  for (const x of [0.524, 1.682]) {
    for (const z of [12.627, 14.585]) {
      const low = 6.2 + (2.63 * (16.45 - z)) / 9.7;
      rod(g, [x, Math.min(low, 6.997), z], [x, 7.247, z], 0.048, zinc, true);
    }
    rod(g, [x, 7.19, 12.576], [x, 7.19, 14.599], 0.046, iron, true);
  }
  rail([0.466, 7.289, 14.616], [1.759, 7.289, 14.616], { rise: 0.27, low: true, rope: true });
}
export function weatherDeck(g) {
  const { pad, post, rail, zinc, iron, brass } = shop(g);
  const y = 8.899;
  pad(5.022, 4.892, 10.18, 8.618, y);
  // A sheet-metal flashing at the southwest corner closes the wedge
  // between the two sloping approaches. A paw can come in on a diagonal.
  const heights = (z) => 8.838 - (2.63 * Math.abs(z - 6.75)) / 9.7;
  const points = [],
    indices = [],
    uv = [];
  const insert = (x, z, h = heights(z)) => {
    points.push(x, h, z);
    uv.push(1.2 * x, 1.2 * z);
    return points.length / 3 - 1;
  };
  const lip = insert(5.03, 8.611, y);
  const west = insert(4.104, 8.618);
  const south = insert(5.022, 9.671);
  indices.push(west, south, lip);
  const joins = [west, lip];
  for (const z of [7.69, 6.75, 5.796, 4.892]) {
    const a = insert(4.104, z),
      b = insert(5.03, z, y);
    indices.push(...joins, a, a, joins[1], b);
    joins[0] = a;
    joins[1] = b;
  }
  indices.push(lip, south, insert(6.269, 9.671), lip, points.length / 3 - 1, insert(6.269, 8.611, y));
  const surface = new T.BufferGeometry();
  surface.setIndex(indices);
  surface.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  surface.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  surface.computeVertexNormals();
  mesh(g, surface, mat('cedar', 0xb9cbaf, { side: T.DoubleSide }));
  coverWithMesh(solid(4.103, 4.89, 6.27, 9.672, y + 0.01, 7.977), points, indices);
  for (let i = 0; i < 6; i++) {
    const x = 4.104 + ((5.03 - 4.104) * i) / 6,
      z = 8.618 + (i * (9.671 - 8.618)) / 6;
    rod(g, [x, heights(z) + 0.006, z], [5.027, y, 8.61], 0.009, brass);
  }
  for (const x of [5.16, 7.598, 10.079]) {
    for (const z of [5.015, 8.517]) {
      const base = 8.801 - 0.271 * Math.abs(z - 6.75);
      post(x, z, base, y - base - 0.071, 0.038, zinc);
    }
    rod(g, [x, y - 0.147, 4.944], [x, y - 0.147, 8.558], 0.045, iron, true);
  }
  rail([5.092, y, 4.943], [6.31, y, 4.943], { rise: 0.37, rope: true });
  rail([10.101, y, 4.943], [10.101, y, 5.85], { rise: 0.37, rope: true });
  rail([10.127, y, 7.866], [10.127, y, 8.54], { rise: 0.37, rope: true });
  // A real iron axle, separate from the turning parts.
  cyl(g, 0.221, 0.252, 0.041, iron, 7.68, y, 6.762, 18);
  cyl(g, 0.097, 0.105, 0.324, zinc, 7.68, y + 0.018, 6.762, 16);
  cyl(g, 0.132, 0.128, 0.027, brass, 7.68, y + 0.306, 6.762, 18);
  solid(7.535, 6.617, 7.825, 6.907, y + 0.335, y);
  const chimney = mat('brick', 0xc9907a);
  for (const [i, h] of [0.373, 0.266].entries()) {
    const z = 3.772 + i * 0.429;
    cyl(g, 0.146, 0.177, h, chimney, 4, 10.241, z, 14);
    cyl(g, 0.192, 0.187, 0.046, flat(0xa75639), 4, 10.241 + h, z, 14);
    cyl(g, 0.145, 0.158, 0.008, flat(0x211d20), 4, 10.289 + h, z, 14);
    solid(3.853, z - 0.144, 4.147, z + 0.144, 10.299 + h, 10.23);
  }
  box(g, 1.11, 0.09, 1.11, flat(0xdbbd96), 4, 10.17, 4);
  solid(3.44, 3.44, 4.56, 4.56, 10.26, 10.156);
  const glow = flat(0xffedcc, { emissive: 0xffad5b, emissiveIntensity: 0.76 });
  const lights = [
    [5.312, 5.197],
    [9.977, 8.036],
  ];
  for (const [x, z] of lights) {
    cyl(g, 0.101, 0.129, 0.43, iron, x, y, z, 8);
    cyl(g, 0.149, 0.138, 0.039, brass, x, y + 0.429, z, 8);
    lamp(g, x, y + 0.463, z, glow);
    solid(x - 0.126, z - 0.126, x + 0.126, z + 0.126, y + 0.475, y);
  }
  return (group, W) => {
    const mounts = lights.map(([x, z]) => {
      const l = new T.PointLight(0xffc078, 0, 4.72, 1.655);
      l.position.set(x, y + 0.722, z);
      W.sources.push(l);
      return l;
    });
    return (dt, t, on) => {
      const night = W.night ?? 0;
      glow.emissiveIntensity = 0.478 + night * 1.32;
      mounts[0].intensity = mounts[1].intensity = on ? 0.178 + night * 5.74 : 0;
    };
  };
}

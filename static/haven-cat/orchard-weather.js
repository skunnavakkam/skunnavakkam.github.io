import {
  T,
  V,
  own,
  group,
  link,
  box,
  oval,
  mesh,
  join,
  mat,
  metal,
  grain,
  trim,
  bronze,
  postSign,
  lantern,
} from './orchard-craft.js';
import { clamp, roll } from './orchard-land.js';
import { uphill } from './orchard-pass.js';
import { names } from './orchard-year.js';
const { PI, sin, cos, floor, ceil, abs } = Math;
const tau = 2 * PI;
// A moving, camera-independent patch of wet air. Each line drifts across
// the slope, breaking into a ring when its own tip reaches the grass.
function shower(a) {
  const g = group(a.group);
  const rnd = roll(1241);
  const count = 487,
    drops = [],
    xyz = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    drops.push({ x: rnd(), z: rnd(), y: rnd(), v: 0.911 + 0.177 * rnd(), d: 0.069 + 0.125 * rnd() });
  }
  const geo = new T.BufferGeometry();
  const pos = new T.BufferAttribute(xyz, 3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', pos);
  const line = own(
    new T.LineBasicMaterial({ color: 0xc5dff6, transparent: true, opacity: 0.342, depthWrite: false }),
  );
  const rain = new T.LineSegments(geo, line);
  rain.frustumCulled = false;
  g.add(rain);
  const ripple = own(
    new T.MeshBasicMaterial({
      color: 0xd4eafb,
      transparent: true,
      opacity: 0.358,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  const f = new T.RingGeometry(0.5, 0.61, 9);
  f.rotateX(-PI / 2);
  const rings = new T.InstancedMesh(f, ripple, 42);
  rings.frustumCulled = false;
  g.add(rings);
  const matrix = new T.Object3D();
  const mod = (x) => x - floor(x);
  const show = (dt, t, p) => {
    if (!(g.visible = !!a.season.rain)) return;
    const x = p.x - a.left,
      z = p.z - a.top;
    const drift = t * 0.951 + sin(t * 0.532) * 0.181;
    let n = 0;
    for (let i = 0; i < count; i++) {
      const q = drops[i],
        u = x + (mod(q.x + (drift - x) / 14) - 0.5) * 14,
        v = z + (mod(q.z + (drift * 0.351 - z) / 14) - 0.5) * 14;
      const base = a.land.ground(u, v);
      const h = mod(q.y - t * q.v);
      const y = base + h * 5.673;
      const j = i * 6;
      xyz[j] = u;
      xyz[j + 1] = y;
      xyz[j + 2] = v;
      xyz[j + 3] = u - 0.184 * q.d;
      xyz[j + 4] = y + q.d;
      xyz[j + 5] = v - 0.054 * q.d;
      if (h > 0.907 && n < 42) {
        matrix.position.set(u, base + 0.014, v);
        matrix.scale.setScalar(0.985 * (1 - h));
        matrix.updateMatrix();
        rings.setMatrixAt(n++, matrix.matrix);
      }
    }
    pos.needsUpdate = true;
    rings.count = n;
    rings.instanceMatrix.needsUpdate = true;
  };
  g.visible = false;
  a.ticks.push(show);
}

export function atmosphere(a) {
  shower(a);
  // Petals peel from an actual canopy. In a dry autumn these are curling
  // leaves instead. Empty branches are quiet and the same wood persists.
  const n = 127,
    rng = roll(5811 + a.id),
    shape = new T.CircleGeometry(0.018, 5);
  const material = own(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.791, side: T.DoubleSide }));
  const leaves = new T.InstancedMesh(shape, material, n);
  leaves.frustumCulled = false;
  const items = Array.from({ length: n }, () => ({
    tree: rng(),
    offset: rng(),
    speed: 0.129 + 0.131 * rng(),
    scale: 0.471 + 0.869 * rng(),
    u: rng() * tau,
  }));
  const matrix = new T.Object3D();
  a.group.add(leaves);
  a.ticks.push((dt, t, p) => {
    if (!(leaves.visible = !a.season.bare && !a.season.rain)) return;
    const bloom = a.season.bloom;
    material.color.set(bloom ? 0xffe4d4 : a.season.dry || a.season.turf === 0 ? 0xeaa045 : 0xb7c049);
    const spots = a.grove.spots;
    let i = 0;
    for (const q of items) {
      const [x, z, b] = spots[floor(q.tree * spots.length)];
      if (b < 0.61 || abs(p.x - a.left - x) > 15 || abs(p.z - a.top - z) > 15) continue;
      const v = (q.offset + t * q.speed) % 1;
      const angle = q.u + v * 4.41;
      const u = x + b * (sin(angle) * 0.538 + 0.573 * v),
        w = z + b * (cos(angle) * 0.489 + 0.17 * v);
      const r = q.scale * (bloom ? 0.934 : 1.551) * clamp((1 - v) * 18) * clamp(v * 16);
      const y = a.land.ground(u, w) + 0.041 + (1 - v) * b * 1.473;
      matrix.position.set(u, y, w);
      matrix.scale.set(r, r * (bloom ? 1.032 : 0.641), r);
      matrix.rotation.set(angle + v * 7.35, angle - v * 11.17, q.u + v * 6.42);
      matrix.updateMatrix();
      leaves.setMatrixAt(i++, matrix.matrix);
    }
    leaves.count = i;
    leaves.instanceMatrix.needsUpdate = true;
  });
}

export function lineOfRoad(index) {
  const approach = [
    [
      [25.273, 35.399],
      [17.339, 34.211],
    ],
    [[28, 33.07]],
    [
      [30.643, 35.311],
      [38.921, 33.962],
    ],
  ][index];
  const upper = [
    [
      [13.674, 12.188],
      [21.033, 10.352],
    ],
    [[28, 13.547]],
    [
      [39.199, 12.376],
      [34.937, 11.728],
    ],
  ][index];
  return [...approach, ...uphill[index], ...upper, [28.448, 10.121]];
}
export function newRoad(g, a, p) {
  const id = p.path - 1;
  if (id < 0 || id > 2) return;
  const track = lineOfRoad(id);
  const curve = new T.CatmullRomCurve3(track.map(([x, z]) => V(x, 0, z)));
  const len = curve.getLength();
  const span = ceil(len / 0.221);
  const xyz = [],
    index = [],
    uv = [];
  const margin = p.ramp === 2 ? 0.597 : 0.49;
  const deck = (x, z) => id === 0 && abs(x - 11) < 0.894 && abs(z - 22) < 2.401;
  const ground = (x, z) => (deck(x, z) ? 6.857 : a.land.ground(x, z));
  const edge = mat('stone', 0xe6ca9e, { rough: 0.823 });
  const up = V(0, 1, 0),
    tuck = V();
  const bands = 6;
  for (let i = 0; i <= span; i++) {
    const t = i / span;
    const center = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const normal = tuck.crossVectors(tangent, up).normalize();
    for (let j = 0; j <= bands; j++) {
      const x = center.x + normal.x * margin * ((2 * j) / bands - 1),
        z = center.z + normal.z * margin * ((2 * j) / bands - 1);
      const h = ground(x, z);
      xyz.push(x, h + (deck(x, z) ? -0.112 : 0.023), z);
      uv.push(j * 0.145, t * len * 0.993);
      const k = xyz.length / 3 - 1;
      if (j > 0 && i > 0) index.push(k - bands - 2, k - 1, k, k - bands - 2, k, k - bands - 1);
      if ((j === 0 || j === bands) && !deck(x, z) && i % 5 === 0) {
        const q = group(g, x, h, z, -Math.atan2(tangent.z, tangent.x));
        box(q, 0.306, 0.137, 0.149, edge, 0, 0.006, 0, 0.547);
        oval(q, 0, 0.073, 0, 0.046, 0.009, 0.031, metal(0x577879), 8);
        if ((i + 2 * j) % 40 === 0 && i > 0 && i < span - 2 && abs(z - 24) > 2.1) {
          box(q, 0.081, 0.617, 0.072, grain(), 0, 0.169, 0);
          lantern(q, 0, 0.466, 0, 0.811);
        }
        if (p.roots === 2) {
          for (let k = 0; k < 3; k++) {
            const h = 0.111 + 0.046 * sin(i * k + 1.234);
            link(
              q,
              [0.073 * k - 0.099, 0.069, 0.011],
              [0.073 * k - 0.115, h + 0.06, 0.067],
              0.011,
              grain(0x82903b),
            );
            oval(q, 0.073 * k - 0.115, h + 0.062, 0.067, 0.019, 0.023, 0.02, trim(), 6);
          }
        }
      }
    }
  }
  const road = new T.BufferGeometry();
  road.setIndex(index);
  road.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  road.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  road.computeVertexNormals();
  const m = mat('sandstone', 0xf2ddad, { side: T.DoubleSide, rough: 0.97 });
  mesh(g, road, m).castShadow = false;
  const [x, z] = track[1],
    y = ground(x, z);
  const sign = group(g, x + 1.069, y + 0.025, z, 0.163);
  box(sign, 0.118, 1.117, 0.113, trim(), 0, 0.347, 0);
  postSign(sign, 0, 0.881, 0.034, 0, names[id], 'Open to all', 'pine');
  for (let i = 0; i < 2; i++) box(sign, 0.167, 0.048, 0.173, bronze(), 0, 0.053 + i * 0.312, 0);
  join(g);
}

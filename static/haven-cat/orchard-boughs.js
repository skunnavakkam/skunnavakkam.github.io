import { T, V, mat, flat, canvasTex, group, mesh, join, instanced, release } from './orchard-craft.js';
import { roll, clamp } from './orchard-land.js';
import { breezy } from './orchard-hills.js';
const { PI, sin, cos } = Math,
  tau = PI * 2;
const field = [0x729044, 0x8a9936, 0x749445, 0x4b853f, 0x6a903c];
const october = [0xce8b2a, 0xbe6828, 0xe1a436, 0xa44023, 0xe1bd57];
const pollen = [0xffebd5, 0xffefd2, 0xffc4bd, 0xffcdbb, 0xffece8];
const fruitSkin = [0xae3124, 0xefac31, 0x91bb49, 0x683459];

// A single twig. Several differently tilted sprays grow from every bend,
// sharing one wind shader. The buds have round petals and tiny anthers.
function spray(flower) {
  return canvasTex(512, 512, (p) => {
    const rand = roll(8109);
    function leaf(x, y, angle, r) {
      p.save();
      p.translate(x, y);
      p.rotate(angle);
      p.scale(r, r);
      p.fillStyle = ['#dfdfd1', '#eeeedd', '#ffffe9', '#b6b8a8', '#d8dac8'][Math.floor(rand() * 5)];
      p.strokeStyle = '#959279';
      p.lineWidth = 1.5;
      p.beginPath();
      p.moveTo(0, 0);
      p.bezierCurveTo(-29, -16, -17, -46, 0, -63);
      p.bezierCurveTo(16, -44, 23, -18, 0, 0);
      p.fill();
      p.stroke();
      p.beginPath();
      p.moveTo(0, -55);
      p.quadraticCurveTo(1, -27, -1, 6);
      p.stroke();
      p.fillStyle = 'rgba(46,48,21,.18)';
      p.beginPath();
      p.moveTo(0, 0);
      p.bezierCurveTo(16, -19, 16, -40, 0, -59);
      p.fill();
      p.restore();
    }
    function bud(x, y, r) {
      p.save();
      p.translate(x, y);
      p.rotate(rand() * 3);
      p.scale(r, r * (0.48 + 0.67 * rand()));
      p.lineWidth = 1.7;
      p.strokeStyle = '#c89881';
      for (let j = 0; j < 5; j++) {
        p.rotate(tau / 5);
        p.fillStyle = j === 1 || j === 3 ? '#fce2dd' : '#fff8ea';
        p.beginPath();
        p.ellipse(0, 11, 10, 13, 0, 0, tau);
        p.fill();
        p.stroke();
      }
      p.fillStyle = '#b16924';
      p.beginPath();
      p.arc(0, 0, 5, 0, tau);
      p.fill();
      for (let i = 0; i < 9; i++) {
        p.rotate(tau / 9);
        p.fillStyle = '#ffcb64';
        p.beginPath();
        p.arc(0, 6, 1.6, 0, tau);
        p.fill();
      }
      p.restore();
    }
    const buds = [];
    for (let branch = 0; branch < 6; branch++) {
      const x1 = 256,
        y1 = 504,
        x2 = branch === 5 ? 238 : 74 + 90 * branch,
        y2 = branch === 5 ? 56 : 137 + 65 * rand() + 37 * cos(branch * 1.7);
      const bend = rand() * 66 - 33;
      p.strokeStyle = '#645636';
      p.lineWidth = 3 + rand() * 2;
      p.beginPath();
      p.moveTo(x1, y1);
      p.quadraticCurveTo((x1 + x2) / 2 + bend, (y1 + y2) / 2, x2, y2);
      p.stroke();
      for (let k = 0; k < 12; k++) {
        const f = 0.22 + (0.778 * k) / 11;
        const x = x1 + (x2 - x1) * f + bend * 2 * f * (1 - f);
        const y = y1 + (y2 - y1) * f;
        const heading = Math.atan2(x2 - x1, y1 - y2) + (0.535 + rand() * 0.83) * (k % 2 ? 1 : -1);
        const r = 0.72 + rand() * 0.64;
        if (flower && rand() > 0.22) buds.push([x, y, r * 0.713]);
        else leaf(x, y, heading, r * (flower ? 0.71 : 1));
      }
      if (flower) buds.push([x2, y2, 1.14]);
      else leaf(x2, y2, 0, 0.84);
    }
    for (const b of buds) bud(...b);
  });
}
const axis = V(0, 1, 0),
  east = V(1, 0, 0);
// Unequal rings give the bark a real silhouette. Narrow primary roots start
// under the turf and climb into the crotch rather than ending in a cylinder.
export function bough(g, route, material, segments = 8, seed = 0) {
  const xyz = [],
    indices = [],
    uv = [],
    shade = [];
  let t = 0;
  const n = segments + 1;
  for (let i = 0; i < route.length; i++) {
    const r = route[i][3],
      p = V(...route[i]),
      prev = V(...route[Math.max(i - 1, 0)]),
      next = V(...route[Math.min(i + 1, route.length - 1)]);
    const d = next.sub(prev).normalize();
    const u = V(0, 0, 0)
      .crossVectors(d, Math.abs(d.y) < 0.918 ? axis : east)
      .normalize();
    const v = V(0, 0, 0).crossVectors(u, d);
    if (i) t += p.distanceTo(prev);
    for (let j = 0; j <= segments; j++) {
      const a = (tau * j) / segments;
      const radius = r * (1 + 0.108 * sin(seed + 3 * a) + 0.083 * sin(i * 0.78 + 5 * a));
      const q = p
        .clone()
        .addScaledVector(u, cos(a) * radius)
        .addScaledVector(v, sin(a) * radius);
      xyz.push(q.x, q.y, q.z);
      const k = i * n + j;
      const h = 0.9 + 0.1 * cos(a + seed);
      shade.push(h, h, h);
      uv.push((j / segments) * 0.668, t * 0.463);
      if (i && j) indices.push(k - n - 1, k - 1, k, k - n - 1, k, k - n);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(g, geo, material);
}
function sapwood(g, rng, size, m, foliage, dead = false) {
  const at = (x, y, z, r) => [x * size, y * size, z * size, r * size];
  const fork = 1.09 + rng() * 0.32;
  const bend = rng() * 0.23 - 0.12;
  bough(
    g,
    [
      at(0, -0.31, 0, 0.295),
      at(0, 0.07, 0, 0.249),
      at(bend, 0.421, 0.076, 0.194),
      at(-0.034 + bend, 1.019, 0.01, 0.163),
      at(-0.154, fork, 0.128, 0.115),
      at(-0.224, fork + 0.366, 0.182, 0.014),
    ],
    m,
    11,
    rng() * 6,
  );
  for (let i = 0; i < 5; i++) {
    const a = i * 2.3999,
      dx = sin(a),
      dz = cos(a);
    bough(
      g,
      [
        at(dx * 0.071, 0.46, dz * 0.123, 0.118),
        at(dx * 0.316, 0.058, dz * 0.267, 0.112),
        at(dx * 0.663, -0.113, dz * 0.581, 0.048),
        at(dx * 0.81, -0.24, dz * 0.824, 0.001),
      ],
      m,
      6,
      i,
    );
  }
  const start = rng() * tau;
  const arms = dead ? 4 : 6;
  for (let i = 0; i < arms; i++) {
    const a = (i * tau) / arms + start + rng() * 0.39;
    const o = fork - 0.38 + rng() * 0.26;
    const d = sin(a),
      v = cos(a),
      h = 0.42 + rng() * 0.6 + (i === 2 ? 0.49 : 0);
    const sx = bend * (0.69 - rng()),
      sz = 0.037;
    const x = 0.67 + rng() * 0.414;
    const split = at(d * x, o + h, v * x, 0.049);
    bough(
      g,
      [
        at(sx, o - 0.04, sz, 0.142),
        at(d * 0.367 + sx, o + 0.27, v * 0.343 + sz, 0.097),
        at(d * 0.67, o + h * 0.61, v * 0.54, 0.076),
        split,
        at(d * x * 0.92, o + h + 0.35, v * x * 0.98, 0.011),
      ],
      m,
      8,
      i,
    );
    if (dead) continue;
    for (let j = 0; j < 3; j++) {
      const theta = a + (j - 1) * (0.65 + rng() * 0.53);
      const extension = 0.464 + rng() * 0.416;
      const tangent = 0.11 + rng() * 0.353;
      const y = o + h + tangent;
      const x0 = d * x + extension * sin(theta),
        z0 = v * x + extension * cos(theta);
      const tip = at(x0, y + 0.21, z0, 0.001);
      const limb = at(x0 - extension * 0.33 * sin(theta), y, z0 - extension * 0.33 * cos(theta), 0.026);
      bough(g, [split, limb, tip], m, 6, j);
      foliage(x0 * size, (y + 0.12) * size, z0 * size, theta, size, limb);
    }
    foliage(split[0], split[1], split[2], a, size, split);
  }
  if (!dead) foliage(-0.18 * size, 2.53 * size, 0.2 * size, start, size, [0, 2 * size, 0]);
}
const bark = () => mat('bark', 0xf3d5a7);
const nameOf = (r) => r?.key || '';
// Static woodland and tracked planted trees share the same palette. Only
// changes to a living tree rebuild that tree. Growth is never a wall clock.
export function woodland(a) {
  const roots = group(a.group);
  const trunk = group(roots);
  const sprays = [],
    fruits = [],
    fruitBase = [],
    spots = [];
  const { ground } = a.land;
  const tracked = new Map();
  let crowns, leaf, buds, cast, mode, harvest;
  function add(parent, x, z, size, kind, seed, key = '', dead = false) {
    const rng = roll(seed);
    const b = group(parent, x, ground(x, z), z);
    const plants = [],
      apples = [];
    const tex = kind === 2 ? mat('bark', 0xc2bca1) : bark();
    sapwood(
      b,
      rng,
      size,
      tex,
      (u, y, v, yaw, s, split) => {
        const keyTint = kind === 2 ? 1 : kind === 1 ? 2 : 0;
        for (let t = 0; t < 6; t++) {
          const tip = yaw + 2.39996 * t;
          const extent = (0.75 + rng() * 0.414) * s;
          plants.push({
            x: x + u + sin(tip) * s * 0.2,
            y: ground(x, z) + y + (0.29 - rng() * 0.28) * s,
            z: z + v + cos(tip) * s * 0.2,
            yaw: tip,
            tilt: (rng() - 0.5) * 1.7,
            b: 1.15 + rng() * 1.94,
            extent,
            shade: Math.floor(rng() * 5),
            kind: keyTint,
          });
        }
        if (rng() > 0.516 && key) {
          apples.push([
            x + split[0],
            ground(x, z) + split[1] - 0.084 * size,
            z + split[2],
            size * (0.039 + 0.021 * rng()),
            kind,
          ]);
        }
      },
      dead,
    );
    if (!key) sprays.push(...plants);
    return { b, plants, apples, x, z, key, size, kind, seed };
  }
  function tree(x, z, size, kind = 0, key = '', dead = false) {
    const n = 74 + Math.round(171 * x + 47 * z + 1705 * a.id);
    const item = add(trunk, x, z, size, kind, n, key, dead);
    if (key) {
      livePiece(item.b);
      join(item.b);
      tracked.set(key, item);
    }
    const solid = a.trunk(x, z, Math.max(0.145, 0.221 * size), size * 1.417);
    item.solid = solid;
    spots.push([x, z, 1.45 * size, key]);
    return item;
  }
  function livePiece(g) {
    g.userData.live = true;
  }
  function batch() {
    if (crowns) {
      crowns.removeFromParent();
      crowns.geometry.dispose();
      crowns.dispose();
    }
    if (cast) {
      cast.removeFromParent();
      cast.geometry.dispose();
      cast.dispose();
    }
    if (!leaf) leaf = breezy(a, spray(false), 0.038);
    if (!buds) buds = breezy(a, spray(true), 0.046, 0.32);
    const geo = new T.PlaneGeometry(1, 1, 1, 1);
    geo.translate(0, 0.18, 0);
    // A slight upward bias keeps the backs of foliage translucent in shade.
    const normals = geo.attributes.normal;
    for (let i = 0; i < normals.count; i++) normals.setXYZ(i, 0, 0.43, 0.9);
    const all = sprays.slice();
    fruits.length = fruitBase.length = 0;
    for (const item of tracked.values()) {
      all.push(...item.plants);
      const got = harvest?.[nameOf(item)] ?? 0;
      if (!got) continue;
      const n = Math.min(item.apples.length, got * 3);
      for (let i = 0; i < n; i++) {
        fruits.push(item.apples[i]);
        fruitBase.push(nameOf(item));
      }
    }
    const autumn = mode.turf === 0 || mode.turf === 4;
    const blossom = mode.bloom;
    crowns = instanced(roots, geo, blossom ? buds : leaf, all.length, (i, o, c) => {
      const t = all[i];
      o.position.set(t.x, t.y, t.z);
      o.rotation.set(t.tilt, t.yaw, t.b, 'YXZ');
      o.scale.set(t.extent * 1.11, t.extent, t.extent);
      const color = blossom ? pollen[(t.kind * 2 + t.shade) % 5] : autumn ? october[t.shade] : field[t.shade];
      c.set(color);
      if (mode.turf === 4) c.lerp(green, 0.32);
      c.multiplyScalar(blossom ? 1.48 : 1.08);
    });
    crowns.visible = !mode.bare;
    if (fruits.length) {
      cast = instanced(
        roots,
        new T.SphereGeometry(1, 8, 6),
        flat(0xffffff, { roughness: 0.47 }),
        fruits.length,
        (i, o, c) => {
          const [x, y, z, r, k] = fruits[i];
          o.position.set(x, y, z);
          o.scale.set(r, r * 1.08, r);
          c.set(fruitSkin[k % 4]);
        },
      );
    } else cast = null;
  }
  return {
    tree,
    spots,
    tracked,
    finish() {
      join(trunk);
    },
    season(stage, load = {}, sizes = {}) {
      mode = stage;
      harvest = load;

      for (const [key, spec] of Object.entries(sizes)) {
        const old = tracked.get(key);
        if (old && spec.size === old.size && spec.kind === old.kind) continue;
        if (old) {
          release(old.b);
          tracked.delete(key);
          const i = a.solids.indexOf(old.solid);
          if (i !== -1) a.solids.splice(i, 1);
          const j = spots.findIndex((p) => p[3] === key);
          if (j !== -1) spots.splice(j, 1);
        }
        if (spec.size > 0) tree(spec.x, spec.z, spec.size, spec.kind, key, !!spec.dead);
      }
      batch();
    },
    lose() {
      // Both seasons may have been shown while just one canopy is attached.
      for (const m of [leaf, buds])
        if (m && m !== crowns?.material) {
          m.map.dispose();
          m.dispose();
        }
    },
  };
}
const green = new T.Color(0x7a962e);

// Thin cypresses on the skyline, clipped by the same rolling soil.
export function cypress(a, list) {
  const g = group(a.group);
  const rnd = roll(71 + a.id);
  const all = [];
  const m = mat('bark', 0xe6c796);
  for (const [x, z, h] of list) {
    const y = a.land.ground(x, z);
    bough(
      g,
      [
        [x, y - 0.331, z, 0.16],
        [x, y + h * 0.746, z, 0.08],
        [x + 0.32, y + h, z, 0.022],
      ],
      m,
      8,
    );
    const s = 0.79 + rnd() * 0.463;
    for (let k = 0; k < 26; k++) {
      const angle = k * 2.39996;
      const f = k / 26;
      const w = h * 0.099 * clamp(1 - 0.868 * f, 0.1, 1) * s;
      all.push([
        x + sin(angle) * w + 0.34 * f * f,
        y + h * (0.24 + 0.748 * f),
        z + cos(angle) * w,
        w,
        h * (0.19 - 0.137 * f),
      ]);
    }
    if (x > 1 && x < 55 && z > 1 && z < 47) a.trunk(x, z, 0.21, h * 0.79);
  }
  join(g);
  instanced(g, new T.IcosahedronGeometry(1, 1), mat('turf', 0xffffff), all.length, (i, o, c) => {
    const [x, y, z, w, h] = all[i];
    o.position.set(x, y, z);
    o.scale.set(w, h, w);
    o.rotation.y = tau * rnd();
    o.rotation.z = 0.166 * rnd() - 0.091;
    c.set([0x497051, 0x52815c, 0x4a7652, 0x6b8045][i % 4]).multiplyScalar(1.481 + rnd() * 0.64);
  });
}

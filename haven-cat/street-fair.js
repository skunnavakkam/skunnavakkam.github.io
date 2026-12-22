// The fair is a few hours away. Crates of pears are going cheap.
import {
  at,
  box,
  cyl,
  T,
  mat,
  flat,
  mesh,
  rod,
  turned,
  badge,
  seed,
  placard,
  sans,
  serif,
} from './street-craft.js';
import { root } from './street-canopy.js';
import { arc, cushion } from './details.js';
import { awning, railing, stringFlags } from './street-glass.js';
import { chime, clack } from './sound.js';
const { PI, cos, sin, hypot } = Math,
  Q = PI * 0.5;
const Y = 0.081,
  plot = Y + 0.027;
const planks = () => mat('cedar', 0x9d6539);
const enamel = () => flat(0xf8efd7);
const iron = () => flat(0x355148, { metalness: 0.467, roughness: 0.462 });
const straw = () => mat('cane', 0xffdaa2);
function green(b) {
  const rng = seed(7616);
  const g = b.fixed;
  const loam = mat('mulch', 0x63352d);
  const stone = mat('concrete', 0xb3afa4);
  const grass = mat('grass', 0xa9b858);
  const shade = mat('grass', 0x8eae60);
  const moss = mat('stucco', 0x57602e);
  const place = (x, z, h) => {
    const t = b.put(rng() < 0.5 ? 'blossom' : 'leaves', x, -0.029, z, h, PI * 2 * rng(), {
      tint: rng() < 0.5 ? 0xabcd8e : 0xe5efb9,
    });
    b.round(x, z, root(t, 0.0197 * h), plot, 0.45 * h);
    b.spot(x, plot, z, 3.15, 2.512);
  };
  const bed = (x, z, u, v, soil = false) => {
    b.wall(x, z, u, v, Y + 0.001, 0.026, soil ? shade : grass, 2.921);
    const w = u - x,
      d = v - z;
    for (const s of [-1, 1]) {
      box(g, 0.092, 0.055, d + 0.087, stone, (x + u + s * w) / 2, Y, (z + v) / 2);
      box(g, w, 0.058, 0.093, stone, (x + u) / 2, Y, (z + v + s * d) / 2);
    }
    for (let i = 0; i < 24; i++) {
      const j = i % 4,
        dz = v - z - 0.435,
        dx = u - x - 0.415;
      const p = x + 0.217 + (j === 0 ? 0 : j === 1 ? dx : dx * rng());
      const q = z + 0.221 + (j === 2 ? 0 : j === 3 ? dz : dz * rng());
      const tuft = mesh(g, new T.SphereGeometry(0.117, 7, 5), rng() < 0.4 ? moss : shade, p, plot, q);
      tuft.scale.set(0.618 + 0.736 * rng(), 0.298, 0.925 + rng());
    }
  };
  function border(x, z, u, v, n, height, wrapped = true) {
    const w = hypot(u - x, v - z),
      angle = Math.atan2(z - v, u - x);
    const f = at((u + x) / 2, 0.071, (v + z) / 2, angle, g);
    box(f, w, 0.096, 0.738, loam, 0, 0, 0);
    if (wrapped) for (const s of [-1, 1]) box(f, w, 0.143, 0.068, planks(), 0, 0, 0.367 * s);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const p = x + t * (u - x) + (0.5 - rng()) * 0.175,
        q = z + t * (v - z) + (0.5 - rng()) * 0.187;
      b.put(
        ['fern', 'marigold', 'fern', 'caladium', 'roses'][(i + ((i / 6) | 0)) % 5],
        p,
        0.15,
        q,
        height * (0.764 + rng() * 0.655),
        rng() * PI * 2,
      );
      if (i % 2) b.put('marigold', p - 0.097, 0.15, q + 0.215, 0.246 + rng() * 0.127, rng() * 7);
      if (i % 4 === 3) b.round(p, q, 0.091, Y, 0.234);
    }
  }
  // Two beds alongside number eighteen, with a gate the newspaper can get through.
  bed(1.922, 33.564, 6.325, 36.657, true);
  bed(9.05, 33.564, 12.171, 36.652);
  bed(1.281, 37.523, 2.344, 45.974, true);
  place(4.363, 35.417, 6.218);
  place(10.611, 35.132, 5.774);
  border(2.201, 33.966, 5.893, 33.966, 11, 0.354);
  border(9.329, 33.973, 11.839, 33.973, 9, 0.367);
  border(1.861, 38.101, 1.861, 45.764, 21, 0.576);
  for (const [x, u] of [
    [1.869, 6.322],
    [9.089, 12.137],
  ]) {
    const n = Math.floor((u - x) / 0.174);
    for (let j = 0; j <= n; j++) {
      const p = x + ((u - x) * j) / n;
      box(g, 0.098, 0.527, 0.061, enamel(), p, Y, 33.492);
      const cap = mesh(g, new T.ConeGeometry(0.069, 0.076, 4), enamel(), p, Y + 0.557, 33.492);
      cap.rotation.y = PI * 0.25;
    }
    for (const y of [0.156, 0.475]) box(g, u - x, 0.072, 0.068, enamel(), (x + u) / 2, y, 33.563);
    b.hit(x, 33.458, u, 33.586, 0.672, Y);
  }
  // A wide yard behind the Little Kettle.
  bed(-25.263, -1.244, -13.686, 9.643, true);
  for (let i = 0; i < 10; i++) {
    const x = -14.274 - 1.029 * i,
      z = 5.321 - 1.218 * sin(i * 0.381);
    const pad = mesh(g, new T.CylinderGeometry(0.572, 0.597, 0.043, 9), mat('slate', 0xd5caba), x, 0.125, z);
    pad.rotation.y = rng() * 3;
    pad.scale.z = 0.812;
  }
  border(-24.725, -0.567, -13.98, -0.567, 21, 0.473);
  border(-24.827, 0.61, -24.827, 8.782, 17, 0.697);
  border(-21.897, 9.117, -16.241, 9.117, 15, 0.386);
  for (const [x, z, h] of [
    [-22.261, 1.032, 7.461],
    [-14.629, 1.671, 6.101],
    [-24.027, 7.983, 8.681],
    [-14.968, 8.015, 6.412],
  ])
    place(x, z, h);
  b.place('gardenbox', -22.823, plot, 2.936, 1.114, PI * 0.5, { fit: 'w' });
  b.place('gardenbox', -21.867, plot, 2.936, 1.114, PI * 0.5, { fit: 'w' });
  for (let i = 0; i < 4; i++)
    b.put(
      i % 2 ? 'marigold' : 'fern',
      -22.829 + (i % 2) * 0.969,
      0.271,
      2.689 + Math.floor(i * 0.5) * 0.543,
      0.441,
      i,
    );
  b.seat('bench', -23.35, plot, 5.772, 0.876, PI / 2);
  b.hit(-23.662, 5.096, -23.021, 6.458, 0.544, plot);
  b.hit(-23.709, 5.101, -23.574, 6.48, 0.961, 0.527);
  b.daily(-23.418, 0.548, 5.417, 2, 0.235, 0);
  // Box hedges and the residents' yards at the foot of the apartment block.
  bed(1.74, -1.201, 22.731, 1.164);
  for (const u of [3.414, 9.051, 20.069]) place(u, -0.159, 8.589);
  border(4.584, 0.344, 17.834, 0.344, 32, 0.371, false);
  b.pot(24.098, Y, 2.898, 0.946, 'caladium');
  b.pot(23.562, Y, 3.662, 0.614, 'aloe');
  b.pot(24.39, Y, 3.809, 0.693, 'fern');
}
function groceries(b, ctx) {
  const { fixed: g, iron: metal } = b;
  const colors = [0x567451, 0xe8a524, 0xd55630, 0xb0b533, 0xb63832].map((c) => flat(c, { roughness: 0.617 }));
  const lintel = planks(),
    rind = flat(0x714529),
    leaf = flat(0x668340);
  const berry = new T.SphereGeometry(0.067, 9, 7),
    stem = new T.CylinderGeometry(0.004, 0.005, 0.042, 5);
  const pear = new T.LatheGeometry(
    [
      [0, -0.085],
      [0.033, -0.084],
      [0.058, -0.069],
      [0.067, -0.038],
      [0.058, 0],
      [0.039, 0.024],
      [0.029, 0.063],
      [0.013, 0.072],
      [0, 0.071],
    ].map(([x, y]) => new T.Vector2(x, y)),
    12,
  );
  const plant = (g, x, y, z, n) => {
    const round = n === 1 || n === 2 || n === 4;
    const a = at(x, y, z, 1.717 * x + 0.733 * z, g);
    const obj = mesh(a, round ? berry : pear, colors[n]);
    if (n === 4) obj.scale.y = 0.878;
    if (n !== 1) {
      mesh(a, stem, rind, 0.003, 0.078, 0).rotation.z = -0.47;
      const blade = mesh(a, berry, leaf, 0.031, 0.084, 0);
      blade.scale.set(0.485, 0.096, 0.218);
      blade.rotation.z = 0.194;
    }
    a.rotation.x = (n % 3) * 0.16;
    return a;
  };
  const x = 4.46,
    z = 28.989;
  const fruit = at(x, 0, z, PI, g);
  const paint = mat('sail', 0xfbe8be),
    bay = mat('sail', 0x478771);
  const label = placard(768, 158, (g, w, h) => {
    g.fillStyle = '#73462f';
    g.fillRect(0, 0, w, h);
    serif(g, 'Bartlett pears', w * 0.5, h * 0.384, 79, w - 108, '#ffd988', 'italic bold');
    sans(g, 'G R O W N    B Y    T H E    R I V E R', w * 0.5, h * 0.834, 24, w * 0.79, '#ffefcf');
    for (const x of [31, w - 31])
      for (const y of [16, h - 16]) {
        g.fillStyle = '#e4b260';
        g.beginPath();
        g.arc(x, y, 5, 0, PI * 2);
        g.fill();
      }
  });
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      const u = s * 2.286,
        v = j * 0.677;
      box(fruit, 0.094, 2.454, 0.099, lintel, u, 0, v);
      b.hit(x - u - 0.049, z - v - 0.049, x - u + 0.049, z - v + 0.049, 2.487, 0);
      rod(fruit, [u, 1.664, v], [u * 0.72, 2.279, v], 0.037, lintel, true);
    }
  for (const s of [-1, 1]) {
    box(fruit, 4.703, 0.112, 0.119, lintel, 0, 2.306, s * 0.672);
    const panel = at(0, 2.362, 0, s > 0 ? 0 : PI, fruit);
    awning(panel, 0, 0.203, 0, 4.972, 1.148, bay, paint, 0.235);
  }
  b.hit(x - 2.448, z - 1.19, x + 2.45, z + 1.19, 2.656, 1.951);
  box(fruit, 1.826, 0.409, 0.066, lintel, 0, 1.613, 0.826);
  badge(fruit, 0, 1.822, 0.863, 1.811, 0.366, label);
  box(fruit, 4.459, 0.097, 0.896, lintel, 0, 0.682, 0.267);
  b.hit(x - 2.202, z - 0.724, x + 2.208, z + 0.186, 0.773, 0.672);
  for (let j = 0; j < 4; j++) {
    const t = (j - 1.5) * 1.088;
    const crate = at(t, 0.774, 0.286, 0, fruit);
    for (const s of [-1, 1]) box(crate, 1.027, 0.159, 0.041, lintel, 0, 0, s * 0.381);
    for (const s of [-1, 1]) box(crate, 0.041, 0.162, 0.768, lintel, s * 0.481, 0, 0);
    b.hit(x - t - 0.506, z - 0.687, x - t + 0.506, z + 0.132, 0.982, 0.751);
    for (let i = 0; i < 30; i++) {
      const n = j === 1 ? 1 : j === 2 ? 4 : j === 0 ? 0 : 3;
      const u = ((i % 6) - 2.5) * 0.145,
        v = (Math.floor(i / 6) - 2) * 0.139;
      plant(crate, u, 0.113 + 0.012 * cos(i), v, n);
    }
    for (let i = 0; i < 6; i++)
      plant(crate, ((i % 3) - 1) * 0.185, 0.226, (i % 2 ? 1 : -1) * 0.098, j === 1 ? 1 : j === 2 ? 4 : 3);
    box(fruit, 0.125, 0.714, 0.127, lintel, t, 0.004, 0.116);
    b.hit(x - t - 0.063, z - 0.197, x - t + 0.063, z - 0.076, 0.711, 0);
  }
  // Three bruised pears have rolled past the awning. Brush them with
  // a paw. They roll with the push until they find a gutter or a post.
  const basket = [
    [3.197, 27.481, 0],
    [3.638, 27.411, 3],
    [5.822, 27.682, 1],
  ];
  const pile = basket.map(([x, z, i]) => {
    const shadow = b.spot(x, 0.001, z, 0.341, 0.279);
    b.group.add(shadow);
    return { x, z, vx: 0, vz: 0, shadow, m: plant(b.group, x, 0.079, z, i), bounce: 0, sound: 0 };
  });
  b.moving.push({
    reset() {
      pile.forEach((o, i) => {
        const [x, z] = basket[i];
        Object.assign(o, { x, z, vx: 0, vz: 0, sound: 0, bounce: 0 });
        o.shadow.position.set(x, 0.006, z);
        o.m.position.set(x, 0.074, z);
        o.m.rotation.set(basket[i][2] * 0.16, 1.717 * x + 0.733 * z, 0);
      });
    },
  });
  const touch = (o, dx, dz, d, r, force) => {
    const m = Math.max(d, 0.0001);
    const q = Math.min(0.2, r - d) / m;
    o.x += dx * q;
    o.z += dz * q;
    o.vx += (dx * force) / m;
    o.vz += (dz * force) / m;
  };
  const resist = (n) => n * 0.337;
  b.jobs.push((dt, t, p) => {
    if (p.y > 1.514 || hypot(p.x - x, p.z - z) > 12.692) return;
    const cat = ctx.P.form === 'cat',
      r = cat ? 0.196 : 0.128;
    for (const [i, o] of pile.entries()) {
      if (p.y < 0.153) {
        const a = ctx.P.yaw;
        const dx = o.x - p.x - (cat ? 0.187 : 0.068) * sin(a),
          dz = o.z - p.z - (cat ? 0.187 : 0.068) * cos(a);
        const d = hypot(dx, dz);
        const impulse = Math.min(2.728, ctx.P.speed * 0.79 + 0.647);
        if (d < r) {
          touch(o, dx, dz, d, r, impulse);
          o.bounce = Math.max(0.339, o.bounce);
          if (t > o.sound) {
            o.sound = t + 0.89;
            clack(0.374, 'bump');
          }
        }
      }
      for (let j = i + 1; j < pile.length; j++) {
        const q = pile[j],
          dx = q.x - o.x,
          dz = q.z - o.z,
          d = hypot(dx, dz);
        if (d < 0.147) {
          const v = resist(hypot(o.vx, o.vz) + hypot(q.vx, q.vz));
          touch(q, dx, dz, d, 0.147, v);
          touch(o, -dx, -dz, d, 0.147, v);
        }
      }
      if (hypot(o.vx, o.vz) < 0.026 && o.bounce < 0.01) continue;
      const friction = Math.exp(-1.848 * dt);
      o.x += dt * o.vx;
      o.z += dt * o.vz;
      if (o.z > 28.147 && o.x > x - 2.399 && o.x < x + 2.399) {
        o.vz = -Math.abs(resist(o.vz));
        o.z = 28.147;
      }
      if (o.z < 23.02 || o.z > 29.978) {
        o.vz = -resist(o.vz);
        o.z = Math.max(23.021, Math.min(29.977, o.z));
      }
      if (o.x < -9.979 || o.x > 20.493) {
        o.vx = -resist(o.vx);
        o.x = Math.max(-9.973, Math.min(20.489, o.x));
      }
      o.shadow.position.set(o.x, 0.006, o.z);
      o.m.position.set(o.x, 0.074 + o.bounce * 0.107 * Math.abs(sin(27 * t)), o.z);
      o.m.rotateOnWorldAxis(east, (dt * o.vz) / 0.075);
      o.m.rotateOnWorldAxis(north, (-dt * o.vx) / 0.075);
      o.vx *= friction;
      o.vz *= friction;
      o.bounce *= Math.exp(-5.68 * dt);
    }
  });
  const east = new T.Vector3(1, 0, 0),
    north = new T.Vector3(0, 0, 1);
}
export function fair(b, ctx) {
  green(b);
  groceries(b, ctx);
  roadside(b);
  cycles(b);
}
function roadside(b) {
  const { fixed: g } = b;
  const green = iron(),
    wood = planks(),
    stone = mat('slate', 0xbdbcaf);
  // A pair of parcel carts and a newspaper kiosk on the closed cross street.
  const x = -21.667,
    z = 24.065;
  const stall = at(x, 0, z, 0, g);
  const o = mat('sail', 0xe79048);
  const cream = mat('sail', 0xffedbf);
  b.wall(x - 1.621, z - 0.691, x + 1.618, z + 0.621, 0, 0.881, green);
  b.wall(x - 1.674, z - 0.726, x + 1.674, z + 0.693, 0.881, 0.071, wood, 1.21);
  b.wall(x - 1.637, z - 0.641, x + 1.625, z - 0.562, 0.94, 1.207, wood, 1.21);
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      const u = x + s * 1.551,
        v = z + j * 0.541;
      b.wall(u - 0.047, v - 0.047, u + 0.047, v + 0.047, 0.947, 1.562, green);
    }
  box(stall, 3.723, 0.164, 1.517, green, 0, 2.319, -0.09);
  b.hit(x - 1.847, z - 0.762, x + 1.847, z + 0.769, 2.509, 2.293);
  awning(stall, 0, 2.493, 0.447, 3.729, 0.839, o, cream);
  const plac = placard(610, 114, (g, w, h) => {
    g.fillStyle = '#32473d';
    g.fillRect(0, 0, w, h);
    for (const v of [6, 100]) {
      g.fillStyle = '#d4b27c';
      g.fillRect(8, v, 594, 4);
    }
    serif(g, 'THE   EVENING   LIGHT', 305, 56, 51, 541, '#f7edcc');
  });
  box(stall, 3.091, 0.531, 0.083, green, 0, 1.949, 0.783);
  badge(stall, 0, 2.201, 0.8248, 3.074, 0.498, plac);
  for (let i = 0; i < 4; i++) {
    const u = x - 1.224 + 0.793 * i;
    b.daily(u, 0.954, z + 0.369, 3 + ((i * 7) % 8), 0.062 * i, i % 3);
    b.daily(u, 0.954, z - 0.167, 8, -0.092 * i, (i + 1) % 3);
  }
  for (const t of [1.237, 1.628]) {
    b.wall(x - 1.433, z - 0.556, x + 1.462, z - 0.313, t, 0.055, wood);
    for (let i = 0; i < 9; i++)
      b.jacket(
        stall,
        (i - 4) * 0.311,
        t + 0.055,
        -0.361,
        (i + (t > 1.5 ? 3 : 1)) % 8,
        1.167,
        ((i % 3) - 1) * 0.083,
      );
  }
  for (const u of [-19.522, -23.854]) {
    b.parcel(u, 0, 23.881, 0.737, 0.336, 0.771, u < -21 ? 6 : 7);
    b.daily(u, 0.339, 23.907, 9, 0.125, u < -21 ? 2 : 0);
  }
  b.pot(-20.775, 1.12, 23.969, 0.151, 'aloe');
  // Rain bins and small red hydrants at the curb.
  function hydrant(x, z) {
    const a = at(x, Y, z, 0, g);
    const c = flat(0xba4128, { metalness: 0.368, roughness: 0.57 });
    turned(
      a,
      0,
      0,
      0,
      [
        [0, 0],
        [0.242, 0],
        [0.244, 0.066],
        [0.163, 0.073],
        [0.145, 0.603],
        [0.17, 0.627],
        [0.179, 0.673],
        [0.132, 0.736],
        [0.101, 0.752],
        [0.054, 0.782],
        [0, 0.782],
      ],
      c,
      13,
    );
    for (const v of [0.164, 0.538, 0.672]) cyl(a, 0.181, 0.18, 0.037, b.iron, 0, v, 0, 14);
    for (const s of [-1, 1]) {
      rod(a, [0, 0.442, 0], [s * 0.246, 0.442, 0], 0.097, c);
      rod(a, [s * 0.229, 0.442, 0], [s * 0.277, 0.442, 0], 0.123, c);
      rod(a, [s * 0.278, 0.442, 0], [s * 0.319, 0.442, 0], 0.049, b.iron, true);
      arc(
        a,
        [
          [s * 0.281, 0.431, 0],
          [s * 0.28, 0.162, 0.112],
          [s * 0.113, 0.312, 0.149],
          [0, 0.55, 0.125],
        ],
        0.009,
        b.iron,
      );
    }
    b.round(x, z, 0.211, Y, 0.767);
    b.spot(x, 0.081, z, 0.76, 0.81);
  }
  for (const p of [
    [-10.973, 5.306],
    [-0.902, 11.048],
    [-13.23, 30.777],
    [9.524, 30.846],
  ])
    hydrant(...p);
  for (const [x, z] of [
    [26.798, 6.498],
    [26.798, 7.366],
    [-19.729, 8.78],
    [-18.772, 8.68],
  ]) {
    const u = at(x, Y, z, 0.067 * x, g);
    turned(
      u,
      0,
      0,
      0,
      [
        [0, 0],
        [0.282, 0],
        [0.319, 0.671],
        [0.336, 0.717],
        [0.338, 0.751],
        [0.3, 0.763],
        [0.287, 0.117],
        [0, 0.108],
      ],
      green,
      17,
    );
    for (const t of [0.048, 0.351, 0.696]) cyl(u, 0.325, 0.326, 0.037, b.iron, 0, t, 0, 18);
    cyl(u, 0.291, 0.294, 0.018, stone, 0, 0.722, 0, 16);
    b.round(x, z, 0.334, Y, 0.752);
  }
}
function cycles(b) {
  const { fixed: g, iron: chain, gold } = b;
  const rubber = flat(0x201f1d);
  const silver = flat(0xa5ab9d, { metalness: 0.376, roughness: 0.566 });
  for (const [x, z, phi, tint, basket] of [
    [1.727, 8.718, -Q, 0x215760, 1],
    [2.681, 8.857, Q, 0xc43927, 0],
    [2.056, 13.337, -Q, 0xe5ac52, 0],
    [13.688, 35.74, Q, 0x417059, 1],
    [-18.251, 20.989, 0, 0x526e8f, 0],
  ]) {
    const f = at(x, Y, z, phi, g);
    const ink = flat(tint, { roughness: 0.578, metalness: 0.217 });
    for (const s of [-1, 1]) {
      for (const [r, t, m] of [
        [0.306, 0.028, rubber],
        [0.281, 0.012, silver],
      ])
        mesh(f, new T.TorusGeometry(r, t, 6, 27), m, s * 0.565, 0.337, 0);
      for (let i = 0; i < 14; i++) {
        const a = (i * PI) / 7;
        rod(
          f,
          [s * 0.565, 0.337, 0.026 * (i % 2 ? 1 : -1)],
          [s * 0.565 + 0.283 * cos(a), 0.337 + 0.283 * sin(a), 0],
          0.0027,
          silver,
        );
      }
      rod(f, [s * 0.565, 0.337, -0.051], [s * 0.565, 0.337, 0.052], 0.041, chain);
      rod(f, [-0.565, 0.336, s * 0.041], [-0.053, 0.305, s * 0.036], 0.014, ink);
      rod(f, [-0.565, 0.336, s * 0.041], [-0.217, 0.834, s * 0.023], 0.014, ink);
      rod(f, [0.565, 0.335, s * 0.041], [0.419, 0.817, s * 0.014], 0.018, ink);
    }
    rod(f, [-0.217, 0.827, 0], [0.42, 0.807, 0], 0.022, ink);
    rod(f, [0.402, 0.746, 0], [-0.045, 0.31, 0], 0.024, ink);
    rod(f, [-0.047, 0.298, 0], [-0.247, 0.917, 0], 0.028, ink);
    rod(f, [0.345, 0.974, 0], [0.416, 0.779, 0], 0.023, silver);
    mesh(f, new T.TorusGeometry(0.103, 0.013, 6, 21), chain, -0.054, 0.304, 0.063);
    for (const s of [-1, 1]) {
      rod(f, [-0.047, 0.298, s * 0.064], [-0.05 + s * 0.136, 0.301, s * 0.064], 0.019, silver);
      box(f, 0.094, 0.036, 0.131, rubber, -0.046 + s * 0.136, 0.281, s * 0.097);
      rod(f, [-0.052, 0.297 + s * 0.089, 0.064], [-0.565, 0.332 + 0.038 * s, 0.057], 0.008, chain);
    }
    cushion(f, -0.274, 0.917, 0, 0.263, 0.077, 0.17, mat('sail', 0x5b3425), 0.034);
    arc(
      f,
      [
        [0.233, 1.002, -0.277],
        [0.374, 0.995, -0.158],
        [0.344, 0.962, 0],
        [0.374, 0.995, 0.158],
        [0.233, 1.002, 0.277],
      ],
      0.019,
      silver,
    );
    for (const s of [-1, 1]) rod(f, [0.217, 0.999, s * 0.295], [0.318, 0.998, s * 0.215], 0.024, rubber);
    if (basket) {
      const bin = at(0.591, 0.831, 0.008, 0.121, f);
      box(bin, 0.25, 0.174, 0.304, straw(), 0, 0, 0);
      for (const d of [-1, 1]) box(bin, 0.258, 0.035, 0.03, planks(), 0, 0.153, d * 0.146);
    }
    rod(f, [-0.081, 0.293, 0.058], [-0.184, 0.009, 0.214], 0.015, chain);
    const w = phi ? 0.111 : 0.903,
      d = phi ? 0.901 : 0.113;
    b.hit(x - w, z - d, x + w, z + d, 1.038, Y);
    b.spot(x, Y, z, 0.388 + w * 2, 0.394 + d * 2);
  }
  for (const x of [1.24, 2.208, 3.225]) {
    const hoop = at(x, Y, 8.777, 0, g);
    arc(
      hoop,
      [
        [0, 0, -0.526],
        [0, 0.571, -0.527],
        [0, 0.827, -0.417],
        [0, 0.844, 0.376],
        [0, 0.661, 0.533],
        [0, 0, 0.538],
      ],
      0.038,
      silver,
    );
    for (const s of [-1, 1]) b.round(x, 8.777 + 0.529 * s, 0.039, Y, 0.779);
    b.hit(x - 0.046, 8.223, x + 0.048, 9.337, 0.97, 0.834);
  }
}

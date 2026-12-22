import {
  at,
  box,
  cyl,
  mat,
  flat,
  mesh,
  T,
  rod,
  seed,
  placard,
  badge,
  serif,
  sans,
  turned,
} from './street-craft.js';
import { gable } from './street-houses.js';
import { awning, lettering } from './street-glass.js';
const { PI, sin, cos } = Math;
const Y = 0.081;
const W = 14.62,
  E = 25.62,
  B = 46.324,
  N = 37.864;
const middle = (W + E) / 2;
const roof = 3.121;
const dark = () => mat('siding', 0x375b52);
const painted = () => flat(0xeeead6);
const iron = () => flat(0x41614d, { metalness: 0.31, roughness: 0.67 });
const terracotta = () => mat('stucco', 0xd67849);
function conservatory(b) {
  const { fixed: g, wall, hit } = b;
  const trim = painted(),
    sills = dark(),
    bottle = iron(),
    clay = mat('brick', 0xf6d4ac);
  const clear = flat(0xa4d4e2, {
    transparent: true,
    opacity: 0.119,
    depthWrite: false,
    roughness: 0.33,
    side: T.DoubleSide,
  });
  const blue = flat(0x8edbd8, {
    transparent: true,
    opacity: 0.206,
    depthWrite: false,
    roughness: 0.36,
    side: T.DoubleSide,
  });
  const depth = B - N,
    width = E - W;
  // The little central house is glass to the ridge. Through the clear strips
  // you can see the sky, the trees, and the north wall of the apartments.
  wall(W, N, E, B, Y - 0.051, 0.051, mat('slate', 0xd0cabb), 2.14);
  wall(W, B - 0.263, E, B, Y, 3.16, clay, 1.625);
  gable(b, middle, (N + B) / 2, width + 0.192, depth + 0.102, roof, 1.674, blue, trim, false);
  function panel(x, z, w, r, open = false) {
    const s = at(x, 0, z, r, g),
      north = r === PI;
    const h = 0.247;
    const lim = (u, v, a, t, lo, hi) => {
      if (north) hit(x - v, z + a, x - u, z + t, hi, lo);
      else hit(x + a, z + (r > 0 ? -v : u), x + t, z + (r > 0 ? -u : v), hi, lo);
    };
    for (const k of [-1, 1]) {
      const u = (k * w) / 2;
      lim(u - 0.048, u + 0.048, -0.072, 0.072, Y, roof);
      box(s, 0.091, roof, 0.144, trim, u, 0.037, 0);
      box(s, 0.114, 0.453, 0.181, bottle, u, 0.061, 0);
    }
    lim(-w / 2, w / 2, -0.077, 0.073, Y, open ? 0.18 : 0.497);
    box(s, w, open ? 0.087 : 0.376, 0.15, clay, 0, Y, 0);
    box(s, w, 0.057, 0.183, sills, 0, open ? 0.124 : 0.421, 0);
    const high = open ? 0.391 : 0.472;
    lim(-w / 2, w / 2, -0.051, 0.053, high, roof);
    box(s, w, 0.075, 0.132, sills, 0, high, 0);
    for (const t of [1.656, 2.584, 2.897, 3.051]) box(s, w, 0.037, 0.092, trim, 0, t, 0);
    box(s, 0.043, 2.61, 0.078, trim, 0, high, 0);
    const length = 2.559 - high;
    box(s, w - 0.07, length, 0.014, clear, 0, high, 0).castShadow = false;
    const flap = at(0, 2.877, 0, 0, s);
    flap.rotation.x = open ? -0.844 : -0.104;
    box(flap, w - 0.02, 0.292, 0.027, blue, 0, -0.286, 0).castShadow = false;
    for (const k of [-1, 1]) box(flap, 0.044, 0.318, 0.057, trim, k * (w / 2 - 0.077), -0.307, 0);
    box(flap, w, 0.048, 0.046, trim, 0, -0.295, 0);
    if (open) {
      // Shallow tunnels under the open louvers. Grates keep the bottom
      // sill low enough for a rat's short legs.
      for (let i = -6; i <= 6; i++) box(s, 0.027, 0.036, 0.254, bottle, i * 0.089, 0.135, 0.021);
    }
  }
  for (let i = 0; i < 8; i++) {
    const d = depth / 8,
      z = N + d * (i + 0.5);
    panel(W, z, d, -PI / 2, i === 3);
    panel(E, z, d, PI / 2, i === 1 || i === 5);
  }
  for (const s of [-1, 1])
    for (let i = 1; i <= 4; i++) {
      const w = width / 10;
      panel(middle + s * (w * 0.5 + w * i), N, w, PI);
    }
  // Front double doors. The alley louvers are the other way in.
  const door = at(middle, 0, N, PI, g);
  box(door, 2.236, 0.506, 0.214, sills, 0, 2.519, 0.007);
  box(door, 2.684, 0.101, 0.271, bottle, 0, 2.413, 0.084);
  hit(middle - 1.112, N - 0.115, middle + 1.112, N + 0.119, roof, 2.404);
  for (const s of [-1, 1]) {
    const x = middle + s * 1.062;
    wall(x - 0.075, N - 0.073, x + 0.075, N + 0.11, Y, 2.419, bottle);
    const sash = at(x, 0, N - 0.54, PI / 2, g);
    for (const t of [0, 0.886, 1.977]) box(sash, 0.948, 0.097, 0.137, sills, 0, 0.083 + t, 0);
    for (const j of [-1, 1]) box(sash, 0.092, 2.091, 0.096, sills, j * 0.477, Y, 0);
    box(sash, 0.911, 0.815, 0.067, bottle, 0, 0.118, 0);
    box(sash, 0.917, 1.027, 0.026, clear, 0, 0.98, 0).castShadow = false;
    rod(sash, [0.378, 1.163, 0], [0.377, 1.163, 0.145], 0.035, b.gold);
    hit(x - 0.068, N - 1.077, x + 0.067, N - 0.043, 2.177, Y);
  }
  const sign = placard(900, 189, (g, w, h) => {
    g.fillStyle = '#3c5c43';
    g.fillRect(0, 0, w, h);
    serif(g, 'Two Stems', w * 0.5, h * 0.372, 124, 614, '#fff0c7', 'bold italic');
    sans(g, 'F L O W E R S    ·    W R E A T H S', w * 0.5, h * 0.813, 32, 595, '#ffe196');
    for (const d of [-1, 1]) {
      g.save();
      g.translate(w / 2 + d * 357, h * 0.492);
      g.rotate(0.307 * d);
      g.fillStyle = '#9aaf6d';
      g.fillRect(-1, -51, 4, 116);
      g.beginPath();
      g.ellipse(-17, 25, 22, 11, 0.618, 0, PI * 2);
      g.fill();
      g.translate(0, -28);
      g.fillStyle = '#ffb16c';
      for (let j = 0; j < 6; j++) {
        g.beginPath();
        g.ellipse(0, 28, 13, 20, 0, 0, PI * 2);
        g.fill();
        g.rotate(PI / 3);
      }
      g.fillStyle = '#f6e38b';
      g.beginPath();
      g.arc(0, 0, 16, 0, PI * 2);
      g.fill();
      g.restore();
    }
  });
  badge(door, 0, 2.773, 0.12, 2.838, 0.59, sign);
  for (const s of [-1, 1]) {
    awning(door, s * 3.398, 2.988, 0.077, 3.843, 1.122, mat('sail', 0xeb784d), mat('sail', 0xf8e6b2), 0.207);
    b.ramp(middle + s * 3.398 - 1.921, N - 1.199, middle + s * 3.398 + 1.921, N, 2.452, 3.077);
  }
}
export function flowerShop(b) {
  conservatory(b);
  florist(b);
}
function florist(b) {
  const { fixed: g, wall, light } = b;
  const green = dark(),
    charcoal = iron(),
    clay = terracotta(),
    pine = mat('oak', 0xd49a65);
  const rand = seed(6813);
  const steel = flat(0x98a5a2, { metalness: 0.7, roughness: 0.32 });
  const kind = ['roses', 'marigold', 'aloe', 'fern', 'houseplant', 'caladium'];
  const stems = [0xd44042, 0xe79186, 0xeff4dd, 0xe38624, 0xf7c251].map((c) => flat(c));
  function bucket(x, y, z, s, n) {
    const a = at(x, y, z, n * 0.364, g);
    const m = n % 2 === 1 ? steel : green;
    turned(
      a,
      0,
      0,
      0,
      [
        [0, 0],
        [0.116, 0],
        [0.147, 0.355],
        [0.161, 0.37],
        [0.152, 0.39],
        [0.143, 0.382],
        [0.133, 0.25],
        [0, 0.249],
      ],
      m,
      16,
    );
    for (let j = 0; j < s; j++) {
      const u = cos(2.36 * j) * (0.142 + rand() * 0.092),
        v = sin(2.36 * j) * (0.173 + rand() * 0.087);
      const h = 0.571 + 0.211 * rand();
      rod(a, [0, 0.258, 0], [u, h, v], 0.005, flat(0x497432));
      const p = at(u, h, v, 0, a);
      p.rotation.x = v * 0.684;
      p.rotation.z = -u * 1.317;
      const r = 0.033 + 0.032 * rand(),
        c = stems[n % 5];
      for (let k = 0; k < 5; k++) {
        const l = (PI * 2 * k) / 5;
        const petal = mesh(p, new T.SphereGeometry(r * 0.659, 7, 4), c, cos(l) * r * 0.627, 0, sin(l) * r * 0.627);
        petal.scale.y = 0.429;
      }
      mesh(p, new T.SphereGeometry(0.019, 7, 4), n % 2 ? b.gold : flat(0x903c16), 0, r * 0.278, 0);
      const blade = mesh(a, new T.SphereGeometry(0.038, 7, 3), flat(0x799951), u * 0.93, h - 0.086, v * 0.84);
      blade.scale.set(0.509, 1.83, 0.551);
      blade.rotation.z = -u * 4.334;
    }
    b.round(x, z, 0.145, y, 0.396);
    b.spot(x, y, z, 0.819, 0.724);
  }
  function bench(x, z, width, height, along = true) {
    const w = along ? width : 0.752,
      d = along ? 0.752 : width;
    wall(x - w / 2, z - d / 2, x + w / 2, z + d / 2, height - 0.094, 0.094, pine, 1.361);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const u = x + sx * (w * 0.5 - 0.076),
          v = z + sz * (d * 0.5 - 0.074);
        wall(u - 0.047, v - 0.048, u + 0.047, v + 0.048, Y, height - Y - 0.084, charcoal);
      }
  }
  for (const [k, x] of [15.224, 24.983].entries()) {
    bench(x, k ? 40.036 : 39.706, 3.174, 0.66, false);
    bench(x, 43.934, 3.716, 1.104, false);
    for (let j = 0; j < 10; j++) {
      const z = j < 5 ? (k ? 38.811 : 38.481) + j * 0.605 : 42.629 + (j - 5) * 0.637;
      const h = 0.421 + 0.403 * rand();
      b.pot(x, j < 5 ? 0.66 : 1.104, z, h, kind[(j + 3 * k) % 6], rand() * 4);
    }
  }
  for (const d of [-1, 1]) {
    const x = middle + d * 3.048;
    for (const z of [36.65, 38.438]) {
      const height = z < 37 ? 0.346 : 0.871;
      bench(x, z, 2.828, height);
      for (let j = -2; j <= 2; j++) {
        const u = x + j * 0.562;
        if (z > 37) b.pot(u, height, z, 0.321 + rand() * 0.294, kind[(j + 4 + d) % 6], j * 0.249);
        else bucket(u, height, z, 9, j + 3 + (d + 1));
      }
    }
    for (let j = 0; j < 5; j++) {
      const u = x + 1.181 * sin(7.18 * j),
        v = 39.387 + j * 0.856;
      const l = 0.316 + 0.366 * rand();
      const bucket = at(u, 0, v, 0, g);
      cyl(bucket, 0.138, 0.098, 0.16, clay, 0, 2.289 - 0.2 * l, 0);
      for (const a of [-1, 1]) rod(bucket, [a * 0.132, 2.389 - 0.2 * l, 0], [0, 3.637, 0], 0.004, b.gold);
      b.put('ivy', u, 1.914 - l * 0.227, v, l + 0.116, 2.916 * j);
      b.round(u, v, 0.13, 2.256 - 0.2 * l, 0.271);
    }
  }
  // A wooden runner through the indoor garden, and a wrapping bench.
  for (let i = -3; i <= 3; i++) {
    box(
      g,
      0.301,
      0.021,
      4.17,
      mat('cedar', i % 2 === 0 ? 0xb49366 : 0xccab78),
      middle + i * 0.31,
      Y,
      40.559,
      1.91,
    );
  }
  b.hit(middle - 1.076, 38.474, middle + 1.076, 42.644, Y + 0.021, Y);
  bench(20.544, 44.293, 4.151, 0.929);
  b.stack(18.828, 0.929, 44.131, 2, 0.41);
  b.parcel(21.884, 0.929, 44.196, 0.624, 0.491, 0.538, 1);
  bucket(19.437, 0.929, 44.239, 14, 2);
  b.put('mug', 20.595, 0.929, 44.13, 0.102);
  for (const x of [17.019, 23.594]) {
    const t = at(x, Y, 41.964, 0, g);
    cyl(t, 0.443, 0.446, 0.095, pine, 0, 0.438, 0, 18);
    cyl(t, 0.098, 0.132, 0.449, green, 0, 0, 0);
    cyl(t, 0.18, 0.3, 0.075, charcoal, 0, 0, 0);
    b.round(x, 41.964, 0.445, Y + 0.438, 0.093);
    b.round(x, 41.964, 0.119, Y, 0.442);
    b.pot(x, 0.614, 41.964, 0.973, x < 20 ? 'roses' : 'fern');
  }
  for (let j = 0; j < 3; j++) {
    const x = 16.671 + j * 3.379;
    const t = at(x, 0, 46.024, PI, g);
    b.panes.casement(t, 0, 1.284, 2.476, 1.871, j + 3, painted(), 'triple');
    const h = j === 1 ? 4.162 : 3.507;
    b.put('pendant', x, h - 1.332, 44.19, 1.258);
    light(x, 2.144, 43.833, 0xffdd94, 4.291, 6.454, 'flowers');
  }
  b.wall(17.474, 40.984, 18.604, 41.701, 0.866, 0.073, pine, 0.933);
  for (const s of [-1, 1])
    for (const v of [-1, 1]) {
      const x = 18.048 + s * 0.475,
        z = 41.335 + 0.259 * v;
      wall(x - 0.041, z - 0.04, x + 0.04, z + 0.04, Y, 0.804, green);
    }
  b.put('kettle', 17.714, 0.939, 41.407, 0.302);
  b.pot(18.366, 0.939, 41.399, 0.336, 'fern');
  b.place('gardenbox', 21.821, Y, 40.669, 0.99, 0.02, { fit: 'w' });
}

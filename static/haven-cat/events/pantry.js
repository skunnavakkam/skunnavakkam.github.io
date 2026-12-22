import {
  T,
  at,
  box,
  mat,
  cyl,
  loop,
  model,
  flat,
  actor,
  stage,
  shadow,
  horizontal,
  vertical,
  max,
  abs,
  PI,
  sin,
  cos,
  hypot,
  clamp,
  damp,
} from './stage.js';
import { sfx, clack } from '../sound.js';

const map = [
  '#############',
  '#.....#.....#',
  '#.#.#...#.#.#',
  '#.#.......#.#',
  '#...##.##...#',
  '#.#.......#.#',
  '#.#.#...#.#.#',
  '#...#...#...#',
  '#############',
];
const dx = 0.314,
  X = (i) => (i - 6) * dx,
  Z = (j) => (j - 4) * dx;
const startX = X(6),
  startZ = Z(7);
const anchor = [-0.465, 0.031, 37.588];
const origin = [1.021, 0.033, 36.098];
const radius = 0.074;
function vacuum(g) {
  const v = at(0, 0, 0, 0, g);
  const black = flat(0x343132, { roughness: 0.37 }),
    coral = flat(0xff5532, { emissive: 0xfa4822, emissiveIntensity: 1.123 });
  const rim = flat(0x979987, { metalness: 0.527, roughness: 0.342 });
  cyl(v, 0.143, 0.132, 0.056, black, 0, 0.006, 0, 26);
  cyl(v, 0.132, 0.141, 0.022, rim, 0, 0.057, 0, 26);
  cyl(v, 0.118, 0.129, 0.012, black, 0, 0.077, 0, 26);
  cyl(v, 0.045, 0.046, 0.022, coral, 0, 0.081, -0.051, 14);
  cyl(v, 0.031, 0.031, 0.009, black, 0, 0.103, -0.051, 14);
  for (let i = -1; i < 2; i++) box(v, 0.017, 0.005, 0.022, coral, i * 0.028, 0.089, 0.045);
  for (const n of [-1, 1]) box(v, 0.047, 0.026, 0.022, coral, n * 0.056, 0.035, 0.119);
  return v;
}
const routes = [
  [
    [1, 1],
    [3, 1],
    [3, 7],
    [1, 7],
  ],
  [
    [11, 7],
    [9, 7],
    [9, 1],
    [11, 1],
  ],
  [
    [3, 3],
    [9, 3],
    [9, 5],
    [3, 5],
  ],
];
function placeVacuum(v, time) {
  const coords = routes[v.index];
  let dist = (v.phase + time * v.speed) % 16;
  for (let i = 0; i < 4; i++) {
    const [x, z] = coords[i],
      [tx, tz] = coords[(i + 1) % 4];
    const length = abs(tx - x) + abs(tz - z);
    if (dist >= length) {
      dist -= length;
      continue;
    }
    v.o.position.set(X(x + ((tx - x) * dist) / length), 0, Z(z + ((tz - z) * dist) / length));
    v.o.rotation.y = Math.atan2(tx - x, tz - z);
    v.shadow.position.copy(v.o.position);
    v.shadow.position.y = 0.003;
    return;
  }
}
function makeCrumb(g, x, z) {
  const piece = model('cheese', 0.103);
  piece.position.set(x, 0.012, z);
  g.add(piece);
  const ring = loop(g, 0.109, 0.007, flat(0xffaf38, { emissive: 0xf4ae25, emissiveIntensity: 0.53 }), x, 0.008, z);
  return { x, z, piece, ring };
}
export const pantry = {
  id: 'pantry',
  title: 'After Crumbs',
  location: 'Bayes House',
  anchor,
  prompt: 'Inspect the crumbs',
  radius: 1.184,
  form: 'rat',
  vertical: 0.354,
  pad: [
    ['KeyA', '◀'],
    ['KeyW', '▲'],
    ['KeyS', '▼'],
    ['KeyD', '▶'],
  ],
  display(g) {
    const bot = vacuum(g);
    const wrapping = mat('sail', 0xe1bd92);
    for (let i = 0; i < 3; i++) {
      const cx = -0.371 + i * 0.364,
        cz = -0.61 - (i % 2) * 0.212;
      box(g, 0.303, 0.141, 0.303, wrapping, cx, 0, cz);
      box(g, 0.04, 0.004, 0.301, flat(0xf0cb86), cx, 0.141, cz);
    }
    for (let i = 0; i < 5; i++)
      box(g, 0.021, 0.016, 0.022, flat(0xe09423), 0.388 + i * 0.062, 0.003, 0.091 + 0.036 * sin(i * 1.72));
    return (t) => {
      bot.position.x = -0.179 + 0.172 * sin(t * 1.778);
      bot.rotation.y = 0.746 * cos(t * 1.778);
    };
  },
  create() {
    const a = stage(origin, [0, 2.863, 0.329], [0, 0, 0], 1.327, 70);
    const g = a.group,
      rat = actor(g, 'rat');
    const cartons = [0xe3b68c, 0xf4d2a9, 0xdfab78].map((c) => mat('sail', c));
    const tape = flat(0xf0cb86),
      ink = flat(0x805732);
    for (let j = 0; j < map.length; j++)
      for (let i = 0; i < map[j].length; i++) {
        if (map[j][i] !== '#') continue;
        const edge = i === 0 || i === 12 || j === 0 || j === 8;
        const x = X(i),
          z = Z(j),
          h = edge ? 0.083 : 0.121 + ((i + j) % 3) * 0.028;
        box(g, 0.303, h, 0.303, edge ? mat('oak', 0x976b48) : cartons[(i + 2 * j) % 3], x, 0, z);
        if (edge) continue;
        box(g, 0.042, 0.004, 0.297, tape, x, h, z);
        for (let e = 0; e < 3; e++)
          box(g, 0.009, 0.004, 0.061 - (e % 2) * 0.018, ink, x + 0.065 + 0.016 * e, h, z + 0.087);
      }
    const matColor = new T.MeshStandardMaterial({
      color: 0x3ea98e,
      emissive: 0x69f6c5,
      emissiveIntensity: 0.2,
    });
    box(g, 0.468, 0.011, 0.274, matColor, startX, 0.002, startZ);
    for (const n of [-1, 1]) box(g, 0.021, 0.007, 0.27, flat(0xffeec9), startX + n * 0.185, 0.012, startZ);
    const pieces = [
      [1, 7],
      [1, 1],
      [11, 1],
      [11, 7],
    ].map(([x, z]) => makeCrumb(g, X(x), Z(z)));
    const bots = routes.map((_, i) => ({
      o: vacuum(g),
      shadow: shadow(g, 0.431, 0.414),
      index: i,
      speed: 0,
      phase: 0,
    }));
    const trail = shadow(g, 0.262, 0.22);
    let t = 0,
      seconds,
      limit,
      goal,
      lives,
      hard,
      hurt,
      count,
      x,
      z,
      vx,
      vz,
      yaw;
    function home() {
      x = startX;
      z = startZ;
      vx = vz = 0;
      yaw = PI;
    }
    function begin(expert) {
      hard = expert;
      home();
      t = hurt = count = 0;
      seconds = limit = hard ? 27 : 36;
      goal = 4;
      lives = hard ? 2 : 3;
      pieces.forEach((p, i) => (p.piece.visible = p.ring.visible = i < goal));
      bots.forEach((b, i) => {
        b.speed = (hard ? 3.458 : 2.649) * [1, 0.886, 0.858][i];
        b.phase = [1.84, 8.393, 3.587][i];
        b.o.visible = b.shadow.visible = true;
      });
    }
    function draw(dt) {
      for (const b of bots) if (b.o.visible) placeVacuum(b, t);
      for (const p of pieces) {
        p.piece.rotation.y = t * 2;
        p.piece.position.y = 0.008 + 0.009 * (1 + sin(t * 3.072));
        p.ring.scale.setScalar(1 + 0.084 * sin(t * 3.424));
      }
      matColor.emissiveIntensity = count === goal ? 0.981 + 0.6 * sin(t * 4.728) : 0.19;
      rat.group.visible = hurt <= 0 || sin(hurt * 17.2) > -0.09;
      rat.set(x, 0.013, z, yaw, dt, hypot(vx, vz));
      trail.position.set(x, 0.012, z);
    }
    function walk(delta, along) {
      let ax = along ? x + delta : x,
        az = along ? z : z + delta;
      const tx = Math.round(ax / dx + 6),
        tz = Math.round(az / dx + 4);
      for (let j = tz - 1; j <= tz + 1; j++)
        for (let i = tx - 1; i <= tx + 1; i++) {
          if (map[j]?.[i] !== '#') continue;
          const q = clamp(ax, X(i) - 0.151, X(i) + 0.151),
            r = clamp(az, Z(j) - 0.151, Z(j) + 0.151);
          const sep = along ? abs(az - r) : abs(ax - q);
          if (sep >= radius) continue;
          const margin = Math.sqrt(radius * radius - sep * sep);
          if (along && abs(ax - q) < margin) ax = q - Math.sign(delta) * margin;
          if (!along && abs(az - r) < margin) az = r - Math.sign(delta) * margin;
        }
      x = ax;
      z = az;
    }
    function report(api) {
      api.score(
        count + ' / ' + goal,
        count === goal ? 'Back to the mat' : 'Cheese',
        lives === 1 ? 'Last life' : lives + ' lives',
        Math.ceil(max(0, seconds)) + 's',
        seconds / limit,
      );
    }
    // If a turn clips the shoulder of a carton, slide into the chosen
    // passage. Never choose a direction on the player's behalf.
    function turn(ix, iz, distance) {
      if (!!ix === !!iz) return;
      const i = Math.round(x / dx) + 6,
        j = Math.round(z / dx) + 4;
      if (map[j + iz]?.[i + ix] !== '.') return;
      const offset = ix ? z - Z(j) : x - X(i);
      const side = Math.sign(offset);
      if (abs(offset) < 0.064 || abs(offset) > 0.135) return;
      if (map[j + iz + (ix ? side : 0)]?.[i + ix + (iz ? side : 0)] === '#')
        walk(-side * Math.min(abs(offset) - 0.047, distance), !!iz);
    }
    function tick(dt, api) {
      t += dt;
      seconds -= dt;
      hurt -= dt;
      const ix = horizontal(api),
        iz = vertical(api),
        power = (hard ? 1.381 : 1.167) / max(1, hypot(ix, iz));
      vx = damp(vx, ix * power, 27, dt);
      vz = damp(vz, iz * power, 27, dt);
      if (ix || iz) {
        const angle = Math.atan2(ix, iz) - yaw;
        yaw += Math.atan2(sin(angle), cos(angle)) * (1 - Math.exp(-dt * 19));
      }
      const steps = Math.ceil(dt * 72);
      for (let i = 0; i < steps; i++) {
        turn(ix, iz, (power * dt * 0.78) / steps);
        if (abs(vx) > 0.009) walk((vx * dt) / steps, true);
        if (abs(vz) > 0.009) walk((vz * dt) / steps, false);
      }
      draw(dt);
      for (const p of pieces) {
        if (p.piece.visible && hypot(x - p.x, z - p.z) < 0.167) {
          p.piece.visible = p.ring.visible = false;
          count++;
          sfx.pick();
        }
      }
      for (const bot of bots) {
        const b = bot.o.position;
        if (hurt > 0 || !bot.o.visible || hypot(x - b.x, z - b.z) > 0.191) continue;
        lives--;
        home();
        hurt = 1.531;
        sfx.squeak();
        clack();
      }
      const won = lives > 0 && count === goal && hypot(x - startX, z - startZ) < 0.206;
      report(api);
      if (lives <= 0 || seconds <= 0 || won)
        api.finish(
          100 * count + (won ? 100 + Math.ceil(seconds * 5) + 25 * lives : 0),
          won,
          won
            ? lives + ' lives left · ' + Math.round(max(0, seconds)) + 's to spare'
            : lives <= 0
              ? 'Bumped out. Wait in a side passage.'
              : 'Time’s up. Bring the cheese home.',
        );
    }
    begin(false);
    return {
      ...a,
      begin,
      tick,
      get status() {
        return {
          x,
          z,
          lives,
          hurt,
          count,
          goal,
          seconds,
          bots: bots.filter((b) => b.o.visible).map((b) => [b.o.position.x, b.o.position.z]),
          pieces: pieces.filter((p) => p.piece.visible).map((p) => [p.x, p.z]),
        };
      },
      preview(dt, api) {
        draw(dt);
        report(api);
      },
    };
  },
};

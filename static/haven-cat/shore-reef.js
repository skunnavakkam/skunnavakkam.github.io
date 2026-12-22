import {
  T,
  at,
  mat,
  flat,
  box,
  rod,
  mesh,
  cyl,
  egg,
  ring,
  iron,
  brass,
  cedar,
  line,
  plaque,
  arc,
  shade,
  join,
  clamp,
  dice,
  paint,
} from './shore-art.js';
import { rock, rushes } from './shore-hills.js';
import { basins, feet as H, tenants, opening, vacancy, footprint, paddle } from './shore-shells.js';
const { sin, cos, hypot, PI, atan2, min, abs } = Math;
const tau = 2 * PI;
// A shallow shelf of slate under every rock pool. It sits just above a
// spring tide and holds the little channels full when the rest of the bay ebbs.
function outcrop(a) {
  const g = a.fixed,
    rand = dice(76251);
  const foundation = mat('stone', 0x998c76);
  for (const [i, [x, z, r]] of [
    [...basins[0], 2.52],
    [...basins[1], 2.84],
    [...basins[2], 2.6],
    [26.2, 21.434, 2.723],
    [26.47, 23.37, 1.942],
    [26.149, 16.128, 1.642],
    [23.661, 19.327, 0.927],
    [28.829, 19.232, 0.884],
  ].entries()) {
    const h = H - i * 0.0017;
    cyl(g, r, r * 1.067, h, foundation, x, 0, z, 17);
    a.pillar(x, z, r, H, 0, 'rock');
  }
  for (let i = 0; i < 49; i++) {
    const t = (tau * i) / 49;
    if (abs(t - PI) < 0.363 || t < 0.442 || t > tau - 0.42) continue;
    const u = 26.21 + 5.638 * sin(t),
      v = 20.638 + 4.213 * cos(t);
    const y = H - 0.022 + 0.336 * sin(i * 1.63);
    rock(a, u, v, 0.843 + rand() * 0.85, 1.164 + rand() * 0.553, y, {
      tone: [0x756f64, 0x676865, 0x6a6b72, 0xa59a83][i % 4],
      rough: 0.085,
    });
    if (i % 2 === 0) rushes(a, u, v, 0.211 + 0.217 * rand(), 5, y - 0.017);
  }
  for (const [k, x, z] of [
    [0, 24.21, 24.336],
    [1, 25.19, 24.527],
    [2, 26.621, 24.76],
    [3, 27.936, 24.571],
    [4, 29.361, 24.108],
  ]) {
    const h = H - 0.041 * (k % 3);
    cyl(g, 0.841, 0.911, h, foundation, x, 0, z, 11);
    a.pillar(x, z, 0.827, h, 0, 'rock');
  }
  for (let i = 0; i < 18; i++) {
    const x = 16.681 + rand() * 5.544,
      z = 16.778 + rand() * 10.311;
    const h = 0.716 + 0.288 * sin(i * 0.45) + 0.068 * (z - 18);
    rock(a, x, z, 0.861 + 1.67 * rand(), 1.672 + 0.872 * rand(), h, { tone: i % 3 === 1 ? 0x64655f : 0x928c7c });
  }
  for (let i = 0; i < 13; i++) {
    const x = 31.054 + 4.766 * rand(),
      z = 14.71 + rand() * 8.66;
    const y = 0.819 + 0.491 * cos(i * 1.22);
    rock(a, x, z, 1.39 + 0.451 * rand(), 1.3 + 0.911 * rand(), y, { tone: i % 2 === 0 ? 0x77706c : 0x5c5b52 });
  }
  const deck = at(26.165, H, 16.493, 0, g);
  for (const s of [-1, 1]) {
    box(deck, 0.11, 0.262, 1.707, cedar(), s * 0.616, 0, 0);
    a.block(26.165 + s * 0.616, 16.493, 0.122, 1.724, H + 0.283, H);
  }
  for (let j = 0; j < 6; j++) box(deck, 1.483, 0.107, 0.274, cedar(0xb28459), 0, 0.187, (j - 2.5) * 0.294);
  a.block(26.165, 16.493, 1.492, 1.757, H + 0.294, H + 0.187);
  rod(deck, [-0.482, 0, -0.87], [-0.576, 0.017, 0.818], 0.013, line());
  plaque(deck, 0, 0.247, 0.883, 0.633, 0.081, 'WASH HOUSE');
  const gate = at(26.178, H, 17.631, 0, a.live);
  box(gate, 0.849, 0.047, 0.034, iron(), 0, 0.074, 0);
  for (let i = 0; i < 9; i++)
    rod(gate, [-0.395 + i * 0.1, 0.009, 0.001], [-0.391 + i * 0.1, 0.137, -0.04], 0.011, brass());
  join(gate);
  a.on(() => {
    gate.rotation.x = a.s.loose ? -1.074 : 0;
    gate.position.y = H + (a.s.loose ? 0.013 : 0);
  });
}
function conch(g, kind) {
  const size = [0.072, 0.101, 0.126][kind];
  const p = at(0, 0.006, 0, 0, g);
  const m = mat('stucco', [0xe8b384, 0xe4d7b4, 0x5e8f9d][kind], { rough: 0.43 });
  const trim = flat([0x9c4024, 0xad7441, 0xf2dfbf][kind]);
  const lip = flat(0xffdeb6);
  const bulb = egg(p, 0, size * 0.74, 0, size * 1.01, size * 0.81, size * 1.031, m, 20);
  bulb.rotation.z = 0.128;
  for (let s = -1; s <= 1; s += 2) {
    const pts = [];
    for (let i = 0; i < 48; i++) {
      const t = (4.51 * PI * i) / 47;
      const r = 0.063 + t * 0.059;
      const u = (0.989 - r * r) ** 0.5;
      pts.push([s * size * (u + 0.012), size * (0.765 + r * cos(t) * 0.879), size * r * sin(t)]);
    }
    arc(p, pts, 0.007, trim, 46);
    const rim = ring(p, s * size * 0.537, size * 0.767, 0, size * 0.839, 0.0052, lip, false, 18);
    rim.rotation.y = PI * 0.5;
    rim.scale.y = 0.784;
  }
  const tube = ring(p, 0, 0.445 * size, 0.851 * size, 0.553 * size, 0.087 * size, lip, false, 18);
  tube.scale.y = 0.712;
  egg(p, 0, 0.446 * size, 0.844 * size, 0.526 * size, 0.351 * size, 0.105 * size, flat(0x382927));
  return join(p);
}
function hermit(g, id) {
  const shell = at(0, 0, 0, 0, g);
  const skin = flat(id === 0 ? 0xc24924 : 0xa36232),
    shadow = flat(0x311e19);
  const tips = flat(id === 0 ? 0xfae6bd : 0x603328);
  const soft = flat(0xebaf80);
  egg(shell, 0, 0.044, -0.03, 0.046, 0.038, 0.092, soft);
  egg(shell, 0, 0.047, 0.036, 0.063, 0.042, 0.061, skin);
  const legs = [];
  for (const side of [-1, 1]) {
    const eye = at(0.021 * side, 0.069, 0.062, 0, shell);
    rod(eye, [0, 0, 0], [0.004 * side, 0.041, 0.012], 0.006, soft);
    egg(eye, 0.004 * side, 0.041, 0.012, 0.011, 0.013, 0.011, shadow, 9);
    egg(eye, 0.005 * side, 0.046, 0.021, 0.003, 0.003, 0.003, flat(0xffe6cf), 6);
    const arm = at(0.045 * side, 0.046, 0.044, 0, shell);
    rod(arm, [0, 0, 0], [side * 0.034, 0.001, 0.045], 0.012, skin);
    const pincher = at(0.036 * side, 0.004, 0.049, -side * 0.112, arm);
    const broad = side === (id === 0 ? -1 : 1);
    pincher.scale.setScalar(broad ? 1.09 : 0.57);
    egg(pincher, 0, 0, 0.017, 0.026, 0.021, 0.036, skin);
    for (const s of [-1, 1])
      egg(pincher, s * 0.013, 0.004, 0.054, 0.009, 0.014, 0.021, tips).rotation.y = -s * 0.361;
    for (let j = 0; j < 3; j++) {
      const leg = at(0.027 * side, 0.036, 0.022 - j * 0.032, 0, shell);
      const f = side * (0.035 + 0.031 * cos(j * 0.74)),
        k = 0.041 * (1 - j);
      rod(leg, [0, 0, 0], [f, 0.011, k], 0.009, skin);
      rod(leg, [f, 0.011, k], [f * 1.317, -0.029, k * 1.318], 0.006, soft);
      legs.push(leg);
    }
  }
  for (const side of [-1, 1]) {
    const t = side * 0.016;
    arc(
      shell,
      [
        [t, 0.067, 0.069],
        [t + 0.016 * side, 0.094, 0.101],
        [t + 0.028 * side, 0.13, 0.141],
        [t + 0.046 * side, 0.124, 0.173],
      ],
      0.0019,
      skin,
      12,
    );
    egg(shell, t + 0.046 * side, 0.124, 0.173, 0.003, 0.003, 0.003, tips, 5);
  }
  shell.scale.setScalar(id ? 0.823 : 1.129);
  const gait = (t, moving) => {
    legs.forEach((leg, i) => {
      leg.rotation.y = (moving ? 0.31 : 0.043) * sin(t * (moving ? 11.7 : 1.987) + i * 2);
    });
  };
  return { shell, gait };
}
function film() {
  const m = paint(
    'tidepool',
    384,
    384,
    (c, w, h) => {
      const r = dice(6812);
      const deep = c.createRadialGradient(182, 197, 16, 191, 191, 207);
      deep.addColorStop(0, '#157e7a');
      deep.addColorStop(0.66, '#56aaa0');
      deep.addColorStop(1, '#92cebb');
      c.fillStyle = deep;
      c.fillRect(0, 0, w, h);
      c.lineCap = 'round';
      c.strokeStyle = '#bdf9de';
      for (let i = 0; i < 810; i++) {
        const x = r() * w,
          y = r() * h,
          t = r() * 6.27;
        c.globalAlpha = 0.14 + r() * 0.3;
        c.lineWidth = 0.8 + r() * 1.7;
        c.beginPath();
        c.arc(x, y, 11 + r() * 39, t, t + 0.3 + r() * 0.7);
        c.stroke();
      }
    },
    0.133,
    { transparent: true, roughness: 0.276, opacity: 0.79, depthWrite: false },
  );
  return m;
}
function basin(a, j) {
  const [x, z] = basins[j];
  const g = a.fixed;
  const r = dice(2873 + j * 55);
  cyl(g, 1.117, 1.127, 0.004, mat('slate', 0x869c88), x, H + 0.003, z, 28);
  cyl(g, 1.104, 1.114, 0.003, film(), x, H + 0.017, z, 28);
  for (let i = 0; i < 41; i++) {
    const t = (i * tau) / 41,
      w = 0.913 + r() * 0.217;
    const u = x + w * cos(t),
      v = z + w * sin(t);
    if (j === 1 && v < z - 0.76 && abs(u - x) < 0.377) continue;
    if (
      basins.some(
        ([x2, z2], i) =>
          i !== j && abs(sin(t - atan2(z2 - z, x2 - x))) < 0.26 && cos(t - atan2(z2 - z, x2 - x)) > 0.9,
      )
    )
      continue;
    egg(
      g,
      u,
      H + 0.041,
      v,
      0.058 + r() * 0.111,
      0.043 + r() * 0.077,
      0.081 + r() * 0.176,
      mat('stone', [0x869782, 0xae9074, 0x7b7867][i % 3]),
      6,
    );
    if (i % 5 === 1) rushes(a, u, v, 0.126 + 0.136 * r(), 6, H + 0.041, false);
  }
  for (let i = 0; i < 13; i++) {
    const t = r() * tau,
      u = x + 0.808 * cos(t),
      v = z + 0.771 * sin(t);
    if (i % 3 === 0) {
      const star = at(u, H + 0.018, v, r() * tau, g);
      for (let s = 0; s < 5; s++)
        egg(
          star,
          0.059 * sin((s * tau) / 5),
          0,
          0.059 * cos((s * tau) / 5),
          0.023,
          0.022,
          0.071,
          flat(0xd16d38),
          6,
        ).rotation.y = (s * tau) / 5;
    } else egg(g, u, H + 0.018, v, 0.024, 0.018, 0.066, flat(0x314444), 7).rotation.y = t;
  }
  const house = at(x, H + 0.026, z, 0, a.live);
  const shell = conch(house, j);
  shade(house, 0, -0.003, 0, 0.381, 0.307);
  const canopy = at(x, H, z, 0, a.live);

  // Turning a short paddle turns the whole reed hood.
  const n = 10;
  const braid = mat('cane', 0xdbbb7b, {
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    opacity: 0.932,
  });
  for (let k = 0; k < n; k++) {
    const t = (k / n - 0.5) * PI * 0.627,
      v = ((k + 1) / n - 0.5) * PI * 0.627;
    const r = 0.427;
    const h = (t) => 0.322 + r * cos(t);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [r * sin(t), h(t), 0.173, r * sin(v), h(v), 0.173, r * sin(t), h(t), 1, r * sin(v), h(v), 1],
        3,
      ),
    );
    geometry.setAttribute(
      'uv',
      new T.Float32BufferAttribute([k * 0.216, 0, (k + 1) * 0.216, 0, k * 0.216, 4, (k + 1) * 0.216, 4], 2),
    );
    geometry.setIndex([0, 2, 1, 1, 2, 3]);
    geometry.computeVertexNormals();
    mesh(canopy, geometry, braid);
  }
  for (const s of [-1, 1]) {
    rod(canopy, [s * 0.352, 0.541, 0.14], [s * 0.352, 0.541, 1], 0.011, line());
    rod(canopy, [s * 0.353, 0.544, 0.151], [s * 0.352, 0, 0.151], 0.014, cedar());
  }
  join(canopy);
  const [u, v] = paddle(j);
  const handle = at(u, H, v, 0, a.live);
  cyl(g, 0.091, 0.142, 0.141, cedar(), u, H, v);
  ring(g, u, H + 0.147, v, 0.091, 0.019, brass(), true);
  box(handle, 0.047, 0.062, 0.252, redPaddle(j), 0, 0.163, 0.082);
  box(handle, 0.085, 0.058, 0.088, redPaddle(j), 0, 0.166, 0.207);
  join(handle);
  const path = at(x, H + 0.003, z, 0, g);
  const [tx, tz] = basins[(j + 1) % 3];
  path.rotation.y = atan2(tx - x, tz - z);
  const length = hypot(tx - x, tz - z);
  box(path, 0.564, 0.008, length - 1.579, mat('slate', 0x578481), 0, 0.003, length * 0.5);
  box(path, 0.514, 0.004, length - 1.619, film(), 0, 0.012, length * 0.5);
  for (const s of [-1, 1])
    for (let i = 0; i < 10; i++) {
      const v = 1.054 + (i * (length - 2.108)) / 9;
      egg(path, s * 0.309, 0.024, v, 0.061, 0.05, 0.118, mat('stone', 0x95856a), 6);
    }
  function shift(dt, reset) {
    braid.opacity = a.reef?.watch && a.reef.busy ? 0.402 : 0.932;
    const k = opening(a.s.hoods, j),
      [u, v] = basins[k];
    const angle = atan2(u - x, v - z);
    const turn = angle - canopy.rotation.y;
    canopy.rotation.y = reset ? angle : canopy.rotation.y + atan2(sin(turn), cos(turn)) * min(1, dt * 7.614);
    canopy.scale.z = hypot(u - x, v - z) * 0.501;
    handle.rotation.y = canopy.rotation.y;
    house.visible = j !== 1 || a.s.loose;
  }
  return { house, shell, shift };
}
function redPaddle(j) {
  return flat([0xb44b30, 0xd8a340, 0x407575][j]);
}
export function reef(a) {
  outcrop(a);
  const pools = basins.map((_, j) => basin(a, j));
  const crabs = [hermit(a.live, 0), hermit(a.live, 1)];
  const spare = conch(at(26.115, H + 0.006, 16.834, PI * 0.43, a.live), 1);
  const walk = { busy: false, clock: 0, pause: 0, focus: -1, watch: null };
  a.reef = walk;
  a.reset(() => {
    walk.busy = false;
    walk.pause = 0;
    walk.focus = -1;
    walk.watch = null;
  });
  a.on((dt, t, reset) => {
    const { s } = a;
    if (!reset && Math.abs(a.x - 26) > 35 && !walk.busy) {
      for (const q of crabs) q.shell.visible = false;
      for (const p of pools) p.house.visible = false;
      return;
    }
    spare.visible = !s.loose;
    for (const p of pools) p.shift(dt, reset);
    if (s.loose) {
      walk.slide = reset ? 1 : min(1, (walk.slide ?? 1) + dt * 0.94);
      const f = walk.slide * walk.slide * (3 - 2 * walk.slide);
      const q = pools[1].house;
      q.position.z = 16.834 + (18.619 - 16.834) * f;
      q.rotation.x = (1 - f) * 2 * PI;
    } else {
      walk.slide = 0;
      pools[1].house.position.z = 18.619;
      pools[1].house.rotation.x = 0;
    }
    const ready = s.loose && s.gilly >= 2 && s.crabs < 5;
    if (!walk.busy && ready && !reset) {
      const attempt = vacancy(s.crabs, s.hoods);
      const space =
        attempt &&
        [attempt.source, attempt.target].every((i) => hypot(a.x - basins[i][0], a.z - basins[i][1]) > 1.021);
      walk.pause = space && !a.talking?.() && a.p.speed < 0.131 ? walk.pause + dt : 0;
      if (walk.pause > 0.766) {
        walk.busy = attempt;
        walk.clock = 0;
      }
    }
    if (walk.busy) walk.clock += dt;
    const k = walk.busy ? clamp(walk.clock / 4.734) : 0;
    for (let i = 0; i < 2; i++) {
      const { shell, gait } = crabs[i];
      const move = walk.busy && walk.busy.id === i;
      const j = tenants[s.crabs][i];
      const [x, z] = basins[j];
      const { house } = pools[j];
      const [u, v] = footprint(j, 0.762);
      const toward = atan2(u - x, v - z);
      const awake = walk.focus === j || hypot(a.x - x, a.z - z) > 0.837 ? 0.923 : 0.08;
      const emerge = awake + 0.071 * sin(t * 1.012 + i);
      const rest = toward + 0.28 * sin(t * 0.726 + 2.431 * i);
      house.rotation.y = rest;
      shell.visible = true;
      if (move) {
        const [dx, dz] = basins[walk.busy.target],
          dir = atan2(dx - x, dz - z),
          f = k * k * (3 - 2 * k);
        shell.position.set(x + (dx - x) * f, H + 0.024 + 0.006 * sin(k * 87), z + (dz - z) * f);
        shell.rotation.y = dir;
        house.rotation.y = dir;
        pools[walk.busy.target].house.rotation.y = dir;
      } else {
        const step = (j * 0.027 + 0.116) * emerge;
        shell.rotation.y = rest;
        shell.position.set(x + sin(rest) * step, H + 0.014 * emerge + 0.023, z + cos(rest) * step);
      }
      gait(t, move);
    }
    if (walk.busy && k >= 1) {
      if (s.crabs === 0) s.first = walk.busy.id + 1;
      s.crabs = walk.busy.next;
      walk.busy = false;
      walk.pause = 0;
      a.save();
    }
  });
}

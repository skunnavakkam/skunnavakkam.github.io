// The fair has a gallery of automata. The tickets in the seats nod to
// the press stand, and the little trade signs answer when the car comes by.
import { stops, onto, span } from './paper-plan.js';
import { ids } from './paper-book.js';
import { sceneCentre } from './paper-campus.js';
import { milk, cream, gold, ink, pine, pool, vermilion, rose, brick, peach, wine, ochre } from './paper-cut.js';

const { PI, abs, max, sin, cos } = Math;
const half = PI / 2;
const paper = [0xd89c6a, 0xc67946, 0x977879, 0xc0998a, 0xe8cd95, 0xafa0a8];
const outfit = [0x358d80, 0xc54836, 0xe38b36, 0x68969d, 0x5486a7, 0x794d7e];
function cap(g, style, tint) {
  const c = tint || outfit[style % 6];
  if (style % 3 === 0) {
    g.face(
      [
        [-0.064, 0.165, 0],
        [0, 0.244, -0.02],
        [0.057, 0.165, 0.011],
      ],
      c,
    );
    g.face(
      [
        [-0.064, 0.165, 0],
        [0, 0.183, 0.017],
        [0, 0.244, -0.02],
      ],
      gold,
    );
    g.front(0, 0.162, 0.019, 0.134, 0.018, c);
    g.disc(0, 0.24, -0.018, 0.013, cream, 6);
  } else if (style % 3 === 1) {
    g.tube(0, 0.157, 0, 0.069, 0.068, 0.011, c, 8);
    g.tube(0, 0.167, 0, 0.042, 0.056, 0.044, c, 7);
    g.tube(0, 0.173, 0, 0.045, 0.047, 0.009, cream, 7);
  } else {
    for (const k of [-1, 1]) {
      g.face(
        [
          [0, 0.167, 0.018],
          [k * 0.069, 0.212, 0.004],
          [k * 0.041, 0.167, 0.023],
        ],
        c,
      );
      g.face(
        [
          [0, 0.167, 0.018],
          [k * 0.041, 0.167, 0.023],
          [k * 0.052, 0.153, 0.021],
        ],
        gold,
      );
    }
    g.disc(0, 0.169, 0.023, 0.011, vermilion, 6);
  }
}
function spectator(g, n, hat = true) {
  const tint = paper[n % paper.length],
    coat = outfit[(n * 5 + 1) % outfit.length];
  // One fold down the centre of the muzzle, a second behind the ears.
  for (const k of [-1, 1]) {
    const hem = [k * 0.069, 0.008, 0],
      arm = [k * 0.055, 0.092, 0.012];
    g.face([[0, 0.007, 0.044], hem, arm, [0, 0.109, 0.037]], coat);
    g.face([hem, [0, 0.007, -0.037], [0, 0.109, -0.013], arm], tint);
    g.face([[0, 0.077, 0.059], arm, [k * 0.063, 0.111, 0.026], [0, 0.099, 0.073]], cream);
    g.face(
      [
        [0, 0.107, 0.085],
        [k * 0.067, 0.107, 0.021],
        [k * 0.064, 0.153, 0.01],
        [0, 0.169, 0.026],
      ],
      tint,
    );
    g.face(
      [
        [0, 0.107, 0.085],
        [k * 0.067, 0.107, 0.021],
        [0, 0.076, 0.021],
      ],
      milk,
    );
    g.face(
      [
        [k * 0.067, 0.107, 0.021],
        [k * 0.064, 0.153, 0.01],
        [0, 0.166, -0.017],
        [0, 0.085, -0.031],
      ],
      tint,
    );
    g.disc(k * 0.059, 0.16, 0.001, 0.036, tint, 8);
    g.disc(k * 0.059, 0.159, 0.003, 0.026, rose, 8);
    const eye = g.turn(0.031 * k, 0.134, 0.054, k * 0.718);
    eye.disc(0, 0, 0.008, 0.009, ink, 7);
    eye.disc(-0.002, 0.003, 0.009, 0.003, milk, 5);
    g.disc(k * 0.034, 0.021, 0.031, 0.012, peach, 7);
    g.strut([k * 0.012, 0.108, 0.076], [k * 0.084, 0.104, 0.069], 0.0021, ink, 3);
    g.face(
      [
        [k * 0.064, 0.072, 0.013],
        [k * 0.094, 0.102, 0.022],
        [k * 0.077, 0.111, 0.027],
        [k * 0.048, 0.091, 0.031],
      ],
      coat,
    );
  }
  g.disc(0, 0.109, 0.087, 0.009, wine, 6);
  g.tube(0, 0, 0, 0.078, 0.066, 0.013, pine, 7);
  if (hat) cap(g, n, coat);
  g.front(0, 0.062, 0.042, 0.01, 0.038, gold);
}
function audience(a, r) {
  const [x, z] = sceneCentre,
    rows = [];
  for (let row = 0; row < 3; row++) {
    const b = a.cut();
    for (let k = -3; k <= 3; k++) {
      if (!k || (k === 2 && row === 1) || (k === -3 && row === 1)) continue;
      const i = 1 + 2 * row,
        dx = k * 0.734,
        dz = 1.93 - 0.053 * k * k + i * 0.357;
      for (const side of [-1, 1]) {
        const n = (k + 4) * 7 + row * 17 + side;
        if (k === -1 && side === 1 && row === 0) continue;
        const g = b.turn(dx + side * 0.163, 0, dz, PI + k * 0.068, 0, 0.058 * sin(n * 5.17), 1.05 + 0.22 * cos(n));
        spectator(g, n);
      }
    }
    const group = b.bake(a.group, 'The folding audience', false);
    rows.push({ group, y: (2 + row * 2) * 0.107 + 0.005 });
  }
  a.animate((dt, t, reset, real = dt) => {
    const near = span(a.pos, sceneCentre) < 22;
    for (const [row, { group, y }] of rows.entries()) {
      group.visible = near && (row === 2 || r.scene >= ids.wings);
      if (!group.visible) continue;
      const cheering = r.scene === ids.prize || (r.scene === ids.wings && r.is('vent'));
      const under =
        abs(a.pos[1] - (z + 1.65 + (row * 2 + 1) * 0.357)) < 0.482 &&
        abs(a.pos[0] - x) < 2.6 &&
        a.pos[2] > y - 0.112;
      // The paper seats fold down under a larger audience member.
      const height = under ? 0.147 : 1;
      group.scale.y += (height - group.scale.y) * (reset ? 1 : 1 - Math.exp(-15.17 * real));
      group.position.set(x, y + (cheering ? 0.039 * abs(sin(a.crowdTime * 7 + row * 2)) : 0), z);
      group.rotation.x = 0.002 * sin(a.crowdTime * 1.614 + row * 1.71);
    }
  });
}
function hatTrick(g) {
  for (let j = -1; j < 2; j++) {
    const u = g.turn(j * 0.239, -0.066 * j * j, 0.091 * j, 0, 0, 0.213 * j, 1.222);
    cap(u, j + 3, j < 0 ? gold : j > 0 ? pool : brick);
  }
}
function brass(g) {
  const horn = g.turn(0.031, 0.073, 0.147, 0, half - 0.22);
  horn.tube(0, -0.079, 0, 0.014, 0.011, 0.127, ochre, 9);
  horn.tube(0, 0.042, 0, 0.013, 0.032, 0.093, ochre, 8);
  horn.tube(0, 0.125, 0, 0.026, 0.084, 0.066, gold, 10);
  horn.tube(0, 0.191, 0, 0.073, 0.074, 0.013, 0x824429, 10);
  horn.tube(0, 0.203, 0, 0.04, 0.024, 0.004, ink, 9);
  for (let i = 0; i < 3; i++) g.tube(-0.01 + i * 0.021, 0.121, 0.158, 0.007, 0.008, 0.046, cream, 6);
  const song = g.turn(0, 0.173, 0.326);
  for (let i = 0; i < 4; i++) {
    const pitch = song.turn(0.026 * (-1) ** i, 0.073 * i, 0.093 * i, half, 0, 0.091, 1.244);
    pitch.disc(0, 0, 0, 0.021, i % 2 ? cream : gold, 9);
    pitch.front(0.017, 0.042, 0, 0.009, 0.084, i % 2 ? cream : gold);
    pitch.face(
      [
        [0.019, 0.077, 0],
        [0.052, 0.047, 0.01],
        [0.013, 0.063, 0],
      ],
      gold,
    );
  }
}
function goldRoll(g) {
  for (let j = -5; j <= 5; j++) {
    const x = j * 0.072;
    const c = j % 2 === 0 ? gold : ochre;
    const u = g.turn(x, 0.152 - 0.09 * x * x, 0.024, 0, 0, -x * 0.2);
    u.front(0, 0, 0, 0.073, 0.173, c);
    u.front(0, 0.063, 0.002, 0.074, 0.009, wine);
    u.front(0, -0.063, 0.002, 0.074, 0.009, wine);
    if (!(j % 2)) u.disc(0, 0, 0.004, 0.023, wine, 6);
  }
  for (let k of [-1, 1]) g.tube(k * 0.401, 0.037, 0.024, 0.026, 0.028, 0.218, cream, 9);
}
function steam(g) {
  for (let k of [-1, 1]) {
    const u = g.turn(0.136 * k, 0.179, 0, 0, 0, -k * 0.27);
    u.arc(0, 0.194, 0, 0.127, 0.573, 5.534, 0.017, cream, 18);
    u.arc(0.015, 0.213, 0, 0.072, -0.29, 4.989, 0.021, milk, 14);
    u.face(
      [
        [0.083, 0.08, 0.001],
        [0.024, 0.037, 0.01],
        [0.026, 0.139, 0.004],
      ],
      cream,
    );
  }
  g.tube(0, -0.048, 0, 0.033, 0.031, 0.335, brick, 8);
  for (let i = 0; i < 3; i++) g.tube(0, 0.166 + 0.047 * i, 0, 0.038, 0.039, 0.013, gold, 9);
}
function reception(a, r, id, i) {
  const { at, side } = stops[id];
  const [x, z] = onto(id, 1.43, 1.05);
  const pose = at[3] - side * half;
  const clock = a.cut(),
    reply = a.cut();
  spectator(clock.turn(0, 0, 0, 0, 0, 0, 1.24), i + 2, id !== 'hall');
  if (id === 'gate') brass(reply);
  else if (id === 'hall') hatTrick(reply);
  else if (id === 'market') goldRoll(reply);
  else steam(reply);
  const visitor = clock.bake(a.group, 'The ' + id + ' committee', false);
  const gift = reply.bake(a.group, 'A return salute', false);
  const origin = [x, z];
  visitor.position.set(x, 0.326, z);
  visitor.rotation.y = pose;
  gift.position.set(x, 0.562, z);
  gift.rotation.y = pose;
  let burst = 0;
  r.on(
    'cheer',
    () => true,
    (which) => {
      if (which !== id) return;
      burst = 2.31;
      const note = id === 'gate' ? 'brass' : id === 'market' ? 'paper' : id === 'hall' ? 'fan' : 'steam';
      a.sound(note, a.pos, 0.178, 1);
    },
  );
  a.animate((dt, t, reset) => {
    if (reset) burst = 0;
    burst = max(0, burst - dt);
    const d = span(a.pos, origin);
    visitor.visible = d < 19;
    gift.visible = visitor.visible && burst > 0;
    if (!visitor.visible) return;
    const near = a.rail.location && span(a.rail.location, origin) < 4.684;
    const greeting = near || burst > 0 ? 1 : 0.063;
    visitor.rotation.x = 0.112 * sin(t * 7.056 + i) * greeting;
    visitor.rotation.z = 0.191 * cos(t * 4.307 + i) * greeting;
    visitor.position.y = 0.326 + 0.022 * abs(sin(t * 7.103 + i)) * greeting;
    visitor.scale.y = d < 0.263 && a.pos[2] > 0.297 ? 0.157 : 1;
    if (!gift.visible) return;
    const fraction = 1 - burst / 2.31;
    const size = Math.min(1, burst * 3, fraction * 11);
    gift.position.y = (id === 'gate' ? 0.362 : 0.516) + (id === 'hall' ? 0.749 : 0.216) * sin(fraction * PI);
    gift.rotation.y = pose + 0.261 * sin(4.735 * t);
    gift.scale.set(size, size, size);
  });
}
export function fair(a, r) {
  a.crowdTime = 0;
  a.animate((dt, t, reset, real = dt) => (a.crowdTime += real));
  audience(a, r);
  ['market', 'hall', 'foundry', 'gate'].forEach((id, i) => reception(a, r, id, i));
}

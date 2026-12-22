import {
  T,
  at,
  mesh,
  box,
  rod,
  mat,
  brass,
  copper,
  iron,
  trim,
  luminous,
  ring,
  disc,
  wheel,
  tube,
  post,
  tablet,
  textPlate,
  sprig,
  vase,
  lantern,
  scroll,
  cabinet,
  sideTable,
  easel,
} from './annex-art.js';
import { counter, lever } from './annex-rooms.js';
import { cutKey, stamps, platen, pressStop } from './annex-rainlogic.js';
import { chime, clack } from './sound.js';
import { dialog } from './hud.js';
const { PI, sin, cos, atan2, min, hypot } = Math;

function mouse(g) {
  const a = at(0, 0, 0.239, 0, g);
  function cap(x, y, z, w, d, h, m) {
    const p = mesh(a, new T.SphereGeometry(1, 16, 9), m, x, y, z);
    p.scale.set(w, d, h);
    return p;
  }
  cap(0, -0.037, 0, 0.098, 0.156, 0.079, brass());
  cap(0, 0.078, 0.021, 0.078, 0.108, 0.066, copper());
  for (const s of [-1, 1]) {
    disc(a, s * 0.072, 0.079, 0.076, 0.053, 0.026, brass());
    disc(a, s * 0.072, 0.079, 0.096, 0.041, 0.01, copper());
    cap(s * 0.036, 0.128, 0.069, 0.017, 0.017, 0.013, iron());
    for (const j of [-1, 1])
      rod(a, [0.021 * s, 0.154, 0.039], [s * 0.118, 0.147 + 0.023 * j, 0.055], 0.004, brass());
  }
  cap(0, 0.183, 0.027, 0.024, 0.021, 0.022, iron());
  rod(a, [0, -0.153, 0], [-0.066, -0.26, 0], 0.009, brass());
  rod(a, [-0.066, -0.26, 0], [0.021, -0.301, 0], 0.009, brass());
  wheel(a, 0, -0.063, 0.09, 0.065, iron());
  return a;
}

const xy = (n) => [((n % 6) - 2.5) * 0.589, 2.407 - (Math.floor(n / 6) - 3) * 0.485];
const tints = [0xaef9d7, 0xff9a64, 0x8fcdfa];
function board(r) {
  const g = at(0, 0, 5.197, PI, r.fixed);
  const q = at(0, 0, 5.197, PI, r.live);
  box(g, 4.151, 3.469, 0.213, trim(), 0, 0.121, -0.177);
  box(g, 3.816, 3.361, 0.159, mat('slate', 0x25383a), 0, 0.245, -0.043);
  r.block(0, 5.347, 4.216, 0.493, 3.626);
  for (const s of [-1, 1]) {
    post(g, s * 2.004, 0.036, 0, 3.691, 0.168, brass());
    box(g, 4.216, 0.094, 0.356, brass(), 0, s < 0 ? 0.166 : 3.62, -0.037);
    wheel(g, s * 2.367, 1.111, -0.016, 0.378, brass());
    rod(g, [s * 2.373, 1.111, -0.118], [s * 2.373, 0.557, -0.118], 0.109, iron());
  }
  for (let i = 1; i < 6; i++) rod(g, [-1.681, xy(i * 6)[1], 0.053], [1.681, xy(i * 6)[1], 0.053], 0.011, brass());
  for (let i = 0; i < 6; i++) rod(g, [xy(i)[0], 1.314, 0.053], [xy(i)[0], 3.477, 0.053], 0.011, brass());
  const switches = [];
  for (let n = 6; n < 36; n++) {
    const [x, y] = xy(n);
    disc(g, x, y, 0.063, 0.043, 0.025, brass());
    if (!stamps.includes(n)) continue;
    for (let k = 0; k < 6; k++) {
      disc(g, x + 0.119 * sin((k * PI) / 3), y + 0.119 * cos((k * PI) / 3), 0.082, 0.073, 0.024, copper());
    }
    ring(g, x, y, 0.087, 0.124, 0.014, brass());
    switches.push(disc(q, x, y, 0.103, 0.086, 0.047, iron()));
  }
  textPlate(g, ...xy(platen), 0.122, 'In', 0.448, 0.234, 0, 'paper');
  textPlate(g, ...xy(pressStop), 0.122, 'Out', 0.484, 0.24);
  const rings = [],
    route = [];
  for (let i = 0; i < 24; i++) {
    const j = Math.floor(i / 8),
      ink = luminous(tints[j], 0.631);
    const strip = box(q, 0.029, 0.589, 0.023, ink, 0, 0, 0.157 + 0.019 * j);
    route.push(strip);
    if (i % 8 === 7) rings.push(ring(q, 0, 0, 0.179, 0.103, 0.012, ink));
  }
  const rider = mouse(q);
  const power = luminous(0x81f4d8, 1.383),
    idle = luminous(0xffae54, 0.872);
  return (plan, progress) => {
    const { path } = plan;
    for (const [i, strip] of route.entries()) {
      strip.visible = i + 1 < path.length;
      if (!strip.visible) continue;
      const [x, y] = xy(path[i]),
        [u, v] = xy(path[i + 1]);
      strip.position.x = x;
      strip.position.y = y;
      strip.rotation.z = -atan2(u - x, v - y);
      strip.scale.y = hypot(u - x, v - y) / 0.589;
    }
    for (const [i, node] of rings.entries()) {
      const n = path[8 * (i + 1)];
      node.visible = n !== undefined;
      if (node.visible) [node.position.x, node.position.y] = xy(n);
    }
    const k = progress === null ? 0 : min(path.length - 1, progress);
    const step = Math.floor(k);
    const [x, y] = xy(path[step]),
      [u, v] = xy(path[step + 1] ?? path[step]);
    rider.position.x = x + (u - x) * (k - step);
    rider.position.y = y + (v - y) * (k - step);
    rider.rotation.z = -atan2(u - x, v - y);
    for (const [i, bulb] of switches.entries()) {
      const time = path.indexOf(stamps[i]);
      bulb.material = time > 0 && k >= time ? power : idle;
    }
  };
}

export function copyDesk(r) {
  const g = r.fixed,
    picture = board(r);
  let plan,
    progress = null;
  const desk = counter(r, 0, 1.542, 7.621, 0.749, 0.684, PI);
  const pointers = [];
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.901;
    disc(desk, x, 0.467, 0.351, 0.231, 0.067, brass());
    disc(desk, x, 0.467, 0.407, 0.211, 0.047, iron());
    const letter = 'ABCDEFGH'[i];
    textPlate(desk, x, 0.157, 0.382, letter, 0.244, 0.143, 0, 'paper');
    const pivot = at(-x, 0.467, 1.104, PI, r.live);
    const m = luminous(0xfbe4b1, 0.733);
    rod(pivot, [0, -0.143, 0], [0, 0.146, 0], 0.019, m);
    for (const side of [-1, 1]) rod(pivot, [0, 0.14, 0], [side * 0.075, 0.051, 0], 0.021, m);
    pointers.push(pivot);
    const head = wheel(desk, x, 0.766, 0, 0.241, brass());
    head.rotation.x = PI / 2;
    r.action(
      -x,
      0.564,
      1.074,
      () =>
        r.s.reverse || progress !== null
          ? null
          : 'Turn ' + letter + ' · ' + ['Up', 'Right', 'Down', 'Left'][r.s.tape[i]],
      () => {
        clack(0.681);
        r.s.tape[i] = (r.s.tape[i] + 1) % 4;
        plan = cutKey(r.s.tape);
        r.save();
      },
      { radius: 0.941 },
    );
  }
  const tray = sideTable(g, -4.582, 4.252, 1.509, 0.648, 0.818);
  r.block(-4.582, 4.252, 1.516, 0.819, 0.65);
  lantern(tray, -0.469, 0.653, 0.074, 0.954);
  for (let i = 0; i < 4; i++) scroll(tray, -0.119 + i * 0.207, 0.652, 0, 0.102, 0.588);
  r.action(-4.481, 0.746, 3.779, 'Inspect the rejected labels', () =>
    r.say([
      ['A thick sheaf', 'Two dozen arrows. Every one points east.'],
      ['On the wrapper', 'I did order lefts, Wick. See the beautiful pencil mark beside West.'],
      ['Wick’s note', 'Yes. On the back of the order form.'],
    ]),
  );
  lever(
    r,
    0,
    -0.718,
    () => (progress === null ? 'Wind the cutter' : 'Stop the cutter'),
    () => r.s.reverse || progress !== null,
    () => {
      progress = progress === null ? 0 : null;
    },
    { name: 'Cut', condition: () => !r.s.reverse, yaw: PI },
  );
  const lamps = [];
  const indicator = at(0, 0, 5.037, PI, g);
  for (const [i, label] of ['Face', 'Back', 'Face'].entries()) {
    const y = 2.833 - 0.432 * i;
    tablet(indicator, -2.993, y, 0.062, label, 0.891);
    const lens = disc(r.live, 2.326, y, 4.986, 0.101, 0.066, brass());
    lamps.push(lens);
  }
  tube(indicator, [-3.317, 1.303, 0], [-3.317, 3.006, 0], 0.046);
  tube(indicator, [-3.317, 2.98, 0], [-2.04, 2.98, 0], 0.046);
  const inks = tints.map((n) => luminous(n, 1.043));
  const dull = iron();
  r.animate((dt, t, reset) => {
    if (reset) {
      plan = cutKey(r.s.tape);
      progress = null;
    }
    for (const [i, p] of pointers.entries()) {
      const a = (-r.s.tape[i] * PI) / 2 - p.rotation.z;
      p.rotation.z += atan2(sin(a), cos(a)) * (1 - Math.exp(-dt * 18));
    }
    if (progress !== null && !dialog.open) {
      const before = Math.floor(progress);
      progress += dt * 3.88;
      if (before < Math.floor(progress) && stamps.includes(plan.path[Math.floor(progress)]))
        chime(plan.punched.indexOf(plan.path[Math.floor(progress)]));
      if (progress >= plan.path.length) {
        progress = null;
        if (plan.ready)
          r.mark('reverse', [
            ['The cutter', 'Five teeth drop into a little key. On the underside, the arrow points west.'],
            ['Wick, on the line', 'It fits! The relay is in the next room.'],
            ['You', 'Do you need twenty-four left arrows?'],
            ['Wick', 'Twenty-three. I made one out of pastry.'],
          ]);
        else
          r.toast(
            plan.wall
              ? 'The cutter meets the frame'
              : plan.path.at(-1) !== pressStop
                ? 'The cutter misses the outlet'
                : 'A tooth is missing',
            plan.punched.length + ' of five rosettes',
          );
      }
    }
    picture(plan, r.s.reverse ? 24 : progress);
    for (const [i, p] of lamps.entries())
      p.material = progress === null || Math.floor(progress / 8) === i ? inks[i] : dull;
  });
  easel(
    r,
    -2.733,
    -1.529,
    'The cutter',
    [
      [
        'A copper key',
        'Run the little mouse through all five amber rosettes and finish on Out. The brass dials turn the arrows. Read them from A to H.',
      ],
      ['First and third runs', 'A strip shows the teeth where to go. The first run is green. The third is blue.'],
      [
        'Middle run',
        'Look through the back of the strip. Every left becomes a right. The orange line follows the new arrows, still in order from A to H.',
      ],
      ['Signed by Orlo', 'The five teeth fit the lock at the relay house.'],
    ],
    1.263,
  );
  for (const side of [-1, 1]) {
    const table = cabinet(g, side * 3.409, -4.944, 2.843, 0.747, 0.786);
    r.block(side * 3.409, -4.944, 2.85, 0.786, 0.747);
    for (let i = 0; i < 3; i++) scroll(table, -0.316 + 0.233 * i, 0.751, 0.023, 0.116, 0.597);
    sprig(table, 'mug', 1.116, 0.751, 0.059, 0.144);
    vase(g, side * 5.121, -3.044, 1.973, 'fern');
    tube(g, [side * 2.409, 1.309, 5.082], [side * 3.638, 1.309, 5.082], 0.081);
    tube(g, [side * 3.638, 1.309, 5.082], [side * 3.638, 1.309, 1.733], 0.081);
    tube(g, [side * 3.638, 1.309, 1.733], [side * 3.638, 0.733, 1.733], 0.08);
  }
  r.light(0.126, 2.077, 2.901, 0xffdbac, 9.613, 6.113);
}

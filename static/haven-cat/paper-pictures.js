// Penny's prototype. Everything here happens on the roof of the cinema
// and in the same square as the tram. A thread brings the button back.
import { THREE as T, camera } from './engine.js';
import { covers, topAt, bottomAt } from './shapes.js';
import { X, Z, span, shift, mix, smooth } from './paper-plan.js';
import { cream, milk, straw, ochre, gold, brick, wine, jade, peach, ink, vermilion } from './paper-cut.js';
import { ticketWing } from './paper-wing.js';
import { roll, runwayEnd, blanket, throwSwitch, trims, trip } from './paper-button.js';
import { folds } from './paper-air.js';
import { windsock } from './paper-hills.js';
import { camp, balcony } from './paper-campus.js';

const { PI, sin, abs, max, atan2 } = Math;
const roof = 3.458,
  half = PI / 2,
  blue = 0x206c78,
  copper = 0x8d4b31;
const poster = [-5.69, 15.124, 0.814];
function roofArt(a, b) {
  const [x, z] = roll;
  const bench = b.turn(x, roof, z);
  bench.shadow(0, 0.01, 0, 3.081, 1.797);
  bench.card(0, 0.006, 0, 2.289, 0.137, 0.871, brick);
  bench.top(0, 0.145, 0, 2.24, 0.827, ink);
  a.block(x, z, 2.291, 0.872, roof + 0.145, roof);
  for (const s of [-1, 1]) {
    for (let i = -8; i <= 8; i++) {
      bench.top(i * 0.127, 0.149, 0.346 * s, 0.074, 0.048, cream);
      bench.top(i * 0.127, 0.149, 0.223 * s, 0.101, 0.142, i % 2 ? 0x9a4c3f : jade);
    }
  }
  bench.top(0, 0.151, 0, 1.998, 0.261, 0xffc362);
  for (let i = -3; i <= 3; i++) bench.top(i * 0.302, 0.153, 0, 0.197, 0.182, i === 1 ? brick : teal);
  const g = b.turn(runwayEnd[0], roof + 0.132, runwayEnd[1], runwayEnd[3]);
  for (let k of [-1, 1]) {
    g.block(k * 0.214, 0, 0, 0.042, 0.526, 0.043, teal);
    g.ball(k * 0.214, 0.527, 0, 0.06, gold, 8, 'lit');
    g.strut([0.214 * k, 0.483, 0.017], [0.219 * k, 0.024, -0.595], 0.015, copper);
    g.strut([0.214 * k, 0.491, 0.017], [0.214 * k, 0.153, 0.227], 0.016, teal);
  }
  g.card(0, 0.411, -0.208, 0.428, 0.066, 0.658, wood);
  for (let i = -1; i <= 1; i++) {
    g.top(i * 0.139, 0.48, -0.229, 0.053, 0.553, cream);
  }
  const sign = g.turn(0, 0.126, -0.47, PI);
  sign.label(0, 0, 0, 0.62, 0.152, 'BUTTON', milk, teal);
  a.block(runwayEnd[0] - 0.209, runwayEnd[1] + 0.052, 0.741, 0.503, roof + 0.641, roof);
  const wheel = b.turn(throwSwitch[0], roof, throwSwitch[1]);
  wheel.card(0, 0, 0, 0.508, 0.049, 0.477, wine);
  wheel.tube(0, 0.041, 0, 0.177, 0.161, 0.059, vermilion, 10);
  wheel.tube(0, 0.101, 0, 0.148, 0.134, 0.037, gold, 10);
  wheel.turn(0, 0.14, 0, 0, -half).label(0, 0, 0, 0.238, 0.111, 'GO', milk, wine);
  a.round(throwSwitch[0], throwSwitch[1], 0.179, roof + 0.129, roof);
  for (let i = 0; i < 3; i++) {
    const [x, z] = trims[i],
      k = i - 1;
    const plate = b.turn(x, roof, z);
    plate.card(0, 0.005, 0, 0.54, 0.064, 0.376, i === 1 ? peach : teal);
    plate.top(0, 0.071, 0, 0.473, 0.322, cream);
    if (!k) {
      for (const n of [-1, 0, 1]) {
        plate.top(0.14 * n, 0.072, 0, 0.039, 0.216, blue);
        plate.turn(0.141 * n, 0.075, 0.086, 0, -half).label(0, 0, 0, 0.104, 0.097, String(n + 2), gold, teal);
      }
    } else {
      plate.face(
        [
          [-0.167 * k, 0.076, 0.01],
          [0.211 * k, 0.076, -0.113],
          [0.129 * k, 0.076, 0.103],
        ],
        brick,
      );
      plate.face(
        [
          [-0.167 * k, 0.078, 0.01],
          [0.121 * k, 0.078, -0.083],
          [0.107 * k, 0.078, 0.042],
        ],
        peach,
      );
    }
    a.block(x, z, 0.54, 0.377, roof + 0.067, roof);
  }
  const small = b.turn(throwSwitch[0] - 0.013, roof + 0.172, throwSwitch[1] - 0.331);
  small.tube(0, -0.169, 0, 0.096, 0.094, 0.291, straw, 9);
  for (let j = -3; j <= 3; j++) small.tube(0, 0.032 * j - 0.047, 0, 0.101, 0.102, 0.021, jade, 10);
  small.tube(0, 0.115, 0, 0.112, 0.114, 0.013, cream, 9);
  a.lamp(-6.419, 4.417, 15.507, 0.88, 2.89, 0xffcf8e);
}
const teal = 0x194a50,
  wood = 0xbb713f;
function linen(a, b) {
  const [x, z, h] = blanket;
  const g = b.turn(x, 0.014, z);
  g.shadow(0, 0.001, 0, 2.743, 2.653);
  for (let j = -5; j <= 5; j++) {
    const k = j * 0.154,
      c = j % 2 ? cream : vermilion;
    const up = abs(j) === 5 ? 0.032 : 0.021;
    g.card(k, 0.002, 0, 0.154, up, 1.672, c);
    for (const s of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        const v = 0.044 * i,
          u = 0.017 * sin(7.683 * j + i);
        g.strut([k + v, 0.017, 0.848 * s], [k + v + u, 0.006, (0.916 + 0.011 * i) * s], 0.008, c, 5);
      }
      g.top(k, up + 0.004, 0.734 * s, 0.153, 0.037, teal);
      g.top(k, up + 0.004, 0.681 * s, 0.153, 0.013, gold);
    }
  }
  const pocket = g.turn(0.592, 0.043, 0.521, -0.152);
  pocket.top(0, 0.008, 0, 0.441, 0.337, brick);
  pocket.top(0, 0.011, 0, 0.402, 0.308, copper);
  pocket.face(
    [
      [-0.188, 0.014, -0.129],
      [0.209, 0.014, -0.129],
      [0, 0.059, 0.134],
    ],
    peach,
  );
  pocket.turn(0, 0.044, 0.014, 0, -half).label(0, 0, 0, 0.239, 0.066, 'FOLD', gold, brick);
  a.block(x, z, 1.673, 1.681, h);
  a.lamp(x + 0.148, 1.436, z - 0.332, 1.286, 2.918, 0xffb669);
}
function button(a, parent) {
  const b = a.cut();
  b.tube(0, 0.044, 0, 0.137, 0.139, 0.048, ochre, 11);
  b.tube(0, 0.093, 0, 0.147, 0.133, 0.034, cream, 11);
  b.tube(0, 0.127, 0, 0.107, 0.118, 0.018, 0xc87231, 11);
  for (let i = 0; i < 4; i++) {
    const sub = b.turn(0, 0, 0, i * half);
    sub.tube(0, 0.144, 0.061, 0.023, 0.021, 0.008, ink, 8);
  }
  for (const k of [-1, 1]) b.strut([0.058 * k, 0.156, 0], [0, 0.159, 0.058 * k], 0.013, milk, 5);
  return b.bake(parent, 'The first passenger');
}
function move(m, [x, z, h, yaw, speed = 0, sink = 0, bank = 0]) {
  m.position.set(x, h, z);
  m.rotation.set(speed ? atan2(sink, speed) * 0.737 : 0, yaw, bank * 0.68, 'YXZ');
}
function railLesson(a, r) {
  const g = a.plate;
  roofArt(a, g);
  linen(a, g);
  const model = ticketWing(a, a.group),
    metal = button(a, model.cradle);
  model.cradle.scale.setScalar(0.518);
  const wire = new T.Line(
    new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]),
    new T.LineBasicMaterial({ color: 0xffc569, transparent: true, opacity: 0.496 }),
  );
  wire.frustumCulled = false;
  wire.visible = false;
  a.group.add(wire);
  const position = wire.geometry.attributes.position;
  position.setXYZ(0, throwSwitch[0], roof + 0.31, throwSwitch[1] - 0.331);
  const bar = a.cut();
  bar.tube(0, 0, 0, 0.042, 0.041, 0.027, brick, 8);
  bar.tube(0, 0.026, 0, 0.029, 0.031, 0.013, gold, 7);
  const notch = bar.bake(a.group, 'Balance point');
  let shot = null,
    track = null;
  const near = () => {
    const p = a.pos;
    return (
      (r.is('trim') || r.is('button') || r.is('done')) &&
      p[0] > -9.223 &&
      p[0] < -5.776 &&
      p[1] > 14.317 &&
      p[1] < 17.471 &&
      abs(p[2] - roof) < 0.724
    );
  };
  const view = () => a.study([-7.586, 17.476, 5.361], [-7.517, 15.746, 3.517], 4.114, near, 51);
  function release() {
    if (a.device === watch) a.stop(watch);
    if (a.rideShot === shot) a.rideShot = null;
  }
  const watch = {
    clear: release,
    key(code) {
      release();
      return code === 'Space' || code === 'KeyE';
    },
    drag(dx, dy) {
      if (dx || dy) release();
    },
    move(axes) {
      if (abs(axes.x) + abs(axes.z) > 0.148) release();
    },
  };
  function rest() {
    const { paperWing, notch } = a.s;
    const folded = (paperWing & 1) | 2 | ((paperWing & 2) << 1);
    model.set(folded);
    metal.position.z = (notch - 1) * 0.249;
  }
  function launch() {
    if (track || a.device) return;
    const rat = a.p.form === 'rat';
    const result = trip(a.s.paperWing, a.s.notch, rat);
    const { steps } = result;
    // A stopped tram or a projecting awning is a real obstacle.
    for (let i = 6; i < steps.length; i++) {
      const [u, v, h] = steps[i],
        x = u + X,
        z = v + Z;
      if (h < 0.117 && span([u, v], blanket) < 1.389) break;
      const hit = a.solids.find((c) => covers(c, x, z) && topAt(c, x, z) > h && bottomAt(c, x, z) < h + 0.014);
      if (!hit) continue;
      result.win = false;
      steps.length = i;
      break;
    }
    track = { ...result, elapsed: 0, rat };
    const eye = new T.Vector3(X - 0.983, 11.816, Z + 19.877);
    const focus = new T.Vector3(X - 0.653, 1.121, Z + 14.526);
    shot = { eye, focus, fov: camera.aspect < 0.92 ? 99 : 59, wide: true };
    if (camera.aspect < 0.92) {
      eye.set(X - 9.873, 10.923, Z + 16.614);
      focus.set(X - 1.426, 0.994, Z + 14.016);
    }
    a.play(watch);
    a.rideShot = shot;
    a.sound('paper', roll, 0.231);
  }
  function display(dt) {
    const { steps, rat, win } = track;
    const last = steps.at(-1),
      elapsed = (track.elapsed += dt);
    const when = (elapsed - 0.395) * 60;
    if (when < 0) {
      const start = shift(roll, 0, 0, 0.083),
        u = smooth(elapsed / 0.395);
      move(model.cradle, [...start.slice(0, 3).map((n, i) => mix(n, runwayEnd[i], u)), mix(PI, runwayEnd[3], u)]);
      return;
    }
    const i = Math.floor(when),
      u = when - i;
    if (i < steps.length - 1) {
      const p = steps[i].map((n, j) => mix(n, steps[i + 1][j], u));
      p[2] = max(0.109, p[2]);
      move(model.cradle, p);
      position.setXYZ(1, p[0], p[2], p[1]);
      position.needsUpdate = true;
      wire.visible = true;
      return;
    }
    const [x, z, h, yaw] = last;
    const rest = (when - steps.length) / 60;
    if (!track.down) {
      track.down = true;
      a.sound('point', a.pos, 0.116, win ? 1.512 : 0.931);
    }
    const y = max(0.083, h) + 0.174 * max(0, 1 - rest * 3) * sin(max(0, rest) * PI * 3);
    if (rest < 0.817) {
      move(model.cradle, [x, z, y, yaw]);
      return;
    }
    wire.visible = false;
    if (win && r.is('trim')) {
      release();
      track = null;
      r.s.nudge = rat;
      r.next('trim');
      return;
    }
    const k = smooth((rest - 0.817) / 0.633);
    const pull = [
      mix(x, roll[0], k),
      mix(z, roll[1], k),
      mix(y, roll[2] + 0.083, k) + 2.51 * sin(PI * k),
      mix(yaw, PI, k),
    ];
    move(model.cradle, pull);
    if (k >= 1) {
      release();
      track = null;
      view();
    }
  }
  a.animate((dt, t, reset) => {
    if (reset) {
      release();
      track = null;
      wire.visible = false;
    }
    notch.position.set(trims[1][0] + (a.s.notch - 1) * 0.14, trims[1][2] + 0.02, trims[1][1] - 0.036);
    rest();
    if (track) return display(dt);
    if (r.is('retrieve')) {
      const { steps } = trip(a.s.paperWing, a.s.notch, a.s.nudge),
        last = steps.at(-1);
      move(model.cradle, span(last, blanket) < 1 ? [last[0], last[1], 0.091, last[3]] : [...blanket, 1.718]);
    } else move(model.cradle, [roll[0], roll[1], roll[2] + 0.084, PI]);
  });
  a.actor({ stop: release });
  r.inspect(
    'strip',
    roll,
    'Inspect the test strip',
    [
      [
        'You',
        'Three slots for the button. Two wings, each with a crease that can go flat. A length of cotton wound round a reel.',
      ],
      ['You', 'There’s a little path worn in the paint between here and the edge.'],
    ],
    { radius: 1.47, eye: view },
  );
  r.talk(
    'button',
    'Penny',
    'Ask for a demonstration',
    () => {
      r.next(
        'button',
        [
          ['Penny', 'Dad’s brass coat button. It can sit near the nose or further back.'],
          ['Penny', 'I was aiming for the striped blanket in the square. Here. Watch.'],
        ],
        launch,
      );
    },
    { radius: 1.336 },
  );
  for (let i = 0; i < 3; i++) {
    const k = i === 2 ? 2 : 1;
    const label = () =>
      i === 1
        ? 'Slide the brass button'
        : (a.s.paperWing & k ? 'Flatten ' : 'Lift ') + (i === 2 ? 'the right fold' : 'the left fold');
    r.near(
      () => !track && (r.is('trim') || r.is('done')),
      trims[i],
      label,
      () => {
        if (i === 1) a.s.notch = (a.s.notch + 1) % 3;
        else a.s.paperWing ^= k;
        a.sound(i === 1 ? 'point' : 'paper', roll, 0.174);
        view();
        a.ctx.save();
      },
      { radius: 0.719 },
    );
  }
  r.near(
    () => !track && (r.is('trim') || r.is('done')),
    throwSwitch,
    () => (a.p.form === 'rat' ? 'Nudge the glider' : 'Bat the glider'),
    launch,
    { radius: 0.867 },
  );
  const at = () => [model.cradle.position.x, model.cradle.position.z, 0.149];
  r.inspect(
    'retrieve',
    at,
    'Look under the button',
    [
      [
        'You',
        'A pair of fastening holes and a tiny stitched pocket. Something inside the blanket is trying to puff up.',
      ],
    ],
    { radius: 1.091, eye: (p) => a.look(p, 0.799, 0.561, 58) },
  );
  const pocket = shift(blanket, 0.582, 0.512, 0.045);
  r.inspect(
    'secret',
    pocket,
    'Open the pocket',
    [
      ['You', 'A parachute. Very fine silk, made out of the old cinema curtain.'],
      ['In green thread', 'For Penny, to be worn whenever you are on the roof. Love, Bevel.'],
      ['You', 'I can see her now, all the way across the fair at the foot of the hills.'],
    ],
    { eye: (p) => a.look(p, 0.536, 0.421, 49) },
  );
}
export function pictures(a, r) {
  railLesson(a, r);
  r.meet('film', 'Penny', [
    ['Penny', 'Ever been to the pictures? This one was all about a pilot who’d jump off anything.'],
    [
      'Penny',
      'I went to see it eleven times. Then I asked for the bits they’d cut out. Look at the bill for Updraft.',
    ],
  ]);
  r.inspect(
    'poster',
    poster,
    'Read the flying bill',
    [
      ['The Fold', 'Danger above the city! All flying scenes photographed from the roof of this very theatre.'],
      [
        'You',
        'On the corner of the poster is a tiny pawprint in projector oil. The same print goes up the cases.',
      ],
    ],
    { eye: (p) => a.photo([-4.633, 15.517, 0.56], p, 63) },
  );
  r.meet('ramp', 'Bevel', [
    [
      'Bevel',
      'I tried the button too. About two hundred times. I think we can get a lot more than a ride out of the wind.',
    ],
    ['You', 'Why didn’t you tell her?'],
    ['Bevel', 'I wanted to be sure. Come up to Berkeley Air. We’ll show you what we’ve made.'],
  ]);
  r.inspect(
    'table',
    folds,
    'Read the test notes',
    [
      ['Penny', 'I let her have some of my tickets. She let me do the tail.'],
      [
        'Bevel',
        'Bend both creases up to float a little longer. Lay them flat for speed. The tail steadies her in a turn.',
      ],
      ['Penny', 'You do the folding. She’ll carry either of you.'],
    ],
    { radius: 1.316, eye: (q) => a.photo([19.41, -14.008, 5.784], q, 55) },
  );
  r.on('trim', 'tailor', () => r.next('tailor'));
  r.inspect(
    'feel',
    windsock,
    'Read the wind',
    [
      [
        'You',
        'The orange cloth points across the rooftops, toward the clock. Down below, scraps of cotton shoot up from a fan.',
      ],
      [
        'Penny',
        'Steer with the sides. Push forward to dive or lean back to slow down. You can fold her up any time.',
      ],
      ['Bevel', 'That fan can throw a paper ticket over the clock. It all depends what’s on board.'],
    ],
    { up: 1.338, eye: () => a.photo([22.317, -13.811, 5.247], [16.513, -11.704, 4.983], 64) },
  );
  r.on('launch', 'launch', (id) => {
    if (id === 'hill') r.next('launch');
  });
  a.animate((dt, t, reset) => {
    if (!dt || reset) return;
    if (r.is('column')) {
      const m = a.air.flight;
      if (m?.seen.includes('East') && m.peak >= 6.34) r.next('column');
    }
    if (!a.grounded) return;
    const [x, z, y] = a.pos;
    if (r.is('awning') && x >= -9.338 && x <= -4.462 && z >= 13.798 && z < 19.142 && y > 1.643) r.next('awning');
    if (r.is('hill') && x > 16.371 && z < -10.93 && y > 4.088 && y < 5.621) r.next('hill');
    if (r.is('high') && abs(x - camp[0]) < 2.324 && abs(z - camp[1]) < 2.324 && abs(y - balcony) < 0.141)
      r.next('high');
  });
}

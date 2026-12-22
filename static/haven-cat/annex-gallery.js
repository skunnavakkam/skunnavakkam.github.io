import {
  T,
  at,
  box,
  cyl,
  rod,
  turned,
  mat,
  brass,
  copper,
  iron,
  oak,
  trim,
  luminous,
  weld,
  ring,
  disc,
  wheel,
  tube,
  post,
  tablet,
  contact,
  sprig,
  lantern,
  haze,
  scroll,
  sideTable,
  easel,
} from './annex-art.js';
import { chime, clack } from './sound.js';
import { dialog } from './hud.js';
const { PI, sin, cos, hypot } = Math;
const radius = 2.25;
const angle = (i) => (i * PI) / 8;
const pin = (s) => (s.winding === 4 && !(s.pins & 1) ? -1 : s.winding === 12 && !(s.pins & 2) ? 1 : 0);
function drive(r) {
  const g = r.fixed;
  const cylinder = at(0, 0, 0, 0, g);
  turned(
    cylinder,
    0,
    0.008,
    0,
    [
      [1.206, 0],
      [1.202, 0.123],
      [0.936, 0.191],
      [0.891, 0.217],
      [0.714, 0.281],
      [0.712, 0.312],
      [0.52, 0.39],
      [0.527, 1.097],
      [0.619, 1.182],
      [0.638, 1.295],
      [0.743, 1.33],
      [0.746, 1.421],
      [0.438, 1.487],
      [0.423, 2.864],
      [0.299, 2.956],
      [0.243, 3.094],
    ],
    mat('slate', 0x48615c),
  );
  rod(cylinder, [0, 3.012, 0], [0, 4.168, 0], 0.226, copper());
  for (const [y, rad] of [
    [0.084, 1.208],
    [0.385, 0.573],
    [0.739, 0.517],
    [1.381, 0.744],
    [1.611, 0.411],
    [2.436, 0.412],
    [2.967, 0.307],
  ]) {
    ring(cylinder, 0, y, 0, rad, 0.052, brass(), true);
  }
  contact(cylinder, 0, 0, 0, 3.733, 3.722);
  r.block(0, 0, 1.678, 1.678, 3.191);
  for (const n of [-1, 1]) {
    tube(cylinder, [0.308 * n, 1.672, 0], [1.158 * n, 1.672, 0], 0.11);
    tube(cylinder, [1.158 * n, 1.672, 0], [1.158 * n, 3.24, 0], 0.11);
    for (let i = 0; i < 8; i++) ring(cylinder, 1.158 * n, 1.936 + 0.121 * i, 0, 0.128, 0.018, brass(), true);
    tube(cylinder, [1.158 * n, 3.24, 0], [4.861 * n, 3.24, 0], 0.11);
  }
  const arm = at(0, 0, 0, 0, r.live);
  const circle = wheel(arm, 0, 1.012, 0, 0.957, brass(), false);
  circle.rotation.x = PI / 2;
  rod(arm, [-0.069, 0.551, 0], [-1.763, 0.551, 0], 0.091, trim());
  rod(arm, [-0.883, 1.011, 0], [-1.729, 0.572, 0], 0.052, brass());
  post(arm, -1.738, 0, 0.114, 0.823, 0.132, brass());
  cyl(arm, 0.106, 0.165, 0.079, luminous(0xfcb14a, 0.651), -1.738, 0.919, 0);
  lantern(arm, -1.736, 0.988, 0, 0.613);
  weld(arm);
  const brace = at(0, 0.083, 0, 0, r.live);
  for (const side of [-1, 1]) {
    box(brace, 0.156, 1.027, 0.17, copper(), 0.721 * side, 0.627, 0);
    rod(brace, [0.721 * side, 1.591, 0], [0.722 * side, 1.591, 0.137], 0.093, brass());
    rod(brace, [0.721 * side, 0.674, 0], [0.722 * side, 0.674, 0.137], 0.093, brass());
  }
  weld(brace);
  const support = at(0, 0, 0, 0, r.live);
  cyl(support, 0.687, 0.687, 0.396, copper(), 0, 0, 0, 32);
  for (let i = 0; i < 19; i++) {
    const a = at(0, 0, 0, (i * 2 * PI) / 19, support);
    box(a, 0.067, 0.402, 0.068, brass(), 0.672, 0, 0);
  }
  ring(support, 0, 0.39, 0, 0.729, 0.026, brass(), true);
  weld(support);
  r.animate((dt) => {
    const s = r.s;
    arm.rotation.y = T.MathUtils.damp(arm.rotation.y, -angle(s.winding), 7.637, dt);
    brace.visible = s.coupled;
    brace.position.y = T.MathUtils.damp(brace.position.y, s.bypass ? 0.021 : 0.957 - s.winding * 0.051, 5.19, dt);
    support.position.y = brace.position.y + 1.484;
  });
}

function wicket(r, n) {
  const g = at(0, 0, n * 3.72, n < 0 ? 0 : PI, r.fixed);
  for (const sign of [-1, 1]) {
    post(g, 0.621 * sign, 0, 0.017, 1.218, 0.129, iron());
    r.block(0.621 * sign, 3.717 * n, 0.218, 1.171, 1.231);
    box(g, 0.132, 0.438, 1.214, mat('oak', 0x7c4831), 0.619 * sign, 0.079, 0);
  }
  box(g, 1.456, 0.287, 1.179, mat('deck', 0x68482f), 0, 0.177, 0);
  box(g, 1.501, 0.063, 1.241, brass(), 0, 0.439, 0);
  tablet(g, 0, 0.872, 0, n < 0 ? 'North cotter' : 'South cotter', 1.324);
  r.block(0, n * 3.718, 1.317, 1.171, 1.032, 0.178);
  const latch = at(0, 0, n * 3.718, n < 0 ? 0 : PI, r.live);
  cyl(latch, 0.114, 0.086, 0.641, brass(), 0, 0.031, 0);
  disc(latch, 0, 0.079, 0.079, 0.071, 0.079, copper());
  const light = disc(latch, 0, 0.581, 0.074, 0.093, 0.066, iron());
  const hot = luminous(0xff6043, 1.235),
    cold = iron();
  const bit = n < 0 ? 1 : 2;
  r.animate((dt) => {
    latch.position.y = T.MathUtils.damp(latch.position.y, r.s.pins & bit ? 0.576 : 0, 10, dt);
    light.material = pin(r.s) === n ? hot : cold;
  });
  r.action(
    0,
    0.097,
    n * 3.676,
    () => (pin(r.s) !== n ? null : 'Slip the cotter out'),
    () => {
      if (r.p.form !== 'rat') return;
      r.s.pins |= bit;
      r.save();
      clack(0.819);
      r.toast('The bar is free.');
    },
    { radius: 0.517, lip: 0.277, above: 0.175 },
  );
  for (const d of [-1, 1]) tube(g, [0.442 * d, 1.017, -0.164], [0.442 * d, 2.93, -0.164], 0.051);
  tube(g, [-0.442, 2.934, -0.164], [0.442, 2.934, -0.164], 0.051);
}
function race(r) {
  const g = r.fixed;
  for (const a of [radius - 0.467, radius + 0.467]) ring(g, 0, 0.026, 0, a, 0.035, brass(), true);
  const lights = [];
  for (let i = 1; i <= 16; i++) {
    const a = angle(i),
      x = -radius * cos(a),
      z = -radius * sin(a);
    const v = at(x, 0, z, -a, g);
    cyl(v, 0.213, 0.253, 0.034, iron(), 0, 0.002, 0, 12);
    const light = cyl(r.live, 0.171, 0.186, 0.017, iron(), x, 0.039, z, 12);
    for (const side of [-1, 1]) rod(v, [side * 0.084, 0.064, 0.048], [0, 0.064, -0.111], 0.017, brass());
    lights.push({ x, z, light });
  }
  const on = luminous(0x79d3bf, 0.936),
    follow = luminous(0xffb546, 0.994),
    off = iron();
  const halo = haze(r.live, 0, 0, 0, 1.221, 0xffb75d, 0.472);
  r.animate((dt, t, reset) => {
    const s = r.s;
    const wait = pin(s);
    halo.visible = false;
    for (const [i, m] of lights.entries()) {
      const aim = s.coupled && i === s.winding && !wait;
      m.light.material = i < s.winding ? on : aim ? follow : off;
      if (aim) {
        halo.visible = true;
        halo.position.set(m.x, 0.29, m.z);
      }
    }
    if (
      !s.coupled ||
      wait ||
      s.winding >= 16 ||
      s.bypass ||
      reset ||
      dialog.open ||
      !r.p.onGround ||
      r.p.form !== 'cat' ||
      r.p.pos.y > 0.166
    )
      return;
    const target = lights[s.winding];
    if (hypot(target.x - r.px, target.z - r.pz) > 0.631) return;
    s.winding++;
    r.save();
    clack(0.534);
    if (pin(s)) r.toast(pin(s) < 0 ? 'The north cotter holds.' : 'The south cotter holds.');
    else if (s.winding === 16) {
      chime(3);
      r.toast('A full turn. The brace fits.');
    }
  });
}
export function serviceGallery(r) {
  drive(r);
  wicket(r, -1);
  wicket(r, 1);
  race(r);
  r.action(
    -2.298,
    0.431,
    0,
    () => {
      const s = r.s;
      if (s.bypass || (s.winding < 16 && s.coupled)) return null;
      if (!s.experiment || !s.brace || !s.inquiry) return 'Inspect the unsteady capstan';
      return s.coupled ? 'Seat the brace' : 'Fit the brace in the capstan';
    },
    () => {
      const s = r.s;
      if (!s.inquiry)
        return r.say([
          [
            'Orlo, on the line',
            'Nobody is authorised to change the workings of that basin. If it ever fails the inspection I’ll come down myself.',
          ],
        ]);
      if (!s.experiment)
        return r.say([
          [
            'Orlo, on the line',
            'It either depends on which animal you are or on how much you weigh. I’m rather hoping it’s weight.',
          ],
          ['Wick', 'Would you accept a reading from the relay house? Without any animal at all.'],
          ['Orlo', 'Of course. If you can get the basin to hold.'],
        ]);
      if (!s.brace)
        return r.say([
          ['An empty bracket', 'A copper hinge belongs here. The engraving says “Spares under the dance floor.”'],
        ]);
      if (r.p.form !== 'cat') return r.toast('The brace barely moves.');
      if (!s.coupled)
        return r.mark('coupled', [
          ['Wick', 'The brace fits both sockets. You’ll have to walk the big bar all the way round to seat it.'],
          ['You', 'And the cotters?'],
          ['Wick', 'They hold the bar in place while you change hands. Have you got another pair?'],
        ]);
      r.mark('bypass', [
        ['The brass spindle', 'It drops the last half inch. A shiver runs right down the walk.'],
        [
          'Orlo',
          'Now. If that really was the floor, it should hold at full pressure, even if we leave the whole place empty.',
        ],
        ['Wick', 'Completely empty. Not so much as an ounce of lead left on the walk.'],
        [
          'Orlo',
          s.header
            ? 'You can set the head of water in the relay house.'
            : 'We need the main gate open for a full head of water. It’s in the northeast corner.',
        ],
      ]);
    },
    { radius: 1.07 },
  );
  easel(
    r,
    -4.093,
    -2.217,
    'Turnspit',
    [
      [
        'Hand drive',
        'Set the brace in the west side of the capstan. Walk the marked circle in the direction of the arrows. The treadle needs some weight on it.',
      ],
      [
        'Two stops',
        'At the north and south ends a cotter will fall. Its catch is under the counter, just above the floor.',
      ],
    ],
    1.357,
  );
  const g = r.fixed;
  for (const side of [-1, 1]) {
    const wall = at(4.955, 0, side * 3.441, -PI / 2, g);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.292;
      tube(wall, [x, 0.061, 0], [x, 1.466 + 0.357 * sin(i), 0], 0.084);
      wheel(wall, x, 1.312 + 0.347 * sin(i), 0.109, 0.139, iron());
    }
    box(wall, 2.287, 0.108, 0.564, oak(), 0, 0.067, 0);
    r.block(4.957, side * 3.441, 0.393, 2.28, 1.538);
    r.light(1.61, 2.173, side * 2.467, 0x86c3d2, 8.338, 5.376);
  }
  const bench = sideTable(g, -3.979, 4.072, 2.48, 0.663, 0.747);
  r.block(-3.979, 4.072, 2.493, 0.751, 0.664);
  for (let i = 0; i < 3; i++) scroll(bench, 0.543 + i * 0.162, 0.667, 0, 0.081, 0.53);
  lantern(bench, -0.924, 0.663, 0.071, 0.855);
  sprig(bench, 'mug', -0.619, 0.663, 0.172, 0.13);
  r.action(-3.881, 0.682, 3.726, 'Read a requisition', () =>
    r.say([
      [
        'Requisition for extra staff',
        'One cat or two unusually competent rats. Reason given for request — need someone to hold the bar while I get the cotter out.',
      ],
      ['Refused', 'Make your own arrangements.'],
    ]),
  );
}

import {
  T,
  at,
  weld,
  box,
  cyl,
  rod,
  mat,
  flat,
  brass,
  copper,
  iron,
  trim,
  luminous,
  ring,
  disc,
  tube,
  post,
  tablet,
  textPlate,
  lantern,
  cabinet,
  easel,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { openLeaf, leaves, changeAt } from './annex-rainlogic.js';
import { clack } from './sound.js';
const { PI, abs, floor } = Math;
const pitch = 1.879,
  dz = 0.658;
const xy = (n) => [((n % 4) - 1.5) * pitch, (floor(n / 4) - 1.5) * pitch + dz];
const wires = [0xba4c33, 0x218e81, 0x4a61a1, 0xdba341];
const letter = (id) => 'ABCD'[abs(id) - 1];

function railings(r) {
  const w = 4 * pitch,
    edge = 2 * pitch;
  const g = at(0, 0, dz, 0, r.fixed);
  // Pillars and the channels under the dance floor.
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const x = i * pitch,
        z = j * pitch;
      box(g, 0.142, 2.652, 0.132, iron(), x, 0, z);
      r.block(x, z + dz, 0.142, 0.143, 2.654);
      for (const y of [0.037, 1.244, 1.797, 2.479]) box(g, 0.183, 0.079, 0.176, brass(), x, y, z);
      if (i === -2) tube(g, [x, 2.591, z], [-x, 2.591, z], 0.075, copper());
      if (j === -2) tube(g, [x, 2.684, z], [x, 2.684, -z], 0.084, copper());
    }
  function side(x, z, len, rot) {
    const a = at(x, 0, z, rot, g);
    box(a, len, 0.428, 0.161, mat('brick', 0x5c7174), 0, 0, 0);
    box(a, len, 0.042, 0.193, brass(), 0, 0.397, 0);
    box(a, len, 0.071, 0.148, iron(), 0, 1.883, 0);
    for (let i = 1; i < len / 0.183; i++) {
      const u = -len / 2 + i * 0.183;
      cyl(a, 0.022, 0.026, 1.463, iron(), u, 0.425, 0, 7);
      cyl(a, 0.035, 0.035, 0.176, brass(), u, 1.519, 0, 7);
    }
    r.block(x, z + dz, rot ? 0.163 : len, rot ? len : 0.163, 2.527);
  }
  side(0, edge, w, 0);
  side(-pitch * 1.5, -edge, pitch, 0);
  side(pitch, -edge, pitch * 2, 0);
  for (const i of [-1, 1]) side(edge * i, 0, w, PI / 2);
  box(g, w, 0.137, w, mat('deck', 0x6c4a38), 0, 2.722, 0);
  r.block(0, dz, w, w, 2.862, 2.711);
  for (let j = -1; j <= 1; j++) {
    for (let i = -2; i < 2; i++) {
      const x = (i + 0.5) * pitch;
      box(g, 0.083, 0.011, 0.726, brass(), x, 0.003, j * pitch);
      box(g, 0.726, 0.011, 0.083, brass(), j * pitch, 0.003, x);
    }
  }
  for (const [i, n] of changeAt.entries()) {
    const [x, z] = xy(n);
    ring(g, x, 0.014, z - dz, 0.537, 0.021, brass(), true);
    const p = textPlate(g, x, 0.019, z - dz, letter(i + 1), 0.457, 0.485);
    p.rotation.x = -PI / 2;
  }
  for (const x of [-0.934, 2.843]) {
    const v = at(x, 0, -edge - 0.032, PI, g);
    tablet(v, 0, 2.172, 0, x < 0 ? 'Below' : 'Brace store', 1.273);
  }
}

function gate(r, u, v, k, narrow) {
  if (!k) return;
  const [a, b] = xy(u),
    [c, d] = xy(v);
  const x = (a + c) / 2,
    z = (b + d) / 2,
    along = a === c;
  const angle = along ? 0 : PI / 2;
  const shade = wires[abs(k) - 1],
    color = mat('siding', shade);
  const stop = at(x, 0, z, angle, r.fixed);
  const guard = at(x, 0, z, angle, r.live);
  box(stop, pitch - 0.057, 0.256, 0.143, color, 0, 1.194, 0);
  for (const side of [-1, 1]) {
    const name = letter(k) + (k > 0 ? ' +' : ' –');
    textPlate(stop, 0, 1.314, side * 0.076, name, 0.531, 0.217, side > 0 ? 0 : PI);
    box(stop, 0.063, 0.419, 0.123, brass(), 0.637 * side, 1.112, 0);
  }
  const bottom = at(0, 0, 0, 0, guard);
  box(bottom, pitch - 0.117, 0.086, 0.113, brass(), 0, 0, 0);
  const slats = at(0, 0, 0, 0, bottom);
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.177;
    box(slats, 0.046, 1, 0.056, iron(), x, 0, 0);
  }
  weld(slats);
  box(bottom, pitch - 0.117, 0.139, 0.074, color, 0, 0.126, 0);
  const led = disc(bottom, 0, 0.198, 0.047, 0.103, 0.021, brass());
  const back = disc(bottom, 0, 0.198, -0.047, 0.103, 0.021, brass());
  const off = iron(),
    on = luminous(0x7df5cd, 0.921);
  if (narrow)
    for (const side of [-1, 1]) {
      const h = at(0, 0, 0, side > 0 ? 0 : PI, bottom);
      textPlate(h, 0, 0.439, 0.058, 'Drain', 0.583, 0.209);
      for (const sign of [-1, 1])
        rod(h, [sign * 0.463, 0.499, 0.063], [sign * 0.545, 0.31, 0.064], 0.018, brass());
    }
  const blocker = r.block(x, z, along ? pitch : 0.126, along ? 0.126 : pitch, 2.677);
  r.animate((dt, t, reset) => {
    const active = r.s.brace || openLeaf(r.s.shunts, k);
    const y = active ? (narrow && !r.s.brace ? 0.177 : 1.087) : 0;
    const old = blocker.bot;
    blocker.bot = bottom.position.y = reset ? y : T.MathUtils.damp(old, y, 8.024, dt);
    slats.scale.y = Math.max(0.023, 1.27 - blocker.bot);
    led.material = back.material = active ? on : off;
    if (blocker.bot > 0.457 !== old > 0.457 || blocker.bot > 0.113 !== old > 0.113) r.invalidate();
  });
}

function footplate(r, n, i) {
  const [x, z] = xy(n);
  const heavy = i === 0 || i === 2;
  const color = flat(wires[i]);
  const g = at(x, 0, z, 0, r.fixed);
  cyl(g, 0.431, 0.489, 0.053, color, 0, 0, 0, 20);
  ring(g, 0, 0.054, 0, 0.4, 0.021, brass(), true);
  const disc = at(x, 0, z, 0, r.live);
  cyl(disc, 0.377, 0.389, 0.029, iron(), 0, 0, 0, 24);
  const p = textPlate(disc, 0, 0.037, 0, letter(i + 1), 0.404, 0.351, 0, 'paper');
  p.rotation.x = -PI / 2;
  const sign = at(x, 0, z, 0, r.fixed);
  for (let j = 0; j < 4; j++) {
    const side = at(0, 0, 0, (j * PI) / 2, sign);
    textPlate(side, 0, 1.882, 0.209, letter(i + 1), 0.408, 0.416);
  }
  box(sign, 0.407, 0.419, 0.407, color, 0, 1.678, 0);
  rod(sign, [0, 2.082, 0], [0, 2.645, 0], 0.029, copper());
  cyl(sign, 0.113, 0.121, 0.098, luminous(wires[i], 0.727), 0, 1.568, 0);
  const pad = r.block(x, z, 0.711, 0.711, 0.107);
  r.animate((dt) => {
    disc.position.y = T.MathUtils.damp(disc.position.y, r.s.shunts & (1 << i) ? 0.044 : 0.084, 14, dt);
    pad.top = disc.position.y + 0.034;
  });
  const name = letter(i + 1);
  r.action(
    x,
    0.228,
    z,
    () => {
      if (r.s.brace || r.p.pos.y > 0.193) return null;
      return 'Press ' + name + ' · ' + (r.s.shunts & (1 << i) ? 'to minus' : 'to plus');
    },
    () => {
      if (r.p.form !== (heavy ? 'cat' : 'rat'))
        return r.toast(heavy ? 'The pedal barely moves.' : 'The small catch is out of reach.');
      r.s.shunts ^= 1 << i;
      clack(1.116);
      r.toast(name + (r.s.shunts & (1 << i) ? ' plus' : ' minus'));
      r.save();
    },
    { radius: 0.563 },
  );
}
function braceStore(r) {
  const [x, z] = xy(15);
  const cupboard = cabinet(r.fixed, x, z + 0.414, 1.42, 0.613, 0.569, 0, PI);
  r.block(x, z + 0.4, 1.43, 0.581, 0.62);
  tablet(cupboard, 0, 1.194, -0.117, 'Spare parts', 1.171);
  const bar = at(x, 0.653, z + 0.432, PI, r.live);
  box(bar, 1.04, 0.077, 0.079, brass(), 0, 0, 0);
  for (const s of [-1, 1]) {
    post(bar, 0.52 * s, 0, 0, 0.256, 0.094, copper());
    disc(bar, 0.52 * s, 0.196, 0, 0.089, 0.184, brass());
  }
  lantern(cupboard, 0.543, 0.618, -0.201, 0.781, 0x7ae5e1);
  r.animate(() => (bar.visible = !r.s.brace));
  r.action(
    x,
    0.666,
    z + 0.127,
    () => (r.s.brace ? 'Read an engraving' : 'Free the spare brace'),
    () => {
      if (r.s.brace)
        return r.say([
          [
            'On the bottom shelf',
            'Don’t let a crowd dance on this bridge with the leaves shut. It shakes the gates off their hinges.',
          ],
        ]);
      r.mark('brace', [
        ['The cupboard', 'A long copper bar with a hinge on each end. The sliding shutters rise together.'],
        [
          'An old engraving',
          'Spare brace for the service gallery. Keeps the ballroom floor pressed down all night.',
        ],
        ['You', 'How did a whole ballroom get down here?'],
        [
          'Wick, on the line',
          'Same way as the swimming pool, I suppose. The builders kept the old hotel’s best parts.',
        ],
      ]);
    },
    { radius: 0.795, lip: 0.507 },
  );
  r.light(x, 1.337, z - 0.241, 0xffc368, 3.801, 2.236);
}
function drawing(r, x, z) {
  const chart = at(x, 0, z, PI, r.fixed);
  const layer = at(x, 0, z, PI, r.live);
  box(chart, 2.063, 2.016, 0.084, trim(), 0, 0.244, 0);
  box(chart, 1.856, 1.864, 0.063, mat('slate', 0x334540), 0, 0.319, 0.047);
  for (let i = 0; i < 16; i++) {
    const [u, v] = xy(i);
    const room = changeAt.indexOf(i);
    if (room >= 0 || i === 15 || i === 1)
      textPlate(
        chart,
        -u * 0.226,
        1.253 + (v - dz) * 0.226,
        0.097,
        room >= 0 ? letter(room + 1) : i === 15 ? 'End' : 'In',
        0.341,
        0.172,
      );
  }
  for (const [u, v, k] of leaves) {
    const [a, b] = xy(u),
      [c, d] = xy(v);
    if (!k) continue;
    const wall = box(
      layer,
      0.374,
      0.045,
      0.032,
      flat(wires[abs(k) - 1]),
      -(a + c) * 0.113,
      1.231 + (b + d - 2 * dz) * 0.113,
      0.133,
    );
    wall.rotation.z = a === c ? 0 : PI / 2;
    r.animate(() => (wall.visible = !r.s.brace && !openLeaf(r.s.shunts, k)));
  }
  r.block(x, z, 2.053, 0.163, 2.289);
}
export function underbridge(r) {
  railings(r);
  for (const row of leaves) gate(r, ...row);
  for (const [i, n] of changeAt.entries()) footplate(r, n, i);
  braceStore(r);
  easel(
    r,
    1.241,
    -4.343,
    'Dance floor',
    [
      [
        'Access to the spare parts',
        'The store is at the far southeast corner. The drawing shows the shutters as they stand now.',
      ],
      [
        'Four floor switches',
        'Change the sign on a floor pedal to raise all the shutters with that sign. Its partners come down at the same time.',
      ],
      [
        'A dress rule',
        'Large paws on A and C, small paws on B and D. The lowest shutters need only open wide enough to let the rats in.',
      ],
    ],
    -2.329,
  );
  drawing(r, 3.622, -3.333);
  lever(
    r,
    -3.156,
    -3.798,
    'Set every pedal to minus',
    () => !r.s.shunts,
    () => {
      r.s.shunts = 0;
      r.save();
      r.toast('All four pedals read minus.');
    },
    { yaw: PI, name: 'Minus', red: true, condition: () => !r.s.brace },
  );
  for (const x of [-2.844, 1.024]) {
    r.light(x, 1.439, dz - 0.526, 0xffc986, 5.713, 3.706);
    r.light(x, 1.376, dz + 2.532, 0x75dfde, 4.814, 3.241);
  }
}

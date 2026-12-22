import {
  T,
  at,
  box,
  cyl,
  turned,
  mat,
  flat,
  brass,
  copper,
  iron,
  marble,
  luminous,
  ring,
  disc,
  wheel,
  tube,
  post,
  tablet,
  textPlate,
  contact,
  sprig,
  lantern,
  haze,
  scroll,
  sideTable,
  rack,
  easel,
} from './annex-art.js';
import { sfx } from './engine.js';
import { clack } from './sound.js';
import { anneal, heatTransfer, fired } from './annex-printlogic.js';
const { PI, sin, cos } = Math;
const well = (k) => (k - 1.5) * 2.064;
const station = (k) => (k - 2) * 2.064;
const zAt = (i) => (i === 0 || i === 3 ? -2.121 : -2.546);
const shades = [
  0x654431, 0x804731, 0x9a4531, 0xaa4134, 0xbc4e37, 0xd6502b, 0xe4722c, 0xf5892e, 0xf79d38, 0xffc54e,
];

function flame(r, i) {
  const x = well(i),
    z = zAt(i);
  const g = at(x, 0, z, 0, r.fixed);
  const rock = mat('brick', 0xb69478);
  const ironwork = mat('slate', 0x476369);
  const foot = mat('brick', 0x71605b);
  const golden = luminous(0xffd178, 0.619);
  box(g, 1.929, 0.516, 1.553, foot, 0, 0.011, 0);
  box(g, 1.959, 0.117, 1.573, ironwork, 0, 0.474, 0);
  for (const end of [-1, 1]) {
    box(g, 0.39, 1.526, 1.528, rock, 0.746 * end, 0.532, 0.012);
    box(g, 0.529, 0.167, 1.618, ironwork, 0.74 * end, 1.635, 0.009);
    box(g, 0.106, 0.182, 1.686, brass(), 0.944 * end, 1.639, 0.009);
  }
  for (let j = 0; j <= 10; j++) {
    const angle = (PI * j) / 10;
    const block = at(0.752 * cos(angle), 1.883 + 0.752 * sin(angle), 0, angle, g);
    block.rotation.set(0, 0, angle);
    box(block, 0.379, 0.264, 1.522, rock, 0, -0.129, 0);
    box(block, 0.395, 0.181, 0.176, marble(), 0, -0.078, 0.763);
  }
  box(g, 1.662, 1.396, 1.151, foot, 0, 1.619, -0.108);
  tube(g, [0, 2.867, 0], [0, 4.236, 0], 0.371, ironwork);
  ring(g, 0, 3.421, 0, 0.398, 0.042, copper(), true);
  disc(g, 0, 1.881, 0.715, 0.564, 0.056, iron());
  box(g, 1.158, 1.301, 0.123, iron(), 0, 0.567, 0.691);
  const a = at(x, 0, z, 0, r.live);
  const hot = [];
  for (let j = 0; j < 10; j++) {
    const bar = box(a, 0.717, 0.081, 0.031, iron(), -0.091, 0.539 + 0.119 * j, 0.794);
    hot.push(bar);
    const step = j === anneal[i];
    if (step) {
      box(g, 0.501, 0.022, 0.096, golden, 0.692, 0.578 + 0.119 * j, 0.854);
      textPlate(g, 0.669, 0.589 + 0.119 * j, 0.913, '=' + j, 0.324, 0.219, 0, 'paper');
    }
  }
  textPlate(g, 0.035, 2.476, 0.901, 'Target ' + anneal[i], 1.068, 0.289);
  const fill = disc(a, 0, 1.991, 0.799, 0.311, 0.053, iron());
  const readings = [];
  for (let k = 0; k < 10; k++) readings.push(textPlate(a, 0, 2.022, 0.837, String(k), 0.395, 0.306, 0, 'paper'));
  for (const end of [-1, 1]) tube(g, [0.946 * end, 0.372, 0], [0.959 * end, 0.372, 0.496], 0.044, brass());
  for (let j = -2; j <= 2; j++) box(g, 0.073, 0.218, 0.065, iron(), j * 0.136, 0.167, 0.804);
  r.block(x, z, 1.921, 1.546, 2.717);
  contact(g, 0, 0, 0, 2.897, 2.686);
  const glow = haze(a, 0.157, 1.42, 1, 2.339, 0xff7925, 0.229);
  const lamp = r.light(x, 1.48, z + 1.183, 0xff7a30, 1.486, 3.429);
  const colors = shades.map((v, j) => luminous(v, 0.383 + j * 0.071));
  const off = iron();
  return (dt, t) => {
    const value = r.s.heat[i];
    for (let k = 0; k < 10; k++) {
      hot[k].material = k === 0 || k > value ? off : colors[k];
      readings[k].visible = k === value;
    }
    fill.material = value === anneal[i] ? luminous(0x368563) : colors[Math.floor(value * 0.5)];
    glow.material.opacity = 0.079 + value * 0.026 + 0.014 * sin(t * (1.653 + 0.368 * i));
    lamp.intensity = 1.442 + 0.815 * value;
  };
}
function supply(r, i, use) {
  const x = station(i),
    z = i === 0 || i === 4 ? -0.292 : -0.38;
  const g = at(x, 0, z, 0, r.fixed);
  const wheel0 = wheel(r.live, x, 0.65, z + 0.163, 0.336, brass());
  const hot = i === 0,
    cold = i === 4;
  post(g, 0, 0, 0, 0.894, 0.167, iron());
  for (const sign of [-1, 1]) {
    if ((hot && sign < 0) || (cold && sign > 0)) continue;
    const s = i + (sign < 0 ? -1 : 0);
    tube(g, [0, 0.592, 0], [sign * 0.674, 0.592, 0], 0.068, brass());
    tube(g, [sign * 0.674, 0.592, 0], [sign * 0.674, 0.592, zAt(s) - z + 0.483], 0.083, copper());
  }
  if (hot) {
    cyl(g, 0.136, 0.276, 0.278, mat('linen', 0x99392f), -0.451, 0, 0, 12);
    for (let j = 0; j < 4; j++) ring(g, -0.451, j * 0.057 + 0.044, 0, 0.277 - j * 0.035, 0.024, brass(), true);
  }
  if (cold) {
    for (const y of [0.093, 0.229, 0.371]) tube(g, [0.159, y, 0], [0.514, y, 0.01], 0.057, iron());
    post(g, 0.526, 0.018, 0.091, 0.634, 0.073, copper());
  }
  textPlate(g, 0, 0.203, 0.179, hot ? '+3' : cold ? '−2' : 'Share', 0.612, 0.185);
  r.block(x, z, 0.423, 0.389, 1.042);
  const label = [
    'Work the bellows',
    'Share between I and II',
    'Share between II and III',
    'Share between III and IV',
    'Open the cold tap',
  ][i];
  let angle = 0;
  r.action(
    x,
    0.624,
    z + 0.199,
    () => {
      if (r.s.seal) return null;
      const values = r.s.heat;
      return label + ' · ' + values.join('  ');
    },
    () => {
      if (use(i)) angle -= 1.267;
    },
    { radius: 1.091, lip: 0.514 },
  );
  r.animate((dt) => (wheel0.rotation.z = T.MathUtils.damp(wheel0.rotation.z, angle, 8.893, dt)));
}
export function glassworks(r) {
  const g = r.fixed;
  function use(i) {
    const { heat } = r.s;
    const after = heatTransfer(heat, i);
    if (!after) {
      r.toast(
        i === 0
          ? 'The bellows lock above six.'
          : i === 4
            ? 'The tap needs two bars of heat.'
            : 'They’re as even as they can get.',
      );
      return false;
    }
    r.s.cool = heat.slice();
    r.s.heat = after;
    if (i === 0) sfx.power();
    else if (i === 4) sfx.splash(0.465);
    else clack(0.701);
    if (fired(after)) {
      r.mark('seal', [
        ['The lehr', 'The bars hold. A dozen sheets come out printed on fine blue glass, cool enough to touch.'],
        ['The first page', 'The night atlas. For everybody who has put one home inside another.'],
        [
          'An index',
          'The Philippine Sea, page 67. The Pacific Ocean, page 68. The broken teapot behind the boiler, page 69.',
        ],
        [
          'Fen',
          r.s.wet
            ? 'The pages are back! Just look at that teapot.'
            : 'We can keep the copies upstairs, somewhere high and dry.',
        ],
      ]);
    } else r.save();
    return true;
  }
  for (let i = 0; i < 4; i++) r.animate(flame(r, i));
  for (let i = 0; i < 5; i++) supply(r, i, use);
  const stool = sideTable(g, 0.128, 2.716, 3.604, 0.473, 1.054);
  r.block(0.128, 2.716, 3.609, 1.054, 0.472);
  sprig(stool, 'reading', 0, 0.474, 0.082, 0.243);
  for (const x of [-1.241, 1.241]) {
    const u = x + 0.128;
    tablet(stool, x, 0.774, 0.302, x < 0 ? 'Return' : 'Water', 0.788, PI, 'paper');
    scroll(stool, x, 0.496, -0.069, 0.123, 0.663);
    r.action(
      u,
      0.61,
      2.249,
      () => (r.s.seal ? null : x < 0 ? 'Reverse the last turn' : 'Quench all four trays'),
      () => {
        if (x < 0) {
          [r.s.cool, r.s.heat] = [r.s.heat, r.s.cool];
          r.save();
          clack(0.621);
        } else {
          r.s.cool = r.s.heat.slice();
          r.s.heat.fill(0);
          sfx.splash(0.476);
          r.save();
        }
      },
      { radius: 0.949 },
    );
  }
  easel(
    r,
    -3.106,
    1.991,
    'Cooling glass',
    [
      [
        'Four trays',
        'Fix the copy in glass. Bring each tray to its gold mark at the same time. The bellows add three bars to the first. The tap takes two from the last.',
      ],
      [
        'The brass wheels',
        'Open the valve between any pair to share their heat evenly. The hotter one keeps an odd bar.',
      ],
      ['The apprentice’s desk', 'One roll reverses the last turn. The other plunges all four trays into water.'],
    ],
    1.367,
  );
  for (const x of [-4.844, 4.736]) {
    const a = rack(g, x, 4.659, 1.654, 2.318, 0.723, x < 0 ? 2.487 : -2.471);
    r.block(x, 4.659, 1.409, 1.343, 2.313);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        const u = (j - 1.5) * 0.344;
        turned(
          a,
          u,
          0.134 + i * 0.457,
          0.036,
          [
            [0.082, 0],
            [0.128, 0.031],
            [0.13, 0.194],
            [0.046, 0.236],
            [0.046, 0.321],
            [0.06, 0.347],
          ],
          flat([0x506f79, 0x6c865c, 0x526a5a, 0x8b6e46][j]),
        );
      }
  }
  const copy = at(3.298, 0, 2.796, -1.264, g);
  sideTable(copy, 0, 0, 2.296, 0.677, 0.923);
  lantern(copy, 0.791, 0.68, 0, 1.033, 0xffab76);
  const plate = at(3.298, 0.672, 2.796, -1.264, r.live);
  for (let k = 0; k < 5; k++) box(plate, 0.749, 0.019, 0.662, luminous(0x418c99, 0.433), 0, k * 0.027, 0);
  r.animate(() => (plate.visible = r.s.seal));
  r.block(3.298, 2.796, 1.01, 2.141, 0.803);
  r.action(
    2.788,
    0.669,
    2.824,
    () => (r.s.seal ? 'Look at the little mountain' : null),
    () =>
      r.say([
        [
          'A crease in the page',
          'On the peak of the fold, so small you can hardly see it, is a little paper flag.',
        ],
        ['In neat capital letters', 'CLIMBED BY FEN AND BRINE.'],
      ]),
  );
}

import {
  at,
  box,
  cyl,
  mat,
  brass,
  copper,
  iron,
  oak,
  trim,
  luminous,
  ring,
  disc,
  wheel,
  post,
  textPlate,
  contact,
  sprig,
  lantern,
  rug,
  scroll,
  cabinet,
  easel,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { chime, clack } from './sound.js';
import { headline, initialType, reverseType, setType, readType } from './annex-printlogic.js';
const { PI, abs } = Math;
const slot = (i) => (3 - i) * 1.095;
function ironPress(r) {
  const g = at(0, 0, 2.83, PI, r.fixed);
  box(g, 8.249, 0.828, 1.243, mat('oak', 0x653532), 0, 0.179, 0);
  box(g, 8.423, 0.114, 1.277, brass(), 0, 0.928, 0);
  for (const side of [-1, 1]) {
    box(g, 0.313, 2.067, 1.219, iron(), side * 3.993, 0.201, 0);
    box(g, 8.411, 0.307, 0.074, iron(), 0, 0, side * 0.611);
    box(g, 8.371, 0.065, 0.082, brass(), 0, 0.083, side * 0.615);
    post(g, 3.99 * side, 0, 1.077, 2.048, 0.243, brass());
    cyl(g, 0.278, 0.286, 0.222, iron(), side * 3.99, 2.651, 0, 8);
    wheel(g, 3.99 * side, 1.658, 0.681, 0.357, copper());
    const x = side * 3.431;
    for (let i = 0; i < 4; i++) {
      const px = x - i * side * 1.003;
      box(g, 0.862, 0.319, 0.068, mat('siding', 0x563b33), px, 0.441, 0.626);
      disc(g, px, 0.571, 0.772, 0.047, 0.143, brass());
    }
    r.block(3.981 * side, 2.83, 0.436, 1.218, 3.179, 0.179);
    r.block(0, 2.83 + side * 0.61, 8.412, 0.108, 0.469);
    sprig(g, 'ivy', side * 3.862, 2.965, 0.211, 0.707);
  }
  r.block(0, 2.83, 8.441, 1.237, 1.048, 0.179);
  r.block(0, 2.83, 7.617, 1.126, 2.193, 1.042);
  box(g, 8.482, 0.309, 0.818, iron(), 0, 2.942, 0);
  box(g, 8.643, 0.096, 0.891, brass(), 0, 2.891, 0);
  for (let i = -1; i <= 1; i++) {
    post(g, i * 1.975, 0, 1.644, 1.421, 0.212, iron());
    for (let j = 0; j < 9; j++) ring(g, i * 1.975, 1.919 + j * 0.104, 0, 0.161, 0.031, brass(), true);
  }
  box(g, 7.636, 0.539, 0.991, trim(), 0, 1.052, 0);
  for (const h of [1.021, 1.649, 2.475]) box(g, 7.731, 0.076, 1.152, brass(), 0, h, 0);
  box(g, 7.745, 0.546, 0.915, oak(), 0, 1.888, 0.064);
  textPlate(g, 0, 2.176, 0.528, 'ALL THE HANDS THAT MADE THIS HOUSE', 6.41, 0.377, 0, 'paper');
  r.block(0, 2.83, 7.617, 1.147, 2.544, 1.882);
  const ledge = at(0, 0, -1.612, 0, g);
  box(ledge, 3.498, 0.774, 1.516, trim(), 0, 0.011, 0);
  box(ledge, 3.676, 0.12, 1.615, brass(), 0, 0.749, 0);
  box(ledge, 3.61, 0.034, 1.564, mat('deck', 0xcd8050), 0, 0.862, 0);
  ring(ledge, 0, 0.906, 0, 0.492, 0.022, brass(), true);
  for (const end of [-1, 1]) textPlate(ledge, 1.752 * end, 0.489, 0, 'Stamp', 0.714, 0.288, (end * PI) / 2);
  r.block(0, 4.442, 3.666, 1.618, 0.898);
  contact(g, 0, 0, 0, 10.998, 2.853);
  contact(ledge, 0, 0, 0, 5.166, 2.98);
  for (const x of [-2.851, 2.851]) {
    const mask = x < 0 ? 1 : 2;
    const pin = at(x, 0.049, 2.831, 0, r.live);
    cyl(pin, 0.048, 0.068, 0.092, copper(), 0, -0.04, 0, 8);
    ring(pin, 0, 0.047, 0, 0.091, 0.016, luminous(0x75dbc4, 0.556), true);
    r.animate(() => (pin.visible = !(r.s.keys & mask)));
    r.action(
      x,
      0.104,
      2.831,
      () => (r.p.form === 'rat' && abs(r.pz - 2.831) < 0.375 && !(r.s.keys & mask) ? 'Pull out the pin' : null),
      () => {
        if (!setType(r.s.type)) return r.toast('The pin is caught in the type.');
        r.s.keys |= mask;
        r.save();
        clack(0.815);
        r.toast(r.s.keys === 3 ? 'The footplate drops into place.' : 'One pin left.');
      },
      { radius: 0.728 },
    );
  }
  for (const x of [-2.331, 2.331])
    r.action(
      x,
      0.56,
      4.412,
      () => (!r.s.proof ? 'Read the press certificate' : null),
      () => {
        r.say([
          [
            'Drawings of the press',
            'Set the type and remove the two retaining pins under the frame. A grown cat can put enough weight on the footplate to release the copper.',
          ],
        ]);
      },
      { radius: 1.223 },
    );
}
export function oldPress(r) {
  const g = r.fixed;
  ironPress(r);
  const cast = headline.map((word) => {
    const a = at(0, 1.364, 2.784, PI, r.live);
    box(a, 1.014, 0.529, 0.299, mat('slate', 0x70878c), 0, -0.259, 0.363);
    const type = textPlate(a, 0, -0.037, 0.522, word, 0.846, 0.281);
    type.scale.x = -1;
    disc(a, 0, 0.194, 0.545, 0.039, 0.037, luminous(0xffbf46, 0.671));
    ring(a, 0, 0.194, 0.556, 0.046, 0.011, copper());
    return a;
  });
  let ready = 0;
  function turn(n) {
    r.s.type = reverseType(r.s.type, n);
    r.save();
    clack(1.03);
    if (setType(r.s.type)) {
      chime(1);
      r.say([
        [
          'The composing stick',
          'The brass dots settle in a perfectly straight line. The two retaining pins rattle under the press.',
        ],
        ['A little writing on the handle', 'Do not stamp until both pins are out.'],
      ]);
    }
  }
  for (let i = 0; i < 7; i++) {
    lever(
      r,
      slot(i),
      0.683,
      i ? 'Flip the first ' + (i + 1) + ' blocks' : 'Flip the first block',
      () => setType(r.s.type),
      () => turn(i + 1),
      { name: String(i + 1), yaw: PI, condition: () => !setType(r.s.type) },
    );
  }
  lever(
    r,
    2.106,
    -1.32,
    'Pull a proof',
    () => setType(r.s.type),
    () => {
      r.say([
        ['A line of type', readType(r.s.type)],
        [
          'A pencil mark',
          'Any arrow points down at an upside-down word. The words should print “All the hands that made this house.”',
        ],
      ]);
    },
    { name: 'Proof', yaw: PI },
  );
  lever(
    r,
    -2.106,
    -1.32,
    'Replace the loose type',
    () => false,
    () => {
      r.s.type = initialType.slice();
      r.save();
      clack(1.087);
    },
    { name: 'Reset', yaw: PI, condition: () => !setType(r.s.type) },
  );
  r.animate((dt, t, reset) => {
    const k = reset ? 1 : 1 - Math.exp(-dt * 7.744);
    for (const [i, v] of r.s.type.entries()) {
      const a = cast[abs(v - 7) - 1];
      a.position.x += (slot(i) - a.position.x) * k;
      a.position.y = 1.363 + 0.203 * Math.min(1.358, abs(slot(i) - a.position.x));
      a.rotation.z += ((v < 7 ? PI : 0) - a.rotation.z) * k;
    }
    const standing =
      !reset &&
      r.p.onGround &&
      r.p.form === 'cat' &&
      abs(r.p.pos.y - 0.896) < 0.065 &&
      abs(r.px) < 0.52 &&
      abs(r.pz - 4.442) < 0.607;
    ready = standing ? ready + dt : 0;
    if (standing && !r.s.proof && ready > 0.243 && r.s.keys === 3) {
      r.mark('proof', [
        [
          'The old press',
          'A sheet of copper slides dry into a padded drawer. Over a thousand little scratches, one for each name.',
        ],
        [
          'Fen',
          r.s.safe
            ? 'You got it out! Can I show you something on the back?'
            : 'Did it come out? Tell me you got it out.',
        ],
        ['You', 'It did.'],
        ['Fen', 'Turn it over. Mum kept a list of every tiny thing she promised us for when she was less busy.'],
        [
          'A list on the back',
          'A red plum. A walk by the sea. A morning in bed together guessing which way the shadows will fall.',
        ],
        ['You', 'Did you ever do those?'],
        ['Fen', 'All but one. Brine won the plum in a bet. I still owe her.'],
      ]);
    }
  });
  easel(
    r,
    0.336,
    -1.554,
    'Composing',
    [
      [
        'A compositor’s rule',
        'Each catch grips a run of blocks from the left end, turns the whole lot upside down and drops it back into the rail.',
      ],
      [
        'A proofreader’s rule',
        'Type prints in reverse order. Brass dots go at the top. Pull a proof to see the printed words.',
      ],
      ['A smaller rule', 'Never stand underneath the footplate. Even if your sister is quite sure you can.'],
    ],
    PI,
  );
  for (const side of [-1, 1]) {
    const h = cabinet(g, side * 3.521, -4.984, 3.031, 0.861, 0.895);
    r.block(side * 3.521, -4.984, 3.028, 0.897, 0.847);
    lantern(h, 1.208 * side, 0.861, 0, 1.111);
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 3; k++) {
        scroll(h, side * (-0.894 + 0.466 * j), 0.865 + k * 0.201, -0.023, 0.108, 0.689);
      }
    sprig(h, 'reading', -side * 1.184, 0.866, 0, 0.611);
    r.light(3.691 * side, 1.534, -4.066, 0xffae61, 7.889, 4.525);
  }
  rug(g, 0.046, -0.343, 8.812, 3.033, 3);
}

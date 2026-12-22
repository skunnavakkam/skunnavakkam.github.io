// The mill hoist is fitted with a brake. Once it comes to rest a cat can
// walk off, or change its weight, without the floor taking off underneath it.
import {
  at,
  flat,
  mat,
  rod,
  box,
  cyl,
  ring,
  disc,
  beam,
  egg,
  brass,
  iron,
  red,
  cedar,
  line,
  paint,
  face,
  slack,
  plaque,
  join,
  timber,
} from './shore-art.js';

import { view } from './shore-company.js';
import { tare, weight, liftHeight, reading } from './shore-governor.js';
import { cradle, yard, landing, vault, garret, graduation, sill, green, steel } from './shore-mill.js';
const { PI, min, hypot, abs } = Math;
const { x, z, w, d } = cradle;
const h = yard;
const west = () => view([104.763, 4.013, -13.784], [108.347, 4.827, -18.644], 48);
const loft = () => view([106.658, 6.498, -18.029], [109.786, 6.982, -18.757], 38);
const clerk = () => view([109.368, vault + 0.281, -18.041], [110.054, vault + 0.122, -18.703], 31);
const board = () => view([107.976, 3.836, -15.011], [108.034, 3.531, -16.514], 52);
const paper = () => view([109.343, garret + 1.171, -17.861], [110.294, garret + 0.435, -18.653], 39);
const seating = () => view([106.861, 3.274, -16.391], [106.478, h + 0.296, -17.084], 39);
const joined = (a) => a.s.moored === 2 && !!a.s.shipWish && a.s.iris > 0;
const help = (a) => joined(a) && a.s.ballast && a.s.mill >= 2 && a.s.mill < 3;
const caught = (a) => a.s.mill >= 2;
const counterweight = 105.586;
function loadPlate(c, W, H) {
  const wood = '#ac8648',
    paper = '#f9e5aa',
    ink = '#184746';
  const line = (a, b, u, v, w, color) => {
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(u, v);
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke();
  };
  const text = (s, x, y, size, fill = paper, mode = 'bold') => {
    c.fillStyle = fill;
    c.font = mode + ' ' + size + 'px Georgia,serif';
    c.textAlign = 'center';
    c.fillText(s, x, y, W - 48);
  };
  c.fillStyle = ink;
  c.fillRect(0, 0, W, H);
  c.lineWidth = 5;
  c.strokeStyle = wood;
  c.strokeRect(14, 14, W - 28, H - 28);
  text('SALT  •  BY WEIGHT', W / 2, 92, 52);
  line(46, 123, W - 46, 123, 3, wood);
  const accent = '#dbba77';
  for (const [i, str] of ['Cage', 'Rat', 'Kitten', 'Cat'].entries()) {
    const y = 207 + i * 71;
    text(str, 148, y, 45, paper, 'italic');
    text(['3', '1', '2', '5'][i], W - 98, y, 41);
    c.setLineDash([4, 9]);
    line(253, y - 5, W - 142, y - 5, 3, wood);
    c.setLineDash([]);
  }
  line(46, 464, W - 46, 464, 3, wood);
  text('One division per sack', W / 2, 532, 39, accent, 'italic');
  text('NO  LOOSE  TAILS', W / 2, 608, 31);
}
function carriage(a) {
  const g = a.fixed;
  const q = at(x, landing, z, 0, a.live);
  const e = at(0, 0, 0, 0, q);
  box(e, w, 0.114, d, green(), 0, -0.117, 0);
  box(e, w - 0.113, 0.04, d - 0.074, mat('deck', 0xd5aa6f), 0, -0.042, 0);
  for (const s of [-1, 1]) {
    box(e, 0.054, 0.038, d, brass(), s * (w - 0.053) * 0.5, -0.023, 0);
    box(e, w, 0.034, 0.061, timber(), 0, -0.021, s * (d - 0.06) * 0.5);
    for (const u of [-1, 1])
      cyl(e, 0.032, 0.044, 0.096, brass(), u * (w * 0.5 - 0.069), -0.037, s * (d * 0.5 - 0.073), 8);
  }
  const yoke = at(-0.607, 0.016, -0.342, 0, e);
  cyl(yoke, 0.077, 0.091, 0.261, green(), 0, 0, 0, 8);
  cyl(yoke, 0.066, 0.065, 0.043, brass(), 0, 0.258, 0, 8);
  ring(yoke, 0, 0.377, 0, 0.079, 0.017, red());
  box(yoke, 0.071, 0.074, 0.073, brass(), 0, 0.286, 0);
  join(e);
  const rail = a.block(x, z, w, d, landing, h, 'deck');
  const posts = [];
  const cap = garret + 1.694;
  for (const s of [-1, 1]) {
    const v = z + s * (d * 0.5 + 0.079);
    for (const u of [x - w * 0.5 - 0.071, x + w * 0.5 + 0.071]) {
      box(g, 0.106, cap - h, 0.11, timber(), u, h, v);
      box(g, 0.173, 0.191, 0.158, brass(), u, h, v);
      for (let j = 0; j <= 5; j++) {
        box(g, 0.128, 0.069, 0.141, j === 2 || j === 5 ? red() : sill(), u, landing + j * graduation - 0.073, v);
      }
      box(g, 0.196, 0.14, 0.164, brass(), u, cap - 0.111, v);
      a.pillar(u, v, 0.061, cap + 0.121, h);
    }
    beam(g, [counterweight - 0.163, cap, v], [x + 0.983, cap, v], 0.178, 0.203, green());
    for (const u of [x - 0.664, x + 0.666]) {
      disc(g, u, cap + 0.046, v, 0.106, 0.061, steel());
      disc(g, u, cap + 0.046, v, 0.063, 0.079, brass());
      const rope = at(u, 0, v - s * 0.121, 0, a.live);
      cyl(rope, 0.011, 0.011, 1, line(), 0, 0, 0, 6);
      posts.push(rope);
    }
    rod(g, [x - 0.66, cap + 0.102, v], [x + 0.64, cap + 0.102, v], 0.014, line());
  }
  const scale = at(x + 0.851, landing, z + 0.954, 0, g);
  for (let i = 1; i <= 5; i++) {
    const t = graduation * i;
    const pal = i === 5 || i === 2 ? '#972d21' : '#256458';
    plaque(scale, 0, t, 0, 0.222, 0.183, '' + i, 0, pal);
  }
  // Keep the counterweights out of the sight line when the animal
  // looks across the gap. Their chains hang beside the back upright.
  const lift = at(counterweight, h, z - 0.871, 0, a.live);
  for (const [i, n] of [1, 2, 4].entries()) {
    const m = at(0, 0, (i - 1) * 0.356, 0, lift);
    const j = at(0, 0, 0, 0, m);
    const c = mat('sail', [0xb58453, 0xd4ac63, 0xe8be73][i]);
    egg(j, 0, 0.127, 0, 0.139, 0.171, 0.149, c);
    cyl(j, 0.046, 0.092, 0.164, c, 0, 0.22, 0);
    ring(j, 0, 0.316, 0, 0.058, 0.012, line(), true);
    const mark = at(0.129, 0.141, 0, PI * 0.5, j);
    plaque(mark, 0, 0, 0, 0.137, 0.143, '' + n, 0, '#865032');
    join(j);
    const lead = cyl(m, 0.011, 0.011, 1, line(), 0, 0.35, 0, 6);
    m.userData = { lead };
  }
  beam(g, [counterweight, cap, z - 1.542], [counterweight, cap, z + 0.934], 0.112, 0.112, sill());
  for (const dz of [-1.498, -0.244]) {
    const v = z + dz;
    box(g, 0.124, cap - h, 0.106, timber(), counterweight, h, v);
    box(g, 0.204, 0.202, 0.164, brass(), counterweight, h, v);
    box(g, 0.173, 0.123, 0.144, green(), counterweight, cap - 0.186, v);
    a.pillar(counterweight, v, 0.065, cap + 0.063, h);
  }
  a.block(counterweight, z - 0.877, 0.367, 1.16, h + 0.359, h);
  a.block(counterweight, z - 0.877, 0.152, 1.155, cap, h + 0.356);
  beam(
    g,
    [counterweight, cap - 1.171, z - 1.486],
    [counterweight + 0.931, cap - 0.04, z - 0.873],
    0.072,
    0.088,
    sill(),
  );
  const label = at(108.034, h, -16.581, -0.041, g);
  for (const u of [-0.302, 0.302]) box(label, 0.069, 1.511, 0.071, sill(), u, 0, 0);
  box(label, 0.842, 1.061, 0.086, timber(), 0, 0.374, 0);
  face(label, 0, 0.897, 0.051, 0.807, 1.021, paint('salt-lift', 514, 653, loadPlate, 0.367));
  a.block(108.034, -16.581, 0.837, 0.146, h + 1.514, h);
  a.action(
    108.034,
    h + 0.801,
    -16.527,
    'Read the charges',
    () => {
      a.say([
        ['A sign on the lift', 'The cage itself weighs as much as three sacks of salt.', board],
        [
          'Weighing instructions',
          '“One mark for every sack left over. The brake locks once the load settles. No charge for kittens in the employ of the mill.”',
          board,
        ],
      ]);
    },
    { radius: 0.944, free: true },
  );
  const load = (n) => {
    rail.top = n;
    q.position.y = n;
    for (const p of posts) {
      p.position.y = n + 0.033;
      p.scale.y = cap - n - 0.033;
    }
  };
  const hang = (s, k) => {
    // Idle sacks stay on their hooks. Picked-up sacks follow the beam.
    const u = cap - h - 0.923 - (k - landing) * 0.978;
    lift.children.forEach((m, i) => {
      const up = s.bags & (1 << i);
      const n = up ? u : 0.087;
      m.position.y = n;
      const { lead } = m.userData;
      lead.scale.y = cap - h - n - 0.351;
      lead.position.y = 0.35 + lead.scale.y * 0.5;
    });
  };
  return { load, hang, deck: q, rail };
}
function rack(a) {
  const levers = [];
  for (const [i, n] of [1, 2, 4].entries()) {
    const x = 108.961 + i * 0.978,
      z = -15.448;
    const base = at(x, h, z, 0, a.fixed);
    box(base, 0.754, 0.219, 0.456, green(), 0, 0.018, 0);
    box(base, 0.779, 0.056, 0.473, sill(), 0, 0.211, 0);
    for (const u of [-0.33, 0.33]) box(base, 0.058, 0.313, 0.468, brass(), u, 0, 0);
    plaque(base, 0, 0.132, 0.239, 0.569, 0.189, n === 1 ? '1 sack' : n + ' sacks', 0, '#284c41');
    for (const u of [-0.218, 0.218]) {
      cyl(base, 0.068, 0.077, 0.106, steel(), u, 0.253, 0);
      ring(base, u, 0.367, 0, 0.052, 0.013, brass(), true);
    }
    const frame = at(x, h + 0.311, z, 0, a.live);
    disc(frame, 0, 0, 0, 0.087, 0.149, iron());
    rod(frame, [0, 0, 0], [0, 0.189, 0], 0.024, brass());
    egg(frame, 0, 0.193, 0, 0.071, 0.065, 0.069, red());
    join(frame);
    levers.push(frame);
    a.block(x, z, 0.772, 0.438, h + 0.279, h);
    a.action(
      x,
      h + 0.442,
      z,
      () => {
        const p = a.s.bags & n ? 'Unhook ' : 'Hook ';
        return p + (n === 1 ? 'one sack' : n === 2 ? 'two sacks' : 'four sacks');
      },
      () => {
        const { s } = a;
        s.bags ^= n;
        a.save();
        const count = s.bags;
        a.toast('The counterweight', count === 0 ? 'No sacks' : count === 1 ? 'One sack' : count + ' sacks', 1.73);
      },
      { radius: 0.807, free: true },
    );
  }
  a.on((dt, t, reset) => {
    if (!reset && hypot(a.x - x, a.z - z) > 23) return;
    for (const [i, m] of levers.entries()) {
      const rz = a.s.bags & (1 << i) ? -0.822 : 0.822;
      m.rotation.z += (rz - m.rotation.z) * (reset ? 1 : min(1, dt * 16));
    }
  });
}
function context(a) {
  const { s } = a;
  if (s.mill > 0) return;
  s.mill = 1;
  a.save();
  a.say([
    ['Tuck', 'I found a message under the door. It’s practically a letter. It says “Iris” on the outside.'],
    [
      'The miller',
      '“Your clock kept us going all winter. Borrow it with all my heart if you can get the spare working.”',
    ],
    [
      'The miller',
      '“I let your boy use the loft for his experiments. There’s something in a box up there with my name on it.”',
      loft,
    ],
    [
      'Tuck',
      'The storeroom is five of those marks up. I thought they counted as they went up. They measure how much salt they’ve got going down.',
      west,
    ],
    ['You', 'What happens if the clock stops?'],
    ['Tuck', 'The mill still goes round. There’s just nobody here to tell it when to stop.'],
  ]);
}
function hatch(a) {
  const x = 110.218,
    z = -18.762,
    h = vault;
  const top = at(x, h, z, 0, a.fixed);
  box(top, 0.293, 0.101, 0.19, cedar(0x914b31), 0, 0, 0);
  box(top, 0.229, 0.03, 0.142, green(), 0, 0.102, 0);
  const key = at(x, h + 0.133, z, 0, a.live);
  cyl(key, 0.026, 0.021, 0.101, brass(), 0, 0, 0);
  ring(key, 0, 0.144, 0, 0.046, 0.013, red());
  join(key);
  slack(top, [0.073, 0.086, -0.063], [0.37, 0.634, -0.472], 0.118, 0.008, line());
  plaque(top, 0, 0.071, 0.101, 0.271, 0.079, 'WEIGHMAN');
  a.action(
    x - 0.038,
    h + 0.152,
    z,
    () => (caught(a) ? 'Try the weighman’s line' : 'Pull the pin'),
    () => {
      if (a.p.form !== 'rat')
        return a.say([['The delivery hatch', 'A very small brass key fits into an even smaller lock.', clerk]]);
      if (!joined(a))
        return a.say([['The delivery hatch', '“No hoisting whilst the weighman is absent.”', clerk]]);
      if (caught(a))
        return a.say([
          ['The delivery hatch', 'The little platform under the red lever is free to move now.', seating],
        ]);
      const { s } = a;
      s.mill = 2;
      a.save();
      a.say([
        ['The weighman', 'A pin comes loose in its socket.', clerk],
        ['Tuck', 'What did you do? That red plate has just come unstuck.'],
        ['Tuck', 'It says “For the weighman”. I think he’s the last bit of the counterweight.', seating],
        ['You', 'Shall I call when I need you?'],
        ['Tuck', 'Go on. I’d like to see if I weigh two sacks yet.'],
      ]);
    },
    { radius: 0.787, free: true, above: 0.453, below: 0.318 },
  );
  a.on((dt, t, reset) => {
    const rot = caught(a) ? 1.426 : 0;
    key.rotation.z += (rot - key.rotation.z) * (reset ? 1 : min(1, dt * 14));
  });
}
function letter(a) {
  const g = at(110.258, garret, -18.609, 0, a.fixed);
  box(g, 0.412, 0.212, 0.873, mat('oak', 0x7e572f), 0, 0, 0);
  box(g, 0.431, 0.034, 0.894, cedar(), 0, 0.209, 0);
  for (const u of [-0.313, 0.313]) box(g, 0.427, 0.256, 0.043, brass(), 0, 0, u);
  plaque(g, -0.222, 0.126, 0, 0.424, 0.121, 'TO THE MILLER', -PI * 0.5, '#444136');
  a.block(110.258, -18.609, 0.419, 0.894, garret + 0.247, garret);
  const governor = at(110.255, garret + 0.253, -18.607, 0, a.live);
  cyl(governor, 0.123, 0.131, 0.044, brass(), 0, 0, 0);
  cyl(governor, 0.019, 0.026, 0.361, iron(), 0, 0.037, 0);
  for (const s of [-1, 1]) {
    const v = [0, 0.182, 0.166 * s];
    rod(governor, [0, 0.397, 0], v, 0.011, brass());
    rod(governor, [0, 0.131, 0], v, 0.008, steel());
    egg(governor, ...v, 0.041, 0.041, 0.043, brass());
  }
  const lid = at(0.11, 0.24, -0.319, 0.086, g);
  box(lid, 0.213, 0.019, 0.242, flat(0xf1d08a), 0, 0.009, 0);
  for (let j = 0; j < 6; j++) box(lid, 0.012, 0.004, 0.183, flat(0x8e6c47), (j - 2.5) * 0.027, 0.029, 0);
  join(governor);
  a.action(
    110.058,
    garret + 0.331,
    -18.601,
    () => (a.s.mill < 3 ? 'Open the parcel' : 'Read the letter'),
    () => {
      const { s } = a;
      if (!joined(a)) return a.say([['The parcel', 'For the miller, to be opened in company.', paper]]);
      if (s.mill >= 3)
        return a.say([
          [
            'The letter',
            '“The faster the mill goes, the higher the weights fly. And if the weights fly up, what ought to happen to the brake?”',
            paper,
          ],
          [
            'The letter',
            '“I thought the answer was very obvious until I put the belt on wrong and covered the pier in salt.”',
          ],
        ]);
      if (s.mill < 2)
        return a.say([
          ['The parcel', 'A red wire ties the parcel to the weighing machine below. The pin’s still in.', paper],
        ]);
      a.say(
        [
          [
            'In the loft',
            'Inside the parcel a pair of brass balls hang down like cherries. There’s a letter underneath.',
            paper,
          ],
          [
            'The assistant',
            '“Dear Miller, I’ve found you a gentleman to sit on the millstone all day in my place.”',
            paper,
          ],
          [
            'The assistant',
            '“The faster the mill goes the higher he sticks his elbows out. When they get too high he can tighten the brake and slow you down.”',
          ],
          [
            'The assistant',
            '“He’s a poor judge of salt. You’ll have to teach him the right speed with the little spring. I’ve built a wind machine for the lessons.”',
          ],
          ['You', 'That sounds an awful lot like a clock.'],
          ['The assistant', '“P.S. He’s not a clock. I’ve promised Iris she can borrow that.”'],
        ],
        () => {
          s.mill = 3;
          s.ballast = false;
          a.save();
          a.say([['The spare', 'The spindle sits snugly in its little wooden box. It smells like warm leather.']]);
        },
      );
    },
    { radius: 0.813, free: true },
  );
  a.on(() => {
    governor.visible = a.s.mill < 3;
  });
}
function weighman(a) {
  const wx = 106.571,
    wz = -16.921;
  const g = at(wx, h, wz, 0, a.fixed);
  cyl(g, 0.379, 0.391, 0.068, iron(), 0, 0, 0, 19);
  cyl(g, 0.351, 0.357, 0.041, red(), 0, 0.071, 0, 19);
  ring(g, 0, 0.116, 0, 0.307, 0.014, brass(), true);
  const linePost = at(-0.309, 0, -0.234, 0, g);
  box(linePost, 0.071, 0.579, 0.075, sill(), 0, 0, 0);
  ring(linePost, 0, 0.619, 0, 0.102, 0.016, red());
  slack(g, [-0.307, 0.58, -0.233], [-0.316, 0.991, -1.199], 0.137, 0.016, line());
  const assistant = at(-0.317, 0.124, -0.233, 0, g);
  plaque(assistant, 0, 0.281, 0.073, 0.318, 0.097, 'WEIGHMAN');
  a.pillar(wx, wz, 0.377, h + 0.124, h);
  const flag = at(wx - 0.304, h + 0.637, wz - 0.224, 0, a.live);
  rod(flag, [0, 0, 0], [-0.038, 0.293, 0], 0.024, steel());
  box(flag, 0.277, 0.114, 0.031, red(), 0.086, 0.232, 0);
  join(flag);
  const up = [wx, wz, h + 0.123, 1.922];
  a.plate = up;
  function switchSide() {
    if (!joined(a) || a.s.mill >= 3) return;
    if (!caught(a))
      return a.say([
        ['Tuck', 'The red plate won’t move. That line goes all the way up to the delivery hatch.', seating],
      ]);
    const { s } = a;
    s.ballast = !s.ballast;
    a.save();
    a.toast('Tuck', s.ballast ? 'Two sacks, just!' : 'I’m off.', 1.812);
  }
  a.action(
    wx + 0.169,
    h + 0.431,
    wz,
    () => (a.s.mill >= 3 ? 'Look at the plate' : help(a) ? 'Wave Tuck off' : 'Test the plate'),
    () => {
      if (a.s.mill >= 3 || !joined(a))
        return a.say([
          ['The red plate', 'An extra weight on the line, up to a maximum of one small cat.', seating],
        ]);
      switchSide();
    },
    { radius: 0.844, free: true },
  );
  a.signal(x, landing + 0.91, z, switchSide, {
    radius: 2.288,
    free: true,
    above: 3.848,
    below: 1.394,
    label: () => (joined(a) && a.s.mill < 3 ? 'Call Tuck' : ''),
  });
  a.on((dt, t, reset) => {
    const angle = caught(a) ? -0.44 : 1.233;
    flag.rotation.z += (angle - flag.rotation.z) * (reset ? 1 : min(1, dt * 7));
  });
}
function brake(a) {
  const { rail, load, hang } = carriage(a);
  let active = false,
    target = 0;
  const aboard = () =>
    a.p.onGround &&
    abs(a.y - rail.top) < 0.067 &&
    abs(a.x - x) < w * 0.5 + 0.031 &&
    abs(a.z - z) < d * 0.5 + 0.031;
  const finish = () => {
    active = false;
    a.clearPath();
    a.save();
  };
  const hoist = a.action(
    x,
    landing + 0.247,
    z,
    () => (aboard() && !active ? 'Release the brake' : ''),
    () => {
      const { s, p } = a;
      const n = liftHeight(s.bags, help(a), p.form);
      if (s.lift === n) {
        const net = reading(s.bags, help(a), p.form);
        const load =
          n === 0
            ? net === 0
              ? 'The two sides balance.'
              : 'The cage is heavier.'
            : n === 5
              ? 'Against the stop.'
              : 'The spring holds.';
        a.toast(
          'The hoist',
          load + ' ' + (s.bags + (help(a) ? 2 : 0)) + ' against ' + (tare + weight(p.form)) + '.',
          2.571,
        );
        return;
      }
      s.lift = n;
      target = landing + n * graduation;
      active = true;
      a.save();
    },
    { radius: 1.116, free: true, quiet: true },
  );
  a.action(
    x,
    h + 0.333,
    z + 0.771,
    () => (active || !a.s.lift || aboard() ? '' : 'Lower the cage'),
    () => {
      a.s.lift = 0;
      target = landing;
      active = true;
      a.save();
    },
    { radius: 1.487, free: true, below: 0.504, above: 0.428 },
  );
  a.on((dt, t, reset) => {
    if (reset) {
      active = false;
      target = landing + graduation * a.s.lift;
      load(target);
    }
    if (active) {
      const old = rail.top,
        move = target - old;
      const dist = min(abs(move), dt * (0.726 + min(0.619, abs(move) * 1.483)));
      const ride = aboard();
      const y = old + Math.sign(move) * dist;
      load(y);
      if (ride) {
        a.p.pos.y = y;
        a.p.group.position.y = y;
        a.p.stanceHeight = y;
      }
      if (dist >= abs(move)) finish();
    }
    hoist.y = rail.top + 0.249;
    if (reset || hypot(a.x - x, a.z - z) < 27) hang(a.s, rail.top);
  });
  a.hoist = {
    rail,
    aboard,
    get moving() {
      return active;
    },
    // Progress and the intended floor are saved together. An animal
    // aboard a moving cage returns to that floor on resuming the file.
    settled(y) {
      return active && aboard() ? target : y;
    },
  };
}
export function hoist(a) {
  rack(a);
  hatch(a);
  letter(a);
  weighman(a);
  brake(a);
  const prev = a.islander,
    chat = a.street;
  a.islander = (name, port, reset) => {
    if (port !== 2 || name !== 'Tuck') return prev?.(name, port, reset);
    const f = a.friends.Tuck;
    const goal = [107.219, -15.461, h, 0.333];
    if (a.s.mill >= 3) {
      f.place('works', [111.428, -13.881, h, 1.916], (was) =>
        ['weigher', 'helper'].includes(was) && !reset
          ? [
              [107.324, -15.432, h],
              [108.337, -14.357, h],
            ]
          : null,
      );
    } else if (help(a)) {
      f.place('weigher', a.plate, (was) =>
        was === 'helper'
          ? [
              [106.756, -16.048, h],
              [106.674, -16.581, h + 0.121, 1.889, 0.094],
            ]
          : null,
      );
    } else f.place('helper', goal, (was) => (was === 'weigher' ? [[106.747, -16.184, h, 1.05, 0.118]] : null));
    return true;
  };
  a.street = (name) => {
    const { s } = a;
    if (name !== 'Tuck' || s.moored !== 2 || a.helm.out) return chat?.(name);
    if (!s.mill) context(a);
    else if (s.mill >= 3 && a.machinist?.()) return true;
    else if (s.mill === 1)
      a.say([
        [
          'Tuck',
          'Three sacks for the cage. Then a sack each for every mark up, and something for carrying you.',
          board,
        ],
        ['Tuck', 'And if you want anybody to turn a handle I can come if you call me.'],
      ]);
    else
      a.say([
        [
          'Tuck',
          help(a)
            ? 'This is a very good job. The more heavily you sit down the better you are at it.'
            : 'Call me if you’d like me to sit on that red plate.',
          seating,
        ],
      ]);
    return true;
  };
  a.millStory = () => context(a);
}

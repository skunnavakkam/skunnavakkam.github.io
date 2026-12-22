import {
  T,
  at,
  box,
  rod,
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
  easel,
  character,
} from './annex-art.js';
import { pool, quay } from './annex-water.js';
import { steps } from './annex-transport.js';
import { dialog } from './hud.js';
const { PI, abs, min, max } = Math;
function cover(r) {
  const g = r.fixed;
  // The low inner bank is the old keeper's access. A cat can walk on top
  // of the culvert, a rat can walk right up to the chains on the inside.
  const floor = at(0.214, 0, 0, 0, g);
  box(floor, 6.528, 0.154, 1.746, mat('deck', 0x856042), 0, 0.218, 0);
  r.block(0.213, 0, 6.527, 1.746, 0.373, 0.217);
  for (const side of [-1, 1]) {
    const z = 0.831 * side;
    box(floor, 6.533, 0.396, 0.168, mat('brick', 0x62635d), 0, 0, z);
    box(floor, 6.561, 0.038, 0.197, brass(), 0, 0.384, z);
    r.block(0.213, z, 6.527, 0.164, 0.432);
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.771;
      post(floor, x, z, 0.407, 0.434, 0.046, iron());
      if (i > -4) rod(floor, [x - 0.771, 0.778, z], [x, 0.778, z], 0.023, brass());
      if (i % 2 === 0) disc(floor, x, 0.132, 0.737 * side, 0.041, 0.045, luminous(0xffbe6c, 0.912));
    }
    r.block(0.215, z, 6.532, 0.058, 0.799, 0.418);
    for (const end of [-1, 1]) quay(r, 0.214, side * 2.449 + end * 1.421, 6.771, 0.191, 0.491);
    for (const end of [-1, 1]) quay(r, 0.214 + end * 3.283, side * 2.417, 0.211, 2.707, 0.476);
    pool(r, 0.214, side * 2.425, 6.419, 2.661, (s) => (s.header ? 0.425 : 0.158), 0x175671);
  }
  box(floor, 0.246, 0.369, 1.714, trim(), 3.221, 0, 0);
  r.block(3.441, 0, 0.298, 1.746, 0.412);
  for (const x of [-3.198, 3.589]) {
    if (x > 0) box(g, 0.324, 0.184, 1.742, oak(), x, 0, 0);
    if (x < 0) {
      for (const side of [-1, 1]) {
        box(g, 0.331, 0.184, 0.489, oak(), x, 0, 0.631 * side);
        r.block(x, 0.631 * side, 0.322, 0.479, 0.182);
      }
    } else r.block(x, 0, 0.324, 1.741, 0.184);
  }
  // The centre opening must be clear under the western tread.
  const sign = at(-3.271, 0, 0.961, -PI / 2, g);
  post(sign, 0, 0, 0.061, 0.866, 0.087, trim());
  tablet(sign, 0, 0.906, 0.112, 'Night watch', 1.081);
}
function turbine(r) {
  const g = r.fixed;
  const sails = [];
  for (const sign of [-1, 1]) {
    const x = 0.566,
      z = sign * 2.534;
    const support = at(x, 0, z, 0, g);
    for (const d of [-1, 1]) {
      const b = 0.616 * d;
      rod(support, [b - 1.137, 0.291, -0.841], [b, 1.469, -0.841], 0.077, trim());
      rod(support, [b + 1.137, 0.291, -0.841], [b, 1.469, -0.841], 0.077, trim());
      rod(support, [b - 1.137, 0.291, 0.841], [b, 1.469, 0.841], 0.077, trim());
      rod(support, [b + 1.137, 0.291, 0.841], [b, 1.469, 0.841], 0.077, trim());
    }
    for (const d of [-1, 1]) {
      rod(support, [-0.811, 1.472, 0.841 * d], [0.811, 1.472, 0.841 * d], 0.085, brass());
      tube(support, [0, 1.468, 0.834 * d], [0, 3.614, 0.834 * d], 0.093, iron());
    }
    rod(support, [0, 1.481, -0.921], [0, 1.481, 0.921], 0.119, copper());
    const blades = at(x, 1.48, z, 0, r.live);
    for (const d of [-1, 1]) wheel(blades, 0, 0, 0.513 * d, 1.176, brass(), false);
    for (let j = 0; j < 16; j++) {
      const a = at(0, 0, 0, 0, blades);
      a.rotation.z = (j * PI) / 8;
      box(a, 0.071, 0.377, 1.088, mat('deck', 0x934c2d), 0, 0.927, 0);
      for (const side of [-1, 1]) box(a, 0.085, 0.396, 0.029, iron(), 0, 0.921, 0.544 * side);
    }
    weld(blades);
    sails.push(blades);
    r.block(x, z, 2.366, 1.143, 2.613, 0.021);
    const pipe = at(3.656, 0, z, 0, g);
    tube(pipe, [0, 0.042, 0], [0, 3.341, 0], 0.221);
    tube(pipe, [0, 3.341, 0], [-3.104, 3.341, 0], 0.219);
    for (const y of [0.512, 0.941, 2.716]) ring(pipe, 0, y, 0, 0.258, 0.041, brass(), true);
    r.block(3.656, z, 0.417, 0.452, 3.512);
    r.light(-0.221, 2.448, z, 0x80dada, 6.425, 4.372);
  }
  r.animate((dt) => {
    if (!r.s.header) return;
    for (const [i, v] of sails.entries()) v.rotation.z += dt * (i === 0 ? 0.751 : -0.674);
  });
}

function missing(r) {
  const s = r.s;
  const slips = s.end === 1;
  if (!s.census)
    return r.mark('census', [
      ['You', 'Can I open the head race?'],
      [
        'Vale, through the pipe',
        slips
          ? 'One brass slip still out. Number seventeen. Somebody took it to the night watch.'
          : 'Brine found no one on the night watch. I wrote down one.',
      ],
      ['You', slips ? 'Who’s seventeen?' : 'Who did you see?'],
      [
        'Vale',
        slips
          ? 'That was rather the point of the new system. I haven’t the faintest idea.'
          : 'Only the end of a tail under the boards. A white tip.',
      ],
      [
        'Vale',
        'If anybody’s still under the footway, this lever will put the water over their head. I’m keeping my paw on the brake.',
      ],
    ]);
  r.say([
    [
      'Vale, through the pipe',
      s.unlisted
        ? 'I can take the brake off when you’re both clear of the boards.'
        : 'Nobody’s come out on the west bank yet. I can see the little lamp under the boards.',
    ],
  ]);
}

function watch(r) {
  if (r.s.unlisted) return;
  r.say(
    [
      ['A white whisker', 'Have they checked for me yet?'],
      ['You', r.s.end === 1 ? 'You’ve got the missing slip.' : 'Vale saw you under the boards.'],
      [
        'A white whisker',
        'There’s a turn up. I was just thinking that someone should check the room, after I’ve checked it for everyone else.',
      ],
      ['You', 'What are you still doing in here?'],
      ['A white whisker', 'I’m paid to put the all-clear up when I leave. That little lever, there.'],
      ['You', 'On the inside?'],
      ['A white whisker', 'Do you see the difficulty?'],
      ['You', 'Take the rope. Run it outside with us.'],
      ['A white whisker', 'I’ll do it. But I saw the new book. I don’t want my name in that book.'],
    ],
    () =>
      r.ask(
        'A white whisker',
        'What will it say?',
        [
          ['job', '“Night watch came off duty.”'],
          ['blank', 'Nothing. We can leave the page blank.'],
        ],
        (choice) => {
          r.s.unlisted = choice === 'job' ? 1 : 2;
          r.s.census = true;
          r.save();
          r.say([
            [
              'A white whisker',
              r.s.unlisted === 1
                ? 'That’ll do me. I’m very fond of my job.'
                : 'Thank you. I don’t think I’ve ever had a whole page to myself.',
            ],
            ['A white whisker', 'Back to the west bank, then. I’ll take the other end.'],
          ]);
        },
      ),
  );
}
function attendant(r) {
  const g = at(0, 0, 0, 0, r.live);
  const rat = character(g, 'Night watch', [2.246, 2.148, 2.188], 1.627, 0, 0, 0, -PI / 2);
  const rope = at(0, 0.069, 0.427, 0, r.live);
  rod(rope, [0, 0, 0], [1, 0, 0], 0.024, brass());
  const tag = at(2.944, 0, 0.424, 0, r.fixed);
  disc(tag, 0, 0.094, 0, 0.079, 0.216, copper());
  box(tag, 0.341, 0.166, 0.142, trim(), 0.213, 0, 0);
  ring(tag, 0, 0.128, -0.073, 0.074, 0.012, brass());
  const stand = -3.819;
  let x = 2.371;
  r.action(
    1.981,
    0.142,
    0,
    () => (!r.s.unlisted ? 'Talk to the night watch' : null),
    () => watch(r),
    { radius: 1.363, above: 0.104 },
  );
  r.animate((dt, t, reset) => {
    const s = r.s;
    if (reset) x = s.outside ? stand : 2.371;
    const target = s.outside
      ? stand
      : !s.unlisted || r.area.current() !== r || dialog.open
        ? x
        : max(stand, min(x, r.px + 0.521));
    const prev = x;
    x = steps(x, target, 1.571, dt);
    const pace = abs(x - prev) / max(0.001, dt);
    const z = x <= -3.257 ? -0.29 : 0;
    g.position.set(x, 0.011, z);
    rat.pose(dt, t, pace ? -0.871 : r.px - x, pace ? 0 : r.pz - z, true, pace);
    rope.position.x = x;
    rope.scale.x = max(0.019, 2.942 - x);
    if (s.unlisted && !s.outside && x < -3.269 && !dialog.open) {
      r.mark('outside', [
        ['The night watch', 'Clear of the race.'],
        [
          'Vale',
          s.end === 1
            ? 'Seventeen back on its peg. I’m taking the brake off.'
            : 'Two tallies in agreement. I’ll take off the brake.',
        ],
        ['The night watch', 'I’ve pinned the end of the rope out here. Next time I can do the job from the bank.'],
        ['Vale', 'Open the main gate, will you? The big wheel on the north side.'],
      ]);
    }
  });
  r.action(
    -3.891,
    0.231,
    -0.334,
    () => (r.s.outside ? 'Talk to the night watch' : null),
    () => r.say([['The night watch', 'My predecessor had a very long tail. I think that’s how she did it.']]),
    { radius: 0.949 },
  );
  r.light(1.174, 0.154, 0.48, 0xffb570, 0.302, 2.644);
}

function headGate(r) {
  const g = r.fixed;
  const base = at(-3.273, 0, -4.772, 0.181, g);
  box(base, 2.526, 1.817, 0.237, mat('deck', 0x5d4029), 0, 0.041, 0);
  box(base, 2.443, 1.729, 0.081, mat('slate', 0x214954), 0, 0.071, 0.134);
  for (const v of [-1, 1]) post(base, v * 1.215, 0.141, 0.049, 2.135, 0.129, copper());
  const lever = wheel(r.live, -3.245, 0.97, -4.371, 0.679, brass(), true);
  lever.rotation.y = 0.181;
  tablet(base, 0, 2.054, 0.069, 'Main gate', 1.722);
  r.block(-3.278, -4.751, 2.501, 0.626, 2.033);
  r.animate((dt) => {
    lever.rotation.z = T.MathUtils.damp(lever.rotation.z, r.s.header ? 4.716 : 0, 2.717, dt);
  });
  r.action(
    -3.161,
    0.687,
    -4.21,
    () => (r.s.header ? 'Read the gauge' : r.s.outside ? 'Open the main gate' : 'Try the big wheel'),
    () => {
      if (r.s.header)
        return r.say([['Head race', 'Full pressure available at the remote test switch in the relay house.']]);
      if (!r.s.outside) return missing(r);
      r.mark('header', [
        ['The mill wheels', 'The blades start to turn. A full head of water stands in the east tank.'],
        ['Wick', 'The wheel in the relay house is free. Both pressure settings work.'],
        [
          'The night watch',
          'Would you put the time in the book? I’d rather like them to see I finished my shift.',
        ],
        [
          'You',
          r.s.unlisted === 1
            ? '“Night watch came off duty at the first turn of the wheel.”'
            : 'You can write it on your own page.',
        ],
      ]);
    },
    { radius: 1.266, lip: 0.511 },
  );
}
export function headRace(r) {
  cover(r);
  turbine(r);
  attendant(r);
  headGate(r);
  easel(
    r,
    -4.372,
    1.551,
    'Shift change',
    () => [
      [
        'The night watch',
        'Inspect the race. Check for anybody still working under the boards. Signal all clear. Come out on the west bank.',
      ],
      ['Second hand', 'Who comes after you?'],
      [
        'Duty book',
        r.s.header
          ? r.s.unlisted === 1
            ? 'Night watch came off duty at the first turn of the wheel.'
            : 'A mark on the top right of the page. The rest is blank.'
          : 'The last entry is still empty. A fine white hair is caught in the binding.',
      ],
    ],
    1.906,
  );
  const seat = at(4.544, 0, -4.532, -0.888, r.fixed);
  sprig(seat, 'settee', 0, 0, 0, 0.912);
  r.block(4.542, -4.539, 1.519, 1.358, 0.558);
  contact(seat, 0, 0, 0, 3.229, 1.851);
}

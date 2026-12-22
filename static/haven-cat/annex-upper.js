import { homecoming } from './annex-roll.js';
import { darkroom } from './annex-negatives.js';
import { switchboard, recordRoom, despatch } from './annex-post.js';
import { postRoom, barometer, laundryRoom, weighHouse } from './annex-works.js';
import { fernery, cameraHouse, winterSun } from './annex-optics.js';
import {
  at,
  cyl,
  brass,
  post,
  tablet,
  contact,
  sprig,
  vase,
  lantern,
  rug,
  character,
  scroll,
  cabinet,
  sideTable,
  clock,
} from './annex-art.js';
import { counter, liftArt } from './annex-rooms.js';

const { PI } = Math;
function bookingHall(r, go) {
  homecoming(r);
  const g = r.fixed;
  rug(g, 0, 0.12, 5.23, 6.56, 0);
  counter(r, 0, -2.192, 3.78, 0.57, 0.817);
  for (const s of [-1, 1]) {
    lantern(g, s * 1.603, 0.57, -2.192, 0.763);
    vase(g, s * 2.37, -2.26, 1.21, 'fern');
    r.block(s * 2.37, -2.26, 0.49, 0.49, 0.427);
    const a = at(s * 3.84, 0, -4.72, -s * 0.5, g);
    sprig(a, 'bookcase', 0, 0, 0, 2.38);
    sprig(a, 'ivy', 0.51, 1.988, 0.242, 0.672);
    contact(a, 0, 0, 0, 2.84, 1.61);
    r.block(s * 3.84, -4.72, 1.79, 0.83, 2.32);
    const shelf = cabinet(g, s * 5.19, -2.85, 1.99, 0.841, 0.65, 0, (-s * PI) / 2);
    for (const u of [-0.56, -0.33, 0.174, 0.387]) scroll(shelf, u, 0.841, 0, 0.089, 0.634);
    r.block(s * 5.19, -2.85, 0.65, 1.99, 0.841);
    sprig(g, 'pendant', s * 2.87, 1.78, -2.71, 1.337);
    vase(g, s * 4.44, 4.88, 1.59, 'caladium');
  }
  clock(g, -3.16, 1.783, -5.734, 2.149);
  clock(g, 3.16, 1.783, -5.734, 2.215);
  sprig(g, 'reading', 0.456, 0.57, -2.224, 0.386);
  sprig(g, 'mug', 0.917, 0.57, -1.971, 0.122);
  tablet(g, 0, 0.298, -1.721, 'REGISTRY', 1.266);
  const seats = at(-3.73, 0, 3.73, 2.397, g);
  sprig(seats, 'settee', 0, 0, 0, 0.903);
  contact(seats, 0, 0, 0, 2.576, 1.521);
  r.block(-3.73, 3.73, 1.45, 1.117, 0.447);
  const table = sideTable(g, -2.934, 2.603, 1.372, 0.468, 0.672);
  sprig(table, 'tea', 0, 0.468, 0, 0.815, 0, 'w');
  r.block(-2.934, 2.603, 1.372, 0.672, 0.468);
  const signs = at(2.985, 0, 0.946, -PI * 0.421, g);
  post(signs, 0, 0, 0, 1.63, 0.083, brass());
  cyl(signs, 0.18, 0.237, 0.087, brass(), 0, 0, 0);
  r.block(2.985, 0.946, 0.139, 0.139, 1.63);
  contact(signs, 0, 0, 0, 0.671, 0.673);
  for (const [idx, word] of ['West • Fernery', 'East • Post', 'South • Calls'].entries())
    tablet(signs, 0, 1.442 - idx * 0.336, 0.117, word, 1.318, 0, idx % 2 ? 'paper' : 'night');
  r.action(2.985, 0.72, 0.946, 'Read the porter’s board', () =>
    r.say([
      ['In green ink', 'West for the Fernery and the roof mirrors. East for the Post Room and water lift.'],
      [
        'In blue ink',
        'South for the switchboard. Despatch is beyond the Record Room. Please don’t wake the night clerk.',
      ],
      ['In pencil', 'He has been awake since 1912. He is a clock.'],
    ]),
  );
  const vale = character(r.live, 'Vale', [2.41, 2.715, 3.062], 1.95, -0.661, 0.578, -2.064);
  const brine = character(r.live, 'Brine', [2.64, 2.08, 1.553], 1.76, -0.876, 0.017, 0.194);
  r.animate((dt, t) => {
    brine.pose(dt, t, r.px, r.pz, !r.s.relay);
    vale.pose(dt, t, r.px, r.pz, !r.s.live || r.s.opened);
  });
  r.action(
    -0.878,
    0.128,
    0.197,
    () => (r.s.relay ? null : 'Talk to Brine'),
    () =>
      r.say(
        r.s.live
          ? [['Brine', 'She was thinking. I could hear her stop to do it.']]
          : [
              [
                'Brine',
                'I can quote that voice word for word. “Is anybody up there?” Same three scratches beforehand.',
              ],
              ['Brine', 'Then last night I said “Yes.” And somebody said “Oh, good.”'],
              ['Brine', 'Vale thinks I imagined it. He didn’t hear the relief.'],
            ],
      ),
  );
  r.action(
    -0.66,
    0.72,
    -1.98,
    () => (r.s.live && !r.s.opened ? null : 'Talk to Vale'),
    () => valeTalk(r),
    { radius: 1.53, lip: 0.476 },
  );
  liftArt(g, 3.066, 5.579, PI, 'Cantor');
  r.block(3.066, 5.526, 1.824, 0.428, 2.37);
  r.lift = [3.066, 5.16];
  r.action(3.066, 0.521, 5.12, 'Ride up to Cantor', () => go(-1));
}
function valeTalk(r) {
  if (r.s.opened)
    return r.say([
      [
        'Vale',
        r.s.end === 1
          ? 'One slip in your pocket. The other on the hook. I’ve put mine up twice today just for the pleasure of it.'
          : 'Brine and I are doing the rounds tonight. She’s taken north to south and I’ve taken south to north.',
      ],
      ['Vale', 'There’s a copy of the first duty slip by the lift.'],
    ]);
  if (r.s.live) return r.say([['Vale', 'I owe Brine an apology. I think I shall make it in front of everybody.']]);
  if (r.s.wager)
    return r.say([
      [
        'Vale',
        'A recording can’t know what you just asked. And a person can be frightened enough to repeat herself.',
      ],
    ]);
  r.say(
    [
      ['Vale', 'Every guest hangs a brass ticket here on the way out. Please count the empty hooks.'],
      ['You', 'None.'],
      [
        'Vale',
        'Exactly. The voice on the line is the old distress cylinder. What do you expect when we stop the drum?',
      ],
    ],
    () =>
      r.ask(
        'Vale',
        'Make a forecast. I’ve put mine in that envelope.',
        [
          ['quiet', 'Silence. The voice is on the cylinder.'],
          ['voice', 'The same voice. Someone needs us.'],
          ['both', 'The recording stops. Someone else answers.'],
        ],
        (id) => {
          r.s.wager = { quiet: 1, voice: 2, both: 3 }[id];
          r.save();
          r.say([
            ['Vale', 'Mine says silence. If I’m wrong I’ll come down there myself.'],
            [
              'Vale',
              'The old lines meet in the switchboard, south of here. The mirrors and the scales run the cage at Despatch.',
            ],
          ]);
        },
      ),
  );
}
export function upperRoom(r, go) {
  ({
    0: cameraHouse,
    1: winterSun,
    4: fernery,
    5: bookingHall,
    6: postRoom,
    2: barometer,
    3: laundryRoom,
    7: weighHouse,
    9: switchboard,
    8: darkroom,
    10: recordRoom,
    11: despatch,
  })[r.id]?.(r, go);
}

import { registry } from './annex-roll.js';
import { refuge } from './annex-refuge.js';
import { glassworks } from './annex-kiln.js';
import { archive } from './annex-opticalbench.js';
import { rootChapel } from './annex-chapel.js';
import { cistern } from './annex-cistern.js';
import { bindery } from './annex-binding.js';
import { chartRoom } from './annex-chart.js';
import { oldPress } from './annex-press.js';
import { seedBank } from './annex-seeds.js';
import { ferry } from './annex-ferry.js';
import {
  at,
  copper,
  post,
  contact,
  sprig,
  vase,
  lantern,
  rug,
  scroll,
  sideTable,
  rack,
  easel,
} from './annex-art.js';
import { counter } from './annex-rooms.js';
import { operator, returnLift } from './annex-helpers.js';
import { trumpet } from './annex-post.js';
import { library } from './annex-library.js';
import { vault } from './annex-vault.js';
const { PI } = Math;
function pumpGallery(r, go) {
  const g = r.fixed;
  returnLift(r, go, 'Sluices');
  const table = counter(r, 0.136, -1.833, 4.091, 0.612, 1.021);
  const who = operator(r, -1.068, 0.621, -1.644, () => !r.s.safe || r.s.settled);
  registry(r, go, who);
  sprig(table, 'reading', 0.034, 0.613, -0.127, 0.34);
  post(table, 0.789, -0.065, 0.616, 0.523, 0.137, copper());
  trumpet(table, 0.789, 1.143, -0.065, 0.771);
  for (const s of [-1, 1]) lantern(table, 1.774 * s, 0.615, 0.023, 0.776);
  rug(g, 0.113, -0.513, 5.763, 4.421, 3);
  r.action(
    -0.611,
    0.785,
    -1.413,
    () => (r.s.safe ? null : 'Talk to ' + who()),
    () => {
      if (!r.s.ledger)
        return r.mark('ledger', [
          [who(), 'The cistern’s on the far side of the press. We can get to her by boat.'],
          [
            'Fen, over the pipe',
            'The table’s holding. A stack on the left and me on the right. If I stand up, the whole thing goes.',
          ],
          [who(), 'Get in the boat. I don’t care what happens to the paper.'],
          ['Fen', 'I do.'],
          ['You', 'What’s on it?'],
          [
            'Fen',
            'Everybody. The appointments book, the recipes, the drawings for the pump, that letter from the boy who wanted to marry the hotel.',
          ],
          [
            'Fen',
            'Mum and I kept the names of everyone who worked on this place. There’s just one plate left in the old press.',
          ],
        ]);
      r.say([
        [
          who(),
          r.s.ferry
            ? 'There’s a lifeline from the ferry to the cistern.'
            : 'The filing office is east. They kept a key to the ferry with the original register.',
        ],
        [
          who(),
          r.s.binding
            ? 'The bookcloth’s on its way.'
            : 'The chart room has the route to the bindery. If we can sling the book, she can move.',
        ],
        [who(), r.s.proof ? 'The press is safe.' : 'The old press is through the seed bank on the west side.'],
      ]);
    },
    { radius: 1.633, lip: 0.473 },
  );
  r.action(
    0.996,
    0.716,
    -1.277,
    'Listen to Fen',
    () =>
      r.say(
        r.s.safe
          ? [['The line', 'A little laughter. Someone is shuffling paper.']]
          : [
              ['Fen', 'The stone says High Water in 1922. I had to swim down to read it.'],
              ['Fen', 'Please don’t rush. I’m dry for now. I’ve got rather a lot to read.'],
            ],
      ),
    { radius: 1.215 },
  );
  r.light(0, 2.136, -0.946, 0xffce7e, 13.441, 5.487);
  easel(
    r,
    2.491,
    0.981,
    'Printworks',
    [
      [
        'A copper directory',
        'East to the library and ferry. South to the chart room and bindery. West to the seed bank and press.',
      ],
      [
        'A spidery hand',
        'The glass copies are kept north, on the far side of the chapel. Visitors are asked to walk softly.',
      ],
    ],
    -1.039,
  );
  for (const side of [-1, 1]) {
    const shelf = rack(g, side * 3.614, -4.893, 2.938, 2.552, 0.721);
    r.block(side * 3.614, -4.893, 2.952, 0.733, 2.557);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 6; j++) {
        if ((i + j) % 5 !== 1) scroll(shelf, (j - 2.5) * 0.397, 0.119 + 0.426 * i, 0.053, 0.151, 0.551);
      }
    sprig(shelf, 'ivy', side * 0.922, 1.883, 0.326, 0.853);
    vase(g, side * 4.396, -3.339, 2.133, 'fern');
    r.block(side * 4.396, -3.339, 0.526, 0.537, 0.573);
  }
  const tea = sideTable(g, -3.814, 3.144, 1.688, 0.46, 0.838);
  sprig(tea, 'tea', 0, 0.461, 0, 1.316, 0, 'w');
  r.block(-3.814, 3.144, 1.688, 0.838, 0.463);
  const seats = at(-3.855, 0, 4.747, PI, g);
  sprig(seats, 'settee', 0, 0, 0, 0.867);
  r.block(-3.855, 4.747, 1.85, 0.925, 0.557);
  contact(seats, 0, 0, 0, 2.829, 1.523);
  r.action(-3.84, 0.498, 3.459, 'Read a letter in the sugar bowl', () =>
    r.say([
      [
        'Dear Hotel',
        'The main requirement is that I love you. I do. You have excellent ceilings. I have a bicycle.',
      ],
      ['A postscript', 'Mother says I can have the room over the shed. Will you fit?'],
    ]),
  );
}
export function printRoom(r, go) {
  vault(r);
  ({
    0: refuge,
    1: rootChapel,
    2: archive,
    3: glassworks,
    4: seedBank,
    5: pumpGallery,
    6: library,
    7: ferry,
    8: oldPress,
    9: chartRoom,
    10: bindery,
    11: cistern,
  })[r.id]?.(r, go);
}

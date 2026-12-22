import {
  at,
  box,
  cyl,
  mat,
  flat,
  line,
  rod,
  ring,
  beam,
  cedar,
  brass,
  white,
  iron,
  laid,
  face,
  object,
  turned,
} from './shore-art.js';
import { DECK as H } from './shore-coast.js';

import { plates } from './shore-negatives.js';
import { exposure } from './shore-exposure.js';
import { whole } from './shore-film.js';
import { firstPrint } from './shore-print.js';
const { PI, sin } = Math;
function bottle(g, x, y, z, m, h) {
  const size = h * 0.211;
  turned(
    g,
    x,
    y,
    z,
    [
      [0.887 * size, 0],
      [size, 0.04 * h],
      [size, 0.746 * h],
      [0.442 * size, 0.841 * h],
      [0.442 * size, 0.934 * h],
      [0.501 * size, 0.955 * h],
    ],
    m,
    11,
  );
  cyl(g, 0.417 * size, 0.453 * size, h * 0.12, brass(), x, y + 0.921 * h, z, 8);
  cyl(g, size * 1.012, size * 1.012, 0.307 * h, mat('stucco', 0xe1bd8d), x, y + 0.251 * h, z, 11);
}
function supplies(a) {
  const x = 119.784,
    z = 33.814;
  const g = a.fixed;
  const m = mat('woodtable', 0x955c47);
  box(g, 0.789, 0.543, 4.443, mat('siding', 0x663835), x, H + 0.037, z);
  box(g, 0.893, 0.059, 4.623, m, x, H + 0.552, z);
  a.block(x, z, 0.818, 4.436, H + 0.613, H);
  for (let i = 0; i < 3; i++) {
    const p = at(x + 0.088, H + 0.618, z + 0.704 * (i - 1), PI * 0.5, g);
    box(p, 0.607, 0.051, 0.418, white(), 0, 0, 0);
    box(p, 0.568, 0.032, 0.386, flat([0x7e5a3b, 0x49625c, 0x71554b][i]), 0, 0.031, 0);
    if (i === 1) laid(p, -0.013, 0.069, 0, 0.344, 0.144, firstPrint(), -0.126);
  }
  for (let j = 0; j < 2; j++) {
    const y = H + 1.127 + j * 0.631;
    box(g, 0.366, 0.049, 3.396, cedar(), x - 0.224, y, z);
    for (const v of [-1.469, 1.469])
      beam(g, [x - 0.423, y - 0.276, z + v], [x - 0.064, y, z + v], 0.036, 0.043, brass());
    for (let i = 0; i < 9; i++) {
      bottle(
        g,
        x - 0.174,
        y + 0.051,
        z - 1.419 + i * 0.344,
        flat([0x546044, 0x85623f, 0x244440][(i + j) % 3], { roughness: 0.29 }),
        0.231 + 0.094 * sin(3.541 * i + j),
      );
    }
  }
  object(g, 'kettle', x, H + 0.623, z + 1.621, 0.294, 1.242);
  for (const s of [-1, 1]) {
    rod(g, [120.081, H + 2.286, 34.916 + s * 0.327], [125.618, H + 2.232, 34.916 + s * 0.327], 0.009, line());
  }
  for (let j = 0; j < 7; j++) {
    const photo = at(120.473 + j * 0.78, H + 2.078, 35.241, PI, g);
    photo.rotation.z = 0.103 * sin(j * 451);
    box(photo, 0.582, 0.287, 0.013, white(), 0, -0.147, 0);
    face(photo, 0, -0.004, 0.008, 0.554, 0.213, firstPrint());
    box(photo, 0.057, 0.186, 0.036, brass(), 0, 0.054, 0);
  }
  for (const x of [120.272, 125.394]) {
    box(g, 0.691, 0.587, 0.714, mat('oak', 0x6a4432), x, H + 0.046, 36.241);
    box(g, 0.721, 0.047, 0.736, cedar(), x, H + 0.606, 36.241);
    a.block(x, 36.241, 0.718, 0.73, H + 0.659, H);
    for (const z of [36.142, 36.412]) {
      cyl(g, 0.136, 0.146, 0.191, iron(), x, H + 0.656, z, 18);
      ring(g, x, H + 0.843, z, 0.139, 0.019, brass(), true);
    }
  }
  a.lamp(122.636, H + 1.436, 32.371, 0xfe976a, 2.819, 4.769);
}
const seats = [
  ['door', [129.954, 37.741, H + 0.006, 0.628]],
  ['album', [130.141, 33.846, H + 0.052, 0.531]],
  ['darkroom', [125.181, 32.283, H + 0.037, -1.192]],
  ['rail', [124.477, 35.117, H + 0.037, -1.864]],
];
function talk(a) {
  const { s } = a;
  if (a.friends.Minnow.key === 'camera')
    return a.say([
      [
        'Minnow',
        'The Sun Rooms are at Seabird Wharf. If I don’t get back on time, tell them I’m having my picture taken.',
      ],
    ]);
  if (!s.minnow) {
    s.minnow = 1;
    a.save();
    return a.say([
      ['Minnow', 'Look at this. “This studio is for children. All breakages paid for in advance.”'],
      ['You', 'I’ve never seen anybody put that on a door before.'],
      ['Minnow', 'The big room is a camera. Iris says it can see all of Seabird Basin in one look.'],
      [
        'Minnow',
        '“Put my three painted signs inside the brass circles and take yourself a picture.” I’d like to compare it with the one on glass.',
      ],
      ['You', 'Can you find the way in?'],
      [
        'Minnow',
        s.peg
          ? 'Somebody’s already pulled the peg. Did you do that?'
          : 'I can see the end of the shutter cord through her letter slot.',
      ],
    ]);
  }
  if (s.minnow === 1)
    return a.say([
      [
        'Minnow',
        s.peg
          ? 'That shutter goes off very quickly. The one on the pier has a keyhole. You must have to wind it up like a clock.'
          : 'Iris used to come to work through that little post slot by the bookcase.',
      ],
    ]);
  if (s.minnow === 2)
    return a.say(
      whole(s.panes)
        ? [
            [
              'Minnow',
              'If the whole boat comes out on the paper in one click, how do you think she made it so long?',
            ],
            ['You', 'An awfully fast click.'],
            ['Minnow', 'What do you think the slit up above the boat does?'],
          ]
        : [
            [
              'Minnow',
              'The moving boat looks so odd. I wish we had the seven bits of the old ferry picture back in order.',
            ],
            ['You', 'She’s drawn the rigging all the way across the glass. We could try getting it to join.'],
          ],
    );
  if (s.minnow === 3)
    return a.say(
      [
        [
          'Minnow',
          'I can tell you exactly what my sister weighed the day she got ill. I was writing it down four times a day.',
        ],
        ['You', 'How much?'],
        ['Minnow', 'No. The thing is I can’t tell you anything at all about my brother on that day.'],
        ['Minnow', 'I wanted a picture of him laughing. It’s the only thing I can remember about the day before.'],
      ],
      () =>
        a.ask(
          'Minnow',
          'Do you think I could get one without him noticing?',
          [
            ['ask', 'Ask him. He might like the idea.'],
            ['wait', 'Wait till he makes you laugh. He always joins in.'],
            ['you', 'Only if you’re in it too.'],
          ],
          (id) => {
            s.talks = (s.talks & ~24) + { ask: 8, wait: 16, you: 24 }[id];
            s.minnow = 4;
            a.save();
            a.say([
              [
                'Minnow',
                id === 'wait'
                  ? 'He does. Sometimes I laugh just to start him off.'
                  : id === 'you'
                    ? 'If I’m in it there’ll be someone missing. We’ll have to ask Iris how she did it.'
                    : 'All right. Only if he says no I’m going to have to learn to draw him very fast.',
              ],
              ['Minnow', 'We can ask them at lunch. I’m very sorry to tell you I’ve been at the cheese.'],
              ['You', 'That was a bet.'],
              ['Minnow', 'I know. I’m very sorry indeed.'],
            ]);
          },
        ),
    );
  a.say([
    ['Minnow', 'If you take one picture at a time, there’s only one Tuck. If he moves, there’s no end to him.'],
  ]);
}
export function redRoom(a) {
  supplies(a);
  plates(a);
  exposure(a);
  a.child.Minnow = () => talk(a);
  a.keepMinnow = (place, reset) => {
    const n = a.s.minnow;
    const [id, target] = seats[n] ?? seats[3];
    place('Minnow', id, target, (was) => {
      if (reset) return null;
      if (n === 1 && was === 'door') return [[129.664, 36, H + 0.03, PI]];
      if (n === 2 && was === 'album')
        return [
          [128.531, 33.817, H + 0.047],
          [126.184, 33.126, H + 0.037],
        ];
      if (n === 3 && was === 'darkroom')
        return [
          [125.519, 33.856, H + 0.037],
          [125.193, 34.982, H + 0.036],
        ];
      return null;
    });
  };
}

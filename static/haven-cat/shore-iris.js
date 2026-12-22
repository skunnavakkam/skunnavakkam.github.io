// Nobody needs an appointment at the Daymark. The print rail and the box of
// ferry charts are left out even when the photographer is down on the beach.
import {
  at,
  flat,
  mat,
  rod,
  ring,
  iron,
  line,
  red,
  blue,
  brass,
  cedar,
  box,
  cyl,
  laid,
  paint,
  face,
  slack,
  object,
  shade,
  dice,
} from './shore-art.js';
import { view } from './shore-company.js';

import { firstPrint } from './shore-print.js';
import { camera } from './engine.js';
const { PI, sin, cos, max, atan } = Math;
const perch = 8.037;
const keeper = [10.196, 9.023, perch, 0.914];
const tower = () => view([11.279, 8.544, 9.971], [10.242, 8.137, 9.093], 32);
const dayMark = () => view([11.537, 8.488, 9.268], [30.114, 2.126, -15.823], 39);
const boat = () => view([61.451, 1.613, 14.846], [58.754, 0.944, 12.521], 47);
function tidecard(c, w, h) {
  c.fillStyle = '#e6d6af';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#7dafac';
  c.fillRect(19, 19, w - 38, h - 38);
  const r = dice(31568);
  for (let j = 0; j < 185; j++) {
    c.fillStyle = r() < 0.5 ? '#bad6bb' : '#73a8a5';
    c.fillRect(36 + r() * 901, 40 + r() * 416, 11 + 36 * r(), 1.806);
  }
  c.lineJoin = c.lineCap = 'round';
  const paths = (d, ink, w, fill) => {
    const path = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (ink) {
      c.lineWidth = w;
      c.strokeStyle = ink;
      c.stroke(path);
    }
  };
  const coast =
    'M 24 338 Q72 393 121 353 Q262 307 331 381 Q455 437 539 404 Q624 359 700 390 Q867 412 967 307 L 967 488 H24Z';
  const blue = '#254a53',
    clay = '#a94732',
    sea = '#f6e1b3',
    green = '#778c5a';
  paths(coast, '#d2e2b4', 16, sea);
  paths(coast, blue, 4);
  function eyot(x, y, size, name) {
    c.save();
    c.translate(x, y);
    const island = 'M -63 18 Q-51 2 -52 -5 Q -3 -51 20 -16 L49 -5 L56 11 L69 18 Q29 47 -63 18Z';
    c.save();
    c.scale(size, size);
    paths(island, '#c6e5c6', 14, sea);
    paths(island, blue, 4);
    paths('M-32 -5 Q7 -27 34 14 Q-29 30 -32 -5Z', null, 1, green);
    c.restore();
    c.textAlign = 'center';
    c.fillStyle = blue;
    c.font = 'italic bold 28px Georgia,serif';
    c.fillText(name, 0, 64);
    c.restore();
  }
  eyot(182, 109, 1.09, 'Bottle Rock');
  eyot(701, 109, 0.916, 'Salt Mill');
  eyot(887, 111, 0.523, 'Gull’s Tooth');
  paths('M191 106 V46 H146 V115 H186 V96 M138 54 H194 L166 25Z', blue, 4, clay);
  paths('M710 116 H659 L673 43 H696Z', blue, 3, '#f0d08d');
  paths('M648 28 L732 106 M727 24 L643 109', blue, 8);
  paths('M482 414 V293 H462 V262 H566 V295 H539 V420Z', blue, 3, '#bd8b52');
  paths('M385 399 V307 H421 V409Z', blue, 3, '#b28d57');
  paths('M363 307 V263 M359 266 L316 318 H359Z M299 325 H377 L347 341 H319Z', blue, 3, clay);
  c.setLineDash([8, 11]);
  paths('M312 314 Q232 289 238 151 M262 123 Q445 111 628 131', blue, 4);
  c.setLineDash([]);
  paths('M59 282 H115 L99 193 H76Z M61 193 H117 L86 163 Z', blue, 3, sea);
  paths('M67 249 H107 L103 229 H71Z', null, 1, clay);
  c.textAlign = 'center';
  c.fillStyle = blue;
  c.font = 'italic bold 27px Georgia,serif';
  c.fillText('Daymark', 94, 317);
  c.fillText('Float', 402, 291);
  c.font = 'bold 24px Georgia,serif';
  c.fillText('APRICOT PIER', 508, 456);
  c.font = 'italic bold 48px Georgia,serif';
  c.fillStyle = clay;
  c.fillText('Sunday', 118, 439);
  c.font = 'bold 26px Georgia,serif';
  c.fillText('N', 465, 57);
  paths('M466 84 V67 L459 75 M466 67 L473 75', blue, 4);
  paths('M26 26 H967 V488 H26Z', blue, 4);
}
export const courseCard = () => paint('sailing-card', 996, 514, tidecard, 0.285);
function shelter(a) {
  const g = a.fixed,
    h = perch;
  const panel = at(9, perch, 10, 0.015, g);
  const lines = at(0, 0, 0, PI * 0.117, panel);
  const left = [-0.667, 0.682, 1.974],
    right = [0.692, 0.733, 1.955];
  slack(lines, left, right, 0.157, 0.006, line());
  for (const p of [left, right]) rod(lines, [p[0], 0.065, p[2]], p, 0.012, brass());
  for (let j = 0; j < 4; j++) {
    const x = -0.523 + j * 0.341;
    const piece = at(x, 0.419 + 0.383 * x * x, 1.968, 0.159 * sin(j), lines);
    piece.rotation.z = 0.071 * cos(j);
    piece.rotation.x = 0.146;
    box(piece, 0.291, 0.112, 0.006, whiteCard(), 0, -0.057, 0);
    face(piece, 0, 0, 0.005, 0.282, 0.102, j % 2 ? courseCard() : firstPrint());
    face(piece, 0, 0, -0.005, 0.282, 0.102, j % 2 ? firstPrint() : courseCard(), PI);
    for (const s of [-1, 1]) box(piece, 0.021, 0.07, 0.023, cedar(), s * 0.091, 0.032, 0);
  }
  const chair = at(7.631, h, 10.823, -0.752, g);
  for (const s of [-1, 1]) {
    beam([s * 0.14, 0, -0.13], [s * 0.14, 0.164, 0.131]);
    beam([s * 0.14, 0, 0.113], [s * 0.14, 0.316, -0.167]);
  }
  function beam(p, q) {
    rod(chair, p, q, 0.013, cedar());
  }
  box(chair, 0.317, 0.012, 0.222, mat('sail', 0xbf5448), 0, 0.148, 0.021);
  box(chair, 0.312, 0.147, 0.019, mat('sail', 0xbf5448), 0, 0.153, -0.131).rotation.x = -0.27;
  object(g, 'mug', 7.513, h + 0.009, 10.529, 0.089, 0.267);
  const x = 8.709,
    z = 8.454;
  const desk = at(x, h, z, 0.036, g);
  box(desk, 0.642, 0.194, 0.374, cedar(0x90452a), 0, 0, 0);
  box(desk, 0.682, 0.029, 0.405, cedar(), 0, 0.191, 0);
  const note = at(0, 0.227, 0, 0.027, desk);
  laid(note, 0, 0, 0, 0.506, 0.261, courseCard());
  for (const s of [-1, 1]) {
    box(desk, 0.029, 0.21, 0.408, brass(), s * 0.292, 0.004, 0);
    ring(desk, s * 0.213, 0.081, 0.199, 0.042, 0.009, brass());
  }
  a.block(x, z, 0.683, 0.422, h + 0.222, h);
  shade(g, x, h, z, 0.826, 0.647);
  const snap = () =>
    view(
      [x, h + 0.878, z + 0.124],
      [x, h + 0.231, z + 0.048],
      (360 / PI) * atan(max(0.289, 0.333 / camera.aspect) / 0.669),
      true,
    );
  a.tidecard = snap;
  a.action(
    x,
    h + 0.232,
    z,
    'Read the chart',
    () => {
      a.say([
        ['A westbound course', 'Bottle Rock lies north of the Daymark. The landing faces the big pier.', snap],
        [
          'An eastbound course',
          'For the Salt Mill, sail outside the pier. Turn in at the first striped pole on the mill side.',
          snap,
        ],
      ]);
    },
    { radius: 0.969 },
  );
  const slot = at(10.356, h, 11.211, 0.69, g);
  cyl(slot, 0.052, 0.096, 0.209, blue(), 0, 0, 0, 12);
  cyl(slot, 0.164, 0.149, 0.043, brass(), 0, 0.207, 0, 17);
  const dial = at(0, 0.271, 0, 0, slot);
  for (let i = 0; i < 16; i++) {
    const n = at(0, 0.021, 0, (i * PI) / 8, dial);
    box(n, 0.024, 0.036, 0.034, iron(), 0, -0.018, 0.145);
  }
  cyl(slot, 0.131, 0.132, 0.065, brass(), 0, 0.256, 0, 19);
  cyl(slot, 0.091, 0.103, 0.054, iron(), 0, 0.319, 0);
  rod(slot, [0, 0.389, 0], [0.157, 0.383, 0], 0.017, brass());
  cyl(slot, 0.022, 0.032, 0.093, red(), 0.149, 0.382, 0, 10);
  a.pillar(10.356, 11.211, 0.161, h + 0.478, h, '');
  a.action(
    10.356,
    h + 0.397,
    11.211,
    'Try the little crank',
    () => {
      a.say(
        [
          ['A brass winch', 'A basket rattles up the outside of the tower. Inside it, a single apricot.'],
          ['A paper label', '“One apricot. Please send down the stone.”'],
        ],
        () => {
          a.s.tea = true;
          a.save();
        },
      );
    },
    { radius: 0.692 },
  );
  function whiteCard() {
    return flat(0xf1dfa8);
  }
}
function introduction(a) {
  const { s } = a;
  const opening = s.tea
    ? 'You can keep the stone. I only ask for it so they remember to send the basket down.'
    : 'The basket’s for apricots, the line’s for photographs and the stairs are for all the people I tell to go away. Good afternoon.';
  a.say(
    [
      ['At the Daymark', 'A rat with a bite out of one ear is pinning up photographs.', tower],
      ['Iris', opening],
      ['You', 'Three portraits at the pier. We found them in your camera.'],
      ['Iris', 'Did it work? Have you had an argument?'],
      [
        'You',
        s.bet === 'run'
          ? 'I said you ran. Half a sandwich says I’m right.'
          : 'There was a certain amount of cheese involved.',
      ],
      ['Iris', 'I ran. But then I wrote one whopping lie on the back.'],
    ],
    () =>
      a.ask(
        'Iris',
        '“My first morning off in eight years. I went alone.” Which bit would you cross out?',
        [
          ['alone', 'You had a photographer.'],
          ['work', 'A morning off. You were working.'],
          ['time', 'Eight years is a long time.'],
        ],
        (id) => {
          const reply = {
            alone: 'No. As soon as he invented a machine to do his job, he took to the water.',
            work: 'Oh, very good. I worked like a dog all morning getting that picture of myself on holiday.',
            time: 'It was eight. Every Saturday we had the children down from town and every Sunday we printed their pictures.',
          }[id];
          s.weekend = id;
          s.iris = 1;
          a.save();
          a.say([
            ['Iris', reply],
            ...(id === 'work'
              ? []
              : [['Iris', 'I spent that whole morning working at a picture of myself on holiday.']]),
            [
              'You',
              'We’ve got a boy who’s going to spend his like that if we let him. Could we borrow the machine?',
            ],
            [
              'Iris',
              'All I have is the camera. My assistant built a clock to run it, took it to the Salt Mill for the winter and never came back.',
            ],
            [
              'Iris',
              'I owe him a picture. I did a little film of that last summer at Bottle Rock, but I can’t find him in a single frame.',
              dayMark,
            ],
            ['You', 'How will I know him?'],
            ['Iris', 'You won’t. There are other ways of knowing somebody was on holiday.'],
            [
              'A sailing card',
              'Two landings on the other side of the pier. Bottle Rock to the west, Salt Mill to the east.',
              a.tidecard,
            ],
            [
              'Iris',
              'Take Sunday. She’s the green one on the Float. If there’s a boy there looking like he wants a job, he can have the tiller.',
              boat,
            ],
          ]);
        },
      ),
  );
}
function follow(a) {
  const { s } = a;
  if (!s.iris) return introduction(a);
  if (s.iris >= 4)
    return a.say([
      [
        'Iris',
        'If you find yourself waiting for the right light, you can usually find it on the other side of the thing you’re looking at.',
      ],
    ]);
  a.say(
    [
      ['Iris', 'He once asked me to make a print of a minute. At half his age I’d have asked for a whole hour.'],
      ['Iris', 'I think about it often. Especially when it’s my turn to pull the washing in.'],
    ],
    () =>
      a.ask(
        'Iris',
        'What did I give you in the end?',
        [
          ['route', 'The sailing card'],
          ['boy', 'A boy who went missing in a picture'],
          ['none', 'An afternoon'],
        ],
        (id) => {
          if (id === 'route')
            return a.say([
              [
                'The chart',
                '“Bottle Rock. A snug berth to the east of the house. The Salt Mill. Look for the striped poles on the western shore.”',
                a.tidecard,
              ],
              ['The chart', '“Sunday lives on the Float. Do send her back if you borrow her.”', boat],
            ]);
          a.say(
            id === 'boy'
              ? [
                  [
                    'Iris',
                    'He used to spend all day teaching the little ones the rules of the house. Asked them to guess for themselves and offered a slice of cake when he’d proved them wrong.',
                  ],
                  ['You', 'Sounds expensive.'],
                  ['Iris', 'It was my cake.'],
                ]
              : [['Iris', 'You’re welcome. I’ve another one next Saturday if you like.']],
          );
        },
      ),
  );
}
export function redScarf(a) {
  shelter(a);
  const iris = a.friends.Iris;
  iris.talk = () => follow(a);
  a.lightkeeper = () => iris.place('beacon', keeper);
}

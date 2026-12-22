import { noonPrint } from './shore-cinema.js';
import { proof } from './shore-proof.js';
import { camera as eye } from './engine.js';
// Even when the camera takes care of itself, the printer used to wait
// below the pier. A second bell goes down to the little room there.
import { at, box, disc, egg, ring, cyl, rod, brass, iron, flat, cedar, laid, join } from './shore-art.js';
import { DECK as H } from './shore-coast.js';
import { view } from './shore-company.js';
const { PI, cos, sin } = Math;
const camera = () => view([78.706, H + 0.527, 7.673], [78.022, H + 0.532, 6.991], 37);
const bell = () => view([78.773, H + 0.258, 7.202], [78.294, H + 0.153, 6.918], 32);
const south = () => view([74.122, 1.209, 24.298], [72.291, 1.421, 21.932], 41);
const east = () => view([84.226, H + 0.817, 8.599], [85.45, H + 0.102, 6.438], 49);
const gang = () => view([77.982, H + 0.853, 9.126], [77.861, H + 0.251, 6.412], 41);
function clock(a) {
  const g = at(78.294, H, 6.918, 0, a.live);
  const wood = cedar(0x884023);
  const boxwork = at(0, 0.059, 0, 0.188, g);
  cyl(g, 0.134, 0.151, 0.054, iron(), 0, 0, 0);
  cyl(g, 0.119, 0.142, 0.012, brass(), 0, 0.048, 0);
  box(boxwork, 0.186, 0.176, 0.153, wood, 0, 0, 0);
  for (const k of [-1, 1]) {
    box(boxwork, 0.022, 0.179, 0.152, brass(), k * 0.081, 0, 0);
    egg(boxwork, k * 0.061, 0.193, 0, 0.058, 0.032, 0.052, brass());
  }
  disc(boxwork, 0, 0.092, 0.091, 0.074, 0.027, brass());
  disc(boxwork, 0, 0.092, 0.109, 0.066, 0.013, flat(0xf0d7a1));
  for (let j = 0; j < 12; j++)
    disc(boxwork, 0.052 * sin((j * PI) / 6), 0.092 + 0.052 * cos((j * PI) / 6), 0.12, 0.004, 0.006, iron());
  egg(boxwork, 0, 0.092, 0.121, 0.009, 0.009, 0.009, brass());
  rod(boxwork, [0, 0.174, 0], [-0.024, 0.426, -0.014], 0.011, brass());
  rod(g, [0, 0.238, -0.058], [-0.021, 0.013, -0.174], 0.004, iron());
  ring(g, -0.021, 0.011, -0.179, 0.026, 0.005, brass(), true);
  join(g);
  const hand = at(0, 0.092, 0.12, 0, at(0, 0.059, 0, 0.188, g));
  box(hand, 0.007, 0.057, 0.006, iron(), 0, -0.003, 0);
  a.on((dt, t) => {
    g.visible = a.s.iris >= 2 || (a.s.iris === 1 && a.winding && a.talking());
    if (!a.talking()) a.winding = false;
    if (!g.visible) return;
    hand.rotation.z = -PI * 0.033 * t;
  });
}
function together(s) {
  return s.iris > 0 && s.bottle >= 6 && s.mill >= 6;
}
const wait = {
  Gilly: [77.176, 6.581, H, 2.097],
  Minnow: [77.44, 7.391, H, 2.847],
  Kite: [79.194, 6.458, H, -1.713],
  Tuck: [78.973, 7.692, H, -2.496],
};
function seated(a, name, reset) {
  if (!together(a.s) || a.s.moored || a.helm.out || a.s.iris > 3) return false;
  const f = a.friends[name];
  const old = f.key;
  f.place('waiting-bell', wait[name], (key) => {
    if (reset || key !== 'bow') return;
    const y = a.level.value + 0.224;
    return [
      [60.871, 13.196, y, 0, 0.285],
      [61.78, 15.418, y],
      [63.764, 18.421, y],
      [64.058, 18.45, y],
      [70.275, 18.471, H],
      [77.69, 18.465, H],
      [78.71, 10.373, H],
    ];
  });
  if (old === 'bow') f.pace = 1.868;
  return true;
}
function wind(a) {
  a.winding = true;
  const { s } = a;
  a.say(
    [
      ['Tuck', 'Here it is. It still smells of salt.', gang],
      ['Minnow', 'Do you suppose the camera remembers how to work?'],
      ['Tuck', 'I do. I’ve had my paws on that crank for the last ten minutes.'],
      ['The pavilion', 'With one brisk turn the clock drops into place. The little bell rings twice.', camera],
      ['Gilly', 'Once.', bell],
      ['You', 'I heard it go twice.'],
      ['Gilly', 'One up here, one under my feet.'],
      [
        'Minnow',
        'A line runs from the lens to a trapdoor under the green roof. It says they keep spoilt pictures in the plate room.',
        east,
      ],
      [
        'Tuck',
        '“Stay out of the water till the bell.” If he wanted a photograph of somebody swimming he ought to have said just the opposite.',
      ],
    ],
    () =>
      a.ask(
        'Kite',
        'What was he trying to keep for his picture?',
        [
          ['still', 'A smooth stretch of water.'],
          ['marks', 'The drawing he made on the beach.'],
          ['faces', 'Everyone together before they ran off.'],
        ],
        (id) => {
          s.forsake = id;
          s.iris = s.glass & 4 ? 3 : 2;
          a.save();
          const reply = {
            still: 'Excellent. Now what would you put on it?',
            marks: 'A very good drawing, too. I’m afraid the tide was going out.',
            faces: 'I once took a photograph of a whole class. They didn’t half run when I let them go.',
          }[id];
          a.say([
            ['Kite', reply],
            ...(s.iris === 3
              ? [
                  ['You', 'I think I know. I found an old print in the plate room.'],
                  ['Tuck', 'Well, come on. Spread it out on the boards.'],
                ]
              : [
                  [
                    'Gilly',
                    'There’s a way in from the wet bit of sand below us. I found it looking for a particular crab.',
                    south,
                  ],
                  ['Minnow', 'Spoilt. I suppose nobody ever asks to see what went wrong.'],
                ]),
          ]);
        },
      ),
  );
}
function reeled(a, name = 'Tuck') {
  const replies = {
    Gilly:
      'The water’s gone right out. There’s a little sandy place under the float where the bottom three steps show.',
    Minnow: 'I’d like to see the ones that never make it up here. The ones that go for nothing.',
    Kite: 'There’s an awful lot you find out about a picture from the person who didn’t want it.',
    Tuck: 'If I called down the little hole I think you’d hear me. If I called down the big one I think I’d hear you.',
  };
  a.say([
    [name, replies[name]],
    ['The plate lift', '“Orders round by the sand steps, under the pier.”', east],
  ]);
}
function taken(a) {
  const { s } = a;
  a.say(
    [
      [
        'The pavilion',
        'There’s a patch of dry board in the sun. Tuck lays the two pictures side by side.',
        a.recovered,
      ],
      ['Minnow', 'Wait. Why is it upside down?'],
      ['Gilly', 'If that were a picture of them standing on the pier, the pier would be the right way up.'],
      ['Tuck', 'He pointed the camera at the water. He got them both in. Look at the way he’s waving. He knew.'],
      ['Gilly', 'Some people wave when they fall over.'],
    ],
    () =>
      a.ask(
        'Tuck',
        'What do you think? Did he do it on purpose?',
        [
          ['yes', 'Somebody wanted still water. He planned it.'],
          ['no', 'He’s falling. The picture was an accident.'],
          ['ask', 'Let’s ask him. The teacher’s very quiet.'],
        ],
        (id) => {
          s.spoilt = id;
          a.save();
          const fore =
            id === 'yes'
              ? 'I should like that written on all my school reports. “He planned it.”'
              : id === 'no'
                ? 'I did it on purpose. Up to the bit where I stepped on an apricot.'
                : 'I was wondering if you’d notice the school tie.';
          a.say(
            [
              ['Kite', fore],
              ['The pavilion', 'Tuck puts down the corner of the print. He looks at Kite’s paws.', gang],
              ['Tuck', 'But you’ve got all your claws.'],
              ['Kite', 'I was missing one for a little while. I used to test the shutter with my finger.'],
              ['You', 'You were Iris’s assistant.'],
              [
                'Kite',
                'Eight summers. They said I was old enough to be trusted with the camera, so I sat behind it and grew old enough to be trusted with the children.',
              ],
              ['Minnow', 'And the last Saturday?'],
              [
                'Kite',
                'I made a clock to do the turning for me. I worked very hard at that clock. On the very last day I put it in and ran.',
              ],
              ['Tuck', 'You went straight in the water.'],
              [
                'Kite',
                'For a swim. Then I came out and made that picture of us in the sand. And then I went for another swim.',
              ],
              [
                'Kite',
                'I did want the reflection. I took great pains with it. I set the lens for the two of us in our best clothes, shaking hands.',
                a.recovered,
              ],
              ['Gilly', 'Are you both laughing?'],
              [
                'Kite',
                'She put the stones from the apricots on the edge of the pier. I stepped on one when the bell went. I think she may have had to save my life.',
              ],
              ['Minnow', 'She thought the picture was spoilt.'],
              [
                'Kite',
                'So did I. Every year she writes and says she still owes me one. Every year I write back and offer to come out and work the camera for her.',
              ],
              ['You', 'And then?'],
              ['Kite', 'She won’t have me back on those terms.'],
              ['Tuck', 'She’s up at the lighthouse. You could wave.'],
              ['Kite', 'I know.'],
              ['Tuck', 'I’ll come with you if you like.'],
            ],
            () => {
              s.iris = 4;
              s.tide = 4;
              a.save();
              a.say([
                ['Apricot Pier', 'For a long time there’s no sound at all but the water coming back.', bell],
                ['Minnow', 'She’ll come when she sees the flag on the camera. There’s plenty of time.'],
                ['Gilly', 'I’m going to show Tuck where the best things are in case the tide eats them.'],
                ['Tuck', 'You might give us a shout if there’s anything you want to do together.'],
              ]);
            },
          );
        },
        a.recovered,
      ),
  );
}
function conversation(a, name) {
  const { s } = a;
  if (!together(s) || s.moored || a.helm.out || s.iris > 3) return false;
  if (s.iris === 1) {
    const lines = {
      Tuck: 'The miller’s clock ticks about once a second. Give it here and we’ll see what it fits.',
      Gilly: 'I haven’t moved the camera. I sat down to catch it just in case it tried to go away.',
      Minnow: 'What have you got in your pocket? It looks remarkably like a piece of our camera.',
      Kite: 'A bit of clockwork from the mill and a present for Iris. Both in very good order.',
    };
    a.say([[name, lines[name]]], () => start(a));
  } else if (s.iris === 2) reeled(a, name);
  else taken(a);
  return true;
}
function start(a) {
  a.ask(
    'The camera',
    'The little spindle on the clock fits the keyhole.',
    [
      ['wind', 'Fit the clock'],
      ['later', 'Leave it for now'],
    ],
    (id) => {
      if (id === 'wind') wind(a);
    },
    camera,
  );
}
export function bells(a) {
  clock(a);
  const x = 76.862,
    z = 8.085;
  const prints = at(x, H + 0.013, z, 0, a.live);
  laid(prints, -0.177, 0.001, 0, 0.332, 0.153, noonPrint(), -0.042);
  laid(prints, 0.164, 0.003, 0, 0.322, 0.176, proof(2, true), 0.014);
  a.recovered = () =>
    view(
      [x, H + 0.542, z + 0.106],
      [x, H + 0.015, z + 0.023],
      (360 / PI) * Math.atan(Math.max(0.217, 0.396 / eye.aspect) / 0.547),
    );
  a.on(() => {
    prints.visible = a.s.iris === 3 && a.talking();
  });

  const before = a.spareHour,
    old = a.pals;
  a.reset(() => {
    a.winding = false;
  });
  a.spareHour = (name, reset) => seated(a, name, reset) || before?.(name, reset);
  a.pals = (name) => conversation(a, name) || old?.(name);
  const ready = () => together(a.s) && !a.s.moored && !a.helm.out;
  a.crankLabel = () => {
    if (!ready()) return;
    return [null, 'Fit the clock', 'Inspect the bell wire', 'Show them the picture'][a.s.iris];
  };
  a.crank = () => {
    if (!ready() || a.s.iris > 3) return false;
    if (a.s.iris === 1) wind(a);
    else if (a.s.iris === 2) reeled(a);
    else taken(a);
    return true;
  };
}

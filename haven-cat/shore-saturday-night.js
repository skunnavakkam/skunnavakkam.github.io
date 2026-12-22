import { DECK as H } from './shore-coast.js';
import { view } from './shore-company.js';
import { shutter } from './shore-shutter.js';

const flag = () => view([76.467, H + 0.664, 8.732], [78.133, H + 1.223, 7.136], 43);
const beacon = () => view([13.271, 9.306, 7.163], [9.478, 8.756, 9.622], 44);
const centre = () => view([76.632, H + 1.808, 8.233], [78, H + 0.423, 5.996], 51);
const brass = () => view([77.562, H + 1.052, 7.648], [77.961, H + 0.536, 6.985], 42);
const little = () => view([77.713, H + 0.544, 6.483], [77.394, H + 0.364, 5.852], 46);
const chairs = () => view([79.418, H + 0.642, 6.917], [78.306, H + 0.333, 5.903], 34);
const along = () => view([75.006, H + 0.858, 6.406], [78.391, H + 0.382, 5.794], 41);
const right = () => view([78.286, H + 0.521, 6.397], [78.404, H + 0.373, 5.868], 39);
const tuck = () => view([77.998, H + 0.506, 6.312], [78, H + 0.362, 5.745], 39);
const teacher = () => view([78.103, H + 0.531, 6.407], [78.504, H + 0.387, 5.901], 37);
const farewell = () => view([76.636, 3.381, 11.722], [78.133, 3.01, 6.248], 53);

function wave(a) {
  const { s } = a;
  s.buddy = '';
  s.iris = 5;
  s.waved = true;
  a.save();
  const opening =
    s.walks & 8
      ? 'Your friend in the water has gone a great deal faster than we did.'
      : 'I see she’s been keeping an eye on us. How extremely like her.';
  a.say([
    ['Tuck', 'Is that as high as it’ll go?', flag],
    [
      'The Daymark',
      'A red handkerchief comes through the rail, twists once in the air and vanishes.',
      () => {
        a.waveHand?.();
        return beacon();
      },
    ],
    ['Kite', opening, flag],
    [
      'A little later',
      'A soft knock from under the boards. The little plate lift has brought up a photographer.',
      centre,
    ],
    ['Iris', 'Hello, you.'],
    ['Kite', 'I’ve come for my picture.'],
    [
      'Iris',
      'I’ve come to say I’m sorry. I asked you to stand straight, then I went and left those wretched stones right under your feet.',
    ],
    ['Kite', 'Have you got the one where we’re both laughing?'],
    ['Iris', 'The spoilt one?'],
    ['Kite', 'There. We’ve got our picture.'],
    ['At the camera', 'She takes the old print. The tip of one ear folds itself inside out.', right],
    ['Iris', 'So we have. Somebody write “sold” on it.'],
    ['Tuck', 'Six of us, then. Seven with the rat.', centre],
    ['Iris', 'What rat?'],
    ['Tuck', 'The one who comes instead of the cat. I’d like both of them in it.'],
    [
      'Gilly',
      s.bet === 'run'
        ? 'You said you could run from one end of a photograph to the other. I distinctly remember.'
        : 'Iris managed three of herself before breakfast.',
      little,
    ],
    ['Kite', 'Who’s got the end of the cord?'],
    [
      'Tuck',
      s.shipWish === 'pal'
        ? 'I haven’t. I’m right here in the middle.'
        : 'The clock has. I’m going to sit in the middle.',
      centre,
    ],
    [
      'Iris',
      'And a gold cushion at either end for you. Take your place when you’re ready. You’ll hear a bell each time the shutter goes past one.',
      along,
    ],
  ]);
}
const lines = {
  Tuck: 'I’ve never sat in the middle before. You can tell who’s breathing by the way the stools wobble.',
  Gilly: 'I can do my part of this with my eyes shut. Minnow says I mustn’t.',
  Kite: 'I tried to look wise in my first portrait. Now I’m trying not to look quite so tired.',
  Minnow: 'The lens goes past us one at a time. I can blink all I like so long as it’s not my turn.',
  Iris: 'Let the clock start at your end. I like a little space between the people so you can see the water.',
};
function miss(a, kind) {
  const { studio, reset } = a.portrait;
  const { s } = a;
  const words = {
    west: [['Tuck', 'The red end is empty. I’d been hoping for company.', -0.972]],
    east: [['Gilly', 'Nobody at the green end. The stitching on that cushion is very good.', 0.966]],
    alone: [
      [
        'Minnow',
        s.negative[0]?.[4] ? 'Look at that. The same rat twice.' : 'Look at that. The same cat twice.',
        -0.944,
      ],
      ['Tuck', 'And what’s the other one supposed to tell the class?', 0.944],
    ],
    middle: [['Kite', 'I believe somebody walked through that part of the photograph. I know that tail.']],
  };
  const lead = [
    ['The strip', 'A line of faces comes out on the paper. The end curls up in the warmth of your paw.'],
    ...words[kind],
    ['Iris', 'I’ll take another. I’ve got film enough to reach the lighthouse.'],
  ];
  studio.show(lead, reset);
}
function sign(a) {
  const { s } = a;
  a.ask(
    'Tuck',
    'What shall we write on the back? It has to go through the letterbox.',
    [
      ['water', 'Leave the middle clear so she can draw.'],
      ['debt', 'Put two tickets in with it.'],
      ['together', 'Write down an arrangement for next Saturday.'],
    ],
    (id) => {
      s.caption = id;
      const reply = {
        water: [
          ['You', 'We could each sign under our own tail. Then they could draw their own picture in the middle.'],
          ['Minnow', 'I’ll send her a pencil. I’ve a nice red one left.'],
          ['Gilly', 'She does lovely people. All hers have pockets, even if they’ve got no clothes on.'],
        ],
        debt: [
          ['You', 'I’ve still got the sports pages. We could cut two tickets out of them.'],
          ['Kite', 'I hope the railway takes them.'],
          ['Tuck', 'They’re tickets for my basket. I take them.'],
          [
            'Tuck',
            s.order === 'appeal'
              ? 'They’re the first tickets in the history of the railway that come with supper.'
              : 'They come with a sandwich and the front end of the handle.',
          ],
        ],
        together: [
          ['You', '“We’ll wait by the palm until you’ve both got here.”'],
          ['Kite', 'Suppose the van won’t wait.'],
          ['Tuck', 'Then one of us stays.'],
          ['Gilly', 'Two, if you want the other half of this sandwich.'],
          ['Minnow', 'If you’re all too late you can have a picnic under the palm.'],
        ],
      };
      a.say(
        [
          ...reply[id],
          [
            'Iris',
            'I’d better make you an enlargement. Little brothers are very hard on small photographs.',
            right,
          ],
          ['Tuck', 'Have you had a good holiday, Kite?'],
          ['Kite', 'Very. I think I may come again.'],
          ['Iris', 'You can come as often as you like. On one condition.'],
          ['Kite', 'I know. No work.'],
          ['Iris', 'No. Next time on the step I want a story out of you.', chairs],
        ],
        () => {
          s.iris = 8;
          s.tide = 5;
          a.save();
          a.say([
            ['Apricot Pier', 'By the time the sun goes behind the bridge, the photograph has dried.', farewell],
            ['Tuck', 'She’ll be waiting to hear about the sea. I left the basket up by the newspaper van.'],
            ['Minnow', 'I wonder which end of us she’ll see first.'],
          ]);
        },
      );
    },
    centre,
  );
}
function found(a) {
  const { studio, candid } = a.portrait;
  const { s } = a;
  const which = candid();
  if (which !== 'both') return miss(a, which);
  const first = s.negative[0][4] ? 'rat' : 'cat';
  const second = first === 'rat' ? 'cat' : 'rat';
  const word = s.negative[0][4]
    ? 'You’ve got a fine pair of whiskers. I should keep them.'
    : 'If I was that colour I’d call it ginger marmalade.';
  studio.show(
    [
      ['The photograph', 'Seven faces. Six shadows on the boards.'],
      ['Gilly', word, -0.972],
      ['Minnow', 'Look where your tail goes out of the picture on this side. A ' + first + '.', -0.943],
      ['Minnow', 'And here’s the other end of you. A ' + second + '.', 0.973],
      [
        'Kite',
        s.medal
          ? 'I’ve won the cup twice and this is the first time anybody’s given me a photograph to go with it.'
          : 'I didn’t think I should ever see myself beside you in one of these.',
        0.423,
      ],
      ['Iris', 'It suits you.', 0.428],
      ['Tuck', 'Can I have a look?'],
      ['Tuck', 'Oh.', 0.015],
      ['Gilly', 'What?'],
      ['Tuck', 'I look just like me.', 0.019],
    ],
    () => {
      s.iris = 7;
      a.save();
      a.say(
        [
          [
            'The photographer',
            'Iris tears off a narrow strip of paper. It measures exactly one inch from the top of the sky to the tips of the paws.',
            centre,
          ],
          [
            'Kite',
            'The first picture I ever took was a picture of a cricket match. Afterwards I couldn’t tell who’d won.',
          ],
          ['Tuck', 'You can tell we came. That’s what she asked.'],
          [
            'Minnow',
            s.headline
              ? 'She’s the one person missing from the Board of Trade’s figures. I wonder how many more there are.'
              : 'If we’d gone back in time for them we could have been in the picture with her and her brother.',
          ],
        ],
        () => sign(a),
      );
    },
  );
}
function ready(a) {
  const { s } = a;
  return s.iris >= 4 && !s.moored && !a.helm.out && !a.post.out;
}
function frame(a) {
  const { s } = a;
  if (s.iris === 4) return wave(a);
  if (s.iris === 5)
    return a.say([
      ['The camera', 'The clock is wound. Between its paws and the shutter is a long brass rod.', brass],
      ['A small plate', '“Iris. Panoramic portraits. One sitting. Please stay quite still till the bell.”', brass],
      ['Tuck', 'I can’t see anybody on the gold cushions.', centre],
    ]);
  if (s.iris === 6) return found(a);
  if (s.iris === 7) return sign(a);
  a.portrait.studio.show([
    ['Apricot Pier', '“Saturday. The class at the sea. A single exposure.”'],
    [
      'On the border',
      s.caption === 'water'
        ? 'Every sitter has signed just under the end of a tail.'
        : s.caption === 'debt'
          ? 'Two perforated slips of newspaper wait in a little pocket.'
          : '“Wait under the palm.”',
    ],
  ]);
}
export function portraits(a) {
  const item = shutter(a);
  a.portrait = item;
  const views = { Kite: teacher, Tuck: tuck, Gilly: little, Minnow: little, Iris: right };
  a.studioView = (name) => {
    if (!item.rig.visible() || !views[name]) return;
    const f = a.friends[name];
    if (f.path?.length) return centre();
    return views[name]();
  };
  const old = a.crank,
    oldLabel = a.crankLabel,
    oldTalk = a.later,
    iris = a.friends.Iris;
  const oldIris = iris.talk,
    oldPost = a.lightkeeper;
  a.crank = () => {
    if (!ready(a)) return old?.();
    frame(a);
    return true;
  };
  a.crankLabel = () => {
    if (!ready(a)) return oldLabel?.();
    return ['Raise the flag', 'Look at the clock', 'Take the print', 'Address the picture', 'Look at the print'][
      a.s.iris - 4
    ];
  };
  a.lightkeeper = () => {
    if (a.s.iris === 8 && !a.s.complete) {
      iris.fixed = false;
      iris.place('after-sitting', [79.092, 7.729, H, -2.417], () => [[79.132, 6.534, H, 0, 0.132]]);
    } else oldPost();
  };
  function speak(name) {
    if (!item.rig.visible()) return false;
    if (a.s.iris >= 6) {
      frame(a);
      return true;
    }
    a.say([[name, lines[name]]]);
    return true;
  }
  a.later = (name) => speak(name) || oldTalk(name);
  iris.talk = () => {
    if (speak('Iris')) return;
    if (a.s.iris === 8) {
      a.say([
        [
          'Iris',
          'I’ve saved the bit you can’t see. The photographer’s always got a little more than she lets on.',
        ],
      ]);
      return;
    }
    oldIris();
  };
}

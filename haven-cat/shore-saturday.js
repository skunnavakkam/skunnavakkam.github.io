import { DECK as H } from './shore-coast.js';

const { PI, hypot } = Math;
export function ticket(ctx, depart) {
  const s = ctx.state;
  if (s.met)
    return ctx.ask(
      'The Saturday van',
      'A nice hollow between the sports pages. Go back to Apricot Pier?',
      [
        ['ride', 'Climb in'],
        ['later', 'Stay here'],
      ],
      (id) => {
        if (id === 'ride') depart();
      },
    );
  ctx.say(
    [
      [
        'A luggage label',
        'SATURDAY. East Bay edition. Deliver six dozen papers and one extremely light lunch to Apricot Pier.',
      ],
      ['Inside the lunch', 'Shove your tail in. He counts the tails.'],
      ['You', 'Tuck? How many of you are in there?'],
      ['Tuck', 'He thinks two.'],
    ],
    () =>
      ctx.ask(
        'Minnow',
        'We promised to bring back an inch of sea. There’s room for you if you don’t mind a corner of the crossword in your ear.',
        [
          ['ride', 'Squeeze in beside Tuck'],
          ['later', 'Keep a seat for me'],
        ],
        (id) => {
          if (id === 'ride') depart();
        },
      ),
  );
}
export function offDuty(a) {
  const { s } = a;
  const fare =
    s.order === 'appeal'
      ? [
          ['You', 'I thought you’d found another train.'],
          [
            'Tuck',
            s.vote
              ? 'I did. It went as far as the window. We had a vote and changed to the van.'
              : 'We missed the connection on the window sill.',
          ],
          [
            'Gilly',
            'We sold our tickets, bought supper and got here anyway. I should very much like to count that twice.',
          ],
        ]
      : s.order === 'execute'
        ? [
            ['Tuck', 'Finch couldn’t lend us the fare. She’s in trains now.'],
            ['You', s.fare ? 'She promised me somebody would get a ride on one.' : 'Does it pay well?'],
            ['Tuck', 'She bought a paper. She let me take it back. I took it the long way.'],
          ]
        : [
            ['You', 'I thought you had tickets.'],
            [
              'Gilly',
              s.pudding
                ? 'We traded them. There was a person in the pudding tin who had never had a pudding.'
                : 'We traded them to take somebody else next time.',
            ],
            ['Tuck', 'This way we all get to see the sea from the front row.'],
          ];
  a.say(
    [
      [
        'Saturday',
        'Four copies of the crossword have been solved in the dark. Somebody has eaten the sports pages.',
      ],
      ...fare,
      ['Minnow', 'There’s a new girl at school. She missed the van because she was going back for her brother.'],
      ['Gilly', 'I asked what she’d like us to bring her. She measured the letterbox.'],
      ['Tuck', 'One inch of sea, please. Any length.'],
      ['Kite', 'Last one down the pier has to explain to me what that means.'],
    ],
    () => {
      s.hello = true;
      s.ran = true;
      a.save();
    },
  );
}
const betLines = {
  kin: [
    'Tuck',
    'Thank you. All I had to do was put a collar on Gilly once and my own mother would have been taken in.',
  ],
  glass: [
    'Gilly',
    'There must be a way of bending a mirror so it’s all right round again. Think what a good look you could get at the back of your own head.',
  ],
  copies: [
    'Minnow',
    'You’d have to be quite good with scissors. I have a pair in my bag. The only thing you can cut with them is gauze.',
  ],
  run: [
    'Gilly',
    'Very nice. When we get back I’ll give you all afternoon to run from one end of a photograph to the other. I’ll time you.',
  ],
};
export function history(a) {
  const { s } = a;
  const show = a.oldPrint;
  const explain = () => {
    a.ask(
      'A morning off',
      'A cheese sandwich says you can’t explain those three rats.',
      [
        ['kin', 'They’re sisters.'],
        ['glass', 'A pair of mirrors.'],
        ['copies', 'The printer put them in.'],
        ['run', 'One rat. She ran.'],
      ],
      (id) => {
        s.ran = s.hello = true;
        s.bet = id;
        s.tide = 1;
        a.save();
        a.say([
          betLines[id],
          [
            'Minnow',
            'See the stamp? Iris. The Sun Rooms down by the wharf do prints like these. I want to see inside.',
          ],
          ['Gilly', 'I’m going over to the rock pools. I know a way to tell two people apart.'],
          [
            'Tuck',
            'Come and look at that gull with me before you go. There’s something funny about its breakfast.',
          ],
        ]);
      },
      show,
    );
  };
  if (s.found) return explain();
  s.found = true;
  a.save();
  a.say(
    [
      ['The brass slot', 'A few grains of sand fall out, followed by a print. A strip of sky, an inch high.'],
      ['Minnow', 'Somebody’s already done it.', show],
      ['Gilly', 'The three little rats went to the seaside.', show],
      ['Tuck', 'They’ve all got the same scarf.', show],
      ['Gilly', 'So? You’ve got my collar on. You’ve had it on for three months.'],
      ['Minnow', 'Turn it over.'],
      ['The back', '“My first morning off in eight years. I went alone.” Signed, Iris.', show],
      ['Tuck', 'Oh, good. A bet.'],
    ],
    explain,
  );
}
function recall(a) {
  const show = a.oldPrint;
  const again = () =>
    a.say(
      [
        [
          'The print',
          'The left rat has a basket of apricots. The middle one is eating one. The right one has a cup of tea.',
          show,
        ],
        ['The back', '“My first morning off in eight years. I went alone.”', show],
      ],
      () => {
        a.s.pin = true;
        a.save();
      },
    );
  a.say([['A morning off', 'Iris, Nº 6. Apricot Pier.', show]], () =>
    a.ask(
      'The print',
      'Where do you want a closer look?',
      [
        ['ear', 'The rats'],
        ['back', 'The water'],
        ['caption', 'The bottom edge'],
      ],
      (id) => {
        if (id === 'ear') return again();
        a.say([
          id === 'back'
            ? ['Wake', 'The ferry has made an unusually long stripe on the water.', show]
            : [
                'The edge',
                'Under the border, small enough to miss, are the words “One sitting. No studio work.”',
                show,
              ],
        ]);
      },
      show,
    ),
  );
}
const group = [
  ['Gilly', 77.114, 38.419, 77.176, 7.546, 2.64],
  ['Tuck', 78.727, 38.818, 78.956, 7.912, 2.73],
  ['Minnow', 77.688, 38.976, 77.191, 6.546, 2.17],
];
function position(a, dt, t, reset) {
  const { s, x, z, friends: f } = a;
  if (!reset && !s.ran && ((z < 39.503 && Math.abs(x - 78) < 3.3) || (x >= 0 && z < 24.551))) {
    s.ran = true;
    s.hello = true;
    a.save();
  }
  const close = (u, v, r = 12) => hypot(x - u, z - v) < r;
  for (const [name, u, v, dx, dz, speed] of group) {
    const r = f[name];
    if (!s.ran) r.place('start', [u, v, H + 0.022, 0]);
    else if (!s.bet) {
      const start = r.key;
      r.place('camera', [dx, dz, H, 0], () =>
        !reset && close(u, v, 20)
          ? [
              [u, 31, H + 0.002, PI],
              [u, 17, H, PI],
              [dx, 11.178, H, PI],
            ]
          : null,
      );
      if (start === 'start' && r.path) r.pace = speed;
    }
  }
  if (s.tide >= 3 && a.afternoon?.(dt, t, reset)) return;
  const teacher = f.Kite;
  teacher.place('picnic', [89.438, 31.482, H + 0.028, -1.29]);
  if (!s.bet) return;
  const invitee = (name, key, home, from) => {
    const npc = f[name];
    const lingering = key !== 'pier' && npc.key === 'camera' && close(78, 7, 12.6) && !reset;
    if (lingering) return;
    const still =
      key === 'lunch' && npc.key !== null && npc.key !== 'lunch' && npc.nearby(14) && !close(90, 31, 10.8);
    if (still) return;
    npc.place(key, home, from);
  };
  if (!a.ferry?.(reset)) {
    if (s.tuck >= 4) invitee('Tuck', 'lunch', [90.681, 31.866, H + 0.028, -2.81]);
    else if (s.angles === 7 || s.tuck >= 2) {
      const onBeach = close(81, 5, 18.1) && f.Tuck.key === 'pier' && !reset;
      if (!onBeach) invitee('Tuck', 'point', [42.299, 36.547, 3.623, 1.846]);
    } else
      invitee('Tuck', 'pier', [80.243, 5.318, H, 1.74], (was) =>
        was === 'camera' ? [[79.353, 6.737, H, 2.742]] : null,
      );
  }
  if (s.gilly >= 4) invitee('Gilly', 'lunch', [89.598, 30.364, H + 0.028, 0.288]);
  else invitee('Gilly', 'pool', [27.166, 24.269, 1.838, 0.268]);
  if (s.minnow >= 4) invitee('Minnow', 'lunch', [91.341, 31.452, H + 0.028, -1.273]);
  else a.keepMinnow(invitee, reset);
}
function questions(a) {
  const { s } = a;
  if (!s.hello) return offDuty(a);
  if (!s.found)
    return a.say([
      ['Tuck', 'There’s a bit of the sea sticking out of the back of that brass thing.'],
      ['Minnow', 'A camera. Wait, let me get my teeth on it.'],
    ]);
  return history(a);
}
export function saturday(a) {
  a.where = (...args) => position(a, ...args);
  a.cameraLabel = () =>
    !a.s.found ? 'Pull the paper' : !a.s.bet ? 'Take the bet' : (a.crankLabel?.() ?? 'Peer into the lens');
  a.handle = () => {
    if (!a.s.bet) {
      if (!a.s.hello) return offDuty(a);
      return history(a);
    }
    if (a.crank?.()) return;
    a.say([
      ['A brass plaque', '“Iris. Portraits at the pier. Full party or no charge.”'],
      ['The camera', 'The lens is pointed out towards the water. There’s a keyhole on the side.'],
    ]);
  };
  a.revisit = () => recall(a);
  for (const [name] of group) {
    const r = a.friends[name];
    r.talk = () => {
      if (!a.s.bet) return questions(a);
      if (a.reunion?.(name)) return;
      if (a.child?.[name]) return a.child[name]();
      a.say([[name, 'Save me a place.']]);
    };
    r.title = () => (!a.s.hello ? 'Peep under the papers' : 'Talk to ' + name);
  }
  a.friends.Kite.talk = () =>
    a.picnic ? a.picnic() : a.say([['Kite', 'I packed a sandwich for everyone and two for the gulls.']]);
  a.child = {};
}

// III. An experiment of Button’s. A confederate can wait behind a wall or
// follow a visible player. Posts are ordinary props, with no separate screen.
import {
  chapter,
  field,
  friend,
  sentry,
  bell,
  flag,
  book,
  seal,
  spool,
  room,
  escort,
  choose,
  reply,
  say,
  seed,
  favorite,
  noise,
  R,
  P,
  C,
  B,
  names,
  stakes,
  reverse,
  display,
  signs,
} from './quiet-kit.js';

const teacher = [24.99, 12.33];
const innFlags = [
  [22.63, 10.43],
  [25.49, 9.86],
  [26.86, 12.92],
  [24.7, 14.37],
];
const firstWord = (s) => ['mlg', 'sgm', 'lgs', 'msl', 'lmg', 'gms'][seed(s, 6, 13)];
const secondWord = (s) => ['gmls', 'llgm', 'sgsl', 'lgsm', 'ssmg', 'gmms'][seed(s, 6, 16)];
const talkWith = (at, word, options = {}) => friend(B, at, 'Watch Button sign', { play: word, ...options });
function spell(s, mirror) {
  const word = mirror ? secondWord(s) : firstWord(s);
  const lines = mirror
    ? [
        [B, 'Right. Now we both know you saw what I meant.'],
        [R, 'Teach me.'],
        [B, 'That might be a terrible idea. I’d like a second opinion.'],
      ]
    : [
        [B, 'You can spell my name. Good. But people sometimes pretend they saw.'],
        [
          B,
          'The other half of a greeting is the echo. Watch the next word, then send it back with the last flag first.',
        ],
      ];
  return {
    ...field(
      mirror ? 'Send Button’s echo in reverse' : 'Copy Button’s name on the flags',
      [24.3, 12.4],
      talkWith(teacher, word),
      stakes(innFlags, mirror ? reverse(word) : word, { lines }),
      spool([24.09, 11.56], 'Lower my flags', {
        resetAnswer: true,
        feedback: ['The flags drop', 'A clean start.'],
      }),
    ),
    note: mirror
      ? 'An echo runs from the last flag to the first. The reel clears my reply.'
      : 'The four flags are letters. Button will show me the word again if I ask.',
  };
}
const alphabet = chapter(
  'The girl who taught the captains',
  (s) =>
    s.decisions.teacher === 'rook'
      ? 'Button let Rook in on the echo. He’ll recognise the return sign.'
      : 'Only Button and I know the echo. Rook still signs everything in the same order.',
  () =>
    field(
      'Attend Button’s lesson on the inn path',
      [23.6, 12.3],
      friend(B, teacher, 'Unroll the little standards', {
        lines: [
          [B, 'I want my brothers to answer for themselves. A small flag could do it. We already have four.'],
          [
            B,
            'Moon, Gate, Leaf and Star. I can spell the name of everyone I know with those four. Except the fish. I can’t pronounce it.',
          ],
          [B, 'Watch my paws. Then go around the garden and raise the same flags in the same order.'],
        ],
      }),
      innFlags.map((p, i) => flag(p, signs[i])),
    ),
  (s) => spell(s, false),
  (s) => spell(s, true),
  () =>
    field(
      'Decide who learns the echo',
      [24.3, 12.4],
      friend(
        B,
        teacher,
        'Answer Button',
        choose(
          B,
          'Shall Rook learn the echo too?',
          reply(
            'Yes. Someone has to try breaking it.',
            [
              [R, 'I accept this sacred responsibility with entirely too much enthusiasm.'],
              [
                B,
                'Field test. Get me into Aumann without the watch catching either of us. We start at the inn flag.',
              ],
            ],
            { set: { teacher: 'rook' } },
          ),
          reply(
            'Keep it between us until we’ve tested it.',
            [
              [R, 'Oh, good. An excuse to spy.'],
              [B, 'Walk me into Aumann without letting them see us. The inn flag is the first safe post.'],
            ],
            { set: { teacher: 'button' } },
          ),
        ),
      ),
      friend(R, [25.63, 12.74]),
      flag([24.33, 12.47], 'l'),
    ),
);

const start = [24.86, 10.48];
const lines = {
  garden: [start, [21.92, 5.93], [16.14, 5.74], [11.74, 3.36]],
  court: [start, [21.6, 17.59], [11.51, 18.62], [5.14, 17.43]],
};
const trips = {
  garden: [
    [
      [25.93, 6.08],
      [22.92, 7.53],
      [21.13, 3.66],
      [25.71, 3.38],
    ],
    [
      [17.86, 4.27],
      [17.87, 7.22],
      [14.15, 8.54],
      [13.13, 4.09],
    ],
    [
      [13.55, 4.51],
      [11.8, 1.32],
      [8.98, 1.08],
      [9.13, 3.73],
    ],
  ],
  court: [
    [
      [25.67, 14.54],
      [24.59, 17.93],
      [26.56, 18.86],
      [26.73, 12.66],
    ],
    [
      [18.61, 17.42],
      [14.78, 19.2],
      [18.28, 21.92],
      [19.14, 18.86],
    ],
    [
      [9.08, 20.52],
      [5.13, 18.07],
      [5.83, 15.12],
      [7.06, 13.83],
      [5.14, 17.84],
    ],
  ],
};
function leg(s, n) {
  const side = s.decisions.side ?? 'garden';
  const path = lines[side],
    here = path[n],
    there = path[n + 1];
  const prompt =
    side === 'court'
      ? [
          'Lead Button toward the south lawn',
          'Cross the lawn to the next Leaf',
          'Bring Button through the Aumann porch',
        ]
      : ['Lead Button to the inn door', 'Cross the threshold together', 'Pass the registration desk together'];
  const at =
    side === 'court'
      ? [
          [23, 16.44],
          [14.1, 18.9],
          [5.94, 16.62],
        ]
      : [
          [23.7, 6.7],
          [17.8, 6.72],
          [13.01, 4.07],
        ];
  return {
    ...field(
      prompt[n],
      at[n],
      escort(B, here, { pace: 1.34, reach: 4.37 }),
      flag(here, 'm', null, { scale: 0.74 }),
      flag(there, 'l', 'Sign in together', {
        with: [B, 1.93],
        quiet: true,
        wood: true,
        feedback: n < 2 ? ['Leaf', 'Button knots a little flag to the post.'] : undefined,
        lines:
          n === 2
            ? [
                [B, 'That’s one journey the register could never have seen. We’ve put a name through the door.'],
                [
                  B,
                  'Rook promised he’d try to copy it. I’d quite like to see his paws when he thinks no one’s looking.',
                ],
              ]
            : undefined,
      }),
      sentry(n === 1 ? R : P, trips[side][n], { view: 3.63, pace: 1.07, dwell: 1.16, scan: 1.05, cone: 0.91 }),
    ),
    cover: true,
    note: 'Button follows by sight. A flat paw asks her to wait. We regroup at the last post if we’re caught.',
  };
}
const company = chapter(
  'A corridor of eyes',
  (s) =>
    s.decisions.side === 'garden'
      ? 'We crossed by the inn door. A small flag on every turn.'
      : 'We took the long way under the south windows. Nobody had to shout.',
  () =>
    field(
      'Agree on a way into Aumann Hall',
      [24.12, 10.86],
      friend(
        B,
        start,
        'Choose a crossing',
        choose(
          B,
          'I’ll follow while I can see you. Tap me if you want me to wait or come along. If they raise red I’ll double back to our last post. Which way?',
          reply(
            'Past the garden gate.',
            say(B, 'Straight through the inn door. From one Leaf to the next. Stay where I can see you.'),
            { set: { side: 'garden' } },
          ),
          reply(
            'Round by the south windows.',
            say(B, 'The long way. I like the lawn. From one Leaf to the next, all the way to the porch.'),
            { set: { side: 'court' } },
          ),
        ),
      ),
      flag([25.26, 10.46], 'l'),
    ),
  (s) => leg(s, 0),
  (s) => leg(s, 1),
  (s) => leg(s, 2),
  (s) =>
    field(
      'Look under the registration desk',
      room.desk,
      book([16.57, 3.28], 'Look for Rook’s copy', {
        form: 'rat',
        range: 0.54,
        lines: [
          [
            'The street register',
            s.decisions.teacher === 'rook'
              ? 'A perfect echo. Then a second one. Beside the second is a recipe for copying a signature.'
              : 'A word in the wrong order. A neat line through it. Beside it, “Find someone who knows.”',
          ],
          [B, 'There goes my brother in the gold scarf. He always fidgets when he’s carrying a secret.'],
        ],
      }),
      flag([17.74, 4.1], 'g'),
    ),
);

const stops = [
  [16.63, 5.61],
  [13.04, 9.07],
  [8.67, 10.58],
  [6.27, 8.28],
  [6.2, 3.88],
  [11.77, 3.29],
];
const marks = [
  [12.73, 8.84],
  [8.96, 10.34],
  [6.43, 7.76],
];
const letters = (s) => ['sgm', 'glm', 'gls', 'mlg'][seed(s, 4, 9)];
function spy(s) {
  const word = letters(s);
  return {
    ...field(
      'Read Picket’s three signals unseen',
      [10.71, 7.81],
      sentry(P, stops, {
        pace: 0.98,
        pause: [1.5, 2.9, 3.21, 3.29, 1.72, 1.71],
        look: [stops[1], ...marks],
        courier: true,
        scan: 0.66,
        startNear: 5.41,
      }),
      sentry(
        R,
        [
          [11.78, 10.24],
          [7.05, 9.69],
          [5.86, 5.46],
          [8.47, 3.74],
          [12.73, 5.16],
        ],
        {
          view: s.decisions.side === 'garden' ? 3.87 : 4.21,
          pace: 1.08,
          scan: 1.44,
          cone: 1.01,
        },
      ),
      marks.map((p, i) => seal(p, word[i], null, { scale: 0.88 })),
    ),
    trail: {
      name: P,
      range: 4.05,
      stops: marks.map((_, id) => ({
        id,
        stop: id + 1,
        crest: word[id],
        detail: ['First, ', 'Second, ', 'Last, '][id] + names[word[id]] + '.',
      })),
    },
    note: 'The gold scarf crosses the room behind the sofas. I have to see all three stops.',
  };
}
const islandPosts = [
  [5.46, 4.14],
  [3.71, 8.42],
  [6.84, 8.93],
  [5.95, 6.51],
];
const impostor = chapter(
  'A voice in the next room',
  'A signal can be copied round a corner. Rook’s friend won a seat in two names.',
  spy,
  (s) => ({
    ...field(
      'Send the answer back across the sofas',
      [5.37, 6.37],
      stakes(islandPosts, reverse(letters(s)), {
        quiet: true,
        lines: [
          [P, 'That’s the echo. Rook, the pupil’s here!'],
          [R, 'Count her present.'],
          [P, 'Wait. Who was I supposed to have seen?'],
        ],
      }),
      sentry(
        R,
        [
          [6.78, 9.54],
          [5.76, 6.39],
          [6.84, 4.07],
          [4.67, 3.34],
          [2.35, 7.03],
        ],
        {
          pace: 1.02,
          cone: 1.04,
          scan: 1.57,
          view: 4.19,
        },
      ),
      spool([4.41, 5.96], 'Let the flags fall', { resetAnswer: true, quiet: true }),
    ),
    note: 'Picket signed ' + display(letters(s)) + '. The echo has to travel back unseen.',
  }),
  () =>
    field(
      'Confront Picket behind the sofas',
      room.aumann,
      friend(P, [9.93, 5.87], 'Show who answered', {
        lines: [
          [
            P,
            'I was outside. Rook was inside. The new pupil could have been half a mile away for all either of us knew.',
          ],
          [
            P,
            'If you leave two runners out of sight of each other, they can make one echo go round the whole school.',
          ],
          [P, 'Rook says he can tell which trick you’ll try next. There’s an envelope under his red flag.'],
        ],
      }),
      flag([10.83, 5.85], 's'),
    ),
);

const forecastAt = [6.2, 12.91];
const forks = [
  [4.53, -1.41, 0.532],
  [4.14, 0.07],
  [1.98, 7.28],
  [4.56, 11.68],
];
const forecast = (s) =>
  s.habits.meow + s.habits.squeak >= 3
    ? 'leaf'
    : s.habits.changed >= 3
      ? 'star'
      : favorite(s) === 'rat'
        ? 'gate'
        : 'moon';
const guessed = (s) => s.decisions.prediction ?? forecast(s);
const choices = ['moon', 'gate', 'leaf', 'star'];
function redoubt(s) {
  const i = choices.indexOf(guessed(s));
  const posts = [
    bell(forks[0], 'Press Moon with a cat’s paw', { crest: 'm', form: 'cat', quiet: true }),
    seal(forks[1], 'g', 'Pull Gate from under the table', { form: 'rat', quiet: true, range: 0.49 }),
    spool(forks[2], 'Unwind the unguarded Leaf', { quiet: true, away: [R, 3.3] }),
    flag(forks[3], 's', 'Raise Star in Picket’s sight', { seen: [P], hidden: [R] }),
  ];
  posts.forEach((post, j) => {
    post.crest = signs[j];
    post.set = { bet: choices[j] };
    post.lines = [['Seal in wax', 'A ' + choices[j] + ' on the outside of the envelope. Rook’s guess is inside.']];
  });
  const routes = [
    [
      [5.56, 0.72],
      [4.94, -0.91],
      [2.48, 1.06],
      [3.83, 3.15],
      [6.16, 2.01],
    ],
    [
      [4.48, 1.33],
      [2.04, -0.29],
      [4.24, -0.79],
      [6.43, 1.86],
      [5.57, 4.12],
    ],
    [
      [2.15, 8.19],
      [1.85, 6.14],
      [4.01, 7.11],
    ],
    [
      [3.79, 10.29],
      [4.51, 12.26],
      [2.26, 13.67],
      [6.72, 11.25],
      [6.49, 7.37],
    ],
  ];
  return {
    ...field(
      'Commit to a seal in western Aumann',
      [4.19, 6.04],
      posts,
      sentry(R, routes[i], { view: 4.48, scan: 1.18, pace: 0.99 }),
      sentry(
        P,
        [
          [5.23, 10.13],
          [3.64, 11.37],
          [2.25, 12.61],
          [4.31, 14.54],
          [6.72, 13.2],
          [7.06, 8.66],
        ],
        { view: 3.94 },
      ),
    ),
    search: 7.66,
    warn: false,
    note: 'Moon needs a cat on the sofa, Gate a rat under the table. Leaf needs Rook far away. Star requires Picket alone to witness it.',
  };
}
const wagers = chapter(
  'A terrible gambler',
  (s) =>
    guessed(s) === s.decisions.bet
      ? 'Rook wrote down my move before I made it. I’ll have to surprise him.'
      : 'I surprised Rook. He’s taken to watching the moves I pass up.',
  (s) =>
    field(
      'Find the sealed wager by the beanbags',
      [4.71, 12.36],
      flag(forecastAt, 'g', 'Put a paw on the envelope', {
        set: { prediction: forecast(s) },
        lines: [
          [
            R,
            s.habits.changed >= 3
              ? 'I’ve seen you change coats more often than I change my mind. That’s quite an achievement.'
              : s.habits.meow + s.habits.squeak >= 3
                ? 'Your ' + noise(s) + 's have sent me on a lot of unnecessary journeys. I’m getting wise to it.'
                : 'You like to borrow a ' + favorite(s) + '’s paws when the stakes are high.',
          ],
          [R, 'Choose one seal on this side of the hall. I’ll defend the one I predicted.'],
          [
            R,
            'Moon takes a cat on the sofa. Gate takes a rat under the tea table. Both secret. Leaf needs me well away, Star needs Picket alone to see you.',
          ],
          [R, 'Then we’ll open my envelope.'],
        ],
      }),
      friend(R, [5.27, 12.89]),
      seal([6.62, 12.83], 'g'),
    ),
  redoubt,
  (s) =>
    field(
      'Break the wax at the beanbags',
      [4.71, 12.36],
      seal([6.62, 12.83], 'g', 'Open the envelope', {
        lines: [
          ['Rook’s forecast', '“' + guessed(s).toUpperCase() + '. Signed this morning.”'],
          [
            R,
            guessed(s) === s.decisions.bet
              ? 'That’s the one. I got you. The hard part is to do it twice.'
              : 'Wrong again. I should have listened to Button.',
          ],
          [
            R,
            'Keep the seal. We’ll count it as your first attendance slip. Make it two and I’ll call off the entire match.',
          ],
          [
            R,
            'The other slip is at the registration desk. Cress will have to see you sign it in your other coat.',
          ],
        ],
      }),
      friend(R, [5.27, 12.89]),
    ),
  (s) =>
    field(
      'Have the other coat witnessed at registration',
      room.desk,
      sentry(
        C,
        [
          [14.72, 4.86],
          [18.67, 4.13],
          [18.37, 1.59],
          [15.95, 1.34],
        ],
        { pace: 0.93, view: 4.41 },
      ),
      seal([16.68, 4.32], 'm', 'Sign for the ' + (s.decisions.second === 'gate' ? 'rat' : 'cat'), {
        form: s.decisions.second === 'gate' ? 'rat' : 'cat',
        seen: [C],
        lines: [
          [C, 'This seal has already been entered once. You’ve put a second paw on it.'],
          [
            C,
            'Two claims, yes. You’d need two different seals and two different witnesses to have any chance of two desks.',
          ],
          [B, 'Now we know the rules.'],
        ],
      }),
    ),
);

const lowerFlag = [16.18, 4.47],
  upperFlag = [10.07, -0.99];
const rollPair = () => [
  sentry(
    C,
    [
      [15.07, 5.54],
      [16.92, 4.04],
      [18.04, 1.78],
      [15.27, 1.71],
      [13.44, 4.19],
    ],
    { pace: 0.97, view: 4.31 },
  ),
  sentry(
    R,
    [
      [9.94, -0.44],
      [12.94, -0.93],
      [12.73, 2.34],
      [10.77, 3.12],
      [8.47, 1.23],
    ],
    { pace: 1.12, scan: 1.29, view: 4.1 },
  ),
];
const loophole = chapter(
  'I was here twice',
  'One cat, one rat, two passes and two honest witnesses. The school counted me twice.',
  () =>
    field(
      'Consult Button by the long whiteboard',
      [9.61, 0.89],
      friend(B, [8.64, -0.73], 'Design the double entry', {
        lines: [
          [
            B,
            'My brother once answered for Hem when Hem had a fever. Cress is right. Anybody can come twice. I’m going to make them see it.',
          ],
          [
            B,
            'Show Cress a rat at her Moon, then show Rook a cat at his Gate. Neither of them can see you change.',
          ],
          [B, 'Two slips. Two witnesses. One tail.'],
        ],
      }),
      flag([8.12, -0.97], 'l'),
    ),
  () => ({
    ...field(
      'Let Cress see a rat at the Moon',
      room.desk,
      rollPair(),
      flag(lowerFlag, 'm', 'Sign as a rat', {
        form: 'rat',
        seen: [C],
        hidden: [R],
        feedback: [C, '“One rat. Attending.”'],
      }),
      flag(upperFlag, 'g'),
    ),
    warn: false,
  }),
  () => ({
    ...field(
      'Let Rook see a cat at the Gate',
      [10.45, 1.38],
      rollPair(),
      seal(lowerFlag, 'm'),
      flag(upperFlag, 'g', 'Sign as a cat', {
        form: 'cat',
        seen: [R],
        hidden: [C],
        feedback: [R, '“One cat. Attending.”'],
      }),
    ),
    warn: false,
    disguise: { back: 1, who: C },
    note: 'If either captain sees me change, both slips are void.',
  }),
  () =>
    field(
      'Show Button both slips',
      [9.61, 0.89],
      friend(
        B,
        [8.64, -0.73],
        'Claim two places',
        choose(
          B,
          'Now show them the problem. How long are you willing to let them count you twice?',
          reply(
            'Until we sit down. Then I’ll change.',
            [
              [C, 'A cat under my desk and a rat IN my tea and YOU WERE THE SAME ANIMAL?'],
              [R, 'I’m framing those slips.'],
            ],
            { set: { trick: 'both' }, sun: 1 },
          ),
          reply(
            'I’ll confess before they set the places.',
            [
              [
                C,
                'I would have sworn to both of those. This is a horrible lesson. I shall put it in next term’s syllabus.',
              ],
              [R, 'I should like a private word. Around sunset, on the little lawn by the gym.'],
            ],
            { set: { trick: 'honest' }, sun: 1 },
          ),
        ),
      ),
      flag([8.12, -0.97], 'l'),
    ),
  (s) =>
    field(
      'Read Rook’s private invitation',
      room.shelves,
      book([3.69, -0.42], 'Unfold the invitation', {
        lines: [
          [
            R,
            s.decisions.trick === 'both'
              ? 'No, really, I’m framing them. Come to the north lawn after tea.'
              : 'Bring a strong stomach for apologies. I’ve had very little practice.',
          ],
          [R, 'And bring two witnesses who can keep a secret. By which I mean you.'],
        ],
        sun: 2,
      }),
      flag([2.52, 0.64], 'g'),
    ),
);

const porch = [-12.92, 0.35],
  corner = [-18.79, 5.29];
const doorWatch = () =>
  sentry(
    C,
    [
      [-12.69, -1.98],
      [-14.91, -2.97],
      [-17.05, -1.47],
      [-16.1, 2.23],
      [-15.35, 3.86],
      [-15.94, 1.41],
    ],
    {
      pace: 1.13,
      scan: 1.15,
      view: 4.21,
      cone: 1.15,
    },
  );
const hush = chapter(
  'The apology club',
  (s) =>
    s.decisions.night === 'swear'
      ? 'I promised Rook I would let Button speak first. He took his brother’s place two winters ago.'
      : 'Rook kept his brother’s place after he got better. He asked me to keep it quiet.',
  () =>
    field(
      'Find Rook on the little lawn',
      room.lawn,
      friend(R, porch, 'Accept a private walk', {
        lines: [
          [
            R,
            'That person digging under the bench looking for me is Cress. Please take me past her to the little room beyond the gym.',
          ],
          [
            R,
            'I’ll follow your voice if we get separated. This is possibly a bad time to mention that we’re still rivals.',
          ],
        ],
      }),
      flag([-12.39, 0.62], 'g'),
    ),
  () => ({
    ...field(
      'Slip into the corner room together',
      [-15.85, 4.97],
      escort(R, porch, { pace: 1.53 }),
      doorWatch(),
      flag(corner, 'g', 'Shut the door quietly', {
        with: [R, 1.95],
        quiet: true,
        wood: true,
        lines: [
          [
            R,
            'Two winters ago I answered for my big brother. When he was sick, I sat in for him. Then he got better.',
          ],
          [R, 'The school said a place was a place. I was the better pupil, so I stayed.'],
          [R, 'He still asks me to read the labels on tins. He still calls me Professor.'],
        ],
        sun: 3,
      }),
    ),
    cover: true,
    breakaway: false,
    note: 'Cress is looking for Rook. He follows either my voice or my tail. The far side of the corner room is ours.',
  }),
  () =>
    field(
      'Look at the book on the little carpet',
      [-15.75, 5.14],
      book([-15.16, 4.21], 'Read the dedication', {
        lines: [
          ['To my brother', 'When you get big and important come back and teach me.'],
          [
            R,
            'I was so sure I could make it up to him once I’d won. You see why that’s a particularly bad plan for me.',
          ],
        ],
      }),
      friend(R, [-15.24, 4.93]),
    ),
  () =>
    field(
      'Give Rook an answer',
      [-15.75, 5.14],
      friend(
        R,
        [-15.24, 4.93],
        'Face the Professor',
        choose(
          R,
          'Will you leave my name out of it tomorrow? I’d like Button to have the floor before they start looking for my brother.',
          reply(
            'She’ll speak first. You have my word.',
            [
              [
                R,
                'Thank you. The door by the desk goes into the lane. I’ll find you in the lecture hall before the next round.',
              ],
            ],
            { set: { night: 'swear' } },
          ),
          reply(
            'I’ll tell them how you know.',
            [
              [
                R,
                'I ought to expect that of an opponent. I’ll meet you in the lecture hall. Don’t sit on the ink.',
              ],
            ],
            { set: { night: 'refuse' } },
          ),
        ),
      ),
      book([-15.16, 4.21]),
    ),
);
export const signals = [alphabet, company, impostor, wagers, loophole, hush];

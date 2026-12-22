// I. The little league. The west wing is one continuous playing field.
import {
  chapter,
  field,
  prop,
  friend,
  sentry,
  bell,
  flag,
  book,
  ribbon,
  seal,
  spool,
  room,
  hook,
  choose,
  reply,
  held,
  seed,
  favorite,
  R,
  P,
  C,
  B,
} from './quiet-kit.js';

const blue = [-18.91, -11.71],
  red = [-12.06, -18.72];
const screen = () => [
  flag([-15.27, -19.04], 'g', null, { scale: 1.34 }),
  book([-14.33, -18.78], null, { scale: 1.3, yaw: -0.25 }),
];
const captain = (label, options) => [
  friend(C, blue, label, options),
  flag([-19.55, -11.81], 'm', null, { yaw: 0.48 }),
];
const marshal = () =>
  sentry(
    P,
    [
      [-10.38, -17.87],
      [-13.26, -18.33],
      [-14.68, -15.47],
      [-10.31, -15.69],
    ],
    {
      pace: 0.97,
      dwell: 1.47,
      scan: 0.48,
      sharp: 0.72,
      view: 3.52,
      adapt: false,
    },
  );
const lesson = chapter(
  'The spare captain',
  'Cress runs the night school. The street team can win four places in it.',
  () =>
    field(
      'Meet the rat under the screen',
      room.screen,
      friend(R, hook, 'Meet the street captain', {
        lines: [
          [R, 'I’m Rook. Quick, stand on my shadow.'],
          [R, 'Good. Picket, cancel the search. Found us an opponent with feet.'],
          [
            R,
            'The Bell War decides who gets the dry seats for night school. I play for the street. You can captain the house.',
          ],
          [R, 'Cress has the blue flag behind the last row. She’ll tell you what the bell is for.'],
        ],
      }),
      screen(),
      bell([-13.86, -18.67]),
    ),
  () =>
    field(
      'Find the blue captain behind the chairs',
      [-16, -13.52],
      captain(
        'Meet Cress',
        choose(
          C,
          'Four spare seats this winter. Rook thinks he can win all four. Why do you suppose he picked a cat?',
          reply(
            'He wants a proper opponent.',
            [
              [C, 'Flattery. It gets me every spring.'],
              [
                C,
                'Picket wears gold. Steal the bell by the wooden lectern and bring it to my flag. If he raises red while you carry it, back it goes.',
              ],
            ],
            { set: { entry: 'school' } },
          ),
          reply(
            'He expects to win.',
            [
              [C, 'Ha! He must have seen the way you look at string.'],
              [
                C,
                'The gold scarf is Picket’s. Steal the bell by the wooden lectern and bring it to me here. If he raises red while you carry it, back it goes.',
              ],
            ],
            { set: { entry: 'street' } },
          ),
        ),
      ),
      friend(R, hook),
      screen(),
      bell(red),
    ),
  () =>
    field(
      'Steal the lectern bell unseen',
      room.screen,
      marshal(),
      bell(red, 'Slip off the bell', { quiet: true, feedback: ['Warm brass', 'A folded slip rattles inside.'] }),
      captain(),
      screen(),
    ),
  () => ({
    ...field(
      'Get the bell back to Cress unseen',
      [-15.4, -12.4],
      marshal(),
      captain('Show Cress the slip', {
        quiet: true,
        ring: 1,
        lines: [
          [C, 'A name inside. That’s strange. We used to play for biscuits.'],
          [
            C,
            'I print a slip for every pupil who answers the school bell. Each one gets a desk. The street can win four more today.',
          ],
          [C, 'That’s my mark. I never touched this paper.'],
          [C, 'There goes Rook with a stamp. Watch him round the lecture hall. He’s quick with his paws.'],
        ],
      }),
      screen(),
    ),
    back: 2,
  }),
);

const stamps = [
  [-13.56, -16.16],
  [-12.07, -15.014],
  [-11.32, -12.72],
];
const colors = ['m', 'l', 'g'];
const stampName = ['moon', 'leaf', 'gate'];
function courier() {
  return sentry(
    R,
    [
      [-14.67, -18.5],
      [-13.55, -16.71],
      [-12.08, -15.57],
      [-11.32, -13.31],
      [-10.22, -11.39],
      [-10.07, -18.21],
    ],
    {
      pace: 0.88,
      scan: 0.24,
      courier: true,
      pause: [1, 3.35, 3.45, 3.55, 1.18, 1.76],
      look: [[-15, -15], ...stamps],
      cone: 0.87,
      view: 3.18,
    },
  );
}
const papers = (s, active) =>
  stamps.map((p, i) =>
    seal(p, colors[i], active ? 'Feel the ' + stampName[i] + ' seal' : null, {
      form: 'rat',
      range: 0.42,
      scale: 0.88,
      yaw: Math.PI,
      quiet: true,
      ...(i === seed(s, 3)
        ? {
            lines: [
              [
                'Wet ink',
                'Under the stamp, one long stroke and four little tails. The ink comes off on your paw.',
              ],
            ],
          }
        : { step: 'stay', feedback: ['Dry paper', 'An old timetable.'] }),
    }),
  );
function forgery(s) {
  const i = seed(s, 3);
  const verbs = ['He rubs his chin on the', 'He weighs down the', 'He sneezes over the'];
  return {
    ...field('Watch Rook at three chairs unseen', room.aisle, courier(), papers(s, false), screen()),
    trail: {
      name: R,
      range: 3.8,
      stops: stamps.map((_, n) => ({
        id: n,
        stop: n + 1,
        crest: colors[n],
        detail: (n === i ? 'Fresh ink darkens the ' : verbs[n] + ' ') + stampName[n] + ' seal.',
      })),
    },
    note: 'Rook keeps making the same circuit past the lectern. Three seals, one new print.',
    warn: false,
  };
}
const lobby = [-17.36, -7.59];
const carbon = chapter(
  'The second carbon',
  (s) =>
    s.decisions.report === 'share'
      ? 'I showed Cress the fresh print. Rook saw me do it.'
      : 'The extra slips are real. I kept Rook’s name out of it.',
  forgery,
  (s) => ({
    ...field('Slip under the chair with the fresh ink', room.aisle, courier(), papers(s, true), screen()),
    note: 'Small paws fit. I saw Rook put fresh ink on the ' + stampName[seed(s, 3)] + ' seal.',
  }),
  () =>
    field(
      'Compare prints at the lobby tea table',
      room.lobby,
      friend(
        C,
        lobby,
        'Set down the print',
        choose(
          C,
          'It looks like mine. Was it Rook?',
          reply(
            'Yes. You can have the print.',
            [
              [C, 'Then it goes in the book.'],
              [R, 'In ink? We haven’t even set bail.'],
              [R, 'Come outside. I’ll show you what else I can get wrong.'],
            ],
            { set: { report: 'share' } },
          ),
          reply(
            'I’d like to hear his story first.',
            [
              [C, 'Keep it dry, then. Ink has a short memory.'],
              [R, 'Outside, Captain. The law is a very small animal with very large ears.'],
            ],
            { set: { report: 'keep' } },
          ),
        ),
      ),
      book([-17.97, -7.61]),
      friend(R, [-15.85, -7.19]),
      flag([-16.83, -7.95], 'm'),
    ),
);

const tree = [-10.7, -1.17],
  tent = [-12.62, 0.92],
  porch = [-12.36, -6.24];
const garrison = (neutral = false) =>
  sentry(
    P,
    [
      [-11.31, -1.96],
      [-10.83, -0.17],
    ],
    {
      neutral,
      bellPost: tree,
      dwell: 1.95,
      pace: 0.84,
      view: 3.82,
      scan: 0.39,
      // Look down the two approaches, with a clear turn at each end.
      look: [porch, tent],
      adapt: false,
    },
  );
const walls = () => [flag(tent, 'm'), flag(porch, 'g')];
const voice = chapter(
  'Whistle for it',
  (s) =>
    s.decisions.door === 'porch'
      ? 'The porch team owes me a turn. A call can move a guard.'
      : 'The lawn team owes me a turn. A call can move a guard.',
  (s) =>
    field(
      'Meet Rook by the orange bench',
      room.lawn,
      friend(R, [-12.05, -3.84], 'Hear Rook’s side', {
        set: { forecast: favorite(s) === 'cat' ? 'lawn' : 'porch' },
        lines: [
          [
            R,
            s.decisions.report === 'share'
              ? 'You turned me in. I respect the speed of it.'
              : 'You held your tongue. Pity. You’ll need it.',
          ],
          [R, 'Picket protects the lawn bell. It stays tied while he’s close enough to hear the knot come loose.'],
          [
            R,
            'One cry for help and he’s off to search the spot it came from. I’m no better. That’s why I made those slips.',
          ],
          [
            R,
            'Lawn or porch. Choose where to hang it. I’ll wager my breakfast on the ' +
              (favorite(s) === 'cat' ? 'lawn.' : 'porch.'),
          ],
        ],
      }),
      walls(),
      bell(tree),
      garrison(true),
    ),
  () => ({
    ...field(
      'Draw Picket away from the lawn bell',
      room.lawn,
      garrison(),
      walls(),
      bell(tree, 'Untie the bell', { quiet: true, away: [P, 2.48] }),
    ),
    // Being seen costs the bell only after the knot has been undone.
    warn: false,
    note: 'Picket searches the spot where he heard a voice. He can hear the knot come loose from either end of his patrol.',
  }),
  (s) => ({
    ...field(
      'Hang the bell at either flag unseen',
      [-11.77, -2.08],
      garrison(),
      ...[tent, porch].map((at, i) => {
        const choice = i ? 'porch' : 'lawn',
          predicted = s.decisions.forecast === choice;
        return flag(at, i ? 'g' : 'm', 'Hang it on the ' + choice + ' flag', {
          quiet: true,
          ring: i + 1,
          set: { door: choice },
          lines: [
            [
              R,
              predicted
                ? 'I get to keep my breakfast. You were always going to take that route.'
                : 'One fine hazelnut, lost. My forecasts need work.',
            ],
            [
              R,
              'Picket’s taking the list past the windows of Darwin Den. Steal his ribbon and he owes you one honest answer.',
            ],
            [R, 'That long gold one. And before you ask, yes, I’ll be trying to stop you.'],
          ],
        });
      }),
    ),
    back: 1,
  }),
);

const courierLoop = [
  [-10.93, 4.96],
  [-9.14, 7.12],
  [-10.6, 9.06],
  [-12.76, 9.22],
  [-16.48, 9.17],
  [-13.49, 7.81],
  [-8.64, 7.78],
  [-8.47, 4.8],
];
// Store a stop on the courier route when a question is still owed.
// A save can never put an actor at an arbitrary position in the world.
const meetingStops = courierLoop.flatMap((a, i) => {
  const b = courierLoop[(i + 1) % courierLoop.length];
  return Array.from({ length: 16 }, (_, j) => a.map((v, k) => v + ((b[k] - v) * j) / 16));
});
function nearestStop([x, z]) {
  let stop = 0,
    best = Infinity;
  for (const [i, [u, v]] of meetingStops.entries()) {
    const d = (x - u) ** 2 + (z - v) ** 2;
    if (d < best) {
      stop = i + 1;
      best = d;
    }
  }
  return stop;
}
const nursery = [-12.75, 9.94, 0.908];
const atWindow = courierLoop[3];
const porchBeat = [
  [-14.96, 8.34],
  [-12.56, 8.05],
  [-13.97, 9.12],
];
const lawnBeat = [
  [-8.68, 6.04],
  [-8.67, 8.54],
  [-10.15, 7.55],
];
function delivery(s) {
  const sawSign = s.decisions.knocks === 'seen';
  return {
    ...field(
      'Steal Picket’s gold ribbon near Darwin Den',
      [-11.28, 7.37],
      sentry(P, courierLoop, {
        label: 'Snatch the gold ribbon',
        courier: true,
        cargo: 'ribbon',
        behind: true,
        quiet: true,
        range: 0.88,
        pace: 0.93,
        pause: [0.91, 0.61, 1.26, 3.2, 1.02, 0.4, 0.8, 1],
        look: [
          [-12.67, 5.58],
          [-8.1, 7.04],
          [-10.63, 10],
          nursery,
          [-17.63, 8.08],
          [-13.11, 6.74],
          [-8.32, 5.09],
          [-7.39, 3.88],
        ],
        scan: 0.25,
        view: 3.76,
        cone: 0.85,
        adapt: false,
        startNear: 5.8,
        handoff: nearestStop,
      }),
      sentry(R, s.decisions.door === 'porch' ? porchBeat : lawnBeat, {
        // Rook guards the side the player chose. Leave the far approach
        // to the window open even for a cat who has won every round.
        holdPost: true,
        look:
          s.decisions.door === 'porch'
            ? [
                [-13.09, 7.41],
                [-12.54, 5.05],
                [-16.07, 8.01],
              ]
            : [
                [-10.35, 4.21],
                [-11.66, 9.7],
                [-9.82, 5.16],
              ],
        scan: 0.71,
        pace: 0.89,
        cone: 0.91,
        adapt: false,
        view: 3.25,
        dwell: 1.15,
      }),
      friend(B, nursery, null, { yaw: Math.PI }),
      flag([-14.26, 9.47], 's', null, { yaw: 3.2 }),
    ),
    // Watching where the list goes is optional. A quick theft still
    // earns the usual question, but won't tell you what the taps meant.
    exchange: { sender: P, station: 3, reply: B },
    crossing: sawSign
      ? null
      : {
          name: P,
          at: atWindow,
          min: 0,
          max: 3.7,
          radius: 0.18,
          quiet: true,
          exchange: true,
          act: {
            step: 'stay',
            set: { knocks: 'seen' },
            passive: true,
          },
        },
    note: sawSign
      ? 'Two taps on the boards. Two in reply from the rat in the window.'
      : 'Picket’s gold ribbon buys one honest answer. Rook has the watch outside Darwin Den.',
    warn: false,
  };
}

function bargain(s) {
  const sawSign = s.decisions.knocks === 'seen';
  const stop = meetingStops[s.meeting - 1];
  const at = stop ?? [-14.96, 9.05];
  return field(
    stop ? 'Ask Picket one question' : 'Ask Picket by the gold flag at Darwin Den',
    at,
    friend(P, at, 'Claim an honest answer', {
      interview: true,
      ...choose(
        P,
        'One honest answer. Then I want my ribbon back. My sister made it.',
        reply(
          'Whose names did you carry?',
          [
            [P, 'My little sister Button’s, for one. Her name’s under her desk. She carved it there with a fork.'],
            [
              P,
              'Every morning she’s here. Every morning the register says she isn’t. There are three more like her.',
            ],
          ],
          { set: { ink: 'name' } },
        ),
        reply(
          'Why print the slips?',
          [
            [P, 'Button wants to read the warning labels on bottles. Poison, mostly. Kind of a hobby.'],
            [
              P,
              'My sister keeps coming to class and coming up missing. Rook gave her a name the register can see. She put it under her desk.',
            ],
          ],
          { set: { ink: 'blur' } },
        ),
        ...(sawSign
          ? [
              reply(
                'What did the two taps mean?',
                [
                  [P, '“Are you here?” She knocks back. That’s the whole of our roll call.'],
                  [P, 'My sister Button can feel it through the wood. It’s how she knows it’s time for class.'],
                  [
                    P,
                    'You can check her desk. She carved her name under it before the ink had dried on the official list.',
                  ],
                ],
                { set: { ink: 'name', knocks: 'asked' } },
              ),
            ]
          : []),
      ),
    }),
    friend(B, nursery, null, { yaw: Math.PI }),
    flag([-14.26, 9.47], 's', null, { yaw: 3.2 }),
  );
}

export function buttonDesk(revisit = false) {
  return prop('carving', [-11.46, 10.86], revisit ? 'Look at Button’s drawing' : 'Read the small writing', {
    crest: 'l',
    form: 'rat',
    range: 0.39,
    revisit,
    lines: revisit
      ? [['Under the desk', 'A bell in a blanket, fastened with a single button.']]
      : [
          ['Under the desk', 'The grooves are still pale. Someone’s worn a fork flat making them.'],
          [C, 'I can hear you under there. Come to the whiteboard.'],
        ],
  });
}

const porter = chapter(
  'A question on credit',
  (s) =>
    s.decisions.knocks === 'asked'
      ? 'Button answers roll call through the wood. Her name never reaches the register.'
      : 'Picket’s sister keeps turning up to class. Her name never seems to make it into the book.',
  delivery,
  bargain,
  () =>
    field(
      'Find Button’s desk inside Darwin Den',
      room.den,
      buttonDesk(),
      friend(C, [-13.95, 11.41]),
      spool([-10.08, 10.78], null, { scale: 0.82 }),
    ),
);

const pair = [
  [-9.69, 10.91],
  [-17.52, 16.87],
];
const eastDesk = () =>
  sentry(
    R,
    [
      [-8.76, 12.73],
      [-10.55, 12.16],
      [-12.54, 13.51],
      [-10.14, 14.57],
    ],
    {
      pace: 1.09,
      view: 3.73,
      cone: 1.1,
    },
  );
const westDesk = () =>
  sentry(
    P,
    [
      [-16.8, 14.51],
      [-17.88, 13.19],
      [-19.17, 14.17],
      [-18.74, 16.21],
    ],
    { pace: 0.96, view: 3.65, cone: 1.12 },
  );
function double(s) {
  const n = held(s, 0) ? 'in the bedroom' : held(s, 1) ? 'in the workroom' : 'in Darwin Den';
  return {
    ...field(
      'Lift the seals ' + n + ' unseen',
      held(s, 0) ? room.beds : held(s, 1) ? room.den : [-13.58, 13.89],
      eastDesk(),
      westDesk(),
      ...pair.map((p, i) =>
        held(s, i)
          ? ribbon(p, 'm', null, { scale: 0.65 })
          : seal(p, i ? 's' : 'g', 'Lift the ' + (i ? 'Star' : 'Gate') + ' seal', {
              mark: i,
              of: 2,
              quiet: true,
              range: 0.47,
              scale: 0.91,
              interim: ['Ink and chalk', i ? 'A smudged star on my paws.' : 'A gate in bright red.'],
              lines: [
                [
                  'The two seals',
                  'The edges fit together. Unfolded, the scrap of paper shows a row of four empty desks.',
                ],
              ],
            }),
      ),
      flag([-14.11, 15.67], 'm'),
    ),
    search: 5.19,
    note: 'Two seals under desks, one in each big room. I can take them in either order.',
  };
}
const records = chapter(
  'A little burglary',
  'Under the ink there are four blank desks. The pupils were here before their names were.',
  (s) =>
    field(
      'Find Cress at the Darwin whiteboard',
      room.den,
      friend(C, [-13.95, 11.41], 'Ask about the drawing', {
        lines: [
          [
            C,
            s.decisions.knocks === 'asked'
              ? 'Twice on the window frame? I hear that every morning. I’ve been oiling the hinges for a month.'
              : s.decisions.ink === 'name'
                ? 'Button. An unusual name. Does she have an older brother with a taste for gold?'
                : 'All those little drawings! I thought they were the work of one of the girls from the deck.',
          ],
          [C, 'I still have the attendance sheet. Rook tore it into two seals for the next game.'],
          [
            C,
            'One in the workroom, one in the bedroom. Under the desks. Lift both unseen and the sheet is yours.',
          ],
        ],
      }),
      flag([-14.11, 15.67], 'm'),
    ),
  double,
  () =>
    field(
      'Unfold the sheet at the guitars',
      room.den,
      book([-14.98, 15.92], 'Open the page wide', {
        lines: [
          ['Four blank desks', 'A dot of green paint on each. The dates go back to last winter.'],
          [
            C,
            'I’d have noticed four extra pupils all year. The marks will be on the back of the roll if they really came.',
          ],
          [C, 'Last year’s book is in the next house, Cantor. The night class left it on the sofa.'],
        ],
      }),
      flag([-14.11, 15.67], 'm'),
      friend(C, [-15.45, 15.25]),
    ),
);

const album = [-23.7, 22.64, 0.474];
const cantorGuard = () =>
  sentry(
    R,
    [
      [-18.44, 23.45],
      [-21.42, 22.04],
      [-22.78, 23.84],
      [-21.36, 25.42],
      [-18.85, 25.04],
    ],
    {
      pace: 0.97,
      dwell: 1.46,
      view: 4.13,
      scan: 0.94,
    },
  );
const ledger = chapter(
  'Seats on paper',
  'There were four pupils left off the roll. Picket has invited me to the field trials.',
  () =>
    field(
      'Look on the sofa in Cantor',
      room.cantor,
      book(album, 'Read the old roll', {
        quiet: true,
        form: 'cat',
        lines: [
          [
            'The winter roll',
            'A cup ring, a list of names and a huge red blot through the last line. Pressed into the leather underneath are four little pawprints.',
          ],
          [R, 'I saw those too. It would be just as easy to copy a pawprint as a seal, wouldn’t it?'],
          [
            R,
            'Picket’s in the back room. If you want him as a witness, take his ribbon in sight of me. I’ll be on watch.',
          ],
        ],
      }),
      cantorGuard(),
      flag([-20.74, 26.15], 's'),
    ),
  () =>
    field(
      'Find the gold ribbon in Cantor’s back room',
      room.nook,
      friend(P, [-21.36, 30.13], 'Challenge Picket', {
        lines: [
          [P, 'Last time you sneaked up on me. Now you need Rook to see you take the ribbon.'],
          [
            P,
            'I’ll put it on the carpet in the front room. There’s a green stripe on it where my sister wipes her paws.',
          ],
        ],
      }),
      flag([-21.79, 30.7], 's'),
    ),
  () => ({
    ...field(
      'Take the ribbon in full view of Rook',
      room.cantor,
      cantorGuard(),
      ribbon([-18.95, 24.01], 's', 'Hold the ribbon up', {
        seen: [R],
        lines: [
          [R, 'Witnessed. The cat has a right to see our roll. A nice one, Picket. I hate you.'],
          [P, 'Agreed. Come to the edge of Rat Park. My team trains by the stage.'],
        ],
      }),
      flag([-20.74, 26.15], 's'),
    ),
    warn: false,
  }),
);

export const first = [lesson, carbon, voice, porter, records, ledger];

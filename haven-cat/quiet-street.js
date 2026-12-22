// II. What an attendance sheet can prove, and what it can’t.
import {
  chapter,
  field,
  friend,
  sentry,
  bell,
  flag,
  book,
  ribbon,
  seal,
  spool,
  room,
  choose,
  reply,
  say,
  held,
  seed,
  R,
  P,
  C,
  B,
} from './quiet-kit.js';

const line = [-22.63, 39.42],
  finish = [-10.14, 42.51];
const rival = () => friend(P, [-22.38, 40.48]);
function race(s) {
  const form = s.decisions.runner ?? 'cat',
    cat = form === 'cat';
  return {
    ...field(
      'Reach the Star first as a ' + form,
      [-12.38, 41.8],
      flag(finish, 's', null, {
        form,
        pass: true,
        range: 0.93,
        set: { race: 'school' },
        lines: say(P, 'Beat me by a whisker. You get the street’s copy first. Careful of the ink.'),
      }),
      sentry(P, [[-22.38, 40.48], [-18.01, 41.53], [-15.4, 42.64], finish], {
        pace: cat ? 2.02 : 1.61,
        start: cat ? 0.51 : 1.25,
        dwell: 0.1,
        courier: true,
        neutral: true,
        finish: {
          set: { race: 'street' },
          lines: say(
            P,
            'I won. That means you get the minutes of our last meeting before you see our roll. Every word. Good luck.',
          ),
        },
      }),
    ),
    retry: 1,
  };
}
const raceDay = chapter(
  'A head start',
  (s) =>
    s.decisions.race === 'school'
      ? 'I beat Picket across Rat Park. My prize is the street register.'
      : 'Picket beat me in Rat Park. The minutes of his meeting had a useful footnote.',
  () =>
    field(
      'Meet the street team by the stage',
      room.stage,
      friend(R, [-21.75, 38.73], 'Claim the street register', {
        ...choose(
          R,
          'First, a bet. Picket runs to the Star beyond the hanging chairs. Which coat will you be wearing when you cut the tape?',
          reply(
            'The one with the collar.',
            [
              [
                R,
                'Then Picket gets the straight line. Mind the chairs. Touch the red flag by the stage when you’re ready.',
              ],
            ],
            { set: { runner: 'cat' } },
          ),
          reply(
            'The one with the good nose.',
            [
              [
                P,
                'Rat against rat! I’ll give you a head start. Red flag here to the gold Star on the far side of the chairs.',
              ],
            ],
            { set: { runner: 'rat' } },
          ),
        ),
      }),
      rival(),
      flag(line, 'g'),
      flag(finish, 's'),
    ),
  () =>
    field(
      'Touch the red flag to challenge Picket',
      room.stage,
      flag(line, 'g', 'Break for the gold Star', { ring: 0, feedback: ['Picket', '“See you at the Star!”', 1.7] }),
      rival(),
      flag(finish, 's'),
    ),
  race,
  (s) =>
    field(
      'Read the street copy at the Star',
      [-11.7, 41.9],
      flag(finish, 's'),
      friend(P, [-10.23, 43.37]),
      book([-9.53, 42.59], s.decisions.race === 'school' ? 'Read the street register' : 'Read the minutes', {
        lines:
          s.decisions.race === 'school'
            ? [
                [
                  'Picket’s register',
                  'On each line, the same four names. Button. Hem. Toggle. Pleat. Beside every name, a print in soft black.',
                ],
                [R, 'Picket prints with stove soot. A brilliant trick for catching couriers. I taught it to him.'],
                [P, 'You taught me the eating part. Meet me at the hanging chairs.'],
              ]
            : [
                [
                  'Minutes',
                  'Motion to make the stolen hazelnut common property. Carried. Motion to put soot under the runners’ feet. Carried.',
                ],
                ['Postscript', 'All four pupils confirmed by footprint. Button, Hem, Toggle and Pleat.'],
                [P, 'Stove soot. I can show you how it works at the hanging chairs.'],
              ],
      }),
    ),
);

const reels = [
  [-12.04, 38.57],
  [-15.51, 42.69],
  [-18.91, 42.4],
];
const beds = ['lamp', 'ivy', 'rail'];
const inkRoute = (s) => {
  const i = (seed(s, 3, 73) + (s.decisions.runner === 'rat' ? 1 : 0)) % 3;
  const arms = [
    [[-16.91, 37.43], reels[0], [-11.49, 40.71], [-13.25, 43.81]],
    [[-13.99, 37.77], [-13.47, 40.65], reels[1], [-16.43, 43.87]],
    [[-20.42, 38.33], reels[2], [-17.07, 43.81], [-14.47, 44.67]],
  ];
  return [[-17.84, 36.25], ...arms[i], [-20.22, 43.46], [-21.44, 38.5]];
};
const soot = chapter(
  'Black thread',
  (s) =>
    s.decisions.note === 'tear'
      ? 'I tore off Picket’s fresh print before Cress could compare it.'
      : 'Picket left a fresh print. I can check it against his younger siblings’ slips.',
  () =>
    field(
      'Learn Picket’s trick at the hanging chairs',
      room.park,
      friend(P, [-16.18, 39.14], 'Examine the black thread', {
        lines: [
          [
            P,
            'Three reels of cotton. I run past one of them on every lap. Wind a little sooty thread across my path.',
          ],
          [P, 'Stand well back. If I see you watching when I put my paw in it I’ll wipe it off.'],
          [R, 'If I see you, I get to shout. It’s an important job.'],
        ],
      }),
      reels.map((p, i) => spool(p, null, { crest: ['s', 'l', 'g'][i] })),
    ),
  (s) => {
    const chosen = beds.indexOf(s.decisions.snare);
    return {
      ...field(
        chosen < 0 ? 'Lay soot on Picket’s route' : 'Watch Picket cross the soot unseen',
        room.park,
        sentry(P, inkRoute(s), { courier: true, pace: 1.21, dwell: 0.7, view: 3.46, cone: 0.94 }),
        sentry(
          R,
          [
            [-16.14, 41.32],
            [-13.24, 39.53],
            [-15.78, 37.42],
            [-19.48, 40.77],
          ],
          {
            pace: 1.03,
            view: s.decisions.race === 'school' ? 3.6 : 4.1,
            scan: 0.98,
          },
        ),
        reels.map((p, i) =>
          spool(
            p,
            i === chosen ? 'Take up the thread' : chosen < 0 ? 'Lay the black thread' : 'Move the thread here',
            {
              crest: ['s', 'l', 'g'][i],
              quiet: true,
              set: { snare: i === chosen ? undefined : beds[i] },
              step: 'stay',
              feedback:
                i === chosen
                  ? ['Coiled cotton', 'My paws are black.']
                  : ['The thread goes taut', 'I can move it to another reel.'],
            },
          ),
        ),
        chosen >= 0 && ribbon([reels[chosen][0] + 0.19, reels[chosen][1] - 0.07], 'm', null, { scale: 0.66 }),
      ),
      search: 5.39,
      crossing:
        chosen < 0
          ? null
          : {
              name: P,
              at: reels[chosen],
              quiet: true,
              min: 1.44,
              max: 4.48,
              radius: 0.71,
              act: { wood: true, feedback: ['A black toe print', 'A notch on the heel.'] },
            },
      note: 'Picket runs the same circuit through one reel. I must see him step on the cotton from a little way off without either sentry seeing me.',
    };
  },
  (s) =>
    field(
      'Check the print on the thread',
      room.park,
      ribbon(
        reels[Math.max(0, beds.indexOf(s.decisions.snare))],
        'm',
        'Check the heel mark',
        choose(
          P,
          'Wait. One of those other prints has the same notch. Can you leave my paw out of this?',
          reply('I need both prints.', say(P, 'It was cold. Hem was sick. I answered for him once. Or twice.'), {
            set: { note: 'copy' },
          }),
          reply(
            'Take your print back.',
            say(P, 'I owe you one. Look under the wicker seat in the sunroom. The real slips are still there.'),
            { set: { note: 'tear' } },
          ),
        ),
      ),
      friend(P, [-14.08, 42.58]),
    ),
  (s) =>
    field(
      'Look under the sunroom wicker seat',
      room.sunroom,
      seal([-5.67, 31.71], 'l', 'Pull out a bundle of slips', {
        range: 0.49,
        form: 'rat',
        lines: [
          [
            'Four bundles',
            'The papers smell of ink, sugar and rain. One print has a notch at the heel. Three have smooth edges.',
          ],
          [
            C,
            s.decisions.note === 'copy'
              ? 'Same paw twice. We’ve caught one false answer. What about the rest?'
              : 'Someone’s been here before me. Are you hiding something too?',
          ],
          [
            C,
            'Let’s try the breakfast bell. Mine broke last winter and the new one is odd. Meet me at the dining table.',
          ],
        ],
      }),
      friend(C, [-3.27, 33.95]),
      flag([-5.05, 30.32], 'l'),
    ),
);

const kitchenBell = [3.82, 38.81, 0.926];
const wire = [5.08, 32.97];
const kitchenWatch = () =>
  sentry(
    P,
    [
      [2.63, 35.3],
      [3.25, 33.44],
      [1.91, 31.08],
      [0.62, 34.58],
      [1.24, 37.64],
    ],
    {
      pace: 1.08,
      dwell: 1.18,
      scan: 1.38,
      view: 4.61,
    },
  );
const crockery = chapter(
  'Tea for two',
  (s) =>
    s.decisions.kitchen === 'weight'
      ? 'The counter bell shook the crockery. Only three replies.'
      : 'The thread moved under the table. The children came running.',
  () =>
    field(
      'Join Cress by the Bayes dining table',
      room.table,
      friend(C, [3.14, 33.24], 'Ask about the new bell', {
        lines: [
          [C, 'Sharper. Carries through three rooms. I ring it at breakfast and everyone comes, even the mice.'],
          [P, 'We put a string through the clapper. It rattles against the floor. Mum likes it better.'],
          [
            C,
            'You may try either end. One on the kitchen counter, one under the dining table. Try it when the watch is looking away.',
          ],
        ],
      }),
      bell(kitchenBell),
      spool(wire),
    ),
  () => ({
    ...field(
      'Test either end of the bell wire unseen',
      room.kitchen,
      kitchenWatch(),
      spool(wire, 'Tug the wire from below', {
        range: 0.55,
        form: 'rat',
        quiet: true,
        ring: 1,
        set: { kitchen: 'string' },
        lines: [
          ['Through the floor', 'A tremor through the boards. Three bright squeaks. A pause. Four knocks back.'],
          [C, 'Seven. There are only three pupils on this morning’s sheet. Try the other end.'],
        ],
      }),
      bell(kitchenBell, 'Press down on the bell', {
        range: 0.55,
        form: 'cat',
        quiet: true,
        ring: 3,
        set: { kitchen: 'weight' },
        lines: [
          ['Through the air', 'A shrill clean note. Three squeaks from behind the skirting.'],
          [C, 'Three, as usual. Want to try the string under the table?'],
        ],
      }),
    ),
    note: 'The wire can be pulled by small paws under the table or pressed down with a cat’s weight on the counter.',
  }),
  (s) => {
    const low = s.decisions.kitchen === 'weight';
    return field(
      low ? 'Compare the tug under the table' : 'Compare the high bell on the counter',
      low ? room.table : room.kitchen,
      kitchenWatch(),
      sentry(
        R,
        [
          [6.77, 35.04],
          [6.22, 36.87],
          [4.29, 37.85],
          [3.26, 35.53],
          [5.7, 30.55],
        ],
        { view: 4.26, pace: 1.06 },
      ),
      low
        ? spool(wire, 'Pull the string unseen', {
            form: 'rat',
            quiet: true,
            ring: 1,
            range: 0.55,
            lines: [
              ['Through the floor', 'Three squeaks. Four knocks, in time with the string.'],
              [C, 'Seven. Again. Somewhere I can see who’s knocking.'],
            ],
          })
        : bell(kitchenBell, 'Press the bell unseen', {
            form: 'cat',
            quiet: true,
            range: 0.55,
            ring: 3,
            lines: [
              ['Through the air', 'Three squeaks. No knocks.'],
              [C, 'Three. Let’s try it in the open where I can see them.'],
            ],
          }),
    );
  },
  () =>
    field(
      'Read the kitchen order by the arch',
      room.table,
      book([6.02, 30.52], 'Open the order book', {
        lines: [
          [
            'Kitchen orders',
            'Four porridge bowls. Four spoons with a green leaf scratched in the handle. All four paid for by a night porter.',
          ],
          [P, 'Don’t tell my mother. She still thinks I spend it all on burnt sugar.'],
          [P, 'Come outside to the terrace. You know where the long tables are?'],
        ],
      }),
      friend(P, [6.54, 30.24]),
    ),
);

const west = [15.1, 30.91],
  east = [19.71, 30.93];
const crossingWatch = () => [
  sentry(
    C,
    [
      [14.34, 29.91],
      [17.24, 30.96],
      [14.51, 32.56],
      [14.66, 35.01],
      [15.06, 31.33],
    ],
    { view: 4.62, pace: 0.95, scan: 1.19 },
  ),
  sentry(
    R,
    [
      [21.21, 32.76],
      [18.95, 30.84],
      [20.78, 29.43],
      [20.16, 27.51],
      [17.69, 30.15],
    ],
    { view: 4.63, pace: 1.07, scan: 1.17 },
  ),
];
function witness(s) {
  const one = held(s, 0),
    two = held(s, 1);
  return {
    ...field(
      one
        ? 'Let Rook alone witness the Gate'
        : two
          ? 'Let Cress alone witness the Moon'
          : 'Give each witness a private signal',
      room.terrace,
      crossingWatch(),
      ...[west, east].map((at, i) =>
        held(s, i)
          ? spool(at, null, { crest: 'l' })
          : flag(at, i ? 'g' : 'm', 'Give the ' + (i ? 'Gate' : 'Moon') + ' signal', {
              seen: [i ? R : C],
              hidden: [i ? C : R],
              mark: i,
              of: 2,
              interim: [i ? R : C, '“Just me. Good.”'],
              lines: [
                [R, 'You can make a witness as easily as you can lose one.'],
                [C, 'I grant the point. We’ll send for Button. I expect you’ve been counting on that.'],
                [R, 'Counting on her, actually.'],
              ],
            }),
      ),
    ),
    warn: false,
    note: 'Cress has to see me raise the Moon, Rook the Gate. Neither may see the other signal.',
  };
}
const deposition = chapter(
  'Two witnesses',
  'Cress and Rook could both swear they saw only one flag. Neither would be lying.',
  () =>
    field(
      'Talk to Picket by the terrace tables',
      room.terrace,
      friend(P, [16.52, 35.31], 'Hear Picket’s terms', {
        lines: [
          [
            P,
            'Our printed answers are rubbish. The house roll is rubbish. I’d like to see what a witness is worth.',
          ],
          [
            P,
            'Only Cress can see you raise the Moon. Only Rook can see you raise the Gate. A different story for each.',
          ],
        ],
      }),
      flag(west, 'm'),
      flag(east, 'g'),
    ),
  witness,
  () =>
    field(
      'Try the twins’ bell beyond the tables',
      room.terrace,
      bell([17.55, 35.41], 'Ring for Button', {
        ring: 3,
        lines: [
          ['The terrace', 'Two spoons clatter to the ground. Nobody comes.'],
          [P, 'She’s by the fountain most mornings. Look for the green scarf.'],
        ],
      }),
      friend(P, [16.99, 35.07]),
    ),
);

const byWater = [7.79, 42.83];
const track = [
  [7.79, 42.83],
  [9.16, 45.71],
  [7.44, 46.48],
  [6.11, 44.42],
  [6.52, 42.23],
];
const green = chapter(
  'A girl in green',
  'Button and her three younger brothers can feel the kitchen floor shake. They’ve never heard the new bell.',
  () =>
    field(
      'Find the green scarf by the fountain',
      room.rose,
      friend(
        B,
        byWater,
        'Introduce yourself',
        choose(
          'Button',
          'She’s bent over a scrap of paper. One ear turns. How do you say hello?',
          reply(
            'Call to her.',
            [
              ['The rose garden', 'A fin breaks the water. Button goes on drawing.'],
              [P, 'She’ll be there all morning. Get in front of her.'],
            ],
            { set: { hand: 'voice' } },
          ),
          reply(
            'Draw a pawprint beside hers.',
            [
              [B, 'She unfolds the scrap. It’s a drawing of your collar with a neatly labelled price tag.'],
              [P, 'That’s favourable. You should see what she thinks I’m worth.'],
            ],
            { set: { hand: 'sign' }, step: 2 },
          ),
        ),
      ),
      seal([7.56, 42.55], 'l'),
      friend(P, [8.75, 41.72]),
    ),
  () => ({
    ...field(
      'Walk into Button’s line of sight',
      room.rose,
      sentry(B, track, {
        label: 'Offer a paw',
        seen: [B],
        courier: true,
        view: 5.32,
        range: 1.06,
        cone: 1.26,
        pace: 0.68,
        lines: [
          ['Button’s pad', 'HELLO. CAN YOU WRITE?'],
          [P, 'Stamp once. That means yes.'],
        ],
      }),
    ),
    warn: false,
  }),
  (s) =>
    field(
      'Read Button’s pad by the green flag',
      room.rose,
      flag([7.18, 42.76], 'l'),
      book([7.74, 42.62], 'Read Button’s pad', {
        crest: 'l',
        lines: [
          [
            B,
            s.decisions.hand === 'sign'
              ? 'Nice paw. I’m using it as the new sign for “very expensive”.'
              : 'I felt that stamp in my teeth. You can stop now.',
          ],
          [
            B,
            'Mum, the boys and I can’t hear the little silver bell. Picket can. Picket can hear sugar falling into a cup across the street.',
          ],
          [
            B,
            'Last year we felt the school bell through the floor. Cress had a new one made. Then we all failed attendance.',
          ],
          [B, 'I wrote a complaint on a leaf and put it in the school post. Rook says nobody reads leaves.'],
        ],
      }),
      friend(B, [7.91, 43.03]),
      friend(P, [8.75, 41.72]),
    ),
  () =>
    field(
      'Find the school post between the rose seats',
      room.pod,
      sentry(
        P,
        [
          [9.23, 42.32],
          [12.4, 42.71],
          [12.4, 45.78],
          [15.35, 42.87],
          [15.05, 45.67],
        ],
        { view: 4.19 },
      ),
      seal([12.4, 45.59], 'l', 'Ease out the letter', {
        range: 0.44,
        quiet: true,
        form: 'rat',
        lines: [
          [
            'A folded leaf',
            'Button has made a diagram of four desks. Across it someone has written “Carried unanimously” in red.',
          ],
          [B, 'That’s Rook’s writing. He told me he couldn’t open the box.'],
        ],
      }),
    ),
);

const verdict = chapter(
  'The missing motion',
  (s) =>
    s.decisions.copy === 'public'
      ? 'Rook admitted he’d intercepted Button’s complaint. I put it back on the public record.'
      : 'I kept Button’s letter between us. Rook owes her the public hearing he stopped.',
  () =>
    field(
      'Steal Rook’s red pen near the rose seats',
      room.pod,
      sentry(
        R,
        [
          [15.13, 44.79],
          [16.07, 42.47],
          [14.51, 41.97],
          [14.38, 39.6],
          [17.63, 39.85],
          [18.31, 43.47],
        ],
        {
          label: 'Slip the pen out',
          courier: true,
          quiet: true,
          behind: true,
          cargo: 'pen',
          range: 0.68,
          startNear: 4.3,
          pace: 0.92,
          scan: 1.25,
          lines: [[R, 'You can have the pen. Yes, that’s my writing.']],
        },
      ),
      flag([16.28, 42.22], 'g'),
    ),
  () =>
    field(
      'Compare the minutes with Button’s leaf',
      [16.87, 34.2],
      friend(R, [15.36, 35.86], 'Demand the rest', {
        lines: [
          [
            R,
            'They carried the motion. Unanimously. “Refer the question of deaf pupils to the first meeting after the storm.”',
          ],
          [R, 'They meet once a year. Pleat will have spent half his life waiting.'],
          [
            R,
            'I stashed the original with the minutes behind the inn. You want to be angry with me, get the whole sentence first.',
          ],
        ],
      }),
      book([14.91, 35.58]),
    ),
  () =>
    field(
      'Lift the uncut minutes from the inn path',
      room.inn,
      sentry(
        C,
        [
          [21.23, 20.66],
          [23.73, 18.82],
          [24.47, 14.47],
          [21.23, 14.04],
          [22.71, 17.57],
        ],
        {
          scan: 1.44,
          pace: 1.11,
          view: 4.21,
        },
      ),
      book([24.66, 17.37], 'Read the whole sentence unseen', {
        quiet: true,
        lines: [
          [
            'Uncut minutes',
            'Refer to the first meeting after the storm. In the meantime any two captains may substitute a fair trial of their own design.',
          ],
          ['Margin', 'The words after “storm” are rubbed out on Rook’s copy.'],
        ],
      }),
    ),
  () =>
    field(
      'Bring the minutes to Button at the inn',
      room.inn,
      friend(
        B,
        [22.53, 14.58],
        'Give Button the minutes',
        choose(
          B,
          'Two captains. He needed you to play against. Did he need to hide my letter too? What shall we do with it?',
          reply(
            'Post it with the full minutes.',
            [
              [R, 'All right. I wanted to be the one to save the school. I liked the sound of it.'],
              [B, 'Good. We can find out if you like helping. I’m teaching the next lesson.'],
            ],
            { set: { copy: 'public' } },
          ),
          reply(
            'We’ll ask him in private.',
            [
              [R, 'I wanted the four of you to have your seats before you found out about the delay.'],
              [B, 'You could have asked me first. You can start by taking a lesson. Both of you.'],
            ],
            { set: { copy: 'private' } },
          ),
        ),
      ),
      friend(R, [23.14, 14.91]),
      flag([22.11, 14.79], 'l'),
    ),
);

export const street = [raceDay, soot, crockery, deposition, green, verdict];

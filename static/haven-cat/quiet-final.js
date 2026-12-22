// V. The last field test is an attempt to get someone through the school
// without learning anything. The player knows exactly who is trying to cheat.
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
  escort,
  choose,
  reply,
  say,
  held,
  seed,
  noise,
  R,
  P,
  C,
  B,
  names,
  stakes,
  reverse,
  hook,
  count,
} from './quiet-kit.js';

const street = (s) => s.decisions.watch === 'street';
const gate = [-20.92, 38.14],
  parkBench = [-11.38, 46.08];
const tableLoop = [
  [-20.36, 42.77],
  [-18.73, 39.94],
  [-16.49, 40.98],
  [-13.72, 42.21],
  [-13.54, 38.35],
  [-16.91, 37.82],
  [-19.47, 38.7],
];
const cornerLoop = [
  [-11.8, 39.12],
  [-13.31, 42.49],
  [-16.41, 40.98],
  [-18.92, 39.24],
  [-18.08, 43.33],
  [-13.47, 44.85],
];
function routeLesson(s) {
  const streetSide = street(s),
    path = streetSide ? cornerLoop : tableLoop;
  return {
    ...field(
      'See the lesson at three hanging chairs',
      room.park,
      sentry(streetSide ? P : C, path, {
        courier: true,
        pace: 1.05,
        cone: 0.95,
        startNear: 6.32,
        view: 3.87,
        pause: [1.68, 3.12, 3.42, 3.57, 1.47, 1.44, 1.04],
        look: streetSide
          ? [path[1], [-14.41, 41.46], [-17.41, 40.57], [-20.77, 39.02]]
          : [path[1], [-17.38, 40.57], [-16.15, 39.56], [-14.41, 41.46]],
      }),
      sentry(
        R,
        [
          [-18.03, 37.01],
          [-21.12, 40.61],
          [-17.39, 43.41],
          [-14.56, 43.27],
          [-12.61, 40.46],
          [-14.81, 37.31],
        ],
        { pace: 1.23, view: 3.98, dwell: 1.55, scan: 1.2, cone: 0.92 },
      ),
      flag([-18.27, 41.67], 'g'),
      flag([-15.55, 39.24], 'l'),
      flag([-13.11, 41.67], 'm'),
    ),
    trail: {
      name: streetSide ? P : C,
      range: 4.09,
      stops: [
        { id: 0, stop: 1, detail: '“Of the four flags, two are the same.”' },
        { id: 1, stop: 2, detail: '“Neither twin is the answer.”' },
        {
          id: 2,
          stop: 3,
          detail: streetSide ? '“Take the one nearest the fountain.”' : '“Take the one furthest from the stage.”',
        },
      ],
    },
    note: 'Three stops, one instruction at each. The lesson runs in a loop through the hanging chairs.',
  };
}
const four = [
  [-20.56, 37.45],
  [-18.72, 42.47],
  [-15.68, 38.42],
  [-12.48, 42.78],
];
function diagram(s) {
  const code = ['mlgs', 'lmgs', 'glms', 'slmg'][seed(s, 4, 2)];
  const twin = seed(s, 2, 41) === Number(street(s)) ? [0, 2] : [1, 3];
  const full = [...code];
  full[twin[1]] = full[twin[0]];
  const other = full.map((_, i) => i).filter((i) => !twin.includes(i));
  // The two witnesses stand at opposite ends. Among the two singletons
  // the one closest to the fountain is also farthest from the stage.
  const answer = other[1];
  return {
    ...field(
      'Take the untwinned seal the lesson names',
      [-16.72, 40.13],
      sentry(
        R,
        [
          [-21.37, 40.25],
          [-18.93, 38.26],
          [-16.14, 39.75],
          [-11.89, 41.83],
          [-16.72, 43.12],
        ],
        { view: 4.72, pace: 1.27, scan: 1.43 },
      ),
      four.map((p, i) =>
        flag(p, full[i], 'Take this ' + names[full[i]] + ' seal', {
          quiet: true,
          ...(i === answer
            ? {
                lines: [
                  [
                    'A map in miniature',
                    'A red X under the last great sofa by the hedge. Beneath it is a picture of two paws picking up a letter together.',
                  ],
                ],
              }
            : { step: 'stay', feedback: ['Blank wax', 'Rook has stamped this one with a laughing rat.'] }),
        }),
      ),
    ),
    search: 5.29,
    counter: true,
    note:
      'Pass over the twins. Choose the remaining flag ' +
      (street(s) ? 'nearest to the fountain.' : 'furthest from the stage.'),
  };
}
const orientation = chapter(
  'An unsigned map',
  (s) =>
    street(s)
      ? 'I learned Picket’s version of the chair lesson. He recalled a different ending from Cress.'
      : 'Cress delivered the chair lesson. Somebody had told Picket to teach it the other way round.',
  () =>
    field(
      'Find Rook’s wager in Rat Park',
      room.stage,
      friend(R, gate, 'Put the wager in writing', {
        lines: [
          [
            R,
            'At daybreak one of us must find a sealed letter. My brother chose the place. Only the first pupil knows where.',
          ],
          [
            R,
            'He drew a map, then passed it to the first pupil. Each pupil teaches the next, right round the school.',
          ],
          [
            R,
            'I’m last. I intend to find it without having learnt a thing. You know me well enough to imagine how.',
          ],
        ],
      }),
      flag([-21.52, 38.09], 'g'),
      seal([-20.46, 38.61], 's'),
    ),
  () =>
    field(
      'Choose a pupil to follow',
      room.stage,
      seal(
        [-20.46, 38.61],
        's',
        'Sign for a witness',
        choose(
          C,
          'Two pupils are practising at the hanging chairs. One is teaching from memory. One has seen the original drawing. Whom do you follow?',
          reply(
            'Picket, the street runner.',
            say(P, 'Don’t let Rook see you. He’s making a study of what catches your eye.'),
            { set: { watch: 'street' } },
          ),
          reply(
            'Cress, the house captain.',
            say(C, 'If you can read what I sign at all three stops, you’ll know which seal to take.'),
            { set: { watch: 'hall' } },
          ),
        ),
      ),
      friend(C, [-20.63, 39.08]),
      friend(P, [-19.76, 38.51]),
    ),
  routeLesson,
  diagram,
  (s) =>
    field(
      'Read the message below the ivy seat',
      room.nets,
      seal([-12.41, 47.34], 'l', 'Pull out the paired letter', {
        form: 'rat',
        range: 0.53,
        lines: [
          [
            'A double note',
            street(s)
              ? '“Nearest” in Picket’s paw. “Furthest” in Cress’s. The paper is folded so the two seals overlap.'
              : '“Furthest” in Cress’s paw. On the back in gold, “Nearest”. Both sides of the paper have been stamped.',
          ],
          [
            B,
            'They were looking from opposite ends. Picket meant nearest to the fountain. Cress meant furthest from the stage.',
          ],
          [B, 'There are two sets of directions. Rook has seen both. Come out where I can see you.'],
        ],
      }),
      friend(B, parkBench),
      flag([-11.23, 45.56], 'l'),
    ),
  () =>
    field(
      'Ask Button how far the message got',
      room.nets,
      friend(B, parkBench, 'Check the signatures', {
        lines: [
          [
            B,
            'My youngest brother thinks he’s making up the directions as he goes along. His partner keeps saying “Right”.',
          ],
          [B, 'I think he’s getting his lessons by watching the answers. Can you run the same test with me?'],
          [B, 'Let’s use the sunroom windows. If I can see your answer before I move, I can cheat.'],
        ],
      }),
      flag([-11.23, 45.56], 'l'),
    ),
);

const aperture = [-7.97, 35.65],
  interior = [-4.69, 34.06],
  edge = [-2.8, 30.52];
const cressInside = () =>
  sentry(
    C,
    [
      [-5.18, 35.91],
      [-4.22, 33.73],
      [-3.22, 31.78],
      [-3.19, 35.61],
    ],
    {
      pace: 0.86,
      view: 3.28,
      cone: 0.94,
      scan: 1.32,
      dwell: 1.3,
    },
  );
const testPartner = chapter(
  'A window between us',
  (s) =>
    s.decisions.witness === 'red'
      ? 'We checked the second pupil by hiding the answer. Rook was watching through a window.'
      : 'Button got the answer without seeing me. The extra signature was Picket’s.',
  () =>
    field(
      'Set up the test outside the sunroom',
      [-8.84, 35.53],
      friend(B, aperture, 'Check the sight line', {
        lines: [
          [
            B,
            'Leave me at the blue post outside. Go into the sunroom and mark a Leaf while neither captain can see.',
          ],
          [
            B,
            'When you’re ready to check, bring me in through the door. I’ll tell you the answer before I see what you marked.',
          ],
        ],
      }),
      flag([-8.31, 35.39], 'm'),
      flag(interior, 'l'),
    ),
  () => ({
    ...field(
      'Leave Button at Moon and mark Leaf alone',
      room.sunroom,
      escort(B, aperture, { reach: 4.12 }),
      flag([-8.31, 35.39], 'm'),
      cressInside(),
      sentry(
        R,
        [
          [-8.59, 31.43],
          [-7.62, 34.63],
          [-11.51, 35.03],
          [-12.13, 31.76],
        ],
        { view: 3.67 },
      ),
      flag(interior, 'l', 'Leave a private mark', {
        posted: [B, aperture],
        quiet: true,
        feedback: ['A leaf in ink', 'Button can’t see this corner from outside.'],
      }),
    ),
    counter: true,
    note: 'Button has to be waiting at the Moon outside. I can ask her to wait with a touch.',
  }),
  () => ({
    ...field(
      'Bring Button in and hear her answer',
      room.sunroom,
      escort(B, aperture, { hold: true }),
      cressInside(),
      flag(edge, 's', 'Unfold both answers', {
        with: [B, 1.85],
        quiet: true,
        lines: [
          [B, 'The answer is a leaf. I was there when we decided to use a leaf.'],
          [
            B,
            'You need a question nobody knows in advance. One made up after the pupil goes into the other room.',
          ],
        ],
      }),
      flag([-8.31, 35.39], 'm'),
    ),
    cover: true,
    breakaway: false,
  }),
  (s) => {
    const word = ['mgls', 'ggsm', 'mlsg', 'slsg'][seed(s, 4, 33)];
    return {
      ...field(
        'Pass Button’s new word round the room',
        room.sunroom,
        friend(B, edge, 'Watch the new word', { play: word }),
        cressInside(),
        stakes(
          [
            [-5.21, 29.81],
            [-2.59, 34.48],
            [-5.48, 35.48],
            [-4.61, 33.69],
          ],
          word,
          {
            quiet: true,
            lines: [
              [B, 'I made up that word after you marked the paper. You learnt it.'],
              [C, 'Somebody else learnt it too. There’s fresh ink through the little window by the wicker seat.'],
            ],
          },
        ),
        spool([-5.22, 31.87], 'Lower the four marks', { resetAnswer: true }),
      ),
      note: 'This time Button made up a fresh word. No echo. Cress mustn’t see me putting it down.',
    };
  },
  (s) =>
    field(
      'Look for ink outside the little window',
      [-8.45, 33.93],
      seal([-7.14, 33.53], street(s) ? 'g' : 's', 'Look at the tracks', {
        set: { witness: street(s) ? 'red' : 'blue' },
        lines: [
          [
            'Tracks in the soil',
            street(s)
              ? 'A streak of red. Rook has been here.'
              : 'A little notch at the heel. Picket’s been under this window.',
          ],
          [C, 'I owe you an apology. I’d have passed that pupil with flying colours.'],
          [C, 'Find the next lesson on the far side of the dining table, before it gets to Rook.'],
        ],
      }),
      flag([-8.31, 35.39], 'm'),
    ),
);

const coffee = [7.29, 32.89];
const allied = (s) => s.decisions.note === 'tear' || s.decisions.sacrifice !== 'win';
const diningScout = () =>
  sentry(
    R,
    [
      [6.63, 36.63],
      [6.71, 34.31],
      [7.05, 30.21],
      [9.43, 31.29],
      [11.89, 34.31],
      [10.43, 37.42],
    ],
    {
      dwell: 1.23,
      scan: 1.22,
      pace: 1.27,
      view: 4.55,
      cone: 1.12,
    },
  );
const falsePupil = chapter(
  'The only pupil left',
  (s) =>
    s.decisions.favor === 'ask'
      ? 'Picket lent me his place. The only pupil we haven’t tested is Rook.'
      : 'I kept Picket out of it. Rook has been taking the last pupil’s place at every station.',
  (s) =>
    field(
      'Catch the next lesson beside the table',
      room.table,
      friend(P, coffee, 'Ask who saw the new word', {
        lines: [
          [
            P,
            s.decisions.witness === 'blue'
              ? 'I was outside. I saw the mark in the window. I sent it to Rook like he asked.'
              : 'Rook was outside. He’s still looking for somebody who can give him the place name without the rest of the lesson.',
          ],
          [
            P,
            'He keeps asking the last pupil to switch places. If somebody says yes he can go round the whole school collecting answers.',
          ],
          [P, 'I’m last before him.'],
        ],
      }),
      flag([7.72, 32.51], 's'),
    ),
  (s) =>
    field(
      'Choose what Picket should do',
      room.table,
      friend(
        P,
        coffee,
        'Give Picket a job',
        choose(
          P,
          allied(s)
            ? 'I owe you a turn. Want me to go up to the fireplace and keep him busy?'
            : 'You’ve got a funny idea of friendship. What’s my part in all this?',
          ...(allied(s)
            ? [
                reply(
                  'I need that favour now.',
                  say(P, 'Right. I’ll ask him how to spell cinnamon. It always takes him a while.'),
                  { set: { favor: 'ask' } },
                ),
              ]
            : []),
          reply(
            'Keep your place and guard it.',
            say(P, 'All right. If you want the lesson, you’ll need my ribbon and a clear view of the kitchen.'),
            { set: { favor: 'save' } },
          ),
          reply(
            'Tell him exactly what we know.',
            say(P, 'He’ll move the lesson to the other end of the table. I know where to stand.'),
            { set: { favor: 'tell' } },
          ),
        ),
      ),
      flag([7.72, 32.51], 's'),
    ),
  (s) => {
    const asks = s.decisions.favor === 'ask',
      tell = s.decisions.favor === 'tell';
    const last = tell ? [5.08, 32.93] : [6.68, 32.51];
    return {
      ...field(
        tell ? 'Find the lesson under the dining table' : 'Lift the last lesson from the gold post',
        room.table,
        asks
          ? sentry(
              R,
              [
                [11.36, 36.54],
                [12.43, 37.92],
                [10.4, 36.78],
              ],
              { scan: 1.24 },
            )
          : diningScout(),
        asks
          ? friend(P, [11.98, 37.47])
          : sentry(
              P,
              [
                [3.27, 33.31],
                [3.81, 35.38],
                [6.67, 35.21],
                [7.22, 32.61],
                [5.64, 30.14],
              ],
              { view: 3.83, scan: 0.95 },
            ),
        ribbon(last, 's', 'Slide out the lesson', {
          quiet: true,
          form: tell ? 'rat' : undefined,
          range: tell ? 0.48 : 0.72,
          lines: [
            [
              'A picture of a kitchen',
              'A green cup under a red cupboard. A star beside a slice of pizza. “Take the two answers in different coats.”',
            ],
          ],
        }),
        !tell && flag([7.22, 32.51], 's'),
      ),
      counter: true,
    };
  },
  (s) => ({
    ...field(
      held(s, 0)
        ? 'Read Star above the cupboards'
        : held(s, 1)
          ? 'Read Leaf under the table'
          : 'Find Leaf below and Star above',
      room.kitchen,
      diningScout(),
      sentry(
        C,
        [
          [0.21, 35.78],
          [3.08, 37.75],
          [4.36, 35.61],
          [3.48, 31.39],
        ],
        { pace: 1.11, view: 4.23, cone: 1.1 },
      ),
      !held(s, 0) &&
        seal([4.71, 33.48], 'l', 'Read Leaf as a rat', {
          mark: 0,
          of: 2,
          quiet: true,
          form: 'rat',
          range: 0.48,
          interim: ['Leaf', 'A drawing of a pencil.'],
          lines: say(B, 'A pencil and a rose. The lesson went to the writing desk beyond the terrace.'),
        }),
      !held(s, 1) &&
        seal([3.77, 38.81, 0.926], 's', 'Read Star as a cat', {
          mark: 1,
          of: 2,
          quiet: true,
          form: 'cat',
          range: 0.56,
          interim: ['Star', 'A pencil tucked in a rose.'],
          lines: say(B, 'A pencil and a rose. Rook will be at the far side of the terrace.'),
        }),
    ),
    counter: true,
    note: 'Two marks, in different coats. The table and the pizza are both watched.',
  }),
  () =>
    field(
      'Read the pencil mark beyond the terrace',
      room.terrace,
      book([20.57, 34.82], 'Read the pencilled note', {
        lines: [
          [
            R,
            'Dear Captain. I have the name of the hiding place. I propose to post it to the school before you can stop me.',
          ],
          [R, 'It seems unsporting not to give you a chance. My runner is waiting at the end of the terrace.'],
        ],
      }),
      flag([20.97, 34.42], 'g'),
    ),
);

const postBox = [11.94, 43.39],
  outbox = [18.19, 39.78];
const chasePath = [[17.66, 40.3], [16.25, 41.92], [13.84, 42.85], postBox];
const returnPath = [
  [11.81, 43.17],
  [9.66, 42.42],
  [7.05, 42.39],
  [7.84, 46.69],
  [10.37, 44.69],
  [11.61, 43.63],
];
const race = chapter(
  'A letter on the loose',
  (s) =>
    s.decisions.lead === 'quick'
      ? 'I got to the post first. The heading on Rook’s letter made no sense.'
      : 'I had to catch the postman. He was carrying a perfect forgery of the heading.',
  (s) =>
    field(
      'Meet the runner at the end of the terrace',
      [17.74, 38.07],
      friend(P, outbox, 'See what he’s carrying', {
        cargo: 'letter',
        lines: [
          [
            P,
            s.decisions.favor === 'tell'
              ? 'You asked for honesty, so I told him. He hired me on the spot.'
              : 'One last delivery. I promised I’d run when he asked, even if he was wrong.',
          ],
          [
            P,
            'The post is at the first pair of rose seats. Touch my red starting flag and I’m off. Beat me to the box and you can open it.',
          ],
          [P, 'If you’re late, catch me on the delivery round. Don’t let Rook see.'],
        ],
      }),
      flag([18.66, 40.13], 'g'),
      flag(postBox, 's'),
    ),
  () =>
    field(
      'Take your place at the starting flag',
      [17.29, 40.48],
      friend(P, outbox, null, { cargo: 'letter' }),
      flag([18.66, 40.13], 'g', 'Release the runner', { ring: 2 }),
      flag(postBox, 's'),
    ),
  () => ({
    ...field(
      'Reach the rose post before Picket',
      room.pod,
      sentry(P, chasePath, {
        cargo: 'letter',
        neutral: true,
        courier: true,
        start: 0.73,
        pace: 1.79,
        dwell: 0.15,
        finish: {
          step: 3,
          set: { lead: 'slow' },
          feedback: ['The letter goes out', 'Picket starts his round by the fountain.'],
        },
      }),
      flag(postBox, 's', null, {
        pass: true,
        range: 0.85,
        step: 4,
        set: { lead: 'quick' },
        feedback: ['First to the box', 'The letter is yours.'],
      }),
    ),
    retry: 1,
  }),
  () => ({
    ...field(
      'Take Picket’s letter unseen by the fountain',
      [8.22, 43.66],
      sentry(P, returnPath, {
        courier: true,
        pace: 0.89,
        dwell: 1.35,
        view: 4.08,
        cargo: 'letter',
        range: 0.72,
        quiet: true,
        behind: true,
        label: 'Unhook the envelope',
      }),
      sentry(
        R,
        [
          [14.46, 42.25],
          [10.23, 41.31],
          [7.92, 44.04],
          [10.61, 46.31],
        ],
        { view: 4.79, pace: 1.05, holdPost: true, cone: 0.88 },
      ),
    ),
    counter: true,
    note: 'Picket’s letter is hooked to his scarf. Rook has taken the watch by the fountain.',
  }),
  () =>
    field(
      'Open the letter by the rose post',
      room.pod,
      flag(postBox, 's', 'Unroll Rook’s answer', {
        lines: [
          [R, '“Under the spare chair in the lecture hall.”'],
          [
            B,
            'That’s a wonderful guess. It’s also what the label on the map says. He didn’t read past the heading.',
          ],
          [B, 'I can make his answer come true. Or I can show Cress how he got it.'],
        ],
      }),
      friend(B, [12.32, 43.02]),
    ),
  () =>
    field(
      'Decide what to do with the answer',
      room.pod,
      friend(
        B,
        [12.32, 43.02],
        'Give Button the letter',
        choose(
          B,
          'If he can cheat, he’s done his job. If we just disqualify him we’ll never find out what he missed.',
          reply(
            'Let him try his answer.',
            say(B, 'I’ll leave him something under the spare chair. Ask for me by the gazebo.'),
            { set: { rescue: 'wait' } },
          ),
          reply(
            'Show him how to test it first.',
            say(B, 'All right. You’ll need a second pair of paws at the gazebo. I’ll meet you there.'),
            { set: { rescue: 'lift' } },
          ),
        ),
      ),
      flag(postBox, 's'),
    ),
);

const covert = (s) => s.decisions.writ === 'face';
const southPost = [-6.57, 18.19],
  northPost = [-4.16, 11.78];
const checkpoint = [-5.49, 7.71],
  far = [-12.74, 9.29];
const lastPatrol = () =>
  sentry(
    R,
    [
      [-7.04, 14.36],
      [-5.18, 17.51],
      [-1.58, 17.16],
      [-0.67, 13.17],
      [-2.92, 10.41],
      [-6.54, 10.43],
    ],
    {
      pace: 1.42,
      scan: 1.16,
      view: 4.48,
      cone: 1.14,
      dwell: 1.16,
    },
  );
const finalTest = chapter(
  'The last pupil',
  (s) =>
    covert(s)
      ? 'Rook caught me defending a wrong answer. His own correction was the first honest lesson he gave.'
      : 'Rook could only beat us by working the map backwards. He taught me how he did it.',
  (s) =>
    field(
      'Meet Button by the gazebo',
      room.gazebo,
      friend(B, northPost, 'See the new test', {
        lines: [
          [
            B,
            s.decisions.rescue === 'wait'
              ? 'Rook is heading for the spare chair. I put a picture of this gazebo under it.'
              : 'Rook has the wrong end of the map. I’ve asked him to come and try it himself.',
          ],
          [
            B,
            'The original map is double-sided. The answer changes when you turn the whole thing over. We need his answer to a question he’s never seen.',
          ],
          [B, 'You can play against him or work it out together. I’m supposed to sit here looking impressed.'],
        ],
      }),
      flag([-4.7, 11.33], 'l'),
    ),
  () =>
    field(
      'Give Rook new terms at the gazebo',
      room.gazebo,
      friend(
        B,
        northPost,
        'Set the terms',
        choose(
          B,
          'Will you ask him to correct you or to help you?',
          reply(
            'I’ll defend a wrong answer. He’ll have to beat it.',
            [[B, 'Then he’s on watch. Slip my two marks past him. One by the stairs, one on the far side.']],
            { set: { writ: 'face' } },
          ),
          reply(
            'We’ll take a side of the map each.',
            [
              [
                B,
                'Rook can’t know what you’re doing with your half. Let him see the first mark on the far side. Keep the one by the stairs secret.',
              ],
            ],
            { set: { writ: 'join' } },
          ),
        ),
      ),
      flag([-4.7, 11.33], 'l'),
    ),
  (s) => ({
    ...field(
      covert(s) ? 'Hide Leaf from both captains' : 'Show Leaf to Rook alone',
      [-4.54, 16.9],
      lastPatrol(),
      sentry(
        C,
        [
          [-6.66, 16.32],
          [-8.38, 18.26],
          [-5.12, 18.36],
          [-2.97, 18.26],
        ],
        {
          view: 3.73,
          pace: 1.19,
          dwell: 1.08,
        },
      ),
      flag(southPost, 'l', 'Make the first mark', {
        quiet: covert(s),
        seen: covert(s) ? null : [R],
        hidden: [C],
        wood: true,
      }),
    ),
    counter: true,
    warn: covert(s),
  }),
  (s) => ({
    ...field(
      'Make the hidden mark beside the stairs',
      room.gazebo,
      lastPatrol(),
      sentry(
        P,
        [
          [-3.27, 9.48],
          [-6.45, 10.18],
          [-5.82, 12.79],
          [-2.76, 12.34],
        ],
        {
          pace: 1.16,
          view: 3.79,
          cone: 1.23,
          dwell: 1.48,
        },
      ),
      flag(northPost, 'm', 'Close the other side', {
        quiet: true,
        lines: [
          [
            R,
            covert(s)
              ? 'I didn’t see either mark. Therefore I know where you went. How? The wet patch under your left foot.'
              : 'I saw one Leaf and one very suspicious absence of a Moon. I’ll take the other side.',
          ],
          [
            R,
            'Picket has one lesson, Cress the other. There’s a rat at the far end of the lane who wants to know which one to trust.',
          ],
        ],
      }),
    ),
    counter: true,
  }),
  (s) => ({
    ...field(
      'Wait with your partner at the courtyard flag',
      [-5.58, 8.72],
      escort(covert(s) ? B : R, [-4.49, 10.28], { pace: 1.32 }),
      flag(checkpoint, 's', 'Check the courtyard flag', {
        with: [covert(s) ? B : R, 1.68],
        quiet: true,
        lines: [
          [C, 'The line goes from Star, past the east window, to Leaf.'],
          [P, 'The line goes from Leaf, past the east window, to Star.'],
          [covert(s) ? B : R, 'They’re walking the same line. Stand at the east end with me and we’ll find out.'],
        ],
      }),
      sentry(
        C,
        [
          [-3.74, 6.68],
          [-7.76, 4.24],
          [-8.03, 8.04],
          [-5.94, 9.74],
        ],
        { pace: 1.09, view: 3.61 },
      ),
    ),
    cover: true,
    breakaway: false,
  }),
  (s) => {
    const who = covert(s) ? B : R;
    return {
      ...field(
        'Leave your partner by Star and check Leaf',
        [-9.31, 8.11],
        escort(who, checkpoint, { reach: 4.4 }),
        flag(checkpoint, 's'),
        flag(far, 'l', 'Complete the line', {
          posted: [who, checkpoint],
          quiet: true,
          lines: [
            [R, 'That’s the point where you turn the map over. All the distances reverse.'],
            [
              R,
              'My brother put a little crease in the corner to make me notice. He used to do that on the bread wrappers.',
            ],
            [R, 'Give it here. I’ll show you.'],
          ],
        }),
        sentry(
          C,
          [
            [-8.57, 8.19],
            [-8.59, 5.44],
            [-10.53, 6.93],
            [-12.33, 8.49],
          ],
          {
            view: 4.16,
            pace: 1.09,
            scan: 1.05,
          },
        ),
        sentry(
          P,
          [
            [-14.07, 9.13],
            [-15.64, 7.85],
            [-11.66, 7.19],
            [-10.65, 9.11],
          ],
          {
            pace: 1.14,
            view: 3.82,
            cone: 0.95,
          },
        ),
      ),
      counter: true,
      note: 'My partner waits at the Star in the courtyard while I raise the Leaf below the long windows. Neither witness can see me.',
    };
  },
  () =>
    field(
      'Examine the crease at Darwin’s long windows',
      [-12.8, 8.87],
      friend(R, [-13.51, 8.71], 'Let him turn the map over', {
        lines: [
          [
            R,
            'You went halfway across the lawn. That makes the desk twice as far from your nose. Stand at the other end of the path and the size flips.',
          ],
          [R, 'The furthest chair becomes the nearest. That’s why both lessons had the same seal.'],
          [C, 'Very clear. You can sit down now, Professor.'],
          [R, 'Oh, bother.'],
        ],
      }),
      book([-13.04, 8.97]),
      friend(C, [-14.07, 8.76]),
    ),
  (s) =>
    field(
      'Ask Rook to finish his lesson',
      [-12.8, 8.87],
      friend(R, [-13.51, 8.71], 'Ask what he’s learnt', {
        lines: [
          [R, 'I was supposed to get the answer without learning a thing. I’ve just taught you how to do it.'],
          [R, 'There’s still the letter. I can still win.'],
          [
            B,
            s.decisions.teacher === 'rook'
              ? 'Good. Teach him one word he can’t have copied. Send it through the classroom in the new order.'
              : 'Then it’s time to teach him the echo. We can do it at the lectern.',
          ],
        ],
        sun: 4,
      }),
      friend(B, [-13.08, 8.22]),
    ),
);

const finalPosts = [
  [-19.12, -14.05],
  [-17.84, -18.62],
  [-11.36, -18.72],
  [-10.12, -13.47],
];
const finalWord = (s) => ['lmsgg', 'ggmsl', 'ssgml', 'mlsgm', 'llsmg', 'smggl'][seed(s, 6, 71)];
function relay(s) {
  const code = finalWord(s),
    answer = reverse(code),
    rookKnows = s.decisions.teacher === 'rook';
  return {
    ...field(
      'Send the five flags back through the hall',
      room.aisle,
      friend(B, [-14.62, -18.72], 'Watch the final word', { play: code }),
      stakes(finalPosts, answer, {
        quiet: true,
        lines: [
          [C, 'That’s five flags. The clerk saw no one at the posts. An answer is coming up the middle aisle.'],
          [B, 'Look. He’s using the crease.'],
        ],
      }),
      spool([-14.97, -18.67], 'Lower my flags', { quiet: true, resetAnswer: true }),
      sentry(
        P,
        [
          [-18.93, -15.03],
          [-18.96, -11.49],
          [-14.77, -11.81],
          [-14.67, -16.93],
          [-17.44, -18.24],
        ],
        {
          pace: 1.19,
          view: 4.02,
          cone: 1.03,
          scan: 1.26,
        },
      ),
      sentry(
        C,
        [
          [-14.51, -12.48],
          [-10.86, -11.87],
          [-9.82, -17.46],
          [-13.33, -18.06],
          [-14.73, -15.55],
        ],
        {
          pace: rookKnows ? 1.28 : 1.12,
          view: 4.21,
          cone: 1.09,
          scan: 1.15,
        },
      ),
    ),
    counter: true,
    search: 5.89,
    note: 'Button signs at the screen. I send the word from last to first. Each flag must go up unseen. The little reel clears my reply.',
  };
}
const letter = [-18.04, -12.71, 0.484],
  other = [-11.32, -17.31, 0.484];
const hearing = chapter(
  'Everybody present',
  (s) =>
    s.decisions.law === 'open'
      ? 'Two classes, eight pupils. Everyone can read the lesson book. Rook saved me a chair.'
      : 'Two classes, eight pupils. Each animal keeps their own name. Rook saved me a chair.',
  (s) =>
    field(
      'Meet the last pupil back in Eigenspace',
      room.screen,
      friend(R, hook, 'Begin the last lesson', {
        lines: [
          [
            R,
            s.decisions.teacher === 'rook'
              ? 'I know the echo. That’s the easy bit.'
              : 'Show me the echo. I finally have a reason to listen.',
          ],
          [
            B,
            'There’s a sealed envelope on a chair at either end of the room. The real one has my word on it. I’ll sign it once for each of you.',
          ],
          [
            B,
            'Send it back to Rook in reverse. The two clerks will try to catch you signalling. Keep all five flags secret.',
          ],
        ],
      }),
      book([-14.33, -18.78], null, { scale: 1.3, yaw: -0.25 }),
      friend(B, [-15.13, -18.37]),
    ),
  relay,
  (s) =>
    field(
      'Collect Rook’s reply in the aisle',
      room.aisle,
      friend(R, [-14.72, -14.64], 'Read Rook’s reply', {
        lines: [
          [
            R,
            'I saw the first pupil’s drawing. Two envelopes. Both have Button’s word on them. He’s written it backwards on one.',
          ],
          [
            R,
            'Stand where the lesson started, facing the screen. The real envelope is on the ' +
              (firstChair(s) ? 'back row on your left.' : 'front row on your right.'),
          ],
          [R, 'We’re to let the pupil pick. I pick you.'],
        ],
      }),
      flag([-14.96, -13.84], 'g'),
    ),
  (s) =>
    field(
      'Choose the envelope from Rook’s directions',
      room.aisle,
      [letter, other].map((pos, i) =>
        seal(pos, 'l', 'Open the envelope', {
          scale: 0.76,
          range: 0.48,
          form: 'cat',
          ...(firstChair(s) === !i
            ? {
                lines: [
                  [
                    'Inside the envelope',
                    'A picture of both ends of the classroom, in the same ink, on the same sheet. Below is a question written by a small green paw.',
                  ],
                  [B, '“If the teacher gets the answer wrong, who tells him?”'],
                  [R, 'The pupil.'],
                ],
              }
            : { step: 'stay', feedback: ['A backwards word', 'There is a very good drawing of a laughing cat.'] }),
        }),
      ),
    ),
  () =>
    field(
      'Bring the reply to the clerk',
      room.lobby,
      friend(C, [-15.53, -8.41], 'Count the pupils', {
        lines: [
          [
            C,
            'Four small defendants who can sign a completely original answer. Four exhausted night workers who can teach it back.',
          ],
          [C, 'One clerk who would very much like a sit down. Two teachers. We can do this.'],
          [P, 'Does that include the bit where I tried to put my name in twice?'],
          [C, 'Particularly that bit. It goes in the lesson book.'],
        ],
      }),
      friend(P, [-15.13, -7.94]),
      book([-16.01, -8.22]),
    ),
  (s) =>
    field(
      'Settle the bell wager with Rook',
      room.lobby,
      friend(R, [-13.38, -7.41], 'Settle the wager', {
        lines: [
          [
            R,
            count(s.clean) >= 12
              ? 'You slipped through half the school without leaving a useful witness. That was deeply irritating.'
              : s.habits.meow + s.habits.squeak >= 4
                ? 'I kept a record of all the times I fell for that ' + noise(s) + '. I’ve eaten it.'
                : 'I spent so long guessing where you’d go I forgot I could just ask you.',
          ],
          [
            R,
            s.decisions.truth === 'full'
              ? 'My brother came to hear the whole story. It turns out he was proud of the part I was ashamed of.'
              : 'I told my brother you kept his name out of it. He says I owe you the first lesson.',
          ],
          [
            R,
            'We found the letter. He got what he wanted, I got what I wanted and I’ve still lost. Pay me a visit tomorrow. I’ll have a better plan.',
          ],
        ],
      }),
      flag([-12.88, -7.55], 'g'),
    ),
  () =>
    field(
      'Choose what the school keeps',
      room.screen,
      friend(
        B,
        [-14.52, -18.34],
        'Sign the new register',
        choose(
          B,
          'Eight pupils this year. More next year. If the school forgets this again, what do we leave behind?',
          reply(
            'A public book of lessons and elected witnesses.',
            [
              [B, 'I’ll draw the first page. Both ends of the room. Anyone can check it.'],
              [C, 'Anyone who wants their name in the book can put it there themselves.'],
            ],
            { set: { law: 'open' }, sun: 5 },
          ),
          reply(
            'Private slips. Pupils choose who sees their work.',
            [
              [B, 'One envelope per pupil, sealed with their own mark. Mine stays in my pocket.'],
              [C, 'I’ll keep the lessons on a separate page. There’s enough room for another class.'],
            ],
            { set: { law: 'sealed' }, sun: 5 },
          ),
        ),
      ),
      book([-15, -18.51]),
      flag([-15.45, -18.72], 'l'),
    ),
  (s) =>
    field(
      'Open school with Button',
      room.screen,
      bell([-14.04, -18.66], 'Sound the new roll', {
        ring: 1,
        lines: [
          [
            'Morning',
            'Cress presses the bell against the floor. Picket knocks twice. Four green flags rise at the back of the room.',
          ],
          [
            B,
            s.decisions.law === 'open'
              ? 'I put you on the first page. I drew you twice.'
              : 'Here’s your slip. I had to make it a little wider than the others.',
          ],
          [R, 'Professor’s first question. How many animals put a paw on this paper?'],
          [B, 'One.'],
          [R, 'And how many places shall we set?'],
          [B, 'One for the pupil. One for the tail.'],
        ],
      }),
      friend(B, [-14.52, -18.34]),
      friend(R, [-13.79, -18.83]),
      friend(C, [-14.37, -18.91]),
      friend(P, [-15.37, -18.24]),
      book([-15, -18.51]),
      flag([-15.45, -18.72], 'l'),
    ),
);
function firstChair(s) {
  return s.decisions.rescue === 'wait';
}
export const final = [orientation, testPartner, falsePupil, race, finalTest, hearing];

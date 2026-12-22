// IV. The winter list. A signature matters because it can lose somebody
// else a chair. The witnesses have interests of their own.
import {
  chapter,
  field,
  friend,
  sentry,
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
  R,
  P,
  C,
  B,
  stakes,
  hook,
} from './quiet-kit.js';

const red = [-12.43, -19.41, 1.119],
  blue = [-17.29, -15.01];
const lobby = [-14.52, -8.62];
const uniform = (s) => (s.decisions.scarf === 'red' ? 'g' : 'm');
const inner = () =>
  sentry(
    C,
    [
      [-19.07, -15.77],
      [-17.25, -14.4],
      [-14.57, -12.07],
      [-14.74, -16.31],
    ],
    {
      accept: 'm',
      scan: 1.24,
      dwell: 1.29,
      view: 4.17,
      pace: 1.13,
    },
  );
const outer = () =>
  sentry(
    R,
    [
      [-10.51, -14.43],
      [-10.29, -11.83],
      [-14.44, -11.43],
      [-14.72, -14.52],
      [-12.83, -15.59],
    ],
    {
      accept: 'g',
      scan: 1.45,
      view: 4.25,
      pace: 1.17,
    },
  );
const strangers = chapter(
  'Borrowed colours',
  (s) =>
    s.decisions.scarf === 'red'
      ? 'I crossed the watch in Rook’s red uniform. The house team has four applicants too.'
      : 'Cress waved me through in blue. Four applicants are waiting for the same four seats.',
  (s) =>
    field(
      'Meet both captains at the screen',
      room.screen,
      friend(R, hook, 'Hear the night order', {
        lines: [
          [
            R,
            s.decisions.night === 'swear'
              ? 'Button first. You promised.'
              : 'I told Cress I’d bring my brother to the hearing. She’s still trying to guess why.',
          ],
          [
            B,
            'I’d like to meet the pupils we’re playing against. We keep arguing about which four names fit. Where are the other four?',
          ],
          [C, 'Their applications are sealed in the lobby. Only a captain’s runner can open them.'],
          [R, 'I left red silk on the lectern. Blue’s under a chair on the far side. Sneak one past the watch.'],
        ],
      }),
      book([-14.33, -18.78], null, { scale: 1.3, yaw: -0.25 }),
      friend(C, [-15.29, -18.87]),
      friend(B, [-13.79, -18.51]),
      ribbon(red, 'g'),
      ribbon(blue, 'm'),
    ),
  () => ({
    ...field(
      'Borrow a uniform unseen',
      room.screen,
      inner(),
      outer(),
      ribbon(red, 'g', 'Take the red silk', {
        form: 'cat',
        quiet: true,
        set: { scarf: 'red' },
        feedback: ['Street red', 'Rook waves red runners through.'],
      }),
      ribbon(blue, 'm', 'Take the blue silk', {
        form: 'rat',
        range: 0.39,
        quiet: true,
        scale: 0.74,
        set: { scarf: 'blue' },
        feedback: ['House blue', 'Cress waves blue runners through.'],
      }),
    ),
    note: 'Rook left the red on the lectern. The house uniform is under a chair on the opposite side.',
  }),
  (s) => ({
    ...field(
      'Cross the watch and open the lobby roll',
      room.lobby,
      inner(),
      outer(),
      book(lobby, 'Sign in as a runner', {
        quiet: true,
        form: 'rat',
        lines: [
          [
            'House applicants',
            'A pantry girl. A dormouse cook. A scullery maid. A night porter. On his print, one nick at the heel.',
          ],
          [B, 'Picket! That one says “porter”.'],
          [P, 'I was going to tell you. I want to learn the words on the tins as much as you do.'],
        ],
      }),
      flag([-15.05, -8.71], uniform(s)),
    ),
    sash: uniform(s),
    counter: true,
    back: 1,
    lost: '“A borrowed scarf! Leave it where you found it.”',
    note: 'A scarf passes at a walk on a rat of the right side. Up close, a nose knows better.',
  }),
  (s) =>
    field(
      'Find Picket by the lobby bench',
      [-17.27, -7.15],
      friend(P, [-18.53, -6.81], 'Read his application', {
        lines: [
          [
            P,
            'Four of us. We work when school’s open. The dry seats are the only ones anyone teaches before sunrise.',
          ],
          [
            P,
            'I used to think we could get all eight names in the book. Until you made everybody look at the actual desks.',
          ],
          [
            P,
            s.decisions.note === 'tear'
              ? 'You gave me my print back once. Can we talk outside?'
              : 'I saw you give her the notch print. Meet me out on the lawn. Alone.',
          ],
        ],
      }),
      ribbon([-18.03, -6.77], uniform(s)),
    ),
);

const boardAt = [-10.14, 0.27],
  bolt = [-12.11, 1.95];
const nearLawn = () =>
  sentry(
    R,
    [
      [-12.48, -0.45],
      [-11.12, 1.58],
      [-9.02, 0.04],
      [-8.1, -2.7],
      [-12.49, -3.03],
    ],
    {
      pace: 1.02,
      scan: 1.16,
      view: 4.04,
      dwell: 1.57,
      cone: 1.07,
    },
  );
const underBench = [-19.62, -5.98];
const wager = chapter(
  'A beautifully lost game',
  (s) =>
    s.decisions.sacrifice === 'cover'
      ? 'I offered Picket the register instead of either kind of victory.'
      : s.decisions.sacrifice === 'yield'
        ? 'I let Picket catch me. He won a hearing for the night workers.'
        : 'I took the Star before Picket could. The house team can speak first.',
  () =>
    field(
      'Meet Picket on the little lawn',
      room.lawn,
      friend(P, [-11.82, -3.63], 'Let him make an offer', {
        lines: [
          [P, 'Next point gives the winner the floor. I’m supposed to catch you taking our Star.'],
          [
            P,
            'Let me win. Then I can speak up for the night workers before they give everything to the little ones.',
          ],
          [
            P,
            'Last winter two petitions landed under Cress’s bench on the same page. She had to hear them together.',
          ],
          [P, 'Why are you looking at my book like that?'],
        ],
      }),
      flag(boardAt, 's'),
      book(bolt),
    ),
  () => ({
    ...field(
      'Decide who gets the floor',
      room.lawn,
      nearLawn(),
      sentry(
        P,
        [
          [-10.69, -1.14],
          [-9.63, 0.67],
          [-11.49, 1.81],
          [-13.08, 0.11],
        ],
        { view: 3.86, pace: 0.91, scan: 1.29 },
      ),
      flag(boardAt, 's', 'Steal the Star', {
        quiet: true,
        step: 3,
        set: { sacrifice: 'win' },
        lines: [[P, 'You had that planned. I’ll stay on watch. You have the floor.']],
      }),
      ribbon([-9.68, 0.36], 's', 'Let Picket see the ribbon', {
        seen: [P],
        hidden: [R],
        step: 3,
        set: { sacrifice: 'yield' },
        lines: [
          [P, 'Caught!'],
          [P, 'Sorry. I wanted to sound convincing. Did I sound convincing?'],
        ],
      }),
      book(bolt, 'Smuggle out the house book', {
        quiet: true,
        feedback: ['Loose pages', 'One of them has an empty column.'],
      }),
    ),
    warn: false,
    note: 'A clean theft wins the house the floor. If Picket alone sees me take the ribbon, he speaks for the night workers.',
  }),
  () => ({
    ...field(
      'Hide the book below Cress’s bench',
      [-17.22, -7.37],
      nearLawn(),
      sentry(
        C,
        [
          [-11.87, -6.73],
          [-16.54, -7.39],
          [-19.24, -7.12],
          [-16.47, -9.36],
          [-14.24, -8.78],
        ],
        {
          view: 4.07,
          dwell: 1.47,
          pace: 1.18,
        },
      ),
      seal(underBench, 'm', 'File the book under the bench', {
        quiet: true,
        form: 'rat',
        range: 0.45,
        set: { sacrifice: 'cover' },
        lines: [
          [C, 'Two petitions in the same book. Somebody has made it quite impossible to separate them.'],
          [P, 'I’m sure I have no idea who.'],
        ],
      }),
    ),
    back: 1,
    lost: '“That book stays on the lawn.”',
  }),
  (s) =>
    field(
      'Hear the night workers’ petition',
      room.lobby,
      friend(s.decisions.sacrifice === 'win' ? C : P, [-14.09, -8.19], 'Open the floor', {
        lines: [
          [
            s.decisions.sacrifice === 'win' ? C : P,
            'We want to read the labels on cupboards. We want to know which traps say “humane”. We’d also like to know who put quotation marks around it.',
          ],
          [B, 'Why don’t the other four sit under our desks? I do most of my work down there anyway.'],
          [
            C,
            'The desks are easy. There’s one teacher and about an hour before sunrise. Four pupils is as many as I can check.',
          ],
        ],
      }),
      friend(B, [-13.51, -8.43]),
      flag([-14.74, -7.88], 's'),
    ),
  () =>
    field(
      'Read the scrap beside Button',
      room.lobby,
      seal([-13.39, -8.34], 'l', 'Read the little drawing', {
        lines: [
          [
            B,
            'I know a second teacher. He left you a note inside Darwin. Take the high way in. Rook’s watching the doors.',
          ],
          [
            B,
            'If you’d rather come in low, I’ve put a spare slip under the first desk. You’d have to get past both watches.',
          ],
        ],
      }),
      friend(B, [-13.97, -8.26]),
    ),
);

const archive = [-18.68, 14.29];
const threshold = () =>
  sentry(
    R,
    [
      [-9.05, 12.99],
      [-11.36, 14.21],
      [-11.89, 16.94],
      [-12.52, 13.66],
      [-10.34, 12.38],
    ],
    {
      pace: 1.17,
      view: 4.03,
      scan: 0.81,
      accept: 'g',
    },
  );
const classWatch = () =>
  sentry(
    C,
    [
      [-14.31, 15.14],
      [-16.77, 13.5],
      [-18.04, 15.34],
      [-16.51, 13.51],
      [-13.05, 11.27],
    ],
    {
      view: 3.92,
      pace: 1.14,
      scan: 1.19,
      accept: 'm',
    },
  );
const openDay = chapter(
  'An upstairs entrance',
  (s) =>
    s.decisions.passage === 'short'
      ? 'I came in through an open window. Rook’s brother has been teaching with maps.'
      : 'Two watches, one low desk and a letter from Rook’s brother. His pupils learn by drawing maps.',
  () => ({
    ...field(
      'Enter Darwin by a window or sign in low',
      [-13.09, 12.39],
      threshold(),
      classWatch(),
      flag([-14.51, 11.61], 'l'),
      flag([-11.24, 9.12], 'l'),
      seal([-9.58, 10.74], 's', 'Use the spare desk slip', {
        form: 'rat',
        quiet: true,
        range: 0.39,
        set: { passage: 'long' },
        feedback: ['Small print', '“The back bedroom. Keep your voice down.”'],
      }),
    ),
    search: 6.4,
    window: {
      room: 'Darwin Den',
      act: {
        set: { passage: 'short' },
        feedback: ['A rustle of paper', 'A leaf skitters into the back bedroom.'],
      },
    },
    note: 'The high approach is through one of Darwin’s open windows. The spare sign-in slip is under a workroom desk.',
  }),
  (s) => ({
    ...field(
      'Read the note in Darwin’s back room',
      room.beds,
      classWatch(),
      s.decisions.passage === 'long' && threshold(),
      book(archive, 'Lift a corner of the map', {
        quiet: true,
        lines: [
          [
            'A letter in pictures',
            'A boy with a tin lid for a compass. A little sister standing guard. A path drawn through the windows of the school.',
          ],
          [
            'On the reverse',
            'A large pawprint. Beneath it Button has written “A lesson from the Professor’s brother.”',
          ],
          [R, 'He can’t read. I’ve been reading to him for two years.'],
        ],
      }),
    ),
    sash: uniform(s),
  }),
  () =>
    field(
      'Ask Rook what his brother taught him',
      room.beds,
      friend(R, [-17.11, 14.44], 'Pass him the map', {
        lines: [
          [
            R,
            'Distance by the size of a chair leg. Wind by your whiskers. How to go in through a door that’s always locked.',
          ],
          [R, 'That’s just how you get through a day.'],
          [B, 'I’d like a class in getting through a day.'],
        ],
      }),
      book(archive),
      friend(B, [-17.74, 14.66]),
    ),
  () =>
    field(
      'Try the map from below',
      room.beds,
      ribbon([-17.93, 16.84], 'l', 'Match the paths under the desk', {
        form: 'rat',
        range: 0.39,
        lines: [
          [
            'The underside',
            'Somebody’s scratched the same path into the wood at paw height. Three forks, one leading through the music nook.',
          ],
          [B, 'This is where I learned it. He teaches whoever can find the next mark.'],
        ],
      }),
      flag([-18.88, 15.74], 'l'),
    ),
  () =>
    field(
      'Find the next mark near the instruments',
      room.den,
      seal([-15.35, 16.34], 'l', 'Trace a green line', {
        quiet: true,
        lines: [
          [
            'A folded map',
            'The line breaks in two at the gazebo. One line for the traveller, one for the animal who checks the work.',
          ],
          [B, 'Ask Picket to meet us at the stairs. Bring someone to keep you honest.'],
        ],
      }),
      threshold(),
      classWatch(),
    ),
);

const judges = chapter(
  'The invisible examiner',
  (s) =>
    s.decisions.judge === 'picket'
      ? 'Picket checked my route. A pupil can be a witness too.'
      : 'Cress checked my route, and for a moment she was a pupil too.',
  () =>
    field(
      'Choose an examiner at the gazebo stairs',
      room.gazebo,
      friend(
        B,
        [-5.24, 10.09],
        'Compare the two paths',
        choose(
          B,
          'One of us has to check your work. Who would you trust with a route somebody might be lying about?',
          reply(
            'Cress. She keeps the official record.',
            [
              [
                C,
                'I’ll walk the path you show me. If I lose you, call. We’ll sign at the far side of the gazebo.',
              ],
            ],
            { set: { judge: 'cress' } },
          ),
          reply(
            'Picket. He knows all the tricks.',
            [
              [
                P,
                'You wound me. I only know most of them. I’ll follow you around the gazebo. If I lose you, call.',
              ],
            ],
            { set: { judge: 'picket' } },
          ),
        ),
      ),
      friend(C, [-4.8, 10.56]),
      friend(P, [-5.95, 10.33]),
      flag([-5.56, 9.63], 'l'),
    ),
  (s) => {
    const who = s.decisions.judge === 'picket' ? P : C;
    return {
      ...field(
        'Take the examiner round the gazebo',
        [-2.31, 15.86],
        escort(who, [-5.45, 10.18], { pace: 1.23, gap: 0.83, reach: 4.22 }),
        flag([-2.12, 17.98], 'm', 'Check the first line', {
          with: [who, 1.8],
          quiet: true,
          lines: [
            [
              who,
              'I saw the entire route. But the mark I’m meant to check was made on the other side. I’ll need you to show it to me from there.',
            ],
          ],
        }),
        sentry(
          R,
          [
            [-5.13, 12.66],
            [-1.88, 13.21],
            [-0.83, 10.51],
            [-2.41, 9.63],
            [-4.18, 10.58],
          ],
          { pace: 1.04, cone: 0.96, view: 3.45 },
        ),
      ),
      cover: true,
      breakaway: false,
      note: 'The mark is beyond the gazebo. My examiner has to see it with me, out of Rook’s sight.',
    };
  },
  (s) => {
    const who = s.decisions.judge === 'picket' ? P : C;
    return {
      ...field(
        'Show the examiner the sign across the path',
        [-3.2, 18.44],
        escort(who, [-2.12, 17.98], { gap: 0.82, pace: 1.31 }),
        flag([-2.12, 17.98], 'm'),
        flag([-5.67, 18.26], 'g', 'Raise the distant sign', {
          separate: [who, 2.24, 5.15],
          quiet: true,
          lines: [
            [who, 'Gate. I can see it perfectly. I can also see three other ways you might have got there.'],
            [B, 'Good. You’re getting the hang of it. Be very specific about what you saw.'],
          ],
        }),
        sentry(
          R,
          [
            [-6.92, 18.64],
            [-5.42, 18.09],
            [-6.51, 15.91],
            [-9.97, 18.45],
          ],
          { pace: 1.08, scan: 0.77, view: 3.48 },
        ),
      ),
      note: 'My examiner must see the raised Gate from across the path. A flat paw means wait. No Rook.',
    };
  },
  (s) =>
    field(
      'Compare the two reports by the deck',
      room.deck,
      book([-2.83, 18.94], 'Compare the wording', {
        lines: [
          [
            s.decisions.judge === 'picket' ? P : C,
            '“I saw the traveller arrive. I saw a red Gate.” Both true. Neither says the traveller knew the way.',
          ],
          [B, 'Suppose the traveller teaches somebody else to find it. Then you get two people who know the way.'],
          [R, 'That makes three of you who want my brother for a teacher. You’ve yet to ask him.'],
        ],
      }),
      friend(B, [-3.38, 18.73]),
      friend(R, [-2.13, 18.46]),
    ),
);

const chairs = [
  [-10.41, 20.8],
  [-13.42, 24.21],
  [-11.34, 27.83],
  [-8.13, 24.28],
];
const northWay = () =>
  sentry(
    P,
    [
      [-9.25, 21.29],
      [-13.47, 22.36],
      [-13.16, 25.56],
      [-11.42, 24.21],
    ],
    {
      pace: 1.13,
      view: 4.09,
      cone: 1.18,
      dwell: 1.31,
    },
  );
const southWay = () =>
  sentry(
    R,
    [
      [-11.52, 28.64],
      [-13.24, 26.61],
      [-9.67, 23.77],
      [-8.22, 26.26],
    ],
    {
      view: 4.02,
      pace: 1.22,
      dwell: 1.47,
      scan: 1.34,
    },
  );
const request = chapter(
  'An answer he can give',
  (s) =>
    s.decisions.carrier === 'both'
      ? 'Two messengers brought back the same answer. Rook’s brother wants to teach maps.'
      : 'Button came back with a folded map. Rook’s brother said yes, on one condition.',
  () =>
    field(
      'Meet Button beyond the deck',
      [-8.16, 20.45],
      friend(B, [-8.47, 20.77], 'Offer to carry a message', {
        lines: [
          [
            B,
            'He’s up in the eaves. There are four messages you can send from below. Moon for paper. Gate for a place to teach. Leaf for yes. Star for no.',
          ],
          [B, 'Send a question. Paper and a place, then both answers in that order. Let him choose.'],
          [B, 'Picket and Rook are playing at guarding the posts. I think they’re rather enjoying themselves.'],
        ],
      }),
      flag([-9.08, 20.31], 'l'),
    ),
  () => ({
    ...field(
      'Send a question from the four standards',
      [-10.64, 24.24],
      northWay(),
      southWay(),
      stakes(chairs, 'mgls', {
        quiet: true,
        lines: [
          ['The eaves', 'A bit of paper floats out of the dark. A leaf, pressed into chalk.'],
          [B, 'Yes. But we’ll need a witness to his terms.'],
        ],
      }),
      spool([-8.83, 22.87], 'Wind back the message', { resetAnswer: true, quiet: true }),
    ),
    counter: true,
    search: 5.1,
    note: 'Moon for paper, Gate for a classroom, Leaf for yes and Star for no. Button asked for the question in full, in that order.',
  }),
  (s) =>
    field(
      'Choose a messenger by the south flags',
      [-10.64, 26.63],
      friend(
        B,
        [-10.36, 27.21],
        'Arrange the return message',
        choose(
          B,
          'I can fetch the answer myself. Do you want someone else to check what I bring back?',
          reply(
            'Your word is enough.',
            [[B, 'Good. Give me cover at Cantor. I’ll show you what he wrote when we’re safe inside.']],
            { set: { carrier: 'one' } },
          ),
          reply(
            'Take Picket too.',
            [
              [
                P,
                s.decisions.sacrifice === 'win'
                  ? 'Two errand boys against a cat. All right, one more round.'
                  : 'One on each side. We’ll meet you at Cantor.',
              ],
            ],
            { set: { carrier: 'both' } },
          ),
        ),
      ),
      friend(P, [-9.58, 26.63]),
      flag([-11.34, 27.83], 'l'),
    ),
  (s) => {
    const both = s.decisions.carrier === 'both';
    return {
      ...field(
        both ? 'Get both runners into Cantor' : 'Get Button into Cantor',
        [-15.91, 23.43],
        escort(B, [-10.36, 27.21], { pace: 1.35, gap: 0.71 }),
        both && escort(P, [-9.58, 26.63], { pace: 1.16, gap: 1.11 }),
        sentry(
          R,
          [
            [-13.06, 25.08],
            [-15.13, 22.59],
            [-16.97, 23.28],
            [-14.59, 21.17],
            [-10.78, 22.51],
          ],
          { view: 3.65, scan: 1.1, pace: 1.05 },
        ),
        flag([-17.86, 22.72], 'l', 'Open the reply together', {
          every: both ? [B, P] : [B],
          quiet: true,
          lines: [
            [B, '“Yes, if I can teach the first lesson without anybody telling them who I am.”'],
            [
              B,
              both
                ? 'Picket got the same drawing. He wants our pupils to decide for themselves.'
                : 'A picture of a plain rat, with his name rubbed off.',
            ],
            [R, 'He thinks I’d tip the scales. I’m afraid I know which way.'],
          ],
        }),
      ),
      cover: true,
      breakaway: false,
      note: 'The reply opens at the Leaf inside Cantor. I need my messenger there with me, out of Rook’s sight.',
    };
  },
  () =>
    field(
      'See the first lesson in the little bedroom',
      room.nook,
      book([-20.82, 29.84], 'Open an unsigned map', {
        lines: [
          [
            'A lesson without words',
            'A finger at the edge of a shadow. Marks on a chair leg. A second chair, drawn exactly half as tall.',
          ],
          [B, 'Twice as far away. He taught that to me with two crumbs of bread. I ate the nearer one.'],
          [C, 'We shall hold the hearing here. Bring your witnesses.'],
        ],
      }),
      friend(B, [-21.14, 30.26]),
      friend(C, [-21.69, 29.15]),
    ),
);

const carpet = chapter(
  'The carpet court',
  (s) =>
    s.decisions.truth === 'full'
      ? 'The court heard the whole story of the stolen place. Rook is still my opponent.'
      : 'I showed how to cheat without saying who did it first. The carpet court ordered one last field test.',
  (s) =>
    field(
      'Take the clerk’s place on the Cantor carpet',
      room.cantor,
      friend(C, [-18.52, 21.43], 'Open the hearing', {
        lines: [
          [
            C,
            s.decisions.sacrifice === 'win'
              ? 'The house has the first word.'
              : s.decisions.sacrifice === 'cover'
                ? 'In view of the two petitions, we’ll hear the witnesses together.'
                : 'Picket won the last point for the workers. Let him speak.',
          ],
          [P, 'I can learn to read after my shift. I can learn maps before. I can’t do both at once.'],
          [B, 'Rook’s brother can teach one half while Cress teaches the other. Then they switch.'],
          [C, 'How could we possibly check eight sets of work before sunrise?'],
        ],
      }),
      flag([-18.03, 21.62], 'm'),
      friend(P, [-21.93, 24.14]),
      friend(B, [-18.46, 24.07]),
    ),
  (s) =>
    field(
      'Hear both sides of the carpet court',
      room.cantor,
      [P, B].map((name, i) =>
        friend(name, i ? [-18.46, 24.07] : [-21.93, 24.14], held(s, i) ? null : 'Hear ' + name, {
          mark: i,
          of: 2,
          partial: say(
            name,
            i
              ? 'We can check the next pupil’s work by learning it ourselves.'
              : 'Someone could fake the work for a friend. I once did.',
          ),
          lines: [
            [
              name,
              i
                ? 'We can check another pupil by learning it ourselves.'
                : 'Someone could fake the work for a friend. I once did.',
            ],
            [C, 'Has anyone actually managed to take another person’s place for a whole term?'],
          ],
        }),
      ),
      book([-20.03, 22.13]),
    ),
  (s) =>
    field(
      'Answer the question by the whiteboard',
      room.cantor,
      friend(
        C,
        [-17.56, 20.38],
        'Answer Cress',
        choose(
          C,
          'Do you know of a complete substitution?',
          reply(
            'Tell her about Rook and his brother.',
            [
              [
                R,
                s.decisions.night === 'swear'
                  ? 'You kept your word. Button spoke first. I suppose I hoped you meant something more.'
                  : 'I did it. I’d like my brother to be allowed to try teaching anyway.',
              ],
              [C, 'He may. His first lesson will have to stand on its own.'],
            ],
            { set: { truth: 'full' } },
          ),
          reply(
            'Show her the two passes. Leave out the names.',
            [
              [B, 'This cat was entered twice. We know that much. We can do better.'],
              [C, 'Eight pupils. One teacher of letters and one teacher of maps. Show me a test I could trust.'],
            ],
            { set: { truth: 'kind' } },
          ),
        ),
      ),
      friend(R, [-18.21, 20.39]),
      book([-17.89, 20.82]),
    ),
  () =>
    field(
      'Sign the terms of the last field test',
      room.cantor,
      book([-17.89, 20.82], 'Read the last clause', {
        lines: [
          [C, 'Each pupil must teach the next. The last one has to find something only the first one knew.'],
          [R, 'And my job?'],
          [C, 'Try to get one pupil through without learning anything. If you can, we go back to the bell.'],
          [R, 'Captain. I’m going to have to play properly now. Come to Rat Park.'],
        ],
      }),
      friend(R, [-18.21, 20.39]),
      friend(C, [-17.56, 20.38]),
    ),
);

export const jury = [strangers, wager, openDay, judges, request, carpet];

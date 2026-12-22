import { tidalLane, companySwim } from './shore-lemon.js';
import { jet, float, forecasts, boardView, trophyView, distanceView } from './shore-baths.js';
import { view } from './shore-company.js';

const { min, max, abs, PI, round } = Math;
const [x, z, h] = jet;
const [u, v] = float;
const clock = (t) => (t * 0.1).toFixed(1);
const once = (t) => min(36000, max(1, round(t * 10)));
const known = (s) => !!(s.walks & 8);
const farEnd = (a) =>
  view([u + 0.837, a.level.value + 0.617, v + 2.743], [u + 0.304, a.level.value + 0.293, v + 0.349], 35);
const lane = (a) => view([u - 0.492, a.level.value + 0.811, v + 0.639], [x, h + 0.199, z - 3.14], 32);
const cross = (a) => view([x + 0.218, h + 0.691, z - 3.573], [u, a.level.value + 0.186, v], 27);
function beginning(a) {
  a.say([
    [
      'Kite',
      'I used to swim at the Daymark Baths. A little white pier between the lighthouse and the rock pools.',
    ],
    ['Kite', 'There was a cup for a pair of swimmers. Iris and I came last by almost an hour.'],
    ['You', 'Did you get tired?'],
    ['Kite', 'On the contrary. It’s about the only occasion I can remember when we weren’t.'],
    ['Kite', 'I should like to go again. I think I’ve got it in me to come last one more time.'],
  ]);
}
function rules(a, start) {
  const { s } = a;
  const invitation = () => {
    a.ask(
      'Kite',
      'To the far rail and back, in seconds. What shall I put down for us?',
      [
        ...forecasts.map((k) => [String(k), String(k) + ' seconds']),
        ['stop', 'Let’s have a look at the water first.'],
      ],
      (answer) => {
        if (answer === 'stop') return;
        s.dip = 1;
        s.half = s.lap = 0;
        s.foretime = Number(answer);
        start();
        a.save();
        a.say([
          [
            'Kite',
            'That little brass stud at the far end stops the clock till we set off again. There’s a good view from the raft.',
            () => distanceView(a),
          ],
          ['Kite', 'We start at the white line and finish at the white line. I’ll be beside you.'],
        ]);
      },
      boardView,
    );
  };
  if (known(s)) return invitation();
  a.say(
    [
      [
        'Daymark Baths',
        '“To the raft and back. The Minute Cup to the pair nearest to the time they have written on this board. Two seconds either way.”',
        boardView,
      ],
      ['The cup', 'Two handles. On the back it says “No watches”.', trophyView],
      ['You', 'Did you really take an hour?'],
      [
        'Kite',
        'We’ll get to that. Shall we have a dip? The current runs out this way, then round the corner and into the bay.',
        () => distanceView(a),
      ],
      ['Kite', 'What will it do to our time, do you suppose?'],
    ],
    () =>
      a.ask(
        'Kite',
        'We get as much help going out as bother coming back.',
        [
          ['long', 'Both ways together will take longer.'],
          ['plan', 'Less time. We’ll get a good start.'],
          ['slow', 'It ought to come to much the same thing.'],
        ],
        (id) => {
          s.stroke = id;
          a.save();
          const reply = {
            long: 'That would be unfortunate. Are you sure you want to go with me?',
            plan: 'Good. The sooner we’re there the longer we can sit.',
            slow: 'I used to be quite good at arithmetic. I think I’ll take your word for it.',
          };
          a.say([['Kite', reply[id]]], invitation);
        },
      ),
  );
}
function far(a, start) {
  const { s } = a;
  const close = () => farEnd(a),
    outer = () => lane(a);
  if (s.dip === 2)
    return a.say([
      [
        'Kite',
        'Here’s our time so far. ' + clock(s.half) + ' seconds. We can set off together when you’re ready.',
        close,
      ],
    ]);
  if (s.dip !== 1 || !a.walking('Kite'))
    return a.say([
      [
        'The Half-Way House',
        'A clock with two hands as thin as the bones of a fish. They both point straight up.',
        close,
      ],
    ]);
  const finish = () => {
    s.dip = 2;
    const d = a.level.value;
    s.landing = [u + 0.383, d + 0.103, v + 0.519, Number(a.p.form === 'rat'), 0, PI, 0.16];
    a.save();
  };
  s.half = once(start());
  if (known(s)) {
    finish();
    return a.say([['Kite', clock(s.half) + ' seconds out. How long back, I wonder?', close]]);
  }
  a.say(
    [
      [
        'The Half-Way House',
        'The hand jumps at the touch of a paw. ' + clock(s.half) + ' seconds to the raft.',
        close,
      ],
      ['Kite', 'We can sit and look at the sea as long as we like. They give you that time free.', outer],
      ['You', 'So where did you spend the hour?'],
      [
        'Kite',
        'You see those letters on the time board? I. and K. One hour forecast. One hour elapsed. We were the nearest anybody’s ever been.',
      ],
    ],
    () =>
      a.ask(
        'Kite',
        'How would you do it?',
        [
          ['watch', 'Turn a bit of clockwork into a watch.'],
          ['stop', 'Stop the clock and move the hand.'],
          ['wait', 'Spend most of the hour just short of the finish.'],
        ],
        (id) => {
          s.pause = id;
          finish();
          const line =
            id === 'wait'
              ? 'Exactly. A foot short, to be precise.'
              : id === 'stop'
                ? 'We had the means. I’d made that clock with my own two paws. We couldn’t bear to put it out.'
                : 'No watches. They put that in specially for me.';
          a.say([
            ['Kite', line, outer],
            [
              'Kite',
              'We swam back straight away. There was a minute hand on the roof of the pier and the sea had gone out. So we sat on a step, just in front of the line.',
            ],
            ['You', 'For an hour?'],
            [
              'Kite',
              'Fifty-nine minutes, more or less. You could see across the whole bay. We ate an apricot each, and she told me a story I’d never heard.',
            ],
            [
              'Kite',
              'All summer I’d been working two feet away from her. It was the first time I’d heard her finish one.',
              outer,
            ],
            ['You', 'Did they give you the cup?'],
            ['Kite', 'They took the clock off the roof. We’ll have to guess today.'],
          ]);
        },
        outer,
      ),
  );
}
function welcome(a, seconds) {
  const { s } = a;
  s.dip = 3;
  s.lap = once(seconds);
  const diff = s.lap - 10 * s.foretime;
  const first = !known(s);
  const won = abs(diff) <= 20;
  if (won) s.medal = true;
  a.mark('Kite');
  const reply = won
    ? 'Within two seconds. That’s us in the cup. You can have the big handle.'
    : diff > 0
      ? 'A little late. If I’d known that I’d have asked for more time. That used to work with Iris.'
      : 'Too early. A man of my experience ought to have thought of waiting.';
  const out = clock(s.half),
    back = clock(s.lap - s.half);
  const longer = s.half * 2 < s.lap;
  const tell = longer
    ? 'We were a good deal longer coming back. All that way arguing with the current.'
    : 'You came back a quicker way, I think. I shall make a note of it.';
  a.say([
    [
      'The Minute Cup',
      out + ' seconds out, ' + back + ' coming back. The hand has stopped at ' + clock(s.lap) + '.',
      boardView,
    ],
    ['Kite', reply, won ? trophyView : boardView],
    ...(first
      ? [
          ['Kite', tell],
          [
            'Kite',
            s.stroke === 'long'
              ? 'You were quite right about the tide in a straight swim.'
              : 'About that arithmetic. Suppose you swam exactly as fast as the tide.',
          ],
          ['Kite', 'Double speed on the way out. You spend the rest of eternity swimming in the other direction.'],
          ['You', 'I think I’d like to sit on that step.'],
          ['Kite', 'I was rather hoping you’d say so.', () => cross(a)],
        ]
      : []),
  ]);
}
// The clock is a thing out in the world. It starts at the painted line,
// runs during play, stops at the brass stud and on the step coming home.
// A restored game may be continued from either bank without starting over.
export function teacher(a) {
  tidalLane(a);
  let lap = 0,
    started = false,
    turn = 0;
  const clear = () => {
    lap = 0;
    started = false;
    turn = 0;
  };
  a.elapsed = () => (a.s.dip === 3 ? a.s.lap * 0.1 : a.s.half * 0.1 + lap);
  const apart = () => !a.walking('Kite');
  const company = companySwim(a);
  a.walks.Kite = {
    invite(done, old) {
      if (done) return 'One more length? I should like another go at that cup.';
      if (old) return 'Ready for that swim?';
      return 'How are you in the water? I should like to come last in something.';
    },
    reply(done, old) {
      return done ? 'I think I can manage another.' : old ? 'Come along.' : 'Last in what?';
    },
    begin(done, old) {
      if (!old) return beginning(a);
      a.say([['Kite', 'We’ll meet at the Baths. The little white pier beside the Daymark.']]);
    },
    now() {
      if (a.s.dip === 2) return 'It’s an excellent perch. I approve of your choice of sea.';
      if (known(a.s))
        return 'I think I’ve taken enough exercise for one year. On the other hand, I rather like it.';
      return 'I’ve a notion the water’s a little warmer further out. Shall we give it a try?';
    },
    question() {
      return known(a.s) ? 'What was the story she told you?' : 'What have you got in mind?';
    },
    talk() {
      if (known(a.s))
        return a.say([
          ['Kite', 'About a little girl who vanished into a very large book. Whole family inside it.'],
          ['You', 'Oh. What happened?'],
          [
            'Kite',
            'Somebody came after them. It was difficult because it was a very large book. He had to start at the beginning and read every word.',
          ],
          ['Kite', 'A determined fellow. You put me in mind of him.'],
        ]);
      a.say([
        [
          'Kite',
          'On the sand between the Daymark and the rock pools. A little covered pier with the time board in the middle.',
        ],
        ['Kite', 'They know me there. They let me in free to sweep up.'],
      ]);
    },
    place: company,
  };
  a.reset(clear);
  a.onExit(clear);
  a.action(
    x - 1.082,
    h + 0.841,
    z - 1.644,
    () =>
      apart()
        ? 'Read the board'
        : a.s.dip === 1
          ? 'Check your forecast'
          : a.s.dip === 2
            ? 'Finish the swim'
            : 'Enter your names',
    () => {
      const { s } = a;
      if (apart())
        return a.say([
          ['Daymark Baths', '“Forecast your time to the raft and back. Two swimmers to a team.”', boardView],
          ['The Minute Cup', 'Two handles. The names on the back are too small to read.', trophyView],
        ]);
      if (s.dip === 2) {
        welcome(a, lap + s.half / 10);
        return;
      }
      if (s.dip === 1) {
        a.ask(
          'Kite',
          s.foretime + ' seconds from the white line to the raft and back. An excellent number.',
          [
            ['keep', 'Leave it as it stands.'],
            ['change', 'Rub out our entry.'],
          ],
          (id) => {
            if (id === 'change') {
              s.dip = s.foretime = s.half = 0;
              clear();
              a.save();
            }
          },
          boardView,
        );
        return;
      }
      rules(a, clear);
    },
    { free: true, radius: 1.288, quiet: true, below: 1.062 },
  );
  a.action(
    x + 1.088,
    h + 0.687,
    z - 1.849,
    'Look at the cup',
    () => {
      const note = a.s.medal
        ? 'A blue ribbon. Somebody has written “Kite & guest” on the back.'
        : 'A small, rather dusty cup. Nobody’s taken it out for quite a while.';
      a.say([
        ['The Minute Cup', note, trophyView],
        [
          'The Minute Cup',
          'The names run right round the inside of the bowl. The last two are engraved in a most elegant hand. “Iris and Kite”.',
          trophyView,
        ],
      ]);
    },
    { free: true, quiet: true, radius: 0.889 },
  );
  const charm = a.action(
    u,
    0.926,
    v + 1.277,
    () => (a.walking('Kite') && a.s.dip === 1 ? 'Touch the brass stud' : 'Check the clock'),
    () => {
      if (a.walking('Kite') && a.s.dip === 1 && !started)
        return a.say([
          ['Kite', 'The hand hasn’t started. I think we’re supposed to start at the white line.', () => farEnd(a)],
        ]);
      far(a, () => {
        const seconds = lap;
        clear();
        turn = 0.607;
        return seconds;
      });
    },
    { radius: 1.266, free: true, swim: true, quiet: true },
  );
  a.on((dt, t, reset) => {
    const { s, p } = a;
    charm.y = a.level.value + 0.142;
    if (apart()) {
      if (started) clear();
      return;
    }
    if (!s.dip || s.dip > 2 || a.talking()) return;
    if (s.dip === 1 && a.z < z - 3.064 && a.z > z - 4.883 && abs(a.x - x) < 1.857 && !started) {
      started = true;
      lap = 0;
    }
    if (s.dip === 2 && p.swimming && a.z > v + 1.685 && !started && (turn -= dt) <= 0) {
      started = true;
      lap = 0;
    }
    if (started) lap = min(3599, lap + dt);
    if (
      s.dip === 2 &&
      started &&
      p.onGround &&
      a.z > z - 3.08 &&
      a.z < z + 0.442 &&
      abs(a.x - x) < 1.582 &&
      a.y >= h - 0.071
    ) {
      const seconds = lap + s.half / 10;
      clear();
      welcome(a, seconds);
    }
  });
}

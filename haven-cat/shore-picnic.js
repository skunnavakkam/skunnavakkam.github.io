// Friends come to the table when they're ready. With one still busy, the
// conversation and the evidence on the cloth depend on who got here first.
import { at, box, mat, flat, brass, cyl, egg, laid, join } from './shore-art.js';
import { DECK as H } from './shore-coast.js';
import { stage } from './shore-state.js';
import { firstPrint } from './shore-print.js';
import { view } from './shore-company.js';

export const garden = () => view([88.429, 3.757, 32.927], [90.111, 2.735, 31.056], 46);
const picnic = () => view([89.488, 4.678, 32.533], [90.334, 2.71, 31.262], 49);
const paper = () => view([89.643, 3.259, 31.433], [89.626, H + 0.031, 31.062], 34, true);
const island = () => view([14.056, 3.414, 18.464], [9, 5.447, 10], 59);
const quick = {
  Tuck: [
    ['Tuck', 'Watch the whale carefully and I’ll tell you when she’s going to sneeze.'],
    ['You', 'How can you tell?'],
    ['Tuck', 'My tail’s wet.'],
  ],
  Gilly: [
    ['Gilly', 'I’ve decided to come back and measure the hermits every Saturday.'],
    ['You', 'Has anyone been told?'],
    ['Gilly', 'Yes. Both hermits.'],
  ],
  Minnow: [
    ['Minnow', 'You can have this piece if you don’t mind the corners off.'],
    ['You', 'I can’t see any corners.'],
    ['Minnow', 'That’s because I took them off.'],
  ],
};
function picnicThings(a) {
  const g = at(89.624, H + 0.028, 31.067, -0.126, a.live);
  const paper = flat(0xe6d6b3);
  box(g, 0.416, 0.005, 0.173, paper, 0, 0, 0);
  laid(g, 0, 0.008, 0, 0.398, 0.142, firstPrint());
  const cheese = at(0.341, 0.005, 0.315, 0.312, g);
  const wheat = mat('stucco', 0xdaa769),
    cut = mat('stucco', 0xf1ce89);
  for (let i = 0; i < 2; i++) {
    box(cheese, 0.167, 0.022, 0.122, wheat, 0, i * 0.039, 0);
    box(cheese, 0.149, 0.021, 0.103, cut, 0, 0.002 + i * 0.039, 0);
  }
  box(cheese, 0.182, 0.026, 0.129, flat(0xd89035), -0.003, 0.019, 0.004);
  egg(cheese, -0.001, 0.093, 0, 0.062, 0.033, 0.047, flat(0xcc742d));
  cyl(cheese, 0.003, 0.006, 0.142, brass(), 0.014, 0.001, 0, 8);
  join(g);
  a.on(() => {
    g.visible = a.s.lunch && a.s.tide < 4;
  });
}
function missing(a) {
  const { s } = a;
  if (s.tuck < 4)
    return [
      ['Gilly', 'Tuck was over on the west beach. We’ve put a saucer over his lunch.'],
      ['Minnow', 'Do you suppose a gull could get the saucer off?'],
      ['Kite', 'It’s my saucer. I’m prepared to defend it.'],
    ];
  if (s.gilly < 4)
    return [
      [
        'Tuck',
        'Gilly was still at the pools. I told her it was lunch time and she said something about the rent.',
      ],
      ['Minnow', 'I’m going to let her finish. She’s missed a lot.'],
    ];
  return [
    ['Tuck', 'Has Minnow eaten anything?'],
    ['Gilly', 'Yes. I can see the marks.'],
    ['Kite', 'She’s still at the Sun Rooms on the wharf. I’ll keep her tea warm.'],
  ];
}
function crumbs(a) {
  const { s } = a;
  const left = [s.tuck, s.gilly, s.minnow].findIndex((n) => n < 4);
  const parts = [
    [
      ['Gilly', 'The ears match. In each case someone has taken a bite out of the left one.', paper],
      [
        'Minnow',
        'She could be using an old picture of herself and making a new one every so often. People do that when they want to fill in the dark bits.',
      ],
      ['Gilly', 'You mean one of them might be her grandmother?'],
    ],
    [
      [
        'Minnow',
        'A strip of light catches you at the beginning. If you’re very quick you can get to the end before it does.',
        paper,
      ],
      ['Tuck', 'Only if it takes a while.'],
      ['Minnow', 'The wake on that ferry would be three times as long too. Look.'],
    ],
    [
      ['Tuck', 'I can make that sun fit in a gull’s beak.', paper],
      ['Gilly', 'Fair enough, but can you make one scarf fit round three rats?'],
      ['Tuck', 'Can they have their backs to each other?'],
    ],
  ];
  s.lunch = true;
  s.tide = 2;
  a.save();
  a.say(
    [
      [
        'The Tea Garden',
        'Gulls come to the rail in ones and twos. There’s a square on the cloth where a lunch should be.',
        garden,
      ],
      ...parts[left],
      ...missing(a),
    ],
    null,
    garden,
  );
}
function dispute(a) {
  const { s } = a;
  const start = s.lunch
    ? [
        [
          'Kite',
          'Pass the last one along. Thank you. Has anybody noticed that we’re short half a cheese sandwich?',
          garden,
        ],
      ]
    : [
        ['The Tea Garden', 'Three pairs of paws hold down the cloth. A fourth whisks away the cheese.', garden],
        ['Kite', 'Anybody want to tell me why there’s only half a sandwich in this envelope?'],
      ];
  s.lunch = true;
  s.tide = 2;
  a.save();
  const bet = {
    kin: 'I thought they might be sisters.',
    glass: 'I was putting my money on a mirror.',
    copies: 'I said someone had been very good with scissors.',
    run: 'I said she ran. I still think so.',
  }[s.bet];
  const ideas = {
    kin: [
      'Tuck',
      'If they were sisters they could have taken turns having chunks bitten out of their ears. It’s only fair.',
    ],
    glass: [
      'Gilly',
      'Her cup would be the wrong way round in a mirror. And she’d be eating an apricot backwards.',
    ],
    copies: ['Tuck', 'If she’s any good with scissors she could cut a little bite out of all their ears.'],
    run: ['Minnow', 'I think she’d have time. But the photographer would have had to keep turning the camera.'],
  }[s.bet];
  a.say(
    [
      ...start,
      ['Minnow', 'If all we can agree on is half an answer I should say we’ve got it about right.'],
      ['You', bet, paper],
      [
        'Gilly',
        s.talks & 4
          ? 'We looked for the same individual in different places. The ears match.'
          : 'Have a look at the little bite out of the ear on all three.',
      ],
      ['Tuck', 'And we know she can make two things look like one.'],
      ideas,
      [
        'Minnow',
        'The camera at the studio takes the picture a little bit at a time. Left to right, or right to left.',
      ],
      ['Kite', 'I’ve been feeling very wise for the last ten minutes. I thought I’d ask you who took it.'],
      ['Gilly', 'If she’s in it, she wasn’t alone.'],
      ['Tuck', 'Kite. Will you stop being pleased with yourself for a moment?'],
    ],
    () =>
      a.ask(
        'Tuck',
        'Who gets the cheese?',
        [
          ['Tuck', 'You. I want to see what you do with it.'],
          ['Minnow', 'Minnow. That way she can finish it.'],
          ['Gilly', 'Gilly. I think the ear is a good bet.'],
          ['Kite', 'Kite. He’s been guarding it from the gulls.'],
        ],
        (name) => settle(a, name),
        picnic,
      ),
    garden,
  );
}
function settle(a, name) {
  const { s } = a;
  const share = {
    Tuck: [
      'Tuck',
      'Good. That’s one corner each, a bit out of the middle for me and two enormous crumbs for the gulls.',
    ],
    Gilly: [
      'Gilly',
      'Can we take this bit home? The girl at school will have a brother to feed at the other end.',
    ],
    Minnow: [
      'Minnow',
      'I’ll put it together with the half I’ve got in my pocket. That’s the most frightening piece of arithmetic I’ve ever had to do.',
    ],
    Kite: ['Kite', 'Splendid. I shall use it to lure them away from whatever it is Minnow has in her pocket.'],
  }[name];
  const response =
    {
      8: [
        ['Minnow', 'Can I take your picture, Tuck?'],
        ['Tuck', 'Will you get my left foot in it? This one’s got more toes.'],
      ],
      16: [
        ['Minnow', 'There. That’s the face I wanted.'],
        ['Tuck', 'What face?'],
        ['Minnow', 'You laughed into the tea and it came out both sides.'],
      ],
      24: [
        ['Minnow', 'I want a picture with us all in it. Especially you, Tuck.'],
        ['Tuck', 'My clean face or this one?'],
      ],
    }[s.talks & 24] ?? [];
  s.sandwich = name;
  a.save();
  a.say(
    [
      share,
      ...response,
      ['Gilly', 'Oh. What about an inch of sea with all of us on the front? We could ask Iris.'],
      [
        'Kite',
        'Red scarf? There was a red scarf pegging out the washing on the top of the Daymark just now. The stripy light at the end of the beach.',
        island,
      ],
      ['Tuck', 'If it’s her day off, I’ll run the camera. I know how.'],
      ['Minnow', 'Then you won’t be in it.'],
      ['Tuck', 'You’ll know I was there. You can look at it and think, Tuck took that.'],
      [
        'The Tea Garden',
        'For a little while the only noise is the very small sound of the rest of the sandwich being put back in its envelope.',
        garden,
      ],
    ],
    () => finish(a),
    garden,
  );
}
function finish(a) {
  const { s } = a;
  if (s.tide >= 3) return;
  s.tide = 3;
  a.ctx.earn(5);
}
function offer(a) {
  const { s } = a;
  if (s.tide >= 3) return a.later?.('Kite');
  if (!s.bet)
    return a.say([
      ['Kite', 'I like to sit here for a bit before the children get back.'],
      ['You', 'The view?'],
      ['Kite', 'The sandwiches.'],
    ]);
  const n = stage(s);
  if (n < 2)
    return a.say([
      [
        'Kite',
        n
          ? 'We’ve got one back already. I believe we’ll have a little something when we get one more.'
          : 'If they’re not back in time for lunch we’ll have it a little later.',
      ],
      [
        'Kite',
        s.minnow < 4
          ? 'If you want my opinion, that girl was born to take photographs.'
          : 'The more sensible members of the party are still wearing their hats.',
      ],
    ]);
  if (s.sandwich) return finish(a);
  if (n === 2 && s.lunch) return a.say(missing(a), null, garden);
  a.ask(
    'Kite',
    n === 3
      ? 'All here. Have we got time for lunch?'
      : 'Shall we make a start on lunch? I’ve saved a little for the late arrival.',
    [
      ['tea', n === 3 ? 'Find a corner of the blanket' : 'Pour the tea'],
      ['later', 'I’ll be back'],
    ],
    (id) => {
      if (id === 'tea') (n < 3 ? crumbs : dispute)(a);
    },
    garden,
  );
}
export function midday(a) {
  picnicThings(a);
  a.picnic = () => offer(a);
  a.reunion = (name) => {
    const { s } = a;
    if (s.tide >= 3) return !!a.later?.(name);
    if (a.friends[name].key !== 'lunch') return false;
    if (stage(s) === 3 || (stage(s) === 2 && !s.lunch)) offer(a);
    else a.say(quick[name]);
    return true;
  };
  a.action(
    90.226,
    H + 0.178,
    31.057,
    () => (a.s.tide < 3 && stage(a.s) >= 2 ? 'Join the picnic' : ''),
    () => offer(a),
    { quiet: true, radius: 1.184, priority: -0.219 },
  );
}

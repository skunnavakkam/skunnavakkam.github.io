// The judges are competing too. They would each sincerely prefer to
// share the work, provided someone else has already won.
import { bits } from './supper-rinds.js';

export const family = ['Pip', 'Dot', 'Quorum'];
export const entries = ['the press', 'the pull', 'the sharp'];
const withCup = [...family, 'all three cooks'];
const thePlate = ['picnicL', 'picnicM', 'picnicR'];
const theSeat = ['eastL', 'eastM', 'eastR'];
const leanings = [
  'Obviously my own. Then Dot’s stringy thing. That old rind gets stuck in the gaps in a book.',
  'The pull first. I could go for the sharp. I’ve had entirely enough of Pip’s mint.',
  'I’d take a whole wheel of sharp. Then Pip’s toast. Your whiskers get tangled in Dot’s supper.',
];
const ranks = [
  'Pip favours her press, then the pull, then the sharp.',
  'Dot favours her pull, then the sharp, then the press.',
  'Quorum favours his sharp, then the press, then the pull.',
];
export const fight = (a, b) => ((a + 1) % 3 === b ? a : b);
function cup(k) {
  const { p } = k;
  const n = bits(p.beat).length,
    holder = p.first - 1;
  if (!p.bet) k.task('pledge', 'Who gets the big spoon?', 'picnic');
  else if (n < 2) k.task('judges', 'Lift the silver covers', 'picnic');
  else k.task('cup', 'Who gets the kitchen?', 'picnic');
  k.note(
    'The Cheese Cup decides who cooks for the school. Three cooks, three judges. Unfortunately the same three.',
    'Lift two covers for a vote. The better dish faces the last. The third cook always gets a bye.',
    ...ranks.map((s, i) => p.heard & (1 << i) && s),
    p.bet && 'I promised to scrub pots if ' + family[p.bet - 1] + ' loses.',
    p.offer && family[p.offer - 1] + ' asked me to fix the draw.',
    n === 0 && p.first && 'First up is ' + entries[holder] + '.',
    ...bits(p.beat).map((i) => 'In a vote, ' + entries[i] + ' beat ' + entries[(i + 1) % 3] + '.'),
    n === 2 && family[holder] + ' is about to win the Cup.',
  );
  family.forEach((name, i) => {
    k.add('seat' + i, theSeat[i], name, 'Whisper to ' + name, () => {
      if (n > 1)
        return k.tell([
          [
            name,
            n === 3
              ? 'Remind me to bring a fourth judge.'
              : holder === i
                ? 'I did that entirely on merit.'
                : 'I do wish you’d let me taste the last one again.',
          ],
        ]);
      if (!(p.heard & (1 << i))) {
        p.heard |= 1 << i;
        return k.say([[name, leanings[i]]]);
      }
      const offer = [
        'I know what Dot will vote for. Give me the last plate. I’ll find you a seat right by the press.',
        'I worked it out under the bed. Let me sit out the first vote. I’ll let you have the good half of the orange.',
        'I’d like a bye. Indulge an old rat and I’ll do the washing up no matter who wins.',
      ];
      k.ask(
        name,
        offer[i],
        [
          ['deal', 'Promise the last plate'],
          ['pass', '“I’ll keep my paws clean.”'],
        ],
        (id) => {
          if (id === 'pass') return k.tell([[name, 'As of course will I.']]);
          if (p.offer && p.offer !== i + 1)
            return k.tell([
              [
                name,
                'You’ve already promised it to ' + family[p.offer - 1] + '. They told me in strictest confidence.',
              ],
            ]);
          p.offer = i + 1;
          k.say([[name, 'You have the thanks of a perfectly impartial judge.']]);
        },
      );
    });
    const valid =
      n === 0
        ? !p.first || p.first !== i + 1
        : n === 1
          ? p.first !== i + 1 && p.second !== i + 1
          : n === 2 && fight(i, holder) === i && i !== holder;
    k.add(
      'sample' + i,
      thePlate[i],
      'cloche',
      () => {
        if (!p.bet) return 'Smell ' + entries[i];
        if (n === 2 && valid) return 'Offer the first loser a taste';
        if (n === 0 && p.first === i + 1) return 'Lower the cover';
        return valid ? 'Uncover ' + entries[i] : 'Taste ' + entries[i];
      },
      () => {
        if (!p.bet)
          return k.tell([
            [name, 'The Cheese Cup’s on the grass. Bet the washing up before you lift the first cover.'],
          ]);
        if (n === 0 && p.first === i + 1) {
          p.first = 0;
          return k.bump('Under cover', 'All three are waiting.', 'flip');
        }
        if (!valid)
          return k.tell([[name, n >= 2 ? 'The Cup’s there for the taking.' : 'Give the others a turn.']]);
        if (!p.first) {
          p.first = i + 1;
          return k.bump('First plate', family[i] + ' is showing ' + entries[i] + '.', 'flip');
        }
        const winner = fight(holder, i),
          loser = i === winner ? holder : i;
        const third = 3 - winner - loser;
        p.first = winner + 1;
        p.second = loser + 1;
        p.beat |= 1 << winner;
        k.say(
          [
            [
              family[third],
              entries[winner].replace('the ', 'The ') + '. I’m giving my vote to ' + family[winner] + '.',
            ],
            n === 2
              ? ['Pip', 'We’ve all won once. And lost once. Oh, that’s sneaky.']
              : n === 1
                ? [
                    'Dot',
                    family[winner] +
                      ' wins! The Cup’s on the grass. Who’s shaking a paw at me from the other end of the table?',
                  ]
                : ['Quorum', 'Two to one. The winner faces the last dish.'],
          ],
          'flip',
        );
      },
      { food: i, open: !!(n > 1 || p.first === i + 1 || p.second === i + 1) },
    );
  });
  k.add(
    'cup',
    'lawn',
    'cup',
    !p.bet ? 'Take the washing-up bet' : n < 2 ? 'Weigh the silver cup' : 'Give out the Cup',
    () => {
      if (!p.bet) {
        return k.ask(
          'Quorum',
          'Name a winner before you lift the covers. If you’re wrong, you’re on pots. The judges have no secrets worth keeping.',
          family.map((name, i) => ['cook' + i, name]),
          (id) => {
            p.bet = 1 + Number(id.at(-1));
            k.say([
              [
                'Pip',
                family[p.bet - 1] +
                  '. All right. You can put any two dishes up against each other. The winner goes against the last.',
              ],
            ]);
          },
        );
      }
      if (n < 2)
        return k.tell([
          [
            'Quorum',
            'You said ' +
              family[p.bet - 1] +
              '. Let’s see it. One vote between the first two, then the winner faces the last cook.',
          ],
        ]);
      const winner = n === 3 ? 3 : Math.max(0, holder);
      const promised = p.offer && p.offer === winner + 1;
      const pots = p.bet !== winner + 1 && !((p.offer === 3 && promised) || winner === 3);
      return k.ask(
        'Quorum',
        n === 3
          ? 'Three winners, three losers, three good reasons never to let a cat pick the order again.'
          : 'Two votes down. Do we give the Cup to ' + family[winner] + '?',
        [['sign', n === 3 ? 'Split the handles three ways' : 'Offer it to ' + family[winner]]],
        () => {
          k.serve(
            winner,
            winner === 3 ? 3 : pots ? 1 : 2,
            [
              [
                'Quorum',
                winner === 3
                  ? 'My mother made a prize with three handles. I thought it was simply very heavy.'
                  : family[winner] + ' holds the Cup. There’s a small matter of the pans.',
              ],
              p.offer && !promised
                ? [family[p.offer - 1], 'So much for our private little deal.']
                : [
                    'Pip',
                    pots
                      ? 'You, on pots. I shall supervise from very far away.'
                      : 'We’ll handle the pots. One each.',
                  ],
              [
                'Dot',
                'Hold on. The apple in that last spoonful tasted like a penny. Who put a penny in my dinner?',
              ],
              [
                'Quorum',
                'Nobody leaves the picnic table with that hanging over their head. I’m getting the pans.',
              ],
            ],
            p.bet + 4 * p.offer + 16 * Number(pots),
          );
        },
        'Leave it on the grass',
      );
    },
    { wins: p.beat },
  );
}

export function bitterPair(winner) {
  return [6, 5, 3, 5][winner] ?? 3;
}
export function bitter(set, pair) {
  return (set & pair) === pair;
}
const hardware = [
  ['wood', 'silver'],
  ['blue pot', 'copper pot'],
  ['cold', 'warm'],
];
const description = (set) => hardware.map(([a, b], i) => (set & (1 << i) ? b : a)).join(' · ');
export function tasteLog(tests, pair) {
  return bits(tests).map(
    (set) => description(set) + (bitter(set, pair) ? ' tasted of a penny.' : ' tasted sweet.'),
  );
}
export function evidence(tries, set, pair) {
  // Serve a safe spoonful with a single matched contrast. For a full
  // acquittal, demonstrate why changing either partner removes the taste.
  const seen = (a) => !!(tries & (1 << a));
  const safe = seen(set) && !bitter(set, pair);
  const contrast = safe && [1, 2, 4].some((i) => seen(set ^ i) && bitter(set ^ i, pair));
  const certain = contrast && [3, 5, 6, 7].every(seen);
  return { safe, contrast, certain };
}
function spoonTrial(k) {
  const { p } = k;
  const pair = bitterPair(k.past(4).style);
  const { contrast, certain } = evidence(p.tests, p.set, pair);
  const penny = bitter(p.set, pair);
  const tried = Boolean(p.tests & (1 << p.set));
  k.task('apple', 'Find a sweet spoon with a witness', 'picnic');
  k.note(
    'Something in the warm apple served from a copper pot on silver made Dot taste a penny.',
    'A sweet spoonful will clear the cook if Dot tastes a bitter one made exactly the same way except for one change.',
    p.seen & 1 &&
      'Quorum suspects a quarrel between two things that would each be fine alone. He wants to keep as much of the old recipe as possible.',
    ...tasteLog(p.tests, pair),
  );
  const names = ['Swap spoons', 'Change the pot', 'Move the apples'];
  ['spoonRack', 'pan', 'apple'].forEach((kind, i) => {
    const current = (p.set >> i) & 1;
    k.add(
      kind,
      thePlate[i],
      kind,
      names[i] + ' · ' + hardware[i][1 - current],
      () => {
        p.set ^= 1 << i;
        k.bump(names[i], description(p.set), i === 2 ? 'steam' : 'flip');
      },
      { which: current, warm: i === 2 && current },
    );
  });
  k.add('quorum', 'lawnR', 'Quorum', 'Ask what went in the pot', () => {
    p.seen |= 1;
    k.say([
      [
        'Quorum',
        'We used the same apples last year. My mother used to say that two perfectly nice ingredients can make a very nasty couple.',
      ],
      [
        'Quorum',
        'Can you prove neither one spoils a good apple on its own? I’d hate to throw the whole kitchen out.',
      ],
    ]);
  });
  k.add(
    'glaze',
    'lawn',
    'glaze',
    'Taste the glaze',
    () => {
      p.tests |= 1 << p.set;
      p.pour = Math.min(p.pour + 1, 255);
      k.bump(penny ? 'A copper penny on the tongue' : 'A bright, sweet apple', description(p.set), 'ladle');
    },
    { which: tried ? 1 + Number(penny) : 0 },
  );
  k.add('dot', 'lawnL', 'Dot', 'Give Dot a clean spoon', () => {
    if (!contrast)
      return k.tell([
        [
          'Dot',
          !tried
            ? 'You taste this one before I do.'
            : penny
              ? 'Still a penny. Did you even taste it?'
              : 'I believe it’s sweet. Can you make the bad taste come back by changing just one thing? I want a fair test.',
        ],
      ]);
    k.ask(
      'Dot',
      certain
        ? 'You’ve got them! I can see two things that get along with everything but each other.'
        : 'One simple change. That’ll get us through supper. Is that enough?',
      [['share', 'Serve it this way']],
      () => {
        const culprit =
          pair === 6
            ? 'warm apples sitting in copper'
            : pair === 5
              ? 'warm apples on that silver spoon'
              : 'that silver spoon in a copper pot';
        k.serve(
          p.set,
          certain ? 3 : 2,
          [
            [
              'Dot',
              certain
                ? 'It’s ' + culprit + '! I owe the winning cook an apology. Possibly myself.'
                : 'I’ll take this sweet one. I’m still keeping an eye on the cutlery.',
            ],
            ['Pip', 'We can have orange with the cheese now. The one in the sunroom’s mine. I won the drawing.'],
            ['Dot', 'I won the drawing.'],
            ['Pip', 'Oh, did we both put our own names in?'],
          ],
          p.tests,
        );
      },
      'Try another spoon',
    );
  });
}

const rindText = (p) =>
  p.wide +
  ' long curls · ' +
  p.peel +
  ' strips · ' +
  (p.pressed ? p.juice : 8 - p.hurt) +
  ' drops' +
  (p.pressed ? ' in the jar' : ' still inside');
export function turnOrange(p, rat) {
  const heat = Math.min(4, p.roll + (rat ? 1 : 2));
  if (heat === 4 && p.roll < 4) p.hurt = Math.min(8, p.hurt + 2);
  p.roll = heat;
}
export function zest(p, rat) {
  const len = Math.min(8 - p.peel, rat ? 2 : 4);
  const loose = Math.max(0, Math.min(6, p.roll * 2) - p.peel);
  p.hurt = Math.min(8, p.hurt + Math.max(0, len - loose));
  p.peel += len;
  if (len === 4) p.wide = Math.min(2, p.wide + 1);
}
export const pressOrange = (p) => Math.max(0, 8 - p.hurt - (8 - p.peel));
function orange(k) {
  const { p } = k;
  const deal = k.past(4).salt;
  const owes = (deal >> 2) % 4 === 2 && k.past(4).style === 1;
  const needs = owes ? 4 : 6;
  const enough = p.juice >= needs && p.wide === 2;
  const peelOn = p.peel < 8;
  k.task('orange', p.pressed ? 'Who keeps the jar?' : 'Can they both have the whole orange?', 'sun');
  k.note(
    'Two private drawings for the same orange. Two winners.',
    p.heard & 1 && 'Pip only wants the juice. ' + needs + ' good drops will cover her entire pie.',
    p.heard & 2 &&
      'Dot wants two long curls of peel. The big paw takes four strips in one curl. A small paw takes two.',
    p.heard & 4 &&
      'Each roll loosens two of the eight strips, up to six. A fourth roll spills two drops. Pull a tight strip and it takes one drop with it.',
    p.heard & 4 && 'Juice under unpeeled skin stays in the press.',
    rindText(p) + '.',
  );
  k.add('pip', 'sunL', 'Pip', 'Ask Pip for the orange', () => {
    if (!(p.heard & 1)) {
      p.heard |= 1;
      return k.say([
        ['Pip', 'The juice is mine. All eight drops. Except two, I suppose. Six would cover my whole pie.'],
        owes
          ? ['Pip', 'Dot promised you some, didn’t she? Four will do.']
          : ['Pip', 'I can’t imagine why Dot would need any. Have you seen the way she eats an orange?'],
      ]);
    }
    k.tell([
      ['Pip', 'I’ll take the juice. ' + needs + ' drops. Dot can have the pips. I know. I’ve heard the joke.'],
    ]);
  });
  k.add('dot', 'sunR', 'Dot', 'Ask Dot for the orange', () => {
    p.heard |= 2;
    k.say([
      [
        'Dot',
        'I need two long curls of peel for handles. A cat can take four strips off in a curl. I can take two.',
      ],
      ['Dot', 'The fruit in the middle? Pip can take it away. Saves me cleaning up.'],
    ]);
  });
  k.add(
    'roll',
    'sunN',
    'orange',
    () => (p.pressed ? 'Open the press' : 'Roll the orange · ' + (k.rat ? 'one turn' : 'two turns')),
    () => {
      if (p.pressed) return k.tell([['Dot', 'I’m waiting to see who gets the jar.']]);
      if (!(p.heard & 4)) {
        p.heard |= 4;
        return k.say([
          [
            'Dot',
            'Each roll loosens the skin by two strips, up to six. At four rolls the orange leaks two drops. Yank off a tight strip and there goes another.',
          ],
          ['Pip', 'It’s all right. We can practise on the soft ones in the basket.'],
        ]);
      }
      if (p.roll === 4) return k.tellToast('A very soft orange', 'No firmer than the marmalade.');
      turnOrange(p, k.rat);
      k.bump(
        p.roll === 4 ? 'It leaks!' : p.roll + ' turns · ' + Math.min(6, p.roll * 2) + ' strips loosened',
        rindText(p),
        'spin',
      );
    },
    { roll: p.roll, peel: p.peel, pressed: p.pressed },
  );
  k.add(
    'zest',
    'sun',
    'zest',
    () =>
      !peelOn || p.pressed
        ? 'Smell the peel'
        : 'Peel ' + Math.min(8 - p.peel, k.rat ? 2 : 4) + ' strips in one curl',
    () => {
      if (!peelOn || p.pressed) return k.tellToast('Sweet and bright', rindText(p));
      const old = p.hurt;
      zest(p, k.rat);
      k.bump(old === p.hurt ? 'A dry curl' : 'The skin comes away wet', rindText(p), 'slice');
    },
    { peel: p.peel, long: p.wide },
  );
  k.add(
    'jar',
    'sunS',
    'jamJar',
    p.pressed ? 'Settle the drawing' : 'Squeeze over the jar',
    () => {
      if (!p.pressed) {
        return k.ask(
          'Pip',
          'Any juice under the skin stays in the press. ' + rindText(p) + '.',
          [
            ['squeeze', 'Squeeze this one'],
            ['more', 'Practise on another orange'],
          ],
          (id) => {
            if (id === 'more') return fresh();
            p.juice = pressOrange(p);
            p.pressed = 1;
            k.bump('The press closes', rindText(p), 'ladle');
          },
        );
      }
      if (!enough && p.wide < 2 && p.juice < needs) {
        return k.ask(
          'Dot',
          'Not quite enough for either of us. Which one of us gets the bruised bits?',
          [['more', 'Share them and try another orange']],
          fresh,
        );
      }
      k.ask(
        'Pip',
        rindText(p) + '. Have we got enough?',
        [
          [
            'serve',
            enough
              ? 'Give them both what they want'
              : p.wide === 2
                ? 'Make the handles and thin the juice'
                : 'Make the glaze and patch the handles',
          ],
          ...(!enough ? [['more', 'Practise on another orange']] : []),
        ],
        (id) => {
          if (id === 'more') return fresh();
          k.serve(
            enough ? 0 : p.wide === 2 ? 1 : 2,
            enough ? 3 : 1,
            [
              [
                'Pip',
                enough
                  ? 'I got the whole orange. She got the whole orange. I’m beginning to see how Gran did it.'
                  : p.wide === 2
                    ? 'A little thin. I’ll brush it all the way to the edges.'
                    : 'I wouldn’t try to pick it up by those curly bits.',
              ],
              [
                'Dot',
                'Look at the lid of the Cup. Eight hollows. They fit the little cakes Gran used to set all round the rim.',
              ],
              [
                'Pip',
                'I’ll spread the cloth by the Bayes dining table. Meet me on the floor. Don’t tread on the cherries.',
              ],
            ],
            p.juice,
          );
        },
      );
    },
    { amount: p.juice },
  );
  function fresh() {
    k.sour();
    Object.assign(p, { roll: 0, peel: 0, wide: 0, hurt: 0, pressed: 0, juice: 0 });
    k.bump('A fresh orange', 'Eight strips, eight drops.', 'spin');
  }
}

export function crownRules(mask, start = 0) {
  const red = bits(mask);
  const on = (n) => !!(mask & (1 << (n % 8)));
  return {
    four: red.length === 4,
    one: red.filter((i) => on(i + 1)).length === 1,
    across: !red.some((i) => on(i + 4)),
    old: on(start) && on(start + 2),
  };
}
function crown(k) {
  const { p } = k;
  const start = [1, 6, 4, 0][k.past(4).style] ?? 0;
  const a = start + 1,
    b = ((start + 2) % 8) + 1;
  const side = () => k.side('cloth', 8);
  const mark = () => p.mask & (1 << side());
  const text = () =>
    bits(p.mask)
      .map((i) => i + 1)
      .join(', ') || 'none';
  const r = crownRules(p.mask, start);
  k.task('crown', 'What will fit in the old lid?', 'cloth');
  k.note(
    'Eight cakes on the lid. A dab of red jam marks the ones that should be filled. Touch one from its own side to add or lift the mark.',
    p.heard & 1 &&
      'Pip expects exactly four filled cakes, including the two old jam stains at ' + a + ' and ' + b + '.',
    p.heard & 2 && 'Dot spotted one short red bridge. Just one neighbouring pair of cakes should both have jam.',
    p.heard & 4 && 'Quorum insists nobody ever faced another animal eating jam.',
    'Jam on ' + text() + '.',
  );
  k.add(
    'crown',
    'cloth',
    'wreath',
    () => (mark() ? 'Lift jam from ' : 'Dab jam on ') + 'cake ' + (side() + 1),
    () => {
      const i = side();
      p.mask ^= 1 << i;
      p.strikes = Math.min(255, p.strikes + 1);
      k.bump(p.mask & (1 << i) ? 'Cherry on top' : 'Bare crumb', 'Jam on ' + text() + '.', 'ladle');
    },
    { mask: p.mask, anchor: start, arms: 8 },
  );
  k.add('pip', 'clothW', 'Pip', 'What went in the hollows?', () => {
    p.heard |= 1;
    k.say([
      [
        'Pip',
        'There was jam on exactly four cakes. I can still smell two spots. Cake ' +
          a +
          ' and cake ' +
          b +
          '. Walk round the rim to mark the one at your paws.',
      ],
    ]);
  });
  k.add('dot', 'clothE', 'Dot', 'Why is the rim sticky?', () => {
    p.heard |= 2;
    k.say([
      [
        'Dot',
        'See the red bridge? Two filled cakes touching. There’s just the one bridge all the way round the lid.',
      ],
    ]);
  });
  k.add('quorum', 'clothN', 'Quorum', 'Who sat opposite?', () => {
    p.heard |= 4;
    k.say([
      [
        'Quorum',
        'If I got jam, the rat across from me got cheese. If she got jam, I got cheese. Important, so we could trade.',
      ],
    ]);
  });
  k.add(
    'cup',
    'clothS',
    'cup',
    'Put the lid on the Cup',
    () => {
      if (!Object.values(r).every(Boolean)) {
        k.sour();
        const bad = !r.four
          ? 'I’m counting ' + bits(p.mask).length + ' cherry cakes.'
          : !r.one
            ? 'Look at the seams between the cakes.'
            : !r.across
              ? 'Two red faces looking straight at one another.'
              : 'Some of the old stains are sticking out.';
        return k.say([['Pip', bad + ' That doesn’t look right. Can we try the rim again?']]);
      }
      k.serve(
        p.mask,
        p.strikes <= 6 ? 3 : 2,
        [
          ['Dot', 'It fits! There’s a round mark right underneath, and a short brass foot.'],
          [
            'Quorum',
            'That’s my mother’s turning dish. She took it apart to make the trophy. We used to eat a whole supper out of that thing.',
          ],
          [
            'Pip',
            'And the other half is… oh. You’re looking straight at it from down here. Under the Bayes dining table.',
          ],
        ],
        p.strikes,
      );
    },
    { wins: 7 },
  );
}
export const contests = [cup, spoonTrial, orange, crown];
export const cupNotes = [
  ({ style, salt }) => [
    'The Cheese Cup went to ' +
      (withCup[style] ?? 'the cooks') +
      '. ' +
      (salt & 16 ? 'I owe them a round of washing up.' : 'My paws stayed clean.'),
    'The press beats the pull. The pull beats the sharp. The sharp beats the press.',
  ],
  ({ style, grade }, meals) => [
    'We made a sweet spoon with ' + description(style) + '.',
    grade === 3
      ? 'The bitter pair was ' +
        { 3: 'silver and copper.', 5: 'silver and warm apple.', 6: 'warm apple and copper.' }[
          bitterPair(meals[4].style)
        ]
      : 'We never got to the bottom of that penny taste.',
  ],
  ({ style, salt }) => [
    'Pip needed juice, Dot needed peel. We got ' +
      salt +
      ' drops. ' +
      ['Both got a whole orange.', 'The glaze ran a little thin.', 'We patched up the handles.'][style % 3],
  ],
  ({ style }) => [
    'Jam on cakes ' +
      bits(style)
        .map((i) => i + 1)
        .join(', ') +
      '. The lid was half of a turning dish.',
  ],
];

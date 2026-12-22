import { family } from './supper-cup.js';

// Quorum can see both ends of the loaf. He remembers which moves the
// other player could make, but he cannot see which one they'll choose.
export const loaf = [4, 2, 3, 3, 4, 1, 2, 6, 6, 6];
const memo = new Map();
function least(left, right) {
  if (right <= left) return { difference: 0, end: 0 };
  const key = left * 16 + right;
  if (memo.has(key)) return memo.get(key);
  const a = loaf[left] - least(left + 1, right).difference;
  const b = loaf[right - 1] - least(left, right - 1).difference;
  const result = { difference: Math.min(a, b), end: Number(b < a) };
  memo.set(key, result);
  return result;
}
export function pieces(code, length) {
  let left = 0,
    right = loaf.length,
    me = 0,
    him = 0;
  const moves = [];
  function take(end) {
    return end ? loaf[--right] : loaf[left++];
  }
  for (let i = 0; i < length; i++) {
    const side = (code >> i) & 1;
    const mine = take(side);
    const reply = least(left, right).end;
    const his = take(reply);
    me += mine;
    him += his;
    moves.push({ side, mine, reply, his });
  }
  return { left, right, me, him, moves };
}
const scores = ({ me, him }) => 'My seeds ' + me + ' · Quorum’s ' + him;
const end = (side) => (side ? 'red' : 'blue');
function nobody(k) {
  const { p } = k;
  const board = pieces(p.code, p.length);
  const done = p.length === 5;
  const side = () => k.side('match', 2);
  const here = () => loaf[side() ? board.right - 1 : board.left];
  k.task('stump', done ? 'Which of us gets the hot piece?' : 'Play Quorum for the first hot piece', 'grove');
  k.note(
    'Quorum rehearses a little speech about the last piece beside the stump table just outside Bayes.',
    p.seen & 1 &&
      'Starting with me, we each take an end piece. Highest seed count gets the first hot bite of supper. The loser has to work the handle.',
    p.seen & 2 && 'Pip said her uncle has held the handle twelve suppers running.',
    p.seen & 4 && 'Dot says he can work the whole loaf out in his head.',
    !done && 'From the blue end — ' + loaf.slice(board.left, board.right).join(' · ') + '.',
    ...board.moves.map(
      ({ mine, his, side, reply }) =>
        'My ' + mine + ' from ' + end(side) + ', then his ' + his + ' from ' + end(reply) + '.',
    ),
    scores(board) + '.',
  );
  const rules = () => {
    p.seen |= 1;
    k.say([
      [
        'Quorum',
        'Windfall buns. You take one off either end. I take one off either end. When they’re gone, we count the pumpkin seeds on our pieces.',
      ],
      ['Quorum', 'Biggest pile gets the first hot piece of pie. Other one turns the handle. You go first.'],
      ['Quorum', 'Fair warning. When I play for the first piece, I don’t take prisoners.'],
    ]);
  };
  k.add('uncle', 'parkCook', 'Quorum', done ? 'Count seeds with Quorum' : 'Ask about the stakes', () =>
    done ? count() : rules(),
  );
  k.add('pip', 'parkPip', 'Pip', 'Ask who usually wins', () => {
    p.seen |= 2;
    k.say([['Pip', 'My uncle has held the handle twelve suppers running. I’ve never met anyone worse at buns.']]);
  });
  k.add('dot', 'parkDot', 'Dot', 'Look behind the stump', () => {
    p.seen |= 4;
    k.say([
      [
        'Dot',
        'He’s been playing both sides under that stump since dawn. I saw him take a six, pull a face and start again. He can work out the whole loaf in his head.',
      ],
    ]);
  });
  k.add(
    'buns',
    'match',
    'buns',
    () =>
      !(p.seen & 1)
        ? 'Lift the bread cloth'
        : done
          ? 'Count the seeds'
          : 'Take ' + end(side()) + ' · ' + here() + ' seeds',
    () => {
      if (!(p.seen & 1)) return rules();
      if (done) return count();
      p.code = (p.code & ((1 << p.length) - 1)) | (side() << p.length);
      const next = pieces(p.code, ++p.length);
      const { his, mine, reply } = next.moves.at(-1);
      k.bump('Mine ' + mine + ' · he takes ' + his + ' from ' + end(reply), scores(next), 'slice');
    },
    { left: board.left, right: board.right, arms: 2 },
  );
  function count() {
    const win = board.him > board.me;
    k.ask(
      'Quorum',
      scores(board) + '. ' + (win ? 'You did that on purpose.' : 'Well played. I’ll be on the handle as usual.'),
      [
        ['first', win ? '“First hot bite for you. You promised.”' : 'Accept the hot piece'],
        ['again', '“One more loaf.”'],
      ],
      (id) => {
        if (id === 'again') {
          p.length = 0;
          p.code = 0;
          k.sour();
          return k.say([
            ['Quorum', 'Why on earth do you want a rematch? I’ve never been quite so thoroughly outplayed.'],
            ['Dot', 'He says that to everybody.'],
          ]);
        }
        k.serve(
          Number(win),
          win ? 3 : 1,
          [
            win
              ? [
                  'Quorum',
                  'You took the end I was trying to leave you every time. Who taught you how to lose like that?',
                ]
              : [
                  'Pip',
                  'He loses on purpose! I’m going to make him eat that pie if we have to saw the handle off.',
                ],
            ['Quorum', 'Listen to yourselves. I’ll be by the big screen if you need me.'],
            ['Dot', 'He’ll cheer up if we make him plum butter. I’ve got a plum. Pip’s got one too.'],
            ['Pip', 'And neither of us is giving it up first. Find us by the chairs at the other stump table.'],
          ],
          board.him,
        );
      },
    );
  }
}

// Children choose in full view of one another. A public promise doesn't
// change what the second cook can get by keeping her own plum.
const own = [4, 5],
  pie = [3, 4],
  steal = [6, 7];
export function bargain(first, spice, tied) {
  const second = 1 - first,
    curls = [spice, 6 - spice];
  const both = [pie[0] + curls[0], pie[1] + curls[1]];
  const answer = both[second] > (tied ? own[second] : steal[second]);
  const open = answer && both[first] > own[first];
  return { both, first, second, open, answer, share: answer && open };
}
function plums(k) {
  const { p } = k;
  const terms = bargain(p.first, p.spice, p.tied);
  const opener = family[terms.first],
    last = family[terms.second];
  const shares = () => p.spice + ' curls for Pip · ' + (6 - p.spice) + ' for Dot';
  k.task('butter', 'Could they both put a plum in?', 'plums');
  k.note(
    'Plum butter takes both plums. The first cook has to act knowing what the second cook will prefer. A tie means she keeps her plum.',
    p.seen & 1 &&
      'Pip gives her own plum four stars. If both go in, the butter is worth three plus her sugar curls. If she keeps hers and gets Dot’s too, six.',
    p.seen & 2 &&
      'Dot gives her own plum five stars. If both go in, the butter is worth four plus her sugar curls. If she keeps hers and gets Pip’s too, seven.',
    p.seen & 4 &&
      'The little brass catch can link the bowls. Then if either cook keeps her plum, the other one gets hers back.',
    shares() + '. ' + opener + ' first. ' + (p.tied ? 'The bowls are tied together.' : 'The bowls are separate.'),
  );
  for (let i = 0; i < 2; i++) {
    const name = family[i];
    k.add('judge' + i, 'plums' + name, name, 'Whisper to ' + name, () => {
      p.seen |= 1 << i;
      k.say([
        [
          name,
          i === 0
            ? 'I rate a good plum four stars out of five. The butter’s three, plus one for every sugar curl I get.'
            : 'Mine’s a perfect five. If we make the butter, I give it four plus one star per curl on my side.',
        ],
        [
          name,
          i === 0
            ? 'If Dot puts hers in and I keep mine, I get both. Six stars. I know what I said about five.'
            : 'Both plums? Seven. I’d do that to Pip in a heartbeat. She did it to me last week.',
        ],
        [name, 'If it’s a tie, I’m keeping my plum.'],
      ]);
    });
  }
  k.add(
    'sugar',
    'scales',
    'sugar',
    () => (p.spice === 6 ? 'Slide all the curls to Dot' : 'Slide a curl to Pip'),
    () => {
      p.spice = (p.spice + 1) % 7;
      k.bump('Six curls of hard sugar', shares(), 'slide');
    },
    { spice: p.spice },
  );
  k.add(
    'arrow',
    'plum',
    'double',
    () => (k.rat ? (p.tied ? 'Undo the little catch' : 'Fasten the little catch') : 'Let ' + last + ' go first'),
    () => {
      if (k.rat) {
        p.tied ^= 1;
        p.seen |= 4;
        return k.bump(
          'The bowls ' + (p.tied ? 'move together' : 'come apart'),
          p.tied ? 'If one plum stays out, the other rolls back.' : 'One cook can take both plums.',
          'spin',
        );
      }
      p.first ^= 1;
      k.bump(last + ' goes first', shares(), 'spin');
    },
    { tied: p.tied, first: p.first },
  );
  k.add(
    'butter',
    'stump',
    'plums',
    'Open the sugar tin',
    () => {
      if ((p.seen & 3) !== 3)
        return k.tell([
          [
            'Dot',
            'Ask Pip how much she wants my plum. Then ask me how much I want hers. She’s just the other side of the stump.',
          ],
        ]);
      k.ask(
        opener,
        shares() + '. I’ll put mine in first if that works out for me. ' + last + ' will see what I do.',
        [
          ['go', 'Offer the two bowls'],
          ['seam', 'Feel along the seam'],
        ],
        (id) => {
          if (id === 'seam') {
            p.seen |= 4;
            return k.say([
              [
                'Dot',
                'There’s a catch on the little tray. Takes small paws. Link the bowls, and if one of us keeps her plum, the other one gets hers back.',
              ],
            ]);
          }
          if (!terms.share) {
            k.sour();
            p.attempted |= 1 << p.first;
            return k.say([
              [
                opener,
                !terms.answer
                  ? 'If I put mine in, ' + last + ' would rather keep hers. I’m staying out.'
                  : 'Look what I get if we both put ours in. I may as well eat the plum.',
              ],
              [
                last,
                p.attempted === 3
                  ? 'Have a feel under the lip of the tin.'
                  : 'We haven’t exactly made butter yet, have we?',
              ],
            ]);
          }
          k.serve(
            p.tied ? 2 : p.first,
            3,
            [
              [opener, 'In goes my plum.'],
              [
                last,
                p.tied
                  ? 'All right. Have mine. I’d only get my own back anyway.'
                  : 'That’s a lot of sugar. Have my plum.',
              ],
              [
                'Pip',
                'Look at that. We did a nice thing for Uncle. I wonder if we have to tell him how long it took.',
              ],
              ['Dot', 'Go on ahead. He’s sitting at the edge of the Rat Park stage with the little burner.'],
            ],
            p.spice,
          );
        },
      );
    },
    { first: p.first, tied: p.tied },
  );
}
function corners(k) {
  const { p } = k;
  const victory = k.past(12).style === 1;
  const stewed = !!p.taste && !!(p.seen & 1);
  k.task('late', stewed ? 'What would he like for supper?' : 'Have a quiet bite with Quorum', 'stage');
  k.note(
    'Quorum’s gone to sit at the edge of the stage where I spoke up for the animals.',
    victory
      ? 'I lost a game on purpose so Quorum could have first bite. He knew what I’d done.'
      : 'Quorum gave me the first bite by losing a game on purpose.',
    p.seen & 1 &&
      'He used to come back after everyone had gone. The crunchy bits underneath held together by then.',
    p.taste && ['', 'I took the sharp end.', 'I let him have the sharp end.', 'We split the sharp end.'][p.taste],
    p.word &&
      'Turning the pan was his mother’s way of making a place for herself after her last winter in the kitchen.',
  );
  k.add('quorum', 'wall', 'Quorum', stewed ? 'Sit beside Quorum' : 'Ask for a place on the stage', () => {
    if (!(p.seen & 1)) {
      p.seen |= 1;
      return k.say([
        [
          'Quorum',
          'You stood here when all those people were waiting for somebody to blame. Taller than I remember.',
        ],
        [
          'Quorum',
          'Every night after supper I used to come back and find my mother scraping cold pie out of the pan.',
        ],
        [
          'Quorum',
          'We’d sit with our backs against the leg of the table. There were bits of cheese as thin as your whiskers. They’d set by then. Crisp right to the corners.',
        ],
        [
          'Quorum',
          'The girls can’t make plum butter quietly. I can hear that tin from here. Let’s split a cold corner while they’re at it.',
        ],
      ]);
    }
    if (!p.taste)
      return k.tell([['Quorum', 'There’s one left under the tea towel. You’ll know it when you see it.']]);
    if (!p.word) {
      p.word = 1;
      return k.say([
        [
          'Quorum',
          'We tried taking the handle away from her. She’d been teaching us how to make the pie all winter. We said she’d done enough.',
        ],
        ['Quorum', 'Next supper she didn’t come.'],
        [
          'Quorum',
          'I found her trying to put a spare hinge on the table by the door. “If I have a job,” she said, “I get to be early.”',
        ],
        ['Quorum', 'I like to get there early too.'],
      ]);
    }
    k.ask(
      'Quorum',
      'If you don’t want an old rat standing there through supper, what do you want me to do instead?',
      [
        ['teach', '“Show us how to take turns.”'],
        ['eat', '“Have the first piece with me. Just us.”'],
        ['host', '“Keep your place. We’ll lend you a paw.”'],
      ],
      (id) => {
        const style = ['teach', 'eat', 'host'].indexOf(id);
        k.serve(
          style,
          3,
          [
            [
              'Quorum',
              [
                'Three apprentices? I’ll be the one to decide when you’re ready to turn that pan.',
                'Yes. And I get my choice of corners when everybody goes home.',
                'One turn each. Nobody stays back to clean up until we’ve all had enough.',
              ][style],
            ],
            [
              'Quorum',
              'We’ll try it on the grass in front of the stage. If that handle sticks I want room to run.',
            ],
            ['Pip', 'What did I miss?'],
            ['Quorum', 'Just a cold piece of pie.'],
          ],
          p.taste,
        );
      },
      'Stay quiet a little longer',
    );
  });
  k.add(
    'cold',
    'curtain',
    'corner',
    p.taste ? 'Feel the bare tray' : 'Split the cold corner',
    () => {
      if (!(p.seen & 1)) return k.tell([['Quorum', 'Sit by me for a minute first.']]);
      if (p.taste) return k.tellToast('Just crumbs', 'It was good cold.');
      k.ask(
        'Quorum',
        'One sharp end. You remember who claimed it when the lights went out?',
        [
          ['me', 'Nibble the sharp end'],
          ['him', '“Save the sharp one for me.”'],
          ['both', 'Break it cleanly through the middle'],
        ],
        (id) => {
          p.taste = 1 + ['me', 'him', 'both'].indexOf(id);
          k.say(
            [
              [
                'Quorum',
                [
                  'None the worse for spending a day up on that fridge, is it?',
                  'I remember saying that. I didn’t think you’d remember.',
                  'I thought I was the only one who knew how to get two sharp ends.',
                ][p.taste - 1],
              ],
              ['Quorum', 'My mother would’ve liked you. Sit down. I owe you the rest of that story.'],
            ],
            'slice',
          );
        },
      );
    },
    { gone: !!p.taste },
  );
  k.add(
    'mug',
    'matinee',
    'glaze',
    'Warm a paw on the tin',
    () => {
      if (p.seen & 2) return k.tellToast('Hot plum butter', 'A skin has formed around the edge.');
      p.seen |= 2;
      k.say([
        [
          'Quorum',
          k.past(13).style === 2
            ? 'They used my mother’s little catch. She put it on to stop me stealing my brother’s preserves.'
            : 'When those two give something up, you can bet they’ve worked out what the other one will do.',
        ],
        ['Quorum', 'You did well by them in that business with the lights. I never properly said thank you.'],
      ]);
    },
    { which: 2, scale: 0.742 },
  );
}

export const hands = [...family, 'me'];
export const firstSitting = (won) => (won ? [2, 0, 3, 1] : [3, 1, 2, 0]);
export const turns = (code, n) => Array.from({ length: n }, (_, i) => (code >> (2 * i)) & 3);
export function blocked(hand, taken, serve) {
  const i = taken.length;
  if (taken.includes(hand)) return 'spent';
  if (hand === serve[i]) return 'dining';
  if (hand === serve[i - 1]) return 'sticky';
  return '';
}
function elbows(k) {
  const { p } = k;
  const serve = firstSitting(k.past(12).style === 1);
  const taken = turns(p.code, p.length);
  const names = (a) => a.map((i) => hands[i]).join(' · ');
  const complete = p.length === 4;
  const guest = hands[serve[p.length]];
  const blockedAll = !complete && hands.every((_, i) => blocked(i, taken, serve) !== '');
  k.task('seats', complete ? 'Take the pan off the grass' : 'Can everybody eat while it’s warm?', 'stage');
  k.note(
    'One cook turns the pan each time a guest eats. Give each of us the handle once. The little oven on the grass can take a turn back.',
    'Nobody can eat and turn at the same time. The last guest’s paws stay sticky for the following turn.',
    'Eating order — ' + names(serve) + '.',
    taken.length && 'At the handle — ' + names(taken) + '.',
    !complete && 'Next guest — ' + guest + '.',
  );
  for (const [i, where] of ['waiting', 'passing', 'firstHand', 'lastHand'].entries()) {
    const speaker = i === 3 ? 'Quorum' : family[i];
    const label = complete
      ? 'Look at ' + (i === 3 ? 'my paws' : family[i] + '’s paws')
      : i === 3
        ? 'Take the handle'
        : 'Give ' + family[i] + ' the handle';
    k.add(
      'hand' + i,
      where,
      i === 3 ? 'paw' : family[i],
      label,
      () => {
        if (complete) return k.tell([[speaker, 'Clean as a whistle. Except for the sticky bit.']]);
        const no = blocked(i, taken, serve);
        if (no) {
          if (blockedAll && !p.faults) {
            k.sour();
            return k.say([['Dot', 'Nobody left to turn it. You can turn the little oven back a notch.']]);
          }
          return k.tell([
            [
              speaker,
              i === 3
                ? {
                    spent: 'You’ve had your turn.',
                    dining: 'You need your paws if you want to eat.',
                    sticky: 'Look what you’ve got between your toes.',
                  }[no]
                : {
                    spent: 'I’ve already done my turn.',
                    dining: 'I can’t eat like that.',
                    sticky: 'I’m still licking last time off my paws.',
                  }[no],
            ],
          ]);
        }
        p.code = (p.code & ((1 << (2 * p.length)) - 1)) | (i << (2 * p.length));
        p.length++;
        k.bump(
          (i === 3 ? 'I take' : family[i] + ' takes') + ' the handle',
          p.length === 4 ? 'Four warm plates.' : 'Next at the table · ' + hands[serve[p.length]],
          'spin',
        );
      },
      { busy: taken.includes(i), index: i },
    );
  }
  k.add(
    'practice',
    'proof',
    'practice',
    !p.length ? 'Listen to Quorum’s rules' : complete ? 'Lift the last four plates' : 'Turn back one serving',
    () => {
      if (!p.length) {
        p.seen |= 1;
        return k.say([
          [
            'Quorum',
            'The four of us get one turn each at the handle. Can’t do it while you eat, or the turn just after. Sticky paws.',
          ],
          [
            'Pip',
            'Go up to the one you want on the handle. That empty potholder is for you. If we get stuck, turn the little oven back.',
          ],
          ['Dot', 'The plates come round in this order. ' + names(serve) + '.'],
        ]);
      }
      if (!complete) {
        p.length--;
        p.code &= (1 << (p.length * 2)) - 1;
        k.sour();
        return k.bump('Turned back', 'Eating next · ' + hands[serve[p.length]], 'spin');
      }
      k.serve(p.code, p.faults ? 2 : 3, [
        ['Pip', 'Nobody had to wait.'],
        ['Quorum', 'My poor mother. If only we’d thought of that when she was here.'],
        ['Dot', 'Uncle, can I ask you something? Whose paw made the little catch on the plum tray?'],
        ['Quorum', 'Hers. Why?'],
        [
          'Dot',
          'I think she did think of it. Look at the underside of that lever. The other half is still in the kitchen.',
        ],
      ]);
    },
    { serve, taken },
  );
}

export const chairs = [nobody, plums, corners, elbows];
export const chairNotes = [
  ({ style, salt }) => [
    'Quorum took ' +
      salt +
      ' seeds. ' +
      (style ? 'I made him win the first hot piece.' : 'He gave me the first hot piece.'),
    'He knew how to win. He was playing to lose.',
  ],
  ({ style, salt }) => [
    'Pip got ' +
      salt +
      ' sugar curls. ' +
      (style === 2
        ? 'We linked the bowls so nobody could take both plums.'
        : family[style % 2] + ' trusted the other cook to follow.'),
  ],
  ({ style, salt }) => [
    ['I took the sharp end.', 'I gave it to Quorum.', 'We broke it down the middle.'][(Math.max(1, salt) - 1) % 3],
    [
      'Quorum agreed to teach us.',
      'Quorum and I are sharing the first piece alone.',
      'He’s still hosting, with help.',
    ][style % 3],
    'The handle meant a place at the table before anyone arrived.',
  ],
  ({ style }) => [
    'Our order at the handle — ' +
      turns(style, 4)
        .map((i) => hands[i])
        .join(' · ') +
      '.',
    'The lever has the same clasp as the plum tray.',
  ],
];

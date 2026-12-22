// The three cheeses from the night of the outage, in their owners' order.
export function divide(cut) {
  // Dot values a heel tile as three plain pieces. Pip eats the soft centre.
  const dot = Math.min(2, cut) * 3 + Math.max(0, cut - 2);
  const pip = Math.max(0, cut - 2);
  return { dot, pip, good: dot > 6 && pip < 3, close: dot === 6 || pip === 3 };
}
function polite(k) {
  const { p } = k;
  k.task('split', 'Whose half is bigger?', 'pantry');
  k.note(
    'Pip and Dot disagree about the cheddar. Neither wants to trade pieces after the cut.',
    'Two brown heel pieces and six plain. The wire slides round the board one notch at a time.',
    p.heard & 1 && 'Dot counts each heel as three plain pieces. She’ll take either on a tie.',
    p.heard & 2 && 'Pip peels the heel off and only counts the six soft pieces.',
    p.faults && 'A tie leaves someone looking across the table.',
  );
  k.add('pip', 'pantryPip', 'Pip', 'Ask Pip about the soft end', () => {
    p.heard |= 2;
    k.say([
      [
        'Pip',
        'I’d be thrilled with all six plain pieces. You see this little ridge on the two brown ones? I take it off. That’s all there is of them.',
      ],
    ]);
  });
  k.add('dot', 'pantryDot', 'Dot', 'Ask Dot about the heel', () => {
    p.heard |= 1;
    k.say([
      [
        'Dot',
        'One square of that leathery brown heel is worth three of the plain ones. Two plain ones, I’d give away. Three, I’d think about it.',
      ],
    ]);
  });
  k.add(
    'wire',
    'wire',
    'wire',
    () => 'Slide the wire · ' + p.cut + ' and ' + (8 - p.cut),
    () => {
      p.cut = (p.cut % 7) + 1;
      k.bump(
        'On the heel side',
        Math.min(2, p.cut) +
          ' brown and ' +
          Math.max(0, p.cut - 2) +
          ' plain. The other side has ' +
          (8 - p.cut) +
          '.',
        'slice',
      );
    },
    { cut: p.cut },
  );
  k.add(
    'share',
    'pantry',
    'offer',
    'Make the cut',
    () => {
      const size = p.cut;
      k.ask(
        'Pip',
        'The wire leaves ' +
          size +
          ' pieces on the heel side and ' +
          (8 - size) +
          ' on the other. We each want to get the better half. Who gets first pick?',
        [
          ['dot', 'Let Dot choose'],
          ['pip', 'Let Pip choose'],
        ],
        (id) => {
          const d = divide(size),
            dot = id === 'dot';
          if (d.good) {
            k.serve(
              size,
              3,
              [
                dot
                  ? ['Dot', 'Both heels and some besides. You saw that, right?']
                  : ['Pip', 'More than three soft ones. Nobody breathe until I’ve had my share.'],
                dot ? ['Pip', 'She left the bigger half!'] : ['Dot', 'She left the bigger half!'],
                [
                  'Quorum',
                  'Your grandmother used to get three better halves out of one pie. We called it the Long Table. We’ll make it for the school.',
                ],
                [
                  'Pip',
                  'Really? I remember toast. There’s still a piece of it folded up on page ninety-four, high over the sofa in Aumann Hall.',
                ],
              ],
              Number(dot),
            );
          } else if (d.close) {
            k.sour();
            k.say([
              [d.dot === 6 ? 'Dot' : 'Pip', 'Both sides are the same to me. Can I have a bite of yours too?'],
              ['Quorum', 'She’s got a point. The wire’s only made a dent.'],
            ]);
          } else {
            k.sour();
            const heel = d.dot > 6;
            k.say([
              [dot ? 'Dot' : 'Pip', heel ? 'I’ll have the heel.' : 'I’ll have the plain end.'],
              [
                dot ? 'Pip' : 'Dot',
                heel
                  ? 'But look how much closer to the heel you could cut!'
                  : 'All those soft bits? Give it back.',
              ],
              ['Quorum', 'One cheddar, two sets of teeth marks. Shall we move the wire?'],
            ]);
          }
        },
      );
    },
    { cheese: true },
  );
}

const permutations = (l) =>
  l.length ? l.flatMap((v) => permutations(l.filter((n) => n !== v)).map((s) => v + s)) : [''];
export const stacks = permutations([0, 1, 2, 3, 4]);
const food = ['toast', 'apple', 'cheese', 'pear', 'mint'];
export const stackText = (index) => [...stacks[index]].map((i) => food[i]).join(' · ');
export function flipLayers(index, n) {
  const a = stacks[index];
  return stacks.indexOf([...a.slice(0, n)].reverse().join('') + a.slice(n));
}
export const sealed = (s) => s === '43210' || s === '41230';
function layers(k) {
  const { p } = k,
    top = stacks[p.stack];
  if (!(p.seen & 1)) k.task('crumb', 'Find Pip’s old hiding place', 'hall');
  if (p.seen & 1) k.task('press', 'Rebuild Pip’s first bite', 'hall');
  k.note(
    'Pip’s first mouthful was all crunch. She used yesterday’s cheese wrapper to mark page ninety-four.',
    p.seen & 1 &&
      'The press turns over just the stack above the tine. Walk around it to pick a different tine. The handles lift two through five layers.',
    p.seen & 1 &&
      'At the ends of the bite, a mint leaf on top and toast underneath. The cheese left prints on both fruits.',
    p.seen & 1 && 'Top down — ' + stackText(p.stack) + '.',
    p.seen & 2 && 'Pip believes her grandmother could fold it in five turns.',
  );
  k.add('shelf', 'shelf', 'speck', 'Feel along the shelf', () => {
    p.seen |= 1;
    k.say([
      ['Pip', 'That’s where I put the cheddar. The toast was on the bottom. Same shape as the page.'],
      [
        'Pip',
        'A leaf of mint stuck to my nose. And both the apple and the pear had little cheese faces pressed into them.',
      ],
      [
        'Pip',
        'Try the press on the rug. Each handle turns over the layers above its tine. You can walk right round it.',
      ],
    ]);
  });
  k.add(
    'press',
    'hallMat',
    'layers',
    () => (p.seen & 1 ? 'Turn the top ' + (k.side('hallMat') + 2) + ' layers' : 'Smell the press'),
    () => {
      if (!(p.seen & 1))
        return k.tell([
          [
            'Pip',
            'A toast press with four different handles. The only bite I saved is halfway through a book. It’s up on that shelf.',
          ],
        ]);
      const n = k.side('hallMat') + 2;
      p.stack = flipLayers(p.stack, n);
      p.folds = Math.min(p.folds + 1, 255);
      k.bump('Turned ' + n + ' · top down', stackText(p.stack), 'flip');
    },
    { stack: top, arms: 4 },
  );
  k.add('pip', 'hallPip', 'Pip', p.seen & 1 ? 'Offer Pip a bite' : 'Ask about the book', () => {
    if (!(p.seen & 1))
      return k.tell([
        [
          'Pip',
          'There’s a little library on the far side of the sofa. I keep food up where nobody short can reach it. Like me.',
        ],
      ]);
    if (!(p.seen & 2)) {
      p.seen |= 2;
      return k.say([
        [
          'Pip',
          'Gran could do this in five turns. In those days, I only knew how to count to five. There may have been more.',
        ],
      ]);
    }
    k.ask(
      'Pip',
      'I see ' + stackText(p.stack) + ', from the top. Have we got it?',
      [['offer', 'Let her taste it'], ...(p.folds ? [['again', 'Unfold it as it was']] : [])],
      (id) => {
        if (id === 'again') {
          p.stack = 66;
          p.folds = 0;
          return k.bump('Loosened the press', stackText(p.stack), 'flip');
        }
        if (!sealed(top)) {
          k.sour();
          const line =
            top[4] !== '0'
              ? 'There’s ' + food[top[4]] + ' underneath. It’s sticking to the page.'
              : top[0] !== '4'
                ? 'I distinctly remember sneezing. Where’s the mint?'
                : 'Only one fruity fingerprint on the cheese. Try the press again.';
          return k.say([['Pip', line]]);
        }
        k.serve(
          top[1] === '1' ? 1 : 0,
          p.folds <= 5 ? 3 : 2,
          [
            [
              'Pip',
              p.folds <= 5
                ? 'Exactly five. You made my grandmother’s sandwich.'
                : 'My grandmother took exactly as many turns as you did. I’ve decided.',
            ],
            [
              'Pip',
              'Do you know what’s odd? Gran held it in one paw. The other was under the table the whole time.',
            ],
            [
              'Pip',
              'Dot said hers was runny. She’s gone to show you how it stayed warm during a whole nap at Rat Park.',
            ],
          ],
          p.folds,
        );
      },
    );
  });
}

export function heat(low, high, stroke) {
  const v = stroke === 'pull' ? [low + 3, high + 1] : stroke === 'press' ? [low - 1, high - 2] : [high, low];
  return v.every((n) => n >= 0 && n <= 8) ? v : null;
}
const warmth = (p) => 'Underneath ' + p.low + ' · on top ' + p.high;
function nap(k) {
  const { p } = k;
  if (!(p.seen & 1)) k.task('nest', 'What slept beside Dot?', 'bed');
  if (p.seen & 1) k.task('nap', 'Keep the centre soft without a fire', 'bed');
  k.note(
    'Dot remembers cheese that stayed runny while she slept. She hid her share in the gap beneath the daybed.',
    p.seen & 1 &&
      'Dot’s bed warmer has eight copper spots on each face. The warm pad adds three underneath and one on top. The cold spoon takes one underneath and two on top.',
    p.seen & 1 && 'The middle handle turns the whole parcel over. Neither face can go past eight or below zero.',
    p.seen & 1 && 'Her old cheese stained seven marks underneath, five on top.',
    p.seen & 1 && warmth(p) + '.',
  );
  k.add(
    'pocket',
    'pocket',
    'pocket',
    'Reach inside the seam',
    () => {
      p.seen |= 1;
      k.say([
        [
          'Dot',
          'Those copper buttons change colour when the cheese gets warm. Seven brown marks on the bottom. Five on top. Same as Gran’s.',
        ],
        [
          'Dot',
          'I made three handles on the bed. The pad warms the bottom by three and the top by one. The spoon cools them by one and two.',
        ],
        ['Dot', 'The blanket in between flips the whole thing over. Good luck. I only got it right in my sleep.'],
      ]);
    },
    { under: true },
  );
  const stroke = (act) => {
    const next = heat(p.low, p.high, act);
    if (!next) return k.tellToast('The catch sticks', 'Neither side has room to go past eight or below zero.');
    [p.low, p.high] = next;
    p.steps = Math.min(255, p.steps + 1);
    k.bump(
      act === 'pull' ? 'The copper darkens' : act === 'press' ? 'The spoon hisses' : 'Over it goes',
      warmth(p),
      act === 'flip' ? 'flip' : 'steam',
    );
  };
  for (const [at, act, kind, label] of [
    ['chill', 'press', 'spoon', 'Lay the cold spoon'],
    ['wrap', 'flip', 'parcel', 'Turn the parcel'],
    ['bolster', 'pull', 'pad', 'Draw the warm pad'],
  ]) {
    k.add(
      act,
      at,
      kind,
      p.seen & 1 ? label : 'Feel the quilt',
      () =>
        p.seen & 1
          ? stroke(act)
          : k.tell([
              ['Dot', 'There’s a little pocket underneath where the cheese used to be. Try your smallest paws.'],
            ]),
      { low: p.low, high: p.high },
    );
  }
  k.add('dot', 'bedDot', 'Dot', 'Tug Dot’s scarf', () => {
    if (!(p.seen & 1))
      return k.tell([
        ['Dot', 'I took my cheese to bed. Uncle looked all over that mattress. I said, did you look under it?'],
      ]);
    k.ask(
      'Dot',
      warmth(p) + '. I can almost taste it.',
      [
        ['open', 'Open the parcel'],
        ['cold', 'Turn the quilt back to the cold side'],
      ],
      (id) => {
        if (id === 'cold') {
          p.low = 0;
          p.high = 3;
          p.steps = 0;
          return k.bump('The old reading', warmth(p));
        }
        if (p.low !== 7 || p.high !== 5) {
          k.sour();
          return k.say([
            [
              'Dot',
              p.low > 7 || p.high > 5
                ? 'Too warm. Lovely smell, though.'
                : 'Still a hard bit in the corner. The marks on my cheese were seven underneath and five on top.',
            ],
          ]);
        }
        k.serve(p.steps, p.steps <= 5 ? 3 : 2, [
          [
            'Dot',
            'Yes! A quiet little string all the way from my mouth to the plate. See? It didn’t have to stay over the stove.',
          ],
          ['Dot', 'Gran kept it in the blue blanket under her chair. I used to stick my feet in with it.'],
          [
            'Dot',
            'Uncle insists the same pie was sharp. He left traces all over that fridge in Bayes. Even on top.',
          ],
        ]);
      },
    );
  });
}

export const wheel = (n) => Array.from({ length: n }, (_, i) => i);
const flagged = (bits, n) => !!(bits & (1 << n));
export const bits = (mask) => wheel(12).filter((i) => flagged(mask, i));
const keys = (mask) =>
  bits(mask)
    .map((i) => i + 1)
    .join(', ') || 'none';
const wax = (1 << 2) | (1 << 4);
const clean = 511 ^ wax;
function high(k) {
  const { p } = k;
  if (!(p.seen & 1)) k.task('fridge', 'What did Quorum keep above the cold?', 'counter');
  if (!(p.seen & 2)) k.task('trim', 'Where did the parings fall?', 'counter');
  if ((p.seen & 3) === 3) k.task('grater', 'Shave the sharp rim', 'pantry');
  k.note(
    'Quorum asked for the sharp one. The rind left a mark where he hid his share.',
    p.seen & 1 &&
      'The rind has nine teeth. The little arm skips forward two and the long arm three. Only the landing tooth gets shaved. A bare tooth is harmless.',
    p.seen & 2 &&
      'A dab of wax holds the rind at teeth three and five. Even one wax shaving spoils the whole cup.',
    (p.seen & 3) === 3 &&
      'The pin starts at one and the spring gives seven strokes. We want all seven clean teeth.',
    (p.seen & 3) === 3 &&
      'Shavings from ' + keys(p.grated) + '. Pin on ' + (p.head + 1) + '. Strokes left ' + (7 - p.turns) + '.',
  );
  k.add('fridge', 'fridge', 'rind', 'Sniff behind the fridge handle', () => {
    p.seen |= 1;
    k.say([
      ['Quorum', 'That smell’s my contribution. The rind. I used to shave off a whole circle for the supper.'],
      [
        'Quorum',
        'Start on one. The little arm turns two teeth ahead, the big arm three. Only the one you land on gets shaved. The spring gives you seven strokes.',
      ],
    ]);
  });
  k.add('drawer', 'drawer', 'scrap', 'Sniff along the skirting', () => {
    p.seen |= 2;
    k.say([
      [
        'Dot',
        'The two lumps in these old shavings? Wax. They hold the cheese on the third and fifth teeth. Get either one in your bowl and you’ll make a lovely candle.',
      ],
    ]);
  });
  const ready = (p.seen & 3) === 3;
  k.add(
    'grater',
    'wire',
    'grater',
    () =>
      !ready
        ? 'Turn the grater in your paws'
        : p.grated & wax || p.turns === 7 || p.grated === clean
          ? 'Take out the shavings'
          : (k.side('wire', 2) ? 'Long arm · +3' : 'Short arm · +2') + ' from ' + (p.head + 1),
    () => {
      if (!ready)
        return k.tell([
          ['Quorum', 'What’s that they say? Good cheese climbs to the top, and the bad bits fall on the floor.'],
        ]);
      if (p.grated & wax || p.turns === 7 || p.grated === clean) {
        if (p.grated === clean)
          return k.serve(
            7,
            3,
            [
              ['Quorum', 'That’s the sharp one. A whole supper’s worth right in your paw.'],
              [
                'Quorum',
                'But a sandwich, a string and a fistful of peelings can’t all be the same recipe. We’d better settle this the old way.',
              ],
              [
                'Pip',
                'The Cheese Cup! At the picnic table east of Bayes. The winner gets to cook for the school.',
              ],
            ],
            p.turns,
          );
        const amount = bits(p.grated & clean).length;
        const salvage = !(p.grated & wax) && amount >= 6;
        return k.ask(
          'Quorum',
          p.grated & wax
            ? 'Green wax all through the bowl. A fine polish for my chair.'
            : amount + ' teeth out of seven. There’s a little left on the wheel.',
          [
            ['reset', 'Wind the spring back'],
            ...(salvage ? [['thin', 'Stretch the shavings with a little crust']] : []),
          ],
          (id) => {
            k.sour();
            if (id === 'thin')
              return k.serve(
                amount,
                1,
                [
                  ['Quorum', 'Hah! Crust. The very thing for a hungry school.'],
                  [
                    'Pip',
                    'Which of us cooks for the others? We’re bringing the Cheese Cup to the picnic table east of Bayes.',
                  ],
                ],
                p.turns,
              );
            Object.assign(p, { head: 0, grated: 1, turns: 0 });
            k.bump('Wound tight', 'One tooth shaved. Seven strokes left.', 'spin');
          },
        );
      }
      const n = k.side('wire', 2) ? 3 : 2;
      p.head = (p.head + n) % 9;
      const fresh = !flagged(p.grated, p.head);
      p.grated |= 1 << p.head;
      p.turns++;
      k.bump(
        'Tooth ' + (p.head + 1) + ' · ' + (p.grated & wax ? 'wax' : fresh ? 'a curl of cheddar' : 'bare metal'),
        'Shaved ' + keys(p.grated) + ' · ' + (7 - p.turns) + ' strokes left.',
        'spin',
      );
    },
    { head: p.head, mask: p.grated, wax: p.seen & 2 ? wax : 0, arms: 2 },
  );
  k.add('quorum', 'pantryPip', 'Quorum', 'Ask Quorum about the spring', () => {
    if (!ready)
      return k.tell([
        [
          'Quorum',
          'Somewhere cold, I told you. You found it just where I’d put it. There were bits of wax under the door for weeks.',
        ],
      ]);
    k.ask(
      'Quorum',
      'You work the grater from either side. Want me to wind the spring back?',
      [['yes', 'Wind it back']],
      () => {
        Object.assign(p, { head: 0, grated: 1, turns: 0 });
        k.bump('Seven strokes', 'The first tooth is bare again.', 'spin');
      },
    );
  });
}

export const first = [polite, layers, nap, high];
export const firstNotes = [
  ({ style, salt }) => [
    'Dot kept the two heels and ' +
      (style === 3 ? 'one plain piece' : 'two plain pieces') +
      '. ' +
      (salt ? 'Pip' : 'Dot') +
      ' was happy to pick second.',
    'Quorum’s mother got three better halves out of the same pie. They called it the Long Table.',
  ],
  ({ style, salt }) => [
    'Pip’s first bite had mint on top and toast underneath. ' +
      (style ? 'Apple' : 'Pear') +
      ' went just under the leaf. It took ' +
      salt +
      ' turns.',
    'Her grandmother ate with one paw under the table.',
  ],
  ({ style }) => [
    'Dot’s blanket held a cheese string through a nap. Seven spots underneath and five on top in ' +
      style +
      ' moves.',
    'Her grandmother kept a blue blanket under her chair.',
  ],
  ({ grade }) => [
    grade === 3
      ? 'A whole bowl of sharp shavings and no wax.'
      : 'We stretched the old sharp cheddar with a little crust.',
    'Quorum, Pip and Dot remember three suppers. Only one of them will get to cook for the school.',
  ],
];

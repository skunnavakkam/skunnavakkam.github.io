function arrangements(s) {
  return s ? [...s].flatMap((v, i) => arrangements(s.slice(0, i) + s.slice(i + 1)).map((s) => v + s)) : [''];
}
export const weights = arrangements('123457');
export function balance(layout) {
  const [a, b, c, d, e, f] = [...layout].map(Number);
  // Resolve the moments about the two pivots of a regular hexagon.
  return [2 * a + b - c - 2 * d - e + f, b + c - e - f];
}
export function trade(code, pick, drop) {
  const next = [...weights[code]];
  [next[pick], next[drop]] = [next[drop], next[pick]];
  return weights.indexOf(next.join(''));
}
function slant(a, b) {
  if (!a && !b) return 'Level on both pins';
  const vertical = a > 0 ? 'stem heavy' : a < 0 ? 'tail heavy' : 'stem and tail level';
  const horizontal = b > 0 ? 'brass side down' : b < 0 ? 'blue side down' : 'both sides level';
  return vertical + ' · ' + horizontal;
}
function butter(k) {
  const { p } = k;
  const ring = weights[p.arrangement];
  const [a, b] = balance(ring);
  const dish = () => k.side('cloth', 6);
  const text = () => [...weights[p.arrangement]].join(' · ');
  if (!(p.seen & 1)) k.task('brace', 'What kept the old dish turning?', 'dining');
  else k.task('balance', 'Fit the butter moulds without spilling', 'cloth');
  k.note(
    'The Cup’s foot fits a brass bracket under the table.',
    p.seen & 1 &&
      'Six butter moulds on a carrier. Exchange two from their own sides. It has to sit flat on both pins.',
    p.seen & 1 && 'From the stem towards brass, the weights are ' + text() + '.',
    p.seen & 1 && slant(a, b) + '.',
    p.seen & 2 && 'One dab of butter pulls just as hard as two dabs, one at each of the neighbouring pegs.',
    p.seen & 4 && 'A deep groove in the brass peg just beside the stem. A scar to match on the seven.',
  );
  k.add('brace', 'below', 'brace', 'Feel inside the hinge', () => {
    if (!k.rat)
      return k.tell([
        [
          'Dot',
          'It’s a little spring clip. I can just fit a claw in. You’ll put the whole table on its back with that paw.',
        ],
      ]);
    p.seen |= 1;
    k.say([
      ['Dot', 'I’m turning. You lift. And now, kindly remove your teeth from my tail.'],
      [
        'Pip',
        'Six moulds. One weight, two, three, four, five, seven. All stuck in old butter. We might have to eat our way in.',
      ],
      [
        'Dot',
        'I’ve laid them out on the floor cloth. Pick up one mould and touch another to trade. The dish will only turn if it’s level.',
      ],
    ]);
  });
  k.add('imprint', 'nearTable', 'mould', 'Rub a claw along the brass', () => {
    p.seen |= 4;
    k.say([
      [
        'Dot',
        'A scar just like the one on the heaviest weight. Seven. Right beside the stem on the brass side. Somebody always put it there.',
      ],
    ]);
  });
  k.add('pip', 'clothW', 'Pip', 'Ask how the moulds sit', () => {
    p.seen |= 2;
    k.say([
      [
        'Pip',
        'Put one dab on a peg, and it tilts the dish. Take it off and put one dab on each of its two neighbours.',
      ],
      ['Pip', 'You’d think two dabs would pull twice as hard. See how it leans exactly the same?'],
    ]);
  });
  k.add(
    'carrier',
    'cloth',
    'butter',
    () => (p.taken ? 'Swap ' + ring[p.taken - 1] + ' with ' + ring[dish()] : 'Lift butter · ' + ring[dish()]),
    () => {
      if (!(p.seen & 1))
        return k.tell([['Dot', 'The middle’s still fastened under the table. I need someone with smaller paws.']]);
      const to = dish();
      if (!p.taken) {
        p.taken = to + 1;
        return k.bump('Holding ' + ring[to], 'Touch the mould it should trade places with.', 'slice');
      }
      const from = p.taken - 1;
      p.taken = 0;
      if (from !== to) {
        p.arrangement = trade(p.arrangement, from, to);
        p.swaps = Math.min(255, p.swaps + 1);
      }
      k.bump(slant(...balance(weights[p.arrangement])), text(), 'spin');
    },
    { layout: ring, pick: p.taken, lean: [a, b], arms: 6 },
  );
  k.add('dot', 'clothE', 'Dot', 'Try the bearing', () => {
    if (!(p.seen & 1)) return k.tell([['Dot', 'The missing part’s right underneath the dining table.']]);
    if (a || b)
      return k.tell([
        ['Dot', 'It won’t turn while it’s tipping. Look at the two pins.'],
        ['The dish', slant(a, b) + '.'],
      ]);
    const old = ring[1] === '7';
    k.ask(
      'Dot',
      old
        ? 'It sits dead flat. The big mould fits the old groove, too.'
        : 'It turns, but the mark at the brass edge is bare. It won’t be quite the old shape.',
      [['cook', 'Fill the moulds']],
      () => {
        k.serve(
          Number(ring[1]),
          old ? 3 : 2,
          [
            [
              'Pip',
              'See the butter coming out of the little holes? Over here it’s a thin crust. There it’s a deep cup for something molten.',
            ],
            ['Dot', 'And here’s a lever long enough to reach the rat who’s eating.'],
            [
              'Quorum',
              'That’s the bake. Let me have the pan. You can try on the little iron by the Bayes counter. Mind the hot side.',
            ],
          ],
          p.swaps,
        );
      },
      'Adjust the moulds',
    );
  });
}

const elements = ['crust', 'apple', 'cheese'];
const readHeat = (p) => [p.crust, p.apple, p.cream];
export function griddle(before, face, move) {
  const f = move === 0 ? face : (face + (move === 1 ? 1 : 2)) % 3;
  return {
    face: f,
    levels: before.map((v, i) => Math.min(8, Math.max(0, v + (move === 0 ? -1 : [3, 1, -1][(i + 3 - f) % 3])))),
  };
}
const readPlate = (p) => elements.map((n, i) => n + ' ' + readHeat(p)[i]).join(' · ');
function skillet(k) {
  const { p } = k;
  const move = () => k.side('wheel', 3);
  const spark = readHeat(p).includes(8);
  const amt = readPlate(p);
  const error = readHeat(p).reduce((e, n, i) => e + Math.abs(n - [6, 4, 2][i]), 0);
  if (!(p.seen & 1)) k.task('iron', 'Try Quorum’s practice skillet', 'counter');
  else k.task('turn', 'Catch the three smells together', 'counter');
  k.note(
    'Three bites from one bake. The family remembers three different temperatures.',
    p.seen & 1 &&
      'Turn the pan from either side. The new hot spot gains three marks. The next in order gains one. The last loses one. The cycle goes crust, apple, cheese.',
    p.seen & 1 &&
      'The wooden grip lifts all three off the iron to cool by one. An eight scorches. The heat waits for a turn.',
    p.seen & 2 &&
      'Quorum heard six snaps from the crust, four bubbles from the apple and two sighs from the cheese.',
    p.seen & 1 && amt + '. Over the iron now — ' + elements[p.face] + '.',
  );
  const restart = () => {
    Object.assign(p, { face: 0, crust: 0, apple: 0, cream: 0, moves: 0 });
    k.sour();
    k.bump('A fresh batch', 'The cold crust is over the iron.', 'flip');
  };
  const next = () => (move() ? (p.face + move()) % 3 : p.face);
  k.add(
    'iron',
    'wheel',
    'iron',
    () =>
      !(p.seen & 1)
        ? 'Feel the three handles'
        : spark
          ? 'Lift off the scorched pan'
          : move()
            ? 'Turn ' + elements[next()] + ' over the iron'
            : 'Lift to cool all three',
    () => {
      if (!(p.seen & 1)) {
        p.seen |= 1;
        return k.say([
          [
            'Dot',
            'The hearth is on one side and the stone on the other. Turn the pan a notch by either brass grip. The bite now over the iron gains three.',
          ],
          [
            'Dot',
            'The next one round gains one. The last loses one. It goes crust, apple, cheese and round again. The wooden grip lifts them all to cool by one.',
          ],
          ['Quorum', 'Eight marks means it’s gone black. I’m a great believer in eating mistakes.'],
        ]);
      }
      if (spark) return rescue();
      const op = move();
      const { levels, face } = griddle(readHeat(p), p.face, op);
      [p.crust, p.apple, p.cream] = levels;
      p.face = face;
      p.moves = Math.min(255, p.moves + 1);
      k.bump(
        levels.includes(8)
          ? 'A trail of black smoke'
          : op
            ? 'Over the iron · ' + elements[face]
            : 'Cooling on the rack',
        readPlate(p),
        op ? 'spin' : 'steam',
      );
    },
    { face: p.face, levels: readHeat(p), arms: 3 },
  );
  k.add('quorum', 'familyL', 'Quorum', 'Listen to the cook', () => {
    p.seen |= 2;
    k.say([
      [
        'Quorum',
        'When I was little I could tell when it was done from under the table. Six snaps from the crust, four bubbles from the apple. Two sighs from the cheese.',
      ],
      ['Quorum', 'The last little sigh is the one that gets you out of bed.'],
    ]);
  });
  k.add(
    'serve',
    'back',
    'platter',
    'Slide onto the platter',
    () => {
      if (spark) return rescue();
      if (!p.moves) return k.tell([['Quorum', 'I’m not serving them raw flour.']]);
      if (!error) return after(3);
      return k.ask(
        'Quorum',
        amt +
          '. ' +
          (error === 1 ? 'One mark adrift. I could serve that.' : 'I think the pan has a bit more to say.'),
        [...(error === 1 ? [['serve', 'Call it close enough']] : []), ['wash', 'Scrape it clean and start again']],
        (id) => (id === 'wash' ? restart() : after(2)),
        'Keep cooking',
      );
    },
    { style: k.past(4).style },
  );
  function rescue() {
    k.ask(
      'Quorum',
      'I can smell the brown butter. And the black butter. We could serve the crust crushed up with the apples.',
      [
        ['wash', 'Put a fresh batch in'],
        ...(p.apple >= 3 && p.crust >= 5 && p.cream >= 2 ? [['crumble', 'Make a crumble out of this one']] : []),
      ],
      (id) => (id === 'wash' ? restart() : after(1)),
    );
  }
  function after(grade) {
    k.serve(
      p.face,
      grade,
      [
        [
          'Quorum',
          grade === 3
            ? 'Six, four, two. I think my stomach heard it too.'
            : grade === 1
              ? 'A crumble! Haven’t had one of these since I dropped a whole supper on my brother.'
              : 'Better than my first go. Everyone kept sending it back for a blanket.',
        ],
        ['Pip', 'Three different temperatures, on the same iron. So all three of us could be right.'],
        [
          'Dot',
          'We still need the sauce. I found Gran’s three tipping pots in the pantry. Uncle says they measured three equal portions. He’s wrong.',
        ],
      ],
      p.moves,
    );
  }
}

export const vessels = ['stockpot', 'jug', 'cream cup', 'hat'];
export const sizes = [12, 7, 5, 3];
export function pour(input, from, to) {
  const levels = input.slice();
  const amount = Math.min(levels[from], sizes[to] - levels[to]);
  levels[from] -= amount;
  levels[to] += amount;
  return levels;
}
const amounts = (p) => [p.milk, p.jelly, p.snow, p.hat];
const measures = (p) =>
  amounts(p)
    .slice(0, p.seen & 1 ? 4 : 3)
    .map((v, i) => vessels[i] + ' ' + v)
    .join(' · ');
function portion(k) {
  const { p } = k;
  const jars = amounts(p);
  const hasHat = Boolean(p.seen & 1);
  const three = jars.slice(0, 3).every((n) => n === 4);
  const four = jars.every((n) => n === 3);
  k.task('portion', 'Make the portions come out even', 'pantry');
  k.note(
    'Twelve drops of sauce. Quorum remembers four apiece. Every pot must pour until it runs dry or fills the next one.',
    'The stockpot holds twelve, the jug seven and the small cream cup five. Touch one, then another, to pour.',
    p.seen & 2 && 'Pip says at least one vessel always ends up entirely full or entirely empty.',
    hasHat && 'Dot has a fourth vessel. Quorum thinks it’s a hat. It holds three.',
    measures(p) + '.',
  );
  const start = () => {
    Object.assign(p, { milk: 12, jelly: 0, snow: 0, hat: 0, pick: 0, moves: 0 });
    k.sour();
    k.bump('Back in the stockpot', 'Twelve drops.', 'ladle');
  };
  for (const [i, at] of ['jug', 'tea', 'green', 'shell'].entries()) {
    const hidden = i === 3 && !hasHat;
    k.add(
      'pot' + i,
      at,
      hidden ? 'offer' : 'tilt',
      () =>
        hidden
          ? 'Look inside Dot’s little hat'
          : p.pick === i + 1
            ? 'Put the ' + vessels[i] + ' down'
            : (p.pick ? 'Pour into ' : 'Lift the ') + vessels[i] + ' · ' + jars[i] + '/' + sizes[i],
      () => {
        if (hidden) {
          if (!k.rat)
            return k.tell([
              [
                'Pip',
                'It’s a thimble, really. Try standing on your little hind legs. There’s a mark on the inside.',
              ],
            ]);
          p.seen |= 1;
          p.pick = 0;
          return k.say([
            ['Dot', 'My screws have gone into a drawer. It holds exactly three drops. I tried.'],
            ['Pip', 'There are lick marks on the outside. Someone used to eat off that.'],
          ]);
        }
        if (!p.pick) {
          if (!jars[i]) return k.tellToast('Empty ' + vessels[i], measures(p));
          p.pick = i + 1;
          return k.bump('Holding the ' + vessels[i], measures(p), 'flip');
        }
        const from = p.pick - 1;
        p.pick = 0;
        if (i !== from) {
          [p.milk, p.jelly, p.snow, p.hat] = pour(jars, from, i);
          p.moves = Math.min(255, p.moves + 1);
          return k.bump('Poured ' + (jars[from] - amounts(p)[from]), measures(p), 'ladle');
        }
        k.bump('Set it down', measures(p));
      },
      { amount: jars[i], capacity: sizes[i], held: p.pick === i + 1, index: i },
    );
  }
  k.add('pip', 'clothE', 'Pip', 'Show Pip the pots', () => {
    if (!three && !four) {
      if (!(p.seen & 2)) {
        p.seen |= 2;
        return k.say([
          [
            'Pip',
            'After every pour, at least one thing is full or empty. That’s what bothers me about Uncle’s three equal portions.',
          ],
          ['Pip', 'I’ve never seen four drops completely fill any of these. Have you?'],
        ]);
      }
      return k.ask(
        'Pip',
        measures(p) + '. He remembers everybody getting the same amount.',
        [['reset', 'Tip it all back in']],
        start,
        'Keep measuring',
      );
    }
    k.ask(
      'Pip',
      three
        ? 'Four drops apiece. There’s nothing left in the little hat.'
        : 'Three drops in every vessel. A portion for each of us. Even you.',
      [['serve', three ? 'Keep the three old portions' : 'Leave four helpings']],
      () => {
        k.serve(
          four ? 4 : 3,
          3,
          [
            [
              'Pip',
              four
                ? 'We’ve got room for somebody else that way.'
                : 'So he was right. If you count everyone but the owner of the hat.',
            ],
            ['Dot', 'Gran sat at the end with the thimble. Who ate out of it?'],
            [
              'Quorum',
              'Mind those ribbons of apple! She crossed them over the top of the pie. Pip can still do it.',
            ],
            ['Pip', 'I can describe it very well. That’s almost the same. Find me in the sunroom.'],
          ],
          p.moves,
        );
      },
      'Try another division',
    );
  });
}

export const ribbons = ['apple', 'cheese', 'mint'];
export function braid(code, n) {
  const ends = [0, 1, 2],
    over = [];
  for (let j = 0; j < n; j++) {
    const i = (code >> j) & 1 ? 2 : 0;
    over.push([ends[i], ends[1]]);
    [ends[1], ends[i]] = [ends[i], ends[1]];
  }
  const distinct = new Set(over.map(([a, b]) => a * 3 + b)).size;
  return { ends, over, distinct };
}
const describe = (ends) => ends.map((i) => ribbons[i]).join(' · ');
function plait(k) {
  const { p } = k;
  const { ends, over, distinct } = braid(p.code, p.length);
  const cup = k.past(4);
  if (cup.style === 0 && ((cup.salt >> 2) & 3) === 1) {
    k.add(
      'place',
      'sunN',
      'platter',
      'Take my place by the press',
      () =>
        k.tell([
          [
            'Pip',
            'I promised you the best seat in the house. Your very own plate. You can see every crossing from here.',
          ],
          ['Pip', 'I’ve found three ways to start with apple. I’m not telling Dot. She thinks there’s only one.'],
        ]),
      { style: 0, scale: 0.68 },
    );
  }
  const side = () => k.side('loom', 2);
  const next = () => ends[side() ? 2 : 0];
  const lines = over.map(([a, b]) => ribbons[a] + ' over ' + ribbons[b]);
  k.task('lattice', 'Make a plait that comes apart in six bites', 'sun');
  k.note(
    'An apple ribbon, a cheese ribbon and a mint ribbon. The end clamps always pass an outer ribbon over the middle.',
    p.seen & 1 && 'There were six crossings. Every flavour lay over both of the others exactly once.',
    p.seen & 2 && 'The free ends came out just as they went in. Apple, cheese, mint.',
    'At the clamps — ' + describe(ends) + '.',
    ...lines,
  );
  k.add(
    'loom',
    'loom',
    'loom',
    () => (p.length === 6 ? 'Feel the last crossing' : 'Cross ' + ribbons[next()] + ' over ' + ribbons[ends[1]]),
    () => {
      if (p.length === 6) return check();
      const a = next(),
        b = ends[1];
      p.code = (p.code & ((1 << p.length) - 1)) | (side() << p.length);
      p.length++;
      k.bump(ribbons[a] + ' over ' + ribbons[b], describe(braid(p.code, p.length).ends), 'flip');
    },
    { code: p.code, length: p.length, arms: 2 },
  );
  k.add('pip', 'sunL', 'Pip', 'Ask Pip about the plait', () => {
    p.seen |= 1;
    k.say([
      [
        'Pip',
        'Six crossings, six different bites. Apple over mint is one. Mint over apple is another. Every ribbon ran over both of the others exactly once.',
      ],
      ['Pip', 'Eat it from the other end and it still works. This is what I mean about reading.'],
    ]);
  });
  k.add('dot', 'sunR', 'Dot', 'Look at the clamps', () => {
    p.seen |= 2;
    k.say([
      ['Dot', 'Apple at this end, mint at the other. Cheese in the middle. That’s how they have to finish too.'],
      ['Dot', 'Use the handles at either end. The little rolling pin takes a crossing out.'],
    ]);
  });
  k.add('pin', 'sunS', 'roller', p.length ? 'Roll back one crossing' : 'Feel the rolling pin', () => {
    if (!p.length) return k.tellToast('The pastry is flat', 'Two handles will lift the outside ribbons.');
    p.length--;
    p.code &= (1 << p.length) - 1;
    k.bump('One fold undone', describe(braid(p.code, p.length).ends), 'spin');
  });
  function check() {
    if (distinct < 6 || ends.join('') !== '012') {
      k.sour();
      const duplicate = lines.find((line, i) => lines.indexOf(line) < i);
      return k.say([
        [
          'Pip',
          duplicate
            ? 'I’ve already got ' + duplicate + '. I’d rather have a bite I haven’t tried.'
            : 'The ends are twisted. Look how they run back to the clamps.',
        ],
      ]);
    }
    k.ask(
      'Pip',
      'Every crossing has its opposite. Do we take the ends off the rollers?',
      [['bake', 'Lay it over the pie']],
      () => {
        k.serve(p.code, 3, [
          ['Pip', 'Wait. Hold the other end. Just like that. Can you reach the first bite from there?'],
          ['Dot', 'I can’t. Not if I’m holding the dish level.'],
          ['Pip', 'Gran used to say she’d eat after us. Uncle says it too. I’ve never seen him eat the pie hot.'],
          [
            'Dot',
            'He’ll be at the first stump table in Rat Park, rehearsing his little speech about the last piece. Go play him for it.',
          ],
        ]);
      },
      'Leave it in the frame',
    );
  }
}
export const baking = [butter, skillet, portion, plait];
export const bakeNotes = [
  ({ style, salt }) => [
    'We balanced the old moulds with ' + style + ' beside the stem. It took ' + salt + ' swaps.',
    'Different depths in the same dish. A lever reached one place at the table.',
  ],
  ({ grade, salt }) => [
    [
      '',
      'We made a crumble out of the burnt crust.',
      'We served the practice bake one mark off.',
      'Six snaps, four bubbles, two sighs. We caught all three together.',
    ][grade] +
      ' The pan took ' +
      salt +
      ' moves.',
  ],
  ({ style }) => [
    'Twelve drops of sauce in ' + style + ' portions. The thimble under the table made it possible.',
  ],
  () => ['Each ribbon crossed both the others. From the handle you could turn the dish or eat the pie. Not both.'],
];

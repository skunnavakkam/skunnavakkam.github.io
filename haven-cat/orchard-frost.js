import { bit, count, flow, rows, sorts, headTrees, roots, neighbours, firstDust } from './orchard-year.js';
import { districts } from './orchard-land.js';
const A = 'Anise',
  P = 'Plover',
  M = 'Mica',
  V = 'Velvet';
const { PI, abs } = Math;

// The wood can touch on either living edge. Dead white wood in the middle
// has almost the same width as the union we want. Try another tip freely.
function cutting(k) {
  const { s, w, heard } = k;
  const turn = w.answer % 4,
    shift = w.mix % 5;
  const which = w.tool === 2 ? 2 : 4;
  const left = turn === 1 || turn === 3;
  const match = which === 2 ? turn === 1 : turn === 3;
  const offset = shift - 2;
  const seated = match && abs(offset) === (which === 2 ? 1 : 2);
  k.actor(A, 2, [12.517, 32.599, 0.019, 0.1], () => {
    if (!w.tool)
      return k.check(0, [
        [A, 'The new knife was a present from Hob. It slices very cleanly. I miss my teeth.'],
        [
          A,
          'The yellow tie is Lamplight, from the saddle. The violet one is Nightcap. Either would make an interesting guest for Red Row.',
        ],
        [A, 'Try a piece on the little root in my vice. I left it low so I can work from the floor.'],
        [A, 'You only need good contact on one side. I’ve got away with some really disgraceful grafts.'],
      ]);
    if (!heard(2))
      return k.tell([
        [A, 'On a fresh cut, there’s a wet green line just under the skin. I look along it with one eye closed.'],
      ]);
    k.tell([
      [A, 'The new tip is thinner. If you put it slap in the middle, how many of the green lines will meet?'],
    ]);
  });
  for (const [i, [x, z]] of [
    [10.984, 34.857],
    [14.973, 34.524],
  ].entries()) {
    const type = i === 0 ? 2 : 4;
    k.site(
      'tip' + i,
      2,
      [x, z, 0.816, i ? -PI / 2 : PI / 2],
      'scions',
      'Try the ' + sorts[type] + ' tip',
      () => {
        w.tool = type;
        k.say(
          [
            type === 2
              ? 'Three knife widths across. The cut slopes down to the right, towards the yellow ribbon.'
              : 'One knife width. The violet ribbon is at the high end of the sloping cut.',
            'The jaws of the vice open to take the tip. The root is five knife widths across.',
          ],
          'prune',
        );
      },
      { kind: type },
    );
  }
  k.site(
    'vice',
    2,
    [12.96, 34.341, 0.027],
    'vice',
    !w.tool ? 'Sniff the stock' : seated ? 'Bind the two cuts' : 'Try the joint',
    () => {
      w.seen |= 4;
      if (!w.tool)
        return k.say([
          'The root is still alive. Five widths of the knife, with little wet green lines just inside the bark.',
        ]);
      if (!match)
        return k.say([
          left
            ? 'The faces slope away from each other. There’s a V of daylight in between.'
            : 'The faces cross at right angles. A little curl of bark catches.',
          'The cradle turns. A rack at the other end slides it sideways.',
        ]);
      if (!seated)
        return k.say([
          offset === 0
            ? 'A wonderfully neat joint in the very middle of the cut. Both green edges hang in space.'
            : which === 2
              ? 'One green edge lies outside the bark of the root.'
              : 'Both edges are inside the root, touching only white wood.',
          [A, 'Another day and those little lines will be brown. We have all of this morning.'],
        ]);
      s.hold = which;
      k.finish(
        [
          'A thin wet line runs all the way up one edge. I squeeze out a last bubble of air and wind the strip tight.',
          [
            A,
            'It’s yours. Put it in soft earth or bind it to one of the old trees. It’ll keep in the damp end of your sling.',
          ],
          [
            A,
            'My mother used to make us drink a little water every time we watered a graft. I think it was to stop us fussing over them.',
          ],
          [P, 'Speaking of water. Our terrace is dry and Mica has a private pond by her reeds.'],
          [A, 'If you must accuse her of something, I’d go and look first.'],
        ],
        which,
        shift,
        heard(2) && w.slips < 3 ? 1 : 0,
      );
    },
    { kind: w.tool ? which : 0, turn, shift: offset, set: seated },
  );
  for (const [i, x] of [12.076, 13.85].entries()) {
    k.site(
      'screw' + i,
      2,
      [x, 34.277, 0.083],
      'knob',
      () => (i ? (k.rat ? 'Slide left one width' : 'Slide right one width') : 'Turn the cradle a quarter'),
      () => {
        if (!w.tool) return k.tell(['The jaws are empty. Two tips lie at the edges of the benches.']);
        if (!i) w.answer = (turn + 1) % 4;
        else w.mix = (shift + (k.rat ? 4 : 1)) % 5;
        w.slips = Math.min(999, w.slips + 1);
        k.toast(
          i
            ? ['Hard left', 'One width left', 'In the middle', 'One width right', 'Hard right'][w.mix % 5]
            : ['Ribbon away', 'Ribbon to the right', 'Ribbon towards me', 'Ribbon to the left'][w.answer % 4],
          i ? 'The rack moves under my paw.' : 'The free end swivels.',
          'catch',
        );
      },
      { flat: !!i },
    );
  }
  k.goal(
    'knife',
    !heard(0) && !w.tool ? 'Find Anise under the broken glass' : 'Join a living branch to a stock',
    2,
    0,
  );
  if (heard(0)) k.note('Anise wants a living join on at least one edge. The wet line is just under the bark.');
  if (w.tool)
    k.note(
      'A five-width root and a ' +
        (which === 2 ? 'three-width Lamplight' : 'one-width Nightcap') +
        ' tip. The ribbon is on the ' +
        (which === 2 ? 'low' : 'high') +
        ' side of the cut.',
    );
  if (w.tool)
    k.note(
      'The cradle is ' +
        ['facing away', 'pointing right', 'pointing towards me', 'pointing left'][turn] +
        '. The rack is ' +
        ['hard left', 'left', 'centred', 'right', 'hard right'][shift] +
        '.',
    );
}

function villain(k) {
  const { s, w, heard } = k;
  const running = flow(s).open[1] > 0;
  const tinted = !!w.tool;
  const lowCourt = heard(2) && heard(3);
  const spout = heard(4) && (heard(2) || heard(3));
  k.actor(M, 1, [13.182, 15.309, 0.018, 0.342], () => {
    if (!lowCourt && !spout)
      return k.check(0, [
        [M, 'Good. A witness. Plover believes I have piped the terrace into my bathroom.'],
        [
          M,
          'Can you tell where the water comes from? I’ve got a handful of red husks at the head of the spill. They float for miles.',
        ],
        [
          M,
          'Mind the two mouths. The little one under the reeds and the one behind it go in different directions.',
        ],
      ]);
    k.ask(
      M,
      'The reed spring slips through before the gates. We could line the bank and put another measure through the spill. Or keep a trickle here when the gate is shut.',
      [
        ['keep', 'Keep water in the reeds'],
        ['line', 'Line the bank for more control'],
      ],
      (id) => {
        const keep = id === 'keep';
        s.spring = keep ? s.spring | 1 : s.spring & 6;
        k.finish(
          [
            [
              M,
              keep
                ? 'A little damp corner for our neighbours. The roots on the terrace reach here even in a dry summer.'
                : 'It’s a good tight seam. Even I couldn’t steal a drop out of that.',
            ],
            [P, 'I’d like it to be known that I thought you were taking baths.'],
            [M, 'I was taking baths.'],
            [P, 'Oh. Good.'],
            [M, 'We should set the other boards before the sap starts moving. I’ll meet you at the spill.'],
          ],
          keep ? 1 : 2,
          spout ? 2 : 1,
          lowCourt && spout ? 1 : 0,
        );
      },
    );
  });
  k.site(
    'husks',
    1,
    [33.88, 8.891, 0.034, -0.463],
    'husks',
    tinted ? 'Watch the red husks' : 'Scatter the red husks',
    () => {
      w.tool = 1;
      k.say(
        [
          'A fan of red floats against all four boards. Some catches in the stonework. The rest goes out wherever there’s water.',
        ],
        'water',
      );
    },
    { set: tinted },
  );
  k.site(
    'outlet',
    1,
    [10.696, 14.793, 0.223],
    'outlet',
    'Study the mouth of the reed bed',
    () => {
      if (!tinted)
        return k.check(1, [
          'Water seeps from a narrow slit under the stone. There’s another, bigger stone a little to the left.',
        ]);
      const line = running
        ? 'The terrace board is up. There’s a red tongue in the big channel. Clear water underneath.'
        : 'The terrace board is down. Red husks stranded in the big channel. A steady trickle still comes out below it.';
      k.check(
        running ? 2 : 3,
        [
          line,
          lowCourt || heard(running ? 3 : 2)
            ? 'The little stream stays clear either way.'
            : 'A little strand of moss separates the two streams.',
        ],
        'water',
      );
    },
    { wet: running, set: tinted },
  );
  k.site('pipe', 1, [10.438, 13.077, 0.046, PI], 'cavity', 'Feel behind the reeds', () => {
    if (!k.rat && !k.wet)
      return k.tell(['The channel is much too small. The only part I can reach is a tuft of moss.']);
    k.check(4, [
      k.rat
        ? 'I can follow the seam right back under the boards. It goes in above them.'
        : 'My wet paw leaves the same red mud here as the far end of the pond.',
      'The small spring is fed from above the spill. Whatever Mica takes is gone before we can adjust a gate.',
    ]);
  });
  k.actor(P, 1, [27.191, 10.329, 0.015, 0.424], () => {
    k.check(5, [
      [P, 'The terrace gate is the second one. You can read the rows above each board.'],
      [P, 'I walked from the cold end of the bridge to the deep end and there wasn’t one drop left at the mill.'],
      [P, 'I may have to revise what I mean by “the deep end”.'],
    ]);
  });
  if (!heard(0) || lowCourt || spout)
    k.goal('mica', lowCourt || spout ? 'Settle the question of the reeds' : 'Hear Mica’s side of the story', 1, 3);
  else if (!tinted) k.goal('up', 'Find a way to trace the spring', 1, 1);
  else {
    k.goal('reed', 'Find out what feeds the reed bed', 1, 3);
    if (heard(2) || heard(3)) k.goal('test', 'Try the flow under different conditions', 1, 1);
  }
  if (heard(0)) k.note('Plover thinks Mica draws water off the terrace. Red husks float from the upper spill.');
  if (tinted) k.note('Each board keeps its own opening. The little floats at the bottom show actual flow.');
  if (heard(2)) k.note('Gate up. Red on top, clear below.');
  if (heard(3)) k.note('Gate down. The lower seam still ran clear.');
  if (heard(4)) k.note('The small spring runs under the spill. The cut starts above the boards.');
}

export function winterNeed(s) {
  const { wet, left } = flow(s);
  return left > 0 && wet.every((n, i) => n >= [2, 1, 1, 2][i]);
}
function spill(k) {
  const { s, w } = k;
  const { wet, left, open, available } = flow(s);
  const ready = winterNeed(s);
  k.actor(M, 1, [30.031, 10.281, 0.013, -2.71], () => {
    if (!w.promise)
      return k.ask(
        M,
        'The spring gives us ' +
          available +
          ' measures. I say we can give Red and High Row two each, one to each bank, and still spare a measure for the pond.',
        [
          ['bet', 'Stake a whisker on it'],
          ['reserve', 'See the floats first'],
        ],
        (id) => {
          w.promise = id === 'bet' ? 1 : 2;
          k.say([
            [
              M,
              'The gates fill from the bottom. The leftmost notch fills first if several are level. Only what’s left spills into the pond.',
            ],
            [
              M,
              bit(s.spring, 0)
                ? 'Don’t forget your secret bath. If the terrace gate’s shut, the spring keeps those roots wet.'
                : 'You made us a very fine seventh measure.',
            ],
            [
              M,
              'Big paws lift, small paws lower. You can also go all the way round. I had a long argument about that.',
            ],
          ]);
        },
      );
    if (!ready) {
      const dry = wet.map((n, i) => (n < [2, 1, 1, 2][i] ? rows[i] : '')).filter(Boolean);
      return k.tell([
        [
          M,
          dry.length
            ? 'Still thirsty. I can hear it from ' + dry.join(' and ') + '.'
            : 'All the roots are drinking. Our pond is empty. The frogs have specific feelings about that.',
        ],
        [M, info],
      ]);
    }
    k.finish(
      [
        [M, 'Each root gets a drink. We still have a measure for the pond.'],
        [
          M,
          w.promise === 1
            ? 'I am a gopher of my word. This is my second-longest whisker.'
            : 'I’m going to stop betting against you. In fact I think I shall charge admission.',
        ],
        [
          M,
          'While the ground is soft I could take down that crooked old snag on Lark Bank. Take a weight off the slope.',
        ],
        'Something small and very loud goes past my ear.',
        ['A voice', 'Excuse me. That’s a house.'],
      ],
      w.promise,
      open.reduce((v, n, i) => v | (n << (2 * i)), 0),
      w.promise === 1 ? 1 : 0,
    );
  });
  const info = 'Red and High Row want two each, the bank and terrace want one. Leave at least one for the pond.';
  k.goal(
    'spring',
    !w.promise
      ? 'Price a drink with Mica'
      : ready
        ? 'Show Mica what the gates can do'
        : 'Share the spring and keep the pond',
    1,
    1,
  );
  if (w.promise) {
    k.note(info);
    k.note('Right now the roots have ' + wet.join(', ') + '. The pond gets ' + left + '.');
    k.note(
      'The gates fill the lowest notches before the higher ones, from left to right. Big paws lift a board, little paws lower it.',
    );
    if (bit(s.spring, 0)) k.note('Mica’s seep keeps the terrace alive when its board is down.');
  }
}

function lodgers(k) {
  const { s, w, heard } = k;
  const rattle = bit(w.open, 0),
    rustle = bit(w.open, 1);
  const unlocked = rattle && rustle;
  const ask = () => {
    if (!unlocked)
      return k.check(0, [
        [
          V,
          'Velvet. Carpenter. My eldest lives in this branch. My youngest in the next. They have a great deal to say to one another.',
        ],
        [
          V,
          'Mica wants to saw it up. She hasn’t thought about what happens when she gets to the middle of somebody’s bedroom.',
        ],
        [
          V,
          'A live chamber answers twice. The empty ones answer once. I need a blank on each side of the family. Tap the row.',
        ],
      ]);
    k.ask(
      V,
      'You’ve marked both cuts. I can move the whole family into the roof above Red Row. Or leave the house here on the bank.',
      [
        ['stay', 'Keep the crooked snag'],
        ['move', 'Move the intact chambers'],
      ],
      (id) => {
        const stayed = id === 'stay';
        s.dead = stayed ? 1 : 2;
        if (!stayed) s.refuge |= 1;

        k.finish(
          [
            [
              V,
              stayed
                ? 'Good. Each little one can come out where she went in.'
                : 'Red Row! The first time any of us has ever owned a piece of real estate down there.',
            ],
            [
              V,
              'I have two reed bundles to let on the other rows. Mount them on the little hooks. You can take them down again.',
            ],
            [M, 'A house with no back door.'],
            [V, 'A house with as many back doors as we please. We are quite literally carpenters.'],
            [M, 'You could help with the ice in Bee Hollow. That’s got no door at all.'],
          ],
          stayed ? 1 : 2,
          w.proof,
          count(w.proof) === 5 ? 1 : 0,
        );
      },
    );
  };
  k.actor(V, 2, [21.846, 21.62, 0.481, -0.314], ask);
  const sounds = [
    'A single hollow rattle. A spider pulls in two legs.',
    'Two answering knocks. Dust trembles on the edge.',
    'A knock. Then another. The fibres shift.',
    'Twice. A tiny curl of wood comes out.',
    'One dry rustle. No movement under the bark.',
  ];
  const spots = [19.684, 20.271, 20.996, 21.633, 22.362];
  for (const [i, x] of spots.entries()) {
    const edge = i === 0 || i === 4;
    const marked = edge && bit(w.open, i === 0 ? 0 : 1);
    k.site(
      'tap' + i,
      2,
      [x, 21.019, 0.234],
      'peg',
      () => (!bit(w.proof, i) ? 'Tap the chamber' : marked ? 'Look at the cut mark' : 'Score the outer bark'),
      () => {
        if (!bit(w.proof, i)) {
          w.proof |= 1 << i;
          k.say([sounds[i]], 'catch');
          return;
        }
        if (!edge)
          return k.tell(['Someone inside pushes my claw back out.', [V, 'Location, location, location.']]);
        const j = i === 0 ? 0 : 1;
        const next = i === 0 ? 1 : 3;
        if (!bit(w.proof, next)) return k.tell(['It’s hollow here. I can’t tell how close I am to a bedroom.']);
        if (marked) return k.tell(['A thin line on the quiet side of the chamber.']);
        w.open |= 1 << j;
        k.toast(
          'One quiet cut',
          w.open === 3 ? 'The living wood can move in one piece.' : 'A safe place to separate the rooms.',
          'prune',
        );
      },
      { seen: bit(w.proof, i), set: marked, radius: 0.692 },
    );
  }
  k.contact('tap2', () => {
    w.proof |= 14;
    k.say(
      [
        [V, 'That was loud.'],
        'Three separate answers from the middle chambers. Both ends of the branch are still.',
      ],
      'catch',
    );
  });
  if (!heard(0) || unlocked)
    k.goal('family', unlocked ? 'Agree on a home with Velvet' : 'Meet the voice in the snag', 2, 3);
  else k.goal('rooms', 'Find safe cuts round the occupied rooms', 2, 3);
  if (heard(0))
    k.note(
      'Velvet counts two knocks for a bedroom, one for an empty chamber. A cut needs quiet on one side and a neighbour on the other.',
    );
  if (w.proof)
    k.note(
      'From the west end, ' +
        spots.map((_, i) => (bit(w.proof, i) ? (i && i < 4 ? 'two' : 'one') : '…')).join('  ·  ') +
        '.',
    );
  if (rattle || rustle)
    k.note(
      unlocked
        ? 'I marked the quiet wood on both sides.'
        : rattle
          ? 'The west cut is marked.'
          : 'The east cut is marked.',
    );
}

function frostRiver(k) {
  const { w, s, heard } = k;
  const up = bit(w.open, 0),
    down = bit(w.open, 1),
    cold = !(down && !up);
  const ready = (w.proof & 7) === 7;
  k.actor(M, 2, [37.147, 19.687, 0.011, 0.737], () => {
    if (!ready)
      return k.check(0, [
        [
          M,
          'The table up at the sand cliffs is clear. The one here has white feet. Same wood, same height off the ground.',
        ],
        [
          M,
          'Hob thinks we need a high windbreak. I’d like to see the air from here get as far as the little wood.',
        ],
        [
          M,
          'I hung a cobweb under this roof and one up there. There are two shutters here. We can give them some breath and see where it goes.',
        ],
      ]);
    k.ask(
      M,
      'I can put an outlet under the hedge all the way down to Red Row. It’ll drain both low fields. Better shelter in a dry year if we keep it whole.',
      [
        ['cut', 'Cut a low gap'],
        ['hold', 'Leave the hedge whole'],
      ],
      (id) => {
        const slit = id === 'cut';
        if (slit) s.vent |= 1;
        else s.vent &= 6;
        k.finish(
          [
            [
              M,
              slit
                ? 'Two cold fields with somewhere to drain. If the summer comes down hard, it’ll find that gap too.'
                : 'The summer wind can’t come up the bank. A raised screen by the trees can still let the frost down.',
            ],
            [V, 'How good to be a bee and not have to think about the weather.'],
            'Velvet has wrapped herself in a cobweb.',
            [
              V,
              'Take a look at the screens. Rolled tight, all the way down, or standing up on their toes. A high tree wants a coat. A low one wants to breathe.',
            ],
            [
              A,
              'Plover’s making book on the first blossom, by the sea seat. I’m down for the tree nearest my mother’s nest.',
            ],
          ],
          slit ? 1 : 2,
          w.open,
        );
      },
    );
  });
  k.site(
    'highweb',
    2,
    [11.531, 11.898, 0.062],
    'web',
    'Touch the web above the cliff',
    () => {
      w.proof |= 1;
      k.say([
        'Dry even at the bottom. The morning air tugs it away from the sand. There’s a little river of frost in the grass below me.',
      ]);
    },
    { ice: false },
  );
  k.site(
    'lowweb',
    2,
    [39, 18.568, 0.178],
    'web',
    () => (k.rat ? 'Breathe along the grass' : 'Breathe on the web'),
    () => {
      const grit = k.rat
        ? 'My whiskers catch frost just above the grass.'
        : 'The top half is dry. The bottom half sparkles.';
      if (cold) {
        w.proof |= 2;
        k.say(
          [
            grit,
            down
              ? 'The cloud moves out on the low side. A new one pours in just as quickly under the high side.'
              : up
                ? 'A cloud gathers at the bottom and turns back on itself. More comes in from uphill.'
                : 'My breath sinks to my paws and stays there. I can draw in it.',
          ],
          'straw',
        );
      } else {
        w.proof |= 4;
        k.say(
          [
            'The oldest frost falls off the lower silk. A cold little river winds away downhill, towards the wood.',
          ],
          'straw',
        );
      }
    },
    { ice: cold, flow: down },
  );
  for (const i of [0, 1]) {
    const raised = i ? down : up;
    k.site(
      'drain' + i,
      2,
      [37.786 + i * 2.407, 19.136, 0.033],
      'shutter',
      (raised ? 'Lower the ' : 'Lift the ') + (i ? 'downhill' : 'uphill') + ' shutter',
      () => {
        w.open ^= 1 << i;
        k.toast(
          i ? 'Towards the wood' : 'Towards the cliffs',
          raised ? 'The edge touches the ground.' : 'There’s a gap at the roots.',
          'turnscreen',
        );
      },
      { open: raised },
    );
  }
  if (!heard(0) || ready)
    k.goal('grit', ready ? 'Decide what to do with the hedge' : 'Look into the ice at Bee Hollow', 2, 1);
  else {
    if (!bit(w.proof, 0)) k.goal('high', 'Try the cobweb at the cliffs', 2, 2);
    if (!(w.proof & 2) || !(w.proof & 4)) k.goal('air', 'Find what holds the cold in the hollow', 2, 1);
  }
  if (w.proof & 1) k.note('The high cobweb over the sand was dry.');
  if (w.proof & 2) k.note('Down in the hollow only the bottom of the web had ice in it.');
  if (w.proof & 4) k.note('The web dried when air could leave without more coming in from uphill.');
  if (heard(0))
    k.note(
      'The shutter by the cliffs is ' +
        (up ? 'up' : 'down') +
        '. The one towards the wood is ' +
        (down ? 'up' : 'down') +
        '.',
    );
}

function wager(k) {
  const { w, s, heard } = k;
  const canBuzz = !!(s.strips || s.graft.some(Boolean) || s.cuts.some(Boolean));
  const chosen = w.promise >= 1 && w.promise <= 4 ? w.promise - 1 : -1;
  k.actor(P, 3, [42.529, 8.152, 0.487, 0.306], () => {
    if (!heard(0))
      return k.check(0, [
        [P, 'People keep saying first blossom. I mean the first visitor with pollen from a different tree.'],
        [P, 'The blossom bowls are beside the trees. Your button goes in one of them.'],
        [
          P,
          'We can change the odds. Three strips of flowering turf, each long enough to join two rows, and two spare beds for bees.',
        ],
        [
          P,
          'The strips start at the paths. The steepest tracks are all bare rock. On the rest you’ll find a yellow flower in a peg.',
        ],
        [
          P,
          'Or persuade a branch to come and live with its neighbour. I don’t mind. I like a wager with a bit of cheating in it.',
        ],
      ]);
    if (chosen < 0 || !canBuzz)
      return k.tell([
        [
          P,
          chosen < 0
            ? 'A blue button in the bowl by the tree. I’m paying good odds on High Row.'
            : 'Show me one patch of turf in flower, or two sorts of bud on the same ground. Then I’ll believe it.',
        ],
      ]);
    k.ask(
      P,
      'We’ve got a live bet on ' + rows[chosen] + '. Stay until the buds break?',
      [['spring', 'Wait for the first blossom']],
      () => {
        s.legacy = chosen + 1;
        k.finish(
          [
            [P, 'I’ll meet you in the winter garden. There’s a marvellous view through the missing panes.'],
            'Hob has sent up a parcel. Four little cloth bags with drawstrings short enough for a jay to tie.',
            [A, 'He used to sit on his tail and watch me struggle with those things for hours.'],
            [A, 'Every morning I found the strings a little shorter.'],
            [
              'Spring',
              'One tree goes first, then another. The hill is full of the sound of paper being unfolded.',
            ],
          ],
          chosen + 1,
          firstDust(s),
        );
      },
      'Leave the bet open',
    );
  });
  for (const [i, [x, z]] of headTrees.entries()) {
    const is = chosen === i;
    const season = ['narrow red petals', 'green edges', 'blue anthers', 'golden centres'][i];
    k.site(
      'bowl' + i,
      i,
      [x - 0.893, z + 0.963, 0.049],
      'wager',
      is ? 'Examine my button' : 'Bet on the ' + sorts[roots[i]],
      () => {
        w.promise = i + 1;
        const path = neighbours(s, i).map((n) => districts[n]);
        k.say(
          [
            'One blue button in the bowl below the ' + season + '.',
            path.length
              ? 'Flowers all the way to ' + path.join(' and ') + '.'
              : 'Only bare tracks around this tree.',
            s.graft[i]
              ? 'The ' + sorts[s.graft[i]] + ' graft has a fat spring bud.'
              : 'The old scar is closed and dry.',
          ],
          'plant',
        );
      },
      { kind: roots[i], set: is },
    );
  }
  if (!heard(0) || (chosen >= 0 && canBuzz))
    k.goal('price', heard(0) ? 'Settle in with Plover for spring' : 'Find Plover by the sea seat', 3, 5);
  else {
    if (chosen < 0)
      k.goal('bowl', 'Pick a tree for the first visitor', s.district, [2, 5, 5, 1][s.district], 6.71);
    if (!canBuzz) k.goal('odds', 'Give the visitors a route or a second tree', s.district, [26, 26], 13.4);
  }
  if (heard(0))
    k.note(
      'A blue button says which row will have the first visit with pollen from another tree. The season turns only when we agree.',
    );
  if (chosen >= 0) k.note('My button is in ' + rows[chosen] + '.');
  if (heard(0))
    k.note(
      'Velvet has two bundles of reeds. Three strips of flowering turf can join the rows by the gentler tracks.',
    );
}
export const frost = [
  {
    play: cutting,
    past: (r) =>
      'I lined up a living edge and saved a ' +
      sorts[r.out === 2 ? 2 : 4] +
      ' tip. Anyone with a rooted tip can try a graft or make a new tree.',
  },
  {
    play: villain,
    past: (r) =>
      r.out === 1
        ? 'I left Mica’s spring running. It feeds the reeds and the terrace roots when their gate is shut.'
        : 'We lined the bank so the seep goes through the spill. Mica kept an old bathtub.',
  },
  {
    play: spill,
    past: () => [
      'Low notches fill first, from left to right. A cat raises the gates. A rat lowers them.',
      'Red Row and High Row took two measures each. The other two rows took one apiece. We kept a measure for the frogs.',
    ],
  },
  {
    play: lodgers,
    past: (r) =>
      r.out === 1
        ? 'Velvet’s neighbours still sleep in the snag. Two free bundles of reeds can take new lodgers.'
        : 'The carpenter bees moved into the roof at Red Row. Two more reed bundles can go anywhere.',
  },
  {
    play: frostRiver,
    past: (r) => [
      r.out === 1
        ? 'We opened the low hedge. The frost can drain, but the summer wind has a way in.'
        : 'We kept the hedge intact to stop the summer wind.',
      'Red Row and Lark Bank are low. A raised screen lets cold drain. The two high rows want shelter.',
    ],
  },
  {
    play: wager,
    past: (r) =>
      'I staked a button on ' + (rows[r.out - 1] ?? 'the hill') + '. Flowers and grafts affect the odds.',
  },
];

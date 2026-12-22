import { bit, count, names, beds } from './orchard-year.js';
import { districts } from './orchard-land.js';
const { PI } = Math;
const A = 'Anise',
  P = 'Plover',
  M = 'Mica',
  H = 'Hob';

function crate(k) {
  const { w, heard } = k;
  const plate = [12, 35.68, 0.072];
  const lift = () => {
    if (w.tool) return k.tell(['The iron is under strain. The gap underneath stays open.']);
    if (k.rat) return k.check(2, ['I can reach the strap from here. The footboard hasn’t moved an inch.']);
    if (!k.near(0, 12, 35.68, 0.468))
      return k.check(1, ['The plate tips under my toes. The other end of the bar lifts a little.']);
    w.tool = 1;
    k.say(
      [
        'I sink onto my haunches. A latch catches under my tail.',
        [P, 'Finally. I can breathe. My shoulder strap’s still in there.'],
      ],
      'catch',
    );
  };
  k.actor(A, 0, [11.22, 38.35, 0.031, 0.74], () => {
    k.check(0, [
      [A, 'Good. Something is squeaking.'],
      [P, 'Nothing good about it.'],
      [A, 'Plover! I thought you’d run ahead.'],
      [P, 'The little cart got too far downhill. I stopped it with my shoulder.'],
      [A, 'Get the weight off that iron bar. I can’t do it. I weigh less than an apple.'],
    ]);
  });
  k.site('plate', 0, plate, 'plate', w.tool ? 'Test the latch' : 'Lean on the footboard', lift, { down: w.tool });
  k.site(
    'strap',
    0,
    [12.772, 35.174, 0.121, -0.36],
    'harness',
    () => (!w.tool ? 'Look under the axle' : k.rat ? 'Slip the strap off' : 'Tug at the strap'),
    () => {
      if (!w.tool)
        return k.check(1, [[P, 'Easy! The handle’s caught the leather. Try the other end of the bar.']]);
      if (w.tool === 1 && !k.rat)
        return k.check(2, [
          'My paw won’t fit through. The square hole is exactly the size of an ear.',
          [P, 'Some of us have very big ears.'],
        ]);
      k.finish(
        [
          [P, 'Out. Thank you. I’m going to sit on my ears for a moment.'],
          [A, 'Why ever did you bring the cart?'],
          [P, 'To take your apples to school.'],
          [A, 'That’s the whole crop, by your paw.'],
          [P, 'That’s ridiculous. The press still smells of cider. Come up and have a sniff.'],
        ],
        w.tool === 2 ? 2 : 1,
      );
    },
    { down: w.tool, radius: 0.81 },
  );
  k.contact('plate', () => {
    if (k.rat || !k.near(0, 12, 35.68, 0.51)) return;
    if (w.tool === 2) return;
    w.tool = 2;
    k.say(
      [
        [A, 'Right. Hold it there.'],
        'Anise wedges her acorn under the bar and lifts the far end with her beak.',
        [A, 'It’s up over the pin. Pull the whole strap out.'],
      ],
      'catch',
    );
  });
  if (!heard(1) && !w.tool)
    k.trigger(
      0,
      12,
      35.68,
      0.432,
      () => !k.rat,
      () => {
        w.seen |= 2;
        k.toast('The iron gives', 'The cart lifts a finger’s width.', 'catch');
      },
    );
  k.goal(
    'axle',
    w.tool
      ? 'Free Plover’s shoulder strap'
      : heard(0) || heard(1)
        ? 'Get the weight off Plover'
        : 'Who else rode up?',
    0,
    [12, 36.98],
    3.769,
  );
  if (heard(0)) k.note('Plover stopped a little cart with her shoulder. The footboard moves the axle.');
  if (w.tool)
    k.note(
      w.tool === 2 ? 'Anise lifted the strap over the pin.' : 'The brake is latched. Only the strap is caught.',
    );
}
function scent(k) {
  const { w, heard } = k;
  function jug() {
    k.check(0, [
      [P, 'My uncle says you can tell how long ago they pressed the fruit from how far away you can smell it.'],
      [P, 'I can smell that jug all the way from the lift.'],
      'The stone is dark under it. There’s a cold ring of sugar right up at the lip.',
    ]);
  }
  k.actor(P, 0, [14.43, 16.87, 0.062, 0.96], () => {
    if (!w.promise)
      return k.ask(
        P,
        'I’ll stake a button that they made cider this week. Care to bet?',
        [
          ['old', 'Take her bet'],
          ['share', 'Keep the button'],
        ],
        (id) => {
          w.promise = id === 'old' ? 1 : 2;
          k.say([
            [P, 'Here’s a bit of windfall to press. We can compare it with what’s in the jug.'],
            [P, 'Give the plate some weight, or try the pull cord. The tray’s at the front.'],
          ]);
        },
      );
    if (!heard(0) || !heard(1) || !heard(2))
      return k.tell([
        [P, 'Try the juice beside the jug. There’s a different smell on the tray under the press too.'],
      ]);
    k.finish(
      [
        [P, 'The watery one has apple in it. The strong one smells of the barrel staves.'],
        [P, 'Oh. If you put last year’s barrel on new straw you get two different smells.'],
        w.promise === 1
          ? [P, 'You win. I quite liked that button.']
          : [P, 'I’m very glad you didn’t take my button.'],
        [A, 'No brown pips, either. Look at all the little empty pockets.'],
        [P, 'Hob will want to see this. He’s in the green-roofed cottage. Don’t let him get up.'],
      ],
      w.promise,
      0,
      w.promise === 1 ? 1 : 0,
    );
  });
  k.site('jug', 0, [18.138, 15.835, 0.058, 0.27], 'flagon', 'Sniff the cider jug', jug);
  k.site(
    'cord',
    0,
    [16.951, 14.64, 0.159, 0.42],
    'cord',
    () => (w.tool ? 'Look at the cord' : 'Draw the press down'),
    () => {
      if (!w.promise) return k.tell(['A loose cord. Nothing in the press.']);
      if (w.tool) return k.tell(['The screw has come to a stop. A little river of juice runs down the side.']);
      if (!k.rat)
        return k.tell(['The cord runs through a very small eye. The plate above it wobbles under my paw.']);
      w.tool = 2;
      k.toast('The screw turns', 'A dribble runs into the tray.', 'catch');
    },
  );
  k.site(
    'screw',
    0,
    [16, 14.821, 0.649],
    'press',
    () => (w.tool ? 'Smell the new juice' : 'Lean on the plate'),
    () => {
      if (!w.promise) return k.tell(['The teeth of the press are dry.']);
      if (!w.tool && k.rat) return k.tell(['All my weight amounts to one squeak.']);
      if (!w.tool) {
        w.tool = 1;
        k.toast('A bright drop', 'There are empty little pockets where the pips ought to be.', 'catch');
        return;
      }
      k.check(1, ['The juice is almost clear. I have to put my nose in it to smell the fruit.']);
    },
  );
  k.site(
    'tray',
    0,
    [15.388, 14.731, 0.061],
    'tray',
    'Check under the table',
    () => {
      if (!w.tool) return k.tell(['No fresh drips here. Just a narrow fringe of hard, black sugar.']);
      if (!k.rat && !k.near(0, 15.388, 14.731, 0.372))
        return k.tell(['A layer of grit just under the board. I can’t smell it from out here.']);
      k.check(2, [
        'A neat hole in the dry sugar where this morning’s drop landed. The whole rest of the tray smells of old cider.',
        [P, 'And still no seeds.'],
      ]);
    },
    { radius: 0.684 },
  );
  if (!w.promise) k.goal('press', 'Meet Plover by the cider press', 0, 1);
  else if (heard(0) && heard(1) && heard(2)) k.goal('settle', 'Settle things with Plover', 0, 1);
  else k.goal('scent', 'Find out how old the cider is', 0, 1);
  if (w.promise) k.note('Plover put a small windfall on the press. She thinks the cider was made this week.');
  if (heard(0)) k.note('The jug smelled strong. A skin of sugar had formed on the lip.');
  if (heard(1)) k.note('Our juice barely smelled of apples. The fruit had no developed pips.');
  if (heard(2)) k.note('The old sugar under the press had dried hard, even where the new drop fell.');
}
function walk(k) {
  const { w, heard } = k;
  k.actor(H, 0, [31.604, 33.266, 0.127, -2.56], () => {
    if (!heard(0))
      return k.check(0, [
        [H, 'How many?'],
        ['You', 'One and a bit.'],
        [H, 'I was afraid of that. I’ve told Mica she can take out the middle row.'],
        [A, 'You what?'],
        [
          H,
          'I want a road to the spring that a loaded cart can get up. And back down, which I think people rather overlook.',
        ],
        'He puts a wrapped foot back under the bench.',
        [H, 'My claws won’t hold a slope any more. They would like me to sit down here and drink from a cup.'],
        [H, 'Plover has a fine new harness in the wagon east of here. See if she can actually get it off.'],
      ]);
    if (!(w.open & 1) || !(w.open & 2))
      return k.tell([
        [H, 'The shoulder loops on that harness have two buckles. Pulling on the wrong one can be very exciting.'],
      ]);
    k.finish(
      [
        [H, 'The new buckle goes on the front, then. Good. I should like to pull my own release if I need to.'],
        [H, 'At the saddle there are three old paths to the spring seat. Mica has room to work on just one.'],
        [A, 'There are fruit trees on the straightest one. You don’t cut those over a bad year.'],
        [H, 'No. You cut them because a bad road can last a lifetime. Go see for yourself.'],
      ],
      w.promise === 2 ? 2 : 1,
      w.count,
    );
  });
  k.actor(P, 0, [43.977, 34.375, 0.017, -0.54], () => {
    k.check(1, [
      [P, 'See the white thread? It goes around the shoulder and back through one of these loops.'],
      [P, 'The longer it gets on one side, the tighter it pulls on the other.'],
      [P, 'If both loops stay free when I sit down, we can move. Don’t try this on me. Use the sack.'],
    ]);
  });
  const loop = (i, name, at) => {
    k.site(
      'loop' + i,
      0,
      at,
      'loop',
      'Test the ' + name + ' buckle',
      () => {
        w.count = Math.min(255, w.count + 1);
        const old = w.mix;
        if ((i === 0 && k.rat) || (i === 1 && !k.rat)) {
          w.mix = i + 1;
          k.toast(
            'Slack in the ' + name + ' loop',
            old && old !== i + 1 ? 'The other side has shortened.' : 'It slides one way freely.',
            'catch',
          );
        } else if (w.mix === 2 - i) {
          w.open |= 1 << (1 - i);
          w.mix = 0;
          k.toast(
            'The ' + (i ? 'left' : 'right') + ' loop drops free',
            w.open === 3 ? 'Nothing tightens when I sit on the sack.' : 'Now the weight hangs on the other side.',
            'catch',
          );
        } else
          k.check(i + 2, [
            i
              ? 'The little knot slips between my teeth. It isn’t holding anything at the moment.'
              : 'My paw weighs down the lever. The thread goes slack on the far side.',
          ]);
      },
      { reverse: !!i, set: bit(w.open, i), held: w.mix === i + 1 },
    );
  };
  loop(0, 'left', [44.411, 35.229, 0.146, -1.219]);
  loop(1, 'right', [45.611, 35.218, 0.146, 1.012]);
  k.site('sack', 0, [45, 35.144, 0.184, PI], 'sack', 'Sit on the test sack', () => {
    if (w.open === 3) return k.check(4, ['Both loops lie flat. I could get up without using my teeth.']);
    w.promise = 2;
    k.say([
      'The free end catches against the other buckle. I’d have to hold it under tension to undo that side.',
      [P, 'I can hold the pin if you call. I can’t do anything useful with the part inside the loop.'],
    ]);
  });
  k.contact('sack', () => {
    if (!w.promise || !w.mix) return;
    w.open |= 1 << (w.mix - 1);
    w.mix = 0;
    k.say([[P, 'I’ve got the pin. Now that side comes off.']], 'catch');
  });
  if (!heard(0)) k.goal('short', 'Meet Hob at his porch', 0, 3);
  else if (w.open !== 3) k.goal('loop', 'Free both loops on the wagon harness', 0, 5);
  else k.goal('trip', 'Tell Hob about the buckles', 0, 3);
  if (heard(0))
    k.note('Hob wants an accessible path to the high spring. The wagon beside his porch carries a test harness.');
  if (heard(1))
    k.note('The buckles are connected. With one loop slack, the pin on the opposite side takes the weight.');
  if (w.promise) k.note('Plover offered to hold a pin if I call from the sack.');
  if (w.open)
    k.note(
      w.open === 3
        ? 'Both loops lie flat.'
        : bit(w.open, 0)
          ? 'The left shoulder is free.'
          : 'The right shoulder is free.',
    );
}

export const tests = [
  [11, 24.52],
  [28, 25.192],
  [45, 23.4],
];
function roads(k) {
  const { w } = k;
  const chosen = count(w.proof);
  k.actor(P, 3, [29.451, 37.294, 0.094, 2.782], () => {
    if (chosen < 2)
      return k.check(0, [
        [
          P,
          'Mica says the high road through the middle is the only one straight enough. I’m a great admirer of going round things.',
        ],
        [P, 'Try my cart. It won’t run away on you. I took the belts off.'],
        [P, 'I want two honest trials on different passes. You can come round from either side.'],
      ]);
    k.finish(
      [
        [P, 'One road turns, one narrows, one goes to pieces in the rain. I can work with that.'],
        [M, 'I like the straight one. And I’ve measured it. The axle clears with three whiskers to spare.'],
        [A, 'My family has tended those trees since before you had any whiskers.'],
        [M, 'And they all stop bearing on exactly the same day?'],
        [A, 'The old Russets down at Windfall have six different parents. Ask them.'],
      ],
      w.promise || 1,
      w.proof,
      chosen === 3 ? 1 : 0,
    );
  });
  k.site(
    'cart',
    3,
    [28, 36, 0.091, PI],
    'cart',
    () => (w.tool ? 'Park the cart' : 'Slip into the traces'),
    () => {
      w.tool = w.tool ? 0 : 1;
      k.toast(
        w.tool ? 'The little cart follows' : 'Back on the turntable',
        w.tool ? 'No load, just a chalk rim on each wheel.' : 'The wheels leave two pale arcs.',
        'roll',
      );
    },
    { follow: !!w.tool, radial: true, radius: 1.193 },
  );
  for (const [i, [x, z]] of tests.entries()) {
    const inspect = () => {
      if (!w.tool)
        return k.tell([[P, 'The wheel marks ought to start here. Bring the little cart from the turntable.']]);
      if (bit(w.proof, i)) return k.tell(['Two tracks on the stone. This empty crossing was counted.']);
      w.proof |= 1 << i;
      w.promise ||= i + 1;
      k.say(
        [
          [
            'The near wheel runs almost level. The far one peels a strip of wet moss off the edge.',
            'Three whiskers of daylight on either side of the axle. The branches hang out over the seat.',
            'The tracks cross on the turn. A long handle hits the outer post before the wheels have come round.',
          ][i],
          [
            P,
            [
              'Fine when it’s dry. I’d like to know what those boards feel like after rain.',
              'Beautiful. Unless you’re taller than an empty seat.',
              'The driver has to go backwards for part of that. I quite like going backwards.',
            ][i],
          ],
        ],
        'roll',
      );
    };
    k.site('road' + i, 3, [x + (i === 0 ? 0.578 : 0.326), z, 0.122], 'chalk', 'Read the wheel marks', inspect, {
      seen: bit(w.proof, i),
    });
    if (w.tool && !bit(w.proof, i)) k.trigger(3, x, z, 1.487, () => true, inspect);
  }
  if (chosen < 2 && !w.tool) k.goal('wheel', 'Try Plover’s cart on the turntable', 3, 0);
  else if (chosen < 2) k.goal('road', 'Test two different passes', 3, 3, 16.6);
  else k.goal('meet', 'Compare wheel marks with Plover', 3, 0);
  k.note('The three tracks climb from the turntable at the south end of the saddle.');
  for (let i = 0; i < 3; i++)
    if (bit(w.proof, i))
      k.note(
        names[i] +
          [
            ' is nearly level. The outer wheel ran over moss.',
            ' has little room above the passenger.',
            ' needs a reversing turn.',
          ][i],
      );
}
const collars = [
  [33, 9],
  [37, 9],
  [41, 9],
  [33, 15],
  [37, 15],
  [41, 15],
];
const stock = ['round', 'heart-shaped', 'split', 'split', 'round', 'heart-shaped'];
function sisters(k) {
  const { w } = k;
  const complete = w.pins
    .slice(0, 6)
    .map((n, i) => (n === 3 ? i : -1))
    .filter((i) => i >= 0);
  const known = new Set(complete.map((i) => stock[i]));
  k.actor(A, 0, [35.79, 11.54, 0.025, -0.647], () => {
    if (known.size < 2)
      return k.check(0, [
        [A, 'The nursery marked each youngster. The stamp is down on the root.'],
        [A, 'The red ribbon is over the join. Smell those buds. Try two trees with different stamps.'],
        [A, 'If I owe Mica an apology, I want it to be a very exact one.'],
      ]);
    k.finish(
      [
        ['You', 'Different roots. The exact same cinnamon bud. Even the little double notch.'],
        [A, 'We had one exceptional tree. Everybody wanted a piece of it.'],
        [M, 'I thought I saw the mark of your old grafting knife.'],
        [
          A,
          'Then I owe you an apology. Six trees, possibly one sweetheart. Have you ever tried courting yourself?',
        ],
        'I look down at four paws and remember four quite different ones.',
        [A, 'I saved one good pip. Meet me by the big lime, west of the press.'],
      ],
      known.size,
      w.pins.reduce((bits, q, i) => bits | (q === 3 ? 1 << i : 0), 0),
      known.size > 2 ? 1 : 0,
    );
  });
  for (const [i, [x, z]] of collars.entries()) {
    k.site(
      'root' + i,
      0,
      [x, z + 0.317, 0.281],
      'collar',
      () => (k.rat ? 'Read the root stamp' : 'Smell the buds'),
      () => {
        if (k.rat) {
          w.pins[i] |= 1;
          k.say(['A ' + stock[i] + ' punch in the tin. Pale threads spread out below it.']);
        } else {
          w.pins[i] |= 2;
          k.say(['Cinnamon, and a little bitter peel. Two notches on a single bud above the scar.']);
        }
      },
      { stamp: i % 3 === 0 && i > 0 ? 2 : [0, 1, 2, 2, 0, 1][i], seen: w.pins[i] },
    );
  }
  if (!k.heard(0) || known.size >= 2)
    k.goal('jay', known.size >= 2 ? 'Tell Anise what the trees share' : 'Ask Anise about Red Row', 0, 2);
  else k.goal('stamp', 'Compare two trees with different root marks', 0, 2, 6.4);
  if (k.heard(0)) k.note('The stamp belongs to the root. The bud scent is above the join.');
  for (let i = 0; i < 6; i++)
    if (w.pins[i])
      k.note(
        (i < 3 ? 'North' : 'South') +
          ' row, ' +
          ['west', 'middle', 'east'][i % 3] +
          '. ' +
          [
            bit(w.pins[i], 0) ? 'A ' + stock[i] + ' stamp.' : '',
            bit(w.pins[i], 1) ? 'Cinnamon and a double notch.' : '',
          ]
            .filter(Boolean)
            .join(' '),
      );
}
function mouthful(k) {
  const { s, w } = k;
  const spot = [8.624, 10.273, 0.018, 0.43];
  k.actor(A, 0, spot, () => {
    if (!s.planted)
      return k.check(0, [
        [A, 'Do you want the pip or the root?'],
        [A, 'The pip in my cache belongs to that one apple. All I know about the father is that he showed up.'],
        [
          A,
          'There’s also a sucker off the old Russet, still with a bit of root on it. It’s the same tree, if that’s what you want to save.',
        ],
        [A, 'Take one. Pick a hollow. There’s soft soil on every side of the hill. I’ll keep the other one here.'],
      ]);
    const place = districts[beds[s.planted - 1][0]];
    k.ask(
      A,
      'I’ll mark the tree at ' + place + '. Want to stay until the first frost?',
      [['frost', 'Stay for the change of season']],
      () => {
        k.finish(
          [
            ['You', 'Who owns the orchard?'],
            [A, 'My mother said we borrowed it. She was putting stones round my first tree.'],
            ['You', 'From whom?'],
            [A, 'I didn’t think to ask. I was pretending I’d planted it on purpose.'],
            ['Winter', 'Windfall loses its leaves. The little stones are still there.'],
            [
              A,
              'The winter garden on Lark Bank is missing three panes of glass. It’s warm in there all the same.',
            ],
          ],
          w.tool || 1,
          s.planted,
        );
      },
      'Not yet',
    );
  });
  for (const [i, [x, z]] of [
    [7.459, 10.574],
    [8.383, 9.223],
  ].entries()) {
    const type = i + 1;
    k.site(
      'gift' + i,
      0,
      [x, z, 0.036],
      'gift',
      s.planted ? 'Look in the cache' : type === 1 ? 'Take the last pip' : 'Lift the rooted twig',
      () => {
        if (s.planted) return k.tell(['Anise has put a feather over what’s left in the little hollow.']);
        w.tool = type;
        k.toast(
          type === 1 ? 'A single pip' : 'A live root',
          type === 1 ? 'One parent unknown.' : 'The wood smells of cinnamon.',
          'plant',
        );
      },
      { kind: type, empty: w.tool === type },
    );
  }
  if (!w.tool || s.planted)
    k.goal('lime', s.planted ? 'Tell Anise where it is' : 'Meet Anise at the old lime', 0, 4);
  else
    k.goal(
      'plant',
      'Find a place for the ' + (w.tool === 1 ? 'pip' : 'root'),
      s.district,
      k.s.district === 0 ? 2 : k.s.district === 1 ? 4 : k.s.district === 2 ? 4 : 1,
      11.63,
    );
  if (w.tool) k.note('Anise kept the other tree. The planting I make stays here.');
  if (s.planted) k.note('My little tree is in ' + districts[beds[s.planted - 1][0]] + '.');
}
export const windfalls = [
  {
    play: crate,
    past: (r) =>
      r.out === 2
        ? 'Anise and I lifted the axle together. Plover walked away with both ears.'
        : 'Plover got her shoulder out. The little cart was on its way to collect our apples.',
  },
  {
    play: scent,
    past: (r) => [
      'The press smelled of old sugar. The new windfall had no pips.',
      r.out === 1 ? 'Plover paid me a button.' : 'Plover kept her button.',
    ],
  },
  {
    play: walk,
    past: () => 'Hob wants a way to the spring he can manage himself. The shoulder release belongs at the front.',
  },
  {
    play: roads,
    past: (r) =>
      'I tried the cart on ' + names.filter((_, i) => bit(r.mark, i)).join(', ') + '. Every pass has a weakness.',
  },
  {
    play: sisters,
    past: () => 'At Red Row the cinnamon buds all have the double notch of Anise’s grafting knife.',
  },
  {
    play: mouthful,
    past: (r, s) =>
      'I planted ' +
      (r.out === 1 ? 'one untried pip' : 'a rooted piece of Russet') +
      ' at ' +
      districts[beds[s.planted - 1]?.[0] ?? 0] +
      '. Anise marked it with stones.',
  },
];

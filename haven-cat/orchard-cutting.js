import { bit, count, rows, roots, sorts, fruitReport, names } from './orchard-year.js';
import { rig } from './orchard-pass.js';
const A = 'Anise',
  P = 'Plover',
  M = 'Mica',
  H = 'Hob',
  V = 'Velvet';
const { PI, abs } = Math;
const lowLabel = (i) => 'the ' + sorts[roots[i]];
const sorted = (c) => [0, 1, 2, 3].sort((a, b) => c.yield[b] - c.yield[a] || a - b);
const amount = (n) => (n === 1 ? 'one basket' : n ? n + ' baskets' : 'no full baskets');
const benefit = (c) => c.total - c.bet;

function theCut(k) {
  const { s, w, heard } = k;
  const crop = s.first;
  const full = benefit(crop) >= 0;
  const order = sorted(crop);
  const best = order[0];
  const exposed = w.proof & 15;
  const tasted = count(exposed);
  const checked = tasted >= 2 && bit(exposed, best);
  const action = (i) => {
    if (!w.tool) return k.tell(['A cut mark on the board. The little knife is lying on a cloth by the jug.']);
    if (!bit(exposed, i)) {
      if (k.rat && crop.yield[i])
        return k.tell([
          'I can loosen the pips with my teeth. I can’t push this blade all the way through the fruit.',
        ]);
      w.proof |= 1 << i;
      return k.say(
        [
          fruitReport(crop, i),
          !crop.flower[i]
            ? 'A dry brown fleck where the whole fruit should be.'
            : crop.yield[i]
              ? 'I cut across the middle. A new little star, dark at each point.'
              : 'A scar in the dry skin. The swollen part came away before summer.',
        ],
        'prune',
      );
    }
    k.tell([
      fruitReport(crop, i),
      bit(crop.flower[i], 0) ? 'I can see my own grass tie on this one.' : 'A bee did whatever work there was.',
    ]);
  };
  k.actor(A, 0, [16.944, 16.363, 0.057, -0.743], () => {
    if (!checked)
      return k.check(0, [
        [
          A,
          'There was supposed to be a pie. The fox has put the whole thing on hold until you cut the first apple.',
        ],
        [
          A,
          crop.total
            ? 'The best row was ' +
              rows[best] +
              '. The table on the grass has a sample of each. Try the best and one other.'
            : 'There isn’t one whole apple. We laid out four little stems on the grass anyway. Cut the two at the left and you’ll see what happened.',
        ],
        [A, 'I left the knife beside the jug. It’s mine, with the nick in it.'],
      ]);
    const have = amount(crop.total);
    const claim = 'We promised ' + crop.bet + ' families a tart. We have ' + have + ' of fruit.';
    const offer = full
      ? [
          ['save', benefit(crop) ? 'Put the spare fruit by for winter' : 'Keep the table as planned'],
          ['open', 'Move the table out into the lane'],
        ]
      : [
          ['share', crop.total ? 'Cut the slices as thin as it takes' : 'Bake the crust with cinnamon'],
          ['ask', 'Call for a dish from every home'],
        ];
    k.ask(A, claim + ' What do you want me to tell Hob?', offer, (id) => {
      const open = id === 'open' || id === 'ask';
      s.means = (s.means & 6) | Number(open);
      if (full && !open && benefit(crop) > 0) s.credit |= 1;
      k.finish(
        [
          [A, 'I told him. He says you can tell the neighbours yourself. He’s got his mouth full.'],
          full
            ? open
              ? 'Mica takes the door off its hinges. The table reaches the lane and goes on growing.'
              : benefit(crop)
                ? 'Hob lays half a blanket over the winter store. The pie has so much apple in it that nobody can lift it.'
                : 'One tart for every family we invited. Hob gets his paws on the tin while it’s still warm.'
            : open
              ? 'A pot of beans, half a sweet potato, six onions and something called a trifle. The table groans.'
              : crop.total
                ? 'A spoonful of apple each. Hob makes a crust bigger than the table and everyone eats a piece of that.'
                : 'Hob dusts a very large crust with cinnamon. Plover finds a jar of crab apple jelly at the back of the pantry.',
          [
            H,
            'When I was small we took the good chairs up the hill. My mother used to arrive with one under each arm.',
          ],
          [H, 'For a very long time I thought the best thing about being big would be carrying the chairs.'],
          [
            M,
            crop.yield[0]
              ? 'There’s a small matter of the fruit under Red Row. Someone has got there before us.'
              : 'About that row of Russets. The windfalls didn’t get very big. They got big enough for somebody.',
          ],
          [A, 'Of course they have. I am not under oath.'],
        ],
        open ? 2 : 1,
        exposed,
        full ? 2 : 0,
      );
    });
  });
  k.site(
    'knife',
    0,
    [18.079, 15.934, 0.083, -0.42],
    'knife',
    w.tool ? 'Check the little nick' : 'Take Anise’s knife',
    () => {
      w.tool = 1;
      k.say(
        ['The little knife shines. Two marks on the handle. An apple on one side, a jay on the other.'],
        'prune',
      );
    },
    { set: !!w.tool },
  );
  for (const i of [0, 1, 2, 3]) {
    k.site(
      'slice' + i,
      0,
      [14.018 + i * 1.33, 18.848, 0.026],
      'slice',
      !w.tool ? 'Smell ' + lowLabel(i) : bit(exposed, i) ? 'Study ' + lowLabel(i) : 'Cut into ' + lowLabel(i),
      () => action(i),
      { kind: roots[i], cut: bit(exposed, i), empty: !crop.yield[i] },
    );
    if (bit(exposed, i)) k.note(fruitReport(crop, i));
  }
  if (heard(0))
    k.note(
      crop.total
        ? 'The best sample is from ' + rows[best] + '. I want two cuts to compare.'
        : 'Four dry stems. Anise saved what was left.',
    );
  if (checked) k.note(crop.total + ' baskets. I promised ' + crop.bet + ' families a tart.');
  if (!heard(0) || checked || !w.tool)
    k.goal(
      'knife',
      checked
        ? 'Decide who gets a share of the pie'
        : heard(0)
          ? 'Find Anise’s knife'
          : 'Meet Anise at the cider house',
      0,
      1,
    );
  else k.goal('taste', 'Cut and compare two samples', 0, [16, 18.81], 4.18);
}

function thief(k) {
  const { s, w, heard } = k;
  const dry = bit(s.nets, 0);
  const observed = (w.proof & 3) === 3;
  const signs = heard(1) || heard(2);
  const ready = signs && observed;
  k.actor(A, 0, [38.181, 16.421, 0.009, -0.317], () => {
    if (!ready)
      return k.check(0, [
        [
          A,
          'I can show you an honest thief. I take one bite out of each apple before I decide which one I like. Some of them are positively awful.',
        ],
        [
          A,
          'I once found a worm in every one of a dozen apples. Count the holes under the net and the holes out here.',
        ],
        [
          M,
          'Better count both kinds. There’s a little white cloth under the tree for shaking the branch over. Try it with the net open and shut.',
        ],
      ]);
    k.ask(
      A,
      'Put the wormy apples out in front for the birds, or leave it to the nets? A decoy takes a basket from the next crop.',
      [
        ['share', 'Give the birds their own fruit'],
        ['net', 'Rely on netting where I set it'],
      ],
      (id) => {
        const split = id === 'share';
        s.pest = split ? 2 : 1;
        if (heard(2)) s.filters |= 1;
        k.finish(
          [
            [
              M,
              'Two marks. Big wedges from beaks, little round holes from grubs. The jay takes the grub and what’s round it.',
            ],
            [
              A,
              split
                ? 'A whole basket. I’m bringing my sister.'
                : 'Very well. No pecking, no grub removal. We’ll settle up when you take the nets off.',
            ],
            [V, 'I’m glad somebody notices what the small people do.'],
            [A, 'In that case, Plover wants you. She’s borrowed your weight in sand. Up at the saddle.'],
          ],
          split ? 2 : 1,
          w.seen,
          heard(2) ? 1 : 0,
        );
      },
    );
  });
  k.site(
    'cloth',
    0,
    [35.962, 14.079, 0.036],
    'catchcloth',
    'Shake the branch over the cloth',
    () => {
      w.proof |= dry ? 2 : 1;
      k.say(
        [
          dry
            ? 'A hard rain of little brown casings. Five live grubs. No blue feathers.'
            : 'One grub, three broken casings and a blue feather. A small beak reaches in after the grub.',
          [M, 'Same branch. Same time of day. Two very different amounts of company.'],
        ],
        'straw',
      );
    },
    { worms: dry ? 5 : 1, set: bit(w.proof, dry ? 1 : 0) },
  );
  k.site(
    'bites',
    0,
    [39.511, 14.862, 0.097],
    'slice',
    'Study the bites in the apple',
    () => {
      if (!k.rat)
        return k.check(1, [
          'A wedge just the shape of Anise’s bill. A dry circle at the bottom of it. I can just fit the end of a claw in.',
        ]);
      k.check(2, [
        'I can follow the little round tunnel with a whisker. It goes right up to the wedge the bird tore out.',
        [M, 'A grub screen with holes this size. We can try one here without shutting out every bee.'],
      ]);
    },
    { kind: 1, cut: true },
  );
  k.site('ringer', 0, [37.038, 16.729, 0.033], 'coil', 'Follow the net cord', () => {
    k.check(3, ['The line runs west to a frame beside the first Russet. It would take one paw to fold it.']);
  });
  if (!heard(0) || ready)
    k.goal('sky', ready ? 'Come to terms with Anise' : 'Look into the theft at Red Row', 0, 2);
  else {
    if (!signs) k.goal('bites', 'Find out what bit into the fruit', 0, [39, 15], 3.56);
    if (!observed) k.goal('cloth', 'Compare the white cloth with and without a net', 0, [34, 15], 4.186);
  }
  if (heard(0)) k.note('The net on the west side of Red Row can cover the branch above the cloth.');
  if (bit(w.proof, 0)) k.note('With birds, a pecked wedge and one grub.');
  if (bit(w.proof, 1)) k.note('Under the net, five live grubs.');
  if (signs) k.note('The little round hole ends at a much larger bite.');
}

// The passenger must be able to stand up. A cart that balances an occupied
// seat and tips up when empty is more dangerous than a slightly heavy one.
export function weigh(w) {
  const front = (w.pins[0] % 5) - 2,
    rear = (w.pins[1] % 5) - 2;
  const empty = front * 2 + rear;
  const occupied = empty + (w.pins[2] % 3) - 2;
  return { front, rear, empty, occupied, level: empty >= 0 && empty <= 1 && occupied >= 0 && occupied <= 1 };
}
function weight(k) {
  const { w, s, heard } = k;
  const q = weigh(w);
  const load = bit(w.open, 0),
    tilt = load ? q.occupied : q.empty;
  const sign = tilt < 0 ? 'the handles lift' : tilt > 1 ? 'the handles drag' : 'the handles float';
  const tested = (w.proof & 3) === 3 && q.level;
  k.actor(P, 3, [29.756, 36.291, 0.093, -1.178], () => {
    if (!tested)
      return k.check(0, [
        [P, 'I had the cart balanced perfectly. Then Hob got out and it tried to hit him under the chin.'],
        [
          P,
          'So now I’ve got a sack that weighs exactly one Hob. You may try with him in or out. I want the handles to float both ways.',
        ],
        [P, 'The brass shoe on the left is twice as heavy as the wooden one. The seat goes forward and back too.'],
        [
          P,
          'When it looks right, try the handles with your own paws. I’m finished with trusting how things look.',
        ],
      ]);
    s.winch = q.empty + 1;
    k.finish(
      [
        [P, 'On. Off. No great public excitement. I forgive the little cart.'],
        [H, 'You’ve got the balance right. How much have you allowed for the driver?'],
        [P, 'I assumed the driver was going to walk.'],
        [H, 'I’ve always driven myself.'],
        'Plover looks at the short road. Then she looks at the road along the bay.',
        [P, 'One trial with the full weight. Let him see how a passenger can stop it. You can choose the pass.'],
      ],
      q.empty + 1,
      w.pins[2] % 3,
      w.slips < 7 ? 1 : 0,
    );
  });
  k.site(
    'balancecart',
    3,
    [28, 36, 0.091, PI],
    'cart',
    load ? 'Help the sack out' : 'Put the sack in the seat',
    () => {
      w.open ^= 1;
      const now = weigh(w),
        value = load ? now.empty : now.occupied;
      k.toast(
        load ? 'Seat empty' : 'One Hob',
        value < 0 ? 'The shafts tip up.' : value > 1 ? 'The shafts drag.' : 'The shafts float at shoulder height.',
        'roll',
      );
    },
    { load: load ? 1 : 4, tilt, seat: w.pins[2] % 3, radius: 0.658 },
  );
  k.site('handles', 3, [28, 34.989, 0.227], 'handle', 'Try the handles', () => {
    if (tilt < 0 || tilt > 1)
      return k.tell(['I let go and ' + sign + '. That’s ' + abs(tilt) + ' marks from the centre.']);
    w.proof |= load ? 2 : 1;
    k.say(
      [
        load
          ? 'I push the sack from side to side. The handles float.'
          : 'I let the handles go. They float close to my shoulders.',
        'The pointer rests at ' + tilt + '.',
      ],
      'catch',
    );
  });
  for (const [i, [x, z]] of [
    [27.017, 36.218],
    [28.931, 36.217],
    [28, 36.854],
  ].entries()) {
    const material = ['brass shoe', 'wooden shoe', 'seat'][i];
    k.site(
      'weight' + i,
      3,
      [x, z, 0.098],
      'slider',
      () => (k.rat ? 'Back the ' : 'Advance the ') + material,
      () => {
        const n = i === 2 ? 3 : 5;
        w.pins[i] = (w.pins[i] + (k.rat ? n - 1 : 1)) % n;
        w.slips = Math.min(999, w.slips + 1);
        w.proof = 0;
        const now = weigh(w);
        k.toast(
          ['Brass', 'Wood', 'Seat'][i] + '  ·  ' + (w.pins[i] + 1) + ' of ' + n,
          'Pointer at ' + (load ? now.occupied : now.empty) + (load ? ' with a load.' : ' without a load.'),
          'catch',
        );
      },
      { kind: i, n: i === 2 ? 3 : 5, pos: w.pins[i] % (i === 2 ? 3 : 5), radius: 0.611 },
    );
  }
  if (!heard(0) || tested)
    k.goal('harness', tested ? 'Show Plover the balance' : 'Meet Plover at the turntable', 3, 0);
  else k.goal('sack', 'Try the shafts with and without a passenger', 3, 0);
  if (heard(0))
    k.note(
      'The brass shoe weighs twice as much as the wood. Both pointer positions 0 and 1 let the shafts float.',
    );
  k.note((load ? 'Loaded, ' : 'Unloaded, ') + sign + '. Pointer at ' + tilt + '.');
  if (w.proof)
    k.note(
      tested ? 'The handles float both ways.' : w.proof & 1 ? 'Balanced when empty.' : 'Balanced when loaded.',
    );
}

function longWay(k) {
  const { w } = k;
  k.actor(P, 3, [29.514, 37.198, 0.093, -2.131], () => {
    k.check(0, [
      [
        P,
        'All of him in that sack. Try the chalk tracks over any one pass. I’ll stand by the turntable with my eyes shut.',
      ],
      [
        P,
        'The little blue box is where I put the emergency brake and the repair gear. There’s one in front of each crossing.',
      ],
      [P, 'You’ve always got the other end of the line. Call if you need me to hold it.'],
    ]);
  });
  rig(k, {
    load: 1,
    finish(i) {
      const q = [
        'A ripple at the edge of the boards, as if the bay had come up to meet us. The cart stays straight.',
        'One leaf on the floor of the cart. It smells of ripe pears. It is very nearly big enough to be a hat.',
        'The rear wheel gets through with a quarter turn to spare. I stop on the grass to admire my own tracks.',
      ];
      k.finish(
        [
          q[i],
          [P, 'I wasn’t looking. Did it go?'],
          ['You', 'It went.'],
          [P, 'If it’s all the same to you, I think I’m going to sit in it on the way down.'],
          [
            M,
            'A sack isn’t as tall as a sitting fox. I want him upright through the gap. Meet me at the arch, on the low side.',
          ],
        ],
        i + 1,
        w.open,
        w.marks ? 1 : 0,
      );
    },
  });
  if (!w.tool) k.goal('trace', 'Try the balanced cart with its full load', 3, 0);
  else k.goal('road', 'Follow one pair of tracks all the way over a pass', 3, 3, 17.716);
  if (k.heard(0))
    k.note('Plover left a blue box just below each crossing. I can double the rope and call her to hold it.');
}

export const counterWeight = (w) => {
  const pole = w.pins[0] % 4,
    bag = w.pins[1] % 4;
  return { pole, bag, level: pole > 0 && bag > 0 && pole * bag === 6 };
};
function headroom(k) {
  const { s, w, heard } = k;
  const { pole, bag, level } = counterWeight(w);
  k.actor(M, 3, [29.086, 25.911, 0.011, -0.342], () => {
    if (!heard(0))
      return k.check(0, [
        [M, 'That bough hangs exactly where Hob’s head will go. I marked the red cut above the fork.'],
        [A, 'If you take the weight off it, it will lift.'],
        [M, 'Naturally. And if we take it off altogether it will lift even more.'],
        [
          A,
          'Try the post and the sack. Or say we’ll take another road. We don’t have to settle everything with a saw.',
        ],
      ]);
    k.tell([
      [
        M,
        'It takes six pulls of lift. One stone a peg from the hinge gives one. Move it a peg further out and you double that. More than six will split the fork.',
      ],
      [A, 'The post under the cut is where we’ll leave our mark.'],
    ]);
  });
  for (const [i, x] of [26.757, 25.702].entries()) {
    k.site(
      'prop' + i,
      3,
      [x, 25.479, 0.041],
      'slider',
      () =>
        i ? (k.rat ? 'Take a stone out' : 'Add a stone') : k.rat ? 'Slide the sack in' : 'Slide the sack out',
      () => {
        w.pins[i] = (w.pins[i] + (k.rat ? 3 : 1)) % 4;
        const { pole, bag, level } = counterWeight(w);
        const tension = pole * bag;
        k.toast(
          bag + ' stones  ·  ' + pole + ' pegs',
          level ? 'The bough floats clear.' : tension > 6 ? 'The bark begins to split.' : 'Still too low.',
          'catch',
        );
      },
      { kind: i === 0 ? 1 : 0, n: 4, pos: i ? bag : pole },
    );
  }
  const commit = (choice) => {
    s.cut = choice;
    if (choice === 2) s.winch = 3;
    k.finish(
      [
        [
          M,
          [
            '',
            'I’ll do the cutting myself. I shall have to look Anise in the eye for quite some time after this.',
            'Six pulls, exactly. We’ve used up our good rope. The branch can keep bearing.',
            'Good. We’ll practise on the other roads. The short one will need the low seat.',
          ][choice],
        ],
        [
          A,
          choice === 1
            ? 'Leave me a piece with a green edge. I know what to do with one of those.'
            : 'My mother ate breakfast on that branch. I always sit on the next one along.',
        ],
        ['You', 'What did she want to do about the road?'],
        [A, 'If I knew that I could have won this argument before you arrived.'],
        [M, 'The first rain’s gone wide of the hill. Look at the old water mark on the wheel at Millrace.'],
      ],
      choice,
      pole * bag,
      choice === 2 ? 2 : 0,
    );
  };
  k.site(
    'scar',
    3,
    [27.314, 24.974, 0.057],
    'scar',
    level ? 'Tie the support off' : 'Examine the red cut',
    () => {
      if (level)
        k.ask(
          M,
          'Leave the rope here all winter? It would be useful at the mill.',
          [['prop', 'Hold up the bough']],
          () => commit(2),
        );
      else
        k.ask(
          A,
          'There’s a lot to give up for a little headroom. Do you want the gap open all the same?',
          [
            ['cut', 'Cut back the fruiting limb'],
            ['leave', 'Keep the branch low'],
          ],
          (id) => commit(id === 'cut' ? 1 : 3),
          'Keep working',
        );
    },
    { set: level, pole, bag },
  );
  k.goal('room', heard(0) ? 'Make a decision at the fork' : 'Meet Mica at the low side of the gap', 3, 3);
  if (heard(0))
    k.note(
      'A fox doesn’t fit upright under the branch. A support might keep it bearing. The other roads remain open.',
    );
  if (pole || bag)
    k.note(
      bag +
        ' stones at ' +
        pole +
        ' pegs from the hinge. ' +
        (level ? 'The bough floats clear.' : 'The bough is under strain.'),
    );
}

function rain(k) {
  const { s, w, heard } = k;
  k.actor(M, 1, [39.938, 18.378, 0.019, -0.341], () => {
    if (!heard(0))
      return k.check(0, [
        [
          M,
          'Anise has looked at the dark mark on the wheel. She says we’ve had a year of rain. I’ll give you six to one we haven’t.',
        ],
        [
          M,
          'You know what it takes to make a mark on this wheel? You need water part of the way up at least once.',
        ],
        [
          M,
          'And to keep the pond alive you need a little water every day. I left a pair of pots at the tubs on the washing green.',
        ],
      ]);
    if ((w.proof & 3) !== 3)
      return k.tell([
        [
          M,
          'Take a pot of water in four small equal mouthfuls. Try the second in one go. The cracks are all exactly the same width.',
        ],
      ]);
    const store = !!(s.credit & 1);
    k.ask(
      M,
      store
        ? 'We’ve got apples put away for winter. Do we open the store for the dry months, or hold them back for the mill crew?'
        : 'I have a little store of seed. The reeds and the mill can’t both have it. Who goes first if the spring fails?',
      [
        ['reeds', 'Keep the small springs alive'],
        ['crew', 'Back the mill crew'],
      ],
      (id) => {
        const wild = id === 'reeds';
        s.credit |= wild ? 2 : 4;
        if (wild) s.refuge |= 2;
        k.finish(
          [
            [
              M,
              wild
                ? 'We’ll give the little ones some cover. I’ll give the work party the bad news.'
                : 'I’ve been waiting all summer to dig under this wheel. Now I have a crew.',
            ],
            [
              A,
              'Before you start digging. My mother put a box in the bank by the bridge. I’ve been looking for it.',
            ],
            [M, 'Your mother put boxes all over this hill.'],
            [A, 'This one had my brother’s name on it.'],
            ['Winter', 'A dry wind empties the little pools. No water comes over the top of the wheel.'],
            [M, 'You can see a row of old pipes from the steps into the pond. I need somebody small down there.'],
          ],
          wild ? 1 : 2,
          w.pins[0] % 5,
        );
      },
      'Stay for the last of summer',
    );
  });
  k.site('wheelmark', 1, [40.741, 17.127, 0.171], 'chalk', 'Read the line on the wheel', () => {
    k.check(1, [
      'One dark band. The moss above it is pale and dry. A very high tide could have made this mark in an hour.',
    ]);
  });
  for (const i of [0, 1]) {
    const side = i ? 'east' : 'west';
    k.site(
      'pot' + i,
      1,
      [13.413 + i * 1.567, 35.696, 0.044],
      'pot',
      () => (k.rat ? 'Take a mouthful to the ' + side + ' pot' : 'Tip the tub into the ' + side + ' pot'),
      () => {
        const n = w.pins[i] % 5;
        if (n === 4) {
          w.pins[i] = 0;
          k.toast('Empty pot', 'There’s a little grit at the bottom.', 'water');
          return;
        }
        if (k.rat) {
          w.pins[i] = n + 1;
          if (n === 3) {
            w.proof |= 1;
            k.say(
              [
                'Four mouthfuls. The water drains away over and over. The moss is wet all the way across. There’s no line at the top.',
              ],
              'water',
            );
          } else k.toast(n + 1 + ' of four mouthfuls', 'It drains between trips.', 'water');
        } else {
          if (n === 0) {
            w.pins[i] = 4;
            w.proof |= 2;
            k.say(
              [
                'The water goes right up to the rim. Almost all of it runs over the edge. Only a little reaches the moss.',
              ],
              'water',
            );
          } else {
            w.pins[i] = 0;
            k.say(['Half a tub and some grit. I pour it all back. We can start again.'], 'water');
          }
        }
      },
      { fill: w.pins[i] % 5 },
    );
  }
  if (!heard(0) || w.proof === 3)
    k.goal(
      'crew',
      w.proof === 3 ? 'Agree on a winter plan with Mica' : 'Talk to Mica below the wheel',
      1,
      2,
      5.17,
    );
  else k.goal('mark', 'Try a rush and a trickle at the washing tubs', 1, 4);
  if (heard(0)) k.note('Two pots, the same shape and the same leak. Four small mouthfuls fill a tub.');
  if (bit(w.proof, 0)) k.note('A steady trickle soaked the moss without making a line.');
  if (bit(w.proof, 1)) k.note('Flooding left a mark at the very top and the moss almost dry.');
}

export const cutting = [
  {
    play: theCut,
    past: (r, s) => [
      'The first picnic. ' + amount(s.first?.total ?? 0) + ' for ' + (s.first?.bet ?? 0) + ' families.',
      r.out === 1 ? 'We shared what we had among the invited guests.' : 'We opened our table to the lane.',
    ],
  },
  {
    play: thief,
    past: (r) =>
      r.out === 2
        ? 'We offered a basket to the jays. They get rid of the grubs and take the fruit round them too.'
        : 'The nets keep the jays out. Grubs prefer the nets too.',
  },
  {
    play: weight,
    past: () => 'I balanced a cart that a fox could get out of without being knocked over by the handles.',
  },
  {
    play: longWay,
    past: (r) =>
      'I took a full load over ' +
      (names[r.out - 1] ?? 'the pass') +
      '. A double rope let the passenger have a hand in it.',
  },
  {
    play: headroom,
    past: (r) =>
      r.out === 1
        ? 'I gave up a fruiting limb for the short road.'
        : r.out === 2
          ? 'The old bough is safely propped up on the good rope.'
          : 'We left the bough low. Hob will need a lower seat through the gap.',
  },
  {
    play: rain,
    past: (r) =>
      r.out === 1
        ? 'We kept the little springs alive. The mill will have to manage.'
        : 'We kept a crew at the mill in case the spring fails.',
  },
];

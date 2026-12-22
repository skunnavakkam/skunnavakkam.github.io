import {
  bit,
  count,
  rows,
  roots,
  headTrees,
  sorts,
  names,
  spans,
  donor,
  flow,
  shade,
  joins,
} from './orchard-year.js';
import { districts } from './orchard-land.js';
import { tests } from './orchard-fall.js';
const A = 'Anise',
  P = 'Plover',
  V = 'Velvet',
  M = 'Mica',
  H = 'Hob';

export const floweringOrder = [2, 0, 3, 1];
const visitors = (dust) => Array.from({ length: 4 }, (_, i) => (dust >>> (i * 4)) & 7).map((n) => (n > 4 ? 0 : n));
export function earliest(dust) {
  const print = visitors(dust);
  return floweringOrder.find((i) => print[i] && print[i] !== roots[i]) ?? -1;
}
function carpenter(k) {
  const { w, s, heard } = k;
  const dust = k.old(11).mark;
  const ink = visitors(dust);
  const winner = earliest(dust);
  const bet = s.legacy - 1;
  const enough = count(w.proof) >= 2 && (winner < 0 || bit(w.proof, winner));
  k.actor(P, 2, [12.469, 35.267, 0.021, 2.214], () => {
    if (!enough)
      return k.check(0, [
        [P, 'Velvet has done something odd with my buttons.'],
        [
          V,
          'We made little cuffs out of silk. I landed on the outside. She pulled the string and kept what came off my ankles.',
        ],
        [P, 'The first tree to open was Nightcap on this bank. Then Red, then High, then the terrace.'],
        [
          P,
          'I want at least two prints, including the first with somebody else’s dust. The cuffs are still on the low branches.',
        ],
        [V, 'I wasn’t the only bee. I was the only bee who consented to be interviewed.'],
      ]);
    const won = winner === bet && winner >= 0;
    k.finish(
      [
        [
          P,
          winner < 0
            ? 'A draw! All four trees and not a single new colour on the very first visit.'
            : 'First across the line with a different colour. ' +
              sorts[roots[winner]] +
              ' at ' +
              districts[winner] +
              '.',
        ],
        [
          P,
          won
            ? 'That’s your button and mine. Would you like me to sew them on?'
            : winner < 0
              ? 'We’ll call it square. You can have this one back.'
              : 'I have a little blue button where I used to have none.',
        ],
        [V, 'You saw dust. Would anyone like to bet on whether it was the right dust?'],
        [A, 'Hob sent up four bags exactly for this purpose. I’ve put them on one of the old Russets.'],
        [P, 'You and I are going to do something very like a bee’s job, with far worse ankles.'],
      ],
      winner + 2,
      w.proof,
      won ? 3 : 0,
    );
  });
  k.actor(V, 2, [13.339, 34.248, 0.529, -0.414], () => {
    k.check(1, [
      [
        V,
        'A nest near a flower is good. If there’s food all the way along a path, I can go to the next row and back.',
      ],
      [
        V,
        'The pale tubes have my sisters in them. I believe my sister at the snag has the dimple. We all inherit the saw.',
      ],
    ]);
  });
  for (const [i, [x, z]] of headTrees.entries()) {
    const type = ink[i];
    const result = !type
      ? 'Untouched silk. No bee rolled here.'
      : type === roots[i]
        ? 'The same ' + sorts[type] + ' dust as the flowers.'
        : sorts[type] + ' dust on ' + sorts[roots[i]] + ' petals.';
    k.site(
      'cuff' + i,
      i,
      [x - 0.821, z + 0.74, 0.238],
      'sleeve',
      'Read the silk cuff',
      () => {
        w.proof |= 1 << i;
        k.say([
          result,
          type
            ? 'The print is on the outside of the silk. A little clasp fell shut after the first landing.'
            : 'The clasp is still open.',
        ]);
      },
      { type, open: !type },
    );
    if (bit(w.proof, i)) k.note(floweringOrder.indexOf(i) + 1 + '. ' + districts[i] + '. ' + result);
  }
  if (enough || !heard(0))
    k.goal(
      'prints',
      enough ? 'Settle the wager in the winter garden' : 'Compare notes under the broken glass',
      2,
      0,
    );
  else {
    k.goal('silk', 'Compare the first visitors on different rows', s.district, [2, 5, 5, 1][s.district], 6.3);
    k.note(
      'The order of opening was Lark Bank, Windfall, the saddle, then Millrace. We want the earliest visit with foreign pollen.',
    );
  }
}

const wrists = [
  [37, 15.447],
  [41, 15.447],
  [37, 9.437],
  [41, 9.437],
];
const bands = ['one knot', 'two knots', 'three knots', 'a bow'];
const application = (n) =>
  n === 6 ? 'sealed clean' : n === 5 ? 'open to visitors' : n >= 1 && n <= 4 ? sorts[n] + ' pollen' : 'untouched';
const foreign = (i) => i >= 2 && i <= 4;
export function trialReady(pins) {
  const p = pins.slice(0, 4);
  return p.includes(6) && p.includes(1) && p.includes(5) && p.some(foreign);
}
const pack = (pins) => pins.slice(0, 4).reduce((v, n, i) => v | ((n & 7) << (i * 3)), 0);
const unpack = (mark) => wrists.map((_, i) => (mark >>> (i * 3)) & 7);
function wrist(k) {
  const { s, w, heard } = k;
  const rowsSet = w.pins.slice(0, 4);
  const ready = trialReady(rowsSet);
  k.actor(A, 0, [39.514, 12.982, 0.011, 0.635], () => {
    if (!ready)
      return k.check(0, [
        [
          A,
          'Each of these four low branches has a sleeve on its wrist. Four identical Russets under there, all my work.',
        ],
        [
          A,
          'One flower just as the bees find it. One hidden away with nothing on it. One with its own sort of pollen, and one with a stranger’s.',
        ],
        [
          A,
          'Big paws pull the cord. Little paws tuck it in. If you have dust on your cheek I’ll hold the sleeve while you rub it off.',
        ],
        [
          A,
          'You’ll find a good open flower on the big tree at the west end of this row. Any of the other rows will give you a stranger.',
        ],
      ]);
    const other = rowsSet.find(foreign);
    k.ask(
      A,
      'Shall I tie the knots? They come off easily while the petals are still on.',
      [['tie', 'Keep these four trials']],
      () => {
        const open = donor(s, 0).mask & 14;
        if (joins(1, other)) s.fed[0] = other;
        k.finish(
          [
            [A, 'Tied. We’ll know what we have when the petals let go.'],
            [
              P,
              'I bet a very small button on the stranger. I should like this to be the sort of hill that welcomes a stranger.',
            ],
            [
              A,
              'My mother used to say we gave decent odds to outsiders because we all got here from somewhere else.',
            ],
            'A week of blossom drifts into the grass. One of the sleeves is quite warm.',
          ],
          other,
          pack(rowsSet) | (open << 12),
        );
      },
      'Try another arrangement',
    );
  });
  k.actor(P, 0, [34.851, 16.616, 0.014, -0.76], () => {
    k.check(1, [
      [P, 'You can brush a blossom with your cheek. Don’t fall in the mill pond on the way back.'],
      [P, 'If you don’t like a knot, pull it loose and start again. I can hold one open while you call.'],
    ]);
  });
  for (const [i, [x, z]] of wrists.entries()) {
    const status = rowsSet[i];
    const assign = (n) => {
      w.pins[i] = n;
      if (n > 0 && n < 5) s.pollen = 0;
      k.toast('The sleeve with ' + bands[i], application(n) + '.', 'straw');
    };
    const key = 'wrist' + i;
    k.site(
      key,
      0,
      [x, z, 0.184],
      'sleeve',
      () =>
        status
          ? 'Untie the sleeve with ' + bands[i]
          : s.pollen
            ? 'Brush with ' + sorts[s.pollen] + ' dust'
            : k.rat
              ? 'Tuck the empty cuff shut'
              : 'Draw the sleeve open',
      () => {
        if (!heard(0))
          return k.tell([
            'A bag full of dry air. There are ' +
              bands[i] +
              ' on the cord. Anise is standing just between the rows.',
          ]);
        if (status) assign(0);
        else assign(s.pollen || (k.rat ? 6 : 5));
      },
      { type: status > 4 ? 0 : status, open: status === 5, bow: i, set: !!status },
    );
    k.contact(key, () => {
      if (heard(0)) assign(5);
    });
    if (status)
      k.note(
        'The sleeve with ' + bands[i] + ' is ' + (status < 5 ? 'tied over ' : '') + application(status) + '.',
      );
  }
  if (!heard(0) || ready) k.goal('tie', ready ? 'Tie the last knots with Anise' : 'Find Anise at Red Row', 0, 2);
  else {
    if (s.district !== 0 && !s.pollen)
      k.goal('dust', 'Try a blossom from a different row', s.district, [2, 5, 5, 1][s.district]);
    else k.goal('bag', 'Set four different trials on the Russets', 0, 2, 6.32);
    k.note(
      'One open, one closed clean, one closed with Russet pollen and one closed with another sort. Big paws open and little ones close.',
    );
  }
}

function sleeves(k) {
  const { s, w, heard } = k;
  const record = k.old(13),
    stored = unpack(record.mark);
  const budding = (n) => (n === 5 ? !!(record.mark >>> 12) : n >= 1 && n <= 4 && joins(1, n));
  const stranger = record.out >= 2 && record.out <= 4 ? record.out : 2;
  const trial = trialReady(stored) && stored.includes(stranger) ? stored : [1, 5, 6, stranger];
  const set = joins(1, stranger);
  const visible = trial.filter((_, i) => bit(w.proof, i));
  const allSeen = [1, stranger, 6].every((n) => visible.includes(n));
  const air = bit(w.open, 0),
    ready = allSeen && w.mix === 3;
  k.actor(P, 0, [35.934, 12.189, 0.012, 0.286], () => {
    if (!ready) {
      const unopened = allSeen
        ? 'You know which ones swelled. I wish I knew how hot it got under a sleeve.'
        : 'I’m looking for the three tied ones. If they’re all different we can learn quite a bit.';
      return k.check(0, [
        [P, unopened],
        [
          P,
          'I put two dabs of white wax under the little bells at the north end of this row. One has a linen sleeve, like our flowers.',
        ],
        [P, 'I want to see what happens when we trade the two covers. They’ve got a common handle.'],
      ]);
    }
    k.ask(
      P,
      'The sleeve warms a flower. Our bees won’t get a sleeve. Are we keeping the hand ties for the crop?',
      [
        ['keep', 'Keep the little hand trial'],
        ['free', 'Let the bees at every branch'],
      ],
      (id) => {
        if (id === 'free') s.fed[0] = 0;
        k.finish(
          [
            [P, 'When we moved the sleeve, the wax under it went shiny. We were testing more than one thing.'],
            [
              P,
              set
                ? 'The three branches under the same sort of sleeve still told us something. The stranger got through. The Russet didn’t.'
                : 'All three closed branches failed, including the stranger. Some strangers have worse luck than others.',
            ],
            [
              A,
              set
                ? 'My old Russet used to have a Lamplight and a Nightcap either side. No one could be bothered to pick them.'
                : 'We tried Limeleaf too. It opens too late to do much for the Russets. Nightcap is the one that seems to get on with everyone.',
            ],
            [
              V,
              'If you want more than a few hand-tied flowers, I could use another crossing. I can carry this myself if somebody will hold the other end.',
            ],
            'Velvet lifts a thread and sets off in the direction of the saddle.',
          ],
          id === 'keep' ? 1 : 2,
          w.proof,
          visible.includes(5) ? 1 : 0,
        );
      },
    );
  });
  for (const [i, [x, z]] of wrists.entries()) {
    const n = trial[i],
      fruit = budding(n);
    k.site(
      'wrist' + i,
      0,
      [x, z, 0.189],
      'sleeve',
      'Feel the branch with ' + bands[i],
      () => {
        w.proof |= 1 << i;
        k.say([
          'This one was ' + (n < 5 ? 'tied over ' : '') + application(n) + '.',
          fruit
            ? 'The stalk is thick and green. There’s a little swelling behind the fallen petals.'
            : 'A brown stem comes away between my teeth.',
          n === 5 ? 'The cord is cool.' : 'The cloth is warm against my cheek.',
        ]);
      },
      { type: n < 5 ? n : 0, bow: i, open: n === 5, fruit, spent: true },
    );
    if (bit(w.proof, i)) k.note(application(n) + '. ' + (fruit ? 'The stem thickened.' : 'A brown stem.'));
  }
  k.site(
    'balance',
    0,
    [38.983, 7.692, 0.116],
    'rocker',
    'Exchange the covers',
    () => {
      w.open ^= 1;
      k.toast('Two bells turn over', 'The linen changes sides.', 'catch');
    },
    { swapped: air },
  );
  for (const [j, x] of [38.179, 39.814].entries()) {
    const warm = air === !!j;
    k.site(
      'wax' + j,
      0,
      [x, 7.731, 0.027],
      'wax',
      'Touch the ' + (j ? 'east' : 'west') + ' wax',
      () => {
        w.mix |= 1 << Number(air);
        k.say([
          warm
            ? 'The white wax has a glossy skin. Under the other bell it’s dull.'
            : 'A dry fingerprint. The dab under the covered bell has gone shiny.',
        ]);
      },
      { warm },
    );
  }
  if (!heard(0) || ready)
    k.goal('trust', ready ? 'Compare the trials with Plover' : 'Ask Plover about the warm bag', 0, 2);
  else {
    if (!allSeen) k.goal('set', 'Compare the tied branches', 0, 2, 6.19);
    if (w.mix !== 3) k.goal('wax', 'Try the covers on the wax', 0, [39, 8], 3.9);
  }
  if (w.mix)
    k.note(
      w.mix === 3
        ? 'The wax under the sleeve shone whichever side we put it on.'
        : 'The wax under the sleeved bell shone.',
    );
}

// Each pass has a different slope. Big paws strain both sides of the rope.
// Little paws can only slip a single notch backwards. No lock-step sequence.
export const tensions = [
  [3, 2],
  [1, 3],
  [2, 1],
];
export function tune(k, i, side) {
  const q = k.w.pins;
  const a = i + side * 3,
    b = i + (1 - side) * 3;
  if (k.rat) q[a] = (q[a] + 3) % 4;
  else {
    q[a] = (q[a] + 2) % 4;
    q[b] = (q[b] + 3) % 4;
  }
}
export function tuned(w, i) {
  return (w.pins[i] & 3) === tensions[i][0] && (w.pins[i + 3] & 3) === tensions[i][1];
}
function crossing(k) {
  const { s, w, heard } = k;
  k.actor(V, 3, [27.223, 35.413, 0.581, -0.211], () => {
    if (!w.promise)
      return k.check(0, [
        [
          V,
          'I’ve run a thread across each of the passes. One of them could carry a whole summer’s worth of sweet peas.',
        ],
        [
          V,
          'The one on Bay walk joins the bank to the terrace. The gap joins Red and High. Dogleg gives the terrace its own way up to High Row.',
        ],
        [V, 'The copper marks are the heights I need, one for each end of the rope. Try the little capstans.'],
        [
          V,
          'The cord must run above the cart. A whisker below those marks and Hob goes home with a mouthful of sweet peas.',
        ],
      ]);
    const j = w.promise - 1;
    if (j < 0 || j > 2 || !tuned(w, j))
      return k.tell([
        [V, 'Only the fully set rope can carry the vines. There’s no shame in starting a different one.'],
      ]);
    k.ask(V, 'We can send the vines over ' + names[j] + '. Shall we?', [['plant', 'Let them climb']], () => {
      s.bridge = j + 1;
      k.finish(
        [
          'I hold the bottom of the rope. Velvet climbs it in tight, furious circles.',
          [V, 'Now if anyone proposes a road through here, please remember that I also own the sky.'],
          [
            M,
            'You and the weather. There’s a white line under the washing on the green. The pond frogs are all talking about it.',
          ],
          [V, 'Frost at blossom time. That’s a nasty one.'],
        ],
        j + 1,
        w.slips,
        w.slips <= 6 ? 1 : 0,
      );
    });
  });
  for (const [i, [cx, cz]] of tests.entries()) {
    const span = spans[i + 1];
    const ready = tuned(w, i);
    for (let j = 0; j < 2; j++) {
      const name = (j ? 'East' : 'West') + ' capstan';
      const value = w.pins[i + j * 3] & 3;
      const [l, r] = tensions[i];
      k.site(
        'rope' + i + 'at' + j,
        3,
        [cx + (j ? 0.693 : -0.693), cz + 0.823, 0.031],
        'capstan',
        () => name + (k.rat ? '  ·  Ease the cord' : '  ·  Haul on the rope'),
        () => {
          tune(k, i, j);
          w.slips = Math.min(999, w.slips + 1);
          const set = tuned(w, i);
          if (set) w.promise = i + 1;
          k.toast(
            set ? 'Above the cart' : names[i],
            'West ' + w.pins[i] + ' of ' + l + '  ·  East ' + w.pins[i + 3] + ' of ' + r,
            set ? 'turnscreen' : 'catch',
          );
        },
        { now: value, target: tensions[i][j], set: ready },
      );
    }
    k.site(
      'rope' + i,
      3,
      [cx, cz + 1.427, 0.043],
      'tag',
      'Read the copper marks',
      () => {
        if (ready) w.promise = i + 1;
        w.proof |= 1 << i;
        const [l, r] = tensions[i];
        k.say([
          [
            V,
            districts[span[0]] +
              ' to ' +
              districts[span[1]] +
              '. The west end must stand at ' +
              l +
              ' and the east at ' +
              r +
              '.',
          ],
          ready
            ? 'A clear span above the road. I’ll ask Velvet about this one.'
            : 'The capstan takes up two turns for a big paw. The opposite one lets a turn out. Small teeth can undo one turn without moving the other end.',
          ready ? 'The cord catches a little light.' : 'Four positions on each end, round and round.',
        ]);
      },
      { set: ready },
    );
    if (bit(w.proof, i))
      k.note(
        names[i] +
          '. West ' +
          tensions[i][0] +
          ', east ' +
          tensions[i][1] +
          ' turns. Currently ' +
          (w.pins[i] & 3) +
          ' and ' +
          (w.pins[i + 3] & 3) +
          '.',
      );
  }
  const set = w.promise >= 1 && w.promise <= 3 && tuned(w, w.promise - 1);
  if (!heard(0) || set)
    k.goal('velvet', set ? 'Ask Velvet about the high crossing' : 'Find Velvet at the turntable', 3, 0);
  else k.goal('cord', 'Hang one flowering crossing above a pass', 3, 3, 17.9);
  if (heard(0))
    k.note(
      'Bay walk links Lark Bank to Millrace. The gap links Windfall to the saddle. Dogleg links Millrace to the saddle.',
    );
  if (w.proof)
    k.note(
      'A large paw takes up two turns, slipping the other end back one. Little teeth undo one turn on their own side.',
    );
}

function white(k) {
  const { s, w, heard } = k;
  const safe = rows.map((_, i) => shade(s, i));
  const control = safe.filter(Boolean).length;
  k.actor(M, 1, [14.221, 37.824, 0.019, -0.358], () => {
    if (!heard(0))
      return k.check(0, [
        [M, 'The line on the grass is ice. My wash is standing up without any pegs.'],
        [
          M,
          'The four little bottles came down on the fruit car. One from each row. You can tell which froze by the cork.',
        ],
        [
          M,
          'In the low rows the cold sinks. Up high it comes straight through. One spare sheet, if you want it. It only covers one tree.',
        ],
        [M, 'I’m trying to save at least half the hill. The winter garden can take some of the worst of it.'],
      ]);
    if (!w.proof)
      return k.tell([[M, 'The bottles are still under the line, in the same order as the spill gates.']]);
    if (control < 2)
      return k.tell([
        [M, 'We can give another row a chance. The slatted screens have three different heights.'],
        [
          M,
          'It’s the wind on the terrace and the saddle. At Windfall and the bank it’s the cold sliding down the hill.',
        ],
      ]);
    k.ask(
      M,
      control === 4
        ? 'Every cork stayed in. Shall I ring the press bell?'
        : 'It looks as if ' + control + ' rows can make it through. Ready for the cold?',
      [['frost', 'Stay for the cold snap']],
      () => {
        const frost = safe.reduce((v, q, i) => (q ? v : v | (1 << i)), 0);
        // A night already lived through cannot be undone by raising a screen.
        s.frostmark = frost;
        k.finish(
          [
            'For once nobody argues. Mica makes a little nest in a sock and tells me about her first winter underground.',
            [
              M,
              'Do you know what I missed most? Doorbells. There’s no satisfaction in asking someone to dig their own door and then acting surprised to see them.',
            ],
            !frost
              ? 'By morning every bottle is clear. A fringe of frost hangs from the unprotected nails.'
              : 'The morning is bright. Some of the petals have gone the colour of toast.',
            [
              M,
              'Hob has opened the porch for business. If he asks what I want, I’m owed a very large piece of pie.',
            ],
          ],
          control,
          frost,
          control === 4 ? 1 : 0,
        );
      },
      'Check the shelter again',
    );
  });
  for (const [i, [x, z]] of headTrees.entries()) {
    const covered = bit(s.shelter, i);
    k.site(
      'sheet' + i,
      i,
      [x - 0.967, z - 0.638, 0.061],
      'sheet',
      covered ? 'Take down the sheet' : s.shelter ? 'Move the sheet here' : 'Cover this tree with the sheet',
      () => {
        s.shelter = covered ? 0 : 1 << i;
        k.toast(
          covered ? 'The sheet comes away' : 'A roof over ' + rows[i],
          covered ? 'A ring of damp grass.' : 'The corners reach the ground.',
          'straw',
        );
      },
      { set: covered },
    );
    k.site(
      'cold' + i,
      1,
      [12.32 + i * 1.064, 36.585, 0.033],
      'cold',
      'Try the ' + sorts[roots[i]] + ' bottle',
      () => {
        w.proof |= 1 << i;
        const grip =
          i === 1 || i === 3 ? 'The cloth on the windward side is stiff.' : 'The ice begins at the ground.';
        const kept = covered
          ? 'A sheet over the whole truss.'
          : i === 1 || i === 3
            ? 'A little shelter on the high side.'
            : 'A way out for the cold in the grass.';
        k.say([
          safe[i] ? 'A soft rattle. The cork stays in.' : 'The cork’s stuck out. The bottom is solid ice.',
          safe[i] ? kept : grip,
        ]);
      },
      { kind: roots[i], ice: !safe[i] },
    );
    if (bit(w.proof, i)) k.note(districts[i] + (safe[i] ? '. The cork is in.' : '. The bottle froze.'));
  }
  if (!heard(0) || !w.proof || control >= 2)
    k.goal(
      'ice',
      !heard(0)
        ? 'Go to Mica on the washing green'
        : !w.proof
          ? 'Compare the bottles by the line'
          : 'See out the cold with Mica',
      1,
      4,
    );
  else k.goal('cloth', 'Arrange shelter for at least two rows', s.district, [2, 5, 5, 1][s.district], 6.8);
  if (heard(0))
    k.note(
      'One spare sheet can cover a tree. A windbreak helps up high. Low rows need a way to let cold air escape.',
    );
  if (s.shelter) k.note('The sheet is over ' + rows[safe.findIndex((_, i) => bit(s.shelter, i))] + '.');
}
export const tables = [
  [28.893, 31.763],
  [30.544, 31.763],
  [32.119, 31.763],
  [33.87, 31.763],
];
function picnic(k) {
  const { s, w, heard } = k;
  const chairs = w.pins.slice(0, 4).map((n) => n % 4);
  const total = chairs.reduce((a, b) => a + b, 0);
  k.actor(H, 0, [31.641, 33.236, 0.121, 3.072], () => {
    if (!heard(0))
      return k.check(0, [
        [
          H,
          'There was always a picnic in the high orchard when I was a lad. A tart for every family that could get up there.',
        ],
        [H, 'I stopped going. The picnic went on without me. Quite right too.'],
        ['You', 'Can we have it here instead?'],
        [
          H,
          'You’ll have four guests at least. Each little cloth takes three plates. A basket of windfalls will do a whole family.',
        ],
        [
          H,
          'Remember the ones we promise it to if there’s less than we need. That’s the only difficult part of giving a party.',
        ],
      ]);
    if (total < 4)
      return k.tell([
        [
          H,
          'The four of us and whoever wanders in with a cold nose. Put the extra plates out if you think the apples will hold.',
        ],
      ]);
    k.ask(
      H,
      total === 4
        ? 'Just the four families? I’ll keep a few plates handy.'
        : 'You think we can feed ' + total + ' families. Shall I invite them?',
      [['picnic', 'Set the places and stay until harvest']],
      () => {
        s.pledge = total;
        k.finish(
          [
            [H, 'Good. I shall wear the good sock.'],
            [P, 'You own two socks. One fits your left foot and the other fits the same foot, a little too well.'],
            [
              H,
              'Yes. You know a great deal about my socks for someone I don’t expect to see on the washing line.',
            ],
            [
              'Summer',
              'The petals go. The apples begin to smell through their skins. The porch fills with visitors.',
            ],
            [A, 'You should cut the first one. The knife’s in the cider house.'],
          ],
          total,
          chairs.reduce((v, q, i) => v | (q << (2 * i)), 0),
        );
      },
      'Leave a little time',
    );
  });
  k.actor(A, 0, [34.503, 32.988, 0.119, -2.88], () => {
    k.check(1, [
      [A, 'The bee with a single flower can start a family. Two busy routes can fill a basket.'],
      [A, 'If we can keep the birds out.'],
      [H, 'Anise.'],
      [A, 'I speak from a position of expertise.'],
    ]);
  });
  for (const [i, [x, z]] of tables.entries()) {
    const size = chairs[i];
    k.site(
      'places' + i,
      0,
      [x, z, 0.019],
      'table',
      size === 3 ? 'Clear the cloth' : 'Set a place on the cloth',
      () => {
        w.pins[i] = (size + 1) % 4;
        const now = total + (((size + 1) % 4) - size);
        k.toast(
          now === 1 ? 'One family invited' : now + ' families invited',
          now < 4 ? 'There are four of us for certain.' : 'A basket for each family.',
          'catch',
        );
      },
      { count: size },
    );
  }
  for (const [i, [x, z]] of headTrees.entries()) {
    const poll = donor(s, i),
      water = flow(s).wet[i];
    k.site(
      'buds' + i,
      i,
      [x - 0.77, z + 0.88, 0.131],
      'bud',
      'Feel the new buds',
      () => {
        const bees =
          poll.mask & 14
            ? 'The open clusters are swelling.'
            : poll.mask === 1
              ? 'Only the little hand ties are swelling.'
              : 'The petals came away bare.';
        k.check(i + 2, [
          bees,
          water ? 'The earth holds ' + water + ' measures.' : 'Cracks between the roots.',
          bit(s.frostmark, i) ? 'A few black edges.' : 'No frost marks.',
        ]);
      },
      { kind: roots[i], set: !!poll.mask },
    );
    if (heard(i + 2))
      k.note(
        districts[i] +
          '. ' +
          (poll.mask & 14 ? 'Open clusters thickening.' : poll.mask ? 'Only the hand ties.' : 'No fruit yet.') +
          ' ' +
          water +
          ' measures of water.',
      );
  }
  k.goal(
    'porch',
    !heard(0)
      ? 'Talk about the picnic with Hob'
      : total < 4
        ? 'Lay the cloths for at least four families'
        : 'Agree the guest list with Hob',
    0,
    3,
    5.74,
  );
  if (heard(0))
    k.note(total + ' families. One basket of fruit per family. I can still check for buds and change the water.');
}
export const blossom = [
  {
    play: carpenter,
    past: (r) =>
      r.out === 1
        ? 'No foreign pollen made it on the very first visit.'
        : 'The first visit with foreign pollen was at ' + (districts[r.out - 2] ?? 'the hill') + '.',
  },
  {
    play: wrist,
    past: (r) =>
      'Four matching Russet branches, one with ' +
      (sorts[r.out] ?? 'foreign') +
      ' pollen, one with Russet, one sealed and one left open.',
  },
  {
    play: sleeves,
    past: (r, s) => [
      'A linen sleeve warms its flower. Among equally warm branches, ' +
        (joins(1, s.log[13]?.out) ? 'the stranger took.' : 'none took.'),
      'Nightcap can set fruit on any of the other three. Russet takes Lamplight too.',
    ],
  },
  {
    play: crossing,
    past: (r) => 'Sweet peas over ' + (names[r.out - 1] ?? 'a pass') + '. Velvet has the right of way overhead.',
  },
  {
    play: white,
    past: (r) =>
      r.mark
        ? 'Frost touched ' + rows.filter((_, i) => bit(r.mark, i)).join(' and ') + '.'
        : 'We kept all four rows clear of frost.',
  },
  {
    play: picnic,
    past: (r) =>
      'I invited ' + r.out + ' families to a picnic on Hob’s porch. That’s how many baskets of fruit we promised.',
  },
];

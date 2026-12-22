import { picnic } from './orchard-company.js';
import { gates, districts } from './orchard-land.js';
import { finale } from './orchard-state.js';
import { stars, ownPlace } from './orchard-dry.js';
import {
  bit,
  count,
  roots,
  rows,
  sorts,
  headTrees,
  beds,
  edges,
  flow,
  harvest,
  groveLine,
  fruitReport,
} from './orchard-year.js';
const { PI, cos, sin } = Math;

const patches = [
  [34.9, 13.132],
  [46.266, 36.772],
  [31.711, 14.271],
  [33.846, 11.889],
];
export const screens = [
  [34.987, 8.62],
  [46.188, 31.153],
  [31.831, 9.312],
  [35.883, 14.846],
];
export const bedsides = [
  [31.48, 12.83],
  [47.91, 35.162],
  [28.773, 14.26],
  [34.849, 8.227],
];

function bed(k, i) {
  const { s, season } = k;
  const [d, x, z] = beds[i];
  const index = i + 1,
    existing = s.planted === index,
    now = existing ? s.seed : s.cuts[i];
  const name = existing && s.step < 28 ? 'apple' : sorts[now];
  const use = () => {
    if (existing || now) {
      if (existing && s.step < 28) {
        if (k.n === 5) return k.tell(['One pink pip, under two paws of damp earth.']);
        if (k.n < 12) return k.tell(['The stone hasn’t moved. A white thread has come out of the pip.']);
        if (k.n < 24) return k.tell(['Two leaves a little wider than my ears. Either sort of ears.']);
        return k.tell(['A new tree, full of tight little buds. The bark smells of home.']);
      }
      if (k.season.bloom) {
        s.pollen = now;
        k.toast(name + ' pollen', 'A brush of gold on my cheek.', 'pollen');
        return;
      }
      if (existing && s.step < 30)
        return k.tell(['There’s a ring of pink in every petal. A small, determined tree.']);
      if (!s.hold || s.hold !== now) {
        s.hold = now;
        k.toast(name + ' wood', 'A living tip for a different stock.', 'prune');
        return;
      }
      k.tell(['This one is already growing here.']);
      return;
    }
    if (s.step === 5 && !s.planted) {
      if (!s.work.tool) return k.tell(['A hollow where a little tree used to be. The earth is quite soft.']);
      s.planted = index;
      s.seed = s.work.tool === 2 ? 1 : [4, 2, 4, 3, 2, 4, 3, 2][i];
      k.say(
        [
          s.work.tool === 2
            ? 'I tuck the rooted sucker in. A single bud sticks out.'
            : 'The pip sticks to my nose. On the second try the earth closes over it.',
          [
            'Anise',
            'Wherever I bury an acorn, somebody moves the hill. I’ll put a little ring of stones round yours.',
          ],
        ],
        'plant',
      );
      return;
    }
    if (!s.hold) return k.tell(['Loose earth. A rooted cutting would stand here.']);
    const wood = s.hold;
    k.ask(
      'Fresh soil',
      'Root the ' + sorts[wood] + ' here? This planting will stay.',
      [['set', 'Tuck in the root']],
      () => {
        s.cuts[i] = wood;
        s.hold = 0;
        k.say(['The fibres catch. There’s a space to grow on either side.'], 'plant');
      },
    );
  };
  const label =
    existing || now
      ? season.bloom && (!existing || s.step >= 28)
        ? 'Brush the ' + name
        : 'Visit the ' + name + ' tree'
      : s.step === 5 && s.work.tool && !s.planted
        ? 'Nestle it in the earth'
        : s.hold
          ? 'Root the ' + sorts[s.hold]
          : 'Nose at the soft earth';
  k.site('bed' + i, d, [x, z + 0.24, 0.035], 'bed', label, use, { planted: !!now, kind: now, marker: existing });
}
function stock(k, i) {
  const { s, season } = k;
  const [x, z] = headTrees[i],
    base = roots[i],
    name = sorts[base];
  const bud = s.graft[i];
  const branch = [x, z + 0.353, 0.361];
  if (season.bloom) {
    const taking = !s.pollen || s.pollen === base;
    k.site(
      'tree' + i,
      i,
      branch,
      'twig',
      taking ? 'Brush a ' + name + ' blossom' : 'Touch the ' + name + ' with ' + sorts[s.pollen] + ' pollen',
      () => {
        if (taking) {
          s.pollen = base;
          k.toast(
            name + ' pollen',
            s.fed[i] ? 'A thread still marks the branch I touched earlier.' : 'A soft dust collects in my fur.',
            'pollen',
          );
          return;
        }
        const type = s.pollen;
        s.fed[i] = type;
        s.pollen = 0;
        k.say(
          ['There. Some of the ' + sorts[type] + ' dust came off. I twist a grass tie just behind the flower.'],
          'pollen',
        );
      },
      { kind: base, bloom: true, tie: s.fed[i] },
    );
  } else if (season.fruit) {
    const crop = s.step === finale ? harvest(s) : s.step >= 30 ? s.last : s.first;
    k.site(
      'tree' + i,
      i,
      branch,
      'twig',
      'Inspect the ' + name + ' crop',
      () => {
        k.tell([fruitReport(crop, i), groveLine(s, i)]);
      },
      { kind: base, tie: crop.yield[i] },
    );
  } else {
    const can = s.hold && s.hold !== base;
    k.site(
      'tree' + i,
      i,
      branch,
      'twig',
      can ? 'Bind ' + sorts[s.hold] + ' to ' + name : s.hold ? 'Put down the ' + name : 'Take a ' + name + ' tip',
      () => {
        if (can) {
          const tip = s.hold;
          const set = () => {
            const old = s.graft[i];
            s.graft[i] = tip;
            s.hold = old;
            k.say(
              [
                'Green touches green. A little wax keeps the joint dry.',
                old
                  ? 'I’m still holding the ' + sorts[old] + ' it replaced.'
                  : 'The new branch carries the buds it came with.',
              ],
              'prune',
            );
          };
          if (bud)
            k.ask(
              'The joint',
              'There’s only room for one graft. Lift the ' + sorts[bud] + '?',
              [['swap', 'Exchange the two']],
              set,
            );
          else set();
        } else {
          s.hold = s.hold ? 0 : base;
          k.toast(
            s.hold ? name + ' wood' : 'The tip slips back into the cut',
            s.hold ? 'A thread of bark still holds a few pale roots.' : 'My mouth is free.',
            'prune',
          );
        }
      },
      { kind: base, tie: bud },
    );
  }
  const [u, v] = patches[i];
  if (s.step >= 9) {
    const fixed = bit(s.refuge, i);
    const set = bit(s.tubes, i),
      full = count(s.tubes) >= 2;
    k.site(
      'nest' + i,
      i,
      [u, v, 0.036],
      'nest',
      fixed ? 'Look in the roof' : set ? 'Lift the reed bundle' : 'Give the bees a room',
      () => {
        if (fixed) return k.tell(['A fan of fresh sawdust. Someone is moving in.']);
        if (!set && full) return k.tell(['Both bundles are up. There’s an empty hook here.']);
        s.tubes ^= 1 << i;
        k.toast(
          set ? 'The reeds come away' : 'A dry roof over clean reeds',
          set
            ? 'I keep the bundle in my sling.'
            : i === 2 && s.dead !== 2
              ? 'The snag here is still busy too.'
              : 'One front door for each bee.',
          'straw',
        );
      },
      { set: set || fixed },
    );
  }
  if (s.step >= 10) {
    const [x, z] = screens[i];
    const now = s.winds[i];
    k.site(
      'screen' + i,
      i,
      [x, z + 0.27, 0.25],
      'screen',
      ['Unroll the screen', 'Lift its lower edge', 'Roll up the screen'][now],
      () => {
        s.winds[i] = (now + 1) % 3;
        k.toast(
          ['A solid windbreak', 'A gap at the roots', 'Open to the weather'][now],
          [
            'The grass lies down on the sheltered side.',
            'The lowest grass stirs.',
            'The full height of the tree is in the wind.',
          ][now],
          'turnscreen',
        );
      },
      { now },
    );
  }
  if (s.step >= 18) {
    const [mx, mz] = bedsides[i];
    const set = bit(s.mats, i),
      full = count(s.mats) >= 2;
    k.site(
      'mat' + i,
      i,
      [mx, mz, 0.024],
      'mat',
      set ? 'Roll back the mulch' : 'Cover the roots',
      () => {
        if (!set && full)
          return k.tell(['The two woven mats are already out. A roll of straw would cover the whole basin.']);
        s.mats ^= 1 << i;
        k.toast(
          set ? 'Bare soil' : 'A mat of straw',
          set ? 'Another row could use this.' : 'A damp ring is already forming against the roots.',
          'straw',
        );
      },
      { set },
    );
  }
  if (s.step >= 19) {
    const set = bit(s.nets, i);
    k.site(
      'net' + i,
      i,
      [x + 0.967, z, 0.097, -0.739],
      'net',
      set ? 'Fold the net' : 'Keep the jays out',
      () => {
        s.nets ^= 1 << i;
        k.toast(
          set ? 'Open branches' : 'Bird netting',
          set ? 'A blue feather drifts down.' : 'There’s still room for insects to come and go.',
          'turnscreen',
        );
      },
      { set },
    );
  }
}
export function sluiceLocation(i) {
  return [30 + (i - 1.5) * 1.61, 8.475, 0.164];
}
function boards(k) {
  const { s } = k;
  const { open, left } = flow(s);
  for (let i = 0; i < 4; i++) {
    const slat = s.slats[i];
    k.site(
      'gate' + i,
      1,
      sluiceLocation(i),
      'gate',
      () =>
        rows[i] +
        '  ·  ' +
        (slat === 3 && !k.rat
          ? 'Lower the board'
          : slat === 0 && k.rat
            ? 'Pull it right up'
            : k.rat
              ? 'Drop one notch'
              : 'Lift one notch'),
      () => {
        s.slats[i] = (slat + (k.rat ? -1 : 1) + 4) % 4;
        const status = flow(s);
        const shifted = status.open.map((n, j) => (n !== open[j] ? rows[j] + ' ' + n : '')).filter(Boolean);
        const note = shifted.length
          ? shifted.join('  ·  ')
          : status.left
            ? 'Some water still spills into the pond.'
            : 'The new notch is dry.';
        k.toast('Open notches  ' + s.slats[i], note, 'sluice');
      },
      { slat, flow: open[i] },
    );
  }
  k.site(
    'level',
    1,
    [26.208, 8.94, 0.047, 0.28],
    'gauge',
    'Watch the floats',
    () => {
      const { available } = flow(s);
      k.tell([
        [
          'The spill',
          'The spring fills ' +
            available +
            ' measures. ' +
            (left ? left + ' spill into the pond.' : 'None spill over.'),
        ],
        'Red Row takes ' +
          open[0] +
          ', the terrace ' +
          open[1] +
          ', the bank ' +
          open[2] +
          ' and High Row ' +
          open[3] +
          '.',
        'The lowest notches fill first, from left to right.',
      ]);
    },
    { left },
  );
}
function hedges(k) {
  const { s } = k;
  for (let i = 0; i < edges.length; i++) {
    const [u, v] = edges[i];
    for (const [d, other] of [
      [u, v],
      [v, u],
    ]) {
      const [x, z, yaw] = gates[d][other];
      const set = bit(s.strips, i);
      k.site(
        'strip' + i + 'at' + d,
        d,
        [x + 1.68 * cos(yaw) - 1.21 * sin(yaw), z - 1.68 * sin(yaw) - 1.21 * cos(yaw), 0.017, yaw + PI],
        'strip',
        set ? 'Lift the flowers by the roots' : 'Join the flowers to ' + districts[other],
        () => {
          if (!set && count(s.strips) >= 3)
            return k.tell([
              'Three long strips in flower and an empty basket. There isn’t enough turf to go all the way round.',
            ]);
          s.strips ^= 1 << i;
          k.toast(set ? 'Turf rolled up' : 'A flowering path', districts[u] + ' to ' + districts[v], 'plant');
        },
        { set },
      );
    }
  }
}
export function tend(k) {
  const { n, s } = k;
  if (n >= 5) for (let i = 0; i < beds.length; i++) bed(k, i);
  if (n >= 6) for (let i = 0; i < 4; i++) stock(k, i);
  if (n >= 7) boards(k);
  if (n >= 11) hedges(k);
  if (n >= 27 && k.season.sun === 3) {
    for (const [i, [x, z]] of stars.entries()) {
      const mode = Math.floor(s.glass / 3 ** i) % 3;
      k.site(
        'hood' + i,
        2,
        [x, z, 0.015],
        'shade',
        'Watch the night path',
        () => {
          k.tell([
            mode === 0
              ? 'A flurry of petals in the light.'
              : mode === 1
                ? 'A hood over the lamp and a clear space for my paws.'
                : 'A dark stretch of grass.',
          ]);
        },
        { mode },
      );
    }
  }
  if (n >= 28 && s.marker) {
    const [d, x, z] = ownPlace(s);
    k.site(
      'name',
      d,
      [x + 0.669, z + 0.739, 0.054],
      'name',
      'Read the carving',
      () => {
        k.tell([
          s.marker === 1
            ? 'Second Breakfast. The last letters go round the back.'
            : 'A clean space above the old marks. There’s room to choose.',
        ]);
      },
      { named: s.marker === 1 },
    );
  }
  if (n >= 20)
    k.site(
      'branch',
      3,
      [27.046, 22.831, 0.393],
      'branch',
      s.cut === 1 ? 'Study the new stump' : 'Listen to the low bough',
      () => {
        k.tell([
          s.cut === 1
            ? 'Two rings very close together. A little tip is pushing up beside the stump.'
            : s.cut === 2
              ? 'The prop creaks. The bough is high enough for a sitting fox.'
              : 'A fork of green wood over the road. Blue down lines the upper side.',
        ]);
      },
      { cut: s.cut, bloom: k.season.bloom, fruit: k.season.fruit, radius: 0.772 },
    );
  if (s.path && n >= 33)
    k.site('roadway', 3, [0, 0, 0], 'roadway', null, null, { path: s.path, ramp: s.tread, roots: s.hedge });
  if (s.bridge) {
    const [x, z] = [
      [11, 25.766],
      [28, 26.521],
      [45, 24.504],
    ][s.bridge - 1] ?? [11, 25.766];
    k.site(
      'vines',
      3,
      [x, z, 0.021],
      'vine',
      'Listen to the sweet peas',
      () => {
        k.tell(['A thread of shade across the path. A small black carpenter slips between the leaves.']);
      },
      { radius: 0.453 },
    );
  }
  if (s.dead === 2)
    k.site('snag', 2, [21.4, 19.67, 0.021], 'snag', 'Smell the stump', () => {
      k.tell([
        'A neat stack of crumbs, like bread on a plate. Two cuts in the fallen limb. The middle piece is on the roof at Red Row.',
      ]);
    });
  if ((s.hold || s.pollen) && !k.has('short')) {
    k.site('wash', 1, [27.723, 27.774, 1.143], 'wash', 'Wash my paws', () => {
      s.hold = s.pollen = 0;
      k.toast('Clean to the elbows', 'The water clears.', 'water');
    });
  }
  if (s.pollen)
    k.soak(() => {
      s.pollen = 0;
      k.toast('A little cloud of gold', 'The pond takes the pollen.', 'water');
      return true;
    });
  if (s.pollen) k.note('I’m carrying ' + sorts[s.pollen] + ' pollen.');
  if (s.hold) k.note('I have a living ' + sorts[s.hold] + ' tip.');
  if (n >= 6) k.note(groveLine(s, s.district));
}
export function retirement(k) {
  const { s } = k;
  picnic(k);
  const time = [
    'Let spring come',
    'Stay until the fruit colours',
    'Wait for a dry year',
    'Rest through the winter',
  ];
  k.note('The orchard remembers what I plant. The turn of the seasons is mine now.');
  k.note('There’s a quiet seat above the dogleg and a blanket on Hob’s porch.');
  if (k.season.fruit) k.note(fruitReport(harvest(s), s.district));
  for (const [d, [x, z, h]] of [
    [0, [30.354, 33.544, 0.528]],
    [3, [43, 8.11, 0.497]],
  ]) {
    k.site('blanket' + d, d, [x, z, h], 'rug', time[s.cycle], () => {
      k.ask(
        'A warm seat',
        time[s.cycle] + '? The trees stay where you planted them.',
        [['yes', 'Curl up']],
        () => {
          s.cycle = (s.cycle + 1) % 4;
          s.dusk = 0;
          s.company = 0;
          s.spread.fill(0);
          if (!s.cycle) s.fed = [0, 0, 0, 0];
          s.pollen = 0;
          k.toast(
            'The Borrowed Orchard',
            ['Pale bark', 'First petals', 'A new harvest', 'A long, dry summer'][s.cycle],
            'turn',
          );
        },
      );
    });
  }
  k.site(
    'night',
    2,
    [13, 34, 0.017],
    'lantern',
    s.dusk ? 'Stay until daylight' : 'Watch the stars come out',
    () => {
      s.dusk = 1 - s.dusk;
      k.toast(
        s.dusk ? 'Out of the dark' : 'Trees in the sun',
        s.dusk ? 'A little hum in the roof.' : 'Three shadows in the grass.',
        'turn',
      );
    },
  );
}

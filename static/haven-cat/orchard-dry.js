import { bit, count, headTrees, roots, rows, sorts, flow, shade, donor, beds } from './orchard-year.js';
import { districts } from './orchard-land.js';
const A = 'Anise',
  P = 'Plover',
  M = 'Mica',
  H = 'Hob',
  V = 'Velvet';
const { PI } = Math;
const when = (y) => y - 4.63;

function under(k) {
  const { s, w, heard } = k;
  const crew = bit(s.credit, 2),
    rope = s.cut !== 2;
  const free = w.open === 3;
  k.actor(M, 1, [25.554, 26.216, when(6.063), 1.208], () => {
    if (!free)
      return k.check(0, [
        [
          M,
          'Listen. There’s a knock below the bridge. That’s a pipe with a head of water and nowhere to send it.',
        ],
        [M, 'The two floats are caught on a wooden box just past the steps. Even the fish have got opinions.'],
        [
          M,
          crew
            ? 'My crew can hold the first rope at the post. After that you’re in charge.'
            : 'I could do this myself if somebody would let me borrow the other set of teeth.',
        ],
        [
          M,
          rope
            ? 'We still have the good rope. The dry end is on the west side of the steps.'
            : 'Our long rope is under that branch. I’ve got a very short one at the steps.',
        ],
      ]);
    k.tell([[M, 'The box is up on the bridge. Try to open it before Anise pecks it to bits.']]);
  });
  k.actor(A, 1, [28.858, 25.611, when(6.061), -1.211], () => {
    k.check(1, [
      [A, 'My brother had feet like yours. Pink up to about here.'],
      ['You', 'My small feet?'],
      [A, 'An unfortunate object to be born with when everybody you meet introduces themselves with a handshake.'],
      [A, 'The lid has his mark on it. Two long claws and one short. He trapped the other one in a school desk.'],
    ]);
  });
  k.site(
    'post',
    1,
    [27.081, 26.627, when(6.084)],
    'coil',
    w.tool ? 'Feel the strain in the rope' : 'Put the rope round the post',
    () => {
      if (w.tool)
        return k.tell([
          rope
            ? 'A long, sound line. I can take the weight from here.'
            : 'A very short rope. It just reaches the first landing.',
        ]);
      w.tool = 1;
      if (crew) w.open |= 1;
      k.say(
        [
          crew
            ? 'Mica’s crew holds the western float clear. The eastern one bobs in the water.'
            : 'The west float strains against the line. The old post creaks.',
        ],
        'catch',
      );
    },
    { set: !!w.tool },
  );
  const raise = (i, dry) => {
    const flag = 1 << i;
    if (w.open & flag) return k.tell(['The little cork stands proud. A dark stream runs along the pipe.']);
    if (!i && k.rat && !dry)
      return k.tell(['I can just get my teeth round the ring. The current is stronger than I am.']);
    if (i && !k.rat && !dry)
      return k.tell(['A fine cord drawn through a hole in the side of the box. My paw will never fit.']);
    if (!w.tool && !w.open && !k.P.inWater)
      return k.tell(['Too much strain to lift from up here without a rope.']);
    w.open |= flag;
    if (w.open === 3) {
      s.spring |= 2;
      if (crew || !w.tool) s.spring |= 4;
      k.say(
        [
          'A rush of air. The spring bubbles out and washes the dust clean off the box.',
          [
            M,
            (crew || !w.tool ? 'Two measures' : 'Another measure') +
              ' at the spill. And something under the bridge for Anise. I’ll put it on the boards.',
          ],
        ],
        'water',
      );
    } else
      k.say(
        [
          i
            ? 'The cord slides off the box. The other float sinks a little lower.'
            : 'One cork comes right up out of the water. The far end is still held by a piece of fine cord.',
        ],
        'water',
      );
  };
  for (const [i, x] of [27.235, 28.812].entries()) {
    const id = 'cork' + i;
    k.site(
      id,
      1,
      [x, 29.119, when(5.459)],
      'buoy',
      i ? 'Feel for the fine line' : 'Lift the heavy cork',
      () => {
        if (!k.P.inWater) return k.tell(['From here the wooden box is just a darkness in the water.']);
        raise(i, false);
      },
      { set: bit(w.open, i), kind: i, radius: 0.887 },
    );
  }
  k.site(
    'short',
    1,
    [28.006, 27.76, when(5.78)],
    'coil',
    w.tool ? 'Draw on the line' : 'Lean over the landing',
    () => {
      if (!w.tool)
        return k.tell([
          'There’s a wooden box caught between two floats. A coil on the bridge ends in a small iron hook.',
        ]);
      if (!(w.open & 1)) return raise(0, true);
      if (free) return k.tell(['The current has cleared both pipes.']);
      if (rope || crew) return raise(1, true);
      k.check(2, [
        'The short rope won’t reach the far float.',
        [M, 'If you can get the knot as far as here, give me a shout and I’ll take the weight.'],
      ]);
    },
    { set: !!w.tool, radius: 0.871 },
  );
  k.contact('short', () => {
    if (w.tool && heard(2)) raise(1, true);
  });
  k.site(
    'box',
    1,
    [27.893, 25.82, when(6.066)],
    'cache',
    free ? 'Lift the lid' : 'Look between the planks',
    () => {
      if (!free) return k.tell(['A pale rectangle under a ripple. Every so often a hook turns in the light.']);
      k.finish(
        [
          'The box has four little cups in it. Three hold polished apple pips. The fourth has a hole in the bottom.',
          [A, 'I thought it would be his ashes. I don’t know why I thought that.'],
          [M, 'Where is he?'],
          [
            A,
            'Somewhere over the other side of the bay. We had an argument and he went away and I’m embarrassed to say how long ago that was.',
          ],
          [
            A,
            'He made the cups the first year the spring ran dry. The fourth one’s for the pond. He always said the pond was a mouth too.',
          ],
          [M, 'Meet me by the spill. That’s a useful sort of argument.'],
        ],
        crew ? 2 : rope ? 1 : 3,
        w.tool,
        w.tool ? 0 : 2,
      );
    },
    { set: free },
  );
  k.goal(
    'bridge',
    free
      ? 'Open the box for Anise'
      : heard(0)
        ? 'Free both floats beside the landing'
        : 'Look under the bridge with Mica',
    1,
    0,
    5.59,
  );
  if (heard(0)) k.note('The two corks are beyond the south landing. There’s a rope at the west post.');
  if (heard(2)) k.note('Mica can hold my end if I call from the landing.');
  if (w.open)
    k.note(
      free
        ? 'Water in the old pipe. Anise’s box came to the surface.'
        : w.open === 1
          ? 'The west cork is free.'
          : 'The east cork is free.',
    );
}

export const thirsty = [3, 2, 2, 3];
export function portions(s) {
  const { wet, left } = flow(s);
  const enough = wet.reduce((n, w, i) => n + Number(w >= thirsty[i]), 0);
  const awake = wet.filter(Boolean).length;
  return {
    enough,
    awake,
    wet,
    left,
    shared: left >= 1 && awake === 4 && enough >= 2,
    deep: awake === 4 && enough >= 3,
  };
}
function fourth(k) {
  const { s, heard } = k;
  const { enough, awake, wet, left, shared, deep } = portions(s);
  k.actor(M, 1, [30.267, 10.483, 0.021, -0.461], () => {
    if (!heard(0))
      return k.check(0, [
        [
          M,
          'The dry year wants three on Red, two on the terrace, two on the bank and three on High. The spring won’t do it.',
        ],
        [
          M,
          'I want every root to get something. Then three full drinks for the trees or two and one for the pond.',
        ],
        [
          M,
          'Each of those woven mats keeps a measure round the roots. We have two. The little hooks are by the trees.',
        ],
        [
          M,
          'The first three cups stand for full shares. The fourth has a hole. It drains into the pond, which is how the frogs like it.',
        ],
      ]);
    if (!shared && !deep)
      return k.tell([
        [
          M,
          awake < 4
            ? ['One dry corner. ', rows[wet.indexOf(0)], ' still has no water at all.'].join('')
            : enough < 2
              ? 'We haven’t got two full drinks for the trees yet.'
              : 'Two full drinks. We can have a third or leave something for the pond.',
        ],
        [M, 'We can still change it. The cups just tell me what to promise.'],
      ]);
    const frog = shared && left > 0;
    const extra = frog && deep;
    const claim = extra
      ? 'All four cups, initials and everything. I didn’t think we could do that.'
      : frog
        ? 'A drink for the pond. Some of the trees won’t fill their baskets.'
        : 'Three full drinks for the orchard. We’ll need to watch the pond.';
    k.ask(
      M,
      claim + ' Shall I cut the mark?',
      [['mark', 'Mark the low water']],
      () => {
        s.thirst = extra ? 3 : frog ? 1 : 2;
        if (frog) s.hollow |= 1;
        k.finish(
          [
            [M, 'My mother used to tell me the hole in the last cup was because frogs can’t lift a cup.'],
            [A, 'My brother told me it was to stop us drinking it.'],
            [M, 'I consider these two very good reasons for the same hole.'],
            [V, 'Something with my pollen on it is eating my dinner. And I am fast asleep when it does it.'],
            [A, 'She’s been waiting until dark in the winter garden. Bring your quiet feet.'],
            ['Nightfall', 'The white flowers come out with the stars. The dark smells of pears.'],
          ],
          s.thirst,
          wet.reduce((v, n, i) => v | (n << (3 * i)), 0),
          extra ? 3 : frog ? 1 : 0,
        );
      },
      'Try another division',
    );
  });
  k.site(
    'bowls',
    1,
    [31.877, 10.316, 0.019],
    'portions',
    'Look into the four cups',
    () => {
      k.check(1, [
        'Red Row has ' + wet[0] + ' of three. The terrace has ' + wet[1] + ' of two.',
        'The bank has ' + wet[2] + ' of two. High Row has ' + wet[3] + ' of three.',
        enough +
          ' full shares. ' +
          (left ? 'A thread of water through the bottom of the fourth cup.' : 'The cup with the hole is dry.'),
      ]);
    },
    { count: enough, wet: !!left },
  );
  if (!heard(0) || deep || shared)
    k.goal('promise', heard(0) ? 'Tell Mica where the water goes' : 'Meet Mica at the spill', 1, 1);
  else {
    k.goal('divide', 'Share out the spring in a dry year', 1, 1);
    if (count(s.mats) < 2)
      k.goal('straw', 'Find a use for the woven mats', s.district, [2, 5, 5, 1][s.district], 6.11);
  }
  if (heard(0)) {
    k.note(
      'The four rows need 3, 2, 2, 3. Everyone gets something. Three full drinks for the trees, or two and one for the pond.',
    );
    k.note('Wet soil including mats, ' + wet.join(', ') + '. ' + left + ' left for the pond.');
    k.note(
      'Each of two woven mats holds one measure at the roots. A board can stop a measure reaching a lower notch elsewhere.',
    );
  }
}

export const stars = [
  [13.164, 31.855],
  [14.378, 26.348],
  [22.561, 24.752],
  [26.129, 19.173],
  [27.661, 15.666],
];
const homes = ['garden', 'bend', 'fork', 'upper path', 'last flower'];
function moth(k) {
  const { s, w, heard } = k;
  const shade = (i) => w.pins[i] % 3;
  const flow = () => {
    const x = stars.map((_, i) => shade(i));
    let n = 0;
    // A bright patch dazzles the visitors. A great stretch of unlit path
    // interrupts the tour by foot. A hooded shade is narrower than a flower.
    while (n < 5 && x[n] !== 0) n++;
    return { n, safe: !x.includes(2) || !x.some((v, i) => v === 2 && x[i + 1] === 2) };
  };
  const { n, safe } = flow();
  k.actor(V, 2, [12.026, 33.489, 0.532, 0.573], () => {
    if (!heard(0))
      return k.check(0, [
        [
          V,
          'See that pale speck worrying the lantern? She’s due at the Nightcap wood. Four flowers open there after the bees go to bed.',
        ],
        [
          V,
          'The new path kept every visitor safe except the ones who fly. I want to try leading her out with the lamps shaded.',
        ],
        [
          V,
          'There are five lamps, from here to Blue Row. Each has a hood. A dark patch for a moth is a very long step for a fox.',
        ],
        [
          V,
          'Let me know what happens at the last flower. If you’re light on your feet you can work a hood from underneath.',
        ],
      ]);
    if (n < 5 || !heard(4))
      return k.tell([
        [
          V,
          'She stops at the first bright light. With two completely dark lamps in a row, a passenger would be in trouble too.',
        ],
      ]);
    k.ask(
      V,
      safe
        ? 'She made it, and there’s light left to see by. Keep this arrangement?'
        : 'She made it. Hob won’t be able to see along that path. Keep it for the night visitors?',
      [
        ['leave', 'Keep the hoods this way'],
        ['light', 'Light the path for travellers'],
      ],
      (id) => {
        const moth = id === 'leave';
        s.hollow = (s.hollow & 1) | (safe || !moth ? 2 : 0) | (moth ? 4 : 0);
        s.glass = moth ? stars.reduce((v, _, i) => v + shade(i) * 3 ** i, 0) : 0;
        k.finish(
          [
            [
              V,
              moth
                ? 'I have found my night shift. We shall have to work out who gets Tuesdays.'
                : 'I suppose the night shift will have to work in the shadows. I have always been a great admirer of shadows.',
            ],
            [V, 'There was a tuft of pollen I didn’t recognise. Your own tree has come into flower.'],
            [A, 'I think you should see it before you tell anybody what sort of tree it is. Especially me.'],
            ['Morning', 'Anise is waiting by the little ring of stones.'],
          ],
          moth ? (safe ? 3 : 1) : 2,
          s.glass,
          safe && moth ? 2 : 0,
        );
      },
      'Try the hoods again',
    );
  });
  for (const [i, [x, z]] of stars.entries()) {
    const state = shade(i);
    const set = () => {
      w.pins[i] = (state + (k.rat ? 2 : 1)) % 3;
      const after = flow();
      w.seen &= ~16;
      const note =
        after.n === 5
          ? 'Something pale circles the last flower.'
          : after.n > i
            ? 'A pale shape slips away towards the ' + homes[after.n] + '.'
            : after.n === i
              ? 'The little wings turn towards me.'
              : 'A rustle of leaves.';
      k.toast(['A bright face', 'A narrow pool of light', 'Completely shaded'][w.pins[i]], note, 'turnscreen');
    };
    k.site(
      'lantern' + i,
      2,
      [x, z, 0.021],
      'shade',
      () => ['Turn the hood', 'Narrow the beam', 'Ease the hood back'][state],
      set,
      { mode: state },
    );
    const [otherX, otherZ] = stars[i + 1] ?? [31, 12];
    const dx = otherX - x,
      dz = otherZ - z;
    const f = i === 4 ? 0.688 : 0.44;
    k.site(
      'wing' + i,
      2,
      [x + dx * f, z + dz * f, 0.037],
      'nightbud',
      i === 4 ? 'Smell the last flower' : 'Follow the night scent',
      () => {
        if (i === 4 && n === 5) {
          k.check(4, [
            'A pale wing beats behind my ear. A little star of gold comes off on the flower.',
            safe
              ? 'A broken trail of light runs back to the winter garden.'
              : 'Between two of the posts I can’t see my own paws.',
          ]);
        } else
          k.tell([
            n > i
              ? 'A dusting on the lower petal, in the shape of a little white foot.'
              : 'The flower has only my scent on it.',
          ]);
      },
      { set: n > i },
    );
  }
  if (!heard(0) || (n === 5 && heard(4)))
    k.goal(
      'sleep',
      heard(4) ? 'Agree on the night path with Velvet' : 'Wait up with Velvet in the winter garden',
      2,
      0,
    );
  else
    k.goal(
      'flight',
      n === 5 ? 'Look for pollen at the last flower' : 'Follow the pale wings from the garden to Blue Row',
      2,
      n < 2 ? [14, 28] : n < 4 ? [24, 22] : 5,
      6.1,
    );
  if (heard(0))
    k.note(
      'Five lanterns along the path to Blue Row. The moth stops at a bright lamp. Two black stretches leave travellers blind.',
    );
  if (heard(4))
    k.note(
      safe
        ? 'Hooded light leaves a way through for both.'
        : 'A visitor made the crossing, but there’s a long patch of dark.',
    );
}

const ringPlaces = [
  [0, 1.053],
  [-0.931, 0.173],
  [0.813, -0.329],
  [-0.812, -0.866],
];
export function ownPlace(s) {
  return beds[s.planted - 1] ?? beds[5];
}
function stones(k) {
  const { s, w, heard } = k;
  const [d, x, z] = ownPlace(s);
  const pip = s.log[5]?.out !== 2;
  const type = s.seed || 4;
  const clear = bit(w.open, 0) && bit(w.open, 2);
  const complete = clear && w.tool;
  const set = (i) => {
    if (bit(w.open, i)) return k.tell(['A little bridge of roots still holds the earth together.']);
    if (i === 1 || i === 3) {
      const noise =
        i === 1
          ? 'A high note. The stone rocks on a thick live root.'
          : 'A lower note, but still a ring. Five little roots have gone through the hole in the stone.';
      w.proof |= 1 << i;
      k.say([noise, 'I leave that one alone.']);
    } else {
      w.open |= 1 << i;
      k.say(
        [
          i === 0
            ? 'A stone worn smooth on both sides. It comes away with a sigh.'
            : 'A flat stone. The white roots go under it in two neat rows.',
          w.open === 5
            ? 'A little wooden spoon between the stones. There’s a mark on the handle.'
            : 'I can feel one end of a strip of wood.',
        ],
        'prune',
      );
    }
  };
  k.actor(A, d, [x + 1.196, z + 1.069, 0.023, -1.96], () => {
    if (!complete)
      return k.check(0, [
        [
          A,
          'I found a bit of my brother’s work here too. I used stones from an old path when I put this ring down. Something came with them.',
        ],
        [
          A,
          'There’s a piece of wood under two of the loose stones. The stones over live roots ring if you tap them.',
        ],
        [A, 'I don’t want to pull the new roots out. I would be perfectly happy to watch you work.'],
      ]);
    const family = pip
      ? 'The new tree kept the scent of ' + sorts[type] + '. A seedling, no two buds exactly alike.'
      : 'Cinnamon. A double notch on the bud. Still the old Russet, right down to the scar.';
    k.ask(
      A,
      'Will it have a name? Or would you rather the next person who eats from it had the pleasure?',
      [
        ['house', 'Call it Second Breakfast'],
        ['later', 'Leave a space for a name'],
      ],
      (id) => {
        const now = id === 'house';
        s.marker = now ? 1 : 2;
        if (!s.refuge || !bit(s.refuge, d)) s.refuge |= 1 << d;
        k.finish(
          [
            family,
            [
              A,
              'The spoon was his. Our mother put it under my first tree when I could no longer fit through my front door.',
            ],
            ['You', 'You never asked who you were borrowing the orchard from. Did he?'],
            [A, 'He asked if he could take his tree when he moved out.'],
            [A, 'She handed him a knife and a pot. He took all the trees. She never had to give up a single one.'],
            now
              ? 'I spell the name twice before Anise finishes carving it. The second word curves a little way round the back.'
              : 'She leaves a clean space in the wood. A small bee moves into one of the holes before we can put the spoon back.',
            [A, 'The whole family’s meeting at the turntable. You may like to think about what you want to keep.'],
          ],
          now ? 1 : 2,
          w.proof,
          count(w.proof) >= 2 ? 1 : 0,
        );
      },
    );
  });
  for (const [i, [u, v]] of ringPlaces.entries()) {
    const ready = bit(w.open, i);
    const id = 'rock' + i;
    k.site(
      id,
      d,
      [x + u, z + v, 0.031],
      'keystone',
      () => (ready ? 'Feel the space under the stone' : k.rat ? 'Tap the buried edge' : 'Roll the stone back'),
      () => {
        if (k.rat && !ready) {
          w.proof |= 1 << i;
          k.say(
            [
              i === 1 || i === 3
                ? 'It rings under my teeth. A root runs tight against the edge.'
                : 'A dull sound. A free edge and a little crumb of dry clay.',
            ],
            'catch',
          );
        } else set(i);
      },
      { kind: i, set: ready, radius: 0.694 },
    );
    k.contact(id, () => {
      w.proof |= 1 << i;
      k.say([i === 1 || i === 3 ? 'Something rings behind the last note.' : 'Only a little hollow thud.']);
    });
  }
  k.site(
    'spoon',
    d,
    [x + 0.639, z + 0.527, 0.087],
    'spoon',
    clear ? 'Look under the spoon' : 'Feel between the stones',
    () => {
      if (!clear) return k.tell(['There’s a shape like a handle under two of these stones. It won’t lift clear.']);
      if (!k.rat && count(w.proof) < 2)
        return k.tell(['The gap under the spoon is quite small. Two of those stones are humming.']);
      w.tool = 1;
      k.say(
        [
          'A spoon just my size, even smaller than the one in the picnic basket. Two long scratches in it and one short.',
          'A bee has used the underside as a front porch. There’s room for a nest just here.',
        ],
        'prune',
      );
    },
    { set: clear, radius: 0.539 },
  );
  k.goal(
    'bed',
    complete ? 'Show the spoon to Anise' : heard(0) ? 'Find what came with the stones' : 'Visit my own apple tree',
    d,
    [x, z],
    4.14,
  );
  if (heard(0)) k.note('The old path stones came from another tree. The ones on live roots ring.');
  if (w.open) k.note(clear ? 'Two loose stones came away.' : 'One loose stone came away.');
}

const wants = ['an easy rise', 'room for roots', 'drainage'];
export const budget = (s) =>
  4 + Number(bit(s.credit, 2) || bit(s.means, 0)) + Number(bit(s.credit, 0) && s.cut !== 2);
export function council(s, pins) {
  const [ramp, wood, drain] = pins.slice(0, 3).map((q) => q % 3);
  const willing = [
    ramp >= 1 && ramp + drain >= 3,
    wood >= 1 && wood + drain >= 3,
    drain >= 1 && ramp + drain >= 2,
    ramp + wood >= 3 || (bit(s.hollow, 1) && ramp + wood >= 2),
  ];
  const used = ramp + wood + drain;
  const total = budget(s);
  const seats = willing.reduce((v, yes, i) => v | (Number(yes) << i), 0);
  const ready = used <= total && used > 0 && count(seats) >= 3;
  return { ramp, wood, drain, willing, seats, ready, total, used };
}
const namesAtTable = [H, A, M, P];
const refusals = [
  'I need a rise I can get back down. Give me one plank for the ramp and three between the ramp and the drains.',
  'I want one place left wild. Three planks for roots and drains between them, or it washes away.',
  'One drain. Two between that and the ramp. Nobody has ever thanked a ditch for being there.',
  'Three for ramps and roots between them. Two if a passenger can see to walk at night.',
];
const verdicts = [
  'I’ll take the first ride. That’s the only vote I have.',
  'I’ll bring a sapling for the edge. We may yet learn to disagree in the shade.',
  'I’ll dig the first foot as long as someone else will do the second.',
  'I’m in. I’ve already had rather a lot of thoughts about corners.',
];
function offer(k) {
  const { s, w, heard } = k;
  const { ready, total, used, ramp, wood, drain, seats, willing } = council(s, w.pins);
  const bars = [ramp, wood, drain];
  const addresses = [
    [25.471, 38.913],
    [26.937, 39.44],
    [28.551, 39.555],
    [30.153, 38.941],
  ];
  for (const [i, [x, z]] of addresses.entries()) {
    const actor = namesAtTable[i];
    k.actor(actor, 3, [x, z, 0.021, PI - (x - 28) * 0.349], () => {
      w.seen |= 1 << i;
      if (i === 0 && !w.touched) {
        w.touched = 1;
        k.say([
          [
            H,
            'Somebody wants this hill wide enough for two carts. Somebody wants to put a gate across it and keep it for the bees.',
          ],
          [
            H,
            'Mica cut a little model into the top of the turntable. Here are ' +
              total +
              ' planks. Put them on the rise, the wild edge or the drains.',
          ],
          [H, 'Three of us have to say yes. I’ll give you my word we’ll honour it if you do.'],
          [H, refusals[0]],
        ]);
        return;
      }
      k.say([
        [actor, refusals[i]],
        [actor, willing[i] ? verdicts[i] : 'I can’t agree to the present proposal.'],
      ]);
    });
    if (heard(i)) k.note(actor + '. ' + refusals[i]);
  }
  for (const [i, x] of [26.752, 28, 29.25].entries()) {
    const state = bars[i];
    k.site(
      'bid' + i,
      3,
      [x, 36.183, 0.097],
      'pledge',
      state === 2 ? 'Free the planks for ' + wants[i] : 'Put a plank towards ' + wants[i],
      () => {
        w.pins[i] = (state + 1) % 3;
        const { used, ready, willing } = council(s, w.pins);
        const names = namesAtTable.filter((_, j) => willing[j]);
        const approval = names.length ? names.join(', ') + ' would agree.' : 'Four doubtful faces.';
        k.toast(
          used + ' of ' + total + ' planks',
          used > total ? 'The last plank has to come from somewhere.' : approval,
          ready ? 'turnscreen' : 'catch',
        );
      },
      { kind: i, count: state },
    );
  }
  k.site(
    'vote',
    3,
    [27.766, 34.818, 0.089],
    'bell',
    'Ring the little bell',
    () => {
      if (!ready)
        return k.tell([
          used > total
            ? 'Everyone can see I’ve drawn a plank we don’t have.'
            : 'There are fewer than three paws on the table. The little bell makes a rather lonely noise.',
        ]);
      const no = namesAtTable.find((_, i) => !willing[i]);
      const line = no ? no + ' still has misgivings.' : 'All four paws are on the table.';
      k.ask(
        'The turntable',
        line + ' Use this plan for the road?',
        [['yes', 'Give the plan to the builders']],
        () => {
          s.owned = seats;
          s.tread = ramp;
          s.hedge = wood;
          s.fence = drain;
          if (wood === 2) s.hollow |= 4;
          if (drain === 2) s.spring |= 4;
          k.finish(
            [
              [M, 'I’ll put your marks on the stones. We can argue over the route when we’ve seen the next crop.'],
              no
                ? [
                    no,
                    'I gave my word. I’ll work on the road. I may occasionally tell you what else I could have been doing.',
                  ]
                : [P, 'Well. I came prepared to be terribly gracious about losing.'],
              [
                V,
                'I speak for the insects. We formally abstain. And we shall test it by walking upside down along the bottom.',
              ],
              [
                A,
                'The hedge is turning silver. Do we have enough shade to get through the last week? Meet me in the little wood on Lark Bank.',
              ],
            ],
            seats,
            used,
            count(seats) === 4 ? 2 : 0,
          );
        },
      );
    },
    { yes: ready },
  );
  if (!heard(0)) k.goal('table', 'Meet the family by the turntable', 3, 0, 4.91);
  else
    k.goal('deal', ready ? 'Call the vote on the road' : 'Find a plan three neighbours can live with', 3, 0, 4.63);
  if (heard(0) || used)
    k.note(
      used +
        ' of ' +
        total +
        ' planks. Rise ' +
        ramp +
        ', roots ' +
        wood +
        ', drains ' +
        drain +
        '. Three paws to agree.',
    );
}

function longShade(k) {
  const { s, w, heard } = k;
  const { wet, left } = flow(s);
  const warm = roots.map((_, i) => shade(s, i));
  const informed = count(w.proof) >= 2;
  const qty = (w.promise % 4) * 3;
  k.actor(A, 2, [39.433, 35.316, 0.016, -0.373], () => {
    if (!heard(0))
      return k.check(0, [
        [
          A,
          'Nobody wants to look under the leaves in a week like this. If you can bear it, pinch a leaf from two different rows.',
        ],
        [
          A,
          'I want to know how many baskets you’d promise to somebody you’ll have to see in the morning. There’s a stack of empty boxes here.',
        ],
        [
          A,
          'The screens that helped in the frost may be lifting hot air into the tree now. I kept the sheet. It’s by the first tree in each row. It’s still only one sheet.',
        ],
        [A, 'We can still move the reed bundles and the mats, right up until we hear the first apple drop.'],
      ]);
    if (!informed || !w.promise)
      return k.tell([
        [
          A,
          informed
            ? 'One box stands for three baskets. My brother could always get another one in.'
            : 'Two rows. Press a leaf and the damp comes out. If you get a little shine and gold dust on your nose you can tell me something useful.',
        ],
      ]);
    const guess = qty || 12;
    const condition = left ? 'There’s water in the fourth cup.' : 'The fourth cup is dry.';
    k.ask(
      A,
      'You’ve promised ' + guess + ' baskets. ' + condition + ' Stay to see them turn?',
      [['fruit', 'Stay for the second harvest']],
      () => {
        s.pledge = guess;
        if (left) s.hollow |= 1;
        else s.hollow &= 6;
        k.finish(
          [
            'Anise shakes out the sheet. I fold it back over a low branch. The grass is the same colour as the fruit.',
            [
              A,
              'I used to practise what I would say when somebody bought this place. I could never get further than asking what they wanted to do with the trees.',
            ],
            ['You', 'Who’s buying?'],
            [A, 'Ask the fox with my brother’s cup in his paw. Before you ask, yes, I gave it to him.'],
            ['The second harvest', 'A thud. Another. The hill begins to give up its fruit.'],
          ],
          guess,
          w.proof,
        );
      },
      'Tend the rows a little longer',
    );
  });
  k.site(
    'estimate',
    2,
    [40.758, 35.512, 0.036],
    'estimate',
    w.promise === 4 ? 'Stack the boxes again' : 'Count another three baskets',
    () => {
      w.promise = (w.promise % 4) + 1;
      k.toast(3 * w.promise + ' baskets', 'A promise for the second harvest.', 'catch');
    },
    { count: w.promise % 5 },
  );
  for (const [i, [x, z]] of headTrees.entries()) {
    const mask = donor(s, i).mask;
    const covered = bit(s.shelter, i);
    k.site(
      'leaf' + i,
      i,
      [x - 0.86, z + 0.806, 0.109],
      'bud',
      'Press a ' + sorts[roots[i]] + ' leaf',
      () => {
        w.proof |= 1 << i;
        k.say([
          warm[i] ? 'The veins are cool.' : 'A hot curl on the edge of the leaf.',
          wet[i] >= thirsty[i]
            ? 'Water beads on my paw.'
            : wet[i]
              ? 'A little damp in the veins. The loose earth is dry.'
              : 'The stem snaps between my claws.',
          mask & 14
            ? 'There’s dust all along the open trusses.'
            : mask
              ? 'Dust on the hand ties, none on the rest.'
              : 'No pollen underneath the leaf.',
        ]);
      },
      { kind: roots[i], set: warm[i] },
    );
    k.site(
      'sheet' + i,
      i,
      [x - 0.964, z - 0.618, 0.038],
      'sheet',
      covered ? 'Lift the sheet' : s.shelter ? 'Bring the sheet here' : 'Shade the tree',
      () => {
        s.shelter = covered ? 0 : 1 << i;
        k.toast(covered ? 'Uncovered' : 'The last sheet', rows[i] + '.', 'straw');
      },
      { set: covered },
    );
    if (bit(w.proof, i))
      k.note(
        districts[i] +
          '. ' +
          (warm[i] ? 'Cool' : 'Scorched') +
          '. ' +
          wet[i] +
          ' of ' +
          thirsty[i] +
          ' measures. ' +
          (mask & 14 ? 'Open trusses.' : mask ? 'Hand ties only.' : 'No visiting pollen.'),
      );
  }
  if (!heard(0) || informed)
    k.goal('judge', informed ? 'Promise a share at the little wood' : 'Meet Anise in the little wood', 2, 4);
  else k.goal('leaves', 'Test the leaves on two different rows', s.district, [2, 5, 5, 1][s.district], 5.716);
  if (heard(0))
    k.note('The summer wind comes up under a raised screen. A solid screen or the sheet gives full shelter.');
  if (w.promise) k.note('My estimate is ' + (qty || 12) + ' baskets. I can still change it.');
}
export const drought = [
  {
    play: under,
    past: () =>
      'We cleared the blocked pipes. The box under the bridge belonged to Anise’s brother. One of his four cups had a hole in it.',
  },
  {
    play: fourth,
    past: (r) =>
      r.out === 3
        ? 'We filled all four cups, even in a dry year.'
        : r.out === 1
          ? 'We left a share for the pond.'
          : 'We gave three full shares to the trees and kept an eye on the pond.',
  },
  {
    play: moth,
    past: (r) =>
      r.out === 3
        ? 'The moth reached the last flower and the hooded lamps left a path for a passenger.'
        : r.out === 2
          ? 'We kept the path bright for night travellers.'
          : 'We left a dark path for night visitors with wings.',
  },
  {
    play: stones,
    past: (r) =>
      r.out === 1
        ? 'The tree I planted has a name. Second Breakfast.'
        : 'I left room for someone else to give my tree a name.',
  },
  {
    play: offer,
    past: (r) => namesAtTable.filter((_, i) => bit(r.out, i)).join(', ') + ' agreed to the plan for the road.',
  },
  {
    play: longShade,
    past: (r) => 'I reckoned on ' + r.out + ' baskets in the dry year. We stayed to see the harvest.',
  },
];

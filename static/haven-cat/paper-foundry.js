// A short running start, a free coast, a spring and a drawbridge.
// One experiment can reveal another use for a car standing quite still.
import { tau, span } from './paper-plan.js';
import { cream, milk, ink, straw, brick, gold, ochre, peach, vermilion, wine, pine } from './paper-cut.js';
import { pointer, socket } from './paper-works.js';
import { mesh, seated } from './paper-spring.js';
import { ballast, crosswalk } from './paper-lifts.js';
import { startMarks, quay, chain, caseLatch } from './paper-bay.js';

const { PI, sin, abs } = Math;
const half = PI / 2;
export const patent = [-5.721, -9.472, 0.798],
  bench = [-18.492, -19.859, 0.539];
export const stripe = [-21.261, startMarks[1], 0.413],
  chalk = [-13.978, -20.336, 0.359];
export const scales = [-21.42, -7.544, 0.463],
  caseSite = [-15.835, -9.637, 3.291];
const teal = 0x255c5d,
  wood = 0x834631,
  iron = 0x3c3b44,
  blue = 0x235780;
function smallWorks(a, r) {
  const b = a.plate;
  const charter = b.turn(patent[0], patent[2], patent[1], half);
  charter.block(0, -0.292, 0, 0.551, 0.584, 0.044, wine);
  charter.front(0, 0, 0.026, 0.511, 0.526, cream);
  for (let i = -2; i <= 2; i++) charter.front(-0.032, 0.054 * i, 0.034, 0.333 + 0.042 * (i % 2), 0.014, straw);
  charter.label(0, 0.198, 0.037, 0.445, 0.107, 'AUTOMATIC', wine, cream, 'bold serif');
  charter.disc(0.114, -0.092, 0.043, 0.079, brick, 9);
  charter.disc(0.114, -0.092, 0.044, 0.066, ochre, 11);
  charter.disc(0.114, -0.093, 0.045, 0.052, brick, 8);
  const shelf = b.turn(bench[0], 0, bench[1]);
  const w = 1.126;
  shelf.card(0, 0.426, 0, w, 0.068, 0.709, wood);
  for (const k of [-1, 1]) {
    shelf.block(k * 0.416, 0, 0, 0.126, 0.429, 0.616, pine);
    shelf.block(k * 0.416, 0.156, 0, 0.133, 0.179, 0.634, teal);
    shelf.block(0, 0.496, 0.183 * k, 1.064, 0.034, 0.023, iron);
    shelf.block(0, 0.528, 0.183 * k, 1.063, 0.006, 0.03, cream);
    shelf.block(k * 0.468, 0.495, 0, 0.033, 0.087, 0.416, iron);
  }
  a.block(bench[0], bench[1], 1.12, 0.708, 0.494, 0.414);
  for (const u of [-0.416, 0.416]) a.block(bench[0] + u, bench[1], 0.129, 0.621, 0.432);
  shelf.label(0, 0.294, 0.319, 0.761, 0.199, 'COAST', gold, pine);
  const cart = a.cut();
  cart.block(0, 0.033, 0, 0.293, 0.061, 0.422, vermilion);
  cart.card(0, 0.094, 0, 0.211, 0.137, 0.297, ochre);
  cart.block(0, 0.224, 0, 0.257, 0.017, 0.343, cream);
  for (let i = -1; i <= 1; i++) cart.front(i * 0.063, 0.173, 0.154, 0.05, 0.067, ink);
  for (const k of [-1, 1])
    for (const j of [-1, 1]) {
      const wheel = cart.turn(k * 0.089, 0.032, j * 0.192, 0, half);
      wheel.tube(0, -0.019, 0, 0.03, 0.03, 0.052, iron);
    }
  const demonstrator = cart.bake(a.group, 'Free wheel');
  demonstrator.position.set(bench[0], 0.531, bench[1]);
  const scratch = b.turn(chalk[0], 0, chalk[1]);
  scratch.card(0, 0, 0, 0.621, 0.719, 0.095, teal);
  a.block(chalk[0], chalk[1], 0.624, 0.081, 0.719);
  scratch.front(0, 0.363, 0.051, 0.566, 0.656, pine);
  scratch.label(0, 0.574, 0.057, 0.498, 0.149, 'SEVEN', cream, pine, 'bold serif');
  for (let i = 0; i < 3; i++) {
    const q = scratch.turn((i - 1) * 0.159, 0.366, 0.054);
    q.arc(0, 0, 0, 0.067, 0, tau, 0.013, cream, 9);
    q.front(0, 0.037, 0.002, 0.011, 0.075, gold);
    q.face(
      [
        [0, 0.107, 0],
        [-0.025, 0.066, 0],
        [0.025, 0.066, 0],
      ],
      milk,
    );
    for (let j = 0; j < 7; j++)
      scratch.front((j - 3) * 0.068, 0.162, 0.003 + (0.054 * i) / 3 + 0.053, 0.011, 0.086, milk);
  }
  b.light(-18.36, 0.014, -19.977, 2.39, 2.21);
  a.lamp(-17.972, 1.713, -19.344, 1.642, 3.469, 0xffc276);
  // The two ends of the run use the same lettering as the brass stripes.
  for (const [x, z, yaw, start] of [
    [stripe[0], stripe[1], half, 1],
    [-11.901, -15.83, PI, 0],
  ]) {
    const marker = b.turn(x, 0, z, yaw);
    const tint = start ? milk : gold;
    marker.tube(0, 0, 0, 0.139, 0.111, 0.219, teal, 9);
    marker.tube(0, 0.189, 0, 0.049, 0.037, 0.595, iron, 7);
    marker.ball(0, 0.802, 0, 0.072, tint, 8, 'lit');
    a.round(x, z, 0.113, 0.813);
    for (const k of [-1, 1]) {
      const board = marker.turn(0, 0.465, 0.036, k < 0 ? 0.741 : -PI + 0.741);
      board.label(0, 0, 0.022, 0.548, 0.234, start ? 'RELEASE' : 'STOP', ink, tint);
    }
    for (const side of [-1, 1]) {
      const h = b.turn(start ? -20 : -12, 0.018, start ? startMarks[1] : -17, start ? PI : half);
      h.top(side * 0.455, 0.001, 0, 0.086, 2.826, tint, 'lit');
      for (let i = -3; i <= 3; i++) h.top(0.855 * side, 0.001, i * 0.379, 0.119, 0.074, tint, 'lit');
    }
  }
  const soot = [];
  for (let i = 0; i < 3; i++) {
    const q = a.cut();
    for (const side of [-1, 1]) {
      q.top(side * 0.483, 0.027, 0, 0.241, 0.087, 0x332636);
      q.top(side * 0.524, 0.028, 0.107, 0.169, 0.053, 0x6e4843);
    }
    soot.push(q.bake(a.group, 'A little brake dust'));
  }
  let count = 0;
  a.animate((dt, t, reset) => {
    if (reset) {
      count = 0;
      for (const q of soot) q.visible = false;
    }
    demonstrator.position.x = bench[0] + 0.29 * sin(t * 1.176);
  });
  r.on('glide', 'coast', (error) => {
    const row = a.rail.location;
    const dust = soot[count++ % soot.length];
    dust.visible = true;
    dust.position.set(row[0], 0, row[1]);
    dust.rotation.y = row[3];
    if (abs(error) < 0.832) {
      a.sound('whistle', row, 0.104, 1.328);
      r.next('coast', [
        ['You', 'The last few inches go by in complete silence. Then a click.'],
        ['You', 'A window flies open at the Foundry. Somebody has been watching.'],
      ]);
    } else {
      a.sound('point', row, 0.115, 0.723);
      const bit = error < 0 ? 1 : 2;
      if (!(r.s.checks & bit)) {
        r.s.checks |= bit;
        r.speak([
          [
            'You',
            error < 0
              ? 'Ran out of push. Two little black marks on the paper where we stopped. I can back up from here.'
              : 'Too far. Both the brake marks are past the gold. The reverse still works.',
          ],
        ]);
      }
    }
  });
}
function crane(a, r) {
  const b = a.plate;
  const dial = b.turn(scales[0], 0, scales[1]);
  dial.card(0, 0.151, 0, 0.656, 0.479, 0.128, wood);
  dial.disc(0, 0.411, 0.071, 0.211, teal, 22);
  dial.arc(0, 0.407, 0.078, 0.213, 0.448, PI - 0.448, 0.023, milk, 9);
  dial.arc(0, 0.409, 0.083, 0.198, 2.09, 2.689, 0.034, brick, 6);
  dial.arc(0, 0.409, 0.083, 0.198, 0.448, 1.07, 0.034, gold, 6);
  dial.block(0, 0, 0, 0.249, 0.162, 0.116, iron);
  dial.label(0, 0.25, 0.083, 0.611, 0.143, 'BALLAST', cream, wood);
  a.block(scales[0], scales[1], 0.655, 0.157, 0.636);
  const hand = a.cut();
  hand.front(0, 0.077, 0, 0.023, 0.181, peach, 'lit');
  hand.disc(0, 0, 0.005, 0.033, cream, 7);
  const needle = hand.bake(a.group, 'A thousand times the weight of a mouse');
  needle.position.set(scales[0], 0.41, scales[1] + 0.094);
  const luggage = b.turn(caseSite[0], 3.154, caseSite[1]);
  luggage.card(0, 0, 0, 1.281, 0.128, 0.546, 0xc66534);
  for (const k of [-1, 1]) {
    luggage.block(k * 0.456, 0.014, 0, 0.05, 0.107, 0.561, wine);
    luggage.front(k * 0.456, 0.086, 0.286, 0.041, 0.069, ochre);
  }
  luggage.top(0, 0.133, 0, 1.218, 0.493, 0xeeae6b);
  a.block(caseSite[0], caseSite[1], 1.267, 0.559, 3.283, 3.149);
  const lid = a.cut();
  lid.card(0, 0, 0.279, 1.283, 0.052, 0.559, brick);
  lid.turn(0, 0.055, 0.273, 0, -half).label(0, 0, 0, 0.921, 0.252, 'AIR FREIGHT', cream, wine);
  for (const k of [-1, 1]) lid.top(k * 0.456, 0.055, 0.28, 0.049, 0.559, wine);
  const frame = lid.bake(a.group, 'An old dispatch case');
  frame.position.set(caseSite[0], 3.282, caseSite[1] - 0.28);
  const wing = luggage.turn(0.012, 0.148, 0.017, -0.184);
  for (const k of [-1, 1]) {
    wing.face(
      [
        [0, 0, 0.187],
        [k * 0.413, 0.021, -0.069],
        [k * 0.173, 0.051, -0.111],
        [0, 0.016, -0.122],
      ],
      milk,
    );
    wing.face(
      [
        [k * 0.413, 0.021, -0.069],
        [k * 0.529, 0.121, -0.107],
        [k * 0.307, 0.052, -0.114],
      ],
      vermilion,
    );
  }
  wing.turn(0, 0.016, -0.186, 0, -half).label(0, 0, 0, 0.298, 0.065, 'PENNY', gold, teal);
  wing.face(
    [
      [0, 0.018, 0.152],
      [0, 0.013, -0.102],
      [0, 0.162, -0.113],
    ],
    blue,
  );
  a.animate((dt, t, reset, actual = dt) => {
    needle.rotation.z +=
      (a.braced() ? -0.832 - needle.rotation.z : 0.875 - needle.rotation.z) *
      (reset ? 1 : 1 - Math.exp(-4.6 * dt));
    const open = r.after('loft');
    frame.rotation.x += ((open ? -1.56 : 0) - frame.rotation.x) * (reset ? 1 : 1 - Math.exp(-3.129 * actual));
  });
}
function gearing(a, r) {
  const atPanel = () => {
    const [x, z, h] = a.pos;
    return r.is('shoes') && x > -0.623 && x < 3.44 && z > 8.78 && z < 10.45 && h < 0.843;
  };
  function inspect() {
    a.study([1.443, 11.917, 1.446], [1.443, 9.05, 0.66], 4.324, atPanel, 47);
  }
  const names = ['Sun', 'Key', 'Bay'];
  const move = (i) => {
    const back = a.p.form === 'rat';
    const pos = socket(i);
    a.sound('point', pos, 0.117, back ? 0.902 : 1.247);
    r.s.cogs = mesh(r.s.cogs, i, back);
    if (seated(r.s.cogs)) {
      a.photo([1.451, 11.261, 1.022], [1.44, 8.718, 0.566], 62);
      a.sound('whistle', pos, 0.068, 1.464);
      r.next('shoes', [
        ['You', 'Three brass pins slip through. A second later the works starts to run.'],
        ['Bevel', 'I haven’t heard that note in years.'],
      ]);
    } else a.ctx.save();
  };
  for (let i = 0; i < 3; i++) {
    r.inspect(
      'teeth',
      pointer(i),
      'Read the brasswork',
      [
        [
          'Sun, Key, Bay',
          'Each wheel has seven teeth. All three needles must point straight up before the spring can pull.',
        ],
        ['You', 'There’s a wide shoe under each dial. And a little paw-sized catch on the way back.'],
      ],
      { up: 1.116, radius: 1.391, eye: inspect },
    );
    r.near(
      'shoes',
      socket(i),
      () => (a.p.form === 'cat' ? 'Press ' : 'Back ') + names[i],
      () => move(i),
      { radius: 1.041, size: 0.491 },
    );
  }
}
export function foundry(a, r) {
  smallWorks(a, r);
  crane(a, r);
  gearing(a, r);
  r.meet('maker', 'Bevel', () => [
    [
      'You',
      r.s.word === 'quiet'
        ? 'Hypothetically, if every runner fell asleep during the fair …'
        : 'Penny wants a ride with her dad. How well does it work with nobody underneath?',
    ],
    ['Bevel', 'The points would still be automatic. The car would be very stationary.'],
    ['You', 'Is that what the prize is for?'],
    [
      'Bevel',
      'You should ask Oriel at City Hall. She writes those rules with a needle and a great deal of malice.',
    ],
  ]);
  r.meet('judge', 'Oriel', [
    ['Oriel', 'I do the lettering free. It’s the arguments I charge for.'],
    ['You', 'Does “automatic” mean anything special to the fair?'],
    ['Oriel', 'It means precisely what’s written under the gold seal. Here. I keep a copy by the door.'],
  ]);
  r.inspect(
    'definition',
    patent,
    'Lift the seal',
    [
      ['City Hall', 'Automatic steering. The car must follow a line and take all turns without a driver.'],
      ['You', 'Nobody said a word about power.'],
      ['Oriel', 'In my defence, we’d just lost three spectators to a runaway turnip.'],
    ],
    { up: 0.966, radius: 1.088, eye: (p) => a.photo([-5.015, -9.366, 1.003], p, 59) },
  );
  r.talk('terms', 'Oriel', 'Ask for a fair trial', () => {
    r.choice(
      'Oriel',
      'A car that powers itself as well? I can get you a workshop and a sponsor. Which stop gets the first seats?',
      [
        ['market', 'The Market. Let the printers in first.'],
        ['hall', 'City Hall. Let the fair staff see it.'],
      ],
      (choice) => {
        r.s.wager = choice;
        r.next('terms', [
          ['Oriel', 'I’ll have those seats put down in ink.'],
          [
            'Oriel',
            'There’s a spring in the Foundry. A powerful spring, if you can get it to turn the right way round.',
          ],
        ]);
      },
    );
  });
  r.inspect(
    'bench',
    bench,
    'Watch the spring test',
    [
      [
        'You',
        'The little truck rolls to the end of the bench and back on one push. A much bigger spring is clamped underneath.',
      ],
      [
        'Test note',
        'Before fitting this spring, coast car seven all the way round the bend west of the Foundry. Marks on the street.',
      ],
    ],
    { radius: 1.214, eye: (q) => a.photo([-18.667, -18.836, 0.847], q, 52) },
  );
  r.inspect(
    'gauge',
    stripe,
    'Read the coast marks',
    [
      ['On the white post', 'From the Pier, take a running start. Full speed. Let go between the white stripes.'],
      [
        'You',
        'It’s a long way round the bend to those gold marks. We have to stop there on our own, without touching the brake.',
      ],
    ],
    { radius: 1.162, eye: () => a.photo([-21.816, -10.745, 1.266], [-20.53, -12.122, 0.254], 56) },
  );
  r.on('stop', 'pier', (id) => {
    if (id === 'pier') r.next('pier');
  });
  r.inspect(
    'glisten',
    chalk,
    'Examine the chalk marks',
    [
      ['You', 'Seven teeth. Three wheels. A long chalk line that runs straight up.'],
      ['In pencil', 'Our spring will fit your escapement, Bevel. If you ever get all three pointing up together.'],
    ],
    { radius: 1.139, eye: (p) => a.photo([-14.163, -19.677, 0.604], p, 63) },
  );
  r.meet('spring', 'Bevel', [
    ['Bevel', 'The short line, yes. If we miss the hill, and the market, and everybody with a heavy hat.'],
    ['You', 'Can we get any more out of it?'],
    [
      'Bevel',
      'I’d sell you the secret of the long line for a little spare wind. The last thing we tried is in the crane shed, across the Pier bridge.',
    ],
    ['Bevel', 'Mind the balance. The plate on the ground is fussy about weight.'],
  ]);
  r.inspect(
    'weigh',
    scales,
    'Inspect the bridge balance',
    [
      ['You', 'The needle barely moves when I stand on the brass track.'],
      ['Painted on the gauge', 'Set ballast between the yellow marks. Use the Pier lift to reach the winch.'],
    ],
    { eye: (p) => a.photo([-21.749, -6.841, 0.762], p, 53) },
  );
  r.inspect(
    'chain',
    chain,
    'Examine the winch',
    [
      ['You', 'The tram keeps the first half down. The second half needs a pilot to cross to the middle.'],
      ['Small print', 'One ounce, give or take a tail.'],
    ],
    { radius: 0.861, eye: (p) => a.photo([-23.931, -8.217, 3.969], p, 48) },
  );
  r.near('latch', caseLatch, 'Fasten the crossing', () => {
    a.sound('point', caseLatch, 0.158, 0.882);
    r.s.bridge = true;
    r.next('latch');
  });
  r.near('loft', caseSite, 'Open the long case', () => {
    a.sound('paper', caseSite, 0.193);
    a.photo([-16.122, -8.503, 3.983], caseSite, 58);
    r.next('loft', [
      ['You', 'No motor. No spring. Just a folded bit of paper.'],
      ['You', 'The corner of it lifts in the wind and knocks against my nose.'],
    ]);
  });
  r.inspect(
    'signature',
    caseSite,
    'Check the lining',
    [
      ['You', 'An old tram ticket. Three punches in it.'],
      ['You', 'And in the corner, a single name.'],
      ['Penny', 'Which I’d thank you not to read out loud.'],
    ],
    { eye: (p) => a.photo([-15.53, -9.154, 3.788], p, 58) },
  );
  r.meet('permission', 'Penny', [
    [
      'Penny',
      'I was going to fly Dad out of there. I made it as big as he was and tried it on the roof of the Fold.',
    ],
    ['You', 'How did it go?'],
    ['Penny', 'Very well sideways.'],
    [
      'Penny',
      'You can have it if you’ll come to the cinema and watch what went wrong. Bevel always walks away before the end.',
    ],
  ]);
  a.animate((dt, t, reset) => {
    if (reset || !dt) return;
    if (r.is('pier') && a.rail.station === 'pier') r.next('pier');
    if (r.is('ballast') && a.braced()) {
      a.sound('point', ballast, 0.136, 0.821);
      r.next('ballast');
    }
    if (!a.grounded) return;
    const p = a.pos;
    if (r.is('rise') && span(p, quay) < 2.48 && abs(p[2] - quay[2]) < 0.042) r.next('rise');
    if (
      r.is('cage') &&
      a.braced() &&
      a.p.form === 'rat' &&
      span(p, crosswalk) < 0.577 &&
      abs(p[2] - crosswalk[2]) < 0.041
    ) {
      a.sound('point', crosswalk, 0.136, 1.473);
      r.next('cage');
    }
  });
}

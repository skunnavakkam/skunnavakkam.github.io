// A little workshop tucked under the east pavilion. It contains the
// prints returned by customers who thought their plates were spoilt.
import {
  at,
  mat,
  box,
  cyl,
  disc,
  ring,
  brass,
  iron,
  cedar,
  blue,
  line,
  laid,
  face,
  plaque,
  slack,
  beam,
  object,
  shade,
  flat,
  lamp,
} from './shore-art.js';
import { proof } from './shore-proof.js';
import { view } from './shore-company.js';
import { camera } from './engine.js';
import { EAST, DECK } from './shore-coast.js';
import { arrive } from './shore-bay.js';
const { PI, sin, cos, max, atan } = Math;
const floor = 1.447,
  cap = DECK - 0.349,
  top = cap - floor;
const oak = () => mat('oak', 0x964727);
const plum = () => mat('siding', 0x692e32);
const trim = () => mat('deck', 0xbf8855);
const green = () => mat('siding', 0x295757);
const amber = () => lamp(0xff853c, 0.763);
const titles = ['Meridian', 'The Deputation', 'Spoilt', 'Overboard'];
const tx = 83.417,
  tz = 2.942;
const west = 80.114,
  east = 86.156,
  north = 2.442,
  south = 8.972;
const desktop = 0.196;
const rack = (i) => 3.498 + i * 1.315;
const tray = () =>
  view(
    [tx, floor + 0.803, tz + 0.287],
    [tx, floor + 0.224, tz + 0.028],
    (360 / PI) * atan(max(0.258, 0.346 / camera.aspect) / 0.622),
  );
const plate = (i) =>
  view(
    [west + 0.953, floor + 0.433, rack(i)],
    [west + 0.422, floor + 0.38, rack(i)],
    (360 / PI) * atan(max(0.182, 0.241 / camera.aspect) / 0.556),
  );
const lamps = () => view([84.115, 2.118, 7.441], [80.451, 1.737, 4.774], 50);
function construction(a) {
  const g = a.fixed;
  const plank = (x, z, w, d, y = floor, base = 0.941) => {
    box(g, w, y - base, d, mat('deck', 0xcd9356), x, base, z, 1.31);
    a.block(x, z, w, d, y, base, 'walk');
  };
  for (let j = 0; j < 5; j++) {
    const y = 1.932 - j * 0.096;
    plank(84.194, 8.786 - 0.371 * j, 0.923, 0.392, y, floor - 0.007);
  }
  plank((west + east) / 2, (north + south) / 2, east - west, south - north);
  for (const side of [-1, 1]) {
    const x = 84.193 + side * 0.457;
    const u = side < 0 ? west : east;
    beam(g, [x, 1.737, 7.249], [x, 2.148, 8.928], 0.032, 0.044, brass());
    for (let j = 0; j < 4; j++) cyl(g, 0.011, 0.022, 0.271, brass(), x, 1.49 + 0.107 * j, 7.256 + 0.523 * j);
    const length = Math.abs(x - u);
    const X = (x + u) / 2;
    box(g, length, top, 0.071, plum(), X, floor, south);
    a.block(X, south, length, 0.071, cap, floor);
    box(g, 0.121, top, south - north, plum(), u, floor, (north + south) * 0.5, 1.16);
    a.block(u, (north + south) * 0.5, 0.131, south - north, cap, floor);
    for (let j = 0; j < 6; j++) {
      const v = north + 0.159 + 1.233 * j;
      box(g, 0.119, top, 0.087, oak(), u - side * 0.081, floor, v);
    }
    for (const h of [floor, cap - 0.079]) {
      box(g, 0.078, 0.077, south - north, trim(), u - side * 0.073, h, (north + south) * 0.5);
      box(g, length, 0.077, 0.078, trim(), X, h, south - 0.045);
    }
  }
  box(g, east - west, top, 0.078, plum(), (west + east) * 0.5, floor, north);
  a.block((west + east) * 0.5, north, east - west, 0.084, cap, floor);
  const runner = at(82.041, floor, 5.615, 0, g);
  box(runner, 1.269, 0.007, 4.864, mat('sail', 0x774748), 0, 0, 0, 1.682);
  for (const k of [-1, 1]) {
    box(runner, 0.032, 0.007, 4.82, green(), k * 0.578, 0.004, 0);
    box(runner, 1.231, 0.007, 0.026, trim(), 0, 0.004, k * 2.33);
    for (let i = 0; i < 14; i++)
      box(runner, 0.043, 0.008, 0.043, trim(), k * 0.515, 0.005, (-6.5 + i) * 0.33).rotation.y = PI * 0.25;
  }
  for (let i = 0; i < 9; i++) {
    const disk = at(0, 0.008, (i - 4) * 0.521, 0, runner);
    for (let j = 0; j < 3; j++) {
      const w = 0.31 - 0.083 * j;
      box(disk, w, 0.004, w, [green(), trim(), plum()][j], 0, 0.003 * j, 0).rotation.y = PI * 0.25;
    }
  }
  const sign = at(84.193, 2.211, 9.011, 0, g);
  box(sign, 0.933, 0.17, 0.043, trim(), 0, -0.079, 0);
  plaque(sign, 0, 0, 0.026, 0.874, 0.139, 'RETURNS', 0, '#613537');
  for (const [x, z] of [
    [81.379, 3.364],
    [82.863, 5.896],
    [81.039, 7.653],
    [85.601, 6.228],
    [83.747, 3.482],
  ]) {
    const hood = at(x, cap, z, 0, g);
    cyl(hood, 0.033, 0.062, 0.048, brass(), 0, -0.049, 0);
    cyl(hood, 0.054, 0.052, 0.079, amber(), 0, -0.122, 0);
    cyl(hood, 0.059, 0.034, 0.043, iron(), 0, -0.156, 0);
    for (let j = 0; j < 6; j++)
      cyl(hood, 0.003, 0.003, 0.074, iron(), 0.055 * sin((j * PI) / 3), -0.123, 0.055 * cos((j * PI) / 3));
    a.lamp(x, cap - 0.177, z, 0xffae5e, 0.726, 2.022);
  }
  for (const z of [3.452, 4.761]) {
    const p = at(86.069, 1.955, z, -PI * 0.5, g);
    disc(p, 0, 0, 0.013, 0.256, 0.018, brass());
    disc(p, 0, 0, 0.026, 0.224, 0.025, lamp(0x87b8b7, 0.417));
    ring(p, 0, 0, 0.064, 0.241, 0.022, oak());
    for (let i = 0; i < 8; i++)
      disc(p, 0.239 * sin(i * PI * 0.25), 0.239 * cos(i * PI * 0.25), 0.089, 0.014, 0.014, brass());
    box(p, 0.449, 0.018, 0.018, oak(), 0, -0.009, 0.04);
    box(p, 0.018, 0.449, 0.018, oak(), 0, -0.222, 0.04);
  }
  const counter = at(85.842, floor, 4.113, -PI * 0.5, g);
  box(counter, 2.196, 0.221, 0.384, green(), 0, 0, 0);
  box(counter, 2.27, 0.033, 0.423, trim(), 0, 0.216, 0);
  a.block(85.842, 4.113, 0.427, 2.276, floor + 0.25, floor);
  for (let j = 0; j < 3; j++) {
    const u = -0.75 + 0.746 * j;
    box(counter, 0.649, 0.127, 0.043, oak(), u, 0.061, 0.19);
    disc(counter, u, 0.129, 0.22, 0.016, 0.032, brass());
    const bottle = at(u, 0.246, 0.019, 0, counter);
    cyl(bottle, 0.073, 0.081, 0.153, j % 2 ? blue() : green(), 0, 0, 0);
    cyl(bottle, 0.041, 0.073, 0.029, green(), 0, 0.143, 0);
    cyl(bottle, 0.021, 0.023, 0.046, green(), 0, 0.171, 0);
    cyl(bottle, 0.02, 0.022, 0.026, cedar(), 0, 0.214, 0);
    plaque(bottle, 0, 0.083, 0.087, 0.123, 0.061, ['WASH', 'SALT', 'RAIN'][j], 0, '#f9dfab', '#613534');
  }
  const cord = at(82.441, 2.11, 8.781, PI, g);
  slack(cord, [-1, 0, 0], [1.49, 0, 0], 0.099, 0.006, line());
  for (let j = 0; j < 6; j++) {
    const u = (j - 2.4) * 0.392;
    const card = at(u, -0.099 + 0.051 * (u - 0.24) ** 2, 0.016, 0.043 * sin(j), cord);
    card.rotation.z = 0.1 * cos(j * 1.7);
    box(card, 0.301, 0.166, 0.014, trim(), 0, -0.163, 0);
    face(card, 0, -0.081, 0.009, 0.298, 0.163, proof(j % 4, false));
    box(card, 0.019, 0.059, 0.027, cedar(), 0, -0.038, 0.014);
  }
}
function rackOf(a, i) {
  const z = rack(i);
  const g = at(west, floor, z, PI * 0.5, a.fixed);
  box(g, 1.176, 0.754, 0.279, oak(), 0, 0, 0.188);
  for (const s of [-1, 1]) {
    box(g, 0.066, 0.778, 0.326, trim(), s * 0.557, 0, 0.224);
    for (let j = 0; j < 3; j++) {
      box(g, 0.305, 0.137, 0.087, green(), s * 0.36, 0.153 + 0.154 * j, 0.334);
      disc(g, s * 0.374, 0.229 + 0.154 * j, 0.394, 0.027, 0.027, brass());
    }
  }
  box(g, 1.201, 0.036, 0.433, trim(), 0, 0.747, 0.238);
  box(g, 1.159, 0.104, 0.423, green(), 0, 0, 0.231);
  plaque(g, 0, 0.678, 0.337, 0.878, 0.131, titles[i], 0, '#64342d');
  box(g, 0.473, 0.301, 0.093, brass(), 0, 0.244, 0.367);
  box(g, 0.437, 0.273, 0.097, iron(), 0, 0.258, 0.376);
  face(g, 0, 0.396, 0.428, 0.41, 0.224, proof(i, false));
  box(g, 0.573, 0.014, 0.242, trim(), 0, 0.163, 0.428);
  ring(g, 0, 0.101, 0.433, 0.043, 0.007, brass());
  a.block(west + 0.28, z, 0.492, 1.202, 2.218, floor);
  shade(a.fixed, west + 0.338, floor, z, 0.991, 1.33);
}
function glass(a) {
  const g = at(tx, floor, tz, 0, a.fixed);
  box(g, 1.573, 0.169, 0.733, green(), 0, 0, -0.018);
  box(g, 1.631, 0.033, 0.794, trim(), 0, 0.167, 0);
  a.block(tx, tz, 1.632, 0.793, floor + 0.221, floor);
  for (const s of [-1, 1]) {
    box(g, 0.032, 0.043, 0.446, iron(), 0.336 * s, desktop, 0);
    box(g, 0.714, 0.043, 0.031, iron(), 0, desktop, 0.205 * s);
    box(g, 0.737, 0.029, 0.019, brass(), 0, desktop + 0.013, 0.217 * s);
    box(g, 0.347, 0.113, 0.023, oak(), 0.509 * s, 0.033, 0.36);
    disc(g, 0.517 * s, 0.082, 0.394, 0.022, 0.046, brass());
    cyl(g, 0.032, 0.041, 0.641, oak(), 0.714 * s, 0.19, -0.31);
    cyl(g, 0.039, 0.042, 0.053, brass(), 0.714 * s, 0.723, -0.31);
  }
  box(g, 1.547, 0.269, 0.082, green(), 0, 0.489, -0.291);
  plaque(g, 0, 0.631, -0.242, 1.156, 0.193, 'THE LOOKING GLASS', 0, '#31545b');
  box(g, 0.654, 0.023, 0.389, flat(0x31546d, { roughness: 0.124 }), 0, desktop, 0);
  const panes = titles.map((_, i) => laid(a.live, tx, floor + 0.225, tz, 0.639, 0.348, proof(i, true)));
  object(g, 'mug', -0.562, 0.205, 0.179, 0.113, -0.236);
  for (let j = 0; j < 4; j++) {
    box(g, 0.242, 0.014, 0.126, j % 2 ? brass() : trim(), 0.553, desktop + j * 0.016, 0.096).rotation.y = 0.06 * j;
  }
  a.on(() => {
    for (let j = 0; j < panes.length; j++) panes[j].visible = a.s.tray === j + 1;
  });
}
function chute(a) {
  const x = 85.539,
    z = 6.362;
  const g = at(x, floor, z, -PI * 0.5, a.fixed);
  box(g, 0.824, 0.824, 0.492, green(), 0, 0, 0);
  box(g, 0.699, 0.659, 0.139, cedar(0x522b1f), 0, 0.036, 0.238);
  box(g, 0.597, 0.491, 0.161, iron(), 0, 0.063, 0.253);
  box(g, 0.634, 0.062, 0.524, trim(), 0, 0.061, 0.364);
  for (let j = 0; j < 6; j++) box(g, 0.583, 0.048, 0.069, oak(), 0, 0.114 + 0.048 * j, 0.591);
  for (const s of [-1, 1]) box(g, 0.062, 0.518, 0.351, brass(), s * 0.291, 0.087, 0.411);
  plaque(g, 0, 0.699, 0.266, 0.721, 0.148, 'TO PAVILION', 0, '#623a27');
  a.block(x - 0.142, z, 0.916, 0.877, cap, floor);
  const hatch = at(x, DECK, z, -PI * 0.5, a.fixed);
  box(hatch, 0.803, 0.027, 0.682, oak(), 0, 0, 0);
  for (const k of [-1, 1]) box(hatch, 0.035, 0.019, 0.747, brass(), 0.307 * k, 0.026, 0);
  disc(hatch, 0.003, 0.034, 0.207, 0.034, 0.043, brass());
  ring(hatch, 0, 0.084, 0.244, 0.056, 0.012, brass());
  const angle = () => view([84.276, 1.866, 6.892], [85.382, 1.737, 6.312], 39);
  a.action(
    x - 0.622,
    floor + 0.162,
    z,
    'Ride the dumbwaiter',
    () => {
      a.ask(
        'The plate lift',
        'A brass cord runs straight up through the floorboards.',
        [
          ['up', 'Pull yourself up'],
          ['stay', 'Leave the lift here'],
        ],
        (id) => {
          if (id === 'up') {
            arrive(a.ctx, EAST + x - 0.496, z, DECK, -PI * 0.5);
            a.s.landing = [x - 0.496, DECK, z, Number(a.p.form === 'rat'), -PI * 0.5, PI * 0.5, 0.109];
            a.save();
          }
        },
        angle,
      );
    },
    { radius: 0.844, above: 0.379, free: true, quiet: true },
  );
  a.action(
    x,
    DECK + 0.081,
    z,
    'Read the delivery tag',
    () =>
      a.say([
        [
          'The brass handle',
          '“Low water service. Bring all orders round by the sand steps, under the pier. Cash on delivery.”',
        ],
      ]),
    { radius: 0.731, below: 0.257, free: true, quiet: true },
  );
}
const notes = [
  '“The purchaser asked for three lamps. She particularly stipulated one beam for each, not a single light casting two shadows.”',
  '“Rates for a family portrait apply up to twelve children. Beyond that charge by the wing.”',
  '“Last Saturday of the old service. Exposure at the second bell. Lens set too low. Neither sitter came out.”',
  '“Found at sea. Return to the gentleman who can tell me what it says on the band.”',
];
const discoveries = [
  [
    'Three lighthouses on the same bit of water. One large, one medium, one small.',
    'In a different hand. “No charge. All three of my sisters asked for the one on the left.”',
  ],
  [
    'Three very serious young gulls are leaning over the edge, looking straight down at you.',
    'A receipt for the cake is attached. Nobody’s paid for that either.',
  ],
  [
    'The whole picture swims into place. Iris in her scarf, a boy in his best clothes. One of them is just about to lose his balance.',
    'He’s put out his left paw. Three little nails and room for one more.',
  ],
  [
    'On the band of the hat, written so that you can read it a hundred yards off, is the word HAT.',
    'A newspaper clipping. “If found, pray turn over. Contains the boat.”',
  ],
];
function examine(a) {
  const { s } = a,
    i = s.tray - 1;
  if (i < 0)
    return a.say([
      [
        'The looking glass',
        'A tray of blue glass reflects the underside of the pier. Four pictures are cut to just that size.',
        lamps,
      ],
    ]);
  const first = !(s.glass & (1 << i));
  s.glass |= 1 << i;
  const evidence = i === 2 && s.iris === 2;
  if (evidence) s.iris = 3;
  a.save();
  const ink = discoveries[i].map((text) => [titles[i], text, tray]);
  if (i === 2 && (first || evidence)) {
    ink.push([
      'The back of the print',
      'Under “Neither sitter came out”, in very small pencil, is a question. “Did anybody look in the water?”',
      tray,
    ]);
    if (evidence)
      ink.push([
        'The ceiling',
        s.forsake === 'still'
          ? 'You can just hear Tuck telling Gilly what you said about still water.'
          : 'Tuck is up on the boards, walking round and round the camera.',
        lamps,
      ]);
  } else if (s.glass === 15 && first) {
    ink.push(['A paper band', '“No sale. Keep all. Enquiries sometimes continue after many years.”', lamps]);
  }
  a.say(ink);
}
function equipment(a) {
  const g = at(81.383, floor, 2.659, 0, a.fixed);
  box(g, 1.103, 0.227, 0.249, green(), 0, 0, 0);
  box(g, 1.176, 0.032, 0.371, trim(), 0, 0.209, 0);
  for (let j = 0; j < 5; j++) {
    const kit = at(-0.448 + j * 0.211, 0.245, 0.032, -0.234 * sin(j), g);
    box(kit, 0.174, 0.115, 0.103, oak(), 0, 0, 0);
    for (let k = 0; k < 3; k++)
      disc(kit, 0, 0.061, 0.061 + 0.039 * k, 0.053 - 0.011 * k, 0.041, k % 2 ? brass() : iron(), 12);
    for (const p of [-1, 1]) box(kit, 0.012, 0.131, 0.104, trim(), p * 0.077, 0, 0);
  }
  plaque(g, 0, 0.123, 0.13, 0.689, 0.103, 'FOR REPAIR', 0, '#7e432c');
  a.block(81.387, 2.66, 1.192, 0.371, floor + 0.376, floor);
  for (const [x, z, turn] of [
    [85.372, 2.655, 0],
    [80.863, 8.753, PI],
  ]) {
    const shelf = at(x, floor, z, turn, a.fixed);
    box(shelf, 1.032, 0.614, 0.32, green(), 0, 0, 0);
    box(shelf, 0.937, 0.518, 0.12, cedar(0x52352c), 0, 0.056, 0.133);
    for (let j = 0; j < 2; j++) {
      const base = 0.076 + j * 0.274;
      for (let m = 0; m < 14; m++) {
        const book = at(-0.404 + m * 0.059, base, 0.221, 0, shelf);
        const colour = [oak(), trim(), green(), iron()][(3 * j + m) % 4];
        box(book, 0.055, 0.196 + 0.021 * sin(m), 0.101, colour, 0, 0, 0);
        box(book, 0.056, 0.009, 0.019, brass(), 0, 0.052, 0.048);
      }
      box(shelf, 1.074, 0.019, 0.38, trim(), 0, base - 0.017, 0.067);
    }
    a.block(x, z, 1.067, 0.546, floor + 0.629, floor);
  }
  const angle = () => view([81.337, floor + 0.432, 3.44], [81.351, floor + 0.245, 2.722], 45);
  a.action(
    81.423,
    floor + 0.224,
    2.822,
    'Look at the lenses',
    () => {
      a.say([
        ['The repair shelf', '“Returned to maker, lens cracked.”', angle],
        [
          'Iris’s handwriting',
          '“I confess I was surprised, as the samples in The Evening Light were all quite clear.”',
        ],
        ['The maker', '“Madam, we guarantee the captions.”'],
      ]);
    },
    { radius: 0.724, above: 0.371, quiet: true },
  );
}
export function room(a) {
  construction(a);
  glass(a);
  chute(a);
  equipment(a);
  for (let i = 0; i < 4; i++) {
    rackOf(a, i);
    a.action(
      west + 0.467,
      floor + 0.224,
      rack(i),
      'Take down “' + titles[i] + '”',
      () => {
        a.s.tray = i + 1;
        a.save();
        a.say([
          [titles[i], notes[i], () => plate(i)],
          ['The clerk’s note', '“No charge. Set in the looking glass for a second opinion.”', () => plate(i)],
        ]);
      },
      { radius: 0.943, above: 0.441, quiet: true, free: true },
    );
  }
  a.action(tx, floor + 0.221, tz + 0.36, 'Look in the glass', () => examine(a), {
    radius: 1.077,
    quiet: true,
    above: 0.407,
    free: true,
  });
}

import {
  at,
  flat,
  mat,
  rod,
  box,
  cyl,
  ring,
  disc,
  beam,
  egg,
  brass,
  iron,
  plaque,
  join,
  timber,
  preserver,
  haze,
} from './shore-art.js';
import { stations } from './shore-currents.js';
import { pot, crate, barrel, lamps, flag } from './shore-joinery.js';
import { view } from './shore-company.js';
import { envelope } from './shore-postcards.js';
const { PI, sin, cos } = Math;
const h = stations[2].h,
  top = h + 3.599,
  cx = 63.556,
  cz = -22.721;
const rust = () => mat('siding', 0xb64f2f);
const tin = () => mat('concrete', 0xb8b9a6);
const deep = () => mat('siding', 0x1e525e);
const window = () => flat(0x344f4f, { roughness: 0.462, metalness: 0.373 });
const note = () => view([62.647, top + 0.816, -24.716], [61.993, top + 0.179, -24.789], 32);
const fromDock = () => view([60.049, h + 0.738, -19.786], [63.897, h + 1.744, -21.371], 45);
const heading = () => view([61.432, h + 1.479, -21.947], [63.388, h + 0.924, -22.691], 49);
function signal(a) {
  const g = at(cx, h, cz, 0, a.fixed);
  box(g, 1.871, 3.424, 1.943, tin(), 0, 0.017, 0);
  box(g, 2.085, 0.174, 2.076, deep(), 0, 0, 0);
  box(g, 1.895, 0.493, 1.97, rust(), 0, 1.998, 0);
  for (let j = 0; j < 4; j++) {
    const face = at(0, 0, 0, j * PI * 0.5, g);
    for (const v of [-0.911, 0.911]) {
      box(face, 0.08, 3.436, 0.08, iron(), v, 0, 0.957);
      for (let i = 0; i < 5; i++) disc(face, v, 0.44 + i * 0.604, 1.008, 0.023, 0.027, brass());
    }
    if (j === 3) {
      box(face, 0.739, 1.648, 0.108, deep(), 0, 0, 0.944);
      box(face, 0.628, 1.542, 0.069, rust(), 0, 0.054, 1.013);
      ring(face, 0.189, 0.536, 1.082, 0.056, 0.012, brass());
      plaque(face, 0, 1.771, 0.996, 1.394, 0.26, 'T I N   L I G H T');
      plaque(face, 0, 1.049, 1.066, 0.562, 0.317, 'MAIL UPSTAIRS', 0, '#8d3b21');
    } else
      for (const y of [1.177, 2.997]) {
        disc(face, 0, y, 0.988, 0.283, 0.072, brass(), 18);
        disc(face, 0, y, 1.027, 0.228, 0.062, window(), 18);
        for (const tx of [-0.076, 0.076]) box(face, 0.029, 0.402, 0.03, tin(), tx, y - 0.202, 1.065);
        box(face, 0.439, 0.028, 0.033, tin(), 0, y, 1.065);
      }
  }
  box(g, 2.183, 0.141, 2.109, iron(), 0, 3.427, 0);
  for (const s of [-1, 1]) {
    box(g, 2.137, 0.097, 0.126, brass(), 0, 3.509, s);
    beam(g, [-0.913, 3.137, s * 0.914], [-0.939, 3.512, s * 1.008], 0.075, 0.073, timber());
  }
  a.block(cx, cz, 1.887, 1.919, h + 3.599, h, 'wall');
  cyl(g, 0.863, 0.917, 0.184, rust(), 0, 3.538, 0, 16);
  cyl(g, 0.741, 0.799, 0.174, deep(), 0, 3.739, 0, 16);
  for (const y of [3.837, 4.746]) ring(g, 0, y, 0, 0.746, 0.081, brass(), true);
  for (let i = 0; i < 8; i++) {
    const b = (i * PI) / 4;
    cyl(g, 0.032, 0.036, 1.041, deep(), 0.708 * sin(b), 3.788, 0.708 * cos(b), 8);
  }
  const globe = flat(0xffda78, { emissive: 0xffb853, emissiveIntensity: 0.791 });
  const light = at(cx, h + 4.228, cz, 0, a.live);
  cyl(light, 0.406, 0.399, 0.699, iron(), 0, -0.364, 0, 18);
  disc(light, 0, 0, 0.293, 0.352, 0.261, brass());
  disc(light, 0, 0, 0.465, 0.326, 0.143, globe);
  for (let i = 0; i < 4; i++) ring(light, 0, 0, 0.557, 0.049 + i * 0.069, 0.013, brass());
  join(light);
  const glow = haze(light, 0, 0, 0.606, 1.226, 0xffbd67, 0.471);
  cyl(g, 0.228, 0.959, 0.683, rust(), 0, 4.834, 0, 12);
  cyl(g, 0.068, 0.063, 0.51, brass(), 0, 5.47, 0, 8);
  egg(g, 0, 6.08, 0, 0.117, 0.151, 0.117, brass());
  flag(a, cx, h + 5.943, cz, 0.727, '#244a70');
  a.pillar(cx, cz, 0.858, h + 5.891, h + 3.593);
  a.on((dt, t) => {
    light.rotation.y = t * 0.773;
    glow.material.opacity = 0.414 + 0.025 * sin(t * 2);
  });
}
export const ledges = [
  [61.389, -20.471, 0.513],
  [62.736, -20.473, 1.033],
  [64.071, -20.483, 1.556],
  [65.259, -21.088, 2.079],
  [65.243, -22.398, 2.572],
  [65.23, -23.709, 3.102],
  [64.861, -24.948, 3.599],
];
function stage(a) {
  const g = a.fixed;
  const anchors = [
    [61.389, -21.561],
    [62.823, -21.882],
    [64.092, -21.83],
    [64.345, -21.839],
    [64.337, -22.335],
    [64.347, -23.621],
  ];
  for (let j = 0; j < 6; j++) {
    const [x, z, y] = ledges[j];
    const r = h + y;
    const stage = at(x, r, z, 0, g);
    box(stage, 1.104, 0.148, 1.116, mat('deck', 0xe4b16d), 0, -0.147, 0);
    for (const s of [-1, 1]) {
      box(stage, 1.142, 0.117, 0.054, deep(), 0, -0.147, s * 0.542);
      box(stage, 0.057, 0.125, 1.118, rust(), s * 0.52, -0.145, 0);
    }
    if (j < 3) {
      for (const s of [-1, 1]) box(stage, 0.098, y, 0.102, timber(), 0.342 * s, -y, -0.271);
    } else {
      const [u, v] = anchors[j];
      for (const s of [-1, 1]) {
        beam(g, [u, r - 0.818, v + 0.271 * s], [x, r - 0.157, z + s * 0.342], 0.094, 0.086, timber());
        beam(g, [u, r - 0.128, v + 0.373 * s], [x, r - 0.129, z + s * 0.373], 0.087, 0.117, green());
      }
    }
    a.block(x, z, 1.114, 1.111, r, r - 0.154, 'landing');
  }
  box(g, 4.181, 0.143, 1.181, mat('deck', 0xe9bd8b), 63.456, top - 0.143, -24.944);
  for (const v of [-24.396, -25.511]) box(g, 4.238, 0.163, 0.093, green(), 63.456, top - 0.169, v);
  a.block(63.456, -24.944, 4.192, 1.184, top, top - 0.148, 'deck');
  for (const u of [61.421, 62.755, 64.181, 65.413]) {
    box(g, 0.093, top - h + 0.411, 0.107, timber(), u, h, -25.426);
    a.pillar(u, -25.428, 0.068, top + 0.411, h);
  }
  rod(g, [61.442, top + 0.346, -25.431], [65.433, top + 0.346, -25.431], 0.023, brass());
  const e = at(63.441, top, -24.944, 0, g);
  box(e, 0.683, 0.718, 1.217, rust(), 0, 0.201, 0);
  for (const s of [-1, 1]) {
    box(e, 0.673, 0.243, 0.137, green(), 0, 0, 0.498 * s);
    a.block(63.441, -24.944 + 0.497 * s, 0.678, 0.124, top + 0.241, top);
  }
  box(e, 0.882, 0.069, 1.244, brass(), 0, 0.832, 0);
  a.block(63.441, -24.944, 0.751, 1.217, top + 0.934, top + 0.196);
  for (const m of [-1, 1]) plaque(e, 0.351 * m, 0.523, 0, 0.907, 0.214, 'WATCH', m * PI * 0.5);
  const boxpost = at(61.973, top, -24.826, 0, g);
  box(boxpost, 0.421, 0.172, 0.491, deep(), 0, 0, 0);
  envelope(boxpost, 1, 0.021, 0.176, 0, 0.371, PI * 0.51);
  box(boxpost, 0.109, 0.426, 0.524, green(), -0.237, 0.026, 0);
  box(boxpost, 0.247, 0.047, 0.624, brass(), -0.219, 0.416, 0);
  a.block(61.973, -24.826, 0.46, 0.516, top + 0.182, top);
  a.action(
    62.153,
    top + 0.218,
    -24.826,
    () => (a.s.mail ? 'Open the watch box' : ''),
    () => {
      if (a.p.form === 'cat')
        return a.say([
          ['The watch box', 'It’s a tiny little hole for a key. You can feel a corner of paper through it.'],
        ]);
      a.stamp(1, note);
    },
    { radius: 0.766, free: true },
  );
}
const green = () => mat('siding', 0x4d756a);
export function watch(a) {
  signal(a);
  stage(a);
  const g = a.fixed;
  crate(g, 61.327, h, -24.824, 0.551, 0.571, 0.733, 0.051);
  barrel(g, 60.228, h, -25.641, 0.564);
  pot(g, 62.262, h, -24.933, 0.718, 'aloe');
  preserver(g, 62.491, h + 0.881, -23.382, 0.291, -PI / 2);
  for (const x of [58.591, 65.359]) lamps(a, x, h, -19.749, 2.175);
  a.action(
    62.417,
    h + 1.115,
    -22.721,
    'Read the plate',
    () => {
      a.say([
        [
          'Tin Light',
          '“The watch is kept at the top of the east stair. Do not leave the mail at sea level.”',
          heading,
        ],
        ['The east stair', 'Three broad planks lead up behind the lantern.', fromDock],
      ]);
    },
    { radius: 1.443, below: 1.247, free: true },
  );
}

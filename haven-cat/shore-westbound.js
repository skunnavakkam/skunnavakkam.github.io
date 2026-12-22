// This last semaphore still accepts paper post. Outward mail goes up
// on the line and is collected in the north wind by a passing pilot.
import {
  T,
  at,
  flat,
  mat,
  box,
  cyl,
  rod,
  beam,
  panel,
  egg,
  disc,
  plaque,
  brass,
  cedar,
  white,
  blue,
  ring,
  coil,
  line,
  slack,
  join,
  shade,
  preserver,
} from './shore-art.js';
import { roof, barrel, crate, bench, flag, pot, bulbs } from './shore-joinery.js';
import { stations, wire } from './shore-currents.js';
import { envelope } from './shore-postcards.js';
import { view } from './shore-company.js';
const { PI, sin, cos, abs, hypot } = Math;
const h = stations[3].h;
const [x, y, z] = wire;
const [reelX, reelZ] = [10.468, -3.409];
const casing = () => mat('oak', 0x3a5748);
const paintwork = () => mat('siding', 0x965136);
const canvas = (tint) => mat('sail', tint, { side: T.DoubleSide });
function gull(g) {
  const ivory = canvas(0xf8df9c),
    cap = canvas(0xb63c27),
    deep = canvas(0x284463),
    teal = canvas(0x2c6499);
  for (const k of [-1, 1]) {
    const C = (u, v, t) => [u * k, v, t];
    const O = C(0, 0.267, 0.262),
      beak = C(0.023, 1.541, -0.11),
      line = C(0.939, 0.807, 0.089),
      end = C(1.618, 0.684, -0.276);
    const root = C(0.423, -0.557, -0.112),
      t = C(0, -1.164, -0.088);
    panel(g, cap, beak, line, O, O);
    panel(g, ivory, line, end, O, O);
    panel(g, teal, O, end, C(0.898, -0.236, -0.059), root);
    panel(g, ivory, O, root, t, t);
    panel(g, deep, C(1.32, 0.206, -0.182), end, C(1.496, 0.308, -0.337), C(1.09, -0.032, -0.126));
    panel(g, cap, C(0.898, -0.234, -0.059), end, C(1.09, -0.032, -0.126), root);
    const stick = cedar(0x70412e);
    rod(g, C(0, 0.32, 0.282), end, 0.022, stick);
    rod(g, C(0, 0.311, 0.27), t, 0.019, stick);
    rod(g, C(0, 0.311, 0.27), beak, 0.019, stick);
    rod(g, C(0, 0.291, 0.59), end, 0.009, stick);
    rod(g, C(0, 0.291, 0.59), t, 0.011, stick);
    rod(g, C(0, 0.291, 0.59), beak, 0.011, stick);
    egg(g, k * 0.313, 0.883, 0.094, 0.11, 0.115, 0.032, deep);
    egg(g, k * 0.342, 0.931, 0.121, 0.041, 0.048, 0.041, white());
    let now = t;
    for (let j = 0; j < 8; j++) {
      const v = (j + 1) * 0.46;
      const next = C(0.267 * v + 0.181 * sin(v * 3), -1.164 - v * 0.931, -0.086 - 0.611 * v + 0.131 * cos(v * 3));
      rod(g, now, next, 0.016, lineColor());
      const letter = at(...next, -0.468 * k, g);
      for (const n of [-1, 1]) {
        panel(
          letter,
          j % 3 === 0 ? cap : j % 3 === 1 ? teal : ivory,
          [0, 0.074, 0],
          [0.232 * n, 0.139, -0.038],
          [0.218 * n, -0.14, -0.042],
          [0, -0.029, 0],
        );
      }
      now = next;
    }
  }
}
const lineColor = () => flat(0x81533d);
function station(a) {
  const g = a.fixed;
  const house = at(9.991, h, -6.959, 0, g);
  box(house, 3.022, 1.913, 1.674, paintwork(), 0, 0, 0);
  box(house, 3.128, 0.168, 1.797, casing(), 0, 0, 0);
  box(house, 3.192, 0.092, 1.84, casing(), 0, 1.844, 0);
  roof(g, 9.991, h + 1.924, -6.959, 3.363, 1.938, 0.673, 0x345253, 0x925330);
  for (const side of [-1, 1]) {
    box(house, 0.134, 1.883, 0.147, cedar(), side * 1.436, 0, 0.817);
    box(house, 0.823, 0.759, 0.132, white(), side * 0.853, 0.667, 0.83);
    for (let j = 0; j < 6; j++)
      box(house, 0.711, 0.078, 0.082, casing(), side * 0.853, 0.717 + j * 0.11, 0.892).rotation.x = -0.39;
    const k = at(1.501 * side, 0.913, 0, PI * 0.5 * side, house);
    plaque(k, 0, 0, 0.014, 0.937, 0.303, 'AIR MAIL', 0, '#f0ce84', '#533931');
  }
  box(house, 0.658, 1.393, 0.082, casing(), 0, 0, 0.863);
  disc(house, 0.208, 0.742, 0.916, 0.052, 0.059, brass());
  for (let j = 0; j < 3; j++) box(house, 0.492, 0.251, 0.039, cedar(0x8b5129), 0, 0.129 + 0.334 * j, 0.891);
  plaque(house, 0, 1.622, 0.872, 1.933, 0.323, 'W E S T B O U N D');
  plaque(house, 0, 1.201, 0.917, 0.562, 0.199, 'GONE OUT', 0, '#e8d99f', '#824623');
  a.block(9.991, -6.956, 3.133, 1.842, h + 1.902, h);
  barrel(g, 8.091, h, -7.304, 0.78);
  preserver(g, 11.31, h + 0.768, -6.001, 0.299);
  pot(g, 8.823, h, -5.811, 0.794, 'marigold');
  crate(g, 8.497, h, -2.411, 0.684, 0.41, 0.773, 0.191);
  coil(g, 8.556, h + 0.416, -2.498, 0.198, 0.012);
  bench(a, 6.391, h, -2.548, PI);
  const mast = at(11.476, h, -3.388, 0, g);
  cyl(mast, 0.061, 0.091, 3.63, cedar(), 0, 0, 0);
  for (let j = 0; j < 3; j++) cyl(mast, 0.079, 0.073, 0.219, j === 2 ? blue() : white(), 0, 2.89 + 0.217 * j, 0);
  flag(a, 11.476, h + 3.608, -3.388, 1.027, '#336ca3');
  a.pillar(11.476, -3.388, 0.086, h + 3.673, h);
  bulbs(g, [11.472, h + 3.244, -3.388], [11.482, h + 1.953, -5.972], 0.337, 8);
  const rr = at(reelX, h, reelZ, -PI * 0.5, g);
  box(rr, 0.813, 0.092, 0.834, casing(), 0, 0, 0);
  for (const k of [-1, 1]) {
    box(rr, 0.086, 0.636, 0.294, casing(), 0.304 * k, 0.087, 0);
    for (const u of [-1, 1]) beam(rr, [0.318 * k, 0.109, u * 0.361], [0.318 * k, 0.548, 0], 0.052, 0.06, cedar());
    const r = at(0.242 * k, 0.531, 0, PI * 0.5 * k, rr);
    disc(r, 0, 0, 0, 0.287, 0.04, cedar(0x8d4c2a), 19);
    ring(r, 0, 0, 0.028, 0.268, 0.02, brass());
    disc(r, 0, 0, 0.082, 0.076, 0.239, brass());
    box(r, 0.059, 0.273, 0.032, brass(), 0, -0.035, 0.206);
    disc(r, 0, 0.221, 0.303, 0.032, 0.172, casing());
  }
  for (let j = 0; j < 18; j++) {
    const drum = at((j - 8.5) * 0.023, 0.531, 0, PI * 0.5, rr);
    disc(drum, 0, 0, 0, 0.196 + 0.006 * sin(j), 0.023, line(), 18);
  }
  const spindle = at(0, 0.138, 0.438, 0, rr);
  plaque(spindle, 0, 0.048, 0, 0.619, 0.173, 'OUTWARD', 0, '#30658d');
  shade(g, reelX, h, reelZ, 1.073, 0.933);
  a.block(reelX, reelZ, 0.874, 0.826, h + 0.768, h);
}
const post = () => view([8.938, h + 0.798, -3.08], [reelX, h + 0.487, reelZ], 38);
const departure = () => view([10.314, h + 1.264, -4.388], [x, y, z], 33);
const hatch = () => view([9.029, h + 1.378, -3.182], [9.896, h + 1.237, -5.946], 41);
const message = () => view([x + 0.009, y + 0.647, z + 0.795], [x, y + 0.061, z + 0.588], 33);
function dial(a) {
  if (a.s.stamps & 4)
    return a.say([['Westbound', 'Twine purrs in the eye of the reel. The clip is empty.', post]]);
  if (a.s.kite)
    return a.say([
      [
        'Westbound',
        'Somewhere up at the second flag there’s a letter with a very long way to go. The string thrums under your paw.',
        departure,
      ],
    ]);
  a.say(
    [
      ['Westbound', 'A note on the door. “Gone out after some string. Back when I run out.”', hatch],
      [
        'The forwarding address',
        '“For Captain Plover, if unable to collect in person, put the letter on the line and send it up to the north wind.”',
        post,
      ],
      [
        'Westbound',
        'The clerk has taken the note very literally. There’s a blue kite on the other end of this string. The blue flag is the second on the post.',
        departure,
      ],
    ],
    () =>
      a.ask(
        'The reel',
        'There’s a dry packet under the hook.',
        [
          ['up', 'Send it up on the line'],
          ['wait', 'Wait for the clerk'],
        ],
        (id) => {
          if (id !== 'up') return;
          a.s.kite = 1;
          a.save();
          a.say([
            ['Westbound', 'The spring lets go and the packet sails out of reach.', post],
            ['Westbound', 'A little diamond on the pilot’s chart marks the collection point.', departure],
          ]);
        },
        post,
      ),
  );
}
export function westbound(a) {
  station(a);
  const silk = at(x, y, z, 0, a.live);
  const bird = at(0, 0.833, 0, 0, silk);
  gull(bird);
  join(bird);
  const clamp = at(0, 0.029, 0.564, 0, silk);
  box(clamp, 0.419, 0.027, 0.233, casing(), 0, -0.014, 0);
  for (const k of [-1, 1]) {
    box(clamp, 0.031, 0.048, 0.246, brass(), k * 0.194, -0.015, 0);
    rod(clamp, [k * 0.191, 0.033, 0], [k * 0.192, 0.993, -0.531], 0.009, lineColor());
  }
  const letter = envelope(clamp, 2, 0, 0.036, 0, 0.347);
  const home = envelope(a.live, 2, reelX - 0.212, h + 0.092, reelZ, 0.327, -PI * 0.5);
  slack(a.fixed, [reelX, h + 0.729, reelZ], [x, y + 1.15, z + 0.091], 1.036, 0.017, lineColor());
  a.action(
    reelX - 0.147,
    h + 0.355,
    reelZ,
    () => (a.s.mail ? 'Read the outward notice' : ''),
    () => dial(a),
    { radius: 1.337, quiet: true, free: true },
  );
  a.airPick = (q) => {
    if (!a.s.kite || a.s.stamps & 4 || hypot(x - q.x, z - q.z) > 4.91) return;
    if (abs(y - q.y) > 1.112)
      return {
        label: 'Read the blue flag',
        use: () => a.say([['The blue flag', 'The packet hangs at the height of the north wind.', departure]]),
      };
    return {
      label: 'Unclip the letter',
      use: () => {
        q.rest = 1;
        a.stamp(2, message);
      },
    };
  };
  a.on((dt, t, reset) => {
    home.visible = !a.s.kite;
    if (!(a.s.stamps & 4) || !a.talking()) letter.visible = !!a.s.kite && !(a.s.stamps & 4);
    bird.rotation.z = 0.034 * sin(t * 0.827);
    bird.rotation.x = 0.134 + 0.044 * cos(t * 1.125);
  });
}

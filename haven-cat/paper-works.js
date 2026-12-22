// Bevel's imitation of a clock factory. The front wall stops a few
// inches short of the workshop floor. Behind it are the rollers that
// an observer on the street would never count as part of the engine.
import { cream, milk, ink, wine, brick, vermilion, straw, gold, peach, ochre, pine, pool } from './paper-cut.js';
import { city, lot, windowBay } from './paper-town.js';
import { tau, wrap } from './paper-plan.js';
import { garland } from './paper-sky.js';
const { PI, cos, sin, abs } = Math;
const brass = 0xd99039,
  oil = 0x393341,
  cedar = 0xaa5438,
  leather = 0x7a4230;
export const hatch = [-0.704, 6.44, 0.112],
  axle = [0.956, 6.678, 0.013],
  bevel = [-1.047, 7.893, 0.225];
export const bed = [2.655, 7.664, 0.122],
  tap = [1.637, 4.72, 0.072],
  roof = [1.442, 6.441, 3.227];
export const socket = (i) => [1.442 + (i - 1) * 1.239, 9.121, 0.099];
export const pointer = (i) => [socket(i)[0], 8.883, 0.894];
// A stamped wheel, with an open centre and little blunted paper teeth.
export function cog(b, x, y, z, r, n, paint, ring = ink, spokes = 5) {
  const u = b.turn(x, y, z),
    p = (a, s) => [r * cos(a) * s, r * sin(a) * s, 0];
  for (let k = 0; k < n; k++) {
    const at = (j) => ((k + j) * tau) / n;
    u.face([p(at(0.109), 0.887), p(at(0.204), 1), p(at(0.576), 1), p(at(0.681), 0.887)], paint);
  }
  u.arc(0, 0, 0.002, 0.896 * r, 0, tau, 0.196 * r, paint, n);
  u.arc(0, 0, 0.004, 0.8 * r, 0, tau, 0.041 * r, ring, n);
  for (let i = 0; i < spokes; i++) {
    const k = u.turn(0, 0, 0.001, 0, 0, (i * tau) / spokes);
    k.front(0.422 * r, 0, 0, 0.653 * r, 0.108 * r, paint);
  }
  u.disc(0, 0, 0.009, 0.236 * r, paint, 10);
  u.disc(0, 0, 0.013, 0.104 * r, ring, 8);
}
function workshop(a, b) {
  const { g, w, d, part, panel, contact, where } = lot(a, b, city.works);
  // Keep a clear line all the way from the procession to the crank.
  const side = (u, v, length, h = 0.787) => part(u, 0, v, length, h, 0.097, 0x87523b);
  for (const k of [-1, 1]) {
    part(k * (w / 2 - 0.054), 0, -d / 2, 0.108, 0.817, d, leather);
    side(k * 1.384, -0.05, 1.832);
  }
  part(0, 0.217, -0.046, 0.994, 0.624, 0.096, 0xad693c);
  side(-0.776, -d + 0.049, 3.03);
  side(1.857, -d + 0.049, 0.866);
  part(1.084, 0.206, -d + 0.049, 0.698, 0.609, 0.097, leather);
  g.top(0, 0.006, -d / 2, w, d, 0xb1723b);
  for (let i = -15; i <= 15; i++) {
    g.top(i * 0.146, 0.007, -d / 2, 0.01, d - 0.157, 0x6f433b);
  }
  g.top(0.016, 0.007, -1.533, 0.922, 3.106, 0x624b48);
  const stripes = a.cut();
  for (let j = 0; j < 15; j++) stripes.top(-0.514 + 0.187 * j, 0.009, 6.455, 0.092, 0.753, 0xb27743);
  const tread = stripes.bake(a.group, 'Leather tread', false);
  const mill = (a.mill = { distance: 0 });
  a.animate((dt, t, reset) => {
    if (reset) mill.distance = 0;
    tread.position.x = -mill.distance % 0.187;
  });
  g.top(-0.255, 0.012, -1.291, 0.021, 2.609, ochre);
  g.top(0.287, 0.012, -1.291, 0.021, 2.609, ochre);
  panel(0, 0.796, -d / 2, w + 0.057, 0.087, d + 0.043, 0xba793e);
  part(0, 0.878, -d / 2, w, 2.146, d, 0xda8154);
  panel(0, 3.011, -d / 2, w + 0.115, 0.216, d + 0.13, 0x698371);
  // Corners, enamel skirting and a tall controller's window.
  g.block(0, 2.832, -d / 2, w + 0.114, 0.112, d + 0.116, teal);
  g.block(0, 1.299, 0.069, w, 0.06, 0.121, 0xe9b36a);
  for (const k of [-1, 1]) {
    g.block(k * 2.171, 0.022, -0.027, 0.184, 3.117, 0.239, teal);
    g.block(k * 2.154, 2.986, 0.061, 0.304, 0.171, 0.148, ochre);
    windowBay(g, 1.532 * k, 1.374, 0.039, 0.882, 1.278, wine, 3, true);
    windowBay(g, 0.619 * k, 1.374, 0.039, 0.711, 1.278, wine, 3, true);
    const flank = g.turn((w / 2) * k, 0, -d / 2, (k * PI) / 2);
    for (let i = -1; i <= 1; i++)
      windowBay(flank, i * 1.288, 1.721, 0.021, 0.918, 0.932, teal, 3, !(k < 0 && i === 1));
    if (k < 0)
      for (let i = -1; i <= 1; i++) {
        flank.block(i * 1.28, 0.35, 0.018, 1.061, 0.72, 0.052, cedar);
        flank.label(i * 1.28, 0.742, 0.052, 0.801, 0.177, ['WHEEL', 'AXLE', 'GEAR'][i + 1], cream, leather);
      }
    g.front(1.334 * k, 0.406, 0.017, 1.192, 0.611, 0xc7703f);
    for (let i = 0; i < 5; i++) g.front(1.334 * k, 0.254 + i * 0.077, 0.028, 0.791, 0.029, wine);
    for (const j of [-1, 1]) g.disc(1.334 * k + 0.506 * j, 0.644, 0.028, 0.031, ochre, 6);
    g.strut([2.132 * k, 0.884, 0.301], [2.132 * k, 0.691, 0.1], 0.027, gold);
  }
  g.label(0, 1.066, 0.091, 4.074, 0.379, 'B E V E L    •    W O R K S', gold, teal, 'bold serif');
  g.front(0, 0.478, 0.016, 1.093, 0.418, wine);
  g.label(0, 0.523, 0.026, 0.786, 0.259, 'No.  7', cream, wine, 'bold serif', false);
  for (let i = 0; i < 6; i++) g.front(-0.445 + 0.179 * i, 0.282, 0.018, 0.084, 0.071, ochre);
  // Two brass studs and a little polished patch beneath the barred letterbox.
  for (const u of [-0.434, 0.434]) {
    g.tube(u, 0, 0.026, 0.041, 0.033, 0.248, ochre, 7);
    g.disc(u, 0.241, 0.074, 0.031, cream, 7);
  }
  g.top(0, 0.014, 0.181, 0.678, 0.296, 0xca974e);
  for (let i = 0; i < 6; i++) g.disc(-0.25 + i * 0.1, 0.726, 0.037, 0.014, straw, 6);
  g.light(0, 0.022, 0.228, 1.438, 1.237);
  g.light(0.255, 0.012, -1.872, 3.12, 2.632);
  // The exhibition dais and the brass whistle atop it.
  panel(1.453, 0, 0.343, 0.878, 0.114, 0.653, 0xaa5636);
  panel(1.453, 0.114, 0.255, 0.788, 0.109, 0.476, straw);
  g.tube(1.713, 0.223, 0.269, 0.053, 0.046, 0.293, ochre, 7);
  g.tube(1.713, 0.494, 0.269, 0.072, 0.064, 0.039, cream, 7);
  // Slots in the back show the shadows of the runners, never the whole room.
  const back = g.turn(0, 0, -d, PI);
  back.block(0, 0.92, 0.056, w, 0.228, 0.121, teal);
  for (let i = -1; i <= 1; i++) windowBay(back, i * 1.218, 1.371, 0.017, 0.823, 1.201, wine, 3, true);
  back.label(0, 0.993, 0.126, 2.714, 0.252, 'SPRING & KEY', gold, wine);
  for (const i of [-1, 1]) {
    const [x, z] = where(-1.576, -d / 2 + i * 0.509);
    b.tube(x, 3.182, z, 0.265, 0.184, 0.758, brick, 12);
    b.tube(x, 3.871, z, 0.247, 0.281, 0.135, cream, 12);
    b.tube(x, 4, z, 0.177, 0.165, 0.013, ink, 11);
    a.round(x, z, 0.219, 4.036, 3.222);
  }
  const crown = g.turn(0.641, 3.228, -0.173);
  for (const k of [-1, 1]) crown.block(k * 0.772, 0, 0, 0.051, 0.932, 0.043, teal);
  crown.label(0, 0.588, 0.011, 1.781, 0.446, 'AUTOMATIC', milk, brick);
  contact(0.641, 3.229, -0.173, 1.74, 0.93, 0.061);
  garland(b, [3.392, 2.888, 8.76], [7.822, 2.889, 8.356], 0.517);
  a.lamp(-1.091, 0.447, 6.436, 0.777, 2.21, 0xffbf77);
  a.lamp(0.958, 0.573, 6.419, 0.798, 2.386, 0xffbf7d);
}
const teal = 0x265557;
function below(a, b) {
  // A proper lunch break on a cotton-reel table under the only window.
  const dining = b.turn(bed[0], 0, bed[1]);
  dining.tube(0, 0.009, 0, 0.119, 0.119, 0.114, straw, 10);
  dining.tube(0, 0.113, 0, 0.148, 0.148, 0.019, cream, 12);
  a.round(bed[0], bed[1], 0.137, 0.132);
  for (const k of [-1, 1]) {
    dining.tube(k * 0.077, 0.132, 0.036, 0.022, 0.026, 0.035, k > 0 ? peach : pool, 7);
    dining.tube(k * 0.077, 0.166, 0.036, 0.02, 0.02, 0.004, wine, 7);
    dining.disc(k * 0.077, 0.152, 0.061, 0.005, milk, 5);
  }
  dining.top(0, 0.134, -0.041, 0.15, 0.054, milk);
  for (let i = -1; i <= 1; i++) dining.top(0.041 * i, 0.135, -0.043, 0.009, 0.027, wine);
  dining.tube(-0.107, 0.642, -0.313, 0.079, 0.041, 0.163, teal, 9);
  dining.tube(-0.107, 0.621, -0.313, 0.061, 0.059, 0.024, milk, 9, 'lit');
  dining.light(-0.107, 0.011, -0.117, 1.436, 1.646);
  a.lamp(bed[0] - 0.147, 0.566, bed[1] - 0.34, 0.636, 1.561, 0xffd096);
  const banner = b.turn(3.315, 0.257, 6.14, -PI / 2);
  banner.label(0, 0.207, 0, 1.687, 0.327, 'DAY CREW', gold, teal);
  for (let i = -3; i <= 3; i++)
    banner.block(i * 0.196, -0.061, 0.009, 0.119, 0.229, 0.034, i === 1 ? vermilion : cream);
  // One end of the long flexible belt. The two springs pull in opposite directions.
  const station = b.turn(1.984, 0, 5.724, -PI / 2);
  station.card(0, 0.009, 0, 1.514, 0.078, 0.539, teal);
  station.block(0, 0.081, -0.12, 1.439, 0.588, 0.136, leather);
  a.block(1.984, 5.724, 0.563, 1.532, 0.092);
  a.block(2.114, 5.724, 0.171, 1.432, 0.691, 0.089);
  station.label(0, 0.608, -0.029, 1.147, 0.121, 'THE AUTOMATIC', cream, ink);
  for (let k = -1; k <= 1; k++) {
    const train = a.cut();
    cog(train, 0, 0, 0, k === 0 ? 0.256 : 0.177, k === 0 ? 18 : 12, k ? brass : cream, brick, 6);
    const shelf = train.bake(a.group, 'The old drum');
    shelf.position.set(1.893, 0.318, 5.724 + k * 0.446);
    shelf.rotation.y = -PI / 2;
    a.animate(() => (shelf.rotation.z = a.mill.distance * (k ? -6 : 4)));
  }
  for (const k of [-1, 1]) {
    b.block(0.268, 0.018, 6.429 + k * 0.618, 0.211, 0.295, 0.092, pine);
    b.block(0.266, 0.292, 6.429 + k * 0.618, 0.27, 0.047, 0.139, brass);
    a.block(0.268, 6.429 + k * 0.618, 0.223, 0.101, 0.332);
    const bar = b.turn(0.266, 0.271, 6.429 + k * 0.621);
    bar.strut([0, 0, 0], [1.202, 0, 0], 0.031, teal, 7);
    bar.strut([1.203, 0, 0], [1.203, -0.24, 0], 0.027, teal, 7);
    a.block(0.864, 6.43 + k * 0.62, 1.299, 0.056, 0.298, 0.246);
  }
  // The only way to turn this broad wheel is to put a shoulder against it.
  const w = b.turn(tap[0], 0, tap[1]);
  w.tube(0, 0, 0, 0.117, 0.12, 0.059, wine, 10);
  w.tube(0, 0.058, 0, 0.118, 0.094, 0.014, ochre, 9);
  w.top(0, 0.076, 0.009, 0.126, 0.019, cream);
  a.round(tap[0], tap[1], 0.111, 0.071);
  b.light(1.586, 0.015, 5.783, 1.978, 1.979);
  for (const dx of [0, 1.1, 2.2]) {
    const x = dx + 0.076;
    b.tube(x, 0.702, 6.445, 0.119, 0.053, 0.096, teal, 10);
    b.tube(x, 0.693, 6.445, 0.08, 0.08, 0.013, milk, 10, 'lit');
  }
}
// On the south wall a common shaft links three dials. Their brass drive
// shoes travel with them, so the mechanical coupling is visible from the street.
function escapement(a, b) {
  const x = socket(1)[0],
    z = 8.729;
  const g = b.turn(x, 0, z);
  g.block(0, 0.054, 0.027, 3.796, 1.559, 0.116, teal);
  g.block(0, 0.103, 0.067, 3.667, 1.456, 0.081, oil);
  g.block(0, 1.561, 0.047, 3.89, 0.043, 0.144, brass);
  g.block(0, 0.139, 0.078, 3.809, 0.056, 0.121, brass);
  const machines = [];
  for (let i = 0; i < 3; i++) {
    const [u, v] = socket(i),
      p = b.turn(u, 0, z);
    const tint = [peach, cream, pool][i];
    p.disc(0, 0.898, 0.093, 0.538, wine, 28);
    p.disc(0, 0.898, 0.119, 0.521, teal, 28);
    for (let j = 0; j < 7; j++) {
      const angle = (j * tau) / 7;
      const d = p.turn(0, 0.898, 0.138, 0, 0, -angle);
      d.front(0, 0.486, 0.001, 0.022, 0.074, milk);
    }
    p.face(
      [
        [-0.096, 1.517, 0.136],
        [0.096, 1.517, 0.136],
        [0, 1.338, 0.136],
      ],
      milk,
      'lit',
    );
    p.front(0, 0.247, 0.111, 0.361, 0.116, brass);
    p.label(0, 0.25, 0.122, 0.347, 0.103, ['SUN', 'KEY', 'BAY'][i], milk, teal);
    const dial = a.cut();
    cog(dial, 0, 0, 0, 0.455, 21, tint, leather, 7);
    dial.face(
      [
        [0, 0.49, 0.014],
        [0.098, 0.197, 0.014],
        [0, 0.087, 0.014],
        [-0.098, 0.197, 0.014],
      ],
      brick,
    );
    dial.front(0, 0.249, 0.019, 0.047, 0.29, milk, 'lit');
    const wheel = dial.bake(a.group, 'Flywheel');
    wheel.position.set(u, 0.898, z + 0.151);
    const pin = a.cut();
    pin.tube(0, 0, 0, 0.083, 0.096, 0.074, gold, 9);
    pin.tube(0, 0.071, 0, 0.059, 0.063, 0.014, milk, 8, 'lit');
    const lock = pin.bake(a.group, 'Lock pin');
    lock.position.set(u, 0.898, z + 0.154);
    lock.rotation.x = PI / 2;
    const foot = p.turn(0, 0, v - z);
    foot.card(0, 0, 0, 0.579, 0.062, 0.411, teal);
    foot.block(0, 0.06, 0, 0.49, 0.039, 0.357, tint);
    for (let j = 0; j < 3; j++) foot.top(0, 0.101, (j - 1) * 0.092, 0.376, 0.021, oil);
    for (const j of [-1, 1]) foot.strut([0.228 * j, 0.111, -0.117], [0.23 * j, 0.236, -0.236], 0.015, ink);
    a.block(u, v, 0.581, 0.419, 0.099);
    a.block(u, z + 0.061, 1.162, 0.284, 1.563, 0.054);
    machines.push({ wheel, lock });
  }
  a.animate((dt, t, reset, actual = dt) => {
    for (const [i, { wheel, lock }] of machines.entries()) {
      const tooth = a.s.cogs[i];
      const r = (-tooth * tau) / 7;
      wheel.rotation.z += wrap(r - wheel.rotation.z) * (reset ? 1 : 1 - Math.exp(-8.6 * actual));
      lock.visible = !tooth && abs(wrap(wheel.rotation.z)) < 0.08;
    }
  });
  a.lamp(x, 1.829, 9.457, 1.866, 3.67, 0xffca89);
}
export function works(a) {
  const b = a.plate;
  workshop(a, b);
  below(a, b);
  escapement(a, b);
}

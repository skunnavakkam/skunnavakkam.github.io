// Kittredge Street in the terms of a pop-up book. The cinema fluting
// and library chevrons recall Berkeley's Art Deco buildings. The model
// deliberately shifts them closer to the trolley for the fête.
import {
  ink,
  navy,
  milk,
  cream,
  gold,
  ochre,
  straw,
  peach,
  brick,
  jade,
  pine,
  brown,
  wine,
  noise,
  typeset,
} from './paper-cut.js';
import { offset } from './paper-plan.js';
import { garland } from './paper-sky.js';

const { PI, abs, sin } = Math,
  turn = PI / 2;
const bronze = 0x674a37,
  enamel = 0x1a454a,
  plum = 0x6b3c5b,
  blue = 0x537a91;
export const city = {
  theatre: [-7.482, 16.733, 4.496, 3.298, turn],
  library: [-8.361, 8.971, 4.179, 3.662, PI],
  office: [-7.629, -8.644, 2.877, 3.545, turn],
  works: [1.443, 6.44, 4.578, 4.171, -turn],
  arcade: [-15.993, 8.761, 4.638, 4.11, PI],
};
export const cinemaRoof = [-7.52, 16.72, 3.458];
export const lectern = [-8.539, 6.51, 0.448];
// A lot is measured from the middle of its shopfront, looking out.
// Paper trim is flush. Overhangs, columns and steps have their own
// boxes, so a cat can stand on them and a rat can get underneath.
export function lot(a, b, [x, z, w, d, yaw = 0]) {
  const origin = offset([x, z, 0, yaw], 0, d / 2);
  const g = b.turn(origin[0], 0, origin[1], yaw),
    odd = abs(sin(yaw)) > 0.4;
  const where = (u, v, h = 0) => offset(origin, u, v, h);
  const contact = (u, h, v, width, height, length) => {
    const [px, pz] = where(u, v);
    return a.block(px, pz, odd ? length : width, odd ? width : length, h + height, h);
  };
  const part = (u, h, v, width, height, length, col, kind = 'paper') => {
    g.block(u, h, v, width, height, length, col, kind);
    return contact(u, h, v, width, height, length);
  };
  const panel = (u, h, v, width, height, length, col) => {
    g.card(u, h, v, width, height, length, col);
    return contact(u, h, v, width, height, length);
  };
  g.shadow(0, 0.018, -d / 2, w * 1.848, d * 2.027);
  return { g, w, d, part, panel, contact, where };
}
export function windowBay(g, x, y, z, w, h, style, n = 2, lit = true) {
  const tint = lit === true ? 0xffca78 : lit || 0x244257;
  g.front(x, y + h * 0.5, z, w + 0.076, h + 0.1, style);
  g.front(x, y + h * 0.5, z + 0.004, w, h, tint, lit ? 'lit' : 'paper');
  if (lit) {
    g.front(x, y + h * 0.829, z + 0.007, w, 0.333 * h, 0xffe1a2, 'lit');
    g.front(x, y + h * 0.053, z + 0.01, w, 0.096 * h, 0xcf6d42);
    g.face(
      [
        [x - 0.5 * w, y + h, z + 0.009],
        [x - 0.5 * w, y + h * 0.384, z + 0.009],
        [x - 0.18 * w, y + h, z + 0.009],
      ],
      0xfdb062,
      'lit',
    );
  }
  for (let i = 0; i < n - 1; i++) g.front(x + ((i + 1) * w) / n - w / 2, y + h * 0.5, z + 0.014, 0.028, h, style);
  g.front(x, y + h * 0.667, z + 0.018, w, 0.035, style);
  g.block(x, y - 0.092, z + 0.005, w + 0.171, 0.073, 0.158, style);
}
function entry(g, x, z, width, h, paint, glow) {
  const u = g.turn(x, 0.008, z);
  u.front(0, h / 2, 0, width + 0.158, h + 0.065, ink);
  for (const s of [-1, 1]) {
    const k = (s * width) / 4;
    u.front(k, 0.493 * h, 0.009, 0.477 * width, 0.973 * h, paint);
    u.front(k, 0.604 * h, 0.012, 0.335 * width, 0.591 * h, glow, 'lit');
    u.front(k, 0.629 * h, 0.018, 0.035, 0.589 * h, paint);
    u.front(k, 0.721 * h, 0.022, 0.338 * width, 0.041, paint);
    u.front(k, 0.159 * h, 0.019, 0.324 * width, 0.173 * h, bronze);
    u.front(k, 0.159 * h, 0.022, 0.287 * width, 0.138 * h, paint);
    u.block(0.078 * s, 0.334 * h, 0.03, 0.027, 0.173, 0.038, gold);
  }
}
export function awning(site, w, y, d, colour, second = cream, slats = 9) {
  const { g, contact } = site;
  const pitch = 0.238,
    k = Math.cos(pitch) * d,
    n = Math.sin(pitch) * d;
  const canopy = g.turn(0, y, 0, 0, pitch);
  for (let i = 0; i < slats; i++) {
    const x = ((i + 0.5) / slats - 0.5) * w,
      c = i % 2 ? second : colour;
    canopy.block(x, 0, d / 2, w / slats, 0.048, d, c);
    g.front(x, y - n - 0.042, k + 0.006, w / slats, 0.119, c);
    g.disc(x, y - n - 0.083, k + 0.011, w / slats / 2, c, 8);
  }
  for (const s of [-1, 1]) {
    g.strut([s * (w / 2 - 0.116), y - 0.433, 0.021], [s * (w / 2 - 0.116), y - n, k], 0.019, bronze);
  }
  contact(0, y - n - 0.099, k / 2, w, n + 0.149, k);
}
// Even the backs of the shops are visible from the deck of the car.
// The back sheets have a door, paired sash windows and a folded gutter.
// They meet the main walls flush, with no invisible fence at the sill.
function alley(g, w, d, h, levels, side, trim, rand) {
  const rear = g.turn(0, 0, -d - 0.011, PI);
  const cols = Math.max(2, Math.floor(w / 0.899)),
    step = w / cols;
  const tier = (h - 0.131) / levels;
  const door = rand() > 0.5 ? 0 : cols - 1;
  for (const k of [-1, 1]) {
    rear.front(k * (w / 2 - 0.082), h / 2, 0.011, 0.092, h - 0.153, trim);
    rear.front(k * (w / 2 - 0.155), h / 2, 0.013, 0.034, h - 0.226, side);
  }
  for (let j = 0; j < levels; j++) {
    if (j) rear.block(0, j * tier + 0.04, 0.026, w, 0.073, 0.069, side);
    for (let i = 0; i < cols; i++) {
      const x = step * (i + 0.5 - cols / 2);
      if (j === 0 && i === door) {
        const t = Math.min(1.125, tier - 0.097),
          q = Math.min(step * 0.633, 0.587);
        rear.front(x, t / 2, 0.031, q + 0.077, t + 0.046, ink);
        rear.front(x, t / 2, 0.036, q, t, side);
        rear.front(x, t * 0.693, 0.04, q * 0.72, t * 0.403, 0xffd387, 'lit');
        rear.front(x, t * 0.73, 0.044, q * 0.756, 0.034, side);
        rear.front(x, t * 0.69, 0.047, 0.029, t * 0.445, side);
        rear.front(x, t * 0.236, 0.044, q * 0.709, t * 0.301, trim);
        rear.front(x, t * 0.236, 0.047, q * 0.671, t * 0.275, side);
        rear.disc(x + q * 0.407, t * 0.414, 0.049, 0.027, gold, 6);
        rear.block(x, t - 0.037, 0.025, q + 0.176, 0.089, 0.127, trim);
      } else {
        const ww = Math.min(0.621, step * 0.457),
          wh = Math.min(0.776, tier * 0.535);
        const y = tier * (j + 0.32);
        windowBay(rear, x, y, 0.015, ww, wh, side, 1, rand() > 0.586);
        rear.front(x, y + wh + 0.085, 0.012, ww + 0.162, 0.062, trim);
      }
    }
  }
  rear.front(0, h - 0.154, 0.018, w, 0.062, trim);
  // Printed flashing, flat gussets and a skylight on the roof.
  const roof = g.turn(0, h + 0.061, -d * 0.5);
  for (const k of [-1, 1]) {
    roof.top(0, 0, k * (d / 2 - 0.089), w, 0.071, side);
    roof.top(k * (w / 2 - 0.089), 0, 0, 0.068, d, side);
  }
  const beam = Math.min(0.817, d * 0.431);
  const light = roof.turn((door ? 1 : -1) * w * 0.144, 0.002, 0);
  light.top(0, 0, 0, w * 0.365, beam + 0.131, side);
  light.top(0, 0.004, 0, w * 0.319, beam, 0x658283);
  for (let j = -1; j < 2; j++) light.top(j * w * 0.107, 0.007, 0, 0.025, beam, side);
  light.top(0, 0.011, 0, w * 0.335, 0.035, side);
}
export function storefront(a, b, spec, title, base, paint, trim, h, levels = 2) {
  const site = lot(a, b, spec),
    { g, w, d, part, panel } = site;
  part(0, 0, -d * 0.5, w, h, d, base);
  const side = paint === cream ? trim : paint;
  g.block(0, 0, -d / 2, w + 0.07, 0.178, d + 0.07, side);
  g.front(0, 0.694, 0.026, w - 0.118, 1.211, paint);
  entry(g, 0, 0.044, w * 0.287, 1.126, side, 0xffba65);
  const rand = noise((spec[0] + 38) * 111);
  for (const k of [-1, 1]) {
    windowBay(g, k * w * 0.31, 0.276, 0.047, w * 0.231, 0.739, side, 2, rand() > 0.25);
    g.block(k * (w / 2 - 0.059), 0.107, 0.04, 0.097, h - 0.081, 0.119, trim);
    const sideWall = g.turn(k * (w / 2 + 0.008), 0, -d / 2, k * turn);
    const count = Math.max(1, Math.floor(d / 0.855)),
      rows = levels;
    for (let j = 0; j < rows; j++) {
      for (let u = 0; u < count; u++) {
        const x = ((u + 0.5 - count / 2) * d) / count;
        windowBay(
          sideWall,
          x,
          0.497 + (j * (h - 1.398)) / Math.max(1, rows - 1),
          0,
          0.38,
          0.547,
          side,
          1,
          rand() > 0.6,
        );
      }
    }
  }
  g.block(0, 1.213, 0.039, w, 0.374, 0.136, trim);
  g.label(0, 1.395, 0.113, w - 0.173, 0.298, title, cream, paint, 'bold serif');
  if (levels > 1) {
    const step = (h - 1.658) / (levels - 1);
    const count = Math.ceil(w / 1.31);
    for (let j = 0; j < levels - 1; j++) {
      for (let k = 0; k < count; k++) {
        const x = ((k + 0.5 - count / 2) * w) / count;
        windowBay(g, x, 1.716 + j * step, 0.017, (w / count) * 0.526, step * 0.611, side, 2, rand() > 0.24);
      }
    }
  }
  alley(g, w, d, h, levels, side, trim, rand);
  panel(0, h - 0.078, -d / 2, w + 0.211, 0.132, d + 0.221, trim);
  awning(site, w - 0.152, 1.273, 0.441, paint, trim, 11);
  return site;
}
function printPaw(g) {
  const oil = 0x34262e;
  g.disc(0, 0, 0, 0.017, oil, 8);
  g.disc(-0.018, 0.007, 0.001, 0.009, oil, 6);
  for (let i = 0; i < 4; i++) {
    const u = i - 1.5;
    g.disc(u * 0.014, 0.035 - 0.006 * u * u, 0.001, 0.0067, oil, 5);
  }
}
function screen(a, b) {
  const { g, w, d, part, panel, where } = lot(a, b, city.theatre);
  part(0, 0, -d * 0.5, w, 3.255, d, 0xc86350);
  panel(0, 3.244, -d * 0.5, w + 0.111, 0.214, d + 0.131, 0xaa5747);
  g.block(0, 0.097, 0.022, w, 0.714, 0.089, wine);
  const colour = 0xf2a656;
  for (const s of [-1, 1]) {
    entry(g, s * 0.486, 0.061, 0.866, 1.237, wine, 0xff9e4b);
    g.block(s * 1.603, 0.008, 0.041, 0.942, 1.39, 0.081, cream);
    g.block(s * 2.104, 0.017, 0.05, 0.138, 3.188, 0.147, 0xe7bc86);
    const poster = g.turn(s * 1.611, 0.6, 0.114);
    poster.stamp(0, 0.11, 0.017, 0.664, 0.992, 'flight.' + s, 186, 280, (ctx, u, v) => {
      ctx.fillStyle = s > 0 ? '#242e4a' : '#225355';
      ctx.fillRect(0, 0, u, v);
      ctx.strokeStyle = '#ffbc71';
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, u - 12, v - 12);
      for (let i = 0; i < 20; i++) {
        ctx.save();
        ctx.translate(u / 2, 127);
        ctx.rotate((i * PI) / 10);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, 79);
        ctx.lineTo(10, 79);
        ctx.fillStyle = '#ffd7892b';
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#f9c868';
      ctx.beginPath();
      ctx.arc(u / 2, 127, 47, 0, PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b23b2f';
      ctx.beginPath();
      ctx.moveTo(19, 117);
      ctx.lineTo(156, 80);
      ctx.lineTo(103, 166);
      ctx.lineTo(87, 125);
      ctx.lineTo(71, 135);
      ctx.fill();
      ctx.fillStyle = '#ffefc6';
      ctx.beginPath();
      ctx.moveTo(19, 117);
      ctx.lineTo(156, 80);
      ctx.lineTo(84, 128);
      ctx.fill();
      typeset(ctx, s > 0 ? 'Updraft' : 'The Dare', 92, 42, 149, 36, cream, 'italic bold serif');
      typeset(ctx, s > 0 ? 'AT THE FAIR' : 'A HALF SHEET', 92, 236, 149, 19, cream);
    });
    if (s === 1) printPaw(poster.turn(0.203, -0.204, 0.019, 0, 0, 0.48, 1.816));
    for (let j = 0; j < 4; j++) {
      const x = s * (0.476 + j * 0.457),
        h = 4.237 - j * 0.281;
      g.block(x, 1.599, 0.031, 0.364, h - 1.599, 0.198, 0xe09562);
      g.block(x, h - 0.141, 0.079, 0.385, 0.152, 0.174, gold);
      g.block(x, 1.806, 0.117, 0.219, h - 2.048, 0.063, wine);
      g.front(x, (1.796 + h - 0.296) * 0.5, 0.154, 0.081, h - 0.296 - 1.796, gold, 'lit');
      for (let k = 0; k < 3; k++) g.front(x, 1.834 + k * 0.072, 0.16, 0.223, 0.031, colour);
    }
    const flank = g.turn((s * w) / 2, 0, -d * 0.5, s * turn);
    flank.front(0, 0.41, 0.011, d, 0.817, wine);
    for (const x of [-1, 0, 1]) {
      windowBay(flank, x, 2.02, 0.021, 0.639, 0.818, wine, 2, x !== 0);
      flank.block(x - 0.394, 0, 0.022, 0.133, 3.318, 0.118, colour);
    }
    flank.label(0, 1.216, 0.083, 2.697, 0.636, 'THE FOLD', cream, wine, 'bold serif');
  }
  // The overhanging marquee is both a roof of lamps and a paw-sized ledge.
  panel(0, 1.208, 0.587, 4.056, 0.184, 1.181, 0xd97843);
  part(0, 1.392, 0.567, 4.104, 0.306, 1.228, cream);
  for (const k of [1.231, 1.648]) {
    g.block(0, k, 0.591, 4.174, 0.07, 1.249, wine);
    for (let i = 0; i < 25; i++) g.disc((i - 12) * 0.162, k + 0.035, 1.221, 0.021, milk, 7, 'lit');
  }
  g.label(
    0,
    1.523,
    1.187,
    3.912,
    0.237,
    'T O N I G H T    •    U P D R A F T',
    ink,
    milk,
    'bold sans-serif',
    false,
  );
  for (const s of [-1, 1]) {
    const wing = g.turn(s * 2.054, 1.533, 0.573, s * turn);
    wing.label(0, 0, 0, 1.159, 0.203, 'NIGHT FAIR', wine, milk, 'bold sans-serif', false);
  }
  part(0, 1.698, 0.11, 0.53, 2.886, 0.34, wine);
  g.block(0, 1.74, 0.28, 0.406, 2.787, 0.041, enamel);
  for (let j = 0; j < 4; j++)
    g.label(0, 4.145 - j * 0.636, 0.313, 0.367, 0.577, 'FOLD'[j], milk, enamel, 'bold serif', false);
  for (const k of [-0.232, 0.232]) {
    g.block(k, 1.784, 0.282, 0.039, 2.741, 0.045, colour);
    for (let j = 0; j < 24; j++) g.disc(k, 1.819 + 0.114 * j, 0.308, 0.014, milk, 5, 'lit');
  }
  g.disc(0, 4.597, 0.184, 0.319, 0xca7727, 16);
  g.disc(0, 4.597, 0.19, 0.237, 0xffd474, 16, 'lit');
  g.face(
    [
      [-0.199, 4.598, 0.195],
      [0.184, 4.718, 0.195],
      [0.047, 4.459, 0.195],
      [-0.022, 4.565, 0.195],
    ],
    wine,
  );
  // The old projectors were hauled up the low side. Climb the cases
  // or hop directly from the roof of a carriage.
  for (const [u, y, v, width, height, length, c] of [
    [2.069, 0, 0.778, 0.539, 0.531, 0.711, 0x6d573f],
    [2.514, 0, 0.147, 0.59, 0.969, 1.12, brick],
    [1.551, 0, -0.309, 1, 1, 0.409, brick],
    [1.88, 1.702, 0.38, 0.71, 0.426, 0.544, peach],
    [2.237, 2.089, 0.011, 0.776, 0.777, 0.928, 0xc5604f],
  ]) {
    panel(u, y, v, width, height, length, c);
    const box = g.turn(u, y, v);
    const front = length / 2;
    for (const side of [-1, 1]) {
      const band = width * 0.353 * side;
      box.front(band, height / 2, front + 0.004, 0.044, height, bronze);
      box.top(band, height + 0.003, 0, 0.045, length, bronze);
      box.front(band, height * 0.625, front + 0.008, 0.068, 0.081, ochre);
      box.front(band, height * 0.641, front + 0.011, 0.034, 0.057, brown);
      box.disc(band, 0.062, front + 0.008, 0.013, gold, 6);
    }
    box.front(0, height * 0.67, front + 0.005, width, 0.027, bronze);
    box.front(0, height * 0.53, front + 0.009, 0.198, 0.069, brown);
    box.block(0, height * 0.516, front + 0.021, 0.152, 0.034, 0.038, gold);
    if (y || height < 1) {
      const on = box.turn(0, height + 0.008, 0.127, 0, -PI / 2, 0.294);
      printPaw(on.turn(0.043, 0));
      printPaw(on.turn(-0.031, 0.115));
    }
  }
  const [x, z] = where(0, 0.73);
  a.lamp(x, 1.105, z, 3.391, 4.063, 0xffc377);
  g.light(0, 0.017, 1.08, 5.376, 3.188);
}
function library(a, b) {
  const { g, w, d, part, panel, where } = lot(a, b, city.library);
  const stucco = 0xdab47d;
  part(0, 0, -d / 2, w, 3.217, d, stucco);
  panel(0, 3.211, -d / 2, w + 0.111, 0.116, d + 0.121, cream);
  const lintel = 0xad7141;
  for (const u of [-1, 1]) {
    const k = g.turn(u * w * 0.5, 0, -d / 2, u * turn);
    for (let j = -1; j <= 1; j++) {
      windowBay(k, j * 1.137, 0.465, 0.009, 0.753, 2.058, enamel, 3, j !== 1);
      for (let i = 0; i < 2; i++) k.front(j * 1.137, 1.11 + i * 0.731, 0.037, 0.754, 0.081, lintel);
      k.front(j * 1.137, 2.78, 0.014, 0.762, 0.232, ochre);
    }
  }
  for (const [u, k] of [
    [-1.41, 1],
    [1.41, 1],
    [0, 0],
  ]) {
    if (!k) {
      entry(g, 0, 0.011, 1.128, 1.238, pine, 0xffc870);
      g.block(0, 1.267, 0.133, 1.432, 0.109, 0.378, cream);
      windowBay(g, 0, 1.586, 0.014, 0.926, 1.062, bronze, 3, true);
    } else {
      windowBay(g, u, 0.36, 0.041, 0.892, 2.232, bronze, 3, true);
      for (let i = 0; i < 3; i++) g.front(u, 0.901 + i * 0.596, 0.076, 0.96, 0.058, lintel);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 8; i++)
          g.front(
            u - 0.387 + i * 0.108,
            0.757 + j * 0.596,
            0.089,
            0.058 + 0.01 * (j % 2),
            0.19 + 0.064 * (i % 2),
            [0xac5537, 0x31756c, 0x655973][(i + j) % 3],
          );
    }
    for (let j = -1; j <= 1; j++) {
      const x = u + j * 0.303;
      for (const k of [-1, 1]) {
        for (const y of [2.793, 2.967]) {
          g.face(
            [
              [x, y, 0.072],
              [x + 0.153 * k, y + 0.106, 0.072],
              [x + 0.153 * k, y + 0.216, 0.072],
              [x, y + 0.092, 0.072],
            ],
            k === 1 ? ochre : lintel,
          );
        }
      }
    }
  }
  for (const x of [-1.978, -0.699, 0.699, 1.978]) {
    g.block(x, 0, 0.072, 0.131, 3.337, 0.191, 0xf5d497);
    g.block(x, 3.061, 0.079, 0.211, 0.196, 0.219, lintel);
    g.block(x, 2.988, 0.089, 0.181, 0.133, 0.204, jade);
    g.block(x, 0.228, 0.091, 0.046, 2.748, 0.155, stucco);
  }
  g.label(0, 1.443, 0.127, 1.401, 0.191, 'PUBLIC LIBRARY', cream, pine, 'bold serif', false);
  panel(0, 0, 0.326, 1.481, 0.105, 0.59, lintel);
  panel(0, 0.097, 0.164, 1.388, 0.09, 0.286, stucco);
  const [x, z] = where(-0.425, 0.705);
  a.lamp(x, 1.036, z, 2.656, 3.44, 0xffbf60);
  g.light(0, 0.016, 0.555, 4.052, 2.025);
  // The bookstand sits in the shade just between the station and door.
  const h = b.turn(lectern[0], 0, lectern[1], -turn);
  h.card(0, 0.018, 0, 0.498, 0.052, 0.684, brick);
  h.block(0, 0.061, 0, 0.356, 0.279, 0.567, jade);
  h.card(0, 0.339, 0, 0.478, 0.073, 0.767, brick);
  a.block(lectern[0], lectern[1], 0.733, 0.448, 0.412);
  h.turn(0, 0.436, 0, -turn, -0.016).card(0, 0, 0, 0.51, 0.038, 0.314, cream);
  h.turn(0, 0.482, 0, -turn, -turn).label(0, 0, 0, 0.416, 0.222, 'RULES', wine, cream, 'bold serif');
  h.label(0, 0.213, 0.293, 0.319, 0.219, 'FAIR', milk, pine);
}
function hall(a, b) {
  const { g, w, d, part, panel } = lot(a, b, city.office);
  part(0, 0, -d / 2, w, 2.91, d, 0xc9a780);
  panel(0, 2.899, -d / 2, w + 0.23, 0.144, d + 0.233, cream);
  for (const k of [-1, 1]) {
    windowBay(g, 0.908 * k, 0.583, 0.013, 0.563, 0.871, wine, 2, true);
    windowBay(g, 0.908 * k, 1.986, 0.013, 0.563, 0.748, wine, 2, true);
    const q = g.turn((w * k) / 2, 0, -d / 2, turn * k);
    q.block(0, 0, 0.014, d, 0.25, 0.071, brick);
    for (const j of [-1, 0, 1]) {
      windowBay(q, j, 0.524, 0.013, 0.54, 0.862, brown, 2, true);
      windowBay(q, j, 1.901, 0.013, 0.54, 0.809, brown, 2, j !== 0);
    }
  }
  entry(g, 0, 0.04, 0.731, 1.35, bronze, 0xfeda83);
  for (const k of [-1.175, -0.482, 0.482, 1.175]) {
    g.tube(k, 0.114, 0.392, 0.084, 0.061, 1.467, cream, 9);
    g.tube(k, 1.513, 0.392, 0.066, 0.129, 0.109, straw, 9);
    const pos = offset([city.office[0], city.office[1], 0, turn], k, d / 2 + 0.392);
    a.round(pos[0], pos[1], 0.073, 1.599);
  }
  panel(0, 0, 0.374, 2.816, 0.144, 0.797, 0xc89a69);
  panel(0, 1.596, 0.251, 2.811, 0.187, 0.711, cream);
  g.label(0, 1.721, 0.618, 2.69, 0.198, 'CITY HALL', cream, brick, 'bold serif');
  part(0, 2.974, -d * 0.584, 1.24, 1.037, 1.239, 0xc88264);
  for (let k = 0; k < 4; k++) {
    const r = g.turn(0, 3.167, -d * 0.584, k * turn);
    windowBay(r, 0, 0, 0.625, 0.689, 0.64, pine, 3, true);
  }
  g.tube(0, 4.018, -d * 0.584, 0.974, 0.086, 0.787, 0x4f756a, 4);
  g.ball(0, 4.889, -d * 0.584, 0.117, ochre, 7, 'lit');
  panel(0, 3.986, -d * 0.584, 1.337, 0.114, 1.337, ochre);
}
export function downtown(a) {
  const b = a.plate;
  screen(a, b);
  library(a, b);
  hall(a, b);
  storefront(a, b, city.arcade, 'PENNY  ARCADE', 0x93a38a, pine, ochre, 2.984);
  storefront(a, b, [-7.477, -2.838, 3.87, 1.601, 0], 'TYPE & INK', 0xda8356, wine, cream, 2.788);
  storefront(a, b, [-15.64, -2.876, 3.474, 1.551, 0], 'MARKET', 0x557d7a, jade, cream, 1.618, 1);
  storefront(a, b, [-7.161, 21.715, 3.806, 3.312, turn], 'KITES', 0x668c9b, navy, gold, 3.671, 3);
  storefront(a, b, [2.292, 22.883, 3.798, 3.087, PI], 'THREADS', 0xde8158, brick, cream, 3.019);
  storefront(a, b, [9.808, 6.552, 3.817, 3.356, -turn], 'SODA', 0xd1a262, jade, cream, 2.881);
  storefront(a, b, [9.514, 2.618, 2.116, 3.256, -turn], 'PRINTS', 0xb37268, plum, cream, 3.876, 3);
  storefront(a, b, [1.638, -2.694, 3.585, 1.679, 0], 'NIGHTSCHOOL', 0xd5986e, pine, gold, 3.336);
  storefront(a, b, [-7.37, -14.378, 4.61, 1.773, 0], 'GEAR & SPRING', 0xbd937c, blue, cream, 2.93);
  // Overhead bunting spans the loop, well above normal walking.
  garland(b, [-5.82, 3.251, 17.766], [0.414, 3.012, 21.378], 0.676);
  garland(b, [-5.762, 3.067, 14.542], [-0.232, 3.124, 10.187], 0.599, false);
  b.tube(-0.232, 0.017, 10.187, 0.065, 0.033, 3.198, pine, 7);
  b.tube(-0.232, 0, 10.187, 0.109, 0.093, 0.338, ink, 8);
  b.ball(-0.232, 3.214, 10.187, 0.074, milk, 8, 'lit');
  a.round(-0.232, 10.187, 0.081, 3.263);
  garland(b, [-6.221, 3.277, 10.713], [-0.574, 2.978, 6.681], 0.542);
  garland(b, [-6.338, 3.251, 7.17], [-0.545, 3.193, 7.179], 0.682, false);
  garland(b, [-10.18, 3.154, 7.137], [-9.182, 2.817, -2.076], 0.761);
  garland(b, [-5.748, 2.891, -2.045], [-6.046, 3.006, -7.293], 0.412, false);
}

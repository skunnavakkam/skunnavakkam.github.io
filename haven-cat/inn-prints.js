// Small editions from the inn's old seaside calendar. Every print is
// composed in layers so its palette and subjects can recur in the rooms.
import { THREE as T, box, flat, canvasTex } from './engine.js';
import { mesh, at } from './details.js';
import { floor } from './inn-plan.js';
const { PI, sin, cos, abs } = Math;
const prints = new Map();
const palettes = [
  ['#346883', '#a3c1b6', '#ecdfb6', '#d95538', '#24475a', '#112939'],
  ['#e8a461', '#f2c675', '#fff0b9', '#af533f', '#305763', '#173741'],
  ['#162f49', '#5b8486', '#ffda81', '#c75131', '#185066', '#111e37'],
  ['#933931', '#ef9973', '#fed69e', '#ffcb5b', '#4c4445', '#252434'],
  ['#557d71', '#91a788', '#ffe5b6', '#d2543a', '#205153', '#183839'],
  ['#345077', '#839aa6', '#fdeec6', '#c35036', '#364a5d', '#1c263b'],
];
function landscape(k) {
  if (prints.has(k)) return prints.get(k);
  const map = canvasTex(640, 432, (g, w, h) => {
    const [sky, mist, sun, red, tide, ink] = palettes[k];
    const cream = '#ffe8bd';
    const rect = (c, ...a) => {
      g.fillStyle = c;
      g.fillRect(...a);
    };
    function disk(x, y, r, c) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, 2 * PI);
      g.fill();
    }
    function path(c, ...pts) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.closePath();
      g.fill();
    }
    const grad = g.createLinearGradient(0, 0, 0, 289);
    grad.addColorStop(0, sky);
    grad.addColorStop(1, mist);
    rect(grad, 0, 0, w, h);
    const lamp = (x, y, scale) => {
      g.save();
      g.translate(x, y);
      g.scale(scale, scale);
      const r = 26;
      path(cream, -r, 0, r, 0, 15, -146, -15, -146);
      path('#b9ac93', -r, 0, -9, 0, -5, -146, -15, -146);
      for (let i = 0; i < 2; i++) {
        const y = -39 - i * 66,
          b = 23 - i * 4;
        path(ink, -b, y, b, y, b - 2, y - 28, -b + 2, y - 28);
      }
      rect(ink, -22, -150, 44, 8);
      rect(red, -17, -172, 34, 23);
      rect(sun, -10, -169, 20, 14);
      path(ink, -23, -172, 23, -172, 0, -193);
      rect(ink, -2, -201, 4, 18);
      rect(ink, -4, -19, 9, 19);
      rect(red, -4, -91, 8, 18);
      for (const xx of [-18, 0, 18]) rect(ink, xx, -161, 2, 12);
      g.restore();
    };
    let seed = 1337 + 151 * k;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const u = [233, 455, 314, 168, 453, 422][k];
    const v = [104, 217, 98, 193, 126, 137][k];
    disk(u, v, 76, sun);
    for (let i = 0; i < 13; i++) {
      const x = rand() * w - 80,
        y = 35 + rand() * 165;
      g.globalAlpha = 0.32;
      path(cream, x, y, x + 117 * rand(), y - 6, x + 174, y, x + 62, y + 3);
    }
    g.globalAlpha = 1;
    for (let layer = 0; layer < 3; layer++) {
      const points = [-5, 310];
      for (let x = -5; x < 664; x += 23)
        points.push(x, 171 + layer * 32 + 32 * sin(x * 0.018 + layer + k * 1.71) + rand() * 15);
      points.push(666, 311);
      g.globalAlpha = 0.3 + layer * 0.18;
      path([mist, tide, ink][layer], ...points);
    }
    g.globalAlpha = 1;
    const sea = 268;
    rect(tide, 0, sea, w, h - sea);
    for (let j = 0; j < 167; j++) {
      const y = sea + rand() * 146,
        x = rand() * w;
      g.globalAlpha = 0.63 * rand() + 0.123;
      const lit = abs(x - u) < 41 + rand() * 66;
      path(lit ? sun : j % 2 ? ink : mist, x - 17, y, x + rand() * 17, y - 3, x + 45, y, x + 4, y + 1 + (j % 3));
    }
    g.globalAlpha = 1;
    if (k % 3 === 0) {
      if (k === 3) {
        g.translate(w, 0);
        g.scale(-1, 1);
      }
      path(
        ink,
        321,
        329,
        376,
        271,
        429,
        254,
        481,
        221,
        541,
        227,
        578,
        243,
        631,
        203,
        661,
        221,
        661,
        442,
        262,
        459,
        187,
        388,
      );
      path(tide, 358, 343, 405, 276, 489, 230, 534, 254, 476, 254, 431, 306);
      lamp(498, 234, 0.979);
      rect(cream, 528, 209, 56, 29);
      path(red, 519, 211, 539, 194, 574, 194, 591, 211);
      rect(ink, 537, 217, 7, 9);
      rect(ink, 563, 216, 11, 24);
      if (k === 3) g.setTransform(1, 0, 0, 1, 0, 0);
    } else if (k % 3 === 1) {
      for (const [xx, y, scale] of [
        [162, 354, 1.16],
        [394, 297, 0.54],
        [523, 315, 0.36],
      ]) {
        g.save();
        g.translate(xx, y);
        g.scale(scale, scale);
        path(ink, -96, -21, 110, -29, 75, -4, 47, 0, -66, 0);
        rect(ink, -5, -222, 5, 207);
        path(cream, -9, -201, -9, -36, -98, -32);
        path(red, 3, -189, 79, -47, 3, -36);
        path(red, -4, -215, -71, -208, -4, -200);
        g.restore();
      }
    } else {
      if (k === 2) for (let i = 0; i < 36; i++) disk(rand() * 634, rand() * 161, 1 + 1.51 * rand(), cream);
      for (const x of [61, 492]) {
        for (const w of [-14, 14]) rect(ink, x + w, 68, 10, 234);
        for (const y of [75, 126, 183, 239]) rect(ink, x - 14, y, 27, 7);
      }
      for (let i = 0; i < 100; i++) {
        const x = 61 + i * 4.31;
        const y = 82 + 121 * sin((i * PI) / 100);
        rect(ink, x, y, 6, 5);
        if (i % 4 === 0) rect(ink, x, y, 1.75, 238 - y);
      }
      rect(ink, 0, 232, 640, 11);
      lamp(577, 292, 0.335);
    }
    for (let j = 0; j < 9; j++) {
      const x = 176 + rand() * 197,
        y = 28 + rand() * 75,
        b = 6 + rand() * 13;
      path(ink, x - b, y - 5, x - 4, y - 3, x, y + 1, x + 5, y - 4, x + b, y - 6, x + 7, y, x, y + 6, x - 4, y);
    }
    path(ink, -2, 307, 25, 313, 64, 339, 98, 342, 176, 397, 230, 414, 284, 419, 471, 436, 0, 437);
    for (let i = 0; i < 14000; i++) {
      g.globalAlpha = 0.035 + 0.053 * rand();
      rect(rand() < 0.5 ? cream : ink, rand() * 640, rand() * 432, 1 + 3 * rand(), 1.6);
    }
    g.globalAlpha = 1;
    g.strokeStyle = cream;
    g.lineWidth = 6;
    g.strokeRect(3, 3, w - 6, h - 6);
  });
  const m = flat(0xfff0db, { map, roughness: 0.84, emissiveMap: map, emissive: 0x2f251e });
  prints.set(k, m);
  return m;
}
export function coast(g, p, x, z, y, yaw, w, k) {
  const a = at(x, floor + y, z, yaw, g),
    h = w * 0.691;
  box(a, w + 0.089, h + 0.096, 0.032, p.walnut, 0, -h / 2 - 0.048, 0);
  box(a, w + 0.029, h + 0.036, 0.017, p.gold, 0, -h / 2 - 0.018, 0.022);
  box(a, w, h, 0.018, p.cream, 0, -h / 2, 0.025);
  mesh(a, new T.PlaneGeometry(w * 0.889, h * 0.87), landscape(k), 0, 0, 0.037);
  for (const s of [-1, 1]) box(a, 0.026, h + 0.081, 0.021, p.oak, s * (w / 2 + 0.021), -h / 2 - 0.042, 0.013);
  return a;
}

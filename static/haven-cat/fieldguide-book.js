// Pearl’s bound copy. The pictures live on its curved paper. Finishing
// the guide changes the title plate itself, including both signatures.
import { THREE as T } from './engine.js';
import { group, skin, noise, ink, mark, gradient, stipple } from './fieldguide-studio.js';
const { abs, cos, sin, PI } = Math;
const umber = '#543527',
  gold = '#b98231',
  red = '#a43d2a',
  fern = '#24534c';
function paint(c, fill, origin, ...path) {
  c.beginPath();
  c.moveTo(...origin);
  for (const xy of path) {
    if (xy.length === 6) c.bezierCurveTo(...xy);
    else if (xy.length === 4) c.quadraticCurveTo(...xy);
    else c.lineTo(...xy);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = umber;
  c.stroke();
}
function bird(c, folded) {
  c.save();
  c.translate(226, 196);
  for (let i = 0; i < 5; i++) {
    mark(c, i % 2 ? '#073d36' : '#366c53', -94 + i * 6, 112 + i * 4, 11, 82, 0.87 - i * 0.035);
  }
  for (let i = 0; i < 8; i++) {
    const x = -178 + 8 * i,
      y = -138 + 17 * i;
    const tint = i % 2 ? '#776354' : '#958055';
    paint(c, tint, [0, 0], [x * 0.52, 17 + y * 0.58, x, y], [x - 7, y + 32, -32, 76, -12, 0]);
    ink(c, '#ffe7b88e', 2, [x + 4, y + 7], [x * 0.63, y * 0.35, -19, 15]);
  }
  paint(c, '#2f735c', [-112, 139], [-60, 92, -82, -21, 34, -31], [81, -37, 110, 68, -112, 139]);
  for (let j = 0; j < 28; j++) {
    const x = (j % 7) * 10 - 65 + Math.floor(j / 7) * 7,
      y = 80 - (j % 7) * 16 + Math.floor(j / 7) * 7;
    mark(c, j % 3 ? '#85a14a' : '#92aa75', x, y, 7, 16, 0.61);
  }
  paint(c, '#ede6bc', [-101, 138], [-36, 86, 13, 25, 19, -12], [72, -44, 98, 65, -101, 138]);
  mark(c, '#163d35', 36, -26, 53, 44, -0.33);
  for (let i = 0; i < 7; i++) {
    mark(c, i % 2 ? '#af213d' : '#d95553', 23 + i * 8, -5, 9, 22 - i, 0.46);
    mark(c, i % 2 ? '#df5d3c' : '#aa2445', 6 + i * 9, -54 + i * 0.75, 12, 11, 0.43);
  }
  mark(c, '#ffefce', 20, -23, 9, 5, -0.19);
  mark(c, '#22141a', 49, -34, 10);
  mark(c, '#fff6d9', 52, -37, 3.3);
  if (folded) {
    ink(c, umber, 9, [76, -30], [171, -35, 206, -3, 155, 17], [103, 47, 93, -13, 139, -11], [171, -9, 155, 8]);
    ink(c, '#ee9e46', 2, [74, -34], [173, -39, 210, -4, 156, 14]);
  } else {
    paint(c, '#342326', [77, -36], [236, -65], [75, -24]);
  }
  for (let j = 0; j < 3; j++) ink(c, umber, 3, [-18 + j * 9, 79], [1 + j * 11, 90], [8 + j * 11, 85]);
  c.restore();
}
function moth(c) {
  c.save();
  c.translate(240, 188);
  c.rotate(-0.17);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    paint(c, '#47342e', [0, -29], [61, -66, 134, -111, 213, -109], [196, -72, 180, 19, 34, 32], [19, 10]);
    paint(c, '#cc4763', [18, 20], [54, 21, 115, 6, 142, -18], [151, 24, 95, 88, 54, 87], [18, 36]);
    ink(c, '#302224', 14, [38, 65], [95, 110, 154, 0, 140, -7]);
    ink(c, '#f0b09d', 6, [29, 55], [82, 87, 126, 28, 133, 0]);
    ink(c, '#f7d892', 16, [26, 4], [90, -5, 153, -68, 204, -105]);
    for (let i = 0; i < 7; i++) {
      const f = i / 7;
      ink(c, '#fce8b9', 3, [27 + f * 148, -45 - f * 69], [40 + f * 168, 28 - 56 * f * f - 31 * f * f * f]);
    }
    ink(c, umber, 3, [6, -45], [26, -105, 46, -122, 65, -124]);
    c.restore();
  }
  mark(c, '#63482d', 0, 17, 23, 88);
  for (let i = 0; i < 4; i++) ink(c, '#ffedc2', 3, [-17 + i * 11, -51], [-17 + i * 11, 34]);
  for (let i = 0; i < 6; i++) ink(c, umber, 5, [-17 + i, 37 + i * 11], [0, 45 + 11 * i, 17 - i, 37 + i * 11]);
  mark(c, '#332226', 0, -59, 22, 17);
  mark(c, '#fcddab', 11, -64, 4);
  c.restore();
}
function paw(c, x, y, s, tint) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(-0.29);
  mark(c, tint, 0, 24, 37, 26);
  for (const side of [-1, 1]) {
    mark(c, tint, side * 24, 27, 21, 20, side * 0.38);
    mark(c, tint, side * 16, -32, 13, 22, side * 0.28);
    mark(c, tint, side * 43, -13, 13, 18, side * 0.49);
  }
  c.restore();
}
function fernSprig(c, x, y, tilt, k = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(k, k);
  ink(c, '#456444', 3, [0, 0], [36, -73, 15, -142]);
  for (let i = 0; i < 5; i++) {
    const x = i < 3 ? 4 + i * 7 : 20,
      y = -20 - i * 24;
    for (const s of [-1, 1]) {
      mark(c, s > 0 ? '#507446' : '#81903a', x + 13 * s, y, 9, 24, 0.74 * s);
      ink(c, '#e8dc82', 1.3, [x, y + 13], [x + 24 * s, y - 13]);
    }
  }
  c.restore();
}
function finger(c, x, y, tint) {
  c.save();
  c.translate(x, y);
  c.rotate(0.178);
  mark(c, tint, 0, 3.4, 11.5, 10.1, 0.32);
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const dx = i * 7.8;
    const z = -18.4 + i * i * 3.85;
    ink(c, tint, 3.35, [dx * 0.41, -0.47], [dx * 0.884, z * 0.74], [dx * 1.437, z]);
    mark(c, tint, dx * 1.437, z, 2.44, 3.62, i * 0.237);
  }
  c.restore();
}
function margin(c, word) {
  if (word === 1) {
    for (let i = 0; i < 11; i++) {
      const x = 400 + 12 * sin(i * 2.52) + i * 0.64,
        y = 408 + 6 * cos(i * 2.52);
      mark(c, i % 2 ? '#956342' : '#be9166', x, y, 9.13, 7.54, i * 2.5);
    }
    fernSprig(c, 413, 404, -0.77, 0.347);
  } else if (word === 3) {
    ink(c, umber, 4.1, [374, 372], [437, 372], [438, 388], [375, 388], [374, 372]);
    for (const x of [383, 430]) ink(c, umber, 3.7, [x, 388], [x, 417]);
    mark(c, fern, 406, 363, 9.8, 9);
    ink(c, gold, 2.4, [412, 360], [423, 353], [423, 366], [415, 365]);
  }
}
function page(c, w, h, level, byline, site, side, word = 0, print = 0) {
  const right = side === 1;
  c.fillStyle = gradient(
    c,
    0,
    0,
    w,
    0,
    ...(right
      ? ['#ae8353', '#ead7aa', '#fff0c7', '#f9e7ba', '#eed6a0']
      : ['#edd39c', '#fbebc1', '#f9eabe', '#f9e5b8', '#b79565']),
  );
  c.fillRect(0, 0, w, h);
  c.save();
  c.scale(w / 540, h / 674);
  c.lineCap = c.lineJoin = 'round';
  c.textAlign = 'center';
  function font(size, text, x, y, shade = umber, style = 'italic') {
    c.font = style + ' ' + size + 'px Georgia, serif';
    c.fillStyle = shade;
    c.fillText(text, x, y, 431);
  }
  for (const [x, y, r] of [
    [56, 63, 33],
    [451, 611, 15],
    [138, 383, 27],
    [470, 224, 41],
    [418, 92, 14],
  ]) {
    mark(c, '#b88a3d18', x, y, r, r * 0.71, -0.26);
  }
  c.strokeStyle = '#b78f52';
  c.lineWidth = 1.89;
  c.strokeRect(36, 35, 468, 594);
  ink(c, gold, 2.6, [71, 103], [469, 103]);
  ink(c, gold, 2.6, [71, 460], [469, 460]);
  for (const x of [68, 472]) for (const y of [62, 599]) mark(c, gold, x, y, 4);
  font(24, 'L I G H T H A V E N', 270, 81, fern, 'bold');
  c.save();
  c.translate(48, 108);
  c.scale(0.915, 0.91);
  if (right && level >= 1) moth(c);
  else if (!right) bird(c, level === 0);
  else {
    c.translate(0, -48);
    fernSprig(c, 181, 357, 0.37, 1.83);
    fernSprig(c, 183, 361, -0.56, 1.47);
    fernSprig(c, 183, 356, 1.13, 1.27);
    for (let i = 0; i < 8; i++) {
      const t = i * 2.46,
        r = i * 4;
      mark(c, i % 2 ? '#9e2a36' : '#c13738', 278 + r * sin(t), 106 + r * cos(t), 29, 16, t);
    }
    mark(c, gold, 276, 106, 17, 22);
    font(112, '?', 350, 338, red);
  }
  c.restore();
  const final = level === 5,
    finished = level >= 4;
  if (!right) {
    font(39, level === 0 ? 'The Folding Bird' : 'Anna’s hummingbird', 270, 517, fern, 'bold');
    font(25, level === 0 ? 'One bird. Two beaks.' : 'The bill stays straight.', 267, 555);
    if (level > 0) font(22, 'Sorrel, by the pool', 270, 599, red);
    else font(22, 'From the old guide', 270, 599, red);
  } else if (level < 1) {
    font(42, 'The Field Guide', 270, 522, fern, 'bold');
    font(25, 'Drawn by', 270, 567);
    ink(c, red, 2.2, [151, 602], [392, 602]);
  } else {
    const lesson = ['', 'A roof of leaves', 'A little room below', 'A gap in the sky'][site];
    font(38, 'White-lined sphinx', 270, 517, fern, 'bold');
    font(25, finished ? lesson || 'In the garden' : 'The tongue rolls up.', 270, 555);
    if (finished) margin(c, word);
    if (final) {
      const animal = print === 2 ? 'Rat' : 'Cat';
      font(25, byline === 2 ? animal + ' & Pearl' : 'Pearl & ' + animal, 232, 603, red);
      if (print === 2) finger(c, 391, 593, fern);
      else paw(c, 396, 589, 0.69, fern);
    } else
      font(
        21,
        byline === 1 ? 'First sketch by Pearl' : byline === 2 ? 'First sketch by Cat' : 'Sketch by two observers',
        270,
        597,
        red,
      );
  }
  font(22, side < 0 ? '1' : '2', 270, 652, umber, 'normal');
  if (finished && !right) {
    ink(c, red, 3.4, [88, 137], [178, 127, 204, 136]);
    font(25, 'Two!', 161, 165, red);
  }
  c.restore();
  stipple(c, w, h, 11733, 1.48, 114);
}
function register(c, w, h) {
  c.fillStyle = gradient(c, 0, 0, w, h, '#ffefc0', '#f3d78b', '#ffecb9');
  c.fillRect(0, 0, w, h);
  c.strokeStyle = '#ac8042';
  c.lineWidth = 2.4;
  c.strokeRect(19, 18, w - 38, h - 37);
  c.fillStyle = fern;
  c.font = 'bold italic 35px Georgia,serif';
  c.textAlign = 'center';
  c.fillText('Summer register', w * 0.5, 65, w - 71);
  c.fillStyle = red;
  c.font = '20px Georgia,serif';
  c.fillText('Name', 95, 104);
  c.fillText('In', 213, 104);
  c.fillText('Out', 344, 104);
  for (const x of [163, 268]) ink(c, '#654426a5', 2, [x, 83], [x, h - 76]);
  const rng = noise(182);
  for (let j = 0; j < 14; j++) {
    const y = 114 + j * 30;
    ink(c, '#986f43', 1.6, [33, y], [w - 33, y]);
    if (j === 13) break;
    const adj = (rng() - 0.5) * 6;
    c.fillStyle = umber;
    c.font = 'italic 20px Georgia,serif';
    if (j === 0) c.fillText('Fennel', 95, y + 24);
    else {
      mark(c, fern, 66 + adj, y + 15, 5, 6, adj);
      if (j === 9) ink(c, '#376457d4', 4, [66 + adj, y + 15], [61, y + 36, 80, y + 32]);
      c.fillText(j.toString(), 98, y + 22);
    }
    ink(c, fern, 2, [197 + adj, y + 14], [209, y + 22], [228 + adj, y + 5]);
    if (j === 0) c.fillText('June', 342, y + 22);
    else
      for (let k = 0; k < 8; k++) {
        const v = y + 4 + rng() * 20;
        ink(c, k % 2 ? '#fff7d48c' : '#bd9c6152', 1.6, [297 + rng() * 21, v], [364 + rng() * 32, v + 2 * rng()]);
      }
  }
  c.font = 'italic 23px Georgia,serif';
  c.fillStyle = red;
  c.fillText('One dot for each arrival', w * 0.5, h - 31);
  stipple(c, w, h, 6031, 1.16, 145);
}
export function notebook(a, g) {
  const leaves = [],
    binding = group(g);
  for (const side of [-1, 1]) {
    const half = group(binding, side * 0.118, 0.015, 0);
    a.mesh(half, new T.BoxGeometry(0.244, 0.018, 0.318), 0x20534c);
    a.mesh(half, new T.BoxGeometry(0.228, 0.015, 0.298), 0xc8a16f, 0, 0.015, 0);
    for (let j = 0; j < 7; j++)
      a.mesh(
        half,
        new T.BoxGeometry(0.229 + 0.0014 * cos(2.35 * j), 0.0018, 0.301 + 0.002 * sin(1.8 * j)),
        [0xf2d69d, 0xb78948, 0xe2bf84, 0xf7dda5][j % 4],
        0,
        0.011 + j * 0.0029,
        0,
      );
    const dye = a.paint('page ' + side, (c, w, h) => page(c, w, h, 0, 0, 0, side), 610, 758, {
      roughness: 0.94,
      emissiveIntensity: 0.23,
    });
    a.mesh(
      half,
      skin(16, 10, (u, v) => {
        const f = side > 0 ? u : 1 - u;
        const curl = 0.024 * powEdge(f) + 0.005 * v * v + 0.003 * sin(v * PI * 2 + side) * f * f;
        return [(u - 0.5) * 0.23, 0.031 + curl, (v - 0.5) * 0.302];
      }),
      dye,
    );
    function powEdge(f) {
      return Math.pow(abs(sin(f * PI)), 0.86) * (0.91 - 0.62 * f);
    }
    leaves.push({ side, map: dye.map });
    for (const s of [-1, 1]) {
      a.mesh(half, new T.BoxGeometry(0.038, 0.022, 0.032), 0xa67736, 0.102 * side, 0, s * 0.144);
      a.ell(half, 0xebc26a, 0.11 * side, 0.011, 0.153 * s, 0.006, 0.002, 0.006, 8);
    }
  }
  a.taper(binding, 0x633018, [0, 0.016, -0.16], [0, 0.016, 0.162], 0.016, 0.016, 10);
  const bookmark = a.mesh(
    binding,
    skin(6, 15, (u, v) => {
      const x = 0.01 * (u - 0.5) * 2;
      return [
        x + 0.015 * sin(3.2 * v),
        0.046 - 0.034 * unitBand(v) + 0.002 * sin(v * 10 + x * 122),
        0.101 + v * 0.166 - abs(x) * v ** 8,
      ];
    }),
    0xb2332c,
  );
  bookmark.rotation.y = 0.06;
  function unitBand(v) {
    return Math.min(1, Math.max(0, (v - 0.29) * 4.6));
  }
  const stub = group(binding, 0.293, 0.012, -0.004);
  stub.rotation.y = -0.24;
  a.taper(stub, 0xe2ac47, [0, 0, -0.086], [0, 0, 0.071], 0.012, 0.012, 6);
  a.taper(stub, 0xf6dbb3, [0, 0, 0.071], [0, 0, 0.092], 0.012, 0.004, 6);
  a.taper(stub, 0x342223, [0, 0, 0.091], [0, 0, 0.098], 0.004, 0.00023);
  a.taper(stub, 0x8d531d, [0, 0, -0.092], [0, 0, -0.072], 0.0129, 0.0129, 9);
  a.taper(stub, 0xb75c59, [0, 0, -0.109], [0, 0, -0.092], 0.0112, 0.0112, 9);
  a.batch(binding);
  a.shadow(g, 0.744, 0.546, 0.77);
  const record = a.mesh(
    g,
    skin(11, 15, (u, v) => {
      const corner = Math.max(0, u - v - 1 + 0.231);
      return [
        (u - 0.5) * 0.187,
        0.0044 * sin(PI * v) + 0.006 * cos(PI * u) + corner * corner * 0.431,
        (v - 0.5) * 0.264,
      ];
    }),
    a.paint('register', register, 426, 583, { emissiveIntensity: 0.178 }),
    0.118,
    0.084,
    0.001,
  );
  record.rotation.y = 0.083;
  record.visible = false;
  let signature = '0/0/0/0/0';
  return (t, { level = 0, byline = 0, site = 0, ledger = false, word = 0, print = 0 } = {}) => {
    record.visible = ledger;
    const token = [level, byline, site, word, print].join('/');
    if (token === signature) return;
    signature = token;
    for (const { side, map } of leaves) {
      const canvas = map.image;
      page(canvas.getContext('2d'), canvas.width, canvas.height, level, byline, site, side, word, print);
      map.needsUpdate = true;
    }
  };
}

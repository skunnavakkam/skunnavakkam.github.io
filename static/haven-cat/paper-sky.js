// A night backdrop assembled in layers like flats on a toy stage.
import { THREE as T, canvasTex } from './engine.js';
import { width, depth, lines, stops, tau } from './paper-plan.js';
import { noise, css, gold, ochre, peach, ink, cream, vermilion, milk } from './paper-cut.js';

const { PI, sin, cos } = Math;
function watercolour(g, w, h) {
  const roll = noise(22199);
  const sky = g.createLinearGradient(0, 0, 0, h);
  for (const [k, colour] of [
    [0, '#091732'],
    [0.215, '#10254b'],
    [0.329, '#193869'],
    [0.406, '#425984'],
    [0.455, '#8d7396'],
    [0.486, '#e19486'],
    [0.513, '#e6ae81'],
    [1, '#3c405f'],
  ])
    sky.addColorStop(k, colour);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1830; i++) {
    const x = roll() * w,
      y = roll() * 0.48 * h;
    g.fillStyle = i % 2 ? '#5cc5fa08' : '#c279db0a';
    g.beginPath();
    g.ellipse(x, y, roll() * 74 + 9, roll() * 4, 0.08, 0, tau);
    g.fill();
  }
  for (let i = 0; i < 1540; i++) {
    const x = roll() * w,
      y = roll() * 0.446 * h,
      r = 0.36 + roll() ** 3 * 0.87;
    g.fillStyle = i % 5 ? '#ffecccaf' : '#fff9e7';
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
    if (i % 31 === 0) {
      g.fillStyle = '#fff4c7a8';
      g.fillRect(x - 0.521, y - 3, 1.043, 6);
      g.fillRect(x - 2.23, y - 0.48, 4.46, 0.96);
    }
  }
  const data = g.getImageData(0, 0, w, h);
  for (let i = 0; i < data.data.length; i += 4) {
    const k = roll() * 8 - 4;
    for (let u = 0; u < 3; u++) data.data[i + u] += k;
  }
  g.putImageData(data, 0, 0);
}
function moonDisc(g, w, h) {
  const r = noise(55307);
  g.translate(w / 2, h / 2);
  g.scale(w / 2, h / 2);
  const glow = g.createRadialGradient(0, 0, 0.25, 0, 0, 1);
  for (const [k, c] of [
    [0, '#ffebcbb8'],
    [0.16, '#ffd68a53'],
    [0.44, '#ffd69e25'],
    [0.91, '#ffd8a703'],
    [1, '#ffd79e00'],
  ])
    glow.addColorStop(k, c);
  g.fillStyle = glow;
  g.fillRect(-1, -1, 2, 2);
  g.fillStyle = '#ffcf7b';
  g.beginPath();
  g.arc(0, 0.009, 0.264, 0, tau);
  g.fill();
  g.fillStyle = '#fff4c2';
  g.beginPath();
  g.arc(0, 0, 0.264, 0, tau);
  g.fill();
  g.save();
  g.clip();
  for (let i = 0; i < 51; i++) {
    g.fillStyle = '#e6913c0d';
    g.beginPath();
    g.arc(r() * 0.53 - 0.265, r() * 0.53 - 0.265, r() ** 2 * 0.081, 0, tau);
    g.fill();
  }
  for (let i = 0; i < 723; i++) {
    g.fillStyle = i % 3 ? '#fffde64d' : '#c86e3625';
    g.fillRect(r() * 0.53 - 0.265, r() * 0.53 - 0.265, 0.002, 0.004);
  }
  g.restore();
  g.lineWidth = 0.0026;
  g.strokeStyle = '#ffebada7';
  for (const over of [0.29, 0.306]) {
    g.beginPath();
    g.arc(0, 0, over, 0, tau);
    g.stroke();
  }
}
function hillstrip(b, roll, r, low, high, colours, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n;
    const extra = sin(a) > -0.44 ? Math.max(0.032, 0.475 + sin(a)) : 0.031;
    const s = r + roll() * 2;
    pts.push([s * sin(a), low + (roll() * 0.74 + 0.35) * extra * high, s * cos(a)]);
  }
  for (let i = 0; i < n; i++) {
    const p = pts[i],
      q = pts[(i + 1) % n],
      x = [p[0], -6, p[2]],
      y = [q[0], -6, q[2]];
    b.face([x, p, q, y], colours[i % colours.length], 'horizon');
    b.face(
      [p, [0.945 * p[0], -0.41, 0.945 * p[2]], [q[0], q[1] * 0.37, q[2]]],
      colours[(i + 2) % colours.length],
      'horizon',
    );
  }
}
function cityLights(b, roll) {
  const dark = [0x273452, 0x23304a, 0x28344f, 0x2f3855, 0x393e59],
    light = [0xf0b363, 0xe38356, 0xffdeb0];
  for (let edge = 0; edge < 4; edge++) {
    const strip = b.turn(0, 0, 0, (edge * PI) / 2);
    const bay = edge === 1;
    let x = -38;
    while (x < 38) {
      const w = 0.78 + roll() * 2.5,
        h = (1.2 + roll() * 4.53) * (bay ? 2.12 : 1),
        z = -(bay ? 47 : 30) - roll() * 5;
      const colour = dark[Math.floor(roll() * dark.length)];
      strip.front(x + w / 2, h / 2 - 0.04, z, w + 0.13, h + 0.11, colour, 'horizon');
      if (roll() > 0.26) strip.front(x + w * 0.58, h + 0.23, z, w * 0.525, 0.461, colour, 'horizon');
      if (roll() > 0.822) strip.front(x + w * 0.495, h + 0.75, z, 0.071, 1.78, colour, 'horizon');
      for (let j = 0.38; j < h - 0.281; j += 0.71) {
        for (let k = 0.17; k < w - 0.17; k += 0.53) {
          if (roll() < 0.57) continue;
          strip.front(x + k, j, z + 0.064, 0.183, 0.223, light[Math.floor(roll() * light.length)], 'horizon');
        }
      }
      x += w;
    }
  }
}
function bridge(b) {
  const g = b.turn(-32.43, 0, 3, PI / 2);
  const paint = 0xa7473c,
    lip = 0xf29666;
  g.front(0, 2.4, 0, 52, 0.301, paint, 'horizon');
  g.front(0, 2.278, 0.029, 52, 0.048, lip, 'horizon');
  for (const side of [-1, 1]) {
    const n = g.turn(side * 10.68);
    for (const x of [-0.552, 0.552]) {
      n.front(x, 5.39, 0, 0.34, 10.78, paint, 'horizon');
      n.front(x - 0.13, 5.37, 0.045, 0.064, 10.66, lip, 'horizon');
      n.front(x, 10.77, 0.05, 0.21, 0.14, 0xff9b6f, 'horizon');
    }
    for (let i = 1; i < 7; i++) n.front(0, 1.512 * i, 0, 1.044, 0.283, paint, 'horizon');
  }
  const wire = (u, h, v, k, th = 0.07) => {
    g.face(
      [
        [u, h, 0.061],
        [v, k, 0.061],
        [v, k + th, 0.061],
        [u, h + th, 0.061],
      ],
      paint,
      'horizon',
    );
  };
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const c = (t) => 3.45 + 6.98 * t * t;
      wire(dir * i * 0.534, c(i / 20), dir * (i + 1) * 0.534, c((i + 1) / 20), 0.087);
      g.front(dir * i * 0.534, (c(i / 20) + 2.4) / 2, 0.069, 0.034, c(i / 20) - 2.4, paint, 'horizon');
      wire(dir * (10.68 + i * 0.665), c(1 - i / 20), dir * (10.68 + (i + 1) * 0.665), c(1 - (i + 1) / 20), 0.087);
    }
  }
  for (let x = -21; x <= 21; x++) g.front(x, 2.622, 0.105, 0.149, 0.124, 0xffde85, 'horizon');
}
function flats(a) {
  const roll = noise(66701),
    b = a.cut();
  const sky = new T.Mesh(
    new T.SphereGeometry(78, 44, 36),
    new T.MeshBasicMaterial({
      map: canvasTex(2048, 1024, watercolour),
      side: T.BackSide,
      fog: false,
      toneMapped: false,
    }),
  );
  sky.position.y = -2;
  sky.renderOrder = 92;
  a.group.add(sky);
  const moon = new T.Mesh(
    new T.PlaneGeometry(34, 34),
    new T.MeshBasicMaterial({
      map: canvasTex(768, 768, moonDisc),
      transparent: true,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    }),
  );
  moon.position.set(-2.4, 14.4, -45.5);
  moon.renderOrder = -10;
  a.group.add(moon);
  hillstrip(b, roll, 58, 1.45, 10, [0x575376, 0x5e5479, 0x6a5878, 0x6e5c7d], 46);
  hillstrip(b, roll, 47, 1.03, 9.64, [0x393f64, 0x43436b, 0x484970, 0x4b4c70], 61);
  hillstrip(b, roll, 39, 0.26, 7.32, [0x30395b, 0x2d3759, 0x29365a], 63);
  cityLights(b, roll);
  bridge(b);
  b.top(-37, -0.076, 0, 24, 71, 0x225178, 'horizon');
  for (let i = 0; i < 500; i++) {
    const x = -27 - roll() * 15,
      z = roll() * 58 - 29;
    b.top(
      x,
      -0.046,
      z,
      0.035 + roll() * 0.26,
      0.09 + roll() * 1.84,
      [0x58a6ba, 0x437f9e, 0xe6ac70, 0x31648e][i % 4],
      'horizon',
    );
  }
  // Accordion-fold clouds and a half-dozen hanging stars on cotton.
  for (let i = 0; i < 11; i++) {
    const m = b.turn(0, 0, 0, (i * tau) / 11),
      h = 4.01 + roll() * 8.05,
      z = -38 + roll() * 3.76;
    const x = roll() * 5 - 2.5;
    m.front(x, h, z, 6 + roll() * 7, 0.281, 0xc6868e, 'horizon');
    m.front(x + 2, h - 0.46, z, 4 + roll() * 3, 0.133, 0xd8958d, 'horizon');
    for (let k = 0; k < 6; k++) {
      const u = x + (k - 3) * 1.35,
        r = roll() + 0.5;
      const yy = h + 0.01;
      for (let j = 0; j < 5; j++) {
        const pt = (n) => [u + 1.42 * r * cos((n * PI) / 5), yy + r * sin((n * PI) / 5), z - 0.04];
        m.face([[u, yy, z - 0.04], pt(j), pt(j + 1)], k % 3 ? 0xbb829a : 0xb77b8d, 'horizon');
      }
    }
  }
  b.bake(a.group, 'The banks of the paper bay', false);
}
// The board has ruler marks, little ink flecks and printed pavements.
// Rail heads and sleepers sit above the print and catch the moon.
function streets(g, w, h) {
  const r = noise(38701);
  g.scale(w / width, h / depth);
  g.translate(width / 2, depth / 2);
  g.fillStyle = '#68796d';
  g.fillRect(-27, -26, 54, 52);
  for (let i = 0; i < 1850; i++) {
    g.fillStyle = i % 2 ? '#d1b8750a' : '#27312e10';
    g.fillRect(-27 + 54 * r(), -26 + 52 * r(), 1 + 4 * r(), 0.12 + r() * 0.6);
  }
  for (const [x, z, u, v, col] of [
    [-23.4, -18.4, 39.5, 38.7, 0x8d7a67],
    [-16.9, -12, 21.4, 23.6, 0xb58a65],
    [2.11, -21.4, 24.71, 27.8, 0x688764],
    [-26.98, -25.98, 3.34, 52, 0x2c728e],
    [-2.05, -9.52, 14.89, 14.44, 0x568273],
    [-23.52, -25.92, 21.42, 6.64, 0x60806a],
    [16.04, -3.02, 10.96, 21.7, 0x79916e],
    [-23.49, 8.1, 15.19, 17.9, 0x647a78],
  ]) {
    g.fillStyle = css(col);
    g.fillRect(x, z, u, v);
  }
  for (const [x, z, u, v] of [
    [-1.2, 6.6, 13.21, 8.42],
    [-16.6, -3.4, 10.74, 5.87],
    [-4.6, 17, 8.6, 9],
    [-19.01, 7.9, 12.1, 9.73],
    [16, 8, 7.91, 9.59],
  ]) {
    g.fillStyle = '#b67a61';
    g.fillRect(x, z, u, v);
    for (let j = 0.03; j < v - 0.08; j += 0.323) {
      g.fillStyle = '#825e50';
      g.fillRect(x, z + j, u, 0.027);
      for (let k = (Math.floor(j / 0.323) % 2) * 0.31; k < u; k += 0.656) g.fillRect(x + k, z + j, 0.026, 0.324);
    }
  }
  const ways = [
    ...Object.values(lines).map((l) => l.samples.map((q) => [q.x, q.z])),
    [
      [6.1, -4],
      [6.1, 24],
    ],
    [
      [-23, -0.4],
      [24, -0.4],
    ],
    [
      [-3, 13],
      [-3, 26],
    ],
    [
      [-24, 12.72],
      [16, 12.72],
    ],
    [
      [-12, -21],
      [-12, 14],
    ],
    [
      [-24, -11.7],
      [23, -11.7],
    ],
  ];
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const draw = (routes, colour, size, dash = []) => {
    g.strokeStyle = colour;
    g.lineWidth = size;
    g.setLineDash(dash);
    for (const line of routes) {
      g.beginPath();
      g.moveTo(...line[0]);
      for (let i = 1; i < line.length; i++) g.lineTo(...line[i]);
      g.stroke();
    }
  };
  draw(ways, '#895e4f', 3.65);
  draw(ways, '#dbc49c', 3.55);
  draw(ways, '#bea084', 3.41);
  draw(ways, '#846c60', 3.38, [0.024, 0.627]);
  draw(ways, '#ead399', 2.73);
  draw(ways, '#5a5060', 2.62);
  draw(ways, '#6b6c7b', 2.41);
  draw(ways, '#a79579', 0.058, [0.533, 0.451]);
  const rail = ways.slice(0, Object.keys(lines).length);
  draw(rail, '#494355', 0.984);
  draw(rail, '#3b3641', 0.83, [0.112, 0.181]);
  draw(rail, '#735043', 0.829, [0.079, 0.214]);
  for (const {
    at: [x, z, , a],
    side,
  } of Object.values(stops)) {
    g.save();
    g.translate(x, z);
    g.rotate(-a);
    g.scale(side, 1);
    g.setLineDash([]);
    g.fillStyle = '#f7c969';
    g.fillRect(0.639, -1.424, 0.092, 2.848);
    g.fillRect(-0.731, -1.424, 0.092, 2.848);
    for (let j = -1; j < 1.08; j += 0.137) g.fillRect(0.782, j, 0.213, 0.069);
    g.restore();
  }
  // Tiny crosswalk teeth, Registration crosses and pencil guidelines.
  for (const [x, z, ang] of [
    [-3, 10, 0],
    [-3, -2, 0],
    [-9, -0.4, PI / 2],
    [6.1, 11.1, 0],
    [14, -2, 0],
    [-12, -12.4, 0],
    [-6.6, 12.72, PI / 2],
    [18, -0.4, PI / 2],
  ]) {
    g.save();
    g.translate(x, z);
    g.rotate(ang);
    for (let i = -4; i <= 4; i++) {
      g.fillStyle = '#efdfbeaf';
      g.fillRect(-0.075 + i * 0.29, -0.317, 0.132, 0.634);
    }
    g.restore();
  }
  for (let i = 0; i < 2100; i++) {
    const x = r() * 53.5 - 26.76,
      z = r() * 51.8 - 25.9;
    g.fillStyle = i % 3 ? '#6251353f' : '#fff6c147';
    g.fillRect(x, z, 0.013 + r() * 0.128, 0.021 + r() * 0.057);
    if (i % 18 === 0) {
      g.fillStyle = '#f1ae5bd4';
      g.fillRect(x + 0.127, z, 0.099, 0.034);
    }
  }
  const data = g.getImageData(0, 0, w, h);
  for (let i = 0; i < data.data.length; i += 4) {
    const dye = r() * 21 - 10;
    for (let k = 0; k < 3; k++) data.data[i + k] += dye;
  }
  g.putImageData(data, 0, 0);
}
function edge(a, b) {
  // Bound the actual stage, including an airborne animal. The scenery
  // outside is deliberately unreachable, like the flats behind a theatre.
  for (const k of [-1, 1]) {
    a.block(k * 26.906, 0, 0.254, 52, 24, 0, { skip: true });
    a.block(0, k * 25.905, 54, 0.254, 24, 0, { skip: true });
  }
  for (let side = 0; side < 4; side++) {
    const north = side % 2 === 0;
    const n = north ? 54 : 52;
    const wall = b.turn(0, 0, 0, (side * PI) / 2).turn(0, 0, north ? -25.943 : -26.943);
    const colour = side === 1 ? 0x484e5b : 0x283d55;
    wall.card(0, 0, 0, n, 0.19, 0.353, colour);
    wall.block(0, 0.19, 0, n, 0.116, 0.218, ochre);
    for (let i = -n / 2 + 0.19; i < n / 2; i += 1.726) {
      wall.block(i, 0.21, 0, 0.156, 0.737, 0.156, colour);
      wall.tube(i, 0.947, 0, 0.107, 0.041, 0.083, ochre, 6);
      for (let k = 0; k < 2; k++) wall.block(i + 0.837, 0.536 + 0.292 * k, 0, 1.745, 0.056, 0.079, cream);
    }
  }
  for (let j = 0; j < 34; j++) {
    const x = -25.4 + j * 1.54;
    b.top(x, 0.004, -25.497, 1.55, 0.55, ink);
    for (let i = 0; i < 10; i++) {
      const d = i % 5 ? 0.12 : 0.286;
      b.top(x - 0.77 + i * 0.154, 0.009, -25.78 + d * 0.5, 0.022, d, cream);
    }
  }
}
// The pennants are triangles folded over thread, with a shadowed underside.
export function garland(b, from, to, sag = 0.44, flags = true) {
  const n = Math.max(4, Math.ceil(Math.hypot(from[0] - to[0], from[2] - to[2]) / 0.58));
  const point = (i) => {
    const t = i / n;
    return from.map((x, j) => x + (to[j] - x) * t - (j === 1 ? 4 * t * (1 - t) * sag : 0));
  };
  const colours = [vermilion, 0x27b6aa, peach, gold, 0xff8093];
  for (let j = 0; j < n; j++) {
    const p = point(j),
      q = point(j + 1),
      m = point(j + 0.5);
    b.strut(p, q, 0.012, ink, 3);
    if (!flags || j % 2 === 0) {
      b.strut(m, [m[0], m[1] - 0.069, m[2]], 0.022, ink, 3);
      b.ball(m[0], m[1] - 0.104, m[2], 0.06, milk, 6, 'lit', 0.076);
    } else {
      const c = colours[j % colours.length];
      b.face([point(j + 0.146), point(j + 0.854), [m[0] + 0.046, m[1] - 0.389, m[2] + 0.032]], c);
      b.face([point(j + 0.146), point(j + 0.854), m], cream);
    }
  }
}
export function night(a) {
  flats(a);
  const floor = new T.Mesh(
    new T.PlaneGeometry(width, depth),
    new T.MeshLambertMaterial({ map: canvasTex(2048, 2048, streets) }),
  );
  floor.rotation.x = -PI / 2;
  floor.receiveShadow = true;
  a.group.add(floor);
  const border = a.cut();
  edge(a, border);
  border.bake(a.group, 'Ruler and mounting board', false);
}

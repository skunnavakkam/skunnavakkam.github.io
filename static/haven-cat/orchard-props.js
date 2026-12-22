// The small things on the hill. The shape and position of each moving part
// are taken from the same state the player encounters with their paws.
import {
  T,
  V,
  group,
  mesh,
  join,
  live,
  oval,
  face,
  box,
  link,
  arc,
  pot,
  spindle,
  bend,
  turned,
  flat,
  mat,
  grain,
  board,
  trim,
  bronze,
  metal,
  button,
  glow,
  shade,
  wheel,
  postSign,
  crate,
  fruit,
  paint,
  stone,
  lantern,
} from './orchard-craft.js';
import { roll, clamp } from './orchard-land.js';
import { colours } from './orchard-year.js';
import { newRoad } from './orchard-weather.js';
import { neighbour } from './orchard-neighbours.js';
import { covers } from './shapes.js';
const { PI, sin, cos, hypot, atan2, max, abs } = Math;
const linen = (colour = 0xddd2ac) => mat('linen', colour);
const red = () => flat(0xb94427);
const pine = () => flat(0x196550);
const china = () => flat(0xf1ead3, { roughness: 0.417 });
const amber = () => flat(0xd79436, { roughness: 0.45 });
const straw = () => grain(0xffdb7b);
const leather = () => board(0xb35b38);
const twine = () => flat(0xffd68b);

function buckle(g, x, y, z, r = 0.045) {
  const h = group(g, x, y, z);
  for (const s of [-1, 1]) {
    box(h, r * 2, 0.008, 0.008, bronze(), 0, s * r * 0.692, 0);
    box(h, 0.008, r * 1.548, 0.008, bronze(), s * r, 0, 0);
  }
  box(h, 0.007, 0.004, r * 1.3, bronze(), 0, 0, 0.004).rotation.x = 1.18;
  return h;
}
function strap(g, x, y, z, angle = 0, r = 0.118) {
  const b = group(g, x, y, z, angle);
  arc(b, 0, 0, 0, r, 0.014, leather());
  arc(b, 0, 0, 0.007, r, 0.006, twine());
  buckle(b, 0, r, 0.017);
  return b;
}
function feather(g, x, y, z, r = 0.18, yaw = 0) {
  const f = group(g, x, y, z, yaw);
  f.rotation.z = -0.13;
  f.scale.setScalar(r);
  const m = paint(
    256,
    128,
    (p) => {
      for (let i = 0; i < 98; i++) {
        const t = i / 99,
          xx = 29 + 213 * t;
        const h = 42 * Math.pow(sin(t * PI), 0.47);
        p.strokeStyle =
          t > 0.93 ? '#fdf1d3' : t > 0.84 ? '#172840' : i % 12 < 4 ? '#173859' : i % 7 ? '#2482c0' : '#a0ccd7';
        p.lineWidth = 3.32;
        p.beginPath();
        p.moveTo(xx, 66);
        p.lineTo(xx + h * 0.34, 65 + h);
        p.stroke();
        p.strokeStyle = t > 0.93 ? '#efe1b4' : t > 0.71 ? '#345d8d' : '#87cae8';
        p.beginPath();
        p.moveTo(xx, 66);
        p.lineTo(xx + h * 0.74, 66 - h * 0.761);
        p.stroke();
      }
      p.strokeStyle = '#ead69f';
      p.lineWidth = 3;
      p.beginPath();
      p.moveTo(0, 68);
      p.lineTo(217, 64);
      p.stroke();
    },
    { side: T.DoubleSide, alphaTest: 0.39 },
  );
  face(f, 0, 0, 0, 1, 0.5, m).rotation.x = -1.162;
  return f;
}
function flower(g, x, y, z, shade = 0xf6ddc2, r = 0.032) {
  const h = group(g, x, y, z);
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 0.4;
    const o = oval(h, sin(a) * r * 0.55, 0.002, cos(a) * r * 0.55, r * 0.348, r * 0.19, r * 0.57, flat(shade), 7);
    o.rotation.y = a;
  }
  oval(h, 0, 0.007, 0, r * 0.289, r * 0.24, r * 0.289, amber(), 7);
  return h;
}
function sprig(g, x, y, z, n, bloom = false, scale = 1) {
  const h = group(g, x, y, z);
  h.scale.setScalar(scale);
  const tint = flat(colours[n] ?? 0x769243);
  link(h, [-0.106, 0, 0], [0.159, 0.064, 0.009], 0.014, trim(), 0.006, 7);
  for (let i = 0; i < 3; i++) {
    const v = i * 0.068 - 0.039,
      u = 0.022 + 0.017 * i,
      w = (-1) ** i;
    link(h, [v, u, 0.002], [v + 0.021, u + 0.03, 0.048 * w], 0.007, board(), 0.003, 5);
    const yy = u + 0.051,
      zz = 0.074 * w;
    oval(h, v + 0.029, yy, zz, 0.022, 0.007, 0.044, flat(0x71983b), 7).rotation.set(-0.53 * w, w * 0.38, 0.02);
    if (bloom) flower(h, v + 0.017, yy + 0.007, zz * 0.628, 0xfad1c2).rotation.x = 0.416;
    else oval(h, v + 0.017, yy + 0.001, zz * 0.57, 0.015, 0.025, 0.015, tint, 7);
  }
  return h;
}
function bundle(g, x, y, z, r = 0.069) {
  const h = group(g, x, y, z);
  for (let i = 0; i < 7; i++) {
    const a = (i * PI) / 3;
    const u = i === 6 ? 0 : r * 0.62 * sin(a),
      v = i === 6 ? 0 : r * 0.62 * cos(a);
    spindle(h, u, v, 0, r * 0.314, r * 3.5, straw(), 7);
    spindle(h, u, v, r * 1.774, r * 0.24, r * 0.041, button(), 7);
  }
  for (const k of [-1, 1]) arc(h, 0, 0, k * r * 0.863, r * 0.937, 0.007, leather(), false, 14);
  return h;
}
function strawBed(g, r, d = r, seed = 22) {
  const random = roll(seed);
  for (let i = 0; i < 62; i++) {
    const a = random() * PI * 2,
      b = 0.47 + 0.53 * random();
    const x = sin(a) * b * r,
      z = cos(a) * b * d;
    link(
      g,
      [x, 0.011, z],
      [x + cos(a) * 0.091, 0.053 * random(), z - sin(a) * 0.091],
      0.008,
      i % 3 ? grain(0xffdf8c) : grain(0xd29c44),
      0.003,
      5,
    );
  }
}
function crock(g, x, y, z, scale = 1) {
  const h = group(g, x, y, z);
  h.scale.setScalar(scale);
  const m = flat(0x418084, { roughness: 0.447 });
  turned(
    h,
    0,
    0,
    0,
    [
      [0, 0],
      [0.098, 0],
      [0.136, 0.119],
      [0.124, 0.191],
      [0.067, 0.268],
      [0.056, 0.339],
      [0.069, 0.349],
      [0.069, 0.362],
      [0.048, 0.362],
      [0.047, 0.321],
      [0, 0.317],
    ],
    m,
    18,
  );
  for (const y of [0.103, 0.117, 0.22]) arc(h, 0, y, 0, y > 0.13 ? 0.103 : 0.135, 0.009, china(), true);
  bend(
    h,
    [
      [0.106, 0.139, 0],
      [0.188, 0.207, 0],
      [0.172, 0.291, 0],
      [0.057, 0.303, 0],
    ],
    0.017,
    m,
  );
  pot(h, 0, 0.324, 0, 0.047, 0.009, button());
  return h;
}
function sack(g, x = 0, y = 0, z = 0, w = 1) {
  const h = group(g, x, y, z);
  h.scale.setScalar(w);
  turned(
    h,
    0,
    0,
    0,
    [
      [0, -0.119],
      [0.151, -0.119],
      [0.198, -0.068],
      [0.163, 0.047],
      [0.079, 0.139],
      [0.031, 0.175],
      [0.126, 0.239],
      [0, 0.196],
    ],
    linen(0xf5d8a1),
    12,
  );
  arc(h, 0, 0.168, 0, 0.041, 0.012, flat(0x3e7063), true);
  for (const d of [-1, 1])
    bend(
      h,
      [
        [0, 0.167, 0.031],
        [d * 0.068, 0.204, 0.078],
        [d * 0.071, 0.17, 0.083],
        [0, 0.171, 0.041],
        [d * 0.083, 0.079, 0.113],
      ],
      0.009,
      pine(),
    );
  return h;
}
function slate(g, x, y, z, scale = 1) {
  const h = group(g, x, y, z);
  h.scale.setScalar(scale);
  box(h, 0.289, 0.028, 0.212, trim(), 0, 0, 0, 0.39);
  box(h, 0.249, 0.013, 0.176, flat(0x394740), 0, 0.015, 0);
  return h;
}
function fruitCrate(g) {
  crate(g, 0, 0, 0, 0, 0.635, 0.482, 0.269, grain(0xb77b45));
  shade(g, 0, 0.002, 0, 0.526, 0.361);
  const boxLid = group(g, 0.142, 0.284, -0.056, -0.091);
  boxLid.rotation.z = -0.144;
  for (let i = 0; i < 2; i++) box(boxLid, 0.112, 0.029, 0.481, grain(0xe1b471), i * 0.119, 0.007, 0, 0.58);
  for (const i of [-1, 1]) box(boxLid, 0.261, 0.015, 0.04, board(), 0.053, 0.023, i * 0.17, 0.54);
  pot(g, -0.088, 0.057, 0.006, 0.202, 0.03, linen(0xffdc91), 0.188);
  const a = fruit(g, -0.07, 0.137, 0.014, 0.091);
  a.rotation.set(0.24, 0.34, 0.297);
  oval(a, 0.524, 0.433, 0.579, 0.563, 0.485, 0.151, flat(0xf2db9c), 9).rotation.y = 0.738;
  feather(g, -0.032, 0.248, 0.13, 0.247, 0.214);
  const m = paint(256, 94, (p, w, h) => {
    p.fillStyle = '#ecdaaa';
    p.fillRect(0, 0, w, h);
    p.strokeStyle = '#a14428';
    p.lineWidth = 5;
    p.strokeRect(4, 4, w - 8, h - 8);
    p.font = 'bold 46px Georgia,serif';
    p.fillStyle = '#63221d';
    p.textAlign = 'center';
    p.fillText('Windfall', 128, 61, 218);
  });
  face(g, -0.042, 0.14, 0.245, 0.26, 0.117, m).rotation.z = -0.038;
}
function miniCart(g, opts) {
  const wheels = [];
  for (const sign of [-1, 1]) {
    const w = wheel(g, 0.379 * sign, 0.223, 0, 0.194, 8);
    w.rotation.y = sign * PI * 0.5;
    join(w);
    live(w);
    wheels.push(w);
    link(g, [0.31 * sign, 0.233, -0.251], [0.18 * sign, 0.184, 0.846], 0.027, trim(), 0.022);
    link(g, [0.205 * sign, 0.184, 0.677], [0.18 * sign, 0.184, 0.864], 0.028, leather());
    box(g, 0.037, 0.163, 0.647, pine(), 0.308 * sign, 0.404, 0);
    box(g, 0.052, 0.026, 0.661, trim(), 0.308 * sign, 0.472, 0);
    for (const i of [-1, 1]) box(g, 0.055, 0.241, 0.052, bronze(), sign * 0.31, 0.376, 0.317 * i);
  }
  link(g, [-0.426, 0.222, 0], [0.426, 0.222, 0], 0.034, metal());
  for (let i = -2; i <= 2; i++)
    box(g, 0.633, 0.06, 0.131, grain(i % 2 ? 0xcda973 : 0xdeb083), 0, 0.288, i * 0.136, 0.44);
  for (let i = 0; i < 3; i++) box(g, 0.579, 0.076, 0.044, board(), 0, 0.378 + i * 0.088, -0.329);
  box(g, 0.584, 0.037, 0.057, bronze(), 0, 0.604, -0.333);
  arc(g, 0, 0.211, 0.798, 0.151, 0.016, leather(), true, 19);
  buckle(g, 0, 0.196, 0.947, 0.037);
  shade(g, 0, 0.007, 0, 0.595, 0.642);
  const load = opts.load ?? 0;
  if (load === 1) sack(g, 0, 0.453, -0.035 + ((opts.seat ?? 1) - 1) * 0.113, 1.22);
  if (Number.isFinite(opts.tilt)) g.rotation.x = clamp(opts.tilt * 0.069, -0.233, 0.14);
  if (load === 2) {
    crate(g, 0, 0.319, -0.031, 0, 0.522, 0.436, 0.226);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) fruit(g, 0.147 * i, 0.517, j * 0.115 - 0.042, 0.081, (i * j + 2) % 3);
  }
  if (load === 3) {
    const rider = neighbour(g, 'Hob');
    rider.home.scale.setScalar(0.801);
    rider.home.position.set(0, 0.322, 0.008);
  }
  if (load === 4) box(g, 0.519, 0.061, 0.485, linen(0xb44a32), 0, 0.372, -0.047);
  return wheels;
}
function cartMovement(g, a, ctx, wheels) {
  const { ground } = a.land;
  const { P } = ctx;
  let ready = false,
    angle = 0;
  return (dt) => {
    const { x, y, z } = P.pos,
      ux = x - a.left,
      vz = z - a.top;
    const old = g.position;
    const dx = ux - old.x,
      dz = vz - old.z;
    const gap = hypot(dx, dz);
    const turn = atan2(dx, dz);
    if (!ready || gap > 2.74) {
      angle = P.yaw;
      ready = true;
    } else if (gap > 0.191) {
      angle += atan2(sin(turn - angle), cos(turn - angle)) * (1 - Math.exp(-dt * 13));
    }
    const r = P.form === 'cat' ? 1.026 : 0.913;
    const X = ux - sin(angle) * r,
      Z = vz - cos(angle) * r;
    let Y = ground(X, Z);
    for (const wall of a.solids)
      if (wall.deck && wall.top > Y && wall.top <= y + 0.254 && covers(wall, X + a.left, Z + a.top)) Y = wall.top;
    const distance = hypot(old.x - X, old.z - Z);
    for (const w of wheels) w.rotation.z -= distance / 0.197;
    old.set(X, Y + 0.006, Z);
    g.rotation.set(clamp(atan2(Y - y, r), -0.319, 0.353), angle, 0, 'YXZ');
  };
}

export function makeThing(parent, node, ctx, a) {
  const [x, z, offset = 0, yaw = 0] = node.at;
  const y = (a?.land.ground(x, z) ?? 0) + offset;
  const p = node.paint;
  const person = p.speaker ? neighbour(parent, node.kind) : null;
  const g = person?.home ?? group(parent);
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  let step = null,
    light = null;
  if (person) return { g, person };
  const kind = node.kind;
  switch (kind) {
    case 'crate':
      fruitCrate(g);
      break;
    case 'plate': {
      const plate = group(g);
      plate.rotation.x = p.down ? 0 : -0.113;
      box(plate, 0.739, 0.061, 0.584, grain(), 0, 0.024, 0, 0.651);
      for (const i of [-1, 1]) {
        box(plate, 0.044, 0.014, 0.59, metal(), i * 0.297, 0.057, 0);
        for (const j of [-1, 1]) pot(plate, i * 0.297, 0.069, j * 0.222, 0.016, 0.013, bronze());
      }
      box(plate, 0.452, 0.014, 0.268, metal(0x356057), 0, 0.064, 0);
      for (let j = -1; j <= 1; j++) box(plate, 0.354, 0.014, 0.021, bronze(), 0, 0.077, j * 0.079);
      link(g, [-0.281, 0.022, -0.291], [0.889, p.down ? 0.255 : 0.088, -0.531], 0.039, metal());
      break;
    }
    case 'harness': {
      const bunny = neighbour(g, 'Plover');
      live(bunny.home);
      bunny.home.position.set(-0.221, -0.067, -0.396);
      bunny.home.rotation.y = 0.263;
      step = (dt, t) => bunny.animate(dt, t, 0, 0.779, false);
      const h = group(g, 0.022, p.down ? 0.094 : 0.029, 0, -0.318);
      const w = wheel(h, 0, 0.053, -0.081, 0.164, 7);
      w.rotation.y = -0.572;
      strap(h, 0, 0.021, 0.139, 0, 0.115).rotation.x = p.down ? -0.89 : -1.411;
      box(h, 0.198, 0.032, 0.055, amber(), -0.074, 0.109, -0.039);
      break;
    }
    case 'flagon':
      crock(g, 0, 0, 0, 1.07);
      shade(g, 0, 0.006, 0, 0.203);
      break;
    case 'cord':
      bend(
        g,
        [
          [0.062, 0.685, -0.271],
          [0.087, 0.419, -0.036],
          [-0.015, 0.218, 0.051],
          [0, 0, 0],
        ],
        0.012,
        twine(),
        14,
      );
      arc(g, 0, 0.014, 0, 0.048, 0.011, red(), false, 17);
      break;
    case 'press':
      pot(g, 0, 0.014, 0.058, 0.106, 0.024, bronze());
      link(g, [-0.096, 0.029, 0.058], [0.093, 0.029, 0.058], 0.013, leather());
      break;
    case 'tray':
      box(g, 0.491, 0.044, 0.264, board(), 0, 0.022, 0);
      for (const i of [-1, 1]) {
        box(g, 0.491, 0.07, 0.026, trim(), 0, 0.047, 0.129 * i);
        box(g, 0.031, 0.07, 0.231, trim(), i * 0.231, 0.047, 0);
      }
      oval(g, 0, 0.044, 0, 0.142, 0.012, 0.097, amber());
      break;
    case 'loop': {
      const b = strap(g, 0, 0, 0, 0, 0.137);
      b.rotation.x = p.set ? -1.442 : p.held ? -0.591 : -0.03;
      b.position.y = p.set ? -0.106 : 0;
      if (!p.set) link(g, [0, 0.111, 0], [p.reverse ? 0.075 : -0.075, 0.12, -0.433], 0.012, twine());
      break;
    }
    case 'sack':
      sack(g);
      break;
    case 'cart': {
      const wheels = miniCart(g, p);
      if (p.follow) step = cartMovement(g, a, ctx, wheels);
      break;
    }
    case 'chalk': {
      const h = slate(g, 0, -0.054, 0);
      h.rotation.x = 0.381;
      for (let i = -1; i <= 1; i++) {
        box(h, 0.021, 0.008, 0.108, p.seen ? china() : flat(0x787d68), 0.052 * i, 0.021, 0).rotation.y = -0.308;
      }
      link(g, [0.157, -0.091, -0.041], [0.189, -0.093, 0.057], 0.021, china());
      break;
    }
    case 'collar': {
      arc(g, 0, 0.097, -0.298, 0.196, 0.028, red(), true, 17);
      spindle(g, 0, 0.029, -0.036, 0.074, 0.027, bronze());
      const h = group(g, 0, 0.033, -0.014);
      if (p.stamp === 1) {
        for (const i of [-1, 1])
          oval(h, i * 0.013, 0.008, 0, 0.024, 0.033, 0.011, button()).rotation.z = -i * 0.44;
      } else if (p.stamp === 2) {
        for (const i of [-1, 1])
          box(h, 0.014, 0.061, 0.012, button(), i * 0.022, 0.003, 0).rotation.z = -i * 0.214;
      } else arc(h, 0, 0, 0, 0.032, 0.008, button());
      if (p.seen) link(g, [0, 0.063, -0.04], [0.041, 0.118, -0.094], 0.008, twine());
      break;
    }
    case 'gift': {
      strawBed(g, 0.156, 0.114);
      if (!p.empty) {
        if (p.kind === 1) oval(g, 0, 0.027, 0, 0.034, 0.026, 0.059, flat(0x581f12, { roughness: 0.178 }));
        else sprig(g, 0, 0.031, 0, 1);
      } else feather(g, 0, 0.063, 0, 0.211);
      break;
    }
    case 'bed': {
      const h = group(g, 0, -0.029, -0.237);
      oval(h, 0, 0.004, 0, 0.414, 0.051, 0.331, mat('bark', 0x9f7043));
      if (!p.planted) {
        oval(h, 0, 0.051, 0, 0.181, 0.021, 0.142, flat(0x4a2c19));
        link(h, [0.234, 0.02, -0.034], [0.342, 0.381, -0.061], 0.024, trim());
        link(h, [0.179, 0.343, -0.061], [0.357, 0.304, -0.061], 0.018, grain());
      }
      for (let j = 0; j < (p.marker ? 10 : 4); j++) {
        const v = j * (p.marker ? 0.628 : 1.571);
        stone(h, 0.376 * sin(v), 0.039, 0.316 * cos(v), 0.105, 0.071, 0.093, p.marker ? 0xffe5b3 : 0xbaa67d, j);
      }
      if (p.marker) feather(h, 0.041, 0.094, 0.304, 0.272);
      break;
    }
    case 'twig': {
      link(g, [0, -0.182, -0.164], [0.017, 0.017, 0.005], 0.036, mat('bark'), 0.018);
      sprig(g, 0.017, 0.016, 0.022, p.kind, p.bloom, 1.219);
      if (p.tie) {
        arc(g, 0.011, -0.041, -0.038, 0.039, 0.011, flat(colours[p.tie] ?? 0xeaac40), true).rotation.x = 0.676;
        sprig(g, -0.045, -0.043, -0.036, p.tie, p.bloom, 0.846).rotation.y = -2.413;
      }
      break;
    }
    case 'nest': {
      box(g, 0.091, 0.429, 0.066, board(), 0, 0.149, -0.073);
      box(g, 0.312, 0.046, 0.241, trim(), 0, 0.278, 0);
      for (const s of [-1, 1]) box(g, 0.231, 0.041, 0.303, grain(), s * 0.096, 0.567, 0).rotation.z = -s * 0.383;
      if (p.set) bundle(g, 0, 0.409, 0, 0.116);
      break;
    }
    case 'screen': {
      for (const i of [-1, 1]) pot(g, i * 0.547, 0.282, 0, 0.042, 1.18, board());
      link(g, [-0.596, 0.851, 0], [0.596, 0.851, 0], 0.041, trim());
      link(g, [-0.508, 0.774, 0], [0.508, 0.774, 0], p.now ? 0.054 : 0.122, straw(), undefined, 13);
      if (p.now) {
        const gap = p.now === 2 ? 0.273 : 0;
        for (let i = 0; i < 22; i++)
          box(
            g,
            1,
            0.029,
            0.057,
            grain(i % 3 ? 0xe0b876 : 0xbe9050),
            0,
            -0.226 + gap + ((i + 0.5) * (0.962 - gap)) / 22,
            0,
          );
        for (const i of [-1, 1])
          link(g, [0.359 * i, -0.213 + gap, 0.037], [0.359 * i, 0.792, 0.037], 0.008, pine());
      }
      break;
    }
    case 'mat': {
      if (p.set) {
        strawBed(g, 0.416, 0.333);
        oval(g, 0, 0.012, 0, 0.333, 0.047, 0.289, straw());
      } else for (const s of [-1, 1]) pot(g, s * 0.135, 0.037, 0, 0.023, 0.199, trim());
      break;
    }
    case 'net': {
      for (const i of [-1, 1]) pot(g, i * 0.353, 0.21, 0, 0.018, 0.772, grain());
      if (!p.set) link(g, [-0.34, 0.103, 0], [0.34, 0.103, 0], 0.038, linen(0x7b8d81));
      else
        for (let k = 0; k <= 8; k++) {
          const v = k * 0.086;
          link(g, [-0.345 + v, -0.085, 0.002], [-0.345 + v, 0.596, 0], 0.004, twine());
          link(g, [-0.353, v - 0.086, 0.001], [0.353, v - 0.086, 0.001], 0.004, twine());
        }
      break;
    }
    case 'gate': {
      const y = 0.186 + p.slat * 0.135;
      box(g, 0.865, 0.289, 0.068, grain(0x9e5b38), 0, y, 0.034, 0.79);
      link(g, [-0.439, y + 0.119, 0.048], [0.439, y + 0.119, 0.048], 0.026, bronze());
      for (let i = 0; i < 3; i++) {
        spindle(g, (i - 1) * 0.166, y - 0.024, 0.071, 0.046, 0.013, i < p.slat ? china() : metal(), 10);
        spindle(g, (i - 1) * 0.166, 0.143, 0.289, 0.049, 0.019, i < p.flow ? glow(0x479ca9, 0.69) : button(), 10);
      }
      if (p.flow) {
        box(g, 0.765, 0.017 + 0.043 * p.flow, 0.441, flat(0x459baa, { roughness: 0.145 }), 0, 0.085, 0.061);
      }
      arc(g, 0, y + 0.162, 0.128, 0.081, 0.015, bronze());
      break;
    }
    case 'gauge': {
      box(g, 0.576, 0.152, 0.304, grain(), 0, 0.052, 0);
      box(g, 0.563, 0.036, 0.287, flat(0x478f93), 0, 0.143, 0);
      for (let i = 0; i < 9; i++) {
        const x = ((i % 3) - 1) * 0.152,
          z = (Math.floor(i / 3) - 1) * 0.078;
        if (i < p.left) oval(g, x, 0.161, z, 0.047, 0.038, 0.035, amber(), 7);
      }
      break;
    }
    case 'strip': {
      if (!p.set) {
        box(g, 0.341, 0.074, 0.168, board(), 0, 0.014, 0);
        pot(g, 0, 0.106, 0, 0.023, 0.249, grain());
        flower(g, 0, 0.232, 0, 0xffd75b, 0.068).rotation.x = 0.941;
      } else {
        const rng = roll(662);
        for (let i = 0; i < 16; i++) {
          const u = rng() * 0.463 - 0.23,
            v = 0.42 - rng() * 2.79;
          const h = a.land.ground(x + u * cos(yaw) + v * sin(yaw), z - u * sin(yaw) + v * cos(yaw)) - y;
          const t = 0.123 + 0.179 * rng();
          link(g, [u, h - 0.069, v], [u, h + t, v], 0.012, flat(0x538441));
          flower(g, u, h + t, v, i % 3 === 1 ? 0xffdd5b : 0xe9abbd, 0.041 + 0.021 * rng()).rotation.x = 0.317;
        }
      }
      break;
    }
    case 'scions': {
      const tray = group(g, -0.042, 0.007, 0);
      box(tray, 0.486, 0.026, 0.233, grain(), 0, 0.012, 0);
      sprig(tray, -0.041, 0.048, 0.008, p.kind, false, 1.422);
      arc(tray, 0.026, 0.082, 0.002, 0.053, 0.019, flat(colours[p.kind]), true).rotation.z = 1.74;
      break;
    }
    case 'vice': {
      box(g, 0.754, 0.141, 0.411, board(), 0, 0.054, 0);
      box(g, 0.619, 0.011, 0.328, grain(), 0, 0.128, 0);
      link(g, [-0.414, 0.105, 0], [0.422, 0.105, 0], 0.033, bronze());
      for (const s of [-1, 1]) box(g, 0.045, 0.203, 0.233, metal(), s * 0.201, 0.216, 0);
      pot(g, 0, 0.201, 0, 0.168, 0.141, mat('bark'), 0.146, 10);
      pot(g, 0, 0.274, 0, 0.139, 0.013, grain());
      arc(g, 0, 0.283, 0, 0.151, 0.009, flat(0x84b84e), true, 14);
      if (p.kind) {
        const h = group(g, 0.057 * p.shift, 0.275, 0, p.turn * PI * 0.5);
        const r = p.kind === 2 ? 0.091 : 0.036;
        pot(h, 0, 0.103, 0, r, 0.198, grain(0x7d462c), r, 10);
        sprig(h, 0, 0.184, 0.018, p.kind, false, 1.17);
        link(h, [0, 0.126, 0.017], [0, 0.132, 0.203], 0.021, flat(colours[p.kind]));
        for (let i = 0; i < (p.set ? 3 : 1); i++)
          arc(h, 0, 0.025 + i * 0.027, 0, r + 0.012, 0.011, p.set ? twine() : flat(colours[p.kind]), true);
      }
      for (let i = -2; i < 3; i++)
        spindle(g, i * 0.101, 0.074, 0.206, 0.023, 0.021, p.shift === i ? amber() : metal(), 8);
      break;
    }
    case 'knob': {
      pot(g, 0, 0.044, 0, 0.046, 0.23, metal());
      wheel(g, 0, 0.147, 0, 0.118, 6).rotation.x = p.flat ? -PI / 2 : -0.381;
      pot(g, 0, 0.159, 0, 0.026, 0.042, red());
      break;
    }
    case 'husks':
      crock(g, 0.13, 0.028, -0.076, 0.859).rotation.z = -0.394;
      for (let i = 0; i < 23; i++) {
        const a = i * 0.654;
        oval(
          g,
          0.182 * cos(a) - 0.041,
          0.006 + 0.008 * sin(i),
          0.161 * sin(a),
          0.019,
          0.011,
          0.03,
          red(),
          6,
        ).rotation.y = a;
      }
      break;
    case 'outlet': {
      const h = group(g);
      for (const i of [-1, 1]) box(h, 0.099, 0.304, 0.239, mat('stone'), i * 0.198, -0.099, 0);
      box(h, 0.361, 0.051, 0.231, mat('stone'), 0, -0.083, 0);
      box(h, 0.296, 0.026, 0.317, flat(0x77b6aa), 0, -0.171, 0.059);
      if (p.wet) box(h, 0.296, 0.026, 0.292, flat(0x5f968c), 0, -0.013, 0.043);
      if (p.set)
        for (let i = 0; i < 7; i++)
          oval(
            h,
            0.091 * cos(i * 3.66),
            p.wet ? 0.006 : -0.053,
            0.08 + 0.099 * sin(i * 0.91),
            0.019,
            0.011,
            0.027,
            red(),
            7,
          );
      break;
    }
    case 'cavity': {
      spindle(g, 0, 0.089, 0, 0.127, 0.351, mat('slate'));
      spindle(g, 0, 0.089, 0.182, 0.091, 0.01, button());
      box(g, 0.114, 0.019, 0.139, flat(0x539895), 0, 0.013, 0.196);
      break;
    }
    case 'peg': {
      box(g, 0.057, 0.297, 0.038, grain(), 0, -0.082, 0.059);
      spindle(g, 0, 0.082, 0.087, 0.054, 0.024, p.seen ? amber() : grain(), 9);
      if (p.set) box(g, 0.024, 0.112, 0.036, china(), 0, 0.107, 0.109).rotation.z = -0.316;
      break;
    }
    case 'web': {
      const h = group(g);
      const silk = flat(p.ice ? 0xe7ffff : 0xd2c3a2);
      for (let i = 0; i < 2; i++) {
        const x = i ? 0.271 : -0.271;
        link(h, [x, -0.201, 0], [x, 0.357, -0.031], 0.018, board());
      }
      const middle = 0.144;
      for (let i = 0; i < 8; i++) {
        const u = 0.253 * sin((i * PI) / 4),
          v = 0.202 * cos((i * PI) / 4);
        link(h, [0, middle, 0], [u, middle + v, 0], 0.003, silk);
        if (!p.ice || v >= 0) continue;
        for (let k = 1; k <= 3; k++)
          oval(h, (u * k) / 3, middle + (v * k) / 3, 0.003, 0.018, 0.029, 0.017, glow(0xb6e0e7, 0.121), 7);
      }
      for (let i = 1; i <= 4; i++) arc(h, 0, middle, 0, 0.059 * i, 0.003, silk, false, 8).scale.y = 0.8;
      const stream = group(h, 0, 0.12, 0.002);
      for (let i = 0; i < 6; i++)
        oval(
          stream,
          0.039 * sin(i * 3),
          0.031 * cos(i * 2.67),
          i * 0.093,
          0.041,
          0.061,
          0.034,
          flat(0xc3dfde, { transparent: true, depthWrite: false, opacity: 0.141 }),
          8,
        );
      live(stream);
      if (p.ice) stream.scale.set(0.786, 0.892, 0.374);
      step = (_, t) => {
        stream.position.x = 0.043 * sin(t * 2.391);
        stream.rotation.y = p.flow ? 0.358 * sin(t * 2.471) : 0.24 * cos(t * 1.39);
        stream.position.z = p.flow ? 0.177 + 0.103 * sin(t * 3.85) : 0.016;
      };
      break;
    }
    case 'shutter': {
      for (const x of [-0.377, 0.377]) box(g, 0.062, 0.827, 0.063, board(), x, 0.342, 0);
      const h = group(g, 0, p.open ? 0.31 : 0, 0);
      for (let i = 0; i < 5; i++) box(h, 0.723, 0.071, 0.048, i % 2 ? grain() : board(), 0, 0.036 + i * 0.081, 0);
      arc(h, 0, 0.429, 0.013, 0.062, 0.013, bronze());
      break;
    }
    case 'wager': {
      turned(
        g,
        0,
        0,
        0,
        [
          [0, 0],
          [0.116, 0.009],
          [0.196, 0.147],
          [0.172, 0.147],
          [0.089, 0.047],
          [0.003, 0.044],
        ],
        flat(colours[p.kind]),
        16,
      );
      arc(g, 0, 0.144, 0, 0.183, 0.011, china(), true);
      if (p.set) {
        pot(g, 0, 0.071, 0, 0.078, 0.061, flat(0x1266b8));
        arc(g, 0, 0.107, 0, 0.062, 0.009, bronze(), true);
        for (const i of [-1, 1]) pot(g, 0.023 * i, 0.108, 0, 0.011, 0.008, button());
      }
      break;
    }
    case 'sleeve': {
      const y = p.open ? 0.145 : 0.101;
      link(g, [0.009, -0.067, -0.228], [0.011, 0.127, 0.021], 0.021, mat('bark'), 0.012);
      const h = group(g, 0.011, y, 0.029);
      h.rotation.z = 0.282;
      const cloth = linen(0xffeabd);
      if (p.open) {
        pot(h, 0, -0.063, 0, 0.106, 0.093, cloth, 0.071, 11);
        arc(h, 0, -0.011, 0, 0.106, 0.009, twine(), true, 11);
      } else {
        const r = p.spent ? 0.088 : 0.102;
        turned(
          h,
          0,
          0,
          0,
          [
            [0, -0.115],
            [0.052, -0.082],
            [r, 0.014],
            [0.072, 0.115],
            [0.032, 0.135],
            [0.081, 0.164],
            [0, 0.181],
          ],
          cloth,
          10,
        );
      }
      if (p.spent && p.fruit) fruit(h, 0, 0.084, 0.099, 0.053);
      if (p.open && !p.spent) flower(h, 0.011, 0.046, 0.015, 0xffd6d1, 0.079).rotation.x = 0.497;
      const band = flat(colours[p.type] ?? 0xb15f52);
      arc(h, 0, 0.118, 0, 0.068, 0.014, p.set || p.type ? band : twine(), true, 11);
      for (let i = 0; i < (p.bow ?? 0) + 1; i++)
        oval(h, 0.051, 0.086 - i * 0.036, 0.088, 0.017, 0.014, 0.019, band, 6);
      if (p.bow === 3) strap(h, -0.044, 0.144, 0.058, 0.3, 0.031);
      break;
    }
    case 'rocker': {
      const h = group(g);
      pot(h, 0, 0.059, 0, 0.037, 0.317, metal());
      const lever = group(h, 0, 0.271, 0);
      lever.rotation.z = p.swapped ? 0.127 : -0.127;
      link(lever, [-0.447, 0, 0], [0.447, 0, 0], 0.028, grain());
      for (const s of [-1, 1]) pot(lever, s * 0.425, 0, 0, 0.067, 0.099, bronze());
      spindle(h, 0, 0.253, 0.033, 0.068, 0.038, metal(), 12);
      break;
    }
    case 'wax': {
      pot(g, 0, 0.041, 0, 0.168, 0.079, grain());
      pot(g, 0, 0.093, 0, 0.089, 0.024, p.warm ? flat(0xffd296, { roughness: 0.12 }) : china());
      const cover = p.warm
        ? linen(0xe7cf9a)
        : flat(0xc7f6ff, { transparent: true, opacity: 0.291, roughness: 0.122, depthWrite: false });
      turned(
        g,
        0,
        0,
        0,
        [
          [0.163, 0.061],
          [0.159, 0.179],
          [0.121, 0.27],
          [0.056, 0.299],
          [0.009, 0.299],
        ],
        cover,
        16,
      );
      oval(g, 0, 0.311, 0, 0.047, 0.042, 0.047, bronze());
      break;
    }
    case 'capstan': {
      box(g, 0.352, 0.062, 0.289, board(), 0, 0.018, 0);
      pot(g, 0, 0.204, 0, 0.081, 0.332, trim());
      for (let i = 0; i <= 3; i++) {
        const m = i === p.now ? flat(0xd4a96a) : metal();
        pot(g, 0, 0.114 + i * 0.069, 0, 0.094, 0.039, m, 0.094, 11);
        if (i === p.target) spindle(g, 0, 0.119 + i * 0.069, 0.106, 0.024, 0.021, glow(0xeab33e, 0.32), 9);
      }
      wheel(g, 0, 0.403, 0, 0.171, 5).rotation.x = -1.571;
      arc(g, 0, 0.116 + p.now * 0.069, 0, 0.093, 0.011, p.set ? pine() : twine(), true);
      break;
    }
    case 'tag': {
      box(g, 0.263, 0.214, 0.041, metal(0xbc7835), 0, 0.097, 0);
      for (const x of [-0.077, 0, 0.077]) spindle(g, x, 0.091, 0.019, 0.019, 0.021, p.set ? pine() : trim());
      break;
    }
    case 'vine': {
      const h = p.under ? 0.718 : 1.811;
      for (const i of [-1, 1]) {
        box(g, 0.074, h + 0.492, 0.077, board(), i * 0.803, h * 0.428, 0);
        box(g, 0.107, 0.089, 0.11, bronze(), i * 0.803, h + 0.228, 0);
      }
      bend(
        g,
        [
          [-0.81, h + 0.179, 0],
          [-0.21, h, 0.028],
          [0.41, h + 0.026, -0.033],
          [0.81, h + 0.179, 0],
        ],
        0.023,
        pine(),
      );
      for (let j = 0; j < 16; j++) {
        const x = (j - 7.5) * 0.103,
          y = h + 0.273 * x * x;
        oval(g, x, y, 0.014, 0.063, 0.023, 0.051, flat(0x5e862d), 6).rotation.z = sin(j * 0.754);
        flower(g, x, y - 0.041, 0.049, j % 2 ? 0xe19adc : 0xffdfa7, 0.046).rotation.x = 1.79;
      }
      break;
    }
    case 'sheet': {
      if (!p.set) {
        const h = group(g);
        for (let i = 0; i < 3; i++) box(h, 0.311, 0.032, 0.206, linen(), 0, i * 0.037, 0);
        link(h, [0.04, -0.055, -0.134], [0, 0.177, -0.161], 0.013, trim());
        break;
      }
      const h = group(g, 0.671, 0, 0.279);
      for (const x of [-0.83, 0.83]) pot(h, x, 0.333, 0, 0.019, 0.941, trim());
      const cover = linen(0xf6ddab);
      box(h, 1.749, 0.037, 0.73, cover, 0, 0.773, 0, 0.743);
      for (const z of [-0.38, 0.38]) box(h, 1.73, 0.272, 0.026, cover, 0, 0.645, z, 0.737).rotation.x = z * 0.26;
      break;
    }
    case 'cold': {
      const m = flat(colours[p.kind], { roughness: 0.22 });
      turned(
        g,
        0,
        0,
        0,
        [
          [0.001, 0],
          [0.078, 0],
          [0.079, 0.174],
          [0.053, 0.221],
          [0.035, 0.248],
          [0.035, 0.302],
          [0.043, 0.306],
          [0.044, 0.322],
          [0.001, 0.322],
        ],
        m,
        11,
      );
      for (const y of [0.093, 0.126]) arc(g, 0, y, 0, 0.079, 0.009, china(), true, 13);
      pot(g, 0, p.ice ? 0.392 : 0.327, 0, 0.027, 0.08, grain());
      if (p.ice) pot(g, 0, 0.349, 0, 0.023, 0.071, glow(0xd5f7ff, 0.28));
      break;
    }
    case 'table': {
      box(g, 1.157, 0.026, 0.736, linen(0xcb5747), 0, 0.003, 0, 0.921);
      for (let j = 0; j < 4; j++) box(g, 0.033, 0.005, 0.708, linen(0xffd69a), (j - 1.5) * 0.323, 0.018, 0);
      for (let i = 0; i < p.count; i++) {
        const x = (i - 1) * 0.341;
        pot(g, x, 0.034, 0, 0.139, 0.028, china(), 0.109, 16);
        arc(g, x, 0.045, 0, 0.119, 0.009, pine(), true, 17);
        link(g, [x - 0.069, 0.036, 0.202], [x + 0.094, 0.036, 0.202], 0.014, bronze());
      }
      break;
    }
    case 'bud':
      sprig(g, 0, 0.011, 0, p.kind, !p.set, 1.326);
      if (p.set) fruit(g, 0.063, 0.077, 0.052, 0.041, p.kind - 1);
      break;
    case 'knife': {
      box(g, 0.277, 0.024, 0.243, linen(0xa64f2d), 0, 0.009, 0, 0.317);
      if (!p.set) {
        link(g, [-0.131, 0.051, 0], [-0.011, 0.047, 0], 0.024, leather());
        oval(g, 0.066, 0.044, 0, 0.091, 0.006, 0.023, metal(0xd8e6f3));
        link(g, [-0.016, 0.057, -0.031], [-0.016, 0.057, 0.032], 0.012, bronze());
      }
      break;
    }
    case 'slice': {
      box(g, 0.592, 0.077, 0.431, grain(), 0, 0.021, 0, 0.48);
      spindle(g, 0, 0.024, 0.214, 0.031, 0.021, flat(colours[p.kind]), 8);
      if (!p.empty) {
        const h = fruit(g, p.cut ? -0.081 : 0, 0.154, 0, 0.109, p.kind - 1);
        if (p.cut) {
          h.rotation.z = -0.451;
          pot(g, 0.133, 0.086, 0.05, 0.084, 0.05, flat(0xfadd96));
          for (let j = 0; j < 5; j++)
            oval(
              g,
              0.133 + 0.036 * sin(j * 1.257),
              0.118,
              0.05 + 0.036 * cos(j * 1.257),
              0.009,
              0.007,
              0.017,
              button(),
              6,
            ).rotation.y = j * 1.257;
        }
      } else sprig(g, -0.031, 0.073, 0.006, p.kind);
      break;
    }
    case 'catchcloth': {
      box(g, 0.682, 0.022, 0.486, linen(), 0, 0, 0, 0.64);
      for (const i of [-1, 1]) box(g, 0.023, 0.015, 0.472, flat(0x95623b), i * 0.251, 0.009, 0);
      if (p.set) {
        if (p.worms === 1) feather(g, 0.112, 0.053, 0.013, 0.223, -0.519);
        for (let i = 0; i < p.worms; i++) {
          const h = group(g, 0.171 * cos(i * 2.94), 0.028, 0.106 * sin(i * 2.17), i * 0.766);
          bend(
            h,
            [
              [-0.039, 0, 0],
              [0, 0.019, 0.009],
              [0.037, 0, 0.021],
            ],
            0.012,
            flat(0xe9af7e),
            6,
          );
          oval(h, 0.042, 0.003, 0.023, 0.017, 0.014, 0.015, flat(0x774634), 6);
        }
      }
      break;
    }
    case 'coil': {
      for (let i = 0; i < 4; i++)
        arc(g, 0, 0.027 + i * 0.024, 0, 0.147 - i * 0.014, 0.014, grain(0xffce7b), true, 14);
      bend(
        g,
        [
          [0.049, 0.083, 0],
          [0.17, 0.063, 0.034],
          [0.244, 0.021, 0.212],
          [0.361, 0.024, 0.113],
        ],
        0.012,
        twine(),
        10,
      );
      if (p.set) arc(g, 0.065, 0.048, 0, 0.067, 0.009, pine()).rotation.y = -1.201;
      break;
    }
    case 'handle': {
      link(g, [-0.18, -0.034, 0.071], [0.18, -0.034, 0.071], 0.021, metal());
      for (const s of [-1, 1]) link(g, [s * 0.18, -0.034, 0.071], [s * 0.18, 0.012, 0.247], 0.029, leather());
      break;
    }
    case 'slider': {
      box(g, 0.594, 0.049, 0.239, trim(), 0, 0.029, 0, 0.581);
      link(g, [-0.273, 0.098, 0], [0.256, 0.098, 0], 0.022, metal());
      for (let i = 0; i < p.n; i++) pot(g, -0.221 + (i * 0.451) / (p.n - 1), 0.061, 0.084, 0.014, 0.026, bronze());
      box(
        g,
        0.088,
        0.124,
        0.112,
        p.kind === 0 ? bronze() : p.kind === 1 ? grain() : leather(),
        -0.221 + (p.pos * 0.451) / (p.n - 1),
        0.135,
        0,
      );
      break;
    }
    case 'ruts': {
      const m = p.bright ? linen(0xffeabe) : p.set ? flat(0xb8975f) : mat('slate', 0xe8dcb8);
      for (const s of [-1, 1]) {
        for (let j = -1; j <= 1; j++)
          box(g, 0.077, 0.017, 0.116, m, s * 0.358, 0, j * 0.152).rotation.y = s * 0.316;
        if (p.bright) arc(g, s * 0.351, 0.017, 0, 0.069, 0.008, amber(), true, 11);
      }
      if (p.set)
        for (let i = 0; i < 2; i++) box(g, 0.047, 0.016, 0.437, flat(0xc2b085), i ? -0.266 : 0.266, 0.011, 0);
      break;
    }
    case 'repair': {
      box(g, 0.291, 0.163, 0.232, board(0x458aab), 0, 0.086, 0);
      box(g, 0.326, 0.047, 0.267, grain(0x41758b), 0, 0.183, p.ready ? -0.095 : 0).rotation.x = p.ready
        ? -0.814
        : 0;
      spindle(g, 0, 0.112, 0.121, 0.043, 0.028, bronze());
      if (p.ready) arc(g, 0, 0.194, 0.064, 0.065, 0.016, bronze());
      break;
    }
    case 'scar': {
      pot(g, 0, 0.291, 0, 0.083, 0.756, board());
      pot(g, 0, 0.583, 0, 0.091, 0.072, red());
      for (let i = 0; i < p.bag; i++) stone(g, -0.247, 0.065 + 0.086 * i, 0, 0.112, 0.075, 0.129, 0xc8bea4, i);
      link(g, [-0.334, 0.243, 0.011], [0.082, 0.481, 0.022], 0.044, trim());
      if (p.set) arc(g, 0, 0.543, 0, 0.115, 0.018, twine(), true);
      break;
    }
    case 'pot': {
      turned(
        g,
        0,
        0,
        0,
        [
          [0, 0],
          [0.161, 0],
          [0.197, 0.238],
          [0.218, 0.238],
          [0.218, 0.271],
          [0.167, 0.268],
          [0.113, 0.037],
          [0, 0.037],
        ],
        flat(0xb15032),
        16,
      );
      arc(g, 0, 0.181, 0, 0.191, 0.014, china(), true);
      if (p.fill) pot(g, 0, 0.066 + p.fill * 0.039, 0, 0.157, 0.019, flat(0x407584, { roughness: 0.111 }));
      break;
    }
    case 'branch': {
      const h = group(g, -0.43, -0.379, 0.082);
      const bark = mat('bark');
      if (p.cut === 1) {
        pot(h, 0, 0.022, 0, 0.315, 0.153, bark);
        pot(h, 0, 0.098, 0, 0.284, 0.018, grain());
        for (let j = 0; j < 5; j++) arc(h, 0, 0.113, 0, 0.043 + j * 0.044, 0.007, board(), true, 17);
        sprig(h, 0.12, 0.119, 0.092, 2, false, 1.86);
        break;
      }
      const y = p.cut === 2 ? 1.536 : 0.907;
      bend(
        h,
        [
          [0, 0.972, 0],
          [0.629, y + 0.135, 0.146],
          [1.327, y, 0.097],
          [1.921, y + 0.056, 0.04],
        ],
        0.103,
        bark,
        14,
        9,
      );
      bend(
        h,
        [
          [1.093, y, 0.087],
          [1.427, y - 0.069, 0.211],
          [1.694, y - 0.038, 0.324],
        ],
        0.031,
        bark,
        9,
        7,
      );
      for (let i = 0; i < 4; i++)
        sprig(h, 0.742 + i * 0.334, y - 0.063 + 0.033 * cos(i), 0.201, 2, !!p.bloom, 1.451);
      if (p.fruit) fruit(h, 1.516, y - 0.109, 0.297, 0.073, 1);
      if (p.cut === 2) {
        link(h, [0.468, 0.019, 0.213], [0.64, y + 0.207, 0.118], 0.039, trim());
        for (let j = 0; j < 3; j++)
          arc(h, 0.653 + j * 0.039, y + 0.121, 0.143, 0.119, 0.014, twine(), false).rotation.y = 1.571;
      }
      break;
    }
    case 'buoy': {
      const h = live(group(g));
      pot(h, 0, 0.038, 0, 0.083, 0.162, grain(), 0.071);
      for (const i of [-1, 1]) arc(h, 0, 0.047 + i * 0.041, 0, 0.082, 0.011, p.kind ? pine() : red(), true, 10);
      arc(h, 0, 0.136, 0, 0.037, 0.009, bronze());
      if (!p.set) link(g, [0, -0.024, 0], [p.kind ? -0.51 : 0.51, -0.192, -0.041], 0.011, twine());
      step = (_, t) => {
        h.position.y = (p.set ? 0.079 : 0) + 0.016 * sin(2.67 * t + p.kind);
        h.rotation.z = 0.148 * sin(1.6 * t + 0.621 * p.kind);
      };
      break;
    }
    case 'cache': {
      if (!p.set) break;
      box(g, 0.431, 0.093, 0.26, board(), 0, 0.047, 0);
      box(g, 0.44, 0.023, 0.267, grain(), 0, 0.098, 0);
      for (const s of [-1, 1]) box(g, 0.028, 0.023, 0.272, metal(), s * 0.141, 0.113, 0);
      for (let j = -1; j <= 1; j++)
        box(g, 0.013, 0.006, j === 1 ? 0.048 : 0.086, flat(0x6b3422), j * 0.026, 0.113, 0.017).rotation.y = -0.183;
      spindle(g, 0, 0.073, 0.136, 0.031, 0.017, bronze());
      break;
    }
    case 'portions': {
      box(g, 0.769, 0.068, 0.491, board(), 0, 0.044, 0);
      for (let i = 0; i < 4; i++) {
        const x = ((i % 2) - 0.5) * 0.321,
          z = i < 2 ? -0.119 : 0.119;
        turned(
          g,
          x,
          0.079,
          z,
          [
            [0, 0],
            [0.078, 0.019],
            [0.104, 0.163],
            [0.083, 0.163],
            [0.063, 0.053],
            [0, 0.053],
          ],
          i === 3 ? pine() : grain(),
          9,
        );
        if ((i < 3 && i < p.count) || (i === 3 && p.wet)) pot(g, x, 0.223, z, 0.076, 0.014, flat(0x389fad));
        if (i === 3) spindle(g, x, 0.138, z + 0.096, 0.024, 0.036, button());
      }
      break;
    }
    case 'shade': {
      const h = group(g);
      box(h, 0.103, 0.742, 0.109, grain(), 0, 0.281, 0);
      const radiant = p.mode === 0 ? glow(0xffcb81, 1.91) : p.mode === 1 ? glow(0xffae52, 0.826) : metal();
      pot(h, 0, 0.781, 0, 0.094, 0.292, radiant, 0.091, 8);
      for (const i of [-1, 1])
        for (const j of [-1, 1]) box(h, 0.019, 0.324, 0.02, metal(), 0.072 * i, 0.779, 0.072 * j);
      pot(h, 0, 0.963, 0, 0.04, 0.081, metal(), 0.174, 8);
      pot(h, 0, 0.638, 0, 0.124, 0.043, bronze(), 0.11, 8);
      if (p.mode === 1) pot(h, 0, 0.856, 0, 0.14, 0.178, metal(), 0.152, 8);
      if (p.mode > 0) pot(h, 0, 0.262, 0, 0.054, 0.084, p.mode === 1 ? glow(0xffd794, 0.28) : metal());
      if (p.mode < 2 && a?.night) {
        light = {
          point: V(x + a.left, y + (p.mode ? 0.435 : 0.817), z + a.top),
          tint: p.mode ? 0xeaaa65 : 0xffcf8c,
          amount: p.mode ? 0.87 : 1.71,
          range: p.mode ? 2.932 : 4.076,
        };
        a.lights.push(light);
      }
      break;
    }
    case 'nightbud': {
      for (let i = -1; i <= 1; i++) {
        link(g, [0, -0.011, 0], [0.078 * i, 0.369 - abs(i) * 0.089, 0], 0.016, flat(0x699734));
        const h = flower(g, 0.078 * i, 0.373 - abs(i) * 0.089, 0, p.set ? 0xffdeb1 : 0xffefe5, 0.089);
        h.rotation.x = 0.524;
        oval(
          g,
          0.087 * i,
          0.377 - abs(i) * 0.089,
          0.031,
          0.029,
          0.023,
          0.021,
          glow(p.set ? 0xffc755 : 0xfff6d8, p.set ? 0.531 : 0.248),
        );
      }
      break;
    }
    case 'keystone': {
      stone(g, p.set ? 0.146 : 0, 0.058, p.set ? -0.116 : 0, 0.179, 0.119, 0.14, 0xdfc794, p.kind + 17);
      if (p.set) oval(g, -0.041, 0.017, 0, 0.096, 0.014, 0.086, mat('bark'));
      break;
    }
    case 'spoon': {
      const h = group(g, 0, p.set ? 0.013 : -0.059, 0, -1.107);
      oval(h, 0.126, 0.011, 0, 0.093, 0.02, 0.068, trim());
      oval(h, 0.131, 0.024, 0, 0.076, 0.013, 0.043, grain());
      link(h, [-0.201, 0, 0], [0.091, 0.011, 0], 0.023, trim(), 0.018);
      for (let j = 0; j < 3; j++) arc(h, -0.163 + j * 0.021, 0, 0, 0.023, 0.006, board()).rotation.y = PI / 2;
      break;
    }
    case 'name': {
      pot(g, 0, 0.186, 0, 0.032, 0.497, board());
      if (p.named) postSign(g, 0, 0.349, 0.056, 0, 'Second Breakfast', '', 'ox').scale.setScalar(0.494);
      else box(g, 0.53, 0.099, 0.045, grain(), 0, 0.361, 0.032);
      break;
    }
    case 'pledge': {
      const label = ['Rise', 'Roots', 'Drains'][p.kind];
      const art = ['ox', 'pine', 'cobalt'][p.kind];
      postSign(g, 0, 0.074, 0.126, 0, label, '', art).scale.setScalar(0.611);
      box(g, 0.739, 0.043, 0.572, mat('slate'), 0, 0.028, -0.113);
      for (let i = 0; i < p.count; i++) box(g, 0.641, 0.044, 0.167, grain(), 0, 0.086, -0.068 - 0.201 * i);
      if (p.kind === 0) link(g, [-0.261, 0.067, -0.411], [0.244, 0.317, -0.416], 0.041, trim());
      else if (p.kind === 1) sprig(g, 0.019, 0.074, -0.402, 2, true, 1.421);
      else box(g, 0.516, 0.049, 0.094, flat(0x4b9dae), 0, 0.081, -0.406);
      break;
    }
    case 'party': {
      picnicCloth(g, a, x, z, y, p.yield);
      if (a.night) {
        light = { point: V(x + a.left, y + 0.27, z + a.top - 0.362), tint: 0xffc476, amount: 1.349, range: 3.943 };
        a.lights.push(light);
      }
      break;
    }
    case 'extraPlate': {
      pot(g, 0, 0.008, 0, 0.118, 0.014, china(), 0.086, 14);
      arc(g, 0, 0.018, 0, 0.111, 0.008, pine(), true, 16);
      if (p.extra) {
        const half = mesh(
          g,
          new T.CylinderGeometry(0.093, 0.091, 0.022, 12, 1, false, 0.09, PI + 0.173),
          grain(0xe7a952),
          -0.018,
          0.026,
          0,
        );
        half.rotation.y = 0.479;
        for (let j = 0; j < 8; j++)
          oval(
            g,
            -0.057 - 0.063 * sin(2 * j),
            0.021,
            0.071 * cos(1.613 * j),
            0.007,
            0.006,
            0.006,
            grain(0xfad379),
            6,
          );
      }
      break;
    }
    case 'bell': {
      g.rotation.x = p.bank ?? 0;
      turned(
        g,
        0,
        0,
        0,
        [
          [0.161, 0.027],
          [0.153, 0.057],
          [0.091, 0.094],
          [0.077, 0.21],
          [0.057, 0.239],
          [0, 0.264],
        ],
        bronze(),
      );
      arc(g, 0, 0.251, 0, 0.046, 0.012, metal());
      pot(g, 0, 0.027, 0, 0.038, 0.043, metal());
      if (p.yes) arc(g, 0, 0.076, 0, 0.123, 0.013, pine(), true);
      break;
    }
    case 'estimate': {
      for (let i = 0; i < max(p.count, 1); i++)
        crate(g, 0, i * 0.224, 0, i * 0.133, 0.483, 0.327, 0.213, grain(), i === p.count - 1);
      if (p.count) fruit(g, 0, p.count * 0.224 - 0.024, 0, 0.068, 1);
      break;
    }
    case 'specimen': {
      box(g, 0.472, 0.14, 0.258, grain(), 0, -0.053, 0);
      sprig(g, 0, 0.023, 0, 1, false, 1.426);
      pot(g, -0.073, 0.046, 0.062, 0.053, 0.018, bronze());
      arc(g, -0.073, 0.057, 0.062, 0.036, 0.006, p.kind === 1 ? red() : pine(), true, 10);
      break;
    }
    case 'seal': {
      box(g, 0.417, 0.112, 0.336, trim(), 0, 0.049, 0);
      box(g, 0.409, 0.018, 0.311, metal(), 0, 0.113, 0);
      for (const i of p.double ? [-1, 1] : [0]) {
        pot(g, i * 0.099, 0.144, 0, 0.081, 0.042, bronze());
        turned(
          g,
          i * 0.099,
          0.163,
          0,
          [
            [0.067, 0],
            [0.048, 0.031],
            [0.037, 0.095],
            [0.055, 0.139],
            [0.057, 0.179],
            [0.009, 0.192],
          ],
          p.set ? pine() : leather(),
          12,
        );
      }
      break;
    }
    case 'stream': {
      const h = group(g);
      h.rotation.x = 0.021;
      box(h, 0.299, 0.083, 0.661, mat('slate'), 0, 0.012, 0);
      box(h, 0.214, 0.025, 0.654, flat(0x4e928f, { roughness: 0.118 }), 0, 0.053, 0);
      for (const s of [-1, 1]) box(h, 0.038, 0.154, 0.656, trim(), s * 0.142, 0.055, 0);
      if (!p.set || !p.low) {
        const cork = live(group(h, 0, 0.093, 0));
        pot(cork, 0, 0, 0, 0.051, 0.093, grain(), 0.047);
        arc(cork, 0, 0.024, 0, 0.054, 0.008, pine(), true);
        if (!p.set)
          step = (_, t) => {
            cork.position.z = 0.077 * sin(t * 4.103);
            cork.rotation.x = 0.124 * cos(t * 1.77);
          };
        else cork.visible = false;
      }
      if (p.low && p.set) box(h, 0.436, 0.057, 0.083, p.kind === 1 ? pine() : grain(), 0, 0.181, 0);
      break;
    }
    case 'fish': {
      turned(
        g,
        0,
        0,
        0,
        [
          [0, 0],
          [0.11, 0.01],
          [0.169, 0.152],
          [0.147, 0.152],
          [0.098, 0.026],
          [0, 0.026],
        ],
        grain(),
        12,
      );
      for (let j = 0; j < 4; j++) arc(g, 0, 0.037 + j * 0.032, 0, 0.116 + j * 0.014, 0.008, board(), true, 13);
      bend(
        g,
        [
          [-0.131, 0.122, 0],
          [-0.096, 0.274, 0.011],
          [0.059, 0.274, 0.044],
          [0.151, 0.111, 0],
        ],
        0.012,
        trim(),
      );
      if (p.set) pot(g, 0, 0.144, 0.07, 0.048, 0.103, flat(0xf8db93));
      break;
    }
    case 'marker': {
      const upper = p.set ? 0.124 : 0.042;
      stone(g, 0, 0.018, 0, 0.241, 0.136, 0.211, p.safe ? 0xf5d99f : 0x898b77, 10);
      if (p.safe) arc(g, 0, 0.128, 0, 0.072, 0.019, china(), true, 12);
      if (p.help) feather(g, 0, 0.168, 0, 0.216);
      if (p.set) {
        pot(g, 0, upper + 0.187, 0, 0.021, 0.477, trim());
        box(g, 0.172, 0.113, 0.014, red(), 0.086, 0.471, 0);
      }
      break;
    }
    case 'roadway':
      g.position.set(0, 0, 0);
      newRoad(g, a, p);
      a.invalidate();
      break;
    case 'cup': {
      pot(g, 0, 0.086, 0, 0.119, 0.152, metal(0x487477), 0.071, 14);
      arc(g, 0, 0.166, 0, 0.114, 0.012, bronze(), true, 14);
      pot(g, 0, 0.153, 0, 0.107, 0.009, flat(0x4b8897, { roughness: 0.137 }));
      arc(g, 0.124, 0.116, 0, 0.058, 0.009, bronze());
      break;
    }
    case 'second':
      link(g, [0.149, -0.038, -0.162], [0.017, 0.129, 0], 0.013, board());
      fruit(g, 0, 0.034, 0, 0.099, p.kind - 1);
      break;
    case 'rug':
      box(g, 0.617, 0.031, 0.388, linen(0xd98951), 0, 0.015, 0);
      break;
    case 'lantern':
      lantern(g, 0, 0, 0);
      break;
    case 'snag': {
      const side = mat('bark');
      pot(g, 0, 0.077, 0, 0.287, 0.264, side, 0.37, 13);
      pot(g, 0, 0.212, 0, 0.259, 0.02, grain(), 0.253, 14);
      for (let j = 0; j < 6; j++) arc(g, 0, 0.223, 0, 0.041 + j * 0.04, 0.007, board(), true, 15);
      for (let j = 0; j < 9; j++) {
        const u = 0.343 + 0.177 * cos(j * 8.62),
          v = 0.188 + 0.173 * sin(j * 13.64);
        box(g, 0.052, 0.009, 0.083, trim(), u, 0.011, v).rotation.y = j * 0.732;
      }
      for (let i = 0; i < 4; i++) {
        const u = -0.264 + 0.023 * cos(i),
          v = 0.183 + 0.076 * sin(3.59 * i),
          y = 0.084 + 0.03 * i;
        pot(g, u, y * 0.52, v, 0.015, y, linen());
        oval(g, u, y, v, 0.037, 0.022, 0.042, flat(0xb14a2a));
      }
      break;
    }
    case 'wash': {
      turned(
        g,
        0,
        0,
        0,
        [
          [0.003, 0.001],
          [0.125, 0.001],
          [0.156, 0.038],
          [0.162, 0.126],
          [0.171, 0.139],
          [0.151, 0.139],
          [0.135, 0.029],
          [0.003, 0.029],
        ],
        china(),
        16,
      );
      arc(g, 0, 0.14, 0, 0.164, 0.009, pine(), true, 16);
      pot(g, 0, 0.091, 0, 0.148, 0.017, flat(0x5c999c, { roughness: 0.154 }));
      for (let i = 0; i < 4; i++)
        oval(g, 0.023 + i * 0.023, 0.113, 0.052 * cos(i), 0.013, 0.009, 0.013, china(), 8);
      break;
    }
    case 'trail':
    case 'lift':
      break;
    default:
      throw new Error('Missing orchard prop ' + node.kind);
  }
  join(g);
  return { g, step, light };
}

// The cloth follows the bank above the press path. A place is set even for
// a row with no apples, and every family of fruit has its own glaze.
function picnicCloth(root, a, x, z, y, load) {
  const linen = paint(
    768,
    384,
    (p, w, h) => {
      p.fillStyle = '#eccfa6';
      p.fillRect(0, 0, w, h);
      for (let i = 0; i < 2; i++) {
        const span = i ? h : w;
        for (let d = 0; d < span; d += 48) {
          const stroke = (start, width, ink) => {
            p.fillStyle = ink;
            if (i) p.fillRect(0, start, w, width);
            else p.fillRect(start, 0, width, h);
          };
          stroke(d + 5, 21, '#a33624aa');
          stroke(d + 31, 3, '#b65b3d87');
          stroke(d + 39, 1, '#fffbd6c0');
        }
      }
      for (let i = 0; i < w; i += 2) {
        p.fillStyle = i % 4 ? '#44170419' : '#fffcdf22';
        p.fillRect(i, 0, 1, h);
        if (i < h) p.fillRect(0, i, w, 1);
      }
      p.lineWidth = 3;
      p.setLineDash([4, 6]);
      p.strokeStyle = '#fff4cd';
      p.strokeRect(11, 11, w - 22, h - 22);
      p.strokeStyle = '#b96044';
      p.strokeRect(16, 16, w - 32, h - 32);
      p.fillStyle = '#114b46';
      for (const x of [32, w - 32])
        for (const y of [31, h - 31]) {
          p.beginPath();
          p.ellipse(x, y, 8, 9, 0.175, 0, PI * 2);
          p.fill();
          p.beginPath();
          p.ellipse(x + 6, y - 11, 3.1, 6.2, 0.854, 0, PI * 2);
          p.fill();
        }
    },
    { side: T.DoubleSide },
  );
  const ground = (u, v) => a.land.ground(x + u, z + v) - y + 0.023;
  const cloth = new T.PlaneGeometry(2.478, 1.219, 43, 23);
  cloth.rotateX(-PI / 2);
  const pos = cloth.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i),
      v = pos.getZ(i);
    pos.setY(i, ground(u, v) + 0.009 * sin(21 * u + 3 * v) * cos(18 * v));
  }
  cloth.computeVertexNormals();
  mesh(root, cloth, linen);
  for (const [i, n] of load.entries()) {
    const u = (i - 1.5) * 0.589,
      v = 0.113 * sin(3.9 * i) - 0.031;
    const glaze = flat([0x196752, 0xfcce61, 0x386898, 0xb75238][i], { roughness: 0.34 });
    const plate = group(root, u, ground(u, v) + 0.012, v, i * 1.431);
    turned(
      plate,
      0,
      0,
      0,
      [
        [0.007, 0.001],
        [0.087, 0.001],
        [0.17, 0.057],
        [0.172, 0.091],
        [0.165, 0.091],
        [0.124, 0.046],
        [0.086, 0.035],
        [0.001, 0.031],
      ],
      glaze,
      16,
    );
    arc(plate, 0, 0.091, 0, 0.166, 0.007, china(), true, 16);
    if (!n) {
      sprig(plate, -0.038, 0.046, 0.006, [1, 3, 4, 2][i], false, 0.914);
      continue;
    }
    for (let j = 0; j < n; j++) {
      const q = j * 1.571,
        r = n > 1 && j < 4 ? 0.084 : j > 3 ? 0.049 : 0;
      const b = fruit(plate, r * sin(q), 0.092 + (j >= 4 ? 0.091 : 0), r * cos(q), 0.057, [0, 2, 3, 1][i]);
      b.rotation.z = 0.221 * sin(2.17 * j + 0.572);
    }
  }
  const tin = group(root, -0.307, ground(-0.307, 0.356), 0.356);
  pot(tin, 0, 0.077, 0, 0.106, 0.137, metal(0x29425a));
  arc(tin, 0, 0.141, 0, 0.104, 0.012, bronze(), true, 12);
  pot(tin, 0, 0.143, 0, 0.098, 0.012, grain(0xf8d481));
  pot(tin, 0.174, 0.017, 0, 0.109, 0.031, metal(0x466089));
  for (let i = 0; i < 4; i++) {
    pot(tin, 0.014 * sin(i), 0.16 + i * 0.023, 0, 0.091, 0.022, grain(i % 2 ? 0xe09f4c : 0xffbd73), undefined, 14);
  }
  const candle = group(root, 0, ground(0, -0.363), -0.363);
  lantern(candle, 0, 0, 0, 0.864);
}

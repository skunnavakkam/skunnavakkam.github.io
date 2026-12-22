import {
  T,
  box,
  cyl,
  mat,
  flat,
  place,
  mesh,
  wire,
  egg,
  disk,
  glow,
  shadow,
  wood,
  copper,
  metal,
  coal,
  ring,
  brass,
  label,
  sin,
  cos,
  abs,
  PI,
  spool,
  nail,
  book,
  thimble,
} from './mouse-craft.js';
import { top, launch, jam, lineY, lineZ } from './mouse-rail.js';
import { houseMouse } from './house-mouse.js';

const claret = 0x8d3727,
  sage = 0x377163,
  mustard = 0xeca643,
  navy = 0x213f50;
export function ledges(a, ledges) {
  for (const q of ledges) {
    const w = q.r - q.l,
      u = (q.l + q.r) / 2,
      g = a.group(u),
      h = q.h;
    if (q.kind === 'wire') {
      const line = [];
      for (let i = 0; i <= 15; i++)
        line.push([-w * 0.5 + (w * i) / 15, top(q, q.l + (w * i) / 15, 0) - 0.012, 0.013]);
      wire(g, line, 0.013, mat('cane', sage), 32, 10);
      const l = line.map(([x, y, z]) => [x, y - 0.007, z + 0.015]);
      wire(g, l, 0.0046, mat('linen', claret), 32);
      for (const s of [-1, 1]) {
        const [x, y] = line[s < 0 ? 0 : 15];
        const socket = place(g, x, y, -0.016);
        for (const [r, d, z, m] of [
          [0.017, 0.123, -0.04, brass()],
          [0.021, 0.026, 0.009, flat(0xf8e9cd)],
          [0.025, 0.005, 0.025, flat(0xffffe4)],
          [0.011, 0.013, 0.033, metal()],
        ]) {
          disk(socket, r, d, m, 0, 0, z);
        }
        nail(g, 0, 0, 0.041);
      }
    } else if (q.kind === 'spool') {
      spool(g, 0, 0, -0.002, h, w * 0.459, u < 9 ? 0xa2352a : 0x438578);
    } else if (q.kind === 'books') {
      const n = Math.round(h / 0.031);
      for (let j = 0; j < n; j++)
        book(
          g,
          0.006 * cos(j * 13),
          (j * h) / n,
          -0.008,
          w,
          0.146,
          h / n,
          [sage, claret, mustard, navy][(j + Math.round(u)) % 4],
          sin(j * 7.3) * 0.083,
        );
    } else if (q.kind === 'weight') {
      const wgt = place(g);
      const lift = wire(
        g,
        [
          [0, 0, -0.069],
          [0, 0.693, -0.069],
        ],
        0.0047,
        mat('cane', 0xe0c6a5),
      );
      for (const s of [-1, 1]) {
        disk(g, 0.031, 0.028, brass(), s * 0.019, 0.595, -0.069);
        ring(g, 0.025, 0.005, coal(), s * 0.019, 0.595, -0.051);
        wire(
          g,
          [
            [s * 0.066, 0, -0.068],
            [s * 0.066, 0.065, -0.068],
            [s * 0.012, 0.112, -0.068],
          ].map(([x, y, z]) => [x, y + 0.068, z]),
          0.002,
          coal(),
        );
        box(wgt, 0.013, 0.055, 0.022, metal(), s * 0.066, -0.058, -0.046);
      }
      const r = w * 0.371;
      cyl(wgt, r, r, 0.031, metal(0x576d6c), 0, -0.032, 0, 24);
      cyl(wgt, r + 0.006, r + 0.006, 0.005, brass(), 0, -0.008, 0, 24);
      cyl(wgt, 0.026, 0.033, 0.028, copper(), 0, -0.052, 0);
      const eye = disk(wgt, 0.022, 0.014, brass(), 0, -0.028, 0.064);
      nail(wgt, 0, -0.028, 0.075, 0.007);
      a.frame((dt, t) => {
        wgt.position.y = lift.position.y = top(q, u, t);
      });
    } else if (q.kind === 'key') {
      const pin = place(g);
      const cap = flat([0x95cabc, 0xefd8aa, 0xd77a5d, 0x84adca][q.i % 4], { roughness: 0.28 });
      cyl(g, 0.031, 0.042, h - 0.025, metal(0x78817b), 0, 0, -0.011, 14);
      box(pin, w, 0.021, 0.138, cap, 0, -0.021, 0, 0.2);
      box(pin, w, 0.006, 0.143, metal(0xb9974d), 0, -0.027, 0);
      disk(pin, 0.01, 0.018, brass(), 0, -0.018, 0.069);
      shadow(g, 0, 0.0007, 0, 0.211, 0.174);
      label(
        g,
        0,
        0.249 + 0.026 * sin(q.i),
        -0.049,
        ['DO', 'RE', 'MI', 'SO', 'LA', 'DO', 'RE', 'MI'][q.i],
        0.055,
        0.032,
        '#ebe0c5',
        '#31281f',
      );
      const l = glow(pin, 0, 0.001, 0, 0.239, 0.1);
      a.frame((dt, t) => {
        const k = Math.max(0, 1 - (t - (q.hit ?? -999)) * 3.36);
        pin.position.y = h - 0.012 * k;
        l.material.opacity = 0.04 + k * 0.84;
      });
    } else {
      box(g, w, 0.029, 0.223, wood(0xce8a55), 0, h - 0.029, -0.001, 0.242);
      box(g, w - 0.002, 0.007, 0.225, brass(), 0, h - 0.023, 0);
      for (const s of [-1, 1]) {
        const x = s * (w / 2 - 0.03);
        nail(g, x, h - 0.014, 0.114, 0.006);
        if (q.kind === 'platform') {
          box(g, 0.014, h - 0.027, 0.08, wood(), x, 0, -0.042, 0.199);
          box(g, 0.01, h - 0.028, 0.021, wood(0x804526), x, 0, 0.081, 0.199);
        } else
          wire(
            g,
            [
              [x, h - 0.114, -0.115],
              [x, h - 0.102, -0.091],
              [x, h - 0.037, 0.073],
            ],
            0.007,
            metal(),
          );
      }
    }
    if (!['key', 'wire'].includes(q.kind)) shadow(g, 0, 0.0009, -0.014, w * 1.488, 0.237, 0.7);
  }
}
export function lineCar(a) {
  const cap = mat('linen', 0xc34429),
    string = mat('linen', 0xeeb454);
  for (let i = 0; i < 6; i++) {
    const l = launch + (i * (jam - launch)) / 6,
      r = l + (jam - launch) / 6;
    const g = a.group(l),
      points = [];
    for (let j = 0; j <= 16; j++) {
      const u = l + ((r - l) * j) / 16;
      points.push([u - l, lineY(u) + 0.173, lineZ(u) - 0.004]);
    }
    wire(g, points, 0.0046, coal(), 16);
    wire(
      g,
      points.map(([x, y, z]) => [x, y + 0.017, z]),
      0.0021,
      string,
      16,
    );
  }
  for (const u of [launch, jam]) {
    const g = a.group(u);
    const h = lineY(u);
    const side = u === jam ? 1 : -1;
    box(g, 0.026, 0.361, 0.037, wood(), 0.144 * side, h, -0.082, 0.21);
    const turn = place(g, 0.144 * side, h + 0.163, -0.024);
    disk(turn, 0.042, 0.017, brass(), 0, 0, 0);
    ring(turn, 0.043, 0.006, metal(), 0, 0, 0.007);
    nail(turn, 0, 0, 0.013, 0.013);
    wire(
      turn,
      [
        [-0.151 * side, 0.01, 0.02],
        [0.033 * side, 0.01, 0.02],
        [0.014 * side, -0.035, 0.02],
        [0, -0.144, 0.028],
      ],
      0.004,
      coal(),
    );
    label(g, -0.017 * side, h + 0.265, -0.056, u === jam ? 'Nº 2' : 'Nº 1', 0.132, 0.066, '#832516', '#ffe7a8', 1);
    const peg = place(g, 0.131 * side, h + 0.093, 0.021);
    for (const s of [-1, 1])
      box(peg, 0.017, 0.122, 0.012, mat('cedar', 0xf8b978), 0.011 * s, -0.061, 0, 0.057).rotation.z = 0.164 * s;
    ring(peg, 0.009, 0.003, metal(), 0, 0, 0.009);
    peg.rotation.z = side * -0.739;
    a.frame((dt, t, x, dark, r) => {
      peg.visible = u === jam && !r.free;
    });
  }
  const cart = place(a.dynamic),
    wheels = [];
  for (const s of [-1, 1]) {
    const x = s * 0.097;
    wire(
      cart,
      [
        [x, 0.01, 0.036],
        [x, 0.116, 0],
        [x * 0.71, 0.177, -0.001],
      ],
      0.0033,
      brass(),
    );
    const wheel = place(cart, x * 0.66, 0.191, -0.004);
    disk(wheel, 0.017, 0.009, metal(), 0, 0, 0);
    disk(wheel, 0.015, 0.004, brass(), 0, 0, 0.007);
    nail(wheel, 0, 0, 0.012);
    wheels.push(wheel);
    box(cart, 0.01, 0.046, 0.096, wood(), s * 0.127, 0, 0.009);
  }
  box(cart, 0.264, 0.012, 0.12, wood(0xeebb85), 0, -0.012, 0, 0.193);
  box(cart, 0.261, 0.029, 0.014, cap, 0, -0.011, 0.058);
  box(cart, 0.259, 0.06, 0.014, wood(), 0, 0, -0.053);
  for (const x of [-0.123, 0.123]) nail(cart, x, 0.004, 0.068, 0.004);
  label(cart, 0, 0.002, 0.066, 'BREAKFAST', 0.122, 0.024, '#9c301c', '#fee69a', 1);
  // A passenger is hidden under an overturned eggshell.
  const hood = place(cart, 0.059, 0.022, 0);
  const shell = mesh(hood, new T.SphereGeometry(0.037, 20, 14, 0, 2 * PI, 0, PI * 0.46), mat('sail', 0xffedd5));
  shell.scale.y = 1.11;
  hood.rotation.z = 0.245;
  const rider = houseMouse(2);
  rider.group.scale.setScalar(0.572);
  rider.group.rotation.y = -1.3;
  box(cart, 0.081, 0.02, 0.064, mat('wool', 0xeca342), 0.061, 0, 0, 0.062);
  rider.group.position.set(0.059, 0.021, 0.008);
  cart.add(rider.group);
  a.frame((dt, t, x, dark, r) => {
    cart.position.set(r.car, lineY(r.car), lineZ(r.car));
    cart.rotation.z = 0.014 * cos(r.car) + 0.045 * sin(t * 5.6) * Math.min(1, abs(r.carspeed));
    for (const wheel of wheels) wheel.rotation.z = -r.car * 10;
    hood.visible = !r.passenger && !r.home;
    rider.group.visible = r.passenger && !r.home;
    if (rider.group.visible) rider.scurry(dt, 0, 0, 0);
  });
  return cart;
}

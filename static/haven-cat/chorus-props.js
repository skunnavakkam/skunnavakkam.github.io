import {
  T,
  tau,
  ground,
  at,
  round,
  bar,
  bead,
  loop,
  cyl,
  box,
  mesh,
  arc,
  turned,
  hinge,
  woodblock,
} from './chorus-art.js';
import { maskSet } from './chorus-tokens.js';
const { sin, cos, PI } = Math;
const { damp } = T.MathUtils;
function badge(g, m, x, y, z, w, h) {
  const sign = mesh(g, new T.PlaneGeometry(w, h), m.stage, x, y, z);
  sign.castShadow = false;
  return sign;
}
function bolt(g, m, i, r = 0.019) {
  const pin = cyl(g, r, r, 0.007, m.gem[i], 0, 0, 0, [4, 16, 3, 4][i]);
  if (i === 3) pin.rotation.y = PI / 4;
  loop(g, m.brass, 0, 0.004, 0, 0.988 * r, 0.0017, 12);
  return pin;
}
function scale(g, m, height = 0.069, z = 0.043, count = 4, spread = 0.044) {
  const all = Array.from({ length: count }, (_, i) => {
    const f = hinge(at((i - (count - 1) / 2) * spread, height, z, 0, g));
    const key = bolt(f, m, i % 4, 0.013);
    return [key, i];
  });
  return (row) => {
    for (const [key, i] of all) key.material = row & (1 << i) ? m.gem[i % 4] : m.nickel;
  };
}

// A wax phonograph, with a folding horn and a real spindle on two bearings.
function gram(g, m) {
  woodblock(g, m, 0.462, 0.305, m.jade);
  badge(g, m, 0, 0.035, 0.154, 0.143, 0.045);
  const drum = hinge(at(-0.044, 0.129, -0.008, 0, g));
  drum.rotation.z = PI / 2;
  for (const side of [-1, 1]) {
    round(g, -0.044 + side * 0.13, 0.099, -0.008, 0.022, 0.089, 0.091, m.cherry, 0.006);
    cyl(drum, 0.057, 0.057, 0.01, m.brass, 0, side * 0.12 - 0.005, 0, 24);
  }
  cyl(drum, 0.046, 0.046, 0.226, m.sable, 0, -0.113, 0, 28);
  for (let i = 0; i < 17; i++) loop(drum, m.nickel, 0, -0.112 + i * 0.013, 0, 0.046, 0.0013, 18);
  const crank = hinge(at(0.139, 0.134, -0.016, 0, g));
  bar(crank, [-0.06, 0, 0], [0.111, 0, 0], 0.006, m.brass);
  bar(crank, [0.111, 0, 0], [0.116, -0.057, 0], 0.006, m.brass);
  bar(crank, [0.115, -0.057, 0], [0.171, -0.057, 0], 0.011, m.ebony);
  const pipe = at(0.128, 0.057, -0.07, -0.359, g);
  turned(
    pipe,
    0,
    0,
    0,
    [
      [0.044, 0],
      [0.055, 0.012],
      [0.036, 0.024],
      [0.024, 0.035],
      [0.017, 0.043],
      [0.013, 0.113],
    ],
    m.brass,
    14,
  );
  arc(
    pipe,
    [
      [0, 0.098, 0],
      [0.004, 0.169, 0],
      [-0.016, 0.212, 0.038],
      [-0.084, 0.219, 0.086],
    ],
    0.014,
    m.copper,
  );
  const horn = at(-0.074, 0.215, 0.079, -0.879, pipe);
  horn.rotation.x = 1.081;
  turned(
    horn,
    0,
    0,
    0,
    [
      [0.012, 0],
      [0.021, 0.079],
      [0.047, 0.133],
      [0.103, 0.19],
      [0.162, 0.221],
      [0.171, 0.229],
      [0.161, 0.227],
      [0.102, 0.197],
      [0.044, 0.148],
      [0.014, 0.085],
      [0.012, 0],
    ],
    m.brass,
    28,
  );
  loop(horn, m.bronze, 0, 0.229, 0, 0.165, 0.0054, 28);
  cyl(horn, 0.024, 0.021, 0.005, m.ebony, 0, 0.083, 0, 18);
  for (let i = 0; i < 10; i++) {
    const q = at(0, 0, 0, (tau * i) / 10, horn);
    arc(
      q,
      [
        [0, 0.079, 0.022],
        [0, 0.133, 0.046],
        [0, 0.191, 0.104],
        [0, 0.222, 0.165],
      ],
      0.0026,
      m.bronze,
      8,
    );
  }
  const change = scale(g, m, 0.061, 0.112);
  return {
    height: 0.387,
    paint(p) {
      change(p.row);
    },
    tick(dt, t, p, wave) {
      drum.rotation.y += wave * dt * 24;
      crank.rotation.x += wave * dt * 19;
    },
  };
}

function musicBox(g, m) {
  woodblock(g, m, 0.348, 0.198);
  const lid = at(0, 0.064, -0.093, 0, g);
  lid.rotation.x = -0.241;
  round(lid, 0, 0.09, -0.004, 0.346, 0.184, 0.028, m.cherry, 0.014);
  badge(lid, m, 0, 0.094, 0.011, 0.291, 0.137);
  const cylinder = hinge(at(-0.074, 0.112, 0, 0, g));
  cylinder.rotation.z = PI / 2;
  cyl(cylinder, 0.039, 0.039, 0.115, m.brass, 0, -0.058, 0, 23);
  for (let i = 0; i < 6; i++) {
    loop(cylinder, m.bronze, 0, -0.053 + i * 0.021, 0, 0.039, 0.002, 18);
    const a = at(0, -0.05 + i * 0.018, 0, 2 * i, cylinder);
    box(a, 0.008, 0.012, 0.011, m.ivory, 0, 0, 0.044);
    bar(
      g,
      [0.042 + i * 0.014, 0.063, 0.071],
      [0.042 + i * 0.014, 0.117, -0.018],
      0.004,
      i % 2 ? m.tin : m.brass,
      true,
    );
  }
  arc(
    g,
    [
      [0.131, 0.089, 0],
      [0.19, 0.088, 0],
      [0.194, 0.137, 0],
      [0.232, 0.139, 0],
    ],
    0.005,
    m.brass,
    10,
  );
  bead(g, m.wine, 0.229, 0.14, 0, 0.016, 0.011, 0.012);
  return {
    height: 0.256,
    tick(dt, t, p, wave) {
      cylinder.rotation.y += wave * dt * 19;
    },
  };
}

function rocker(g, m, p) {
  woodblock(g, m, 0.276, 0.22, m.maple);
  const lever = hinge(at(0, 0.096, -0.028, 0, g));
  for (const sign of [-1, 1]) {
    bead(g, m.bronze, 0.09 * sign, 0.078, -0.028, 0.015, 0.041, 0.034);
    bar(lever, [0.07 * sign, 0, 0], [0.07 * sign, 0.073, 0.012], 0.006, m.brass);
    bar(lever, [0, 0, 0], [0.107 * sign, 0, 0], 0.009, m.nickel);
  }
  bar(lever, [-0.092, 0.073, 0.012], [0.092, 0.073, 0.012], 0.018, m.enamel[p.lane]);
  const change = scale(g, m, 0.06, 0.071);
  return {
    height: 0.208,
    paint(q) {
      change(q.row);
    },
    tick(dt, t, q) {
      lever.rotation.x = damp(lever.rotation.x, q.enabled ? 0.497 : -1, 14, dt);
    },
  };
}

function strip(g, m, p) {
  woodblock(g, m, 0.347, 0.205, m.felt);
  const row = hinge(at(0, 0.07, 0, 0, g));
  round(row, 0, 0.021, 0, 0.32, 0.036, 0.129, m.sable, 0.013);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.106;
    const bit = at(x, 0.039, 0, 0, row);
    bolt(bit, m, +p.pattern[i], 0.022);
    for (const side of [-1, 1])
      bar(row, [x - 0.043, 0.044, side * 0.041], [x + 0.042, 0.044, side * 0.041], 0.0014, m.brass);
  }
  for (let i = 0; i < 4; i++) box(row, 0.004, 0.043, 0.138, m.nickel, (i - 1.5) * 0.105, 0, 0);
  return {
    height: 0.169,
    tick(dt, t, q, wave) {
      row.rotation.x = damp(row.rotation.x, q.enabled ? -0.978 : 0, 12, dt);
      row.position.y = 0.072 + wave * 0.026 + (q.enabled ? 0.029 : 0);
    },
  };
}

function step(g, m, p) {
  const group = hinge(at(0, 0, 0, 0, g));
  ground(g, m, 0.833, 0.866);
  cyl(group, 0.333, 0.345, 0.021, m.ebony, 0, 0.001, 0, 28);
  cyl(group, 0.293, 0.294, 0.006, m.maple, 0, 0.022, 0, 28);
  for (const r of [0.31, 0.276, 0.234]) loop(group, m.brass, 0, 0.024, 0, r, 0.0037, 33);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    cyl(group, 0.008, 0.008, 0.008, m.bronze, 0.311 * cos(a), 0.024, 0.311 * sin(a), 9);
  }
  const ring = hinge(at(0, 0.027, 0, 0, group));
  const foot = bolt(ring, m, p.lane, 0.156);
  return {
    height: 0.05,
    tick(dt, t, q, wave, pos) {
      const here = Math.hypot(g.parent.position.x - pos.x, g.parent.position.z - pos.z) < 0.3;
      foot.material = q.enabled ? m.gem[q.lane] : m.enamel[q.lane];
      group.position.y = damp(group.position.y, here ? -0.012 : 0, 18, dt);
    },
  };
}

function glass(g, m, p) {
  woodblock(g, m, 0.345, 0.338, m.jade);
  const jar = hinge(at(0, 0.058, 0, 0, g));
  cyl(jar, 0.11, 0.113, 0.023, m.tin, 0, 0.003, 0, 22);
  const tint = new T.MeshStandardMaterial({
    color: 0xbaeee6,
    opacity: 0.19,
    transparent: true,
    depthWrite: false,
    roughness: 0.143,
    metalness: 0.025,
  });
  const pane = cyl(jar, 0.109, 0.104, 0.247, tint, 0, 0.031, 0, 24);
  pane.userData.ownsPaint = true;
  loop(jar, m.tin, 0, 0.278, 0, 0.109, 0.008, 24);
  for (let i = 0; i < 4; i++) {
    const end = 0.047 + i * 0.059;
    arc(
      jar,
      [
        [-0.028, end, 0.104],
        [0, end, 0.108],
        [0.041, end, 0.101],
      ],
      0.003,
      m.ivory,
      7,
    );
  }
  const water = hinge(at(0, 0.025, 0, 0, jar));
  cyl(water, 0.105, 0.101, 0.225, m.enamel[p.lane], 0, 0, 0, 23);
  loop(water, m.gem[p.lane], 0, 0.224, 0, 0.101, 0.003, 20);
  const holder = at(0, 0.046, 0.105, 0, jar);
  arc(
    holder,
    [
      [0.079, 0, -0.035],
      [0.125, 0.05, -0.063],
      [0.171, 0.078, -0.083],
      [0.177, 0.124, -0.082],
      [0.105, 0.15, -0.064],
    ],
    0.007,
    m.brass,
  );
  for (const sign of [-1, 1]) bar(g, [0.159 * sign, 0.054, 0.09], [0.197 * sign, 0.058, 0.09], 0.009, m.copper);
  return {
    height: 0.36,
    tick(dt, t, q, wave) {
      jar.rotation.z = wave * 0.129;
      water.scale.y = damp(water.scale.y, Math.max(0.001, q.depth * 0.25), 7.4, dt);
      water.visible = water.scale.y > 0.014;
    },
  };
}

function mallet(g, m) {
  woodblock(g, m, 0.491, 0.268, m.green);
  const rest = hinge(at(-0.115, 0.075, -0.038, -0.17, g));
  bar(rest, [-0.062, 0, 0], [0.276, 0, 0], 0.009, m.maple);
  bead(rest, m.brass, 0.241, 0, 0, 0.007, 0.015, 0.015);
  bead(rest, m.wool, 0.281, 0, 0, 0.034, 0.035, 0.034);
  const levels = Array.from({ length: 4 }, (_, i) => {
    const grp = hinge(at((i - 1.5) * 0.088, 0.069, 0.063, 0, g));
    cyl(grp, 0.017, 0.017, 0.079, m.enamel[i], 0, 0, 0, 11);
    return grp;
  });
  return {
    height: 0.155,
    paint(p) {
      levels.forEach((o, i) => (o.scale.y = 0.132 + p.row[i] * 0.25));
    },
    tick(dt, t, q, wave) {
      rest.rotation.z = wave * 0.193;
    },
  };
}

function bridge(g, m) {
  woodblock(g, m, 0.479, 0.194, m.maple);
  const strips = [];
  for (let i = 0; i < 5; i++) {
    const piece = hinge(at((i - 2) * 0.08, 0.067, -0.004, 0, g));
    round(piece, 0, 0.001, 0, 0.057, 0.008, 0.149, m.brass, 0.003);
    cyl(piece, 0.009, 0.011, 0.007, m.bronze, 0, 0.007, 0.053, 10);
    strips.push(piece);
  }
  return {
    height: 0.107,
    paint(p) {
      strips.forEach((v, i) => (v.rotation.x = p.row & (1 << i) ? 0.163 : 0));
    },
  };
}

function listener(g, m, p) {
  ground(g, m, 0.221, 0.221);
  cyl(g, 0.06, 0.069, 0.017, m.ebony, 0, 0.003, 0, 16);
  turned(
    g,
    0,
    0.013,
    0,
    [
      [0.043, 0],
      [0.049, 0.017],
      [0.041, 0.052],
      [0.064, 0.089],
      [0.057, 0.09],
      [0.036, 0.054],
      [0.029, 0.043],
      [0, 0.043],
    ],
    m.brass,
    20,
  );
  loop(g, m.bronze, 0, 0.104, 0, 0.06, 0.0035, 18);
  const beadOn = hinge(at(0, 0.072, 0, 0, g));
  bead(beadOn, m.gem[p.lane], 0, 0, 0, 0.024);
  return {
    height: 0.136,
    tick(dt, t, q) {
      const listening = q.sense();
      beadOn.position.y = damp(beadOn.position.y, listening ? 0.117 : 0.066, 9, dt);
    },
  };
}

function pouf(g, m, p) {
  ground(g, m, 0.598, 0.504);
  round(g, 0, 0.024, 0, 0.421, 0.038, 0.361, m.ebony, 0.012);
  round(g, 0, 0.048, 0, 0.389, 0.053, 0.331, m.rug, 0.018);
  for (const x of [-0.18, 0.18]) for (const z of [-0.14, 0.14]) bead(g, m.brass, x, 0.061, z, 0.011, 0.007, 0.011);
  const spot = hinge(at(0, 0.077, 0.114, 0, g));
  bolt(spot, m, p.lane, 0.022);
  return {
    height: 0.095,
    paint(q) {
      spot.visible = !q.enabled;
    },
  };
}

export const props = { gram, musicBox, rocker, strip, step, glass, mallet, bridge, listener, pouf, ...maskSet };

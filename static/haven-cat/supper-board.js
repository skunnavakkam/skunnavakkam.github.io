import { THREE as T, cyl } from './engine.js';
import { at, arc, turned } from './details.js';
import { makeCritter } from './critter.js';
import {
  bar,
  rounded,
  shade,
  napkin,
  ring,
  leaf,
  plate,
  apple,
  handles,
  spoon,
  orb,
  wedge,
  smoke,
  scatter,
  tau,
} from './supper-ware.js';

const { sin, cos } = Math;
const damp = T.MathUtils.damp;

const guests = {
  Quorum: [1.34, [1.758, 1.542, 1.322], 'berry'],
  Pip: [0.871, [2.72, 2.625, 2.424], 'teal'],
  Dot: [0.959, [1.196, 1.38, 1.62], 'gold'],
};

function guest(g, m, kind) {
  const [size, tint, dye] = guests[kind];
  const rat = makeCritter('rat');
  rat.mesh.material.color.setRGB(...tint);
  rat.group.scale.setScalar(size);
  rat.group.name = kind;
  g.add(rat.group);
  shade(g, m, size * 0.199, size * 0.372, 0.004, 0, -0.006);
  const shawl = at(0, 0.002, 0.011, 0, rat.mesh.skeleton.bones[1]);
  const tie = ring(shawl, m[dye], 0, 0, 0, 0.0121, 0.0028);
  tie.scale.set(1, 1, 0.816);
  tie.rotation.x = 1.89;
  orb(shawl, m[dye], -0.011, 0.008, 0, 0.004, 0.003, 0.004, 8);
  for (const sign of [-1, 1]) {
    const sash = orb(shawl, m[dye], -0.012 + sign * 0.003, 0.01, -0.006, 0.003, 0.002, 0.008, 8);
    sash.rotation.y = sign * 0.531;
  }
  rat.update(size * 4.1, 0, 0, false);
  let init = true;
  return {
    height: 0.097 * size,
    tick(dt, t, p, u, h, pos) {
      rat.group.position.y = u * 0.008;
      const heading =
        Math.atan2(pos.x - g.parent.position.x, pos.z - g.parent.position.z) -
        g.parent.rotation.y +
        0.054 * sin(t * 2.3 + size * 12);
      const delta = heading - rat.group.rotation.y;
      rat.group.rotation.y += Math.atan2(sin(delta), cos(delta)) * (init ? 1 : 1 - Math.exp(-3.11 * dt));
      init = false;
      rat.update(dt, 0, 0, false);
    },
    dispose() {
      rat.mesh.skeleton.dispose();
      rat.mesh.material.dispose();
    },
  };
}

function custard(g, m, initial) {
  napkin(g, m, 0.568, 0.387);
  const dish = plate(g, m, 0.174, -0.04, 0.006, -0.009, m.teal);
  const cup = at(0, 0, 0, 0.31, dish);
  turned(
    cup,
    0,
    0,
    0,
    [
      [0, 0],
      [0.064, 0],
      [0.075, 0.017],
      [0.088, 0.127],
      [0.089, 0.14],
      [0.073, 0.14],
      [0.069, 0.126],
      [0, 0.115],
    ],
    m.copper,
    19,
  );
  for (const a of [0.013, 0.106, 0.136]) ring(cup, m.foil, 0, a, 0, 0.075 + 0.091 * a, 0.0038);
  for (let i = 0; i < 12; i++) {
    const s = at(0, 0, 0, (i * tau) / 12, cup);
    for (let j = 0; j < 2; j++) orb(s, m.dark, 0, 0.042 + 0.035 * j, 0.078 + 0.004 * j, 0.011, 0.013, 0.003, 8);
  }
  const pie = cyl(cup, 0.077, 0.071, 0.015, m.milk, 0, 0.129, 0, 24);
  for (const i of [-1, 0, 1]) orb(cup, m.jam, 0.027 * i, 0.145, -0.021 * cos(i * 2), 0.022, 0.014, 0.024);
  leaf(cup, m, 0.022, 0.158, -0.029, 0.676, 1.78);
  spoon(g, m, 0.177, 0.026, 0, 1.18, 0.13);
  scatter(g, m, 0.203, 0.012, 8);
  if (initial.cheese) {
    wedge(g, m, 0.124, 0.015, 0.088, 0.093, 0.009, 0.036, 1.32, 0.86);
  }
  return {
    loose: [pie],
    height: 0.147,
    tick(dt, t, p, u) {
      pie.position.y = 0.136 + u * 0.008;
    },
  };
}

function wire(g, m) {
  napkin(g, m, 0.79, 0.466);
  const slab = at(0, 0.007, 0, 0, g);
  rounded(slab, 0, 0.024, 0, 0.711, 0.048, 0.347, m.dark, 0.018);
  rounded(slab, 0, 0.045, 0, 0.693, 0.019, 0.328, m.grain, 0.008);
  for (let i = 0; i < 8; i++) {
    const x = 0.0665 * (i - 3.5);
    const a = at(x, 0.057, 0, 0.013 * sin(i * 5), slab);
    rounded(a, 0, 0.044, 0, 0.062, 0.088, 0.134, i < 2 ? m.heel : m.cheese, 0.008);
    for (let j = 0; j < 3; j++) {
      const r = 0.005 + 0.002 * (1 + sin(5 * i + j));
      orb(
        a,
        i < 2 ? m.umber : m.syrup,
        0.013 * sin(i * 6 + j * 0.6),
        0.088,
        0.04 * cos(j * 5 + i),
        r,
        0.0015,
        r,
        7,
      );
    }
    if (i % 3 !== 0)
      orb(a, i < 2 ? m.umber : m.syrup, 0.006, 0.034 + 0.014 * sin(i), 0.067, 0.012, 0.01, 0.002, 9);
  }
  for (let i = 0; i < 7; i++)
    bar(slab, [(i - 3) * 0.0665, 0.055, -0.13], [(i - 3) * 0.0665, 0.055, 0.136], 0.0027, m.umber);
  const cutter = at(0, 0, 0, 0, slab);
  for (const s of [-1, 1]) {
    rounded(cutter, 0, 0.063, s * 0.111, 0.044, 0.017, 0.046, m.iron, 0.005);
    bar(cutter, [0, 0.07, s * 0.113], [0, 0.195, s * 0.113], 0.0064, m.copper);
  }
  bar(cutter, [0, 0.189, -0.114], [0, 0.189, 0.114], 0.019, m.teal);
  for (const s of [-1, 1]) bar(cutter, [0, 0.19, s * 0.11], [0, 0.19, s * 0.089], 0.0195, m.foil);
  bar(cutter, [0, 0.15, -0.11], [0, 0.15, 0.11], 0.002, m.silver);
  scatter(slab, m, 0.159, 0.062, 8);
  let init = true;
  return {
    loose: [cutter],
    height: 0.181,
    tick(dt, t, p, u) {
      cutter.position.x = damp(cutter.position.x, (p.cut - 4) * 0.0665, init ? 100000 : 15, dt);
      cutter.position.y = 0.021 * u;
      init = false;
    },
  };
}

function stack(g, m) {
  napkin(g, m, 0.667, 0.614);
  cyl(g, 0.22, 0.245, 0.042, m.dark, 0, 0.008, 0, 22);
  cyl(g, 0.212, 0.211, 0.019, m.grain, 0, 0.05, 0, 22);
  ring(g, m.foil, 0, 0.049, 0, 0.219, 0.005);
  const grips = handles(g, m, 4, 0.276, 0.052, 2);
  const pieces = Array.from({ length: 5 }, (_, i) => at(0, 0.104, 0.0, 0.13 * i, g));
  for (const [i, paint] of [m.bark, m.skin, m.cheese, m.pear, m.herb].entries()) {
    const h = pieces[i];
    if (i === 4) {
      for (let j = 0; j < 5; j++)
        leaf(
          h,
          m,
          0.064 * sin((j * tau) / 5),
          0.006,
          0.064 * cos((j * tau) / 5),
          1.48,
          (j * tau) / 5,
          j % 2 ? m.herb : m.mint,
        );
      cyl(h, 0.091, 0.093, 0.021, m.herb, 0, -0.011, 0, 14);
    } else {
      rounded(h, 0, 0, 0, 0.219, 0.041, 0.182, paint, 0.014);
      if (i !== 2) rounded(h, 0, 0.018, 0, 0.201, 0.012, 0.163, i === 0 ? m.oat : m.fruit, 0.005);
      if (i === 2) for (const s of [-1, 1]) orb(h, m.syrup, 0.051 * s, 0.019, 0.031 * s, 0.018, 0.004, 0.013);
    }
  }
  scatter(g, m, 0.182, 0.078, 7);
  let init = true;
  return {
    loose: [...grips, ...pieces],
    height: 0.219,
    tick(dt, t, p, u, h) {
      for (let i = 0; i < 5; i++) {
        const layer = pieces[i],
          level = 4 - p.stack.indexOf(String(i));
        layer.position.y = damp(layer.position.y, 0.095 + 0.0445 * level, init ? 100000 : 14, dt);
        layer.position.x = u * 0.045 * (level % 2 ? 1 : -1);
        layer.rotation.z = u * (level % 2 ? -0.24 : 0.24);
        if (i < 4) grips[i].material = h === i ? m.gold : m.teal;
      }
      init = false;
    },
  };
}
function speck(g, m) {
  const dish = plate(g, m, 0.139, 0, 0, 0, m.teal);
  rounded(dish, 0, 0.018, 0, 0.152, 0.035, 0.147, m.heel, 0.012);
  leaf(dish, m, 0.012, 0.049, 0.038, 0.869, -2);
  wedge(dish, m, -0.023, 0.037, -0.016, 0.083, 0, 0.018, 2.69, 1.592);
  scatter(dish, m, 0.121, 0.008, 12);
  apple(g, m, 0.181, 0.006, -0.048, 0.821, true);
  shade(g, m, 0.188, 0.16, 0.003, 0.184, -0.043);
  return { height: 0.092 };
}

function quilt(g, m, kind) {
  const small = kind === 'pocket';
  napkin(g, m, 0.598, 0.366, m.flannel);
  rounded(g, 0, 0.033, 0, 0.429, 0.061, 0.277, m.flannel, 0.028);
  rounded(g, 0, 0.063, -0.046, 0.433, 0.042, 0.18, m.cloth, 0.019);
  for (const s of [-1, 1]) {
    rounded(g, s * 0.19, 0.08, 0, 0.088, 0.067, 0.297, m.flannel, 0.032);
    for (let j = 0; j < 4; j++) orb(g, m.foil, s * 0.19, 0.114, -0.088 + j * 0.058, 0.007, 0.004, 0.008, 7);
  }
  if (small) {
    wedge(g, m, -0.09, 0.086, 0.057, 0.136, 0, 0.04, 1.16, 0.912);
    return { height: 0.12 };
  }
  if (kind === 'spoon') {
    const c = spoon(g, m, -0.021, 0.106, -0.016, 1.21, 1.159);
    c.rotation.x = -0.087;
    return {
      loose: [c],
      height: 0.148,
      tick(dt, t, p, u) {
        c.rotation.z = u * 0.22;
      },
    };
  }
  if (kind === 'pad') {
    const pad = at(0, 0.084, 0.01, 0, g);
    rounded(pad, 0, 0.019, 0, 0.259, 0.036, 0.164, m.copper, 0.012);
    for (let j = 0; j < 3; j++)
      bar(pad, [-0.091, 0.036, -0.053 + 0.053 * j], [0.091, 0.036, -0.053 + 0.053 * j], 0.007, m.foil);
    rounded(pad, 0, 0.048, 0, 0.064, 0.026, 0.138, m.teal, 0.012);
    const steam = smoke(g, m, 0, 0.146, 0, 0.092);
    return {
      loose: [pad],
      height: 0.149,
      tick(dt, t, p, u) {
        pad.position.y = 0.084 + 0.025 * u;
        steam(t);
      },
    };
  }
  const parcel = at(0, 0.137, -0.024, 0, g);
  rounded(parcel, 0, 0.003, 0, 0.226, 0.062, 0.14, m.cheese, 0.016);
  rounded(parcel, 0, 0.029, 0, 0.241, 0.031, 0.154, m.toast, 0.011);
  rounded(parcel, 0, -0.026, 0, 0.241, 0.031, 0.154, m.toast, 0.011);
  const dots = [];
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 8; j++) {
      const dot = orb(g, m.foil, 0.029 * (j - 3.5), 0.112 + i * 0.065, 0.064, 0.01, 0.012, 0.009);
      dots.push(dot);
    }
  const steam = smoke(g, m, 0, 0.177, 0, 0.095);
  return {
    loose: [parcel, ...dots],
    height: 0.161,
    tick(dt, t, p, u) {
      parcel.rotation.z = 0.38 * u;
      parcel.position.y = 0.137 + 0.057 * u;
      for (let i = 0; i < 16; i++) dots[i].material = i % 8 < (i < 8 ? p.low : p.high) ? m.bark : m.foil;
      steam(t, (p.low + p.high) / 12);
    },
  };
}

function grater(g, m) {
  napkin(g, m, 0.664, 0.633, m.gingham);
  cyl(g, 0.223, 0.245, 0.048, m.teal, 0, 0.008, 0, 28);
  ring(g, m.foil, 0, 0.059, 0, 0.221, 0.009);
  const grips = handles(g, m, 2, 0.292, 0.052, 2);
  const strips = [];
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9;
    const obj = at(0, 0.069, 0, a, g);
    const curl = wedge(obj, m.cheese, 0, 0, 0, 0.204, 0.113, 0.061, 0, tau / 9 - 0.082);
    const mark = bar(obj, [0, 0.066, 0.142], [0, 0.066, 0.181], 0.004, m.dark);
    for (let j = 0; j <= i; j++)
      orb(obj, m.cream, ((j % 3) - 1) * 0.016, 0.009, 0.153 + Math.floor(j / 3) * 0.016, 0.004, 0.003, 0.004, 6);
    strips.push({ curl, mark, obj });
  }
  cyl(g, 0.092, 0.103, 0.097, m.copper, 0, 0.065, 0, 22);
  const pin = at(0, 0.17, 0, 0, g);
  bar(pin, [0, 0, 0], [0, 0, 0.205], 0.012, m.silver);
  cyl(pin, 0.049, 0.047, 0.03, m.iron, 0, 0, 0, 16);
  rounded(pin, 0, 0, 0.194, 0.063, 0.026, 0.041, m.red, 0.01);
  const gear = ring(pin, m.foil, 0, 0.028, 0, 0.045, 0.006);
  const run = Array.from({ length: 7 }, (_, i) =>
    arc(
      g,
      [
        [-0.026, 0.193 + i * 0.006, 0.001],
        [0.011, 0.209 + i * 0.006, -0.021],
        [0.019, 0.193 + i * 0.006, 0.018],
      ],
      0.004,
      m.cheese,
      7,
    ),
  );
  let init = true;
  return {
    loose: [...grips, ...strips.map((v) => v.obj), pin, ...run],
    height: 0.183,
    tick(dt, t, p, u, h) {
      const da = (p.head * tau) / 9 - pin.rotation.y;
      pin.rotation.y += Math.atan2(sin(da), cos(da)) * (init ? 1 : 1 - Math.exp(-dt * 14.23));
      gear.position.y = 0.028 + 0.006 * u;
      let count = 0;
      for (let i = 0; i < 9; i++) {
        const { curl, mark } = strips[i];
        curl.visible = mark.visible = !(p.mask & (1 << i));
        curl.material = p.wax & (1 << i) ? m.teal : m.cheese;
        if (!curl.visible) count++;
      }
      run.forEach((o, i) => {
        o.visible = i < count;
        o.rotation.y = i * 1.618;
      });
      grips.forEach((o, i) => {
        o.material = h === i ? m.gold : m.iron;
      });
      init = false;
    },
  };
}

function rind(g, m, kind) {
  if (kind === 'scrap') {
    shade(g, m, 0.271, 0.222);
    for (const s of [-1, 1]) wedge(g, m.teal, 0.084 * s, 0.005, 0, 0.064, 0.032, 0.025, 0.885 * s, 1.12);
    scatter(g, m, 0.107, 0.01, 8, 2, m.teal);
  } else {
    const b = plate(g, m, 0.162, 0, 0.006, 0, m.cream);
    wedge(b, m, 0.041, 0.002, 0.035, 0.138, 0, 0.068, 4.47, 1.09);
    arc(
      b,
      [
        [-0.089, 0.033, 0.063],
        [0, 0.036, 0.08],
        [0.101, 0.024, 0.011],
        [0.059, 0.005, -0.062],
      ],
      0.009,
      m.heel,
      12,
    );
    scatter(b, m, 0.122, 0.008);
  }
  return { height: 0.072 };
}
export const boards = {
  offer: custard,
  wire,
  layers: stack,
  speck,
  grater,
  ...Object.fromEntries(['spoon', 'pad', 'parcel', 'pocket'].map((name) => [name, (g, m) => quilt(g, m, name)])),
  ...Object.fromEntries(['rind', 'scrap'].map((name) => [name, (g, m) => rind(g, m, name)])),
  ...Object.fromEntries(Object.keys(guests).map((name) => [name, (g, m) => guest(g, m, name)])),
};

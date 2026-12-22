import { THREE as T, cyl } from './engine.js';
import { at, arc, turned } from './details.js';
import {
  bar,
  enamel,
  handles,
  leaf,
  napkin,
  orb,
  plate,
  ring,
  rounded,
  scatter,
  shade,
  smoke,
  spoon,
  tau,
  wedge,
} from './supper-ware.js';

import { braid } from './supper-fire.js';
const { PI, sin, cos } = Math;
const damp = T.MathUtils.damp;

function brace(g, m) {
  shade(g, m, 0.498, 0.451, 0.004);
  const wheel = at(0, 0.035, 0, 0, g);
  cyl(g, 0.147, 0.161, 0.033, m.dark, 0, 0.005, 0, 14);
  for (let i = 0; i < 6; i++) {
    const h = at(0, 0.012, 0, (i * tau) / 6, wheel);
    bar(h, [0, 0, 0.034], [0, 0, 0.152], 0.009, m.copper);
    cyl(h, 0.009, 0.01, 0.034, m.foil, 0, 0.005, 0.147, 7);
  }
  ring(wheel, m.foil, 0, 0.013, 0, 0.153, 0.014, 18);
  cyl(wheel, 0.042, 0.064, 0.049, m.iron, 0, 0.018, 0, 12);
  cyl(wheel, 0.026, 0.019, 0.022, m.foil, 0, 0.067, 0, 7);
  arc(
    wheel,
    [
      [0, 0.05, 0],
      [0.104, 0.082, 0.029],
      [0.22, 0.076, 0.09],
    ],
    0.007,
    m.silver,
  );
  rounded(wheel, 0.22, 0.086, 0.094, 0.08, 0.038, 0.071, m.teal, 0.011);
  enamel(wheel);
  return {
    height: 0.092,
    loose: [wheel],
    tick(dt, t, p, u) {
      wheel.rotation.y = u * 0.785;
    },
  };
}
function mould(g, m) {
  const tray = plate(g, m, 0.145, 0, 0, 0, m.teal);
  rounded(tray, 0, 0.025, 0, 0.149, 0.049, 0.104, m.cream, 0.017);
  for (let i = 0; i < 7; i++)
    bar(tray, [-0.048 + i * 0.016, 0.05, -0.027], [-0.048 + i * 0.016, 0.05, 0.027], 0.0026, m.syrup);
  arc(
    tray,
    [
      [-0.039, 0.052, 0],
      [-0.03, 0.034, 0.053],
      [0.033, 0.016, 0.071],
    ],
    0.007,
    m.syrup,
    9,
  );
  return { height: 0.074 };
}

function butter(g, m) {
  napkin(g, m, 0.762, 0.756, m.flannel);
  cyl(g, 0.162, 0.201, 0.049, m.iron, 0, 0.009, 0, 20);
  cyl(g, 0.053, 0.078, 0.081, m.foil, 0, 0.028, 0, 20);
  const beam = at(0, 0.111, 0, 0, g);
  cyl(beam, 0.266, 0.238, 0.024, m.grain, 0, 0, 0, 30);
  for (let i = 0; i < 6; i++) {
    const a = at(0, 0.024, 0, (i * tau) / 6, beam);
    wedge(a, i === 0 ? m.herb : i === 3 ? m.red : i < 3 ? m.foil : m.blue, 0, 0, 0, 0.255, 0.151, 0.008, 0, 0.862);
    bar(a, [0, 0.001, 0.022], [0, 0.001, 0.196], 0.004, m.dark);
    if (!i) leaf(a, m, 0, 0.006, 0.272, 1.163, 0.12);
  }
  cyl(beam, 0.042, 0.063, 0.042, m.teal, 0, 0.024, 0, 12);
  orb(beam, m.foil, 0, 0.077, 0, 0.025, 0.027, 0.025);
  enamel(beam);
  const cups = [];
  for (let i = 0; i < 6; i++) {
    const idx = [1, 2, 3, 4, 5, 7][i];
    const b = at(0, 0.049, 0, 0, beam);
    cyl(b, 0.069, 0.056, 0.032, m.copper, 0, 0, 0, 15);
    const thickness = 0.025 + 0.0077 * idx;
    cyl(b, 0.049, 0.062, thickness, m.milk, 0, 0.028, 0, 17);
    for (let j = 0; j < idx; j++)
      orb(
        b,
        m.syrup,
        0.031 * sin((tau * j) / idx),
        0.028 + thickness,
        0.031 * cos((tau * j) / idx),
        0.006,
        0.002,
        0.006,
        6,
      );
    const rim = ring(b, m.foil, 0, 0.031, 0, 0.066, 0.005, 16);
    enamel(b, [rim]);
    cups.push({ b, rim, idx });
  }
  let newPan = true;
  return {
    height: 0.216,
    loose: [beam],
    tick(dt, t, p, u, hover) {
      const [x, z] = p.lean;
      beam.rotation.x = damp(beam.rotation.x, x * 0.0093, 12, dt);
      beam.rotation.z = damp(beam.rotation.z, -z * 0.015, 12, dt);
      for (const { b, rim, idx } of cups) {
        const pos = p.layout.indexOf(String(idx)),
          a = (pos * tau) / 6;
        b.position.x = damp(b.position.x, 0.188 * sin(a), newPan ? 100000 : 12, dt);
        b.position.z = damp(b.position.z, 0.188 * cos(a), newPan ? 100000 : 12, dt);
        b.position.y = damp(
          b.position.y,
          0.034 + (p.pick === pos + 1 ? 0.072 : hover === pos ? 0.003 : 0) + u * 0.017,
          14,
          dt,
        );
        rim.material = hover === pos || p.pick === pos + 1 ? m.bright : m.foil;
      }
      newPan = false;
    },
  };
}

function iron(g, m) {
  shade(g, m, 0.749, 0.713, 0.004);
  cyl(g, 0.245, 0.278, 0.036, m.iron, 0, 0.009, 0, 22);
  for (let i = 0; i < 3; i++) {
    const a = at(0, 0.043, 0, (i * tau) / 3, g);
    wedge(a, [m.syrup, m.heel, m.ink][i], 0, 0, 0, 0.257, 0.033, 0.018, 0, tau / 3 - 0.213);
    orb(a, i === 0 ? m.bright : i === 1 ? m.copper : m.teal, 0, 0.018, 0.245, 0.078, 0.026, 0.028);
  }
  const grips = handles(g, m, 3, 0.328, 0.07, 1);
  const pan = at(0, 0.079, 0, 0, g);
  cyl(pan, 0.231, 0.219, 0.026, m.iron, 0, 0, 0, 28);
  ring(pan, m.copper, 0, 0.034, 0, 0.228, 0.006, 27);
  const dishes = [];
  for (let i = 0; i < 3; i++) {
    const h = at(0, 0.034, 0, (i * tau) / 3, pan);
    const dish = wedge(h, [m.toast, m.skin, m.cheese][i], 0, 0, 0, 0.194, 0.026, 0.033, 0, tau / 3 - 0.084);
    if (i === 1) {
      for (let j = 0; j < 3; j++)
        orb(h, m.fruit, 0.037 * (j - 1), 0.037, 0.096 + 0.013 * j, 0.029, 0.011, 0.053).rotation.y = 0.36;
    } else if (i === 2) {
      leaf(h, m, -0.022, 0.044, 0.123, 0.785, -0.772);
      orb(h, m.syrup, 0.041, 0.032, 0.097, 0.023, 0.007, 0.017);
    } else {
      for (let j = 0; j < 3; j++)
        rounded(h, 0.047 * (j - 1), 0.041, 0.123, 0.018, 0.012, 0.083, m.oat, 0.006).rotation.y = 0.31;
    }
    const lamps = [];
    for (let j = 0; j < 8; j++) {
      const k = at(0, 0, 0, (j - 3.5) * 0.209, h);
      lamps.push(orb(k, m.dark, 0, 0.007, 0.209, 0.015, 0.009, 0.013, 7));
    }
    const f = smoke(h, m, 0, 0.054, 0.127, 0.094);
    dishes.push({ dish, lamps, f, raw: dish.material });
  }
  let init = true;
  return {
    height: 0.147,
    loose: [pan, ...grips],
    tick(dt, t, p, u, hover) {
      const turn = (-p.face * tau) / 3 - pan.rotation.y;
      pan.rotation.y += Math.atan2(sin(turn), cos(turn)) * (init ? 1 : 1 - Math.exp(-10 * dt));
      pan.position.y = 0.079 + u * 0.037;
      init = false;
      for (let i = 0; i < 3; i++) {
        const { lamps, dish, f, raw } = dishes[i];
        const n = p.levels[i];
        dish.material = n === 8 ? m.char : raw;
        f(t, 0.26 * n);
        for (let j = 0; j < 8; j++) lamps[j].material = j < n ? m.bright : m.dark;
        grips[i].material = hover === i ? m.bright : i === 0 ? m.dark : m.foil;
      }
    },
  };
}
function platter(g, m, p) {
  napkin(g, m, 0.634, 0.39);
  const b = plate(g, m, 0.173, -0.05, 0.006, 0, m.teal);
  spoon(g, m, 0.175, 0.031, 0, 0.961, 0.209);
  scatter(b, m, 0.087, 0.005, 9);
  if (p.style === 1 || p.style === 3) orb(b, m.cheese, 0.023, 0.004, 0.062, 0.025, 0.012, 0.044);
  if (p.style === 2 || p.style === 3) wedge(b, m.cheese, -0.011, 0.005, -0.037, 0.079, 0, 0.031, 1.672, 0.72);
  if (!p.style || p.style === 3) leaf(b, m, -0.032, 0.019, -0.044, 0.756, -1.19);
  return { height: 0.066 };
}

export function tilt(g, m, initial) {
  const { capacity, index } = initial;
  const color = [m.teal, m.blue, m.cream, m.copper][index];
  const height = 0.105 + 0.011 * capacity,
    width = 0.077 + 0.0053 * capacity;
  napkin(g, m, 0.409, 0.402, index % 2 ? m.flannel : m.gingham);
  const cup = at(0, 0.011, 0, 0, g);
  shade(g, m, width * 2.6, width * 2.43, 0.009);
  turned(
    cup,
    0,
    0,
    0,
    [
      [0, 0.001],
      [width * 0.69, 0.001],
      [width, 0.023],
      [width * 0.967, height],
      [width * 0.92, height],
      [width * 0.867, 0.019],
      [0, 0.008],
    ],
    color,
    23,
  );
  for (const y of [height, 0.027]) ring(cup, m.foil, 0, y, 0, width * (y > 0.03 ? 0.956 : 0.99), 0.0038);
  arc(
    cup,
    [
      [width * 0.93, height * 0.84, 0],
      [width * 1.49, height * 0.9, 0],
      [width * 1.51, height * 0.54, 0],
      [width * 0.88, height * 0.272, 0],
    ],
    0.011,
    m.silver,
  );
  if (index !== 3) wedge(cup, color, 0, height - 0.019, 0, width * 1.277, width * 0.929, 0.022, PI * 1.5, 0.421);
  const marks = Array.from({ length: capacity }, (_, i) => {
    const a = at(0, 0, 0, 0.013, cup);
    const y = 0.024 + ((height - 0.036) * (i + 0.5)) / capacity;
    const face = rounded(a, 0, y, width * 0.985, 0.034, 0.006, 0.01, m.dark, 0.002);
    return face;
  });
  const liquid = cyl(cup, width * 0.92, width * 0.913, 0.007, m.milk, 0, 0.012, 0, 20);
  const bubble = orb(cup, m.syrup, -0.026, 0.024, 0.023, 0.021, 0.009, 0.019);
  enamel(cup, [...marks, liquid, bubble]);
  const hover = ring(g, m.foil, 0, 0.016, 0, width * 1.1, 0.0065);
  return {
    height: height + 0.025,
    loose: [cup, hover],
    tick(dt, t, p, u) {
      for (let i = 0; i < marks.length; i++) marks[i].material = p.amount > i ? m.bright : m.ink;
      bubble.visible = liquid.visible = p.amount > 0;
      liquid.position.y = 0.014 + ((height - 0.021) * p.amount) / capacity;
      bubble.position.y = liquid.position.y + 0.004 + 0.004 * sin(t * 3.765);
      cup.position.y = damp(cup.position.y, 0.015 + (p.held ? 0.041 : 0), 16, dt);
      cup.rotation.z = damp(cup.rotation.z, p.held ? 0.183 : -u * 0.124, 16, dt);
      hover.visible = p.held;
    },
  };
}
function roller(g, m) {
  napkin(g, m, 0.62, 0.281);
  bar(g, [-0.263, 0.037, 0], [0.263, 0.037, 0], 0.025, m.teal);
  const shaft = bar(g, [-0.163, 0.061, 0], [0.163, 0.061, 0], 0.061, m.grain);
  for (const s of [-1, 1]) bar(g, [s * 0.16, 0.06, 0], [s * 0.17, 0.06, 0], 0.061, m.copper);
  scatter(g, m, 0.137, 0.014, 17, 0, m.flour);
  return {
    height: 0.109,
    loose: [shaft],
    tick(dt, t, p, u) {
      shaft.position.z = 0.053 * u;
    },
  };
}
function loom(g, m) {
  napkin(g, m, 0.83, 0.683, m.flannel);
  rounded(g, 0, 0.029, 0, 0.698, 0.041, 0.483, m.oak, 0.015);
  rounded(g, 0, 0.051, 0, 0.663, 0.018, 0.424, m.grain, 0.007);
  for (let i = 0; i < 7; i++)
    for (const s of [-1, 1])
      bar(g, [0.089 * (i - 3), 0.059, 0.154 * s], [0.089 * (i - 3), 0.059, 0.194 * s], 0.003, m.dark);
  const grips = handles(g, m, 2, 0.288, 0.062, 1);
  const frame = at(0, 0.102, 0, 0, g);
  let prior;
  function make(p) {
    const key = p.length + '·' + p.code;
    if (prior === key) return;
    prior = key;
    for (const c of frame.children) c.geometry.dispose();
    frame.clear();
    const { over } = braid(p.code, p.length);
    const lanes = [0, 1, 2],
      colors = [m.skin, m.cheese, m.herb];
    const strips = lanes.map((j) => [[-0.293, 0, 0.094 * (1 - j)]]);
    for (let i = 0; i < 6; i++) {
      const x = 0.089 * (i - 3);
      const upper = over[i]?.[0],
        lower = over[i]?.[1];
      const next = lanes.slice();
      if (over[i]) [next[upper], next[lower]] = [lanes[lower], lanes[upper]];
      for (let j = 0; j < 3; j++) {
        const z0 = 0.094 * (1 - lanes[j]),
          z1 = 0.094 * (1 - next[j]);
        strips[j].push([x, 0, z0], [x + 0.0445, j === upper ? 0.032 : j === lower ? -0.017 : 0, (z0 + z1) * 0.5]);
        lanes[j] = next[j];
      }
    }
    for (let j = 0; j < 3; j++) {
      strips[j].push([0.279, 0, (1 - lanes[j]) * 0.094]);
      arc(frame, strips[j], 0.023, colors[j], 56);
    }
  }
  return {
    height: 0.131,
    loose: [frame, ...grips],
    paint: make,
    tick(dt, t, p, u, hover) {
      grips.forEach((o, i) => {
        o.material = i === hover ? m.gold : m.teal;
      });
      frame.position.y = 0.102 + u * 0.029;
    },
  };
}
export const tools = { brace, mould, butter, iron, platter, tilt, loom, roller };

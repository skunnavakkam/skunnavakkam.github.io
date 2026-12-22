import { THREE as T, cyl } from './engine.js';
import { at, arc } from './details.js';
import {
  apple,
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
const { PI, sin, cos } = Math;
const damp = T.MathUtils.damp;

function tart(g, m, p) {
  napkin(g, m, 0.842, 0.831, m.gingham);
  cyl(g, 0.354, 0.36, 0.032, m.teal, 0, 0.009, 0, 36);
  ring(g, m.foil, 0, 0.039, 0, 0.35, 0.005, 36);
  const stops = [];
  for (let i = 0; i < 12; i++) {
    const a = at(0, 0.047, 0, (i * tau) / 12, g);
    const bite = at(0, 0, 0, PI / 12, a);
    wedge(bite, m.bark, 0, 0, 0, 0.302, 0.036, 0.031, 0, 0.461);
    wedge(bite, m.oat, 0, 0.029, 0, 0.288, 0.042, 0.033, 0, 0.44);
    let color = [m.skin, m.syrup, m.cheese, m.heel][Number(p.ring[i])];
    if (p.ring[i] === '0') {
      for (const j of [-1, 0, 1]) orb(bite, color, 0.013 * j, 0.073, 0.162 + 0.025 * j, 0.039, 0.012, 0.019);
      leaf(bite, m, 0.017, 0.083, 0.209, 0.37, 0.38);
    } else if (p.ring[i] === '1') {
      for (let j = -2; j <= 2; j++)
        orb(bite, color, 0.027 * sin(j * 1.02), 0.072, 0.164 + 0.024 * j, 0.029, 0.014, 0.023);
    } else if (p.ring[i] === '2') {
      for (const j of [-1, 0, 1])
        arc(
          bite,
          [
            [-0.026, 0.07, 0.16 + j * 0.036],
            [0.012, 0.086, 0.147 + j * 0.033],
            [0.033, 0.072, 0.18 + j * 0.032],
          ],
          0.009,
          m.cheese,
          7,
        );
    } else {
      for (const j of [-1, 0, 1]) bar(bite, [j * 0.016, 0.071, 0.235], [j * 0.016, 0.071, 0.11], 0.006, m.heel);
    }
    bar(a, [0, 0.002, 0.294], [0, 0.002, 0.347], 0.003, m.cream);
    const pin = at(0, 0, 0, 0, a);
    bar(pin, [0, 0.006, 0.311], [0, 0.111, 0.311], 0.007, i ? m.foil : m.herb);
    const knob = orb(pin, m.teal, 0, 0.114, 0.311, 0.023, 0.025, 0.024);
    if (i) bar(pin, [0, 0.084, 0.31], [0, 0.084, 0.064], 0.003, m.silver);
    else leaf(pin, m, 0, 0.118, 0.339, 0.733, 0.1);
    stops.push({ pin, knob });
  }
  return {
    height: 0.157,
    loose: stops.map((o) => o.pin),
    tick(dt, t, p, u, h) {
      for (const [i, { pin, knob }] of stops.entries()) {
        const set = i === 0 || !!(p.cuts & (1 << i));
        pin.visible = set || h === i;
        pin.position.y = 0.023 * Number(h === i) + u * 0.017;
        knob.material = h === i ? m.bright : i === 0 ? m.mint : set ? m.red : m.cream;
      }
    },
  };
}
function tins(g, m) {
  napkin(g, m, 0.717, 0.711, m.flannel);
  cyl(g, 0.284, 0.263, 0.039, m.silver, 0, 0.014, 0, 30);
  ring(g, m.foil, 0, 0.047, 0, 0.274, 0.009);
  const tray = [];
  for (let i = 0; i < 6; i++) {
    const h = at(0, 0.057, 0, (i * tau) / 6, g);
    const pie = at(0, 0, 0.166, 0, h);
    cyl(pie, 0.082, 0.061, 0.061, m.bark, 0, 0, 0, 13);
    orb(pie, m.oat, 0, 0.058, 0, 0.077, 0.033, 0.071);
    const top = Array.from({ length: 3 }, () => at(0, 0.083, 0, 0, pie));
    apple(top[0], m, 0.012, 0.008, 0.006, 0.588);
    for (const j of [-1, 0, 1]) {
      arc(
        top[1],
        [
          [-0.033, 0.008, 0.021 * j],
          [0, 0.019, 0.016 * j],
          [0.041, 0.01, 0.029 * j],
        ],
        0.009,
        m.cheese,
        7,
      );
      bar(top[2], [-0.029, 0.009, 0.02 * j], [0.021, 0.01, 0.021 * j], 0.004, m.bark);
    }
    const button = orb(h, m.teal, 0, 0.009, 0.261, 0.026, 0.013, 0.017);
    tray.push({ pie, top, button, h });
  }
  return {
    height: 0.169,
    loose: tray.map((v) => v.h),
    tick(dt, t, p, u, h) {
      tray.forEach(({ pie, top, button }, i) => {
        top.forEach((o, j) => {
          o.visible = p.layout[i] === j;
        });
        button.material = i === h ? m.bright : [m.red, m.gold, m.ink][p.layout[i]];
        pie.position.y = i === h ? 0.019 * u : 0;
      });
    },
  };
}

function simmer(g, m) {
  shade(g, m, 0.877, 0.877, 0.004);
  cyl(g, 0.316, 0.332, 0.041, m.iron, 0, 0.013, 0, 32);
  ring(g, m.foil, 0, 0.031, 0, 0.324, 0.004, 30);
  for (let i = 0; i < 4; i++) {
    const h = at(0, 0.058, 0, (i * PI) / 2, g);
    wedge(h, [m.teal, m.bright, m.copper, m.blue][i], 0, 0, 0, 0.337, 0.133, 0.027, 0, 1.411);
    for (let j = -1; j <= 1; j++) bar(h, [j * 0.076, 0.006, 0.301], [j * 0.076, 0.006, 0.335], 0.007, m.dark);
  }
  const levers = handles(g, m, 2, 0.391, 0.113);
  const wheel = at(0, 0.111, 0, 0, g);
  cyl(wheel, 0.286, 0.269, 0.043, m.copper, 0, 0, 0, 28);
  ring(wheel, m.foil, 0, 0.039, 0, 0.281, 0.007);
  const slices = [];
  for (let i = 0; i < 4; i++) {
    const h = at(0, 0.046, 0, (i * PI) / 2, wheel);
    const cast = [m.teal, m.gold, m.red, m.blue][i];
    wedge(h, cast, 0, 0.002, 0, 0.252, 0.038, 0.021, 0, 1.487);
    const slice = at(0, 0.028, 0, 0, h);
    wedge(slice, m.bark, 0, 0, 0, 0.228, 0.029, 0.043, 0, 1.403);
    const upper = wedge(slice, m.oat, 0, 0.039, 0, 0.221, 0.038, 0.028, 0, 1.381);
    if (i === 0) {
      leaf(slice, m, 0.053, 0.079, 0.128, 1.113, 1.619);
      apple(slice, m, -0.027, 0.071, 0.127, 0.618);
    } else if (i === 1) {
      for (let j = -1; j <= 1; j++)
        arc(
          slice,
          [
            [-0.051, 0.074, 0.126 + j * 0.036],
            [0, 0.085, 0.152 + j * 0.028],
            [0.063, 0.069, 0.143 + j * 0.041],
          ],
          0.01,
          m.syrup,
          8,
        );
    } else if (i === 2) {
      wedge(slice, m.cheese, 0.024, 0.068, 0.082, 0.117, 0.006, 0.026, -0.756, 1.343);
      wedge(slice, m.heel, 0.024, 0.069, 0.082, 0.132, 0.109, 0.034, -0.756, 1.349);
    } else {
      for (let j = -1; j <= 1; j++)
        rounded(slice, 0.035 * j, 0.075, 0.155, 0.012, 0.008, 0.081, m.heel, 0.004).rotation.y = 0.53;
    }
    const dots = Array.from({ length: 8 }, (_, j) =>
      orb(
        h,
        m.dark,
        0.264 * sin((j - 3.5) * 0.161),
        0.018,
        0.264 * cos((j - 3.5) * 0.161),
        0.012,
        0.009,
        0.012,
        7,
      ),
    );
    const f = smoke(slice, m, 0, 0.104, 0.143, 0.076);
    slices.push({ dots, upper, slice, f });
  }
  let init = true;
  return {
    height: 0.223,
    loose: [wheel, ...levers],
    tick(dt, t, p, u, h) {
      const { front, warmth } = p.state;
      const da = (-front * PI) / 2 - wheel.rotation.y;
      wheel.rotation.y += Math.atan2(sin(da), cos(da)) * (init ? 1 : 1 - Math.exp(-11.7 * dt));
      wheel.position.y = 0.109 + u * 0.016;
      for (let j = 0; j < 2; j++) levers[j].material = j === h ? m.bright : j ? m.blue : m.red;
      for (const [i, { dots, upper, slice, f }] of slices.entries()) {
        const heat = warmth[i];
        slice.visible = heat >= 0;
        upper.material = heat > 8 ? m.char : heat > 5 ? m.toast : m.oat;
        dots.forEach((dot, j) => {
          dot.material = j < heat ? m.bright : m.iron;
        });
        f(t, Math.max(0, heat) * 0.195);
      }
      init = false;
    },
  };
}
function quiet(g, m) {
  napkin(g, m, 0.651, 0.441, m.flannel);
  const h = at(0, 0.019, 0, 0, g);
  rounded(h, 0, 0.016, 0, 0.476, 0.026, 0.252, m.grain, 0.014);
  for (const a of [-1, 1]) {
    const dish = plate(h, m, 0.101, a * 0.115, 0.033, 0, a === 1 ? m.teal : m.cream);
    wedge(dish, m.toast, -a * 0.038, 0.001, -0.033, 0.087, 0.006, 0.012, a * 0.76, 1.271);
    wedge(dish, m.cheese, -a * 0.034, 0.012, -0.034, 0.082, 0.009, 0.021, a * 0.823, 1.154);
    const nap = at(a * 0.283, 0, 0.005, a * 0.098, g);
    rounded(nap, 0, 0.017, 0, 0.109, 0.036, 0.133, m.berry, 0.016);
    scatter(dish, m, 0.061, 0.005, 4, a);
  }
  ring(h, m.foil, 0, 0.039, 0.126, 0.044, 0.005, 15);
  cyl(h, 0.028, 0.023, 0.051, m.copper, 0, 0.029, -0.062, 14);
  for (let i = 0; i < 6; i++)
    orb(g, m.oat, -0.167 + 0.068 * i, 0.016, -0.211 + 0.03 * sin(i), 0.009, 0.008, 0.014);
  enamel(h);
  return {
    height: 0.103,
    loose: [h],
    tick(dt, t, p) {
      h.position.z = damp(h.position.z, p.open ? 0.063 : -0.061, 7.8, dt);
    },
  };
}

function garnish(g, m) {
  const box = Array.from({ length: 3 }, () => at(0, 0.002, 0, 0, g));
  for (let i = -1; i <= 1; i++) {
    orb(box[0], m.skin, 0.041 * i, 0.006, 0.039, 0.022, 0.009, 0.036).rotation.y = 0.459;
    arc(
      box[1],
      [
        [-0.082, 0.01, 0.033 * i],
        [0.009, 0.02, 0.026 * i],
        [0.081, 0.007, 0.047 * i],
      ],
      0.009,
      m.cheese,
      9,
    );
    leaf(box[2], m, 0.028 * i, 0.023, -0.046, 0.722, i * 0.987);
  }
  return (flavor) =>
    box.forEach((part, i) => {
      part.visible = !!(flavor & (1 << i));
    });
}

function flapjack(g, m) {
  shade(g, m, 0.711, 0.622, 0.004);
  cyl(g, 0.213, 0.232, 0.062, m.teal, 0, 0.011, 0, 22);
  ring(g, m.silver, 0, 0.077, 0, 0.216, 0.007);
  cyl(g, 0.226, 0.202, 0.019, m.iron, 0, 0.079, 0, 22);
  const grips = handles(g, m, 2, 0.288, 0.078);
  const cake = at(0, 0.112, 0, 0, g);
  const crust = cyl(cake, 0.167, 0.165, 0.027, m.oat, 0, -0.014, 0, 25);
  const edge = cyl(cake, 0.17, 0.173, 0.019, m.bark, 0, -0.019, 0, 23);
  const lay = garnish(at(0, 0.017, 0, 0, cake), m);
  const f = smoke(cake, m, 0, 0.06, 0, 0.083);
  const brown = (n) => (n === 6 ? m.char : n > 4 ? m.bark : n > 2 ? m.toast : n >= 1 ? m.oat : m.fruit);
  let last;
  return {
    height: 0.133,
    loose: [cake, ...grips],
    tick(dt, t, p, u, h) {
      if (last !== p) {
        lay(p.upper);
        last = p;
      }
      grips.forEach((o, i) => {
        o.material = i === h ? m.bright : i === 0 ? m.red : m.blue;
      });
      crust.material = brown(p.top);
      edge.material = brown(p.base);
      cake.position.y = 0.119 + u * 0.092;
      cake.rotation.x = u * 0.58;
      f(t, 0.15 * (p.top + p.base));
    },
  };
}

function leaves(g, m) {
  const a = plate(g, m, 0.161);
  for (let i = 0; i < 8; i++)
    leaf(
      a,
      m,
      0.071 * sin((tau * i) / 8),
      0.022,
      0.071 * cos((tau * i) / 8),
      1.213,
      (tau * i) / 8,
      i % 2 ? m.herb : m.mint,
    );
  return { height: 0.068 };
}
function leftovers(g, m, p) {
  const a = plate(g, m, 0.171, 0, 0.003, 0, [m.teal, m.cream, m.blue][p.style]);
  cyl(a, 0.107, 0.099, 0.033, m.toast, 0, 0.005, 0, 22);
  const lay = garnish(at(0, 0.041, 0, 0, a), m);
  spoon(g, m, 0.21, 0.026, 0.024, 0.883, -0.23);
  return {
    height: 0.077,
    loose: [a],
    paint(p) {
      lay(p.last);
    },
  };
}
export const special = { banquet, tart, tins, simmer, quiet, breakfast: flapjack, leaves, leftovers };
// A tiny extra place set between the human teacups.
function banquet(g, m, p) {
  napkin(g, m, 0.459, 0.375, m.gingham);
  const a = plate(g, m, 0.17, -0.03, 0.01, 0, m.teal);
  for (let j = 0; j < 6; j++) {
    const piece = at(0, 0.005, 0, (tau * j) / 6, a);
    wedge(piece, m.bark, 0, 0, 0, 0.126, 0.013, 0.041, 0, 0.902);
    wedge(piece, j === 2 && p.past === 1 ? m.heel : m.toast, 0, 0.039, 0, 0.117, 0.011, 0.012, 0, 0.914);
    if (j % 3 === 0) orb(piece, m.jam, 0.012, 0.056, 0.082, 0.02, 0.014, 0.026, 9);
    if (j % 3 === 1) leaf(piece, m, 0.004, 0.066, 0.071, 0.438, 0.275);
    if (j % 3 === 2)
      arc(
        piece,
        [
          [-0.028, 0.054, 0.063],
          [0.013, 0.065, 0.071],
          [0.024, 0.051, 0.082],
        ],
        0.005,
        m.cheese,
        8,
      );
  }
  scatter(a, m, 0.103, 0.007, 11, p.style, m.crust);
  spoon(g, m, 0.167, 0.032, -0.001, 0.896, 0.019);
  const f = smoke(g, m, -0.027, 0.094, 0, 0.086);
  return {
    height: 0.083,
    tick(dt, t) {
      f(t, 0.667);
    },
  };
}

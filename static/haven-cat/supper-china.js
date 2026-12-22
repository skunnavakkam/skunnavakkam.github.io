import { THREE as T, box, cyl } from './engine.js';
import { at, arc, turned } from './details.js';
import {
  apple,
  bar,
  leaf,
  shade,
  orb,
  rounded,
  ring,
  scatter,
  napkin,
  spoon,
  smoke,
  plate,
  wedge,
  enamel,
  tau,
} from './supper-ware.js';
const { PI, sin, cos } = Math;
const damp = T.MathUtils.damp;

function covered(g, m, p) {
  const kind = p.food;
  const dish = plate(g, m, 0.204, 0, 0.003, 0, m.cream);
  if (kind === 0) {
    for (const [i, color] of [m.toast, m.skin, m.cheese, m.pear].entries())
      rounded(dish, 0, 0.014 + 0.022 * i, 0, 0.171, 0.024, 0.152, color, 0.009).rotation.y = (i - 1) * 0.112;
    leaf(dish, m, 0.03, 0.109, 0.036, 1.16, 0.99);
  } else if (kind === 1) {
    rounded(dish, 0, 0.024, 0, 0.163, 0.045, 0.136, m.toast, 0.016);
    for (const s of [-1, 0, 1]) {
      arc(
        dish,
        [
          [-0.09, 0.019, s * 0.041],
          [-0.067, 0.058, s * 0.053],
          [0.01, 0.087, s * 0.032],
          [0.057, 0.059, s * 0.024],
          [0.084, 0.028, s * 0.06],
        ],
        0.009,
        m.cheese,
        9,
      );
    }
    orb(dish, m.syrup, 0.033, 0.044, -0.042, 0.043, 0.025, 0.023, 11);
  } else {
    wedge(dish, m.cheese, -0.008, 0.001, -0.094, 0.179, 0, 0.057, 0.09, 1.163);
    wedge(dish, m.heel, -0.008, 0.001, -0.094, 0.195, 0.177, 0.057, 0.09, 1.163);
    for (let s = -1; s <= 1; s++)
      arc(
        dish,
        [
          [0.033 * s, 0.059, 0.054],
          [0.037 * s, 0.071, 0.039],
          [0.017 * s, 0.065, -0.012],
          [0.024 * s, 0.082, -0.008],
        ],
        0.0055,
        m.cheese,
        8,
      );
  }
  scatter(dish, m, 0.122, 0.005, 8);
  const cap = at(0, 0.033, -0.178, 0, g);
  const dome = at(0, 0.004, 0.178, 0, cap);
  turned(
    dome,
    0,
    0,
    0,
    [
      [0, 0.142],
      [0.037, 0.142],
      [0.079, 0.129],
      [0.116, 0.109],
      [0.141, 0.084],
      [0.161, 0.041],
      [0.168, 0],
      [0.181, 0.007],
      [0.167, 0.045],
      [0.146, 0.088],
      [0.119, 0.114],
      [0.081, 0.134],
      [0.037, 0.147],
      [0, 0.147],
    ],
    m.silver,
    24,
  );
  for (const [y, r] of [
    [0.001, 0.175],
    [0.021, 0.174],
    [0.126, 0.099],
  ])
    ring(dome, m.foil, 0, y, 0, r);
  const badge = [m.herb, m.syrup, m.red][kind];
  cyl(dome, 0.041, 0.045, 0.024, badge, 0, 0.143, 0, 12);
  orb(dome, m.foil, 0, 0.178, 0, 0.031, 0.019, 0.031);
  for (let i = 0; i < 12; i++) {
    const grip = at(0, 0, 0, (tau * i) / 12, dome);
    orb(grip, badge, 0, 0.074, 0.155, 0.009, 0.014, 0.006, 8).rotation.x = -0.5;
  }
  enamel(cap);
  let init = true;
  return {
    height: 0.182,
    loose: [cap],
    tick(dt, t, p) {
      cap.rotation.x = damp(cap.rotation.x, p.open ? -1.795 : 0, init ? 100000 : 11, dt);
      init = false;
    },
  };
}

function prize(g, m) {
  napkin(g, m, 0.58, 0.388, m.flannel);
  cyl(g, 0.152, 0.173, 0.034, m.dark, 0, 0.007, 0, 20);
  cyl(g, 0.109, 0.137, 0.038, m.teal, 0, 0.041, 0, 20);
  turned(
    g,
    0,
    0,
    0,
    [
      [0, 0.078],
      [0.079, 0.066],
      [0.075, 0.083],
      [0.046, 0.095],
      [0.034, 0.142],
      [0.08, 0.149],
      [0.123, 0.177],
      [0.133, 0.226],
      [0.135, 0.278],
      [0.157, 0.306],
      [0.145, 0.311],
      [0.122, 0.284],
      [0.117, 0.225],
      [0.096, 0.186],
      [0.044, 0.165],
      [0, 0.163],
    ],
    m.silver,
    24,
  );
  for (const [h, r] of [
    [0.065, 0.122],
    [0.104, 0.045],
    [0.16, 0.097],
    [0.29, 0.143],
    [0.31, 0.151],
  ])
    ring(g, m.foil, 0, h, 0, r, 0.006);
  const gems = [];
  for (let i = 0; i < 3; i++) {
    const h = at(0, 0, 0, (i * tau) / 3 + 0.47, g);
    arc(
      h,
      [
        [0, 0.276, 0.119],
        [0, 0.308, 0.183],
        [0, 0.282, 0.203],
        [0, 0.216, 0.188],
        [0, 0.196, 0.116],
      ],
      0.012,
      m.foil,
    );
    const brooch = at(0, 0.231, 0, tau / 6, h);
    orb(brooch, m.foil, 0, 0, 0.132, 0.044, 0.046, 0.01);
    gems.push(orb(brooch, m.teal, 0, 0, 0.145, 0.03, 0.031, 0.014));
  }
  return {
    height: 0.274,
    loose: gems,
    tick(dt, t, p) {
      gems.forEach((o, i) => {
        o.material = p.wins & (1 << i) ? m.bright : m.teal;
      });
    },
  };
}

function spoons(g, m) {
  const tray = plate(g, m, 0.192, 0, 0, 0, m.teal);
  const pair = [spoon(tray, m, -0.066, 0.03, 0, 1.066, PI, true), spoon(tray, m, 0.066, 0.03, 0, 1.066, PI)];
  return {
    height: 0.117,
    loose: pair,
    tick(dt, t, p, u) {
      pair.forEach((o, i) => {
        o.position.y = damp(o.position.y, p.which === i ? 0.083 + u * 0.023 : 0.02, 13, dt);
        o.rotation.x = damp(o.rotation.x, p.which === i ? -0.55 : 0, 14, dt);
      });
    },
  };
}
export function kettle(g, m, color = m.copper, x = 0, y = 0, z = 0, sz = 1) {
  const h = at(x, y, z, 0, g);
  h.scale.setScalar(sz);
  shade(h, m, 0.417, 0.442);
  turned(
    h,
    0,
    0,
    0,
    [
      [0, 0.006],
      [0.095, 0.006],
      [0.128, 0.025],
      [0.148, 0.066],
      [0.153, 0.129],
      [0.139, 0.173],
      [0.145, 0.182],
      [0.145, 0.192],
      [0.13, 0.192],
      [0.112, 0.164],
      [0, 0.162],
    ],
    color,
    24,
  );
  ring(h, m.foil, 0, 0.186, 0, 0.145, 0.007);
  for (const a of [-1, 1]) {
    arc(
      h,
      [
        [0.129 * a, 0.102, -0.042],
        [0.203 * a, 0.13, -0.039],
        [0.203 * a, 0.13, 0.04],
        [0.129 * a, 0.102, 0.052],
      ],
      0.009,
      m.iron,
      8,
    );
    bar(h, [0.208 * a, 0.13, -0.034], [0.208 * a, 0.13, 0.034], 0.016, m.grain);
  }
  return h;
}
function pans(g, m) {
  const a = kettle(g, m, m.blue, -0.168, 0.003, 0, 0.708);
  const b = kettle(g, m, m.copper, 0.168, 0.003, 0, 0.708);
  const contents = [a, b].map((obj) => cyl(obj, 0.126, 0.128, 0.016, m.syrup, 0, 0.154, 0, 21));
  return {
    height: 0.13,
    loose: contents,
    tick(dt, t, p) {
      contents.forEach((o, i) => {
        o.visible = p.which === i;
      });
    },
  };
}
function apples(g, m) {
  const a = plate(g, m, 0.198, 0, 0, 0.016);
  apple(a, m, -0.037, 0.004, -0.019, 1.371);
  apple(a, m, 0.069, 0.003, 0.016, 0.781);
  leaf(a, m, 0.077, 0.015, -0.079, 0.858, 0.79);
  const stove = ring(g, m.copper, 0, 0.036, 0.016, 0.167, 0.011);
  const f = smoke(g, m, 0, 0.177, 0, 0.093);
  return {
    height: 0.134,
    loose: [stove],
    tick(dt, t, p) {
      f(t, p.warm ? 1 : 0);
      stove.material = p.warm ? m.bright : m.copper;
    },
  };
}
function glaze(g, m) {
  napkin(g, m, 0.611, 0.39);
  spoon(g, m, 0.168, 0.031, 0, 1.18, 0.17);
  const bowl = kettle(g, m, m.teal, -0.051, 0.001, 0, 0.76);
  const sauce = cyl(bowl, 0.13, 0.126, 0.014, m.syrup, 0, 0.164, 0, 20);
  const bubbles = Array.from({ length: 5 }, (_, i) =>
    orb(bowl, m.cheese, 0.063 * sin(i * 1.633), 0.181, 0.062 * cos(i * 1.52), 0.015, 0.009, 0.013),
  );
  return {
    height: 0.12,
    loose: [sauce, ...bubbles],
    tick(dt, t, p, u) {
      sauce.material = [m.syrup, m.milk, m.heel][p.which];
      bubbles.forEach((o, i) => {
        o.position.y = 0.177 + sin(i * 3 + t * 4) * 0.006 + u * 0.026;
      });
    },
  };
}

function orange(g, m) {
  const tray = plate(g, m, 0.241, 0, 0, 0, m.teal);
  const peel = [];
  const center = at(0, 0.126, 0, 0, tray);
  const orangeSkin = m.syrup;
  orb(center, m.fruit, 0, 0, 0, 0.111, 0.118, 0.111, 20);
  for (let i = 0; i < 8; i++) {
    const h = at(0, 0, 0, (tau * i) / 8, center);
    const skin = orb(h, orangeSkin, 0, 0, 0.067, 0.051, 0.124, 0.064, 16);
    peel.push(skin);
  }
  leaf(center, m, 0.03, 0.129, 0.016, 1.14, 1.53);
  bar(center, [0, 0.105, 0], [0.005, 0.139, -0.004], 0.008, m.dark);
  const shadeMarks = Array.from({ length: 4 }, (_, i) =>
    orb(tray, m.foil, -0.06 + i * 0.04, 0.003, 0.151, 0.014, 0.007, 0.014, 9),
  );
  return {
    height: 0.196,
    loose: [center, ...shadeMarks],
    tick(dt, t, p, u) {
      center.visible = !p.pressed;
      center.rotation.x = damp(center.rotation.x, p.roll * PI * 0.5, 10, dt);
      center.position.y = 0.123 + u * 0.031;
      peel.forEach((o, i) => {
        o.visible = i >= p.peel;
      });
      shadeMarks.forEach((o, i) => {
        o.material = p.roll > i ? m.syrup : m.cream;
      });
    },
  };
}
function zester(g, m) {
  napkin(g, m, 0.666, 0.459);
  const board = at(0, 0.006, 0, 0.041, g);
  rounded(board, 0, 0.026, 0, 0.462, 0.049, 0.297, m.grain, 0.009);
  box(board, 0.277, 0.019, 0.032, m.silver, 0, 0.052, -0.108);
  rounded(board, 0.163, 0.061, -0.108, 0.122, 0.035, 0.04, m.teal, 0.009);
  const spirals = Array.from({ length: 4 }, (_, i) => {
    const points = Array.from({ length: 15 }, (_, j) => [
      j * 0.007 - 0.025,
      0.031 * cos(j * 0.634),
      0.031 * sin(j * 0.634),
    ]);
    const curl = arc(board, points, 0.012, m.syrup, 24);
    curl.position.set(-0.158 + i * 0.088, 0.095, 0.039);
    return curl;
  });
  return {
    height: 0.125,
    loose: spirals,
    tick(dt, t, p, u) {
      spirals.forEach((o, i) => {
        o.position.y = 0.095 + (i + 1 === Math.ceil(p.peel / 2) ? u * 0.051 : 0);
        o.visible = i * 2 < p.peel;
        o.scale.x = i < p.long ? 1.16 : 0.71;
      });
    },
  };
}
function press(g, m) {
  napkin(g, m, 0.64, 0.454, m.flannel);
  rounded(g, 0, 0.024, 0.003, 0.428, 0.047, 0.335, m.teal, 0.016);
  const h = at(0, 0.145, 0.045, 0, g);
  cyl(h, 0.084, 0.074, 0.155, m.cream, 0, -0.093, 0, 20);
  ring(h, m.copper, 0, 0.062, 0, 0.081);
  const contents = cyl(h, 0.078, 0.078, 0.01, m.syrup, 0, 0.059, 0, 20);
  for (const s of [-1, 1]) bar(g, [0.133 * s, 0.03, -0.039], [0.133 * s, 0.341, -0.039], 0.013, m.iron);
  box(g, 0.307, 0.038, 0.071, m.teal, 0, 0.331, -0.038);
  const crank = at(0, 0, 0, 0, g);
  bar(crank, [0, 0.246, 0.033], [0, 0.446, 0.033], 0.012, m.copper);
  cyl(crank, 0.089, 0.101, 0.027, m.silver, 0, 0.231, 0.033, 16);
  bar(crank, [-0.146, 0.43, 0.033], [0.124, 0.43, 0.033], 0.013, m.dark);
  orb(crank, m.red, 0.13, 0.429, 0.033, 0.025);
  const marks = Array.from({ length: 8 }, (_, i) =>
    orb(
      h,
      m.ink,
      -0.0455 + 0.013 * i,
      -0.022,
      Math.sqrt(0.081 ** 2 - (-0.0455 + 0.013 * i) ** 2),
      0.005,
      0.014,
      0.006,
      6,
    ),
  );
  return {
    height: 0.217,
    loose: [crank, contents, ...marks],
    tick(dt, t, p, u) {
      crank.position.y = -u * 0.113;
      crank.rotation.y = u * PI;
      contents.visible = p.amount > 0;
      marks.forEach((o, i) => {
        o.material = i < p.amount ? m.syrup : m.ink;
      });
    },
  };
}

function wreath(g, m) {
  napkin(g, m, 0.772, 0.739, m.gingham);
  cyl(g, 0.304, 0.319, 0.032, m.teal, 0, 0.011, 0, 32);
  ring(g, m.foil, 0, 0.04, 0, 0.301, 0.01, 32);
  ring(g, m.foil, 0, 0.044, 0, 0.126, 0.005, 32);
  const portions = [];
  for (let i = 0; i < 8; i++) {
    const h = at(0, 0.045, 0, (i * tau) / 8, g);
    const cake = at(0, 0, 0.211, 0, h);
    cyl(cake, 0.073, 0.059, 0.041, m.bark, 0, 0, 0, 14);
    orb(cake, m.oat, 0, 0.039, 0, 0.074, 0.036, 0.067);
    const top = orb(cake, m.jam, 0, 0.071, 0, 0.04, 0.019, 0.036);
    const berry = orb(cake, m.jam, 0, 0.086, 0, 0.021, 0.021, 0.022);
    const stem = bar(cake, [0, 0.094, 0], [0.019, 0.132, 0.012], 0.002, m.herb);
    const stain = orb(cake, m.red, 0, 0.007, 0.069, 0.026, 0.008, 0.022);
    const knob = orb(h, m.foil, 0, 0.001, 0.305, 0.023, 0.012, 0.019);
    for (let j = 0; j <= i; j++)
      bar(
        cake,
        [((j % 4) - 1.5) * 0.014, 0.048, -0.047 - Math.floor(j / 4) * 0.008],
        [((j % 4) - 1.5) * 0.014, 0.067, -0.035 - Math.floor(j / 4) * 0.008],
        0.002,
        m.cream,
      );
    enamel(h, [knob, stain, berry, stem, top]);
    portions.push({ cake, top, berry, stem, stain, knob, h });
  }
  apple(g, m, 0.013, 0.048, 0, 0.92);
  return {
    height: 0.15,
    loose: portions.map((v) => v.h),
    tick(dt, t, p, u, hand) {
      for (let i = 0; i < 8; i++) {
        const { cake, top, berry, stem, stain, knob } = portions[i];
        const filled = !!(p.mask & (1 << i));
        berry.visible = stem.visible = filled;
        cake.position.y = damp(cake.position.y, hand === i ? 0.027 + u * 0.025 : 0, 18, dt);
        top.material = filled ? m.jam : m.milk;
        stain.visible = i === p.anchor || i === (p.anchor + 2) % 8;
        knob.material = hand === i ? m.bright : m.foil;
      }
    },
  };
}
export const china = {
  cloche: covered,
  cup: prize,
  spoonRack: spoons,
  pan: pans,
  apple: apples,
  glaze,
  orange,
  zest: zester,
  jamJar: press,
  wreath,
};

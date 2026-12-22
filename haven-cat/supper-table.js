import { THREE as T, cyl } from './engine.js';
import { at, arc, turned } from './details.js';
import {
  bar,
  enamel,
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
  wedge,
} from './supper-ware.js';
import { loaf } from './supper-chair.js';
const { PI, sin, cos } = Math;
const damp = T.MathUtils.damp;

function windfalls(g, m) {
  shade(g, m, 0.311, 0.643);
  rounded(g, 0, 0.024, 0, 0.212, 0.046, 0.543, m.dark, 0.018);
  rounded(g, 0, 0.042, 0, 0.176, 0.026, 0.548, m.grain, 0.008);
  for (const i of [0, 1]) rounded(g, 0, 0.031, i ? 0.285 : -0.285, 0.139, 0.028, 0.075, i ? m.blue : m.red, 0.01);
  const buns = loaf.map((count, i) => {
    const a = at(0, 0.059, (4.5 - i) * 0.051, 0, g);
    rounded(a, 0, 0.018, 0, 0.103, 0.035, 0.046, m.bark, 0.014);
    rounded(a, 0, 0.038, 0, 0.101, 0.035, 0.044, m.toast, 0.013);
    for (let j = 0; j < count; j++)
      orb(a, m.cream, ((j % 3) - 1) * 0.026, 0.056, j < 3 ? 0.008 : -0.008, 0.008, 0.004, 0.004, 7).rotation.y =
        0.39;
    enamel(a);
    return a;
  });
  scatter(g, m, 0.083, 0.061, 13);
  return {
    height: 0.138,
    loose: buns,
    tick(dt, t, p, u, hand) {
      for (let i = 0; i < 10; i++) {
        const available = p.left <= i && p.right > i;
        const exposed = (hand === 0 && p.left === i) || (hand === 1 && p.right - 1 === i);
        buns[i].visible = available;
        buns[i].position.y = damp(buns[i].position.y, exposed ? 0.061 : 0.057, 14, dt);
      }
    },
  };
}
function damson(g, m, x, y, z, sz = 1) {
  const fruit = at(x, y, z, 0, g);
  fruit.scale.setScalar(sz);
  orb(fruit, m.wine, 0.016, 0.049, 0, 0.034, 0.048, 0.047);
  orb(fruit, m.wine, -0.013, 0.05, 0, 0.037, 0.05, 0.048);
  bar(fruit, [0, 0.073, 0], [0.009, 0.114, 0.027], 0.003, m.dark);
  leaf(fruit, m, 0.021, 0.106, 0.007, 0.667, 1.37);
  return fruit;
}
function sugared(g, m) {
  napkin(g, m, 0.611, 0.363);
  for (let j = 0; j < 2; j++) {
    const dish = plate(g, m, 0.14, (j ? 1 : -1) * 0.142, 0.007, 0, j ? m.gold : m.teal);
    damson(dish, m, 0, 0, -0.043, 0.933);
  }
  const curls = Array.from({ length: 6 }, (_, i) => {
    const a = at(0, 0.069, 0, i * 0.109, g);
    arc(
      a,
      [
        [0.011, 0.026, 0.024],
        [0.019, 0.031, 0.007],
        [0.011, 0.018, -0.019],
        [-0.01, 0.004, -0.028],
        [-0.018, 0, 0.008],
        [-0.006, 0.011, 0.017],
      ],
      0.008,
      m.milk,
      9,
    );
    return a;
  });
  let init = true;
  return {
    height: 0.114,
    loose: curls,
    tick(dt, t, p) {
      for (let i = 0; i < 6; i++) {
        const curl = curls[i],
          pip = i < p.spice;
        const rank = pip ? i : 5 - i;
        const x = (pip ? -0.142 : 0.142) + ((rank % 3) - 1) * 0.048;
        curl.position.x = damp(curl.position.x, x, init ? 100000 : 13, dt);
        curl.position.y = 0.033 + Math.abs(curl.position.x - x) * 0.41;
        curl.position.z = 0.046 - Math.floor(rank / 3) * 0.05;
      }
      init = false;
    },
  };
}
function bistable(g, m) {
  napkin(g, m, 0.617, 0.317, m.flannel);
  rounded(g, 0, 0.035, 0, 0.511, 0.056, 0.224, m.grain, 0.019);
  const sides = [m.teal, m.gold].map((color, i) => {
    const arm = at(0.148 * (i ? 1 : -1), 0.069, 0, 0, g);
    const dish = plate(arm, m, 0.103, 0, 0, 0, color);
    damson(dish, m, 0, 0, 0, 0.91);
    const handle = bar(arm, [-0.041, 0, 0.09], [0.041, 0, 0.09], 0.011, color);
    enamel(arm, [handle]);
    return arm;
  });
  const clasp = rounded(g, 0, 0.082, 0.103, 0.264, 0.02, 0.026, m.silver, 0.007);
  const needle = at(0, 0.109, 0, 0, g);
  bar(needle, [0, 0, 0], [0.097, 0, 0], 0.007, m.copper);
  wedge(needle, m.foil, 0.049, 0.001, 0, 0.044, 0.004, 0.013, PI * 1.5, 1.48);
  orb(g, m.foil, 0, 0.091, 0, 0.022, 0.026, 0.022);
  return {
    height: 0.166,
    loose: [clasp, needle, ...sides],
    tick(dt, t, p, u) {
      needle.rotation.y = damp(needle.rotation.y, p.first ? 0 : PI, 13, dt);
      clasp.position.x = damp(clasp.position.x, p.tied ? 0 : 0.137, 14, dt);
      clasp.material = p.tied ? m.bright : m.silver;
      sides.forEach((o, i) => {
        o.position.y = damp(o.position.y, i === p.first ? 0.089 + u * 0.019 : 0.071, 12, dt);
      });
    },
  };
}
function plums(g, m) {
  const a = plate(g, m, 0.182);
  for (let i = 0; i < 4; i++)
    damson(a, m, 0.067 * sin((i * PI) / 2), 0, 0.067 * cos((i * PI) / 2), 1.033).rotation.y = i;
  damson(a, m, 0, 0.071, 0.013, 0.962);
  return { height: 0.167 };
}
function cold(g, m) {
  napkin(g, m, 0.566, 0.361, m.flannel);
  const a = plate(g, m, 0.131, -0.074, 0.009, 0, m.cream);
  const crust = at(0, 0.004, 0, 0, a);
  wedge(crust, m.bark, -0.054, 0.001, -0.054, 0.137, 0.011, 0.017, 0.785, 1.204);
  wedge(crust, m.cheese, -0.054, 0.016, -0.054, 0.119, 0.011, 0.016, 0.785, 1.134);
  wedge(crust, m.toast, -0.054, 0.033, -0.054, 0.116, 0.011, 0.01, 0.785, 1.197);
  leaf(crust, m, 0.041, 0.063, 0.019, 0.62, 0.946);
  scatter(a, m, 0.103, 0.006, 13, 2, m.heel);
  spoon(g, m, 0.129, 0.034, -0.004, 0.95, 0.2, true);
  turned(
    g,
    0.187,
    0.011,
    -0.061,
    [
      [0, 0.0],
      [0.04, 0],
      [0.052, 0.09],
      [0.049, 0.097],
      [0.046, 0.084],
      [0, 0.079],
    ],
    m.teal,
    18,
  );
  cyl(g, 0.046, 0.044, 0.007, m.dark, 0.187, 0.088, -0.061, 18);
  const f = smoke(g, m, 0.187, 0.101, -0.061, 0.061);
  return {
    height: 0.096,
    loose: [crust],
    tick(dt, t, p) {
      crust.visible = !p.gone;
      f(t, 0.89);
    },
  };
}
export function mitt(g, m) {
  napkin(g, m, 0.351, 0.362, m.cloth);
  const hand = at(0, 0.036, 0, 0.387, g);
  rounded(hand, 0, 0.001, 0, 0.132, 0.045, 0.239, m.berry, 0.022);
  orb(hand, m.berry, -0.076, 0.002, -0.033, 0.036, 0.026, 0.066).rotation.y = 0.486;
  bar(hand, [-0.067, 0.022, 0.087], [0.067, 0.022, 0.087], 0.012, m.cloth);
  for (let i = -1; i <= 1; i++) bar(hand, [i * 0.036, 0.026, -0.083], [i * 0.036, 0.026, 0.066], 0.0024, m.foil);
  enamel(hand);
  return {
    height: 0.076,
    loose: [hand],
    tick(dt, t, p, u) {
      hand.rotation.x = u * 0.206;
      hand.rotation.y = damp(hand.rotation.y, p.busy ? 1.841 : 0.32, 15, dt);
    },
  };
}

// Four removable bowls on a single dinner plate. The eyelet on the rim
// shows which guest has the handle, even while the pastry is turning.
export function carving(g, m) {
  napkin(g, m, 0.755, 0.716);
  const pigments = [m.teal, m.gold, m.red, m.blue];
  const tray = at(0, 0.017, 0, 0, g);
  cyl(tray, 0.295, 0.313, 0.038, m.dark, 0, 0.007, 0, 29);
  ring(tray, m.foil, 0, 0.048, 0, 0.286, 0.005, 28);
  const wedges = pigments.map((color, i) => {
    const a = at(0, 0.053, 0, i * PI * 0.5, g);
    wedge(a, color, 0, 0, 0, 0.271, 0.034, 0.017, 0, PI * 0.466);
    const pan = at(0, 0.024, 0, 0, a);
    wedge(pan, m.bark, 0, 0.001, 0, 0.244, 0.049, 0.052, 0, PI * 0.423);
    const cover = wedge(pan, m.oat, 0, 0.046, 0, 0.231, 0.041, 0.029, 0, PI * 0.429);
    for (let j = -1; j <= 1; j++)
      rounded(pan, j * 0.044, 0.077, 0.151, 0.021, 0.012, 0.086, m.crust, 0.005).rotation.y = 0.51;
    if (i === 0) leaf(pan, m, 0.01, 0.104, 0.139, 0.894, 1.78);
    if (i === 1) orb(pan, m.syrup, -0.023, 0.082, 0.138, 0.036, 0.019, 0.061);
    if (i === 2)
      for (let j = -1; j <= 1; j++)
        arc(
          pan,
          [
            [-0.051, 0.088, 0.127 + j * 0.017],
            [0, 0.101, 0.111 + j * 0.021],
            [0.038, 0.084, 0.111 + j * 0.027],
          ],
          0.006,
          m.cheese,
          9,
        );
    if (i === 3) damson(pan, m, 0.012, 0.083, 0.153, 0.675);
    const button = orb(a, m.foil, 0, 0.028, 0.267, 0.021, 0.018, 0.021, 9);
    enamel(pan, [cover]);
    return { pan, button, cover };
  });
  const handle = at(0, 0.202, 0, 0, g);
  bar(handle, [0, 0, 0], [0, 0, 0.33], 0.01, m.silver);
  rounded(handle, 0, 0.005, 0.347, 0.109, 0.037, 0.067, m.teal, 0.01);
  cyl(g, 0.031, 0.032, 0.172, m.foil, 0, 0.062, 0, 15);
  const f = smoke(g, m, 0, 0.192, 0, 0.16);
  let init = true;
  return {
    height: 0.194,
    loose: [tray, handle],
    tick(dt, t, p, u, h) {
      const served = p.taken ?? [],
        order = p.serve ?? [0, 1, 2, 3];
      const next = served.length < 4 ? order[served.length] : 0;
      const angle = -next * PI * 0.5;
      const spin = (target, current) =>
        Math.atan2(sin(target - current), cos(target - current)) * (init ? 1 : 1 - Math.exp(-dt * 9));
      const id = served.length ? served.at(-1) : 3;
      tray.rotation.y += spin(angle, tray.rotation.y);
      handle.rotation.y += spin(id * PI * 0.5, handle.rotation.y);
      handle.position.y = 0.202 + 0.041 * u;
      for (let i = 0; i < 4; i++) {
        const w = wedges[i];
        w.pan.visible = !order.slice(0, served.length).includes(i);
        w.button.material = served.includes(i) ? m.ink : i === h ? m.bright : m.foil;
        w.cover.material = p.burnt && i === 3 ? m.heel : m.oat;
      }
      f(t, 1 - 0.16 * served.length);
      init = false;
    },
  };
}
export const furniture = {
  buns: windfalls,
  sugar: sugared,
  double: bistable,
  plums,
  corner: cold,
  paw: mitt,
  practice: carving,
};

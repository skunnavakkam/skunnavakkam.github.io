import {
  T,
  tau,
  ground,
  woodblock,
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
} from './chorus-art.js';
const { PI, sin, cos } = Math;
const { damp } = T.MathUtils;
function peg(g, m, p) {
  woodblock(g, m, 0.259, 0.201, m.felt);
  const pin = hinge(at(0, 0.064, 0, 0, g));
  const label = bead(pin, m.wine, 0, 0.131, 0, 0.035);
  turned(
    pin,
    0,
    0,
    0,
    [
      [0.035, 0],
      [0.03, 0.026],
      [0.016, 0.039],
      [0.009, 0.119],
      [0.018, 0.123],
    ],
    m.brass,
    14,
  );
  for (let i = 0; i <= p.design; i++)
    cyl(g, 0.006, 0.006, 0.004, m.ivory, (i - p.design * 0.5) * 0.025, 0.059, 0.061, 10);
  return {
    height: 0.211,
    paint(q) {
      label.material = q.enabled ? m.gem[q.lane] : m.ivory;
    },
    tick(dt, t, q, wave) {
      pin.rotation.z = damp(pin.rotation.z, q.enabled ? 1.184 : 0, 10, dt);
      pin.position.y = 0.064 + wave * 0.041;
    },
  };
}
function gong(g, m) {
  woodblock(g, m, 0.52, 0.241, m.jade);
  for (const x of [-0.184, 0.184]) {
    turned(
      g,
      x,
      0.043,
      0,
      [
        [0.031, 0],
        [0.041, 0.022],
        [0.027, 0.041],
        [0.017, 0.062],
        [0.017, 0.327],
        [0.021, 0.339],
        [0.012, 0.378],
      ],
      m.ebony,
      10,
    );
    bead(g, m.brass, x, 0.433, 0, 0.024);
    bar(g, [x * 0.447, 0.394, 0], [x * 0.248, 0.336, 0], 0.003, m.felt);
  }
  arc(
    g,
    [
      [-0.246, 0.431, 0],
      [0, 0.392, 0],
      [0.246, 0.431, 0],
    ],
    0.014,
    m.ebony,
    14,
  );
  const coin = hinge(at(0, 0.211, 0, 0, g));
  const head = at(0, 0, 0, 0, coin);
  head.rotation.x = PI / 2;
  turned(
    head,
    0,
    0,
    0,
    [
      [0, -0.018],
      [0.112, -0.017],
      [0.144, 0.003],
      [0.142, 0.009],
      [0.122, 0.003],
      [0.054, 0.014],
      [0.03, 0.033],
      [0, 0.039],
    ],
    m.brass,
    30,
  );
  for (const r of [0.065, 0.094, 0.132]) loop(head, m.bronze, 0, 0.013, 0, r, 0.001, 29);
  bead(head, m.bronze, 0, 0.035, 0, 0.024, 0.004, 0.024);
  return {
    height: 0.44,
    tick(dt, t, p, wave) {
      coin.rotation.z = wave * 0.103 * sin(t * 15);
      coin.rotation.x = wave * 0.417;
    },
  };
}

function fork(g, m, p) {
  woodblock(g, m, 0.205, 0.279, m.felt);
  if (p.joint) {
    const dx = Math.cos(0.17) * 0.813 - Math.sin(0.17) * p.joint,
      dz = Math.sin(0.17) * 0.813 + Math.cos(0.17) * p.joint;
    for (const q of [-0.018, 0.018])
      arc(
        g,
        [
          [0.081, 0.042, q],
          [0.176, 0.018, q],
          [dx * 0.505, 0.015, dz * 0.5 + q],
          [dx - 0.174, 0.017, dz + q],
          [dx - 0.081, 0.041, dz + q],
        ],
        0.005,
        q > 0 ? m.brass : m.copper,
        17,
      );
  }
  const fork = hinge(at(0, 0.079, -0.081, 0, g));
  arc(
    fork,
    [
      [-0.055, 0.205, 0],
      [-0.055, 0.07, 0],
      [-0.042, 0.031, 0],
      [0, 0.016, 0],
      [0.042, 0.031, 0],
      [0.055, 0.07, 0],
      [0.055, 0.205, 0],
    ],
    0.01,
    m.tin,
    18,
  );
  for (const sign of [-1, 1]) {
    const x = sign * 0.055;
    const head = m.enamel[+p.pattern[sign === -1 ? 0 : 2]];
    bead(fork, head, x, 0.207, 0, 0.02, 0.022, 0.02);
    bar(fork, [x, 0.184, 0], [x, 0.197, 0], 0.012, m.brass);
  }
  const striker = hinge(at(0, 0.079, 0.091, 0, g));
  bar(striker, [0, 0, 0], [0, 0.152, -0.13], 0.006, m.maple);
  bead(striker, m.bronze, 0, 0.157, -0.13, 0.016, 0.02, 0.016);
  return {
    height: 0.319,
    tick(dt, t, q, wave) {
      striker.rotation.z = damp(striker.rotation.z, q.enabled ? -0.35 : 0.35, 16, dt);
      fork.rotation.x = 0.047 * wave * sin(t * 47);
    },
  };
}

function gear(g, m, p) {
  const N = p.design;
  ground(g, m, 0.724, 0.501);
  for (const side of [-1, 1]) {
    round(g, side * 0.142, 0.042, 0, 0.082, 0.071, 0.219, m.ebony, 0.025);
    bar(g, [side * 0.155, 0.042, -0.047], [0, 0.243, -0.049], 0.017, m.cherry, true);
  }
  const ring = hinge(at(0, 0.236, 0, 0, g));
  const wheel = at(0, 0, 0, 0, ring);
  wheel.rotation.x = PI / 2;
  cyl(wheel, 0.183, 0.183, 0.052, m.bronze, 0, -0.026, 0, 30);
  cyl(wheel, 0.15, 0.15, 0.007, m.jade, 0, 0.026, 0, 27);
  loop(wheel, m.brass, 0, 0.038, 0, 0.143, 0.004, 28);
  for (let j = 0; j < N; j++) {
    const a = (j * tau) / N;
    const knot = at(0, 0, 0, 0, g);
    knot.position.copy(ring.position);
    knot.rotation.z = a;
    if (!j) {
      const pointer = mesh(knot, new T.ConeGeometry(0.024, 0.04, 4), m.sun, 0, 0.236, 0.051);
      pointer.rotation.x = PI;
    }
    const blade = at(0, 0, 0, 0, ring);
    blade.rotation.z = -a;
    round(blade, 0, 0.189, 0, 0.074, 0.046, 0.051, m.brass, 0.005);
    bar(blade, [0, 0.025, 0.034], [0, 0.146, 0.034], 0.007, m.maple);
    bead(blade, j ? m.ivory : m.sun, 0, 0.18, 0.0315, j ? 0.008 : 0.017);
    for (let i = 0; i < j; i++)
      bead(
        blade,
        m.ivory,
        ((i % 3) - 1) * 0.017,
        0.128 - Math.floor(i / 3) * 0.017,
        0.041,
        0.005,
        0.005,
        0.004,
        7,
      );
  }
  bead(ring, m.brass, 0, 0, 0.043, 0.032, 0.032, 0.019);
  bar(ring, [0, 0, 0.057], [0.071, 0.016, 0.084], 0.007, m.ivory);
  bead(ring, m.wine, 0.072, 0.017, 0.086, 0.013, 0.012, 0.014);
  ring.rotation.z = (p.position * tau) / N;
  return {
    height: 0.493,
    tick(dt, t, q) {
      const delta = (q.position * tau) / N - ring.rotation.z;
      ring.rotation.z += Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * 11));
    },
  };
}

function whistle(g, m) {
  woodblock(g, m, 0.347, 0.26, m.green);
  for (let i = 0; i < 3; i++) {
    const pole = at((i - 1) * 0.094, 0.064, -0.039, 0, g),
      height = 0.286 - i * 0.051;
    cyl(pole, 0.028, 0.031, height, m.copper, 0, 0, 0, 17);
    for (const y of [0.016, height - 0.053, height]) loop(pole, m.brass, 0, y, 0, 0.031, 0.0037, 18);
    box(pole, 0.031, 0.013, 0.006, m.ink, 0, height - 0.038, 0.023);
    bead(pole, m.brass, 0, height, 0, 0.021, 0.004, 0.021);
  }
  const handle = hinge(at(0.017, 0.101, 0.054, 0, g));
  bar(handle, [-0.108, 0, 0.019], [0.109, 0, 0.019], 0.016, m.ebony);
  arc(
    g,
    [
      [-0.111, 0.062, 0.04],
      [0, 0.128, 0.049],
      [0.109, 0.062, 0.04],
    ],
    0.008,
    m.brass,
  );
  return {
    height: 0.391,
    tick(dt, t, p, wave) {
      handle.position.y = 0.101 - wave * 0.029;
    },
  };
}

function chair(g, m, p) {
  ground(g, m, 0.773, 0.749, 0.003);
  const frame = at(0, 0.005, 0, 0, g);
  for (const side of [-1, 1]) {
    const x = 0.278 * side;
    for (const z of [-0.17, 0.17]) {
      bar(frame, [x, 0, z], [x, 0.222, -z], 0.017, m.walnut, true);
      box(frame, 0.049, 0.01, 0.052, m.nickel, x, 0.001, z);
    }
    bead(frame, m.brass, x + side * 0.012, 0.115, 0, 0.019, 0.015, 0.015);
    bar(frame, [x, 0.195, -0.17], [x, 0.561, -0.263], 0.018, m.walnut, true);
    bead(frame, m.brass, x, 0.558, -0.263, 0.024);
  }
  const back = at(0, 0.435, -0.222, 0, frame);
  back.rotation.x = -0.273;
  round(back, 0, 0, 0, 0.564, 0.207, 0.049, m.cherry, 0.023);
  round(back, 0, 0, 0.032, 0.498, 0.157, 0.036, m.wool, 0.014);
  for (let i = -2; i <= 2; i++) bead(back, m.brass, i * 0.096, 0, 0.05, 0.008, 0.008, 0.006);
  const cushion = hinge(at(0, 0.218, 0, 0, frame));
  round(cushion, 0, 0, 0, 0.605, 0.045, 0.423, m.cherry, 0.017);
  round(cushion, 0, 0.042, 0, 0.568, 0.074, 0.391, m.wool, 0.033);
  for (const r of [-1, 1]) {
    box(cushion, 0.021, 0.007, 0.326, m.brass, 0.244 * r, 0.078, 0.014);
    arc(
      cushion,
      [
        [0.23 * r, -0.021, 0],
        [0.213 * r, -0.068, 0.041],
        [0.237 * r, -0.102, 0],
        [0.239 * r, -0.139, 0],
      ],
      0.004,
      m.brass,
      13,
    );
  }
  const books = hinge(at(0, 0.083, 0.004, 0.36, cushion));
  for (let j = 0; j < 3; j++) {
    const b = at(0, 0.041 * j, 0, 0.101 * j, books);
    for (const y of [0, 0.033]) box(b, 0.284, 0.006, 0.211, [m.wine, m.jade, m.blue][j], 0, y, 0);
    box(b, 0.276, 0.03, 0.197, m.ivory, 0, 0.004, 0);
    box(b, 0.014, 0.039, 0.211, [m.wine, m.jade, m.blue][j], -0.136, 0, 0);
  }
  let drill;
  if (p.final) {
    drill = hinge(at(-0.063, 0.083, 0.017, 0.29, cushion));
    bar(drill, [-0.095, 0.012, 0], [0.094, 0.012, 0], 0.012, m.tin);
    bar(drill, [0.062, 0.011, 0], [0.049, 0.009, 0.084], 0.016, m.walnut);
    for (const r of [-1, 1]) bead(drill, m.tie, r * 0.023, 0.027, 0, 0.028, 0.015, 0.022);
  }
  return {
    height: 0.542,
    sit() {
      if (drill) drill.visible = false;
    },
    paint(q) {
      books.visible = q.enabled && !q.final;
    },
    tick(dt, t, q, wave) {
      cushion.position.y =
        damp(cushion.position.y, q.enabled ? 0.195 : 0.218, 11, dt) + wave * 0.0017 * sin(t * 17);
    },
  };
}

function door(g, m) {
  ground(g, m, 0.719, 0.411);
  for (const x of [-0.233, 0.233]) {
    box(g, 0.052, 0.479, 0.083, m.walnut, x, 0, 0);
    box(g, 0.092, 0.078, 0.186, m.cherry, x, 0, 0);
    box(g, 0.082, 0.031, 0.098, m.brass, x, 0.477, 0);
  }
  round(g, 0, 0.518, 0, 0.558, 0.038, 0.107, m.cherry, 0.012);
  const leaf = hinge(at(-0.213, 0.012, 0, 0, g));
  round(leaf, 0.212, 0.236, 0, 0.417, 0.467, 0.042, m.jade, 0.015);
  for (const sign of [-1, 1])
    for (const y of [0.117, 0.341]) {
      box(leaf, 0.159, 0.181, 0.018, m.dark, 0.213 + sign * 0.091, y - 0.087, 0.016);
      box(leaf, 0.136, 0.153, 0.013, m.jade, 0.213 + sign * 0.091, y - 0.073, 0.023);
    }
  bead(leaf, m.brass, 0.384, 0.237, 0.053, 0.023);
  bar(leaf, [0.384, 0.235, 0.044], [0.385, 0.235, 0.076], 0.008, m.bronze);
  loop(leaf, m.brass, 0.346, 0.226, 0.054, 0.022, 0.004).rotation.x = 0;
  return {
    height: 0.534,
    tick(dt, t, p) {
      leaf.rotation.y = damp(leaf.rotation.y, p.enabled ? -1.22 : 0, 8, dt);
    },
  };
}

function key(g, m, p) {
  woodblock(g, m, 0.279, 0.194, m.felt);
  const shape = hinge(at(0, 0.071, 0, -0.211, g));
  loop(shape, m.brass, -0.074, 0, 0, 0.033, 0.007);
  bead(shape, m.enamel[p.lane], -0.073, 0, 0, 0.016, 0.009, 0.016);
  bar(shape, [-0.041, 0, 0], [0.109, 0, 0], 0.009, m.brass);
  for (let i = 0; i < 3; i++) {
    const length = p.design & (1 << i) ? 0.037 : 0.023;
    box(shape, 0.014, 0.016, length, m.brass, 0.049 + i * 0.021, -0.008, 0.5 * length);
  }
  return {
    height: 0.211,
    tick(dt, t, q, wave) {
      shape.rotation.z = damp(shape.rotation.z, q.enabled ? 1.132 : 0, 11, dt);
      shape.position.y = 0.075 + wave * 0.021 + (q.enabled ? 0.097 : 0);
    },
  };
}

function lock(g, m) {
  woodblock(g, m, 0.494, 0.269, m.cherry);
  const disc = at(0, 0.161, -0.006, 0, g);
  const wheel = at(0, 0.052, 0, 0, disc);
  wheel.rotation.x = PI / 2;
  cyl(wheel, 0.175, 0.175, 0.036, m.ebony, 0, -0.023, 0, 32);
  loop(wheel, m.brass, 0, 0.019, 0, 0.167, 0.008, 30);
  const owners = [];
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6;
    const v = hinge(at(0.126 * sin(a), 0.052 + 0.126 * cos(a), 0.017, 0, disc));
    const jewel = bead(v, m.nickel, 0, 0, 0, 0.021, 0.021, 0.009);
    owners.push(jewel);
  }
  const knob = hinge(at(0, 0.049, 0.039, 0, disc));
  loop(knob, m.brass, 0, 0, 0, 0.056, 0.005).rotation.x = 0;
  round(knob, 0, 0, 0.038, 0.121, 0.024, 0.06, m.copper, 0.009);
  return {
    height: 0.396,
    paint(p) {
      owners.forEach((b, i) => (b.material = p.row & (1 << i) ? m.sun : m.nickel));
    },
    tick(dt, t, p, wave) {
      knob.rotation.z = wave * 1.379;
    },
  };
}

export const maskSet = { peg, gong, fork, gear, whistle, chair, door, key, lock };

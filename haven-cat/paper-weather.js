// The tower makes a wind meter, the Greek stage makes a landing field,
// and the fair has an outside source of power after all.
import { offset, span, yaw, tau, wrap, inside, stops } from './paper-plan.js';
import { milk, cream, ink, straw, ochre, gold, brick, vermilion, peach, pine, wine, holder } from './paper-cut.js';
import { balcony, camp, towerClutch, sceneCentre } from './paper-campus.js';
import { pads } from './paper-air.js';
import { elevator } from './paper-lifts.js';
import { byCoach } from './paper-tickets.js';
const { PI, sin, cos, abs, max } = Math;
const half = PI / 2,
  sea = 0x27707b,
  bronze = 0xac5a26,
  steel = 0x3b3535,
  leaf = 0x448066;
const windowSeat = [6.394, -8.011, balcony + 0.149];
const ribbon = [7.422, -11.483, balcony + 0.336];
// Eight belaying pins. A bevel gear turns the gull by one eighth for
// every cleat along the edge. Loose line on the floor resets on a fall.
function guide(angle, height = 0.162) {
  const dx = sin(angle),
    dz = cos(angle);
  const d = 1.751 / max(abs(dx), abs(dz));
  return [camp[0] + dx * d, camp[1] + dz * d, balcony + height];
}
function vane(a, b, r) {
  const [x, z] = camp,
    h = balcony;
  elevator(a, b, 'clock');
  const dial = b.turn(x, h, z);
  for (let i = 0; i < 8; i++) {
    const angle = (i * PI) / 4;
    const [u, v] = guide(angle),
      g = b.turn(u, h, v, angle);
    g.top(0, 0.028, 0, 0.259, 0.279, pine);
    g.tube(0, 0.031, 0, 0.085, 0.063, 0.048, bronze, 9);
    g.tube(0, 0.076, 0, 0.035, 0.031, 0.089, gold, 8);
    g.tube(0, 0.163, 0, 0.057, 0.051, 0.022, cream, 8);
    g.turn(0, 0.031, -0.206, 0, -half).label(
      0,
      0,
      0,
      0.173,
      0.121,
      ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'][i],
      pine,
      milk,
    );
  }
  for (let i = 0; i < 4; i++) {
    const track = dial.turn(0, 0, 0, i * half);
    track.top(0, 0.021, 1.736, 3.527, 0.066, bronze);
    for (let j = -15; j <= 15; j++) track.top(j * 0.11, 0.024, 1.738, 0.016, 0.056, cream);
  }
  // A little seat with a very long view. The counterweight lift on
  // the west side keeps this visit reversible.
  const chair = b.turn(windowSeat[0], h, windowSeat[1], -0.897);
  for (let k = -1; k <= 1; k++) chair.block(0, 0.116, k * 0.091, 0.511, 0.033, 0.085, 0x236e74);
  chair.block(0, 0.181, -0.141, 0.533, 0.072, 0.033, pine);
  chair.label(0, 0.218, -0.12, 0.417, 0.061, 'TRESTLE', gold, pine);
  for (let k of [-1, 1]) chair.block(0.192 * k, 0, 0, 0.024, 0.25, 0.279, bronze);
  a.block(windowSeat[0], windowSeat[1], 0.43, 0.394, h + 0.128, h);
  const pole = b.turn(ribbon[0], h, ribbon[1], PI);
  pole.tube(0, 0, 0, 0.018, 0.015, 0.893, steel, 8);
  pole.ball(0, 0.893, 0, 0.038, gold, 7);
  pole.front(0, 0.37, 0.012, 0.427, 0.216, pine);
  pole.label(0, 0.37, 0.023, 0.398, 0.197, 'BEAK', milk, sea);
  const flutter = a.cut();
  for (let j = 0; j < 9; j++) {
    const piece = (i, q) => [-i * 0.111, 0.054 * cos(i * 1.007) + q, 0.034 * sin(0.706 * i)];
    const end = j === 8;
    flutter.face(
      [piece(j, 0), piece(j + 1, 0), piece(j + 1, end ? 0.036 : 0.104), piece(j, 0.104)],
      j % 2 ? cream : brick,
    );
  }
  const flag = flutter.bake(a.group, 'Wind yarn', false);
  flag.position.set(ribbon[0], h + 0.693, ribbon[1]);
  const traveller = holder(a.group);
  const good = holder(a.group);
  const base = a.cut(),
    chain = a.cut(),
    blades = a.cut();
  base.block(0, -0.056, -0.194, 0.061, 0.047, 0.462, bronze);
  base.tube(0, -0.056, 0, 0.062, 0.047, 0.282, bronze, 9);
  base.tube(0, 0.132, 0, 0.059, 0.064, 0.093, brick, 8);
  base.turn(0, 0.204, 0, 0, half).tube(0, -0.155, 0, 0.048, 0.059, 0.375, pine, 9);
  base.ball(0, 0.209, 0.132, 0.081, milk, 9, 'paper', 0.069, 0.119);
  base.strut([0, 0.209, 0.203], [0, 0.194, 0.336], 0.014, ochre, 5);
  for (let k of [-1, 1]) {
    base.face(
      [
        [0, 0.246, 0.182],
        [k * 0.202, 0.268, -0.021],
        [k * 0.043, 0.261, -0.063],
      ],
      cream,
    );
    base.face(
      [
        [k * 0.202, 0.268, -0.021],
        [k * 0.304, 0.326, -0.217],
        [k * 0.103, 0.296, -0.106],
      ],
      milk,
    );
    base.face(
      [
        [k * 0.304, 0.326, -0.217],
        [k * 0.194, 0.302, -0.134],
        [k * 0.173, 0.31, -0.189],
      ],
      ink,
    );
    base.face(
      [
        [0, 0.211, -0.034],
        [0.124 * k, 0.256, -0.227],
        [0.027 * k, 0.267, -0.199],
      ],
      brick,
    );
    base.ball(k * 0.061, 0.243, 0.172, 0.011, ink, 6);
    base.face(
      [
        [0, 0.244, 0.219],
        [k * 0.043, 0.213, 0.219],
        [0, 0.207, 0.321],
      ],
      gold,
    );
    for (let j = 0; j < 5; j++) {
      const fin = blades.turn(0, 0, 0, 0, 0, (j * tau) / 5);
      fin.face(
        [
          [0, 0.026, 0],
          [k * 0.054, 0.156, 0.031 * k],
          [k * 0.019, 0.188, 0.029 * k],
          [0, 0.191, 0],
        ],
        j % 2 ? milk : vermilion,
      );
    }
  }
  blades.disc(0, 0, 0.018, 0.036, gold, 9);
  base.bake(traveller, 'The weather gull');
  const fan = blades.bake(traveller, 'Propeller');
  fan.position.set(0, 0.209, 0.344);
  chain.arc(0, 0, 0, 0.121, 0, tau, 0.027, vermilion, 15);
  chain.arc(0, 0, 0, 0.097, 0, tau, 0.024, gold, 14);
  chain.strut([0, -0.081, 0], [0, -0.21, 0], 0.015, brick);
  chain.bake(good, 'The handle');
  const cord = a.cut();
  cord.tube(0, 0, 0, 0.011, 0.011, 1, gold, 6);
  const line = cord.bake(a.group, 'The vane cord', false);
  let held = false,
    angle = PI;
  function near() {
    const [u, v, y] = a.pos;
    return abs(u - x) < 2.341 && abs(v - z) < 2.341 && abs(y - h) < 0.436;
  }
  function measure() {
    return guide(angle, 0.299);
  }
  function take() {
    held = true;
    a.sound('paper', a.pos, 0.118);
    a.study([x, z + 0.103, h + 6.911], [x, z, h], 5.641, () => near() && held, 48);
  }
  function hook(i) {
    held = false;
    a.sound('point', guide((i * PI) / 4), 0.156, 0.729);
    r.s.vane = i;
    const at = guide(PI / 2, 0.42);
    if (i === 2) {
      a.photo([at[0] + 0.918, at[1] + 1.164, at[2] + 0.437], [at[0] + 0.338, at[1], at[2] - 0.088], 47);
      r.next('vanes', [
        ['You', 'A little kick from the line. The blades start to turn, and a fresh tooth drops into the clock.'],
        ['You', 'The paper beside me is trembling too. There’s something written on the back of that seat.'],
      ]);
    } else a.ctx.save();
  }
  r.near(() => r.is('vanes') && !held, measure, 'Take the line', take, { radius: 0.912, priority: 0.57 });
  for (let i = 0; i < 8; i++) {
    r.near(
      () => held && r.is('vanes'),
      guide((i * PI) / 4),
      'Hitch the line',
      () => hook(i),
      { radius: 0.691 },
    );
  }
  a.animate((dt, t, reset, real = dt) => {
    if (reset || !near() || !r.is('vanes')) held = false;
    const goal = held ? yaw(camp, a.pos) : (r.s.vane * PI) / 4;
    angle += wrap(goal - angle) * (reset ? 1 : 1 - Math.exp(-real * 13.71));
    const [u, v] = guide(angle);
    const dx = sin(angle),
      dz = cos(angle);
    traveller.position.set(u + 0.401 * dx, h + 0.201, v + 0.401 * dz);
    traveller.rotation.y = angle;
    good.position.set(u + 0.237 * dx, h + 0.29, v + 0.237 * dz);
    good.rotation.y = angle;
    good.rotation.x = held ? 0.521 : 0.146;
    line.visible = held;
    if (held) {
      line.position.copy(good.position);
      const [x, z, y] = a.pos;
      const du = x - line.position.x,
        dv = z - line.position.z,
        dy = y + (a.p.form === 'cat' ? 0.186 : 0.076) - line.position.y;
      line.rotation.set(Math.atan2(Math.hypot(du, dv), dy), Math.atan2(du, dv), 0, 'YXZ');
      line.scale.y = Math.hypot(du, dv, dy);
    }
    good.visible = r.reached('vanes');
    if (!held && r.s.vane === 2) fan.rotation.z -= real * 5.783;
    flag.rotation.z = 0.126 * sin(a.time * 5.16) + 0.067 * cos(a.time * 1.806);
    flag.rotation.y = 0.156 * sin(a.time * 2.918);
  });
  r.inspect(
    'clutch',
    towerClutch,
    'Engage the clutch',
    [
      ['You', 'A brass wheel pressed against a leather belt. Like the one at the works, only much smaller.'],
      [
        'Stamped on the case',
        'Wound up by the weather. If the clock loses time, inspect the vane behind the bells.',
      ],
    ],
    { radius: 1.046, eye: (p) => a.photo([8.526, -7.652, 6.891], p, 49) },
  );
  r.inspect(
    'teethTop',
    ribbon,
    'Check the wind',
    [
      [
        'You',
        'A little gull caught in a guide. The line slides all the way round the balcony and hitches to any of eight pins.',
      ],
      ['On the pin', 'Beak into the wind.'],
      ['You', 'The ribbon streams out toward the bay.'],
    ],
    { radius: 1.133, eye: () => a.photo([8.739, -12.564, 7.455], [7.532, -11.221, 6.981], 51) },
  );
  r.inspect(
    'seat',
    windowSeat,
    'Try the window seat',
    [
      ['On the back', 'For Dad, when your shift is over. P.'],
      [
        'You',
        'There’s a whole second fair up here, on the roofs. Jump off, then jump again in the air to open the ticket.',
      ],
      ['Penny, through a paper horn', 'How low can you fly? Try the arch at Sather Gate! We’re doing a test!'],
    ],
    { radius: 1.139, eye: () => a.photo([6.176, -8.026, 7.288], [4.27, 0.187, 3.194], 69) },
  );
}
const banner = [8.357, -2.433, 0.994],
  vent = [18.114, 10.352, 0.589],
  valve = [18.688, 17.867, 0.549];
const carpet = [sceneCentre[0], 11.926, 0.36];
// The audience can stand below the launch platform and watch a
// landing. The entire staircase also takes the short stride of a rat.
function stand(a, b) {
  const [x, z, h] = pads.stage;
  const g = b.turn(x - 0.716, 0, z);
  const dx = 3.941,
    dz = 2.615;
  g.shadow(0, 0.007, 0, 6.526, 4.757);
  g.card(0, h - 0.137, 0, dx, 0.137, dz, 0xe1a760);
  g.block(0, h - 0.176, 0, dx - 0.104, 0.077, dz - 0.097, sea);
  a.block(x - 0.716, z, dx, dz, h, h - 0.187);
  for (const k of [-1, 1]) {
    for (const j of [-1, 1]) {
      const u = (dx * 0.5 - 0.181) * k,
        v = (dz * 0.5 - 0.125) * j;
      const col = g.turn(u, 0, v);
      col.block(0, 0, 0, 0.12, h - 0.157, 0.118, sea);
      col.card(0, 0, 0, 0.22, 0.369, 0.202, leaf);
      col.block(0, 0.351, 0, 0.214, 0.131, 0.194, gold);
      col.card(0, h - 0.49, 0, 0.241, 0.345, 0.262, sea);
      col.block(0, h - 0.476, 0, 0.268, 0.104, 0.277, cream);
      col.strut([0, h - 0.774, 0], [-0.643 * k, h - 0.146, 0], 0.052, sea, 5);
      col.strut([0, h - 0.696, 0], [0, h - 0.116, -0.571 * j], 0.051, sea, 5);
      a.block(x - 0.716 + u, z + v, 0.159, 0.154, h - 0.137);
    }
    const u = g.turn((dx / 2 - 0.105) * k, 0, 0, k * half);
    u.block(0, h - 0.568, 0.075, 1.926, 0.391, 0.064, wine);
    u.label(0, h - 0.385, 0.112, 1.851, 0.335, 'FLYING CIRCUS', milk, wine, 'bold serif');
    for (let i = -5; i <= 5; i++) {
      const v = 0.162 * i;
      u.face(
        [
          [v - 0.079, h - 0.536, 0.092],
          [v + 0.079, h - 0.536, 0.092],
          [v, h - 0.733, 0.113],
        ],
        i % 2 ? milk : vermilion,
      );
      u.disc(v, h - 0.603, 0.113, 0.032, ochre, 7, 'lit');
    }
  }
  const theatre = g.turn(0.508, 0, 1.163);
  theatre.block(0, h - 0.508, 0.077, 2.066, 0.416, 0.063, sea);
  theatre.label(0, h - 0.302, 0.116, 2.001, 0.367, 'PRESS    •    STAND', cream, sea);
  for (let i = -2; i <= 2; i++) {
    const k = i + 0.533;
    g.block(k * 0.626, 0.016, -1.124, 0.552, 0.316, 0.157, k % 2 > 0 ? cream : peach);
    g.front(k * 0.626, 0.242, -1.042, 0.481, 0.126, wine);
    g.top(k * 0.626, 0.336, -1.124, 0.322, 0.111, steel);
    a.block(x - 0.716 + k * 0.626, z - 1.119, 0.557, 0.156, 0.334);
  }
  const step = h / 22,
    stairs = b.turn(4.512, 0, z + dz / 2);
  for (let j = 0; j < 22; j++) {
    const v = (22 - j - 0.5) * 0.161,
      y = step * (j + 1);
    stairs.card(0, 0, v, 1.024, y, 0.162, j % 2 ? 0xd99453 : 0xc57f49);
    stairs.top(0, y + 0.003, v + 0.057, 0.99, 0.017, cream);
    stairs.top(-0.427, y + 0.004, v, 0.039, 0.154, sea);
    stairs.top(0.427, y + 0.004, v, 0.039, 0.154, sea);
    a.block(4.512, z + dz / 2 + v, 1.026, 0.163, y);
  }
  a.lamp(6.119, 1.815, 11.781, 2.556, 3.61, 0xffbe68);
}
function signs(a, b, r) {
  const gate = b.turn(banner[0], banner[2], banner[1]);
  gate.front(0, 0, 0.021, 0.414, 1.038, vermilion);
  gate.front(0, 0, 0.023, 0.362, 0.955, wine);
  gate.label(0, 0.239, 0.024, 0.339, 0.218, 'GREEK', cream, wine, 'bold serif');
  gate.label(0, -0.042, 0.026, 0.331, 0.286, 'AIR', gold, wine, 'bold serif');
  gate.label(0, -0.329, 0.024, 0.326, 0.185, 'TODAY', cream, wine);
  for (let k of [-1, 1]) {
    gate.face(
      [
        [0, -0.505, 0.021],
        [0.212 * k, -0.505, 0.019],
        [0.213 * k, -0.746, 0.039],
      ],
      brick,
    );
    gate.strut([k * 0.288, k * 0.542, 0.032], [-k * 0.288, k * 0.542, 0.032], 0.014, bronze, 5);
  }
  const rug = a.cut();
  const stage = rug.turn(carpet[0], carpet[2], carpet[1]);
  stage.top(0, 0.003, 0, 2.015, 1.577, brick);
  stage.top(0, 0.005, 0, 1.853, 1.452, vermilion);
  stage.top(0, 0.009, 0, 1.701, 1.274, brick);
  stage.turn(0, 0.011, 0, 0, -half).arc(0, 0, 0, 0.477, 0, tau, 0.038, gold, 24);
  for (let k of [-1, 1]) {
    stage.top(k * 0.932, 0.01, 0, 0.017, 1.509, gold);
    stage.top(0, 0.011, k * 0.747, 1.881, 0.017, gold);
    stage.face(
      [
        [0, 0.012, 0.345],
        [k * 0.302, 0.012, -0.211],
        [0, 0.022, -0.061],
      ],
      cream,
    );
    stage.face(
      [
        [0, 0.012, 0.345],
        [k * 0.107, 0.013, -0.137],
        [0, 0.019, -0.064],
      ],
      gold,
    );
    for (let i = -8; i <= 8; i++) {
      const u = i * 0.08;
      stage.strut([1.001 * k, 0.006, u], [1.067 * k, 0.011, u + 0.017 * cos(i)], 0.013, gold, 4);
    }
  }
  const throwRug = rug.bake(a.group, 'Red carpet', false);
  a.animate(() => {
    throwRug.visible = r.reached('trouble') && !r.after('prize');
  });
  const [x, z] = vent;
  const grill = b.turn(x, 0, z, PI);
  grill.block(0, 0.098, 0, 1.652, 0.95, 0.197, straw);
  grill.front(0, 0.538, 0.101, 1.53, 0.746, steel);
  for (let i = -4; i <= 4; i++) grill.block(0, 0.519 + i * 0.077, 0.114, 1.526, 0.036, 0.046, bronze);
  for (let k = -1; k <= 1; k++) grill.block(k * 0.714, 0.136, 0.149, 0.053, 0.782, 0.038, cream);
  grill.label(0, 1.106, 0.122, 1.532, 0.272, 'EIGENSPACE   •   EXHAUST', gold, pine);
  a.block(x, z, 1.658, 0.279, 1.165);
  const tube = [
    [x + 0.534, 0.417, z],
    [20.859, 0.388, z],
    [20.997, 0.386, 10.721],
    [20.997, 0.386, 16.428],
    [20.632, 0.388, 16.831],
    [18.868, 0.368, 16.831],
    [18.688, 0.313, 17.138],
    [18.688, 0.292, 17.864],
    [17.922, 0.22, 17.864],
  ];
  // The air tube lies flush with the street so it never walls in an
  // animal that has stepped off the back of the seats.
  for (let j = 1; j < tube.length; j++) {
    const [u, , v] = tube[j],
      end = tube[j - 1];
    b.strut([end[0], 0.026, end[2]], [u, 0.026, v], 0.091, bronze, 8);
    b.tube(u, 0.011, v, 0.132, 0.113, 0.119, ochre, 7);
    const dx = u - end[0],
      dz = v - end[2];
    const n = Math.ceil(Math.hypot(dx, dz) / 0.779);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const at = [u - dx * t, 0.025, v - dz * t];
      const step = 0.026 / Math.hypot(dx, dz);
      b.strut(at, [at[0] + dx * step, 0.025, at[2] + dz * step], 0.114, cream, 9);
    }
    a.block((u + end[0]) / 2, (v + end[2]) / 2, abs(dx) + 0.117, abs(dz) + 0.117, 0.111);
  }
  const lamp = b.turn(valve[0], 0, valve[1]);
  lamp.tube(0, 0.041, 0, 0.187, 0.144, 0.24, bronze, 9);
  lamp.tube(0, 0.221, 0, 0.068, 0.059, 1.649, pine, 8);
  lamp.tube(0, 1.816, 0, 0.191, 0.214, 0.094, brick, 8);
  lamp.tube(0, 1.888, 0, 0.159, 0.204, 0.454, gold, 8, 'lit');
  lamp.tube(0, 2.241, 0, 0.231, 0.027, 0.247, sea, 8);
  lamp.ball(0, 2.497, 0, 0.072, ochre, 8);
  lamp.label(0, 1.49, 0.102, 1.014, 0.212, 'TELEGRAPH', cream, wine);
  a.round(valve[0], valve[1], 0.094, 2.566);
  a.lamp(valve[0], 1.873, valve[1], 1.77, 4.249, 0xffc65e);
  const wheel = a.cut();
  wheel.arc(0, 0, 0, 0.277, 0, tau, 0.044, brick, 19);
  wheel.arc(0, 0, 0.007, 0.25, 0, tau, 0.016, gold, 19);
  for (let i = 0; i < 3; i++)
    wheel.turn(0, 0, 0, 0, 0, (i * tau) / 3).front(0, 0.111, 0.003, 0.036, 0.212, vermilion);
  wheel.disc(0, 0, 0.016, 0.061, bronze, 9);
  wheel.disc(0.007, 0.201, 0.019, 0.041, cream, 7);
  const handle = wheel.bake(a.group, 'Crank');
  handle.position.set(valve[0], valve[2], valve[1] + 0.132);
  a.animate((dt, t, reset, actual = dt) => {
    const mark = r.after('valve') ? -4.712 : 0;
    handle.rotation.z += (mark - handle.rotation.z) * (reset ? 1 : 1 - Math.exp(-actual * 3.598));
  });
}
const flat = [-15.602, -1.957, 0.691],
  plan = [-9.449, -8.644, 0.739];
function wall(b) {
  const g = b.turn(...[plan[0], plan[2], plan[1], -half]);
  g.card(0, -0.569, 0, 1.974, 1.219, 0.082, bronze);
  g.front(0, 0, 0.049, 1.863, 1.107, pine);
  g.label(0, 0.438, 0.061, 1.762, 0.189, 'THE FOUR CORNERS', milk, pine);
  for (const [text, x, y, tint] of [
    ['FOUNDRY', -0.623, 0.187, peach],
    ['MARKET', -0.624, -0.393, gold],
    ['CITY HALL', 0.621, 0.187, peach],
    ['GATE', 0.623, -0.393, gold],
  ]) {
    g.label(x, y, 0.062, 0.503, 0.186, text, tint, pine);
    const left = x < 0 ? -1 : 1;
    g.strut([0.187 * left, -0.092, 0.068], [0.31 * left, y, 0.068], 0.012, cream, 4);
    g.strut([0.31 * left, y, 0.068], [0.367 * left, y, 0.068], 0.012, cream, 4);
    g.disc(0.312 * left, y, 0.074, 0.03, cream, 6);
  }
  g.front(0, -0.093, 0.055, 0.399, 0.026, cream);
  g.front(0, -0.226, 0.056, 0.027, 0.287, cream);
  g.disc(0, -0.39, 0.062, 0.07, milk, 9);
  g.disc(0, -0.093, 0.07, 0.04, cream, 6);
  const door = b.turn(flat[0], flat[2], flat[1]);
  door.card(0, -0.183, 0, 0.667, 0.37, 0.033, wine);
  door.label(0, 0.129, 0.019, 0.616, 0.089, 'M A R K E T', cream, wine, 'bold serif');
  for (const [i, name] of ['FOUNDRY', 'CITY HALL', 'GATE', 'MARKET'].entries()) {
    const x = ((i % 2) - 0.5) * 0.305,
      y = i < 2 ? 0.021 : -0.108;
    door.label(x, y, 0.022, 0.277, 0.094, name, wine, cream);
    door.disc(x, y + 0.044, 0.023, 0.008, gold, 7);
  }
  door.label(0, 0.103, 0.025, 0.581, 0.127, 'THE BETTING', milk, wine, 'bold serif');
}
function flyingTest(a, r) {
  let coast = 0;
  r.on('arch', 'arch', (flight) => {
    if (flight.travel < 1.082) return;
    a.sound('whistle', a.pos, 0.08, 0.73);
    r.next('arch');
  });
  r.on('fold', 'wings', (cause, m) => {
    if (m.travel > 4.167 && m.peak > 1.123) coast = 0.963;
  });
  a.animate((dt, t, reset) => {
    if (reset) coast = 0;
    if (!dt) return;
    if (r.is('wings') && coast > 0) {
      if (a.grounded) {
        const [x, z, h] = a.pos;
        coast = 0;
        if (abs(x - carpet[0]) < 1.034 && abs(z - carpet[1]) < 0.823 && abs(h - carpet[2]) < 0.073) {
          a.photo([18.756, 13.289, 1.144], [18.336, 11.968, 0.555], 50);
          r.next('wings', [
            ['You', 'The rug gives an inch. A little wheel winds itself tight.'],
            ['Oriel', 'You’ll have to sell me that trick. I could use it on the horses.'],
            ['Bevel', 'Better yet, put a sail on the car. Take a little wind back every time we brake.'],
            ['Penny', 'Or give it a fan and sail along all the time! There’s one behind the theatre.'],
          ]);
        }
      } else if (coast > 0) coast -= dt;
    }
    if (r.is('coastHome')) {
      const m = a.air.flight;
      if (!m || m.travel < 7 || !m.seen.includes('Greek')) return;
      const [x, z, y] = a.pos;
      if (y > 0.126 && span([x, z], stops.telegraph.at) < 1.382) {
        a.sound('whistle', a.pos, 0.084, 1.22);
        r.next('coastHome');
      }
    }
  });
}
export function weather(a, r) {
  const b = a.plate;
  vane(a, b, r);
  stand(a, b);
  signs(a, b, r);
  wall(b);
  flyingTest(a, r);
  r.inspect(
    'linen',
    banner,
    'Read the handbill',
    [
      ['Under the wire', 'Penny and the Famous Button, today at the Greek. Low flying and silk landings.'],
      ['You', 'Penny has drawn a crown on the button. And crossed out the word “button” in favour of “cat”.'],
    ],
    { radius: 1.137, up: 1.108, eye: (q) => a.photo([8.954, -1.442, 1.232], q, 61) },
  );
  r.meet('trouble', 'Oriel', [
    [
      'Oriel',
      'She sold me a seat for an exhibition of flying. She’s promised me a landing without a single paw on the ground to catch you.',
    ],
    ['You', 'What have you been doing to the rug?'],
    [
      'Oriel',
      'It’s a spring scale. Do try and come down on the red. The best view of us is from the press stand across the tracks.',
    ],
  ]);
  r.inspect(
    'vent',
    vent,
    'Trace the air pipe',
    [
      [
        'You',
        'Up through the warm pipe, into the hall. I know that humming. It cools the picture machine in Eigenspace.',
      ],
      ['You', 'A little brass pipe takes the warm air down the side of the theatre, to a lamp in the gardens.'],
    ],
    { radius: 1.219, eye: (q) => a.photo([17.787, 8.916, 0.984], q, 61) },
  );
  r.inspect(
    'valve',
    valve,
    'Open the air pipe',
    [
      ['Penny', 'We’ve got a wind of our own! What would you bet we can get to Telegraph on it?'],
      ['You', 'All the way back across the rails?'],
      ['Penny', 'Let me look at you sideways. Yes. I like our chances.'],
    ],
    { eye: () => a.photo([18.887, 19.532, 1.057], [17.836, 17.914, 0.414], 62) },
  );
  r.meet('plans', 'Bevel', [
    ['You', 'There’s enough breeze from the picture machine to lift us right over Telegraph.'],
    ['Penny', 'And we could run our own fan off the tram wheels!'],
    ['Bevel', 'Try it. The fan takes more out of the wheels than the sail can ever put back.'],
    ['Penny', 'Who’s paying for the picture machine?'],
    [
      'Bevel',
      'That is an excellent question to ask someone taller. Meanwhile, let’s use the air they’re throwing away.',
    ],
    ['Bevel', 'One little problem. Do you know how many seats we’ve sold?'],
  ]);
  r.inspect(
    'count',
    () => byCoach(a, 0.625, null),
    'Count the straps',
    [
      ['You', 'Six loops of leather on either side. Each one labelled for a different stop.'],
      ['You', 'Four have little slips of paper attached. Odds in ink. All four from the Market.'],
    ],
    {
      radius: 1.173,
      lip: 0.421,
      eye: () => {
        const car = a.rail.location;
        const [x] = inside(a.pos, car),
          k = x < 0 ? -1 : 1;
        a.photo(offset(car, 1.246 * k, 0.254, 0.716), offset(car, 0.429 * k, 0.039, 0.651), 56);
      },
    },
  );
  r.inspect(
    'neighbours',
    flat,
    'Read the betting slips',
    [
      ['At the Market', 'Foundry, two to one. City Hall, even. Sather Gate, seven to one and a pound of sugar.'],
      ['You', 'And on the Market, a whole jar of honey. What’s the bet?'],
      ['In smaller letters', 'Which of us will see the new car at our stop? Map round the back of City Hall.'],
    ],
    { radius: 1.054, eye: (q) => a.photo([-15.807, -1.182, 0.853], q, 54) },
  );
  r.inspect(
    'reach',
    plan,
    'Read the chalk map',
    [
      [
        'You',
        'There are four ways across town and no way back until you reach the Depot. The car can visit exactly one of those four stops on a circuit.',
      ],
      [
        'You',
        'Under the drawing, a little purple horse. Under the horse, another bet. The handwriting is Oriel’s.',
      ],
    ],
    { up: 0.872, eye: (q) => a.photo([-11.373, -8.578, 0.81], q, 46) },
  );
  r.meet('hour', 'Oriel', [
    ['Oriel', 'Oh, yes. I’ve backed all four. Four journeys in a row, same car, same winding. Nobody steering.'],
    ['You', 'How much did you bet?'],
    ['Oriel', 'The carousel.'],
    ['You', 'The whole carousel?'],
    ['Oriel', 'I believe I said that. You might want to try the route drum at the Foundry.'],
  ]);
}

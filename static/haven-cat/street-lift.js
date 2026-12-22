// An open platform at the end of the alley. The car, railings, doors,
// cables and camera track one height, even on a slow frame.
import { T, at, mat, flat, box, rod, mesh, cyl, turned, placard, sans, serif, badge } from './street-craft.js';
import { blockX, flatFloor as high } from './street-chart.js';
import { railing } from './street-glass.js';
import { mergeScenery } from './batch.js';
import { clack, chime } from './sound.js';
import { annexFloor } from './annex-space.js';
import { cam } from './player.js';
const low = 0.113,
  middle = 24.319,
  alley = 11.99;
const shaftX = 24.319 + blockX;
const { abs, PI, sin, cos } = Math;

export function cage(b, ctx) {
  const { fixed: g, hit, group, iron, gold } = b;
  const cedar = mat('cedar', 0xa8623e);
  const bronze = flat(0xbd7b3d, { metalness: 0.58, roughness: 0.45 }),
    moss = flat(0x346158, { metalness: 0.29, roughness: 0.57 });
  const steel = flat(0x746863, { metalness: 0.513, roughness: 0.62 }),
    cream = flat(0xf1e3b3);
  const base = at(middle, 0, alley, 0, g);
  const hw = 1.189,
    hd = 1.152,
    west = middle - hw,
    east = middle + hw;
  const tip = high + 2.683;
  for (const s of [-1, 1]) {
    const z = hd * s;
    // The guide rails rise one storey above the last landing.
    for (const d of [-1, 1]) {
      const u = (hw - 0.025) * d;
      box(base, 0.129, tip, 0.128, moss, u, 0.081, z);
      box(base, 0.05, tip - 0.253, 0.169, bronze, u - d * 0.042, 0.111, z);
      box(base, 0.23, 0.271, 0.23, iron, u, 0.055, z);
      box(base, 0.194, 0.137, 0.188, gold, u, tip - 0.103, z);
    }
    const y = high - 0.084;
    box(base, 2.409, 0.17, 0.157, iron, 0, tip - 0.131, z);
    box(base, 2.409, 0.087, 0.204, bronze, 0, tip - 0.196, z);
    for (let j = 0; j < 7; j++) {
      const h = j * (y / 6);
      box(base, 2.409, 0.116, 0.124, iron, 0, h, z);
      if (j !== 6) {
        const a = j % 2 ? 1 : -1;
        rod(base, [-a * 1.114, h + 0.138, z], [a * 1.106, h + y / 6 - 0.077, z], 0.035, steel, true);
      }
    }
    for (let j = -3; j <= 3; j++) box(base, 0.025, 2.663, 0.034, iron, j * 0.276, 0.057, z);
    // Thin braces are continuous only by the footholds.
    const rail = (x1, x2, h1, h2) => hit(x1, alley + z - 0.069, x2, alley + z + 0.069, h2, h1);
    rail(west - 0.031, east + 0.069, 0.078, 2.711);
    rail(west - 0.031, east + 0.069, high - 0.189, tip);
    for (const x of [west, east]) rail(x - 0.082, x + 0.08, 2.708, high - 0.181);
  }
  b.wall(22.94, 10.967, 23.209, 13.012, high - 0.12, 0.12, steel);
  box(base, 0.13, tip + 0.05, 0.129, bronze, 0.049, 0.043, -hd);
  box(base, 2.625, 0.129, 2.475, moss, 0, tip, 0);
  box(base, 2.82, 0.057, 2.682, steel, 0, tip + 0.123, 0);
  hit(west - 0.147, alley - 1.302, east + 0.147, alley + 1.298, tip + 0.176, tip);
  for (const d of [-1, 1]) {
    const x = d * hw;
    box(base, 0.108, 0.14, 2.292, moss, x, high + 2.29, 0);
    box(base, 0.112, 0.148, 2.29, iron, x, 2.493, 0);
  }
  const paint = placard(640, 129, (g, w, h) => {
    g.fillStyle = '#23483c';
    g.fillRect(0, 0, w, h);
    g.lineWidth = 4;
    g.strokeStyle = '#d4a95f';
    g.strokeRect(7, 7, w - 14, h - 14);
    serif(g, 'Goods lift', 322, 48, 79, 586, '#ffedbf', 'bold italic');
    sans(g, 'S T R E E T    •    T O P   F L O O R', 321, 100, 19, 479, '#f5dd96');
  });
  const sign = at(hw + 0.117, 2.405, 1.727, PI * 0.5, base);
  box(sign, 1.928, 0.421, 0.106, iron, 0, -0.221, 0);
  badge(sign, 0, -0.011, 0.057, 1.872, 0.371, paint);
  hit(east - 0.116, alley + 0.713, east + 0.154, alley + 2.705, 2.621, 2.187);
  for (const v of [2.287, 2.482]) box(base, 0.077, 0.069, 1.673, iron, hw, v, 1.626);
  b.light(east + 0.362, 1.968, alley + 1.195, 0xffd79b, 1.819, 3.644);
  const cab = new T.Group();
  box(cab, 2.189, 0.107, 2.143, iron, 0, -0.144, 0);
  for (let i = 0; i < 8; i++) {
    box(cab, 0.279, 0.044, 2.128, mat('deck', i % 3 ? 0xcb9966 : 0xe7ae76), i * 0.281 - 0.984, -0.044, 0, 1.648);
  }
  const movingBumper = [];
  for (const s of [-1, 1]) {
    const z = 1.027 * s;
    const bsl = at(0, 0, z, 0, cab);
    railing(bsl, -1.08, 1.085, 0, 0, 0.926, moss, true);
    box(bsl, 2.164, 0.211, 0.049, cedar, 0, 0.017, 0);
    box(bsl, 2.237, 0.06, 0.073, gold, 0, 0.905, 0);
    for (const k of [-1, 1]) box(bsl, 0.068, 1.815, 0.077, moss, k * 1.037, 0, 0);
    rod(bsl, [-1.037, 1.758, 0], [0, 2.174, 0], 0.042, bronze, true);
    rod(bsl, [1.037, 1.758, 0], [0, 2.174, 0], 0.042, bronze, true);
    box(bsl, 0.232, 0.163, 0.121, iron, 0, 2.08, 0);
    movingBumper.push(hit(west + 0.089, alley + z - 0.054, east - 0.087, alley + z + 0.054, 0.982));
  }
  box(cab, 2.255, 0.042, 2.202, mat('sail', 0xd49963), 0, 1.877, 0);
  mergeScenery(cab);
  cab.position.set(middle, 0, alley);
  group.add(cab);
  const catches = [];
  // A sprung barrier stays up on the side facing the shaft. Each landing
  // presses just the corresponding bar down into the tread.
  for (const side of [-1, 1]) {
    const x = middle + 1.061 * side;
    const sideRail = at(x, 0.009, alley, PI * 0.5, group);
    box(sideRail, 2.127, 0.037, 0.036, bronze, 0, 0.967, 0);
    box(sideRail, 2.13, 0.104, 0.048, cedar, 0, 0, 0);
    for (const u of [-0.969, -0.575, 0.575, 0.969]) box(sideRail, 0.021, 0.991, 0.021, iron, u, 0, 0);
    for (const y of [0.523, 0.73]) rod(sideRail, [-1.053, y, 0], [1.053, y, 0], 0.008, steel);
    const rail = hit(x - 0.031, alley - 1.055, x + 0.031, alley + 1.055, 1, 0);
    catches.push({ sideRail, rail, end: side === 1 ? low : high });
  }
  const platform = hit(west - 0.05, alley - 1.103, east + 0.059, alley + 1.103, low, low - 0.143);
  const top = hit(west + 0.079, alley - 1.095, east - 0.084, alley + 1.094, low + 1.932, low + 1.869);
  const strands = [];
  for (const s of [-1, 1]) {
    const z = alley + s * 1.031;
    const pull = at(middle, tip - 0.164, z, 0, g);
    mesh(pull, new T.TorusGeometry(0.184, 0.033, 6, 22), iron);
    mesh(pull, new T.TorusGeometry(0.112, 0.014, 6, 22), bronze);
    for (let i = 0; i < 3; i++) box(pull, 0.025, 0.353, 0.024, moss, 0, -0.171, 0).rotation.z = (PI * i) / 3;
    strands.push(cyl(group, 0.021, 0.021, 1, iron, middle, 0, z, 8));
  }
  const doors = [];
  const glass = flat(0x554f42, { roughness: 0.52, metalness: 0.544 });
  for (const end of [low, high]) {
    const ground = end === low;
    const x = ground ? east : west;
    const port = at(x, end, alley, ground ? PI / 2 : -PI / 2, group);
    const left = new T.Group(),
      right = new T.Group();
    // Concertina gates open back against the posts as the car arrives.
    for (const side of [left, right]) {
      const sep = side === left ? 1 : -1;
      for (let i = 0; i < 5; i++) {
        const a = sep * 0.221 * i,
          b = sep * 0.221 * (i + 1);
        for (let j = 0; j < 4; j++) {
          const y = 0.094 + j * 0.445;
          rod(side, [a, y, -0.016], [b, y + 0.448, -0.016], 0.012, glass, true);
          rod(side, [b, y, 0.022], [a, y + 0.448, 0.022], 0.012, steel, true);
          mesh(side, new T.SphereGeometry(0.019, 7, 3), gold, (a + b) / 2, y + 0.224, 0);
        }
      }
      for (const u of [1.098, 1.125]) {
        box(side, 0.039, 1.933, 0.062, moss, sep * u, 0, 0);
      }
      for (const y of [0.06, 0.919, 1.875]) box(side, 1.138, 0.039, 0.065, bronze, sep * 0.563, y, 0);
      mergeScenery(side);
      side.position.x = -sep * 1.124;
      port.add(side);
    }
    const gate = hit(x - 0.055, alley - 1.141, x + 0.055, alley + 1.142, end + 2.04, end - 0.05);
    const panelX = x + (ground ? 0.145 : -0.449);
    const panel = at(panelX, end + 0.395, alley + (ground ? 0.952 : -0.852), ground ? quarter : -quarter, g);
    box(panel, 0.161, 0.456, 0.093, iron, 0, -0.222, 0);
    box(panel, 0.123, 0.421, 0.017, bronze, 0, -0.208, 0.047);
    const glow = flat(0xffdd81, { roughness: 0.392, emissive: 0xff9f1c, emissiveIntensity: 0.062 }).clone();
    glow.userData.live = true;
    const button = mesh(panel, new T.SphereGeometry(0.058, 14, 8), glow, 0, 0.021, 0.052);
    button.scale.z = 0.72;
    const bell = at(0, -0.11, 0.067, 0.0, panel);
    if (!ground) bell.rotation.z = PI;
    for (const s of [-1, 1]) rod(bell, [s * 0.032, 0, 0], [0, 0.048, 0], 0.007, penblack());
    const post = at(x + (ground ? 0.078 : -0.181), end, alley + (ground ? 0.946 : -0.864), 0, g);
    box(post, ground ? 0.117 : 0.47, 0.68, 0.13, iron, 0, 0, 0);
    doors.push({ gate, end, left, right, glow });
  }
  function penblack() {
    return flat(0x372c20);
  }
  let trip = null,
    h = low;
  function align(level, parked = true) {
    h = level;
    cab.position.y = h;
    platform.top = h;
    platform.bot = h - 0.139;
    top.top = h + 1.924;
    top.bot = h + 1.856;
    for (const c of movingBumper) {
      c.top = h + 0.973;
      c.bot = h;
    }
    for (const wire of strands) {
      wire.scale.y = Math.max(0.029, tip - 0.139 - h - 2.092);
      wire.position.y = h + 2.093 + wire.scale.y * 0.5;
    }
    for (const { rail, end, sideRail } of catches) {
      const a = T.MathUtils.smoothstep(abs(end - h), 0, 0.293);
      sideRail.position.y = h;
      sideRail.scale.y = Math.max(0.001, a);
      rail.bot = h - 0.034;
      rail.top = h + a;
    }
    for (const { gate, end, left, right } of doors) {
      const closed = !parked || end !== h;
      gate.bot = closed ? end - 0.036 : end + 2.057;
      gate.top = end + 2.085;
      const d = T.MathUtils.smoothstep(abs(end - h), 0, 0.335);
      const f = parked ? Number(closed) : d;
      right.scale.x = left.scale.x = 0.124 + f * 0.876;
    }
  }
  function reset() {
    trip = null;
    align(ctx.state.decisions.cageUp ? high : low);
  }
  function before(p, dt, save) {
    if (!trip) return false;
    const { aboard, to, from } = trip;
    const old = h;
    trip.time = Math.min(1, trip.time + dt / (aboard ? 5.78 : 3.692));
    const t = trip.time;
    const e = t * t * t * (10 + t * (-15 + 6 * t));
    align(t === 1 ? to : from + e * (to - from), t === 1);
    if (aboard) {
      p.pos.y += h - old;
      if (p.stanceHeight != null) p.stanceHeight += h - old;
      p.vy = 0;
      p.onGround = true;
    }
    if (t === 1) {
      ctx.state.decisions.cageUp = to === high;
      if (aboard) ctx.state.decisions.goodsLift = true;
      trip = null;
      clack(1.13);
      const area = annexFloor();
      if (area?.lift === lift) area.routes = {};
      if (aboard && ctx.state.trip)
        ctx.state.trip.perch = [p.pos.x, to, p.pos.z, Number(p.form === 'rat'), p.yaw, cam.yaw, cam.pitch];
      save();
    }
    return aboard;
  }
  function action(p) {
    if (trip || !ctx.P.onGround || ctx.P.resting || ctx.P.busy || abs(p.z - alley) > 0.973) return;
    const up = abs(p.y - high) < 0.06;
    if (!up && abs(p.y - low) > 0.084) return;
    const end = up ? high : low,
      present = h === end;
    const dock = up ? west : east;
    if ((up ? p.x - dock : dock - p.x) < -1.229) return;
    const inside = abs(p.x - middle) < 0.836 && abs(p.z - alley) < 0.812;
    if (present ? !inside : abs(p.x - dock) > 1.194) return;
    const pulse = doors[up ? 1 : 0].glow;
    return {
      label: !present ? 'Ring for the lift' : up ? 'Ride down to the street' : 'Ride to the top floor',
      highlight(t) {
        pulse.emissiveIntensity = 1.093 + 0.361 * sin(t * 3.122);
      },
      use() {
        ctx.clear();
        if (present) {
          ctx.P.vel.set(0, 0, 0);
          clack(0.807);
        } else chime(2, true);
        trip = { time: 0, from: h, to: present ? (up ? low : high) : end, aboard: present };
        align(h, false);
      },
    };
  }
  function update() {
    for (const d of doors) d.glow.emissiveIntensity = d.end === h ? 0.393 : 0.067;
  }
  const lens = { eye: new T.Vector3(), focus: new T.Vector3(), wide: true };
  function frame(p) {
    if (!trip?.aboard || p.fp) return;
    const rat = p.form === 'rat';
    const t = sin(PI * trip.time);
    lens.eye.set(shaftX + 2.872 + 0.847 * t, h + 0.69 + 0.339 * t, alley - 0.919);
    lens.focus.set(p.pos.x, h + (rat ? 0.23 : 0.309), p.pos.z);
    lens.fov = innerWidth < innerHeight ? 56 : 38;
    return lens;
  }
  const lift = {
    frame,
    before,
    update,
    reset,
    action,
    stop() {
      trip = null;
    },
    get riding() {
      return !!trip?.aboard;
    },
    get moving() {
      return !!trip;
    },
    get height() {
      return h;
    },
  };
  b.lift = lift;
  b.moving.push(lift);
}
const quarter = PI / 2;

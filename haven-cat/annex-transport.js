import {
  at,
  box,
  rod,
  mat,
  iron,
  brass,
  oak,
  trim,
  disc,
  ring,
  pale,
  luminous,
  flat,
  textPlate,
  contact,
} from './annex-art.js';
const { abs, min, sign, cos, sin, PI } = Math;
export const load = (r) => (r.p.form === 'cat' ? 4 : 1);
export function steps(value, target, speed, dt) {
  const d = target - value;
  return value + sign(d) * min(abs(d), speed * min(dt, 0.065));
}
// Each lift sits in a solid concertina enclosure. Its footprint never changes.
// A passenger can walk, jump, change form or fall off at any point.
export function platform(r, x, z, w, d, low, high, name, metal = false) {
  const a = at(x, low, z, 0, r.live);
  const c = r.block(x, z, w, d, low);
  const base = at(x, 0, z, 0, r.fixed);
  const skin = metal ? mat('slate', 0x4a6869) : mat('deck', 0x975436);
  const shaft = at(0, 0, 0, 0, a);
  box(shaft, w - 0.093, 1, d - 0.093, skin, 0, -1, 0, 1.05);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const u = side * (w / 2 - 0.067),
        v = end * (d / 2 - 0.067);
      box(shaft, 0.074, 1, 0.076, iron(), u, -1, v);
      rod(shaft, [u * 0.88, 0, end * (d / 2 - 0.03)], [0, -0.931, end * (d / 2 - 0.03)], 0.02, brass());
      rod(shaft, [side * (w / 2 - 0.03), 0, v * 0.88], [side * (w / 2 - 0.03), -0.931, 0], 0.02, brass());
    }
    box(a, w, 0.026, 0.041, brass(), 0, -0.025, side * (d / 2 - 0.034));
    box(a, 0.041, 0.026, d, brass(), side * (w / 2 - 0.034), -0.025, 0);
    if (name) textPlate(a, side * (w / 2 + 0.004), -0.186, 0, name, 0.715, 0.155, (side * PI) / 2);
  }
  box(a, w, 0.121, d, metal ? mat('sandstone', 0x93aeab) : oak(), 0, -0.123, 0);
  box(a, w, 0.032, d, iron(), 0, -0.119, 0);
  contact(base, 0, 0, 0, 1.641 * w, d * 1.621);
  const on = (margin = 0.02) =>
    r.p.onGround &&
    abs(r.px - x) < w * 0.5 - margin &&
    abs(r.pz - z) < d * 0.5 - margin &&
    abs(r.p.pos.y - c.top) < 0.064;
  const set = (y) => {
    const was = c.top;
    shaft.scale.y = Math.max(0.009, y);
    a.position.y = c.top = y;
    if (was < 0.13 !== y < 0.13 || was < 0.26 !== y < 0.26) r.invalidate();
  };
  const step = (target, dt, speed = 0.949) => {
    const y = steps(c.top, target, speed, dt);
    const ride = on(0);
    set(y);
    if (ride) r.p.pos.y = y;
    return y;
  };
  set(low);
  return {
    on,
    a,
    c,
    step,
    set,
    low,
    high,
    get y() {
      return c.top;
    },
  };
}
export function scaleDial(r, x, y, z, max, title, yaw = 0, radius = 0.514) {
  const g = at(x, y, z, yaw, r.fixed);
  const a = at(x, y, z, yaw, r.live);
  const sx = radius / 0.514;
  g.scale.setScalar(sx);
  a.scale.setScalar(sx);
  disc(g, 0, 0, 0, 0.559, 0.13, trim());
  disc(g, 0, 0, 0.049, 0.511, 0.036, pale());
  ring(g, 0, 0, 0.069, 0.511, 0.028, brass());
  const turn = (v) => -1.426 + (2.852 * v) / max;
  for (let i = 0; i <= max; i++) {
    const angle = turn(i);
    rod(
      g,
      [0.339 * sin(angle), 0.339 * cos(angle), 0.071],
      [0.409 * sin(angle), 0.409 * cos(angle), 0.071],
      0.013,
      iron(),
    );
    textPlate(g, 0.431 * sin(angle), 0.431 * cos(angle), 0.077, String(i), 0.129, 0.097, 0, 'paper');
  }
  textPlate(g, 0, -0.234, 0.076, title, 0.573, 0.146);
  const hand = at(0, 0, 0.102, 0, a);
  rod(hand, [0, -0.104, 0], [0, 0.358, 0], 0.019, flat(0x912014));
  disc(hand, 0, 0, 0.01, 0.069, 0.062, brass());
  const hot = luminous(0x6dfff0, 1.16),
    dark = iron();
  const lamp = disc(a, 0, 0, 0.167, 0.033, 0.032, dark);
  return (value, ok, dt) => {
    hand.rotation.z += (-turn(value) - hand.rotation.z) * (1 - Math.exp(-dt * 17));
    lamp.material = ok ? hot : dark;
  };
}

// The travelling platform is free to move between its end stops. Player
// contact, control targets, shadows and the camera use the same translation.
export function trolley(r, x, z, width, depth, y) {
  const body = at(x, y, z, 0, r.live);
  const block = r.block(x, z, width, depth, y);
  block.envelope = { x1: r.x - 5.875, x2: r.x + 5.875, z1: r.z - 5.875, z2: r.z + 5.875 };
  const controls = [];
  const riding = () =>
    r.p.onGround &&
    Math.abs(r.px - body.position.x) < width / 2 + 0.004 &&
    Math.abs(r.pz - body.position.z) < depth / 2 + 0.004 &&
    Math.abs(r.p.pos.y - y) < 0.051;
  const move = (u, v, carry = true, nextY = y) => {
    const dx = u - body.position.x,
      dz = v - body.position.z;
    if (carry && riding()) {
      const p = r.p;
      p.pos.x += dx;
      p.pos.z += dz;
      p.pos.y += nextY - y;
      p.group.position.x += dx;
      p.group.position.z += dz;
      p.group.position.y += nextY - y;
    }
    y = block.top = nextY;
    body.position.set(u, y, v);
    block.x1 = r.x + u - width / 2;
    block.x2 = r.x + u + width / 2;
    block.z1 = r.z + v - depth / 2;
    block.z2 = r.z + v + depth / 2;
    for (const { q, ox, oz, h } of controls) {
      q.u = u + ox;
      q.v = v + oz;
      q.h = y + h;
    }
  };
  const action = (ox, h, oz, label, use, options = {}) => {
    const q = r.action(x + ox, y + h, z + oz, label, use, options);
    controls.push({ q, ox, oz, h });
    return q;
  };
  return {
    body,
    block,
    riding,
    move,
    action,
    get x() {
      return body.position.x;
    },
    get z() {
      return body.position.z;
    },
  };
}

import { sat, smooth, span } from './paper-plan.js';
// The orange cotton strips above these working ventilators show the
// actual limits of their lift. Air outside the column stays still.
export const draughts = [
  { name: 'East', x: 16.359, z: -11.954, r: 2.167, power: 3.816, top: 8.839 },
  { name: 'University', x: 3.414, z: 2.331, r: 2.21, power: 2.961, top: 7.815 },
  { name: 'Pier', x: -22.462, z: 5.649, r: 2.491, power: 3.311, top: 7.893 },
  { name: 'West', x: -8.082, z: -20.871, r: 2.383, power: 3.172, top: 8.451 },
  { name: 'Greek', x: 17.525, z: 17.841, r: 2.156, power: 3.329, top: 7.306 },
  { name: 'Kittredge', x: -10.71, z: 20.863, r: 2.098, power: 2.619, top: 6.222 },
];
export const hangar = [20.337, -15.304, 4.165];
export const runway = [19.211, -13.282, 4.165, -1.136];
export const folds = [19.36, -16.305, 4.366];
export const wingKeys = Array.from({ length: 3 }, (_, i) => [folds[0] + (i - 1) * 0.711, folds[1], folds[2]]);
export const pads = {
  hill: runway,
  theatre: [-7.79, 17.368, 3.458, 1.999],
  pier: [-15.139, -8.71, 3.152, 1.996],
  works: [1.364, 6.816, 3.227, 0.361],
  foundry: [-14.139, -22.328, 3.713, 1.294],
  tower: [7.81, -7.969, 6.42, -0.353],
  stage: [6.642, 11.572, 2.586, 1.774],
  garden: [17.525, 17.841, 0.341, -1.827],
};
export function climb([x, z, y], vents = true) {
  if (!vents) return { rise: 0, id: '' };
  for (const d of draughts) {
    if (y > d.top || (typeof vents === 'function' && !vents(d.name))) continue;
    const distance = span([x, z], [d.x, d.z]);
    if (distance >= d.r) continue;
    const k = smooth((d.r - distance) / (d.r * 0.52)) * smooth((d.top - y) * 1.385);
    return { rise: d.power * k, id: d.name };
  }
  return { rise: 0, id: '' };
}
export function flight(yaw, form, shape) {
  return {
    yaw,
    bank: 0,
    speed: form === 'rat' ? 2.342 : 2.953,
    v: 1.253,
    turn: 0,
    age: 0,
    origin: null,
    shape,
    fan: '',
    peak: 0,
    travel: 0,
    seen: [],
    changed: false,
  };
}
export function breeze(m, pos, form, x, z, dt, vents = true) {
  const rat = form === 'rat',
    L = m.shape & 1,
    M = (m.shape >> 1) & 1,
    R = (m.shape >> 2) & 1;
  const { max, min, exp, abs, sin, cos } = Math;
  const input = max(-1, min(1, x)),
    pitch = max(-1, min(1, z));
  // A single upturned panel rolls the sheet toward the low side.
  // Both creases together increase lift. Flattening them cuts drag.
  const trim = (R - L) * 0.416,
    spread = 0.5 * (L + R);
  m.age += dt;
  const speed = (rat ? 3.446 : 4.319) - 0.614 * spread + 0.234 * (1 - M) - 1.678 * pitch;
  m.speed += (speed - m.speed) * (1 - exp(-3.67 * dt));
  const limit = (1.593 + pitch * 0.37 + (rat ? 0.171 : 0)) * (M ? 1.09 : 1);
  const target = -input * limit + trim;
  m.turn += (target - m.turn) * (1 - exp(-(M ? 7.76 : 4.46) * dt));
  m.yaw += m.turn * dt;
  m.bank += (0.318 * m.turn - m.bank) * (1 - exp(-5.134 * dt));
  const lift = climb(pos, vents);
  if (lift.id && !m.seen.includes(lift.id)) m.seen.push(lift.id);
  m.fan = lift.id;
  const drag =
    (rat ? 0.468 : 0.944) -
    spread * 0.15 +
    0.066 * abs(m.turn) -
    pitch * 0.166 +
    0.891 * max(0, -pitch) +
    0.379 * max(0, pitch - 0.798);
  const rate = lift.rise * (rat ? 1 : 0.427) - drag;
  m.v += (rate - m.v) * (1 - exp(-dt * (lift.rise > 0 ? 7.61 : 3.48)));
  m.peak = max(m.peak, pos[2]);
  m.travel += dt * m.speed;
  return { dx: sin(m.yaw) * m.speed, dz: cos(m.yaw) * m.speed, dy: m.v };
}
// Pass through the openwork in the gate. Landing on its ledge or
// walking underneath doesn't send a ticket up to the theatre.
export function throughArch(u, v) {
  const z = -2.548;
  if ((u[1] - z) * (v[1] - z) > 0 || u[1] === v[1]) return false;
  const t = sat((z - u[1]) / (v[1] - u[1]));
  const x = u[0] + (v[0] - u[0]) * t;
  const h = u[2] + (v[2] - u[2]) * t;
  return Math.abs(x - 6.247) < 1.462 && h > 0.202 && h < 2.147;
}

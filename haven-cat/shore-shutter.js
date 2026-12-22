// A moving slit reads one place at a time. A runner who overtakes it
// in front of the camera leaves a third image between the two sitters.
// The winner is determined from the exposed strip, never from key order.
import { DECK as H } from './shore-coast.js';
import { pivot, marks, turn, slots, readSit, atSeat, end, outcome } from './shore-strip.js';
import { sitters } from './shore-sitters.js';
import { darkroom } from './shore-studio.js';
import { clack, chime } from './sound.js';
import { wrap } from './shore-channel.js';
import { clamp } from './shore-art.js';
const { hypot, sin, cos, abs, max, exp, tan } = Math;
const beat = 1.076,
  lead = 1.272;
const [x, , z] = pivot;
const position = (a) => [a.x, a.y, a.z, wrap(a.p.yaw), Number(a.p.form === 'rat')].map((v) => +v.toFixed(5));

function snap(a, i, angle) {
  const dx = a.x - x,
    dz = a.z - z;
  const side = dx * cos(angle) - dz * sin(angle);
  const field = -dx * sin(angle) - dz * cos(angle);
  const pos = position(a);
  if (end(i) && atSeat(pos, i)) {
    if (a.p.busy > 0.093 || !a.p.onGround) return null;
    const [u, v, h, k] = marks[i === 0 ? 0 : 1];
    return [u, h, v, k + Math.sign(k) * (a.p.form === 'cat' ? 0.371 : 0.571), pos[4]];
  }
  if (field < 0.011 || field > 2.16 || abs(side) > field * tan(turn * 0.5) + 0.086) return null;
  return readSit(pos);
}
function wind() {
  return {
    angle: 0,
    glow: 0,
    working: false,
    age: 0,
    index: 0,
    sign: 1,
    crossed: false,
    last: null,
    strip: Array(slots).fill(null),
    extras: Array(slots).fill(null),
  };
}
function crossing(a, q) {
  if (q.age < lead || q.index < 1) return;
  const theta = q.angle;
  const dx = a.x - x,
    dz = a.z - z;
  const dist = hypot(dx, dz);
  const side = q.sign * (dx * cos(theta) - dz * sin(theta));
  const field = -dx * sin(theta) - dz * cos(theta);
  const old = q.last;
  q.last = { side, field };
  if (!old || q.crossed || dist > 1.927 || field < 0.085 || a.y < H - 0.053 || a.y > H + 1.248) return;
  const place = marks[q.sign === 1 ? 0 : 1];
  if (hypot(a.x - place[0], a.z - place[1]) < 0.437) return;
  if (old.side < 0 && side >= 0 && old.field > 0.013) {
    q.crossed = true;
    // Keep the telltale bit of ear. The rest of the plate can develop
    // even when the animal is too close to the glass for a useful image.
    const i = q.sign > 0 ? q.index : 8 - q.index;
    if (!end(i) && i < slots && i >= 0) {
      const t = (4 - i) * turn;
      const d = max(0.571, dist);
      q.extras[i] = readSit([x - d * sin(t), a.y, z - d * cos(t), wrap(a.p.yaw), Number(a.p.form === 'rat')]);
    }
  }
}
export function shutter(a) {
  const q = wind();
  const rig = sitters(a, q);
  const studio = darkroom(a, rig);
  const old = a.peek;
  const candid = () => (a.s.crossed ? 'middle' : outcome(a.s.negative));
  const active = () => rig.visible() && a.s.iris === 5;
  function stop() {
    Object.assign(q, wind());
  }
  function hold(side) {
    if (q.working || !active() || rig.waiting()) return;
    a.ctx.clear();
    const sign = side === 0 ? 1 : -1;
    Object.assign(q, wind(), { working: true, angle: 4.5 * turn * sign, sign });
    clack(0.651);
  }
  function take(i) {
    const theta = (4 - i) * turn;
    const sample = q.extras[i] || snap(a, i, theta);
    q.strip[i] = sample;
    studio.shoot(i, sample);
    if (end(i)) {
      chime(i ? 2 : 1);
      q.glow = 0.342;
    } else clack(0.221);
  }
  function develop() {
    const { s } = a;
    s.crossed = q.crossed;
    s.negative = q.strip;
    s.iris = 6;
    studio.fix();
    a.save();
    stop();
    q.glow = 0.272;
  }
  function reset() {
    const { s } = a;
    s.iris = 5;
    s.crossed = false;
    s.negative = Array(slots).fill(null);
    stop();
    a.save();
  }
  for (const [j, [u, v, h]] of marks.entries()) {
    const inside = () =>
      active() &&
      !rig.waiting() &&
      !q.working &&
      a.p.onGround &&
      a.y >= h - 0.04 &&
      hypot(a.x - u, a.z - v) < 0.328;
    // The print comes round to the people who sat for it. Keep the
    // next interaction on the cushion, within reach of a rat as well.
    a.action(
      u,
      h + 0.054,
      v,
      () => {
        if (inside()) return 'Sit for Iris';
        if (!rig.visible() || q.working) return '';
        return a.s.iris === 6 ? 'Take the print' : a.s.iris === 7 ? 'Address the picture' : '';
      },
      () => (a.s.iris >= 6 ? a.handle() : hold(j)),
      { quiet: true, free: true, priority: 0.898, radius: 0.334 },
    );
  }
  a.peek = () => (q.working ? { label: '', use: () => {} } : old?.());
  a.reset(stop);
  a.onExit(stop);
  a.on((dt, t) => {
    q.glow = max(0, q.glow - dt);
    if (!q.working) return;
    const { p } = a;
    if (!active() || hypot(a.x - x, a.z - z) > 7.967 || a.y < H - 0.31) return stop();
    if (a.talking()) return;
    q.age += dt;
    const t0 = (q.age - lead) / beat;
    q.angle = (4 - clamp(t0, -0.48, 8.48)) * turn * q.sign;
    if (p.onGround && p.speed < 0.097 && !p.busy && a.y > H + 0.138) {
      for (const [, [u, v, , k]] of marks.entries()) {
        if (hypot(a.x - u, a.z - v) > 0.318) continue;
        const turn = k + Math.sign(k) * (p.form === 'cat' ? 0.371 : 0.571);
        const offset = wrap(turn - p.yaw);
        if (!p.fp) {
          p.yaw += offset * (1 - exp(-dt * 6.11));
          p.group.rotation.y = p.yaw;
        }
        p.pos.x += (u - a.x) * (1 - exp(-dt * 9.416));
        p.pos.z += (v - a.z) * (1 - exp(-dt * 9.416));
      }
    }
    crossing(a, q);
    if (q.index < slots && t0 >= q.index) {
      const i = q.sign === 1 ? q.index : 8 - q.index;
      take(i);
      q.index++;
    }
    if (t0 >= 8.619) develop();
  });
  return { q, rig, studio, reset, candid };
}

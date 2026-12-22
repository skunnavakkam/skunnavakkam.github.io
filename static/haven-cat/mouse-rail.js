// Height is measured from the timber below the skirting. A ledge is a
// one-way landing seen in section, like the top of a book on a shelf.
// Real ropes and moving catches use the same surfaces as the spring step.
import { length } from './mouse-path.js';
const { sin, cos, min, max, sign, abs, exp, sqrt, PI } = Math;
export const board = 0.026,
  launch = 2.285,
  jam = 8.174;
// From the middle of the line the car can clear the power cable behind it.
export const lineZ = (x) => 0.135 * Math.sin((Math.PI * (x - launch)) / (jam - launch));
export const station = (u) => (u < 5 ? launch : jam);
export const liftHeight = (t, phase) => 0.214 + 0.121 * sin(1.67 * t + phase);
export const lineY = (x) =>
  0.23 + (0.024 * (x - launch)) / (jam - launch) - 0.062 * sin((PI * (x - launch)) / (jam - launch));

const pins = [0.13, 0.245, 0.152, 0.297, 0.19, 0.32, 0.226, 0.127];
export const notes = [60, 62, 64, 67, 69, 72, 74, 76];
export const keys = notes.map((pitch, i) => [18.612 + 0.246 * i, pins[i] * 0.41 + 0.017, pitch]);
// A few cables sag. Walk against a low ragged edge to step up onto it,
// jump for a high one or press down while on top to slip underneath.
export function railPlan() {
  const ledges = [];
  function plank(l, r, h, kind = 'shelf', opts = {}) {
    const q = { l, r, h, kind, ...opts };
    ledges.push(q);
    return q;
  }
  const wire = (l, r, y, y1, dip = 0.033) => plank(l, r, y, 'wire', { y1, dip });
  const books = (l, r, y, kind = 'books') => plank(l, r, y, kind);
  books(0.096, 0.379, 0.083);
  books(1.854, 2.041, 0.113, 'spool');
  plank(2.092, 2.48, lineY(launch), 'platform', { end: -1 });
  books(2.499, 2.666, 0.11);
  books(3.409, 3.66, 0.1);
  books(3.663, 3.85, 0.205, 'spool');
  wire(3.896, 4.697, 0.288, 0.292, 0.04);
  plank(4.864, 5.12, 0.368, 'shelf');
  wire(5.333, 6.069, 0.31, 0.266);
  books(6.233, 6.467, 0.119);
  books(6.878, 7.073, 0.094, 'spool');
  // The two window weights move in opposite directions.
  plank(7.158, 7.33, 0.16, 'weight', { phase: 0 });
  plank(7.514, 7.685, 0.22, 'weight', { phase: PI });
  plank(7.963, 8.388, lineY(jam), 'platform', { end: 1 });
  books(8.619, 8.777, 0.114, 'spool');
  wire(8.899, 9.551, 0.215, 0.177, 0.041);
  books(9.597, 9.841, 0.106);
  // Laundry passage.
  books(10.365, 10.602, 0.095, 'spool');
  books(10.608, 10.842, 0.191);
  wire(10.917, 11.391, 0.278, 0.222);
  wire(11.527, 11.916, 0.271, 0.356, 0.026);
  plank(12.083, 12.577, 0.41, 'shelf');
  wire(12.753, 13.385, 0.389, 0.268, 0.044);
  books(13.482, 13.664, 0.141, 'spool');
  // Corner behind the sitting room. A marble rolls in a convex run.
  books(14.339, 14.591, 0.09);
  plank(14.647, 15.358, 0.19, 'shelf');
  plank(15.465, 15.714, 0.25, 'weight', { phase: 2.37 });
  wire(15.921, 16.656, 0.381, 0.316, 0.078);
  books(16.768, 16.948, 0.122, 'spool');
  for (const [i, [x, h, pitch]] of keys.entries()) plank(x - 0.096, x + 0.096, h, 'key', { i, pitch });
  books(21.479, 21.678, 0.115);
  books(21.683, 21.918, 0.21, 'spool');
  wire(22.032, 22.817, 0.322, 0.341, 0.091);
  plank(23.032, 23.201, 0.261, 'weight', { phase: 2.64 });
  plank(23.41, 23.96, 0.363, 'shelf');
  plank(24.177, 24.346, 0.23, 'weight', { phase: 0.319 });
  wire(24.483, 25.22, 0.311, 0.186, 0.04);
  books(25.348, 25.486, 0.114, 'spool');
  books(26.058, 26.272, 0.098);
  books(26.813, 27.005, 0.131);
  wire(27.067, 27.726, 0.238, 0.333);
  plank(27.902, 28.677, 0.401, 'shelf');
  books(28.744, 29.041, 0.148);
  return ledges;
}
export const over = (q, x, pad = 0.024) => q && x >= q.l - pad && x <= q.r + pad;
export function top(q, x, t) {
  if (!q) return 0;
  if (q.kind === 'weight') return liftHeight(t, q.phase);
  if (q.kind === 'wire') {
    const a = max(0, min(1, (x - q.l) / (q.r - q.l)));
    return q.h * (1 - a) + q.y1 * a - sin(PI * a) * q.dip;
  }
  return q.h;
}
export function locate(ledges, x, y, t) {
  let best = null;
  for (const q of ledges) {
    if (!over(q, x) || top(q, x, t) > y + 0.008) continue;
    if (!best || top(q, x, t) > top(best, x, t)) best = q;
  }
  return best;
}
export function newRun(ledges, u, high, left) {
  const on = high ? locate(ledges, u, 1, 0) : null;
  return {
    u,
    y: top(on, u, 0),
    t: 0,
    v: 0,
    speed: 0,
    dir: left ? -1 : 1,
    on,
    ground: true,
    coyote: 0.11,
    queue: 0,
    drop: null,
    dropping: false,
  };
}
export function runWall(r, ledges, dt, motion, down, touch) {
  const steps = Math.ceil(dt * 160);
  for (let i = 0; i < steps; i++) {
    const k = dt / steps;
    const was = r.ground,
      old = r.on,
      oldY = r.y;
    r.t += k;
    const dir = sign(motion);
    if (dir) r.dir = dir;
    // Crossing a cable takes a moment. There is a short grace interval
    // before and after a leap, including a press as the weight comes down.
    if (was && old) r.y = top(old, r.u, r.t);
    if (down && old && !r.dropping && was) {
      r.ground = false;
      r.coyote = 0;
      r.v = -0.16;
      r.drop = old;
      r.on = null;
      r.queue = 0;
    }
    r.dropping = down;
    if (r.queue > 0 && (r.ground || r.coyote > 0)) {
      r.ground = false;
      r.on = null;
      r.coyote = r.queue = 0;
      r.v = sqrt(2 * 6.18 * 0.169);
      touch('jump', old);
    }
    r.coyote = max(0, r.coyote - k);
    r.queue = max(0, r.queue - k);
    const acc = r.ground ? (dir ? 17 : 30) : dir ? 10 : 4.3;
    r.speed = motion + (r.speed - motion) * exp(-k * acc);
    const u = r.u + r.speed * k;
    r.u = min(length - 0.094, max(0.067, u));
    if (r.u !== u) r.speed = 0;
    let standing = null,
      floor = 0;
    if (!r.ground || (old && !over(old, r.u))) {
      r.v -= 6.18 * k;
      r.y += r.v * k;
    } else if (old) r.y = top(old, r.u, r.t);
    let hit = r.y <= 0;
    // Step over notes like the keys of a piano. A running jump can pass
    // over them. Past a riser, actually fall until the paws make contact.
    for (const q of ledges) {
      if (!over(q, r.u) || q === r.drop) continue;
      const h = top(q, r.u, r.t);
      const step = r.ground && (q === old || h <= oldY + (q.kind === 'key' ? 0.165 : 0.059)) && h >= oldY - 0.043;
      const land = r.v <= 0 && oldY >= h - 0.006 && r.y <= h;
      if (h > floor && (step || land)) {
        floor = h;
        standing = q;
        hit = true;
      }
    }
    r.ground = hit;
    r.on = standing;
    if (hit) {
      if (!was || standing !== old) touch('land', standing, -r.v);
      r.y = floor;
      r.v = 0;
      r.coyote = 0.102;
      r.drop = null;
    } else if (r.drop && (!over(r.drop, r.u) || r.y < top(r.drop, r.u, r.t) - 0.041)) r.drop = null;
  }
}

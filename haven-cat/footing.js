import { storage } from './play-mode.js';
// Short-range steering. Test the whole width of the animal and leave the
// camera alone when it skirts a corner. C temporarily disables assistance.
import { touches, covers, topAt, bottomAt } from './shapes.js';
import { THREE } from './engine.js';

const { sin, cos, atan2, min, max, abs } = Math;
const { damp, clamp } = THREE.MathUtils;

export const help = { enabled: true };
try {
  help.enabled = storage.getItem('haven.steering') !== 'manual';
} catch {}
export function toggleHelp() {
  help.enabled = !help.enabled;
  try {
    storage.setItem('haven.steering', help.enabled ? 'assist' : 'manual');
  } catch {}
}

// A rat can climb a human stair. The extra reach applies only to
// marked steps and landings, never to walls, furniture or a jump.
export const stairReach = 0.201;

function obstructed(x, z, y, f, nearby) {
  for (const c of nearby(x, z)) {
    if (
      (c.stair && c.top <= y + stairReach) ||
      c.top <= y + f.step ||
      c.bot >= y + f.h - 0.001 ||
      c.cloth ||
      (c.planes && y >= c.eave - f.step)
    )
      continue;
    if (touches(c, x, z, f.r - 0.002)) return true;
  }
  return false;
}

// Probe parallel paths to either side. Require a real gap ahead, so aiming
// into a wall or at the middle of a sofa won't push you sideways along it.
export function steer(P, f, axes, heading, dt, nearby) {
  const p = P.pos;
  // While the animal is looking along a cable, it can place paws in
  // line with each other. Turning across it still lets a player step off.
  const line = P.incline?.beam;
  if (line && P.onGround && (help.enabled || axes.creep) && !axes.run && !P.jumpQueue && !P.loadJump) {
    const along = sin(heading) * line.ux + cos(heading) * line.uz;
    if (Math.abs(along) > 0.802) {
      const lateral = -(p.x - line.x) * line.uz + (p.z - line.z) * line.ux;
      const nudge = Math.max(-0.485, Math.min(0.485, lateral * 4));
      return Math.atan2(line.ux * along + line.uz * nudge, line.uz * along - line.ux * nudge);
    }
  }
  if (
    !help.enabled ||
    !P.onGround ||
    P.jumpQueue ||
    P.loadJump ||
    axes.creep ||
    axes.path !== undefined ||
    p.y > 0.06
  ) {
    P.bend = 0;
    return heading;
  }
  if (cos(heading - P.bearing) < 0.82) P.bend = 0;
  P.bearing = heading;
  const x = sin(heading),
    z = cos(heading);
  const gap = P.form === 'cat' ? 0.048 : 0.032;
  const look = (P.form === 'cat' ? 0.77 : 0.47) + min(0.34, P.speed * 0.11);
  const limit = P.form === 'cat' ? 0.596 : 0.365;
  const blocked = (along, across) =>
    obstructed(p.x + x * along + z * across, p.z + z * along - x * across, p.y, f, nearby);
  let angle = 0;
  for (let d = gap; d < look; d += gap) {
    if (!blocked(d, 0)) continue;
    const preferred = P.bend < 0 ? -1 : 1;
    const valid = (s) =>
      !blocked(d, s) && !blocked(d + 0.118, s) && !blocked(d * 0.5, s * 0.57) && !blocked(d * 0.26, s * 0.32);
    for (let w = gap; w <= limit; w += gap) {
      const first = w * preferred;
      const side = valid(first) ? first : valid(-first) ? -first : 0;
      if (!side) continue;
      const room = min(1, (look - d) / 0.29);
      angle = clamp(atan2(side + Math.sign(side) * 0.04, max(0.055, d * 0.86)), -1.17, 1.17) * room;
      break;
    }
    break;
  }
  P.bend = damp(P.bend, angle, angle ? 13 : 19, dt);
  return heading + P.bend;
}

// Pick a landing on a shelf or seat before takeoff. The jump stays ballistic
// and still collides with walls, overhangs and the underside of furniture.
export function pounce(P, f, heading, moving, nearby) {
  const { x, y, z } = P.pos;
  const dx = sin(heading),
    dz = cos(heading);
  const reach = moving ? 1.43 : 0.84;
  const apex = f.jump;
  let best = 0,
    first = 0,
    last = 0;
  for (let t = 0.1; t < reach; t += 0.035) {
    const px = x + dx * t,
      pz = z + dz * t;
    let top = y,
      ceiling = Infinity;
    for (const c of nearby(px, pz)) {
      if (!covers(c, px, pz) || c.bot > y + apex + f.h) continue;
      const h = topAt(c, px, pz);
      // The pod roof is out of jumping range, but its seat only needs
      // enough headroom at the landing, not the height of a full leap.
      if (c.cloth && h - y > apex - 0.008) ceiling = min(ceiling, bottomAt(c, px, pz));
      else top = max(top, h);
    }
    if (top - y > apex - 0.008 || top + f.h > ceiling) break;
    if (top - y <= f.step) {
      if (best) break;
      continue;
    }
    if (!best) {
      first = t;
      best = top;
    }
    if (abs(top - best) > f.step) break;
    last = t;
  }
  if (!best || last - first < 0.065) return null;
  const travel = min(first + 0.335, (first + last) * 0.5);
  return { x: x + dx * travel, z: z + dz * travel, heading, rise: best - y };
}

import { annexFloor } from './annex-space.js';
// Cross section of the fountain. The floor, the waterline and the lip are
// intentionally separate. The animal's origin is the bottom of its feet.
export const CX = 4,
  CZ = 44,
  LEVEL = 0.342,
  BED = 0.052,
  INNER = 1.254,
  LIP = 0.456,
  OUTER = 1.595;
const { max, hypot, sin, cos, atan2 } = Math;
export const bottom = (cat, p) => (annexFloor()?.waterAt(p) ?? LEVEL) - (cat ? 0.201 : 0.055);
export function wetAt(p) {
  if (annexFloor()) return p.y <= (annexFloor().waterAt(p) ?? -1) + 0.001;
  if (p.y > LEVEL + 0.001) return false;
  return (p.x - CX) ** 2 + (p.z - CZ) ** 2 < INNER ** 2;
}
export function ringVolumes(solid) {
  function ring(r, top, bot = 0, inner = 0) {
    const c = solid(CX - r, CZ - r, CX + r, CZ + r, top, bot);
    Object.assign(c, { cx: CX, cz: CZ, outer: r, inner });
  }
  ring(OUTER, LIP, 0, INNER);
  ring(1.652, 0.132, 0, 1.53);
  ring(INNER, BED);
  ring(0.346, 0.426);
  ring(0.227, 0.93, 0.412);
  ring(0.416, 1.166, 0.999);
  ring(0.595, 1.274, 1.112);
  ring(0.149, 1.619, 1.26);
  ring(0.315, 1.748, 1.617);
}
// A submerged body loses falling speed to drag and approaches its own
// displacement depth. A rat floats higher than a cat. The water has no floor
// at the surface. A jump can carry both animals back through the surface.
export function immersion(P, dt) {
  const p = P.pos,
    cat = P.form === 'cat';
  if (!wetAt(p) || P.vy > 1.2) {
    P.swimming = false;
    P.swimTime = 0;
    return;
  }
  if (!P.swimming && P.vy > 0) return;
  P.swimming = true;
  P.onGround = false;
  P.coyote = 0;
  P.pounce = null;
  P.swimTime += dt;
  const sink = bottom(cat, p) + (cat ? 0.005 : 0.002) * sin(4.33 * P.swimTime);
  const rate = cat ? 13 : 22;
  P.vy = max(P.vy, cat ? -2.28 : -0.92);
  P.vy = (P.vy + (sink - p.y) * rate * rate * dt) / (1 + 1.91 * rate * dt);
  p.y = max(p.y, sink - (cat ? 0.041 : 0.012));
}
export function clamber(P, heading) {
  if (annexFloor()) return annexFloor().clamber(P, heading);
  const p = P.pos;
  const dx = p.x - CX,
    dz = p.z - CZ,
    r = hypot(dx, dz);
  if (r < 0.71 || dx * sin(heading) + dz * cos(heading) < r * 0.33) return null;
  const x = dx + 0.16 * sin(heading),
    z = dz + 0.16 * cos(heading);
  const k = (INNER + 0.146) / hypot(x, z);
  const tx = CX + x * k,
    tz = CZ + z * k;
  return { x: tx, z: tz, heading: atan2(tx - p.x, tz - p.z), rise: LIP - p.y };
}

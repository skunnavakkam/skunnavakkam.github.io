// Close wildlife studies stay in the scene. They never move the player,
// change the normal camera, or create a target behind a wall.
import { THREE as T, camera, rayColliders } from './engine.js';
import { face, range, offset, sin, cos, max, min, PI } from './fieldguide-habitat.js';
export function unblocked(a, b, r = 0.044) {
  // The camera treats y=0.049 as ground. A paw print on the lawn may
  // be lower, so aim the ray at the top of that ground plane.
  const h = max(0.051, a[2]),
    x = b[0] - a[0],
    z = b[1] - a[1],
    y = max(0.051, b[2]) - h,
    d = Math.hypot(x, z, y);
  return rayColliders(a[0], h, a[1], x, y, z, 1) * d >= d - r;
}
export function study(point, p, { width = 0.37, angle = face(point, p), elevation = 0.46, wide = false } = {}) {
  // On a phone allow more space on either side of the animal. Leave the
  // lower third for subtitles. Prefer a shoulder angle clear of the cat.
  const aspect = camera.aspect;
  const field = width * max(0.72, (wide ? 0.844 : 1) / max(0.36, aspect));
  const d = max(0.156, field * 1.68);
  const focus = new T.Vector3(point[0], point[2] - field * 0.131, point[1]);
  let loc,
    score = -Infinity;
  for (const shift of wide ? [0, 0.18, -0.18] : [0, 0.69, -0.69, 1.26, -1.26, 1.94, -1.94, PI]) {
    const pos = offset(point, angle + shift, 0, d * cos(elevation), d * sin(elevation));
    const head = range(pos, p);
    const margin = pos[2] - p[2] > 0.485 ? 0.23 : 0.43;
    if (!unblocked(point, pos, 0.021)) continue;
    const q = min(0.65, head - margin) - Math.abs(shift) * 0.27;
    if (q > score) {
      score = q;
      loc = pos;
      if (shift === 0 && (q > 0.29 || wide)) break;
    }
  }
  if (!loc) return null;
  return { focus, eye: new T.Vector3(loc[0], loc[2], loc[1]), fov: 40, wide };
}

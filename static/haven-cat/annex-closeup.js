// Conversations stay on the same floor. The host blends these shots on
// its spare camera, preserving the player's own angle and first-person view.
import { THREE as T, camera, rayColliders } from './engine.js';
import { dialog } from './hud.js';
const { hypot, atan2, sin, cos, max, min, PI } = Math;

export function detail(r, eye, focus, width, height) {
  const place = ([x, y, z]) => new T.Vector3(r.x + x, y, r.z + z);
  eye = place(eye);
  focus = place(focus);
  const diameter = 2 * eye.distanceTo(focus);
  return {
    eye,
    focus,
    get fov() {
      return min(102, (360 / PI) * Math.atan(max(width / camera.aspect, height) / diameter));
    },
  };
}

function portrait(r, actor) {
  const p = actor.getWorldPosition(new T.Vector3()),
    hero = r.p.pos;
  const dx = hero.x - p.x,
    dz = hero.z - p.z;
  const gap = hypot(dx, dz);
  if (gap > 2.171 || (gap < 0.293 && hero.y > p.y - 0.239)) return;
  const yaw = atan2(dx, dz);
  const zoom = actor.scale.x;
  p.y += zoom * 0.057;
  const focus = p.clone();
  focus.y -= zoom * 0.019;
  for (const turn of [0.831, -0.831, 1.233, -1.233, 1.691, -1.691]) {
    const radius = 0.379 * zoom;
    const eye = new T.Vector3(sin(yaw + turn) * radius, 0.106 * zoom, cos(yaw + turn) * radius);
    const d = eye.length();
    eye.normalize();
    if (rayColliders(...p.toArray(), ...eye.toArray(), d + 0.08) < d + 0.06) continue;
    eye.multiplyScalar(d).add(p);
    return {
      eye,
      focus,
      get fov() {
        return min(88, (360 / PI) * Math.atan(max(0.414, 0.331 / camera.aspect)));
      },
    };
  }
}

export function frameSpeech(r) {
  const a = r.area;
  if (!dialog.open) {
    a.viewpoint = null;
    a.line = null;
    return;
  }
  if (a.viewpoint || a.line === dialog.lines || dialog.options) return;
  a.line = dialog.lines;
  const speaker = dialog.lines?.[0]?.[0];
  const actor = r.actors.find((o) => o.visible && o.name === speaker);
  if (actor) a.viewpoint = portrait(r, actor);
}

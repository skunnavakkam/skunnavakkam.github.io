// Look down at work underfoot on the actual campus. Orbit still works, and
// moving a paw to a different square mustn't turn the camera to follow it.
import { THREE as T, camera, rayColliders } from './engine.js';
import { cam } from './camera.js';

export function fieldView({ x, z, y }, width, depth = width, clearance = 0) {
  const focus = new T.Vector3(x, y + 0.04, z),
    eye = new T.Vector3();
  const view = { eye, focus, wide: true, fov: 45 };
  let close = false;
  function clear() {
    if (close) cam.anchored = false;
    close = false;
  }
  function get(p) {
    const dx = p.pos.x - x,
      dz = p.pos.z - z;
    const margin = close ? 0.64 : 0.21;
    if (
      p.fp ||
      Math.abs(dx) > width / 2 + margin ||
      Math.abs(dz) > depth / 2 + margin ||
      Math.abs(p.pos.y - y) > 1.31
    ) {
      clear();
      return null;
    }
    close = cam.anchored = true;
    const a = cam.yaw,
      s = Math.sin(a),
      c = Math.cos(a),
      ratio = camera.aspect;
    const w = width * Math.abs(c) + depth * Math.abs(s),
      h = depth * Math.abs(c) + width * Math.abs(s);
    const target = Math.max(h, w / ratio);
    const span = Math.max(width, depth);
    const k = Math.min(0.2, (0.32 * span) / target);
    focus.set(x + dx * 0.115, y + 0.06, z + dz * 0.115);
    const rise = Math.sqrt(1 - k * k),
      d = target * 0.723;
    const available = Math.max(
      0.55,
      clearance +
        rayColliders(
          focus.x + s * k * clearance,
          focus.y + rise * clearance,
          focus.z + c * k * clearance,
          s * k,
          rise,
          c * k,
          d + 0.22,
        ) -
        0.16,
    );
    const arm = Math.min(d, available, span * 1.32);
    eye.set(focus.x + arm * k * s, focus.y + rise * arm, focus.z + arm * k * c);
    view.fov = Math.min(108, (360 / Math.PI) * Math.atan((target * 0.686) / arm));
    return view;
  }
  return { clear, get };
}
export function releaseModel(group) {
  group.removeFromParent();
  const geo = new Set();
  group.traverse((o) => {
    if (o.geometry) geo.add(o.geometry);
  });
  for (const g of geo) g.dispose();
}

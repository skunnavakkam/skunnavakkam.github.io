import { storage } from './play-mode.js';
// A camera on a level boom. The animal can move, turn, breathe and crouch
// independently of the view, including at eye level.
import { THREE, camera, rayColliders, setLens } from './engine.js';

const { clamp, damp, smoothstep } = THREE.MathUtils;
const { sin, cos, atan2, PI } = Math;
const wrap = (angle) => atan2(sin(angle), cos(angle));
const PITCH = 0.316;
const DISTANCE = 1.78;
const EYE_PITCH = -0.053;

export const cam = {
  yaw: 0,
  lift: 0,
  tilt: 0,
  shoulderPitch: PITCH,
  reach: 0,
  roof: 0,
  pitch: PITCH,
  dist: DISTANCE,
  d: DISTANCE,
  tgt: new THREE.Vector3(),
  follow: !matchMedia('(prefers-reduced-motion: reduce)').matches,
};

try {
  const pref = storage.getItem('haven.camera');
  if (pref) cam.follow = pref === 'follow';
} catch {}

let offset = 0,
  stickAngle = 0,
  held = 0,
  turnRate = 0,
  manual = 0,
  recentre = false;

function stopFollowing() {
  offset = held = turnRate = 0;
  recentre = false;
}
export function toggleFollow() {
  stopFollowing();
  cam.follow = !cam.follow;
  try {
    storage.setItem('haven.camera', cam.follow ? 'follow' : 'free');
  } catch {}
}
export function orbit(dx, dy, fp) {
  if (!dx && !dy) return;
  // While a direction is held, preserve the turn the camera already
  // made for us. A small manual nudge must not turn into a right angle.
  held = turnRate = 0;
  recentre = false;
  manual = 1.12;
  cam.yaw -= dx;
  cam.pitch = clamp(cam.pitch + dy, fp ? -1.26 : -0.32, fp ? 1.39 : 1.25);
}
export function centreView() {
  stopFollowing();
  recentre = true;
  manual = 0;
}
export function startView(P, f) {
  stopFollowing();
  manual = 0;
  cam.lift = cam.roof = 0;
  cam.yaw = 2.988;
  cam.pitch = PITCH;
  cam.dist = DISTANCE;
  updateCamera(P, f, 0, true);
}

// A held direction describes a straight path in the world. Rotate the view
// behind that path without feeding the rotation back into the controls.
export function direction(P, x, z, dt, path) {
  const moving = x * x + z * z > 0.001;
  const input = atan2(x, z);
  manual = Math.max(0, manual - dt);
  if (P.fp) {
    if (recentre) {
      cam.pitch = damp(cam.pitch, EYE_PITCH, 8, dt);
      if (Math.abs(cam.pitch - EYE_PITCH) < 0.004) recentre = false;
    }
    if (path !== undefined) {
      const angle = wrap(path - PI - cam.yaw);
      cam.yaw += clamp(angle * 3.3, -1.28, 1.28) * dt;
      return path;
    }
    return cam.yaw + input;
  }
  if (!moving || Math.abs(wrap(input - stickAngle)) > 0.28) {
    held = offset = turnRate = 0;
  }
  stickAngle = input;
  const heading = path ?? cam.yaw + input - offset;
  // Wait for actual travel. A small correction or backing out from under
  // a table should leave the doors in the same place on screen.
  const backing = cos(input) > 0.72;
  const running = smoothstep(P.speed, 1.04, 2.47);
  const delay = path !== undefined ? 0.094 : backing ? 1.04 - 0.48 * running : 0.362 - 0.168 * running;
  if (moving && P.speed > 0.042) held += dt;
  const easeIn = smoothstep(held, delay, delay + (path !== undefined ? 0.282 : 0.454));

  if (recentre || (cam.follow && !cam.anchored && !manual && easeIn > 0 && P.speed > 0.045)) {
    const target = (recentre ? P.yaw : heading) - PI;
    let angle = wrap(target - cam.yaw);
    // A straight reversal has two equally short arcs. Keep the chosen side.
    if (Math.abs(angle) > PI - 0.015 && turnRate * angle < 0) angle = -angle;
    const limit = recentre ? 1.94 : path !== undefined ? 1.21 : (0.984 + 0.238 * running) * (1 - 0.43 * cam.roof);
    const targetRate = clamp(angle * 3.25, -limit, limit) * (recentre ? 1 : easeIn);
    turnRate = damp(turnRate, targetRate, 8.5, dt);
    const turn = Math.sign(angle) * Math.min(Math.abs(angle), Math.max(0, Math.sign(angle) * turnRate * dt));
    cam.yaw += turn;
    if (moving && path === undefined) offset += turn;
    if (recentre || cam.pitch < 0.01 || cam.pitch > 0.74) cam.pitch = damp(cam.pitch, PITCH, 2.6, dt);
    if (recentre && Math.abs(angle) < 0.006 && Math.abs(cam.pitch - PITCH) < 0.01) recentre = false;
  }
  return heading;
}

export function setEyeView(P, f, enabled) {
  if (P.fp === enabled) return;
  stopFollowing();
  manual = 0;
  if (enabled) {
    cam.shoulderPitch = cam.pitch;
    cam.pitch = EYE_PITCH;
    cam.reach = P.form === 'cat' ? 0.175 : 0.061;
  } else {
    cam.pitch = cam.shoulderPitch;
    cam.d = cam.dist * f.cam;
    cam.lift = cam.roof = 0;
  }
  cam.tilt = 0;
  P.fp = enabled;
  cam.tgt.set(P.pos.x, P.pos.y + f.h * 0.893, P.pos.z);
  setLens(enabled);
}
function grade(P, sx, sz) {
  const plane = P.incline || P.tread;
  return plane && cam.follow && !manual && !cam.anchored ? Math.atan(plane.a * sx + plane.b * sz) : 0;
}
function eyeView(P, f, dt) {
  const { x, y, z } = P.pos;
  const sx = sin(cam.yaw),
    sz = cos(cam.yaw);
  const lean = clamp(grade(P, sx, sz), -0.85, 0.89);
  cam.tilt = damp(cam.tilt, lean, 5, dt);
  const pitch = clamp(cam.pitch + cam.tilt, -1.32, 1.4),
    c = cos(pitch);
  const level = y + f.h * 0.904;
  cam.tgt.x = x;
  cam.tgt.z = z;
  cam.tgt.y = damp(cam.tgt.y, level, P.onGround ? 13 : 10, dt);
  const height = clamp(cam.tgt.y, level - 0.32 * f.h, level + 0.19 * f.h);
  // Place the lens between the eyes. Ease back from the skirting board
  // before it touches the near plane, and out slowly past a chair leg.
  const reach = P.form === 'cat' ? 0.175 : 0.061;
  const margin = P.form === 'cat' ? 0.088 : 0.037;
  const limit = Math.max(0, rayColliders(x, height, z, -sx, 0, -sz, reach + margin) - margin);
  const fw = (cam.reach = Math.min(limit, damp(cam.reach, limit, 10, dt)));
  camera.position.set(x - sx * fw, height, z - sz * fw);
  camera.lookAt(camera.position.x - sx * c, height - sin(pitch), camera.position.z - sz * c);
  const body = P.bodies[P.form];
  body.group.visible = true;
  body.eyeView(true, fw > reach * 0.62 && P.busy <= 0);
}

// Leave the animal room to clear low obstacles within the frame. Carry
// the eye up to a shelf or roof, then settle at the new ground level.
let support = 0;
export function updateCamera(P, f, dt, snap = false) {
  setLens(P.fp);
  if (P.fp) return eyeView(P, f, dt);
  const body = P.bodies[P.form];
  body.eyeView(false);
  const { x, z } = P.pos;
  // Keep the boom in the same air space as the animal under a low table.
  const sx = sin(cam.yaw),
    sz = cos(cam.yaw);
  const range = cam.dist * f.cam;
  const probeY = P.pos.y + f.h * 0.76;
  const clearance = (px, pz) => rayColliders(px, probeY, pz, 0, 1, 0, 1.04 * f.cam);
  let roof = clearance(x, z);
  if (P.speed > 0.18 && P.onGround && roof > 0.45 * f.cam) {
    // Ease down before the nose reaches a low lintel. Ignore solid walls.
    const lead = Math.min(0.18, (0.37 * f.cam) / P.speed);
    const next = clearance(x + P.vel.x * lead, z + P.vel.z * lead);
    if (next > 0.006) roof = Math.min(roof, next);
  }
  let low = 1 - smoothstep(roof, 0.45 * f.cam, 0.86 * f.cam);
  if (!snap && cam.roof > 0.15 && low < cam.roof) {
    // The body clears a tunnel before the camera. Keep the lens below
    // that roof until the entire boom has crossed the threshold.
    const span = range + 0.045 * f.cam;
    const under = rayColliders(x, probeY, z, sx, 0, sz, span);
    const above = rayColliders(x, probeY + 0.34 * f.cam, z, sx, 0, sz, span);
    if (above + 0.008 * f.cam < under) low = cam.roof;
  }
  cam.roof = snap ? low : damp(cam.roof, low, low > cam.roof ? 11 : 4.3, dt);
  // The eye tracks a continuous line up successive stair fronts. Leave
  // enough room above the lip for the much smaller rat as well.
  const stair = P.tread;
  const level = stair
    ? P.pos.y + stair.a * (x - stair.x) + stair.b * (z - stair.z) + (P.form === 'rat' ? 0.076 : 0.026)
    : P.group.position.y;
  if (snap || P.onGround || P.swimming || !Number.isFinite(support)) support = level;
  const jump = Math.max(0, level - support);
  const room = Math.min(0.79 * f.h, 0.164 * cam.dist * f.cam) * (1 - cam.roof);
  const settle = room * smoothstep(jump, 0, room * 2.15);
  const anchorY = level + f.h * (P.resting ? 0.59 : 0.897 - 0.208 * cam.roof) - settle;
  const tgt = cam.tgt;
  const ease = (now, to, k) => (snap ? to : damp(now, to, k, dt));
  tgt.x = ease(tgt.x, x, 22);
  tgt.z = ease(tgt.z, z, 22);
  tgt.y = ease(tgt.y, anchorY, P.onGround ? 10 : 9);
  tgt.y = Math.max(P.pos.y + f.h * (P.onGround ? 0.38 : 0.235), tgt.y);

  const margin = 0.074 * f.cam;
  const clear = (pitch, side = 0) =>
    rayColliders(
      tgt.x + sz * side,
      tgt.y,
      tgt.z - sx * side,
      sx * cos(pitch),
      sin(pitch),
      sz * cos(pitch),
      range + margin,
    ) - margin;

  // Look over a chair back when a small lift would save a large zoom.
  const downhill = grade(P, sx, sz);
  const tilt = downhill > 0.21 ? clamp(downhill + 0.133 - cam.pitch, 0, 0.786) : 0;
  cam.tilt = ease(cam.tilt, tilt, tilt > cam.tilt ? 6.5 : 3.6);
  const openPitch = cam.pitch + cam.tilt;
  const base = openPitch + (Math.min(openPitch, P.form === 'rat' ? 0.013 : 0.047) - openPitch) * cam.roof;
  const normal = clear(base);
  const rise = Math.max(0, Math.min(0.218, 0.83 - base));
  const high = cam.roof < 0.115 && normal < range * 0.78 && rise && clear(base + rise) > normal + 0.31 * f.cam;
  cam.lift = ease(cam.lift, high ? rise : 0, high ? 6.8 : 3.75);
  const pitch = base + cam.lift;
  const centre = cam.lift > 0.001 ? clear(pitch) : normal;
  // Two whisker rays ease the boom in before crossing a corner sideways.
  const edge = Math.min(clear(pitch, 0.143 * f.cam), clear(pitch, -0.143 * f.cam));
  // A short prediction avoids hitting the hard stop on the very frame
  // the cat rounds a corner. The centre ray is still a safety limit.
  let ahead = range;
  if (P.speed > 0.18) {
    const lead = 0.157;
    const futureYaw = cam.yaw + turnRate * lead;
    ahead =
      rayColliders(
        tgt.x + P.vel.x * lead,
        tgt.y,
        tgt.z + P.vel.z * lead,
        sin(futureYaw) * cos(pitch),
        sin(pitch),
        cos(futureYaw) * cos(pitch),
        range + margin,
      ) - margin;
  }
  const available = Math.max(0.04, Math.min(centre, edge + 0.59 * f.cam, ahead + 0.237 * f.cam));
  cam.d = Math.min(Math.max(0.04, centre), ease(cam.d, available, available < cam.d ? 14 : 4.75));
  const arm = cam.d * cos(pitch);
  camera.position.set(tgt.x + sx * arm, tgt.y + sin(pitch) * cam.d, tgt.z + sz * arm);
  // Keep the horizon still as the boom shortens. No speed-dependent
  // zoom, yaw, head bob or sideways shift.
  const extra = f.h * (P.resting ? 0.14 : 0.407 - 0.307 * cam.roof) * Math.min(1, cam.d / (1.55 * f.cam));
  camera.lookAt(tgt.x, tgt.y + extra, tgt.z);
  body.group.visible = cam.d > f.r * 1.66;
}

// A tail can turn along an obstacle without moving the animal's feet.
// Project the animated chain link by link, preserving each bone's length
// and the rig's twist. Only the player needs contact against the scenery.
import { THREE as T } from './engine.js';
import { resolve, touches, topAt } from './shapes.js';
const { clamp } = T.MathUtils;
const origin = new T.Vector3(),
  tip = origin.clone(),
  actual = origin.clone(),
  aim = origin.clone(),
  dir = origin.clone(),
  normal = origin.clone(),
  tan = origin.clone(),
  side = origin.clone(),
  end = origin.clone();
const turn = new T.Quaternion(),
  parent = turn.clone(),
  rotation = turn.clone();
const blockers = [];
let sweep;

// Move a link's endpoint to the nearest point along a plane tangent to
// the obstacle. Add a small bias to keep a head-on contact from flipping
// between opposite directions as the hips sway.
function slide(length, cat, previous) {
  normal.subVectors(actual, tip);
  const depth = normal.length();
  if (depth < 0.000001) return;
  normal.multiplyScalar(1 / depth);
  const dot = dir.dot(normal);
  const bound = clamp(dot + depth / length, -1, 1);
  tan.copy(dir).addScaledVector(normal, -dot);
  if (Math.abs(normal.y) < 0.5) {
    if (!cat) {
      // A rat's tail slides horizontally. Keep the original vertical
      // slope instead of folding a head-on link down through the floor.
      tan.set(-normal.z, 0, normal.x);
      if (!sweep) {
        const remembered = previous ? tan.dot(previous) : 0;
        const sideways = Math.abs(remembered) > 0.35 ? remembered : tan.dot(dir);
        sweep = Math.sign(Math.abs(sideways) > 0.19 ? sideways : tan.dot(side)) || 1;
      }
      const room = Math.sqrt(1 - bound * bound);
      const y = clamp(dir.y, -0.84 * room, 0.84 * room);
      dir
        .copy(normal)
        .multiplyScalar(bound)
        .addScaledVector(tan, sweep * Math.sqrt(room * room - y * y));
      dir.y = y;
      tip.copy(origin).addScaledVector(dir, length);
      return;
    }
    if (previous) tan.addScaledVector(previous, 0.32);
    tan.y += 0.72;
    tan.addScaledVector(side, 0.173);
    tan.addScaledVector(normal, -tan.dot(normal));
  }
  if (tan.lengthSq() < 1e-7) tan.crossVectors(normal, side);
  dir
    .copy(normal)
    .multiplyScalar(bound)
    .addScaledVector(tan.normalize(), Math.sqrt(1 - bound * bound));
  tip.copy(origin).addScaledVector(dir, length);
}

export function tailClearance(P, body, nearby, dt) {
  const cat = P.form === 'cat',
    p = P.pos;
  const reach = cat ? 0.485 : 0.33,
    height = cat ? 0.569 : 0.118;
  blockers.length = 0;
  for (const c of nearby(p.x, p.z)) {
    if (c.bot > p.y + height || c.top <= p.y + 0.001 || !touches(c, p.x, p.z, reach)) continue;
    blockers.push(c);
  }
  const { tail } = body;
  if (!blockers.length || P.busy > 0 || P.resting) {
    tail.relax = 0;
    return;
  }
  const { bones, last } = tail;
  bones[0].updateWorldMatrix(true, true);
  origin.setFromMatrixPosition(bones[0].matrixWorld);
  parent.setFromRotationMatrix(turnMatrix.extractRotation(bones[0].parent.matrixWorld));
  side.set(Math.cos(P.yaw), 0, -Math.sin(P.yaw));
  let hit = false;
  sweep = 0;
  const stiffness = 1 - Math.exp(-dt * 18);
  for (let i = 0; i < bones.length; i++) {
    const bone = bones[i];
    const next = bones[i + 1];
    if (next) end.setFromMatrixPosition(next.matrixWorld);
    else end.copy(tail.tip).applyMatrix4(bone.matrixWorld);
    aim.setFromMatrixPosition(bone.matrixWorld).subVectors(end, aim);
    const length = aim.length();
    aim.multiplyScalar(1 / length);
    const saved = tail.relax > 0 ? last[i] : null;
    dir.copy(aim);
    if (saved) dir.lerp(saved, 1 - stiffness).normalize();
    tip.copy(origin).addScaledVector(dir, length);
    // Lift the low tip before testing a wall that starts at floor level.
    if (P.onGround && tip.y < p.y + 0.005) {
      actual.copy(tip);
      actual.y = p.y + 0.005;
      slide(length, cat, saved);
    }
    const rad = cat ? 0.026 : Math.max(0.004, 0.013 - i * 0.0027);
    for (const c of blockers) {
      const h = topAt(c, tip.x, tip.z);
      if (tip.y >= h + rad || tip.y <= c.bot - rad || !touches(c, tip.x, tip.z, rad)) continue;
      actual.copy(tip);
      if (c.cloth && tip.y < h - 0.037) continue;
      if (c.planes || c.cloth || origin.y >= h + rad - 0.0001) actual.y = h + rad;
      else if (origin.y <= c.bot - rad + 0.0001) actual.y = c.bot - rad;
      else resolve(actual, c, rad);
      slide(length, cat, saved);
      hit = true;
    }
    last[i].copy(dir);
    turn.setFromUnitVectors(aim, dir);
    rotation.setFromRotationMatrix(turnMatrix.extractRotation(bone.matrixWorld)).premultiply(turn);
    bone.quaternion.copy(parent).invert().multiply(rotation);
    parent.copy(rotation);
    origin.copy(tip);
  }
  tail.relax = hit ? 0.203 : Math.max(0, (tail.relax || 0) - dt);
}
const turnMatrix = new T.Matrix4();

export function tailChain(bones, y, z) {
  return { bones, tip: new T.Vector3(0, y, z), last: bones.map(() => new T.Vector3()), relax: 0 };
}

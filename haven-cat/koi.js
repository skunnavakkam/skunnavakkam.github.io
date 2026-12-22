import { THREE as T, model, GLB } from './engine.js';
import { CX, CZ } from './basin.js';
const { PI, cos, sin, exp, atan2, hypot, abs, max, min } = Math;
const { damp, smoothstep } = T.MathUtils;
const angle = (a) => atan2(sin(a), cos(a));
export function makeKoi(W, ft, waves) {
  const body = (W.koi = model('koi', 0.538, 'w'));
  body.scale.set(1, 0.682, 1.08);
  body.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    o.frustumCulled = false;
    o.material.roughness = 0.395;
    o.material.map.anisotropy = 4;
    o.material.color.setRGB(1.11, 1.24, 1.18);
  });
  ft.add(body);
  // The source animation uses an absolute timeline per action. Rebase each
  // clip at its own first sample so it actually loops, with no frozen intro.
  const mixer = new T.AnimationMixer(body.userData.inner);
  function clip(name) {
    const take = GLB.koi.animations.find((c) => c.name === name).clone();
    const start = min(...take.tracks.map((t) => t.times[0]));
    for (const tr of take.tracks) tr.shift(-start);
    return mixer.clipAction(take.resetDuration()).play();
  }
  const swim = clip('swim'),
    dart = clip('dart'),
    idle = clip('mill');
  let a = 1.07,
    r = 0.832,
    velocity = 0.161,
    rSpeed = 0,
    yaw = -PI / 2 - a,
    fright = 0,
    visit = 0;
  let lastPaddle = -1,
    direction = 1,
    lane = 0,
    turnToVisit = false,
    previousAngle;
  W.callKoi = () => {
    visit = 7;
    turnToVisit = true;
  };
  return function swimAround(dt, t, animal) {
    const x = animal.pos.x - CX,
      z = animal.pos.z - CZ;
    const dist = hypot(x, z),
      wet = animal.inWater;
    const bearing = atan2(z, x);
    const chase =
      previousAngle == null ? 0 : min(1.9, max(0, (direction * angle(bearing - previousAngle)) / max(0.001, dt)));
    previousAngle = wet ? bearing : undefined;
    const toCat = angle(bearing - a),
      gap = hypot(x - r * cos(a), z - r * sin(a));
    if (turnToVisit) {
      turnToVisit = false;
      if (abs(toCat) > 0.376) direction = toCat > 0 ? 1 : -1;
    }
    const close = 1 - smoothstep(gap, 0.21, 0.823);
    if (wet && close > 0.115) fright = max(fright, close);
    fright *= exp(-dt * 1.82);
    visit = max(0, visit - dt);
    const curious = wet ? 0 : min(1, visit) * smoothstep(dist, 0.95, 1.62);
    const facing = curious * (1 - smoothstep(abs(toCat), 0.17, 1.18));
    // Alternate short bursts and coasting. Dive and take the other side
    // of the channel before getting within a paw's reach.
    const coast = 0.5 + 0.5 * sin(t * 1.038 + 0.75 * sin(t * 0.57));
    // Choose a passing side before meeting the swimmer. Keep that side
    // until the tail has passed, rather than crossing back through a paw.
    const dodge = wet ? 1 - smoothstep(abs(toCat), 0.59, 1.924) : 0;
    if (!dodge) lane = 0;
    else if (!lane || abs(toCat) > 0.685) {
      const rv = ((animal.vel?.x || 0) * x + (animal.vel?.z || 0) * z) / max(0.05, dist);
      lane = dist + 0.239 * rv > 0.784 ? 0.607 : 0.956;
    }
    const radius = 0.778 + 0.104 * sin(t * 0.51) + 0.059 * sin(t * 0.836 + 0.21);
    const want = (1 - facing) * radius + facing * 0.943;
    const dr = (1 - dodge) * want + dodge * lane;
    rSpeed = damp(rSpeed, (dr - r) * (1.68 + 4.11 * dodge), 5.1 + 8 * dodge, dt);
    r = min(0.956, max(0.605, r + rSpeed * dt));
    // When followed from behind, outswim the pursuer instead of
    // attempting to pass through the narrow gap under its chest.
    const pursued = toCat * direction < 0 ? 1 - smoothstep(abs(toCat), 0.535, 1.057) : 0;
    const cruise = max(0.111 + 0.229 * coast + 0.532 * fright, min(1.52, r * chase * 1.21) * pursued);
    velocity = damp(
      velocity,
      cruise * (1 - facing) + 0.012 * facing + 0.333 * curious * (1 - facing),
      fright > 0.1 ? 6 : 2.74,
      dt,
    );
    a += (direction * velocity * dt) / r;
    const aim = -a - atan2(direction * velocity, rSpeed);
    yaw += angle(aim - yaw) * (1 - exp(-dt * 6.2));
    yaw += angle(-a - yaw) * facing * min(1, dt * 4);
    body.position.set(
      r * cos(a),
      0.143 + 0.018 * sin(t * 0.88) + 0.007 * cos(t * 1.14) - 0.029 * fright + 0.008 * facing,
      r * sin(a),
    );
    body.rotation.order = 'YXZ';
    body.rotation.set(
      -0.105 * sin(t * 0.75) * coast,
      yaw,
      0.046 * cos(t * 0.962) + 0.038 * facing - 0.056 * fright,
    );
    const hold = 1 - smoothstep(velocity, 0.023, 0.144);
    const bolt = smoothstep(fright, 0.1, 0.87);
    idle.setEffectiveWeight(hold);
    swim.setEffectiveWeight((1 - hold) * (1 - bolt));
    dart.setEffectiveWeight((1 - hold) * bolt);
    mixer.update(dt * (0.669 + 0.652 * coast + 0.641 * fright + 0.39 * curious * (1 - facing)));
    if (body.position.y > 0.146 && t - lastPaddle > 0.4) {
      lastPaddle = t;
      waves.displace(body.position.x - 0.197 * cos(yaw), body.position.z + 0.197 * sin(yaw), 0.006, 0.06);
    }
  };
}

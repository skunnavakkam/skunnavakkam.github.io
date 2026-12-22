import { T, shadow, sin, cos, abs, max, min, place, soft, PI, rng } from './mouse-craft.js';
import { timber } from './mouse-lath.js';
import { ledges, lineCar } from './mouse-landing.js';
import { houseMouse } from './house-mouse.js';
import { breakfast } from './mouse-nook.js';
import { railPlan, locate, top } from './mouse-rail.js';
import { length } from './mouse-path.js';
const { damp, clamp, smoothstep } = T.MathUtils;
export function behindPlaster() {
  const stage = new T.Scene(),
    lens = new T.PerspectiveCamera(46, 1.5, 0.004, 6);
  const amber = new T.HemisphereLight(0xffdcb6, 0xc6b29f, 1.182);
  const key = new T.DirectionalLight(0xffedcb, 2.01),
    rim = new T.DirectionalLight(0xa4deff, 1.77);
  const point = (color, power, r) => {
    const l = new T.PointLight(color, power, r, 1.7);
    stage.add(l);
    return l;
  };
  const beam = point(0xffc471, 0.381, 0.94),
    doorGlow = point(0xf7af53, 0.063, 0.784);
  stage.add(amber, key, rim, key.target);
  key.position.set(0.383, 0.83, 0.43);
  rim.position.set(-0.23, 0.32, -0.472);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -1, right: 1, bottom: -0.69, top: 0.69, near: 0.013, far: 2.78 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.00046;
  key.shadow.normalBias = 0.00124;
  stage.background = new T.Color(0x261e19);
  stage.fog = new T.FogExp2(0x332116, 0.277);
  const bays = [],
    updates = [],
    lamps = [];
  const a = {
    stage,
    dynamic: place(stage),
    lamps,
    doorGlow,
    group(x) {
      const b = place(stage, x, 0, 0);
      bays.push(b);
      return b;
    },
    frame(f) {
      updates.push(f);
    },
  };
  const plan = railPlan();
  timber(a);
  ledges(a, plan);
  lineCar(a);
  breakfast(a);
  const hero = houseMouse();
  stage.add(hero.group);
  const dark = shadow(stage, 0, 0.001, 0, 0.212, 0.084, 0.837);
  const random = rng(221);
  const p = new T.BufferAttribute(new Float32Array(136 * 3), 3);
  const dust = new T.Points(
    new T.BufferGeometry().setAttribute('position', p),
    new T.PointsMaterial({
      color: 0xffe2aa,
      transparent: true,
      size: 0.0054,
      opacity: 0.59,
      depthWrite: false,
      map: soft(true),
      blending: T.AdditiveBlending,
    }),
  );
  dust.frustumCulled = false;
  stage.add(dust);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, 3 * random(), 0.71 * random(), random() * 0.23 - 0.11);
  let x = 0,
    y = 0,
    d = 1,
    lead = 0,
    angle = 0,
    tilt = 0;
  function tick(r, dt, aspect, night, snap = false) {
    const { u, t } = r;
    const blend = (now, value, speed) => (snap ? value : damp(now, value, speed, dt));
    const wide = smoothstep(aspect, 0.74, 1.67);
    const zoom = r.close ? 0.867 : 1;
    const k = clamp(0.98 / Math.sqrt(aspect), 0.771, 1.16) * zoom;
    const moving = abs(r.speed);
    const travel = min(1, moving / 0.8);
    lead = blend(lead, clamp(r.speed * 0.132, -0.145, 0.145), 5.68);
    x = blend(x, u + lead, 14);
    const z = r.front ?? 0.124 - 0.103 * smoothstep(r.y, 0.014, 0.145);
    y = blend(y, r.y * (r.ground ? 0.917 : 0.728), r.ground ? 9 : 7.222);
    d = blend(d, (0.816 - 0.178 * wide) * k + 0.039 * travel + (r.ride ? 0.135 : 0), 6);
    const half = Math.max(0.134, (d + 0.042 - z) * 0.435 * aspect);
    const edge = Math.min(0.313, half * 0.726);
    // When the camera reaches an end post or follows a sudden reversal,
    // keep room for both the nose and the tail, even in portrait.
    x = clamp(clamp(x, edge, length - edge), u - 0.53 * half, u + 0.53 * half);
    const focus = clamp(
      Math.max(0.091 - 0.046 * wide + y * 0.897, r.y + 0.109 - 0.343 * (d - z + 0.048)),
      0.044,
      0.541,
    );
    const turn = snap ? r.dir * 1.37 : r.dir * 1.428;
    angle = blend(angle, turn, 19);
    const pitch = r.ride ? 0 : clamp(r.v * 0.331, -0.49, 0.447);
    tilt = blend(tilt, pitch, 16);
    const dip = r.on?.kind === 'key' ? 0.012 * max(0, 1 - (t - (r.on.hit ?? -1)) * 3.36) : 0;
    hero.group.position.set(u, r.y + 0.0025 - dip, z);
    hero.group.rotation.set(-tilt, angle + (r.blink || 0), 0, 'YXZ');
    hero.scurry(dt, r.ride ? 0 : moving, r.v, tilt);
    const ground = locate(plan, u, r.y + 0.003, t);
    const low = r.ride ? r.y : top(ground, u, t) - dip;
    dark.position.set(u, low + 0.0019, z);
    dark.material.opacity = 0.73 * max(0.06, 1 - (r.y - low) * 3.441);
    lens.aspect = aspect;
    lens.fov = 47;
    const push = r.transition || 0;
    lens.position.set(x - 0.053 * (1 - push), focus + 0.066 + d * 0.158, d + 0.048 - d * 0.562 * push);
    lens.lookAt(x, focus + 0.013, 0.031);
    if (push) {
      lens.position.y -= push * 0.116;
      lens.lookAt(x, focus + 0.013 - 0.079 * push, z);
    }
    lens.updateProjectionMatrix();
    key.target.position.set(x, focus, 0.075);
    key.position.set(x + 0.346, 1.073, 0.571);
    const nearest = lamps.reduce((p, l) => (abs(p[0] - x) < abs(l[0] - x) ? p : l));
    beam.position.set(nearest[0], nearest[1] - 0.04, 0.019);
    const darkness = clamp(night, 0, 1);
    amber.intensity = 1.23 - darkness * 0.238;
    beam.intensity = 0.217 * min(1, max(0, 1.327 - abs(nearest[0] - x)));
    doorGlow.intensity = 0;
    for (const bay of bays) bay.visible = abs(x - bay.position.x) < 1.59 + wide * 0.27;
    for (const f of updates) f(dt, t, x, darkness, r);
    for (let i = 0; i < p.count; i++) {
      const dx = p.getX(i) - x;
      p.setX(i, x + ((dx + 4.5 + dt * 0.014 * sin(i * 124 + t)) % 3) - 1.5);
      p.setY(i, (p.getY(i) + dt * (0.013 + 0.01 * cos(t * 1.33 + i * 1.21))) % 0.673);
    }
    p.needsUpdate = true;
    lens.updateMatrixWorld();
  }
  return { stage, lens, plan, tick, hero };
}

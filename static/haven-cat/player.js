import { THREE, scene, floors, colliders, segs, sfx } from './engine.js';
import { covers, touches, resolve, topAt, bottomAt } from './shapes.js';
import { wetAt, bottom, clamber, immersion } from './basin.js';
import { annexFloor } from './annex-space.js';
import { tailClearance } from './tail.js';
import { makeCritter } from './critter.js';
import { W } from './world.js';
import { contactShadow } from './shadows.js';

import { clean, prepareTracks, surfaceContact } from './contact.js';
import { steer, pounce, help, stairReach } from './footing.js';
import { cam, direction, startView, updateCamera } from './camera.js';
export { cam };

const { clamp, damp, smoothstep } = THREE.MathUtils;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const grid = new Map();
const key = (x, z) => Math.floor(x / 2) * 128 + Math.floor(z / 2);
export function indexWorld() {
  grid.clear();
  for (const c of colliders) {
    for (let i = Math.floor((c.x1 - 0.53) / 2); i <= Math.floor((c.x2 + 0.53) / 2); i++) {
      for (let j = Math.floor((c.z1 - 0.53) / 2); j <= Math.floor((c.z2 + 0.53) / 2); j++) {
        const k = i * 128 + j;
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(c);
      }
    }
  }
}
const nearby = (x, z) => grid.get(key(x, z)) || [];
function surfaceAt(x, z) {
  let y = -0.03;
  for (const floor of floors) {
    if (x >= floor.x1 && x <= floor.x2 && z >= floor.z1 && z <= floor.z2) y = Math.max(y, floor.y);
  }
  return y;
}
export const FORMS = {
  cat: { r: 0.154, h: 0.36, walk: 0.68, run: 3.25, jump: 1.315, gravity: 14.6, step: 0.26, cam: 1, name: 'Cat' },
  rat: {
    r: 0.07,
    h: 0.1,
    walk: 0.574,
    run: 1.86,
    jump: 0.207,
    gravity: 15.4,
    step: 0.13,
    cam: 0.505,
    name: 'Rat',
  },
};
export const P = {
  pos: new THREE.Vector3(),
  vel: new THREE.Vector3(),
  vy: 0,
  yaw: 0,
  form: 'cat',
  onGround: true,
  group: new THREE.Group(),
  busy: 0,
  swapAt: -1,
  bodies: {},
  fp: false,
  speed: 0,
  jumpQueue: 0,
  coyote: 0,
  call: 0,
};

let shadow;
export function setupPlayer() {
  indexWorld();
  shadow = contactShadow();
  prepareTracks();
  for (const f of ['cat', 'rat']) {
    const c = makeCritter(f);
    c.group.visible = f === 'cat';
    c.tint = c.mesh.material.color.r;
    P.bodies[f] = c;
    P.group.add(c.group);
  }
  P.hit = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  P.group.add(P.hit);
  P.group.rotation.order = 'YXZ';
  scene.add(P.group);
}

function groundAt(x, z, y, step) {
  let g = 0;
  for (const c of nearby(x, z)) {
    if (c.top <= g || !covers(c, x, z)) continue;
    const h = topAt(c, x, z);
    // During a substep the slope can rise underneath a falling paw.
    const len =
      c.stair && step === FORMS.rat.step ? stairReach : (c.planes || c.cloth) && step === 0.003 ? 0.074 : step;
    if (h > g && h <= y + len) g = h;
  }
  return g;
}
function ceilingAt(x, z, y, h) {
  let m = Infinity;
  for (const c of nearby(x, z)) {
    if (c.top < y + h - 0.02 || c.bot >= m || !covers(c, x, z)) continue;
    const b = bottomAt(c, x, z);
    if (b >= y + h - 0.02 && b < m) m = b;
  }
  return m;
}
// The soft body is long and narrow. Sweep a chest, muzzle and hip together
// instead of widening the player and making doorways harder to navigate.
// Keep the outside probes small enough to turn beside a table leg.
function pushOut(f) {
  const p = P.pos,
    cat = P.form === 'cat',
    r = f.r;
  const forward = Math.sin(P.yaw),
    along = Math.cos(P.yaw);
  const dx = forward * (cat ? 0.206 : 0.077),
    dz = along * (cat ? 0.206 : 0.077);
  const hx = -forward * (cat ? 0.126 : 0.074),
    hz = -along * (cat ? 0.126 : 0.074);
  const nose = cat ? 0.099 : 0.039,
    hip = cat ? 0.093 : 0.045;
  const margin = cat ? 0.311 : 0.123,
    low = p.y + (P.onGround ? f.step : 0.048),
    high = p.y + f.h;
  for (let it = 0; it < 3; it++) {
    const x = p.x,
      z = p.z;
    for (const c of nearby(p.x, p.z)) {
      if (
        c.top <= low ||
        (c.stair && P.onGround && c.top <= p.y + stairReach) ||
        high <= c.bot + 0.001 ||
        p.x < c.x1 - margin ||
        p.x > c.x2 + margin ||
        p.z < c.z1 - margin ||
        p.z > c.z2 + margin
      )
        continue;
      const head = topAt(c, p.x, p.z);
      if (c.cloth || head <= low || (c.planes && head <= p.y + 0.081)) continue;
      resolve(p, c, r);
      if (P.resting) continue;
      // Let a paw reach over a sill once the shoulder has cleared the edge.
      if (head > p.y + (P.onGround ? f.step : cat ? 0.151 : 0.048) && touches(c, p.x + dx, p.z + dz, nose)) {
        // The forepaws can already be on the first tread when the head
        // reaches the second. Don't mistake that next riser for a wall.
        const overStep =
          P.onGround &&
          head <= p.y + 2 * f.step &&
          groundAt(p.x + dx * 0.78, p.z + dz * 0.78, p.y, f.step) + f.step >= head;
        if (!overStep) resolve(p, c, nose, dx, dz);
      }
      if (c.bot < high - (cat ? 0.041 : 0.013)) resolve(p, c, hip, hx, hz);
    }
    for (const s of segs) {
      if (p.x < Math.min(s.x1, s.x2) - 0.5 || p.z < s.z1 - 0.5 || p.z > s.z2 + 0.5) continue;
      const ex = s.x2 - s.x1,
        ez = s.z2 - s.z1;
      for (let i = 0; i < 3; i++) {
        const px = p.x + (i === 0 ? 0 : i === 1 ? dx : hx),
          pz = p.z + (i === 0 ? 0 : i === 1 ? dz : hz);
        const t = clamp(((px - s.x1) * ex + (pz - s.z1) * ez) / (ex * ex + ez * ez), 0, 1);
        const ax = px - (s.x1 + ex * t),
          az = pz - (s.z1 + ez * t);
        const d = Math.hypot(ax, az),
          rr = (i === 0 ? r : i === 1 ? nose : hip) + 0.1;
        if (d < rr && d > 1e-6) {
          p.x += ax * (rr / d - 1);
          p.z += az * (rr / d - 1);
        }
      }
    }
    if (x === p.x && z === p.z) break;
  }
}
export function canTransform() {
  if (P.form === 'cat') return true;
  // a rat tucked under something has no room to become a cat
  const f = FORMS.cat,
    p = P.pos;
  if (ceilingAt(p.x, p.z, p.y, FORMS.rat.h) < p.y + f.h) return false;
  for (const c of nearby(p.x, p.z)) {
    if (!touches(c, p.x, p.z, f.r * 0.91)) continue;
    if (topAt(c, p.x, p.z) <= p.y + 0.05 || p.y + f.h <= bottomAt(c, p.x, p.z)) continue;
    return false;
  }
  return true;
}
export function resetPlayer() {
  P.pos.set(W.spots.start[0], 0, W.spots.start[1]);
  P.vel.set(0, 0, 0);
  P.group.position.copy(P.pos);
  P.form = 'cat';
  clean(P);
  P.swimming = P.inWater = false;
  P.swimTime = 0;
  P.yaw = 1.944;
  P.fp = false;
  P.onGround = true;
  P.resting = false;
  P.group.rotation.x = P.group.rotation.z = 0;
  P.stanceHeight = null;
  P.coyote = P.bearing = P.bend = 0;
  P.pounce = P.loadJump = null;
  P.crouch = 0;
  P.idleFor = 0;
  P.nextVoice = 5.5 + Math.random() * 5;
  P.busy = P.jumpQueue = P.speed = P.vy = P.call = 0;
  P.swapAt = -1;
  P.bodies.rat.group.visible = false;
  P.bodies.cat.group.visible = true;
  P.bodies.cat.update(1, 0, 0, false, 0, 0.532);
  startView(P, FORMS.cat);
}

// Keep old files and the courtyard reset independent from a saved perch.
// A changed prop, tight ceiling or impossible position falls back to Home.
export function resumePerch(landing, area = null) {
  if (!landing) return;
  const [x, y, z, rat, facing, yaw, pitch] = landing;
  if (
    (area
      ? !area.accepts(x, y, z)
      : x < -25.35 ||
        x > 31 ||
        z < -20.78 ||
        z > 48.55 ||
        y < -0.01 ||
        y > 12.56 ||
        (z < 8.09 && x < -20.91) ||
        (z < -5.47 && x > -8.63)) ||
    Math.abs(pitch) > 1.29 ||
    Math.abs(yaw) > Math.PI + 0.01 ||
    Math.abs(facing) > Math.PI + 0.01 ||
    (rat !== 1 && rat !== 0)
  )
    return;
  const f = rat ? FORMS.rat : FORMS.cat;
  const floor = groundAt(x, z, y, 0.011);
  if (Math.abs(floor - y) > 0.028 || wetAt({ x, y, z })) return;
  for (const c of nearby(x, z)) {
    if (topAt(c, x, z) <= floor + 0.037 || bottomAt(c, x, z) >= floor + f.h - 0.008) continue;
    if (touches(c, x, z, f.r * 0.87)) return;
  }
  if ((P.form === 'rat') !== !!rat) swapForm();
  P.pos.set(x, floor, z);
  P.group.position.copy(P.pos);
  P.yaw = facing;
  cam.yaw = yaw;
  cam.pitch = pitch;
  P.group.rotation.y = P.yaw;
  P.tread = null;
  updateCamera(P, f, 0, true);
  return true;
}

export function swapForm() {
  P.bodies[P.form].group.visible = false;
  P.form = P.form === 'cat' ? 'rat' : 'cat';
  P.bodies[P.form].group.visible = !P.fp;
  if (P.swimming) {
    P.pos.y = bottom(P.form === 'cat', P.pos);
    P.vy = 0;
  }
  P.vel.multiplyScalar(0.12);
  P.idleFor = 0;
  P.nextVoice = 5 + Math.random() * 4;
}

// Use the height of the landing to choose the arc. Flat ground calls for
// a short bound. A high shelf gets a deeper crouch and a stronger push.
function prepareJump(f, heading, moving, axes) {
  const cat = P.form === 'cat';
  const ledge = P.swimming ? clamber(P, heading) : cat ? pounce(P, f, heading, moving, nearby) : null;
  const assisted = help.enabled && !axes.creep && !axes.run;
  const high = ledge?.rise || 0;
  const hop = cat ? (axes.run ? 0.716 : moving ? 0.513 : 0.419) : f.jump;
  const height = P.swimming
    ? Math.max(cat ? 0.383 : 0.224, high + (cat ? 0.119 : 0.095))
    : Math.min(f.jump, Math.max(hop, high + 0.175));
  const speed = Math.sqrt(2 * f.gravity * height);
  const delay = P.onGround ? (cat ? (axes.run ? 0.041 : 0.071 + 0.035 * height) : 0.035) : 0;
  P.jumpQueue = 0;
  P.loadJump = { left: delay, delay, speed, aim: assisted || P.swimming ? ledge : null };
}
// Careful steps follow an edge or a flight of stairs. Running, jumping
// and walking normally are always free to carry you off it.
function keepFooting(p, bx, bz, f) {
  const dx = p.x - bx,
    dz = p.z - bz;
  if (dx === 0 && dz === 0) return;
  const supports = (x, z) => {
    const ahead = (f.r * 0.55) / Math.max(0.000001, Math.hypot(x - bx, z - bz));
    return (
      groundAt(x, z, p.y, f.step) >= p.y - 0.204 &&
      groundAt(x + ahead * (x - bx), z + ahead * (z - bz), p.y, f.step) >= p.y - 0.204
    );
  };
  if (supports(p.x, p.z)) return;
  if (dx && supports(p.x, bz)) p.z = bz;
  else if (dz && supports(bx, p.z)) p.x = bx;
  else {
    p.x = bx;
    p.z = bz;
  }
}
function moveStep(dt, x, z, f, careful) {
  const p = P.pos;
  if (P.onGround) P.coyote = 0.092;
  else P.coyote = Math.max(0, P.coyote - dt);
  if (P.loadJump) {
    const prep = P.loadJump;
    prep.left -= dt;
    P.crouch = smoothstep(1 - prep.left / Math.max(0.001, prep.delay), 0, 0.83);
    if (prep.left <= 0) {
      P.loadJump = null;
      P.crouch = P.coyote = P.jumpQueue = 0;
      if (P.swimming) sfx.splash();
      P.swimming = false;
      P.vy = prep.speed;
      P.onGround = false;
      P.pounce = prep.aim;
      if (P.pounce) {
        const extra = Math.sqrt(Math.max(0, P.vy * P.vy - 2 * f.gravity * P.pounce.rise));
        P.pounce.duration = (P.vy + extra) / f.gravity;
      }
      sfx.jump();
    } else if (prep.aim) {
      x *= 0.34;
      z *= 0.34;
    }
  }
  P.jumpQueue = Math.max(0, P.jumpQueue - dt);
  if (P.kick > 0) {
    P.kick = Math.max(0, P.kick - dt);
    P.vel.set(P.kickX, 0, 0);
  } else if (P.pounce) {
    const a = P.pounce;
    const left = Math.max(0.076, a.duration);
    const vx = (a.x - p.x) / left,
      vz = (a.z - p.z) / left;
    const scale = Math.min(1, 3.35 / Math.max(0.01, Math.hypot(vx, vz)));
    P.vel.x = vx * scale;
    P.vel.z = vz * scale;
    a.duration -= dt;
    if (a.duration < -0.07) P.pounce = null;
  } else {
    const acc = P.swimming
      ? 8.8
      : P.onGround
        ? x || z
          ? x * x + z * z > 1
            ? 6.7
            : 14.5
          : 23
        : x || z
          ? 5.25
          : 3.68;
    P.vel.x = damp(P.vel.x, x, acc, dt);
    P.vel.z = damp(P.vel.z, z, acc, dt);
  }
  const bx = p.x,
    bz = p.z;
  p.x += P.vel.x * dt;
  p.z += P.vel.z * dt;
  if (careful && P.onGround && p.y > 1.12) keepFooting(p, bx, bz, f);
  pushOut(f);
  // Outer edges are protected even if a jump is launched from the top of a chair.
  p.z = clamp(p.z, annexFloor()?.top ?? -20.78, 48.55 - f.r);
  p.x = Math.max(-25.35 + f.r, p.x);
  if (p.z < 8.09) p.x = Math.max(-20.91 + f.r, p.x);
  if (!annexFloor() && p.z < -5.47 && p.x > -8.63) {
    if (bz >= -5.47) p.z = -5.47;
    else p.x = -8.63;
  }
  if (Math.abs(bx - p.x) < 0.00001) P.vel.x = 0;
  if (Math.abs(bz - p.z) < 0.00001) P.vel.z = 0;
  const y0 = p.y;
  const roof = ceilingAt(p.x, p.z, y0, f.h);
  p.y += P.vy * dt;
  if (!P.swimming) {
    p.y -= 0.5 * f.gravity * dt * dt;
    P.vy -= f.gravity * dt;
  }
  if (p.y + f.h > roof) {
    p.y = roof - f.h;
    P.vy = Math.min(P.vy, 0);
  }
  immersion(P, dt);
  const g = groundAt(p.x, p.z, y0, P.onGround ? f.step : 0.003);
  // Keep contact on the way down a staircase. Larger drops are free falls.
  const stepDown =
    P.onGround &&
    (y0 - g < (P.form === 'cat' ? 0.203 : P.tread ? 0.132 : 0.085) ||
      (y0 - g <= stairReach &&
        nearby(bx, bz).some((c) => c.stair && Math.abs(c.top - y0) < 0.001 && covers(c, bx, bz))));
  if (!P.swimming && (p.y <= g || stepDown) && P.vy <= 0) {
    if (!P.onGround && P.vy < -2.681) sfx.land(P, W, P.vy);
    p.y = g;
    P.vy = 0;
    P.onGround = true;
    P.pounce = null;
  } else if (p.y - g > 0.031 || P.vy > 0) P.onGround = false;
}

// The centre determines collision, but the paws straddle a stair edge. Ease
// the spine onto the next tread before the hips leave the previous one.
function stance(y, dt, f) {
  let pitch = 0,
    roll = 0;
  const { x, z } = P.pos;
  P.incline = P.tread = null;
  if (y > 2.36) {
    const face = nearby(x, z).find(
      (c) => (c.planes || c.cloth || c.grade) && covers(c, x, z) && Math.abs(topAt(c, x, z) - y) < 0.012,
    );
    if (face?.grade) {
      P.tread = face.grade;
      const { a, b } = P.tread;
      const c = Math.cos(P.yaw),
        s = Math.sin(P.yaw);
      pitch = -Math.atan(s * a + c * b) * 0.78;
      roll = Math.atan((c * a - s * b) * Math.cos(pitch)) * 0.29;
    } else if (face) {
      const span = P.form === 'cat' ? 0.126 : 0.067;
      const sample = (u, v) => (face.cloth && !covers(face, u, v) ? y : topAt(face, u, v));
      const a = (sample(x + span, z) - sample(x - span, z)) / (2 * span);
      const b = (sample(x, z + span) - sample(x, z - span)) / (2 * span);
      const c = Math.cos(P.yaw),
        s = Math.sin(P.yaw);
      pitch = clamp(-Math.atan(s * a + c * b), -0.934, 0.934);
      roll = clamp(Math.atan((c * a - s * b) * Math.cos(pitch)), -0.558, 0.558);
      P.incline = { a, b, pitch, roll: Math.atan((c * a - s * b) * Math.cos(pitch)), beam: face.beam };
      y += 0.004;
    }
  }
  if (!P.incline && P.onGround && P.form === 'cat' && !P.resting) {
    const p = P.pos,
      dx = 0.154 * Math.sin(P.yaw),
      dz = 0.154 * Math.cos(P.yaw);
    const foot = (s) => {
      const x = p.x + dx * s,
        z = p.z + dz * s;
      const h = groundAt(x, z, p.y, f.step);
      if (Math.abs(h - p.y) > 0.214) return y;
      return h > 0.008 ? h : surfaceAt(x, z);
    };
    const fore = foot(1),
      rear = foot(-1);
    y = (fore + rear + y) * 0.333333;
    pitch = clamp(Math.atan2(rear - fore, 0.308), -0.474, 0.474);
  }
  P.group.rotation.x = damp(P.group.rotation.x, pitch, P.incline ? 31 : 16, dt);
  P.group.rotation.z = damp(P.group.rotation.z, roll, 23, dt);
  if (!P.onGround || P.stanceHeight === null || Math.abs(y - P.stanceHeight) > 0.245) P.stanceHeight = y;
  else P.stanceHeight = damp(P.stanceHeight, y, 32, dt);
  return P.stanceHeight;
}

export function updatePlayer(dt, axes, frozen, onSwap) {
  if (P.kick > 0) frozen = true;
  if (P.busy > 0) {
    P.busy = Math.max(0, P.busy - dt);
    if (P.swapAt >= 0 && P.busy <= P.swapAt) {
      P.swapAt = -1;
      swapForm();
      onSwap();
    }
  }
  const f = FORMS[P.form],
    p = P.pos;
  const ix = frozen || P.busy > 0.139 ? 0 : axes.x,
    iz = frozen || P.busy > 0.139 ? 0 : axes.z;
  const magnitude = Math.hypot(ix, iz);
  let tx = 0,
    tz = 0,
    turn = 0;
  const input = direction(P, ix, iz, dt, axes.path);
  const moving = magnitude > 0.032;
  if (!moving) P.bend = 0;
  const target = moving ? steer(P, f, axes, input, dt, nearby) : P.yaw;
  if (P.jumpQueue > 0 && (P.onGround || P.coyote > 0 || P.swimming) && !P.loadJump && !frozen && !P.busy)
    prepareJump(f, target, moving, axes);
  if (P.loadJump && (P.busy || P.kick > 0)) {
    P.loadJump = null;
    P.crouch = 0;
  }
  if (P.pounce && moving && Math.cos(input - P.pounce.heading) < 0.77) P.pounce = null;
  if (P.fp) {
    const delta = wrap(cam.yaw + Math.PI - P.yaw);
    P.yaw += delta;
    turn = clamp(delta / Math.max(dt, 0.001), -6, 6);
  }
  if (moving) {
    let speed = (axes.run ? f.run : axes.creep ? f.walk * 0.536 : f.walk * (axes.cruise ?? 1)) * Math.min(1, magnitude);
    if (P.swimming) speed = Math.min(speed * (P.form === 'cat' ? 0.728 : 0.66), P.form === 'cat' ? 1.08 : 0.734);
    else if (!axes.run && !axes.creep && !P.onGround && P.form === 'cat') speed = Math.max(speed, 1.577);
    if (!P.fp) {
      const angle = wrap(target - P.yaw);
      const step = clamp(angle * (1 - Math.exp(-dt * 19)), -7.24 * dt, 7.24 * dt);
      P.yaw += step;
      turn = step / Math.max(dt, 0.0001);
      // Plant and pivot on the hind feet before accelerating out of a U-turn.
      speed = Math.min(speed, 0.18) + Math.max(0, speed - 0.18) * smoothstep(Math.cos(angle), -0.57, 0.918);
    }
    if (P.incline && P.onGround) {
      const rise = P.incline.a * Math.sin(target) + P.incline.b * Math.cos(target);
      speed /= Math.hypot(1, rise);
    }
    tx = Math.sin(target) * speed;
    tz = Math.cos(target) * speed;
  }
  const x0 = p.x,
    z0 = p.z;
  const steps = Math.max(1, Math.ceil(dt * 100));
  for (let i = 0; i < steps; i++) moveStep(dt / steps, tx, tz, f, axes.creep && !axes.run);
  const travelled = Math.hypot(p.x - x0, p.z - z0);
  P.speed = Math.min(f.run * 1.042, travelled / Math.max(dt, 0.0001));
  const ground = groundAt(p.x, p.z, p.y, 0.006);
  const surface = ground > 0.008 ? ground : surfaceAt(p.x, p.z);
  const y = p.y < 0.008 ? surface : p.y;
  P.group.position.set(p.x, stance(y, dt, f) + 0.0015, p.z);
  P.group.rotation.y = P.yaw;
  const pop = P.busy > 0.32 ? (P.busy - 0.32) / 0.18 : 1 + Math.sin((P.busy / 0.32) * Math.PI) * 0.174;
  const body = P.bodies[P.form];
  body.group.scale.setScalar(Math.max(0.01, pop));
  P.hit.position.y = f.h * 0.526;
  P.hit.scale.set(f.r * 1.71, f.h * 0.773, P.form === 'cat' ? 0.454 : 0.209);
  P.call = Math.max(0, P.call - dt);
  if (frozen || !P.onGround || P.resting || P.busy || P.call || P.speed > 0.049 || P.kick > 0) {
    P.idleFor = 0;
  } else {
    P.idleFor += dt;
    if (P.idleFor >= P.nextVoice && sfx.idle(P.form)) {
      P.idleFor = 0;
      P.nextVoice = 14 + Math.random() * 22;
      P.call = 0.56;
      body.call();
    }
  }
  const footfall = body.update(
    dt,
    P.speed,
    turn,
    !P.onGround && !P.swimming,
    P.vy,
    P.fp ? 0 : Math.sin(cam.yaw - P.yaw) * 0.713,
    P.resting,
    P.crouch,
    null,
    P.swimming,
  );
  tailClearance(P, body, nearby, dt);
  P.inWater = wetAt(p);
  surfaceContact(P, dt, surface, footfall);
  shadow(P, surface);
  if (footfall && P.onGround && P.speed > 0.12) sfx.step(P.speed, P, W);
  updateCamera(P, f, dt);
  return travelled;
}

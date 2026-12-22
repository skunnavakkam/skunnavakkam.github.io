// The normal player stays alive during the cutaway. Its form, progress,
// selected quest and eye height are the same on either side of a passage.
import { THREE as T, scene, camera, sfx } from './engine.js';
import { P, cam, FORMS, swapForm } from './player.js';
import { updateCamera, setEyeView } from './camera.js';
import { stopWalk } from './paths.js';
import { poof, updateParts } from './magic.js';
import { story, flags, save } from './story.js';
import { say, dialog, prompt, toast } from './hud.js';
import { houseMouse } from './house-mouse.js';
import { behindPlaster } from './mouse-room.js';
import { holes, wallAt, inWall, pointAlong } from './mouse-path.js';
import { runWall } from './mouse-rail.js';
import { startLine, moveLine, passageAction, getOff } from './mouse-line.js';
import { clack, playIvory, mousePaws } from './sound.js';

const { smoothstep, clamp } = T.MathUtils;
const { abs, min, max, hypot, sin, cos, atan2, PI } = Math;
const floor = (q) => (q.side < 0 ? 0.01 : 0.031);
const place = (q, d) => new T.Vector3(q.x + q.dx * d, floor(q), q.z + q.dz * d);
const face = (q) => atan2(q.dx, q.dz);
const wrap = (n) => atan2(sin(n), cos(n));

export function makePassage(input) {
  let room,
    scout,
    door,
    r,
    fp,
    action = null,
    stage = '',
    age = 0,
    delay = 0;
  const body = document.body;
  const here = new T.Vector3(),
    there = new T.Vector3(),
    from = new T.PerspectiveCamera();
  const keys = document.getElementById('wallKeys');
  function mark(key) {
    flags[key] = true;
    save();
  }
  const tools = { say, flags, mark, exit };
  function switchTo(state) {
    stage = state;
    age = 0;
    action = null;
    prompt(null);
    P.mouse = !!state;
    body.classList.toggle('inWall', P.mouse);
    keys.hidden = true;
  }
  function clear() {
    if (!stage) return;
    switchTo('');
    P.group.visible = true;
    P.group.scale.setScalar(1);
    scout.group.visible = false;
    P.bodies[P.form].group.visible = true;
    r = null;
  }
  function load(state) {
    if (!room) {
      room = behindPlaster();
      scout = houseMouse();
      scene.add(scout.group);
    }
    door = holes[state.door];
    r = startLine(room.plan, state, flags);
    stopWalk();
    input.clear();
    fp = P.fp;
    setEyeView(P, FORMS[P.form], false);
    if ((P.form === 'rat') !== state.rat) swapForm();
    P.bodies[P.form].eyeView(false);
    P.bodies[P.form].group.visible = true;
    P.jumpQueue = P.speed = P.vy = P.call = 0;
    P.pounce = P.loadJump = P.stanceHeight = P.tread = null;
    P.vel.set(0, 0, 0);
  }
  function remember() {
    const [x, z] = pointAlong(r.u);
    P.pos.set(x, 0.031 + r.y, z);
    story.burrow = {
      door: door.id,
      u: +r.u.toFixed(4),
      rat: P.form === 'rat',
      high: !!r.on || r.y > 0.069,
      left: r.dir < 0,
    };
  }
  function inside(snap = false) {
    switchTo('inside');
    P.group.visible = scout.group.visible = false;
    P.group.scale.setScalar(1);
    remember();
    r.transition = snap ? 0 : 1;
    age = snap ? 0.78 : 0;
    r.front = snap ? null : -0.058;
    room.tick(r, 0, camera.aspect, 0, true);
  }
  function restore(raw) {
    const state = inWall(raw);
    if (!state) return;
    load(state);
    inside(true);
  }
  function enter(q) {
    if (stage || !P.onGround || P.busy || dialog.open || wallAt(P.pos) !== q) return;
    const state = { door: q.id, u: q.u, high: false, left: q.id === holes.length - 1, rat: P.form === 'rat' };
    from.copy(camera, false);
    load(state);
    switchTo('enter');
    here.copy(P.pos);
    there.copy(place(q, 0.082));
    scout.group.visible = true;
    scout.group.scale.setScalar(0.001);
    scout.group.position.copy(here);
    scout.group.rotation.y = atan2(there.x - here.x, there.z - here.z);
    sfx.poof(P.form);
    poof(here.x, here.y + FORMS[P.form].h * 0.53, here.z, P.form === 'cat' ? 0.74 : 0.41);
    story.burrow = state;
    save();
  }
  function entry(dt) {
    delay = max(0, delay - dt);
    if (stage || delay || P.swimming || !P.onGround || P.kick > 0 || cam.device || P.loadJump) return;
    const q = wallAt(P.pos);
    if (!q) return;
    return { label: 'Slip inside as a mouse', wall: true, use: () => enter(q) };
  }
  function exit(q) {
    if (stage !== 'inside' || r.ride) return;
    door = q;
    switchTo('leaving');
    input.clear();
    r.speed = r.v = r.queue = 0;
    r.start = r.u;
  }
  function outside() {
    const q = door;
    switchTo('emerge');
    here.copy(place(q, 0.073));
    there.copy(place(q, 0.736));
    scout.group.rotation.y = face(q);
    scout.group.visible = true;
    scout.group.scale.setScalar(1);
    P.pos.copy(there);
    P.group.position.copy(there);
    P.group.rotation.set(0, (P.yaw = face(q)), 0);
    P.group.visible = true;
    P.group.scale.setScalar(0.001);
    P.onGround = true;
    P.bearing = P.bend = P.coyote = P.jumpQueue = P.crouch = P.idleFor = 0;
    P.incline = null;
    cam.yaw = wrap(P.yaw + 1.124);
    cam.pitch = clamp(cam.pitch, 0.098, 0.41);
    updateCamera(P, FORMS[P.form], 0, true);
    from.copy(camera, false);
    story.burrow = null;
    // The exit animation floats just above the floor at the skirting.
    (story.book ?? story).landing = [there.x, 0, there.z, +(P.form === 'rat'), wrap(P.yaw), cam.yaw, cam.pitch];
    save();
  }
  function finish() {
    clear();
    delay = 0.74;
    setEyeView(P, FORMS[P.form], fp);
    updateCamera(P, FORMS[P.form], 0, true);
  }
  function runOutside(dt) {
    const entering = stage === 'enter',
      q = door;
    const t = age;
    const walk = smoothstep(t, entering ? 0.202 : 0, entering ? 0.953 : 0.641);
    const wide = entering ? 1 - smoothstep(t, 0.034, 0.232) : smoothstep(t, 0.612, 0.843);
    const small = entering ? smoothstep(t, 0.133, 0.311) : 1 - smoothstep(t, 0.55, 0.714);
    P.group.scale.setScalar(max(0.001, wide));
    scout.group.scale.setScalar(max(0.001, small));
    scout.group.position.lerpVectors(here, there, walk);
    scout.scurry(dt, 2.97 * here.distanceTo(there) * Math.sqrt(walk * (1 - walk)), 0, 0);
    if (!entering && t >= 0.54 && t - dt < 0.54) {
      poof(there.x, there.y + 0.116, there.z, P.form === 'cat' ? 0.705 : 0.472);
      sfx.poof('rat');
    }
    updateParts(dt);
    // Leave the player's normal lens alone, including its first person FOV.
    const focus = place(q, 0.119);
    focus.y += 0.055;
    const end = place(q, 0.643);
    end.y += 0.163;
    const k = entering ? smoothstep(t, 0.104, 1.018) : 1 - smoothstep(t, 0.014, 0.912);
    camera.position.lerpVectors(from.position, end, k);
    camera.quaternion
      .copy(from.quaternion)
      .slerp(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(end, focus, camera.up)), k);
    camera.updateMatrixWorld();
    if (entering && t > 1.027) inside();
    else if (!entering && t > 0.923) finish();
  }
  function key(code) {
    if (stage !== 'inside') return;
    if (code === 'Space') {
      if (r.ride) getOff(r, true);
      else r.queue = 0.152;
    }
    if (code === 'KeyV') r.close = !r.close;
    if (code === 'KeyF' && r.t >= (r.bark || 0)) {
      sfx.squeak();
      r.bark = r.t + 0.84;
    }
    if (code === 'KeyE' || code === 'KeyT') {
      const a = passageAction(r, tools);
      if (code === 'KeyT' && (!a || !holes.some((q) => abs(r.u - q.u) < 0.241 && r.y < 0.072))) return;
      a?.use();
    }
  }
  function sound(type, q, v) {
    if (type === 'jump') sfx.jump();
    else if (q?.kind === 'key') {
      if (r.t - (q.hit ?? -10) > 0.158) {
        playIvory(q.i % 4, q.pitch);
        q.hit = r.t;
      }
    } else if (v > 0.49) clack(min(0.34, v * 0.112), q?.kind === 'weight' ? 'bump' : 'woodHit');
  }
  function tick(dt, axes, phase) {
    age += dt;
    if (stage === 'enter' || stage === 'emerge') runOutside(dt);
    else if (stage === 'inside') {
      const k = smoothstep(age, 0, 0.418);
      r.transition = 1 - k;
      if (k < 1) r.front = -0.058 + 0.18 * k;
      else if (!r.ride) r.front = null;
      const riding = r.ride;
      moveLine(r, room.plan, dt, tools);
      if (!riding) {
        const control = !dialog.open && age > 0.149;
        const x = control ? clamp(axes.x, -1, 1) : 0;
        const up = control && axes.z < -0.64 && abs(x) < 0.212;
        const horizontal = up ? r.dir : x;
        runWall(
          r,
          room.plan,
          dt,
          horizontal * (axes.run ? 1.342 : axes.creep ? 0.31 : 0.728),
          control && axes.z > 0.62 && abs(x) < 0.714,
          sound,
        );
        if (!dialog.open && r.ground && abs(r.speed) > 0.138 && r.t > r.nextStep) {
          mousePaws();
          r.nextStep = r.t + 0.111 / max(0.6, abs(r.speed));
          r.nextCall = r.t + 11;
        } else if (!dialog.open && r.t > r.nextCall) {
          sfx.idle('rat');
          r.nextCall = r.t + 14 + Math.random() * 12;
        }
      }
      remember();
      action = !dialog.open && age > 0.393 ? passageAction(r, tools) : null;
      keys.hidden = age > 7 || age < 0.56 || r.ride || dialog.open;
      prompt(action?.label);
    } else if (stage === 'leaving') {
      const p = smoothstep(age, 0, 0.314);
      r.u = r.start + (door.u - r.start) * p;
      r.front = 0.131 - 0.195 * p;
      r.transition = p;
      if (age >= 0.315) outside();
    }
    if (stage === 'inside' || stage === 'leaving') {
      room.tick(r, dt, camera.aspect, 1 - smoothstep(abs(phase - 3), 0.3, 1.23));
      return room;
    }
  }
  return {
    entry,
    key,
    clear,
    restore,
    tick,
    get on() {
      return !!stage;
    },
    get action() {
      return action;
    },
    get state() {
      return r;
    },
    get mode() {
      return stage;
    },
  };
}

// The activities are staged in the campus scene. Each uses local metres
// around a fixed camera so the player can judge distances without orbiting.
import { THREE as T, scene, rayColliders, canvasTex, flat, box, cyl, mat, model } from '../engine.js';
import { at, mesh, cushion, rod, turned } from '../details.js';
import { makeCritter } from '../critter.js';

export { T, flat, box, cyl, mat, model, mesh, cushion, rod, at, turned };
export const { sin, cos, PI, abs, min, max, hypot } = Math;
export const { clamp, lerp, smoothstep, damp } = T.MathUtils;
export const tau = PI * 2;
export const $ = (id) => document.getElementById(id);
let shadowMap;
export function shadow(parent, w, d) {
  shadowMap ??= canvasTex(64, 64, (g) => {
    const a = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    a.addColorStop(0, '#1e1109cd');
    a.addColorStop(1, '#190b0300');
    g.fillStyle = a;
    g.fillRect(0, 0, 64, 64);
  });
  const s = new T.Mesh(
    new T.PlaneGeometry(w, d).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      map: shadowMap,
    }),
  );
  parent.add(s);
  return s;
}
export function actor(parent, form = 'cat') {
  const a = makeCritter(form),
    cat = form === 'cat';
  const shade = shadow(parent, cat ? 0.39 : 0.17, cat ? 0.81 : 0.38);
  parent.add(a.group);
  return {
    ...a,
    set(x, y, z, yaw, dt, speed = 0, vertical = 0, floor = y, look = 0, rest = false, gesture = null) {
      a.group.position.set(x, y, z);
      a.group.rotation.y = yaw;
      a.update(dt, speed, 0, y - floor > 0.021, vertical, look, rest, 0, gesture);
      shade.position.set(x, floor + 0.005, z);
      shade.rotation.y = yaw;
      shade.material.opacity = 0.71 * Math.exp(-Math.max(0, y - floor) * 2.9);
    },
  };
}
export function stage(origin, eye, target, fit, fov = 46) {
  const [x, y, z, yaw = 0] = origin;
  const group = at(x, y, z, yaw, scene);
  const focus = new T.Vector3(x, y, z);
  const camera = new T.PerspectiveCamera(fov, 1, 0.015, 170);
  group.updateMatrixWorld();
  const home = new T.Vector3(...eye),
    aim = new T.Vector3(...target);
  const goal = new T.Vector3();
  function frame() {
    camera.aspect = innerWidth / innerHeight;
    const factor = Math.max(1, fit / camera.aspect);
    camera.fov = min(127, (360 / PI) * Math.atan(Math.tan((fov * PI) / 360) * factor));
    goal.copy(aim).applyMatrix4(group.matrixWorld);
    camera.position.copy(home).applyMatrix4(group.matrixWorld);
    camera.lookAt(goal);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
  }
  return { group, camera, focus, frame, eye: home, aim };
}
// Short camera moves stay in the same physical room. A cut is much
// easier on the eyes than whipping around or moving through a wall.
const from = new T.PerspectiveCamera();
const delta = new T.Vector3();
const noMotion = matchMedia('(prefers-reduced-motion: reduce)');
let progress = 1,
  duration = 0.3;
export function cutFrom(source) {
  from.copy(source, false);
  progress = noMotion.matches ? 1 : 0;
}
export function cutNow() {
  progress = 1;
}
export const inCameraMove = () => progress < 1;
export function easeView(target, dt) {
  if (progress === 1) return;
  if (!progress) {
    const start = from.position;
    delta.subVectors(target.position, start);
    const d = delta.length(),
      angle = from.quaternion.angleTo(target.quaternion);
    delta.normalize();
    if (
      angle > 1.32 ||
      d > 5.6 ||
      rayColliders(start.x, start.y, start.z, delta.x, delta.y, delta.z, d) < d - 0.03
    ) {
      progress = 1;
      return;
    }
    duration = 0.25 + angle * 0.12 + min(d, 2.7) * 0.033;
  }
  progress = min(1, progress + dt / duration);
  const remaining = 1 - smoothstep(progress, 0, 1);
  target.position.lerp(from.position, remaining);
  target.quaternion.slerp(from.quaternion, remaining);
  target.fov = lerp(target.fov, from.fov, remaining);
  target.updateMatrixWorld();
  target.updateProjectionMatrix();
}
export const codes = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
export const badges = ['D', 'F', 'J', 'K'];
export const laneIndex = (code) => {
  const i = codes.indexOf(code);
  if (i >= 0) return i;
  if (/^Digit[1-4]$/.test(code)) return +code.slice(-1) - 1;
  return ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'].indexOf(code);
};
export const paints = ['#68decf', '#ffb453', '#f38593', '#a0bcff'];

export const horizontal = (api) => Number(api.down('KeyD', 'ArrowRight')) - Number(api.down('KeyA', 'ArrowLeft'));
export const vertical = (api) => Number(api.down('KeyS', 'ArrowDown')) - Number(api.down('KeyW', 'ArrowUp'));
export const jumping = (code) => ['Space', 'KeyW', 'ArrowUp'].includes(code);
export const runnerPad = [
  ['KeyA', '◀'],
  ['KeyD', '▶'],
  ['Space', 'Jump'],
];
export const random = (low, high) => low + Math.random() * (high - low);
export const choice = (a) => a[Math.floor(Math.random() * a.length)];
export function randomOrder(values) {
  const a = values.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor((i + 1) * Math.random());
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function sphere(g, r, m, x = 0, y = 0, z = 0, sides = 16) {
  return mesh(g, new T.SphereGeometry(r, sides, Math.max(6, (sides * 0.63) | 0)), m, x, y, z);
}
export function loop(g, r, t, m, x = 0, y = 0, z = 0) {
  const band = mesh(g, new T.TorusGeometry(r, t, 6, 24), m, x, y, z);
  band.rotation.x = PI / 2;
  return band;
}
// Brief flecks of paper or dust that always fall under gravity.
export function scatter(parent, colors, n = 14) {
  const mats = colors.map((c) => flat(c, { side: T.DoubleSide, emissive: c, emissiveIntensity: 0.3 }));
  const papers = Array.from({ length: n }, (_, i) => {
    const m = box(parent, 0.028, 0.007, 0.049, mats[i % mats.length], 0, 0, 0);
    m.visible = false;
    return m;
  });
  return {
    burst(x, y, z, s = 1) {
      for (const p of papers) {
        p.visible = true;
        p.position.set(x, y, z);
        p.scale.setScalar(s);
        p.userData.velocity = new T.Vector3(random(-1, 1), random(0.17, 1.85), random(-0.44, 0.44)).multiplyScalar(
          s,
        );
      }
    },
    tick(dt) {
      for (const p of papers) {
        if (!p.visible) continue;
        p.userData.velocity.y -= 6 * dt;
        p.position.addScaledVector(p.userData.velocity, dt);
        p.rotation.x += 7 * dt;
        p.rotation.z += 11 * dt;
        if (p.position.y < 0.012) p.visible = false;
      }
    },
  };
}
// A shallow phone display should still fit the entire horizontal playfield.
export function screenX(a, x, y = 0, z = 0) {
  const p = new T.Vector3(0, y, z).applyMatrix4(a.group.matrixWorld).project(a.camera);
  const world = new T.Vector3((2 * x) / innerWidth - 1, p.y, p.z).unproject(a.camera);
  return a.group.worldToLocal(world).x;
}

// Pick only the object row itself. A stray touch near a pause button or
// the edge of the display mustn't count as a wrong bell or a wrong cup.
export function rowTap(a, event, n, spacing, y) {
  const project = (x) => new T.Vector3(x, y, 0).applyMatrix4(a.group.matrixWorld).project(a.camera);
  const p = project(0);
  const width = Math.abs(project(spacing).x - p.x) * innerWidth * 0.5;
  if (!width || Math.abs(event.clientY - (1 - p.y) * innerHeight * 0.5) > max(36, width * 0.72)) return -1;
  const i = Math.round((event.clientX - (1 + p.x) * innerWidth * 0.5) / width + (n - 1) * 0.5);
  return i >= 0 && i < n ? i : -1;
}

// The first tap after a drag or chord can lose its compatibility click.
// Treat a release on the same button as the tap, cancelling any later click.
export function touchButton(button, signal) {
  button.addEventListener(
    'touchend',
    (e) => {
      if (!e.cancelable) return;
      e.preventDefault();
      const p = Array.from(e.changedTouches).find((t) => button.contains(t.target));
      if (p && button.contains(document.elementFromPoint(p.clientX, p.clientY))) button.click();
    },
    { passive: false, signal },
  );
}

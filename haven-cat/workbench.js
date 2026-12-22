// Front-on inspection of a solid object in the room. Clicks and a stick
// address the same physical locations, even after the window is resized.
import { THREE as T, camera } from './engine.js';
import { cam } from './camera.js';
import { clack } from './sound.js';
const rows = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
};
const $ = (id) => document.getElementById(id);
const set = (id, value) => {
  if ($(id).textContent !== value) $(id).textContent = value;
};
export function mount(r, job) {
  cam.device?.clear();
  r.ctx.clear();
  const row = $('bench'),
    lens = new T.PerspectiveCamera(),
    ray = new T.Raycaster();
  let delay = 0,
    repeat = 0,
    left = false;
  function focus() {
    const f = job.frame(camera.aspect);
    f.detail = true;
    return f;
  }
  function pick(e) {
    const bounds = e.currentTarget.getBoundingClientRect();
    const f = focus();
    lens.aspect = bounds.width / bounds.height;
    lens.fov = f.fov;
    lens.position.copy(f.eye);
    lens.lookAt(f.focus);
    lens.updateMatrixWorld();
    lens.updateProjectionMatrix();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - bounds.left)) / bounds.width - 1,
        y: 1 - (2 * (e.clientY - bounds.top)) / bounds.height,
      },
      lens,
    );
    return job.pick(ray.ray);
  }
  function write() {
    const [label, response, verb] = job.caption();
    set('benchLabel', label ?? '');
    set('benchReply', response ?? '');
    set('benchVerb', verb);
    if (job.moveLabel) set('benchMove', job.moveLabel);
  }
  function choose(next, sound = true) {
    if (next == null || next < 0 || job.current === next || job.locked) return;
    job.current = next;
    if (sound) clack(0.247);
    job.draw();
    write();
  }
  function step(x, z) {
    choose(job.shift(x, z));
  }
  function confirm() {
    if ((job.locked && !job.interruptible) || left) return;
    job.use(device);
    if (!left) write();
  }
  const device = {
    get job() {
      return job;
    },
    get frame() {
      return left ? null : focus();
    },
    drag(dx, dy) {
      job.drag?.(dx, dy);
    },
    dragPixels: job.dragBy ? (dx, dy) => job.dragBy(dx, dy) : undefined,
    key(code) {
      if (['Escape', 'KeyF', 'KeyV', 'KeyM', 'KeyB', 'KeyN', 'KeyP'].includes(code)) {
        device.clear();
        return ['Escape', 'KeyF', 'KeyV'].includes(code);
      }
      if (rows[code]) {
        if (!job.locked) step(...rows[code]);
        repeat = 0.31;
      } else if (code === 'KeyE' || code === 'Space' || code === 'Enter') confirm();
      else job.key?.(code);
      return true;
    },
    contact(e) {
      if (delay > 0.24 && !job.locked) job.contact?.(pick(e), choose);
    },
    tap(e) {
      if (delay < 0.24 || job.locked) return;
      const destination = pick(e);
      if (destination == null || destination < 0) return;
      if (job.tap) job.tap(destination, choose, confirm);
      else {
        choose(destination, false);
        confirm();
      }
    },
    hover(e) {
      if (delay > 0.24 && !job.skipHover) choose(pick(e), false);
    },
    move({ x, z }, dt) {
      if (!dt || left) return;
      delay += dt;
      repeat -= dt;
      if (Math.max(Math.abs(x), Math.abs(z)) < 0.39) repeat = 0;
      else if (repeat <= 0 && !job.locked) {
        if (Math.abs(x) >= Math.abs(z)) step(Math.sign(x), 0);
        else step(0, Math.sign(z));
        repeat = 0.209;
      }
      job.update?.(dt, device);
      if (!left) write();
    },
    clear() {
      if (left) return;
      left = true;
      if (cam.device === device) cam.device = null;
      job.stop();
      row.hidden = true;
      document.body.classList.remove('workbench');
      r.ctx.clear();
    },
  };
  cam.device = device;
  document.body.classList.add('workbench');
  row.hidden = false;
  set('benchMove', job.moveLabel || '↑ ↓ ← → Choose');
  job.draw();
  write();
  return device;
}
export function gridShift(i, x, z, w, h) {
  return ((Math.floor(i / w) + z + h) % h) * w + (((i % w) + x + w) % w);
}
export function shot(x, y, z, distance, width, height, aspect = camera.aspect) {
  // Reserve space below the object for the two lines of hand controls.
  const safe = Math.min(0.254, Math.max(0.131, (innerHeight < 481 ? 63 : 97) / innerHeight));
  const half = Math.max((width * 0.54) / aspect, (height * 0.541) / (1 - safe));
  const focus = new T.Vector3(x, y - (safe - 0.046) * half, z);
  return {
    eye: new T.Vector3(x + distance, focus.y, z),
    focus,
    fov: (360 / Math.PI) * Math.atan(half / distance),
    detail: true,
  };
}

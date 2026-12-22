// One input path for keyboard, pointer, touchscreen, and standard gamepads.
import { THREE as T, canvas, camera, audio, rayColliders } from './engine.js';
import { orbit, centreView } from './camera.js';
const { clamp } = T.MathUtils;
const ray = new T.Raycaster(),
  ndc = new T.Vector2();
const $ = (id) => document.getElementById(id);

export function controls(P, cam, action, free, go) {
  const keys = Object.create(null),
    stick = { x: 0, z: 0 },
    touches = new Map();
  let buttons = [],
    lastTap = null,
    dragged = false,
    touchId = null,
    padsEnabled = true;
  const locked = () => document.pointerLockElement === canvas;
  const isSelf = (e) => {
    if (!P.hit) return false;
    if (P.fp || locked() || !P.bodies[P.form].group.visible) return true;
    const b = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(ndc, camera);
    if (ray.intersectObject(P.hit, false).length) return true;
    // Tail and ears can extend well outside the torso during an idle turn.
    const mesh = P.bodies[P.form].mesh;
    mesh.computeBoundingSphere();
    return ray.intersectObject(mesh, false).length > 0;
  };
  function look(dx, dy) {
    if (cam.device) return cam.device.drag(dx, dy);
    orbit(dx * (P.fp ? 0.81 : 1), dy * (P.fp ? 0.83 : 1), P.fp);
  }
  // Optional uninterrupted mouse look. Keep the drag controls available
  // in embeds that disallow pointer lock, and on touchscreens.
  async function toggleLook() {
    if (locked()) document.exitPointerLock();
    else if (free() && canvas.requestPointerLock) {
      try {
        await canvas.requestPointerLock();
        if (locked() && !free()) document.exitPointerLock();
      } catch {}
    }
  }
  document.addEventListener('pointerlockchange', () => {
    if (locked() && !free()) document.exitPointerLock();
  });
  document.addEventListener('mousemove', (e) => {
    if (locked() && free()) look(e.movementX * 0.0037, e.movementY * 0.003);
  });
  const clear = () => {
    if (locked()) document.exitPointerLock();
    for (const key in keys) keys[key] = false;
    stick.x = stick.z = 0;
    if ($('thumb')) $('thumb').style.transform = '';
    touches.clear();
    touchId = null;
    lastTap = null;
    canvas.classList.remove('drag');
    P.jumpQueue = 0;
  };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || document.body.classList.contains('at-title'))
      return;
    if (e.target.matches?.('input:not([type=range]),textarea,[contenteditable]')) return;
    if ($('journal').open && !['Escape', 'KeyP', 'KeyM', 'KeyB', 'KeyN', 'KeyE'].includes(e.code)) return;
    if (
      e.target.matches?.('input[type=range]') &&
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.code)
    )
      return;
    if ((e.code === 'Space' || e.code === 'Enter') && document.activeElement?.matches('button,a,summary')) return;
    if (['Escape', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
      e.preventDefault();
    if (!e.repeat) {
      audio();
      if (e.code === 'KeyL' && !P.mouse && !cam.device?.pencil) toggleLook();
      else if (e.code === 'KeyR' && free()) centreView();
      else if (e.code === 'KeyV' && free()) {
        action(e.code);
        if (!cam.device && P.fp && e.isTrusted && !locked() && matchMedia('(pointer:fine)').matches) toggleLook();
      } else action(e.code);
    }
    keys[e.code] = true;
  });
  addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });
  addEventListener('blur', clear);
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch') document.body.classList.add('touch');
      if (e.pointerType === 'mouse') document.body.classList.remove('touch');
      audio();
    },
    true,
  );
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    if (!free()) return;
    document.activeElement?.blur?.();
    if (locked()) {
      dragged = false;
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    if (cam.device?.contact) cam.device.contact(e);
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY, moved: 0, stamp: performance.now() });
    if (touches.size === 1) {
      dragged = false;
    } else {
      dragged = true;
      lastTap = null;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && free() && !locked()) cam.device?.hover?.(e);
    const a = touches.get(e.pointerId);
    if (!a || !free() || locked()) return;
    const x = e.clientX,
      y = e.clientY,
      dx = x - a.x,
      dy = y - a.y;
    a.moved += Math.hypot(dx, dy);
    if (touches.size === 2) {
      const [, other] = [...touches].find(([id]) => id !== e.pointerId);
      const change = Math.hypot(other.x - x, other.y - y) - Math.hypot(other.x - a.x, other.y - a.y);
      cam.dist = clamp(cam.dist - change * 0.0064, 0.794, 4.85);
    } else if (a.moved > 3) {
      dragged = true;
      canvas.classList.add('drag');
      const k = e.pointerType === 'touch' ? 2.52 / Math.min(innerWidth, innerHeight) : 0.0039;
      if (cam.device?.dragPixels) cam.device.dragPixels(dx, dy, e);
      else look(dx * k, dy * k * 0.69);
    }
    a.x = x;
    a.y = y;
  });
  canvas.addEventListener('pointerup', (e) => {
    const a = touches.get(e.pointerId);
    touches.delete(e.pointerId);
    if (!touches.size) canvas.classList.remove('drag');
    if (!a || dragged || !free() || e.button !== 0 || locked()) return;
    if (cam.device?.tap) {
      cam.device.tap(e);
      return;
    }
    const t = performance.now();
    const self = isSelf(e);
    if (!self && t - a.stamp < 420 && a.moved <= 3) {
      // isSelf has already set the ray through this point on the canvas.
      const { origin: o, direction: d } = ray.ray;
      if (d.y < -0.012) {
        const r = rayColliders(o.x, o.y, o.z, d.x, d.y, d.z, 46);
        if (r < 46) go(o.x + d.x * r, o.z + d.z * r);
      }
    }
    if (e.pointerType === 'mouse') return;
    if (t - a.stamp < 330 && self) {
      if (lastTap && t - lastTap.stamp < 386 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 48) {
        action('KeyT');
        lastTap = null;
      } else lastTap = { stamp: t, x: e.clientX, y: e.clientY };
    } else lastTap = null;
  });
  canvas.addEventListener('lostpointercapture', (e) => {
    touches.delete(e.pointerId);
    if (!touches.size) canvas.classList.remove('drag');
  });
  canvas.addEventListener('dblclick', (e) => {
    if (e.sourceCapabilities?.firesTouchEvents || dragged || !free()) return;
    if (e.button === 0 && isSelf(e)) action('KeyT');
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!free()) return;
      if (cam.device) {
        e.preventDefault();
        return;
      }
      cam.dist = clamp(cam.dist + clamp(e.deltaY * 0.0028, -0.29, 0.29), 0.794, 4.85);
      e.preventDefault();
    },
    { passive: false },
  );
  const base = $('stick');
  function moveThumb(e) {
    if (e.pointerId !== touchId) return;
    const r = base.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      z = e.clientY - r.top - r.height / 2;
    const scale = r.width * 0.355,
      n = Math.max(scale, Math.hypot(x, z));
    stick.x = x / n;
    stick.z = z / n;
    $('thumb').style.transform = 'translate(' + stick.x * scale + 'px,' + stick.z * scale + 'px)';
  }
  base.addEventListener('pointerdown', (e) => {
    touchId = e.pointerId;
    base.setPointerCapture(touchId);
    moveThumb(e);
  });
  base.addEventListener('pointermove', moveThumb);
  base.addEventListener('lostpointercapture', (e) => {
    if (touchId !== e.pointerId) return;
    touchId = null;
    stick.x = stick.z = 0;
    $('thumb').style.transform = '';
  });
  document.querySelectorAll('[data-key]').forEach((el) => {
    const activate = () => {
      el.blur();
      action(el.dataset.key);
    };
    // WebKit and Chromium may defer the first synthetic click after a
    // drag. A touch released over its own control is already a full tap.
    el.addEventListener(
      'touchend',
      (e) => {
        if (!e.cancelable) return;
        e.preventDefault();
        const p = e.changedTouches[0];
        if (p && el.contains(document.elementFromPoint(p.clientX, p.clientY))) activate();
      },
      { passive: false },
    );
    el.addEventListener('click', (e) => {
      e.preventDefault();
      activate();
    });
  });
  function read(dt) {
    let pad;
    // Browsers can restrict gamepad access when a page is embedded.
    if (padsEnabled)
      try {
        pad = navigator.getGamepads?.()?.find((p) => p?.connected);
      } catch {
        padsEnabled = false;
      }
    const axis = (i) => {
      const v = pad?.axes[i] || 0;
      return Math.sign(v) * Math.max(0, (Math.abs(v) - 0.158) / 0.842);
    };
    const b = pad ? pad.buttons.map((v) => v.pressed) : [];
    const map = {
      0: 'Space',
      1: 'KeyE',
      2: 'KeyF',
      3: 'KeyT',
      4: 'KeyG',
      8: 'KeyM',
      9: 'Escape',
      11: 'KeyV',
      12: 'ArrowUp',
      13: 'ArrowDown',
    };
    for (const i in map) if (b[i] && !buttons[i]) action(map[i]);
    buttons = b;
    if (free()) look(axis(2) * dt * 2.27, axis(3) * dt * 1.42);
    if (cam.device?.pencil) {
      // Two independent hands on the photograph. Both sticks remain usable.
      return {
        x: !!keys.ArrowRight - !!keys.ArrowLeft + axis(0),
        z: !!keys.ArrowDown - !!keys.ArrowUp + axis(1),
        glassX: !!keys.KeyD - !!keys.KeyA,
        glassZ: !!keys.KeyS - !!keys.KeyW,
        pad: !!(axis(0) || axis(1) || axis(2) || axis(3) || b.some(Boolean)),
      };
    }
    const held = (letter, arrow) => !!(keys['Key' + letter] || keys['Arrow' + arrow]);
    return {
      x: held('D', 'Right') - held('A', 'Left') + stick.x + axis(0),
      z: held('S', 'Down') - held('W', 'Up') + stick.z + axis(1),
      run: keys.ShiftLeft || keys.ShiftRight || b[7] || b[5] || Math.hypot(stick.x, stick.z) > 0.995,
      creep: keys.KeyC || b[6],
    };
  }
  return {
    clear,
    read,
    // The A / Start press that leaves the title menu is already consumed.
    acceptPad(held) {
      buttons = held;
    },
    releaseLook() {
      if (locked()) document.exitPointerLock();
    },
  };
}

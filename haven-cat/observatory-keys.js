import { cam } from './player.js';
const value = (v) => (typeof v === 'function' ? v() : v);
const set = (el, text) => {
  if (el.textContent !== text) el.textContent = text;
};
let hud;
function legend() {
  if (hud) return hud;
  const add = (tag, parent, style) => {
    const n = document.createElement(tag);
    if (style) n.className = style;
    parent.append(n);
    return n;
  };
  const root = add('section', document.getElementById('hud'));
  root.id = 'seagate';
  root.setAttribute('aria-label', 'At Sea Gate');
  const caption = add('div', root, 'caption');
  const main = add('strong', caption);
  main.setAttribute('aria-live', 'polite');
  const sub = add('span', caption);
  const actions = add('footer', root);
  function key(code, name) {
    const button = add('button', actions);
    button.type = 'button';
    button.dataset.seagateKey = code;
    set(add('kbd', button), name);
    const span = add('span', button);
    button.addEventListener('click', () => {
      button.blur();
      if (cam.device?.onHill) cam.device.key(code);
    });
    return { button, span };
  }
  const other = key('Space', 'Space');
  set(key('KeyF', 'F').span, 'Step back');
  return (hud = { main, sub, other });
}
// Every control uses the shared physical inputs. The stock paw prompt
// remains the primary action. Closing the journal never commits a shot.
export function operate(a, controls) {
  const labels = legend();
  let dirty = false,
    closed = false;
  const device = {
    onHill: true,
    kind: controls.kind,
    dark: !!controls.dark,
    mask: !!controls.mask,
    sightline: !!controls.sightline,
    get frame() {
      return value(controls.frame);
    },
    get label() {
      return value(controls.label) || 'Get up';
    },
    get elapsed() {
      return time;
    },
    key(code) {
      if (closed) return false;
      if (['Escape', 'KeyF', 'KeyM', 'KeyB', 'KeyN', 'KeyP'].includes(code)) {
        device.clear();
        if (dirty) a.ctx.save();
        return code === 'Escape' || code === 'KeyF';
      }
      if (code === 'Space' && controls.alt) {
        controls.change?.(device);
        dirty = true;
      } else if (code === 'KeyE' || code === 'Enter') controls.confirm(device);
      if (!closed) display();
      return true;
    },
    drag(x, y) {
      if (!closed && controls.drag && (x || y)) {
        dirty = true;
        controls.drag(x, y, device);
      }
    },
    move(input, dt) {
      if (!closed && controls.move && (input.x || input.z)) {
        dirty = true;
        controls.move(input, dt, device);
      }
    },
    tick(dt) {
      time += dt;
      controls.tick?.(dt, time, device);
      if (!closed) display();
    },
    finish(next) {
      if (closed) return;
      device.clear();
      next?.();
    },
    clear() {
      if (closed) return;
      closed = true;
      if (a.device === device) {
        document.body.classList.remove('inSeat');
        a.stop(device);
      }
      controls.close?.();
    },
  };
  function display() {
    set(labels.main, value(controls.title) || '');
    const touch = document.body.classList.contains('touch');
    const directions = touch && controls.touch ? value(controls.touch) : value(controls.help);
    set(labels.sub, directions || '');
    const alt = value(controls.alt);
    labels.other.button.hidden = !alt;
    if (alt) set(labels.other.span, alt);
  }
  let time = 0;
  a.play(device);
  document.body.classList.add('inSeat');
  controls.begin?.(device);
  display();
  return device;
}

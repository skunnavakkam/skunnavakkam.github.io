import { THREE as T } from './engine.js';
import { either, field, site } from './chapters.js';
import { cam } from './camera.js';
import { clack, sfx } from './sound.js';
import { unit } from './cantor-paper.js';
import { lenses } from './cantor-lenses.js';
import { negative, inspect, readGlass, storeGlass, limit, half, end, reach } from './cantor-print.js';

const $ = (id) => document.getElementById(id);
const put = (id, s) => {
  if ($(id).textContent !== s) $(id).textContent = s;
};
const caption = 'Align the glass. Circle three retouches.';
const wrong = {
  short: 'I still have room for another circle.',
  tilted: 'The two halves don’t line up yet.',
  uncertain: 'Those circles don’t account for all the paint.',
};
const controls = {
  mouse: 'Drag the grips  ·  Click to mark or erase  ·  WASD & arrows',
  touch: 'Drag the grips  ·  Tap to mark or erase',
  keyboard: 'WASD  Glass    ·    Arrows  Pencil',
  pad: 'Left stick  Pencil    ·    Right stick  Glass',
};

function open(r, s) {
  cam.device?.clear();
  r.ctx.clear();
  const root = $('cantorControls');
  const plate = s.obj.g.userData.plate;
  const seed = r.data.seed;
  const frame = negative(seed);
  const work = r.w,
    glass = readGlass(work);
  const lens = lenses(plate.source, glass);
  let x = 335,
    y = 12,
    drag = null,
    delay = 0,
    closed = false,
    dirty = false,
    idle = 0;
  let answer = '',
    cursor = false,
    layout;
  let holding = false,
    review = null;
  const eye = new T.Vector3(),
    focus = new T.Vector3();
  const shot = { eye, focus, detail: true };
  function align() {
    const footer = root.querySelector('.printFooter').getBoundingClientRect();
    const available = Math.max(110, footer.top - 16);
    const scale = Math.max(0.01, Math.min((innerWidth * 0.96) / 1620, available / 977));
    const middle = 8 + available * 0.5 - 24 * scale + lens.layout(available - scale * 977, x, y);
    layout = { scale, middle, w: innerWidth, h: innerHeight };
    aim(scale, middle);
  }
  function aim(scale, middle) {
    const centre = s.point.z + ((innerHeight / 2 - middle) * unit) / scale;
    const level = s.point.y + 0.007;
    eye.set(s.point.x, level + 0.67, centre + 0.00001);
    focus.set(s.point.x, level, centre);
    shot.fov = (Math.atan((innerHeight * 0.5 * unit) / (scale * 0.67)) * 360) / Math.PI;
  }
  function reviewPrint() {
    // Leave room for the dialogue, including wrapped lines after rotation.
    const space = Math.max(86, $('who').getBoundingClientRect().top - 34);
    const scale = Math.min((innerWidth * 0.92) / 1620, space / 1000);
    const middle = 12 + space * 0.5 - 24 * scale;
    const t = T.MathUtils.smoothstep(performance.now() - review.start, 0, 230);
    aim(T.MathUtils.lerp(review.scale, scale, t), T.MathUtils.lerp(review.middle, middle, t));
    return shot;
  }
  function mode(next) {
    if (root.dataset.input === next) return;
    root.dataset.input = next;
    put('printInput', controls[next]);
    const keys = root.querySelectorAll('kbd');
    const labels = next === 'pad' ? ['A', 'B', 'X', 'Start'] : ['Space', 'E', 'F', 'Esc'];
    keys.forEach((k, i) => (k.textContent = labels[i]));
    layout = null;
  }
  const observer = new ResizeObserver(() => (layout = null));
  observer.observe(root.querySelector('.printFooter'));
  function centre() {
    if (layout?.w !== innerWidth || layout?.h !== innerHeight) align();
    return layout;
  }
  function at(e) {
    const { scale, middle } = centre();
    return [(e.clientX - innerWidth / 2) / scale, (e.clientY - middle) / scale];
  }
  function nearMark(a, b) {
    return glass.marks.findIndex(([px, py]) => Math.hypot(a - px, b - py) <= 68);
  }
  function point(a, b, visible) {
    x = limit(a, half);
    y = limit(b, end);
    cursor = visible;
    plate.cursor(x, y, visible);
    lens.show(x, y);
    put('pencilAction', nearMark(x, y) >= 0 ? 'Erase' : 'Circle');
  }
  function update() {
    plate.update(seed, glass);
    plate.cursor(x, y, cursor);
    lens.show(x, y);
    put('pencilAction', nearMark(x, y) >= 0 ? 'Erase' : 'Circle');
    put('glassAction', glass.lifted ? 'Lower glass' : 'Lift glass');
    put('printMessage', answer || caption);
    put('markCount', glass.marks.length + '/3');
    $('checkPrint').disabled = glass.marks.length !== 3;
  }
  function flush() {
    if (dirty && r.ctx.active && r.w === work) r.ctx.save();
    dirty = false;
  }
  function changed(saveNow = false) {
    answer = '';
    storeGlass(work, glass);
    dirty = true;
    idle = 0.28;
    update();
    if (saveNow) flush();
  }
  function mark() {
    const i = nearMark(x, y);
    if (i >= 0) glass.marks.splice(i, 1);
    else if (glass.marks.length < 3) glass.marks.push([Math.round(x), Math.round(y)]);
    else {
      answer = 'Rub out a circle to move it.';
      update();
      return;
    }
    sfx.page();
    changed(true);
  }
  function slide(dx, tilt) {
    if (!dx && !tilt) return;
    if (glass.lifted) glass.lifted = false;
    glass.top = limit(glass.top + dx + tilt, reach);
    glass.bottom = limit(glass.bottom + dx - tilt, reach);
    holding = true;
    changed();
  }
  function check() {
    const result = inspect(frame, glass);
    if (result !== 'matched') {
      answer = wrong[result];
      update();
      clack(0.23);
      flush();
      return;
    }
    // Keep the actual print in view while Kite reacts. The camera returns
    // to the room only after the conversation ends.
    glass.lifted = true;
    plate.update(seed, glass);
    const start = matchMedia('(prefers-reduced-motion: reduce)').matches ? -230 : performance.now();
    review = { ...centre(), start };
    device.clear();
    sfx.page();
    r.say(
      [
        ['You', 'There’s only one cat, Kite. The extra white ear is paint.'],
        ['Kite', 'I spent a whole winter looking for him.'],
        ['The print', 'A white flake comes away on my claw. There’s a little pile just like it on the desk.'],
      ],
      () => r.done(s.i),
    );
  }
  function handleAt(a, b) {
    const reach = Math.max(78, 21 / centre().scale);
    if (Math.abs(b + end + 16) < reach && Math.abs(a - glass.top) < reach) return -1;
    if (Math.abs(b - end - 21) < reach && Math.abs(a - glass.bottom) < reach) return 1;
    return 0;
  }
  function onBar(a, b) {
    return (
      !glass.lifted &&
      Math.abs(b) < end &&
      Math.abs(a - glass.top - ((glass.bottom - glass.top) * (b + end)) / (2 * end)) < 34
    );
  }
  function hover(e) {
    mode(e.pointerType === 'touch' ? 'touch' : 'mouse');
    const [a, b] = at(e);
    const grip = handleAt(a, b);
    const inside = Math.abs(a) < half && Math.abs(b) < end;
    document.body.classList.toggle('adjustGlass', !!grip || onBar(a, b));
    if (!grip && inside && !e.buttons) point(a, b, e.pointerType !== 'touch');
    else if (cursor) point(x, y, false);
  }
  const device = {
    pencil: true,
    get frame() {
      if (review) return reviewPrint();
      if (closed) return null;
      centre();
      return shot;
    },
    contact(e) {
      hover(e);
      const [a, b] = at(e);
      const handle = handleAt(a, b);
      drag = { handle, gripped: !!handle || onBar(a, b), a, top: glass.top, bottom: glass.bottom };
    },
    tap(e) {
      if (delay < 0.22) return;
      const [a, b] = at(e);
      if (Math.abs(a) > half || Math.abs(b) > end || handleAt(a, b)) return;
      point(a, b, false);
      mark();
    },
    hover,
    dragPixels(dx, dy, e) {
      if (!drag || delay < 0.16) return;
      const [a, b] = at(e);
      if (!drag.gripped) return point(a, b, true);
      // Read absolute travel, including the few pixels before the drag
      // threshold. Small touchscreens need that precision at the grips.
      const top = drag.handle === 1 ? 0 : drag.top + a - drag.a - glass.top;
      const bottom = drag.handle === -1 ? 0 : drag.bottom + a - drag.a - glass.bottom;
      slide((top + bottom) / 2, (top - bottom) / 2);
    },
    drag(dx, dy) {
      if (dx || dy) {
        mode('pad');
        slide(dx * 159, dy * 130);
      }
    },
    move({ x: dx, z: dy, glassX, glassZ, pad }, dt) {
      if (closed) return;
      delay += dt;
      if (pad) mode('pad');
      if (glassX || glassZ) {
        mode('keyboard');
        slide(glassX * dt * 234, glassZ * dt * 148);
      }
      if (dx || dy) {
        mode(pad ? 'pad' : 'keyboard');
        point(x + dx * dt * 518, y + dy * dt * 518, true);
      }
      if ((dirty || holding) && (idle -= dt) <= 0) {
        if (holding) {
          holding = false;
          clack(0.116);
        }
        flush();
      }
    },
    key(code) {
      if (['KeyM', 'KeyP', 'KeyB', 'KeyN', 'Escape', 'KeyV'].includes(code)) {
        device.clear();
        return code === 'Escape' || code === 'KeyV';
      }
      if (code === 'KeyE') {
        if (!cursor) point(x, y, true);
        mark();
      } else if (code === 'Space') {
        glass.lifted = !glass.lifted;
        clack(0.244);
        changed(true);
      } else if (code === 'KeyF' || code === 'Enter') check();
      else if (/^Arrow|^Key[WASD]$/.test(code)) {
        mode('keyboard');
        if (code.startsWith('Arrow')) point(x, y, true);
      }
      return true;
    },
    clear() {
      if (closed) return;
      closed = true;
      observer.disconnect();
      if (cam.device === device) cam.device = null;
      flush();
      plate.cursor(0, 0, false);
      root.hidden = true;
      delete root.dataset.input;
      document.body.classList.remove('examining', 'adjustGlass');
      r.ctx.clear();
    },
  };
  cam.device = device;
  document.body.classList.add('examining');
  root.hidden = false;
  mode(document.body.classList.contains('touch') ? 'touch' : 'mouse');
  update();
  return device;
}

// The book can contain only evidence the player actually examined.
// Look up the site, not a stage number, so older notes still count.
function saw(r, prop) {
  return r.data.notes.some((id) => {
    const [e, s, i] = id.split('.');
    return Number(e) === r.e && r.chapter.stages[s]?.sites[i]?.prop === prop;
  });
}
export const sawFrame = (r) => saw(r, 'cantorFrame');

export function cantorMirror(original, earlier, ...afterward) {
  let device;
  const evidence = either(original, earlier);
  const revisit = [original, earlier].map((photo) => ({
    ...photo,
    title: null,
    optional: true,
    revisit: true,
    use(r, s) {
      sfx.page();
      r.say(photo.text, () => {
        if (!saw(r, photo.prop)) {
          r.note(s.i);
          r.ctx.save();
        }
      });
    },
  }));
  const item = site(
    'cantor',
    'Two cats in Cantor',
    'Try the pocket mirror',
    'cantorGlass',
    'The second cat is a reflection. There are three patches of paint on the print.',
    null,
    { indicator: (r) => r.data.seed },
  );
  return [
    evidence,
    {
      ...field(item, ...revisit),
      problem: {
        mirror: true,
        layout(r) {
          r.sites[0]?.obj.g.userData.plate.update(r.data.seed, readGlass(r.w));
        },
        frame: () => device?.frame,
        use(r, s) {
          device = open(r, s);
        },
        stop() {
          device?.clear();
          device = null;
        },
      },
    },
    // Leave the earlier print by the sofa until Kite closes the case.
    ...afterward.map((site) => field(site, revisit[1])),
  ];
}

import { operate } from './observatory-keys.js';
import {
  track,
  peg,
  gap,
  keepLesson,
  apprentice,
  captured,
  trim,
  stars,
  nearerStar,
  constellation,
} from './observatory-motion.js';
import { clack } from './sound.js';
const { min, round, abs } = Math;
function pencil(p, update) {
  const move = (x, y) => {
    p[0] = trim(p[0] + x, 8);
    p[1] = trim(p[1] - y, 5);
    update();
  };
  return {
    move({ x, z, creep }, dt) {
      const factor = dt * (creep ? 2.318 : 6.591);
      move(x * factor, z * factor);
    },
    drag(x, y) {
      move(x * 6.671, y * 9.483);
    },
  };
}
const side = (n) => String(abs(n)) + ' ' + (n < 0 ? 'left' : 'right');
const rise = (n) => String(abs(n)) + ' ' + (n < 0 ? 'down' : 'up');
function mark(p) {
  const [x, y] = peg(p);
  return [x ? side(x) : '', y ? rise(y) : ''].filter(Boolean).join(', ') || 'centre';
}
// The class sees all three marked positions before the star goes behind
// tin. Position and velocity are visible simultaneously. Time never runs
// out and the marker can be moved with the lamp in motion or at rest.
export function rail(a, id, { watch = false, pool = false, teaching = false, final = false, finish }) {
  const pattern = track(id),
    s = a.s,
    view = a.props.rig;
  const p = watch ? apprentice(s.lessons).steer(id) : [0, 0];
  const trial = () => captured(id, peg(p));
  const interval = 0.656,
    hide = 2.378,
    delay = (pattern.beats + 2) * interval;
  let elapsed = 0,
    landed = false,
    shown = false,
    blink = -1;
  const tone = a.score;
  const actions = pencil(p, () => {
    if (shown) return;
    view.aim(peg(p));
  });
  const title = () => {
    if (shown)
      return trial()
        ? watch
          ? 'She catches the light.'
          : 'The light is in the cup.'
        : watch
          ? 'Her cup misses the light.'
          : 'The ship passes the cup.';
    if (watch) return 'Oona’s cup is at ' + mark(p) + '.';
    return (teaching ? 'Oona watches. ' : '') + 'Dark for ' + (pattern.beats === 1 ? 'one click.' : 'two clicks.');
  };
  const help = () => {
    if (shown) return 'Cup at ' + mark(p) + '   ·   Light at ' + mark(pattern.end);
    if (watch) return 'Click by click   ·   ' + (pattern.beats === 1 ? 'One hidden' : 'Two hidden');
    return 'Move or drag the cup   ·   ' + mark(p);
  };
  function reveal() {
    if (shown) return;
    shown = true;
    view.path(pattern, true, peg(p));
    view.dot(pattern.end);
    if (trial()) {
      tone.note(69, 0.181);
      tone.note(76, 0.151, 0.127);
    } else clack(0.392);
  }
  function replay() {
    elapsed = 0;
    blink = -1;
    landed = false;
    view.path(pattern, false, watch ? peg(p) : null);
    view.dot(pattern.before[0]);
    if (!watch) view.aim(peg(p));
  }
  const spec = {
    kind: watch ? 'student' : 'rail',
    dark: !pool,
    mask: true,
    frame: pool ? () => a.sight([-14.421, 11.281, 3.036], [-14.421, 10.642, 0.137], 53, 74) : a.props.operatorView,
    title,
    help,
    label: () =>
      shown
        ? teaching
          ? 'Leave this example'
          : final
            ? 'Turn the slide'
            : 'Look up'
        : watch
          ? 'See where it lands'
          : 'Put the cup here',
    alt: () => (!watch && shown ? 'Try again' : !shown ? 'Wind back' : ''),
    begin() {
      view.begin(pool);
      replay();
    },
    change() {
      if (watch && shown) return;
      shown = false;
      replay();
    },
    tick(dt) {
      if (shown) return;
      elapsed += dt;
      const n = min(pattern.beats + 2, Math.floor(elapsed / interval));
      if (n !== blink) {
        blink = n;
        tone.note([62, 66, 69, 66, 62][n], n > 2 ? 0.063 : 0.147);
      }
      if (elapsed < hide * interval) view.dot(pattern.curve(-2 + min(2, elapsed / interval)));
      else if (!landed) {
        view.dot(null);
        landed = true;
      }
      if (watch && elapsed > delay + 0.082) reveal();
    },
    confirm(device) {
      if (!shown) {
        reveal();
        return;
      }
      if (teaching) s.lessons = keepLesson(s.lessons, id, p);
      device.finish(() => finish({ id, hit: trial(), point: peg(p), target: pattern.end }));
    },
    close() {
      view.close();
    },
  };
  if (!watch) {
    spec.move = (...args) => {
      if (!shown) actions.move(...args);
    };
    spec.drag = (...args) => {
      if (!shown) actions.drag(...args);
    };
  }
  return operate(a, spec);
}
// The old engraving press has no preferred shape. Join stars as you
// please. Closing the figure or striking the last star twice cuts it.
export function engrave(a, done) {
  const view = a.props.rig,
    path = a.s.drawing;
  const p = path.length ? stars[path.at(-1)].slice() : [0, 0];
  let current = nearerStar(p),
    message = '';
  const finish = () => path.length >= 4 && current === path.at(-1);
  function redraw() {
    view.plate(stars, path);
    current = nearerStar(p);
    view.aim(stars[current]);
  }
  const hand = pencil(p, () => {
    message = '';
    current = nearerStar(p);
    if (gap(p, stars[current]) < 0.824) view.aim(stars[current]);
    else view.aim(p);
  });
  const title = () =>
    message ||
    (path.length < 4
      ? 'Prick at least four stars in the steel.'
      : finish()
        ? 'Strike the last star again to keep this shape.'
        : 'Follow the line, or loop back to the start.');
  const help = () =>
    path.length ? 'Move or drag   ·   ' + path.length + ' marks' : 'Move or drag to catch a star';
  operate(a, {
    kind: 'engrave',
    dark: true,
    mask: true,
    frame: a.props.operatorView,
    title,
    help,
    ...hand,
    label: () =>
      finish() ? 'Cut the plate' : current === path[0] && path.length >= 4 ? 'Close the loop' : 'Prick this star',
    alt: () => (path.length ? 'Undo a mark' : ''),
    begin() {
      view.begin(false);
      redraw();
    },
    change() {
      if (!path.length) return;
      const n = path.pop();
      p.splice(0, 2, ...stars[n]);
      message = '';
      redraw();
      a.ctx.save();
      clack(0.351);
    },
    confirm(device) {
      const close = current === path[0] && path.length >= 4;
      if (gap(p, stars[current]) > 1.36) {
        message = 'The stylus is between holes.';
        return;
      }
      if (finish() || close) {
        if (close && path.length < 10) path.push(current);
        return device.finish(() => done(constellation(path)));
      }
      if (path.includes(current)) {
        message = 'The steel is already open here.';
        return;
      }
      if (path.length === 9) {
        message = 'The hinge is full. Strike the last star again.';
        return;
      }
      path.push(current);
      p.splice(0, 2, ...stars[current]);
      message = '';
      a.score.note(53 + round((stars[current][0] + 7) * 1.225), 0.161);
      redraw();
      a.ctx.save();
    },
    close() {
      view.close();
    },
  });
}

import { operate } from './observatory-keys.js';
import { north, locked } from './observatory-north.js';
import { turn, release, eclipse, lit } from './observatory-mechanics.js';
import { clack } from './sound.js';
const { min, max, abs, sign } = Math;
const clamp = (v, lo, hi) => max(lo, min(hi, v));
const hour = (n) => n || 12;
export function focusLamps(a, done) {
  const f = a.s.focus;
  function move(x, y) {
    f[0] = clamp(f[0] + x, -1, 1);
    f[1] = clamp(f[1] - y, -1, 1);
    a.props.picture.focus(f);
  }
  let message = '';
  operate(a, {
    kind: 'focus',
    dark: true,
    mask: true,
    frame: a.props.operatorView,
    title: () => message || (lit(f) ? 'The rail runs straight through the join.' : 'One ferry. Two lamps.'),
    help: 'Move or drag the two halves',
    touch: 'Drag the two halves',
    label: 'Clamp the lamps',
    begin() {
      a.props.picture.focus(f);
    },
    move({ x, z, creep }, dt) {
      message = '';
      move(x * dt * (creep ? 0.217 : 0.768), z * dt * (creep ? 0.217 : 0.768));
    },
    drag(x, y) {
      message = '';
      move(x * 1.419, y * 1.718);
    },
    confirm(device) {
      if (!lit(f)) {
        const x = f[0] + 0.215 * f[1],
          y = f[1] - 0.14 * f[0];
        message =
          abs(x) > abs(y)
            ? x > 0
              ? 'Two cabins overlap.'
              : 'I can see water through the join.'
            : 'One side is riding high.';
        clack(0.379);
        return;
      }
      f[0] = f[1] = 0;
      clack(0.843);
      device.finish(done);
    },
    close() {
      a.props.picture.hide();
    },
  });
}
export function domeWheel(a, done) {
  const s = a.s;
  let wait = 0,
    swipe = 0,
    msg = '';
  function turnShell(side) {
    s.slit = (s.slit + side + 12) % 12;
    msg = '';
    wait = 0.181;
    clack(0.711);
  }
  operate(a, {
    kind: 'shutter',
    frame: () => a.sight([14.871, -11.249, 1.015], [14.918, -16.977, 5.338], 73, 72),
    title: () =>
      msg ||
      (!s.shutter ? 'The copper shutter is down.' : 'Slit on hour ' + hour(s.slit) + '   ·   East at three'),
    help: 'Left or right turns the dome',
    touch: 'Swipe to turn the dome',
    label: () => (s.shutter ? 'Lock the dome' : 'Open the shutter'),
    tick(dt) {
      wait = max(0, wait - dt);
    },
    move({ x }) {
      if (abs(x) > 0.49 && wait <= 0) turnShell(sign(x));
    },
    drag(x) {
      swipe += x;
      if (abs(swipe) > 0.105) {
        turnShell(sign(swipe));
        swipe = 0;
      }
    },
    confirm(device) {
      if (!s.shutter) {
        s.shutter = true;
        msg = '';
        clack(0.878);
        return;
      }
      if (s.slit !== north) {
        msg = 'On hour ' + hour(s.slit) + ' the brass guide still meets the roof.';
        clack(0.468);
        return;
      }
      device.finish(done);
    },
  });
}
export function transit(a, done) {
  const s = a.s;
  let msg = '';
  function point(dx, dy) {
    msg = '';
    s.heading = clamp(s.heading + dx, -0.021, 1.019);
    s.altitude = clamp(s.altitude - dy, 0.243, 1.243);
  }
  const title = () => (locked(s) ? 'Five small lights around the amber one.' : 'Find the pilot among the five.');
  operate(a, {
    kind: 'scope',
    frame: a.props.telescope,
    title: () => msg || title(),
    help: 'Move or drag the tube   ·   Hold C for a fine turn',
    touch: 'Drag slowly for a fine turn',
    label: 'Set the sight',
    move({ x, z, creep }, dt) {
      const speed = creep ? 0.063 : 0.382;
      point(x * speed * dt, z * speed * dt);
    },
    drag(x, y) {
      point(x * 0.374, y * 0.392);
    },
    confirm(device) {
      if (locked(s)) {
        clack(0.377);
        device.finish(done);
        return;
      }
      msg = 'Nothing in the little ring has five attendants.';
    },
  });
}
// One paw on each wheel. The cast bronze handles in the room can also
// be worked separately by walking around the bench.
export function orrery(a, mode, done) {
  const s = a.s;
  const waiting = mode === 'release',
    held = mode === 'depart';
  let swipe = 0,
    undo = [],
    status = '',
    cool = 0;
  const positions = (gear) => 'Ferry on ' + hour(gear[0]) + '  ·  Moon on ' + hour(gear[1]);
  function shift(driver) {
    const id = driver < 0 ? 'drive' : 'moon';
    undo.push(s.gear);
    if (undo.length > 36) undo.shift();
    s.gear = turn(s.gear, id);
    status = '';
    cool = 0.295;
    clack(0.681);
    if (held) done(id);
  }
  const title = () => status || positions(s.gear);
  const help = held
    ? 'Choose which wheel leaves first'
    : waiting
      ? 'Left turns the ferry. Right turns the moon. The spring winds moon, then ferry.'
      : 'Left turns the ferry. Right turns the moon. The landing is at six.';
  const control = operate(a, {
    kind: 'orrery',
    frame: () => a.sight([13.305, 0.497, 3.018], [13.305, 0, 0.653], 73, 78),
    title,
    help,
    touch: held ? 'Swipe toward the wheel to start the clock' : 'Swipe left for the ferry, right for the moon',
    label: held ? 'Check the landing' : waiting ? 'Let the clock run' : 'Test the eclipse',
    alt: () => (!held && undo.length ? 'Wind back' : ''),
    change() {
      if (undo.length) {
        s.gear = undo.pop();
        status = '';
        clack(0.571);
      }
    },
    tick(dt) {
      cool = max(0, cool - dt);
    },
    move({ x }) {
      if (abs(x) > 0.51 && !cool) {
        if (held) {
          control.finish(() => shift(sign(x)));
          return;
        }
        shift(sign(x));
      }
    },
    drag(x) {
      swipe += x;
      if (abs(swipe) < 0.112) return;
      if (held) control.finish(() => shift(sign(swipe)));
      else shift(sign(swipe));
      swipe = 0;
    },
    confirm(device) {
      if (held) {
        status = 'Both at six. Which wheel starts them?';
        return;
      }
      const result = waiting ? release(s.gear) : s.gear;
      if (!eclipse(result)) {
        status = waiting
          ? 'It would stop here. ' + positions(result)
          : result[0] === result[1]
            ? 'They line up away from the landing.'
            : 'The ferry is still visible from the landing.';
        clack(0.406);
        return;
      }
      s.gear = result;
      device.finish(done);
    },
  });
}

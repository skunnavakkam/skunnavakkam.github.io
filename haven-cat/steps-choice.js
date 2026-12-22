import { T, canvasTex } from './steps-kit.js';
import { X } from './steps-chart.js';
import { rayColliders } from './engine.js';
import { route } from './paths.js';
import { dialog } from './hud.js';
import { answerSound } from './sound.js';
import { act, progress, index } from './steps-state.js';
import { grip } from './steps-rigging.js';
import { march } from './steps-march.js';
import { visits } from './steps-visits.js';
import { openings } from './steps-arrivals.js';
import { parties } from './steps-parties.js';
import { shadows } from './steps-address.js';
import { returning } from './steps-last.js';
const { sin, cos, hypot, min, max, abs } = Math;

// Only the object producing the live prompt is lit. Occluders and saved
// games use the same coordinates as the ordinary player controller.
let map;
export function sheen(parent) {
  map ??= canvasTex(96, 96, (g, w) => {
    const a = w * 0.5;
    const tint = g.createRadialGradient(a, a, 0.1, a, a, a);
    for (const [v, c] of [
      [0, '#fff7d8d4'],
      [0.27, '#ffe39b96'],
      [0.65, '#ffc35d47'],
      [1, '#ffbb5500'],
    ])
      tint.addColorStop(v, c);
    g.fillStyle = tint;
    g.fillRect(0, 0, w, w);
  });
  const mark = new T.Sprite(
    new T.SpriteMaterial({
      map,
      transparent: true,
      opacity: 0.5,
      depthTest: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  mark.visible = false;
  parent.add(mark);
  return {
    clear() {
      mark.visible = false;
    },
    show(x, y, z, size, t, model) {
      mark.visible = true;
      mark.position.set(x, y, z);
      mark.scale.set(size, size, 1);
      mark.material.opacity = 0.521 + 0.093 * sin(2.92 * t);
      if (model) model.tag.emissiveIntensity = 0.681 + 0.135 * sin(2.58 * t);
    },
  };
}
const pay = {
  sling: 2,
  bolt: 3,
  porch: 2,
  shade: 2,
  trail: 4,
  sweep: 3,
  ridge: 4,
  loft: 2,
  open: 3,
  post: 4,
  daylight: 3,
};
const you = (t) => ['You', t];
export function choices(ctx, area, leave) {
  const { b } = area,
    P = ctx.P;
  const cast = march(ctx, area),
    clasp = grip(ctx, b),
    light = sheen(b.parent);
  let winner = null,
    shot = null,
    subject = null,
    moveAfterSpeech = false;
  const step = () => act(ctx.state);
  const part = () =>
    ctx.state.chapter < index.ivy
      ? openings
      : ctx.state.chapter < index.count
        ? parties
        : ctx.state.chapter < index.warrant
          ? shadows
          : returning;
  const dh = () => (P.form === 'cat' ? 0.279 : 0.077);
  function lineOfSight(x, y, z, margin = 0.11) {
    const p = P.pos;
    const a = x + X - p.x,
      k = y - p.y - dh(),
      c = z - p.z,
      d = hypot(a, k, c);
    if (d < margin + 0.018) return true;
    return rayColliders(p.x, p.y + dh(), p.z, a / d, k / d, c / d, d) > d - margin;
  }
  function point(where, label, use, options = {}) {
    const [x, z, y] = where;
    const { form, r = 1.062, rise = 0.478, h = 0.116, priority = 0, model, anchor, screen = 0.129 } = options;
    if (form && form !== P.form) return;
    const p = P.pos;
    const d = hypot(p.x - X - x, p.z - z);
    const score = d + 0.47 * abs(p.y - y) - priority;
    if (d > r || abs(p.y - y) > rise || (winner && score >= winner.score)) return;
    if (!lineOfSight(x, y + h, z, screen)) return;
    winner = {
      score,
      label,
      use() {
        if (dialog.open || P.busy || !ctx.active) return;
        subject = anchor;
        ctx.clear();
        use();
      },
      highlight(t) {
        const q = min(0.069, d * 0.31) / max(0.0001, d);
        light.show(x + (p.x - X - x) * q, y + h, z + (p.z - z) * q, options.size ?? 0.246, t, model);
      },
    };
  }
  function actor(id, label, use, opts) {
    const a = cast.get(id);
    if (!a || a.onBack || (a.way.length && hypot(a.x - a.want[0], a.z - a.want[1]) > 2.51)) return;
    point([a.x, a.z, a.y], label, use, {
      h: a.h * 0.786,
      r: 1.212,
      model: a.model,
      anchor: a,
      size: min(0.352, 0.135 + a.h * 0.68),
      ...opts,
    });
  }
  // A short cut to the same world, only for a conversation. Reject a
  // close-up behind a wall, and leave first-person at the player's eyes.
  function frame() {
    if (!subject || P.fp || shot || !dialog.open) return;
    const a = subject,
      p = P.pos;
    if (abs(p.y - a.y) > 0.42 || hypot(a.x + X - p.x, a.z - p.z) > 1.46) return;
    const focus = new T.Vector3(X + a.x, a.y + a.h * 0.67, a.z);
    const az = Math.atan2(p.x - focus.x, p.z - focus.z);
    const radius = max(0.673, a.h * 2.528);
    for (const offset of [0.717, -0.717, 1.221, -1.221]) {
      const move = new T.Vector3(sin(az + offset) * radius, 0.23 + a.h * 0.49, cos(az + offset) * radius);
      const len = move.length();
      move.normalize();
      if (rayColliders(focus.x, focus.y, focus.z, move.x, move.y, move.z, len + 0.19) < len + 0.142) continue;
      shot = { focus, eye: focus.clone().addScaledVector(move, len), fov: 46 };
      break;
    }
  }
  function say(lines, done) {
    if (!lines?.length) return done?.();
    ctx.clear();
    ctx.say(lines, done);
    if (lines.length >= 2) frame();
  }
  function ask(who, line, options, fn) {
    ctx.clear();
    ctx.ask(who, line, options, fn);
    frame();
  }
  function set(values) {
    Object.assign(ctx.state, values);
    area.sync();
    cast.reconcile();
    ctx.save();
  }
  function next(values = {}, lines = [], after) {
    const before = step();
    if (before === 'done') return;
    // The reward belongs to the completed chapter. Once in the following
    // one it cannot be earned by visiting the same place or changing files.
    progress(ctx.state, values);
    area.sync();
    if (lines.length) moveAfterSpeech = true;
    else cast.reconcile();
    if (pay[before]) ctx.earn(pay[before]);
    else ctx.save();
    say(lines, after);
  }
  function hold(value) {
    answerSound('cloth', 0, 0.674, 0.01);
    set({ load: value, drop: null });
  }
  function near(where, r = 1.174, rise = 0.487) {
    return hypot(P.pos.x - X - where[0], P.pos.z - where[1]) <= r && abs(P.pos.y - where[2]) <= rise;
  }
  function action() {
    winner = null;
    if (dialog.open || !P.onGround || P.resting || P.busy || route.points.length) return;
    if (b.pull) return clasp.action();
    part().action(r);
    if (!winner && ctx.state.chapter > index.cut && ctx.state.chapter !== index.ridge) parties.cross(r, true);
    if (!winner && ctx.state.chapter < index.loft) shadows.splices(r);
    if (!winner) point([-10.429, 46.428, 0.24], 'Return to Lighthaven', leave, { r: 1.037, h: 0.342 });
    if (!winner) visits(r);
    return winner;
  }
  const r = {
    ctx,
    P,
    b,
    area,
    cast,
    point,
    actor,
    next,
    hold,
    set,
    say,
    ask,
    near,
    lineOfSight,
    get s() {
      return ctx.state;
    },
    get key() {
      return step();
    },
    get x() {
      return P.pos.x - X;
    },
    get z() {
      return P.pos.z;
    },
    get rat() {
      return P.form === 'rat';
    },
    grip: clasp.start,
    thought: (line) => say([you(line)]),
    actorNear(id, d = 1.44) {
      const a = cast.get(id);
      return a && near([a.x, a.z, a.y], d);
    },
  };
  function call() {
    if (dialog.open || P.busy || clasp.call()) return;
    part().call?.(r);
  }
  function update(dt, t) {
    light.clear();
    if (!dialog.open) {
      subject = null;
      shot = null;
      if (moveAfterSpeech) {
        moveAfterSpeech = false;
        cast.reconcile();
      }
    }
    cast.tick(dt, t);
    if (dialog.open) return;
    clasp.update();
    if (!dialog.open) part().tick?.(r, dt, t);
  }
  function clear() {
    light.clear();
    subject = shot = winner = null;
    moveAfterSpeech = false;
    clasp.clear();
  }
  return {
    action,
    call,
    update,
    clear,
    lastDry: cast.worn,
    reset() {
      clear();
      cast.reset();
    },
    get frame() {
      return shot;
    },
  };
}

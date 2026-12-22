import { arrive } from './annex-floor.js';
import { annexFloor } from './annex-space.js';
import { resumePerch, cam } from './player.js';
import { dialog } from './hud.js';
import { route } from './paths.js';
import { at, box, mat, panel, arc, cyl, flat } from './steps-kit.js';
import { volunteer } from './steps-crew.js';
import { hill } from './steps-hill.js';
import { X, park, fence, onHill } from './steps-chart.js';
import { choices, sheen } from './steps-choice.js';
import { info } from './steps-docket.js';
export { readThread } from './steps-state.js';
const { atan2, sin, cos, hypot, abs } = Math;
const wrap = (a) => atan2(sin(a), cos(a));
function remember(ctx) {
  const p = ctx.P;
  if (p.busy || p.hot || p.kick || p.swimming || !p.onGround || dialog.open) return;
  const old = ctx.state.perch,
    t = p.pos;
  const rat = Number(p.form === 'rat'),
    pitch = p.fp ? cam.shoulderPitch : cam.pitch;
  if (
    !old ||
    abs(old[6] - pitch) > 0.037 ||
    rat !== old[3] ||
    cos(old[5] - cam.yaw) < 0.998 ||
    hypot(old[0] - t.x, old[1] - t.y, old[2] - t.z) > (p.speed < 0.01 ? 0.0002 : 0.023)
  ) {
    ctx.state.perch = [t.x, t.y, t.z, rat, wrap(p.yaw), wrap(cam.yaw), pitch].map((v) => +v.toFixed(4));
  }
}
function invitation(ctx) {
  const map = at(29.097, 0.051, 14.546, -1.831, ctx.group);
  const rim = mat('cedar', 0x594c36),
    hook = flat(0xd99249);
  box(map, 1.037, 0.506, 0.065, rim, 0, 0.187, 0);
  panel(map, 0, 0.436, 0.037, 0.971, 0.451, 'Hillside Paths', 'PUBLIC STAIRWAYS');
  for (const d of [-1, 1]) {
    arc(
      map,
      [
        [0.344 * d, 0.675, -0.035],
        [0.344 * d, 0.743, 0],
        [0.344 * d, 0.664, 0.047],
      ],
      0.013,
      hook,
    );
    cyl(map, 0.018, 0.018, 0.014, hook, 0.344 * d, 0.646, 0.036).rotation.x = Math.PI / 2;
  }
  const m = volunteer('tansy', ctx.group);
  m.root.position.set(fence[0], 0.0, fence[1]);
  m.root.rotation.y = -1.31;
  const glint = sheen(ctx.group);
  return {
    update(dt, t) {
      glint.clear();
      const p = ctx.P.pos,
        d = hypot(p.x - fence[0], p.z - fence[1]);
      m.root.visible = d < 13;
      if (m.root.visible) {
        if (d < 3.27 && d > 0.24) {
          const delta = atan2(p.x - fence[0], p.z - fence[1]) - m.root.rotation.y;
          m.root.rotation.y += wrap(delta) * (1 - Math.exp(-dt * 4));
        }
        m.tick(dt, t);
      }
    },
    highlight(t) {
      glint.show(fence[0], 0.214, fence[1], 0.3, t, m);
    },
  };
}
export function createThread(ctx) {
  let area = null,
    cache,
    events;
  const guest = invitation(ctx);
  const home = () => arrive(ctx, fence[0] - 0.88, fence[1] + 0.31, 2.06);
  function away(resume) {
    if (!cache) {
      cache = hill(ctx);
      events = choices(ctx, cache, returnTrip);
    }
    area = cache;
    area.enter();
    events.reset();
    arrive(ctx, X + park.x, park.z, park.yaw, park.y);
    if (resume && ctx.state.perch && !resumePerch(ctx.state.perch, area)) {
      // At a stair nose the cat's shoulder may project over the next
      // riser. Stay on exactly this tread when restoring a saved pose.
      const [x, y, z, ...rest] = ctx.state.perch;
      const step = area.b.list.find(
        (c) => c.grade && x >= c.x1 && x <= c.x2 && z >= c.z1 && z <= c.z2 && abs(c.top - y) < 0.012,
      );
      if (step) resumePerch([x, y, step.z2 - 0.036, ...rest], area);
    }
  }
  function drop() {
    if (!area) return;
    const local = annexFloor() === area;
    events.clear();
    area.exit();
    area = null;
    if (local && onHill(ctx.P.pos) && (!ctx.active || !ctx.state.away)) home();
  }
  function sync() {
    drop();
    if (ctx.active && ctx.state.away) away(true);
  }
  function setDown() {
    if (!ctx.state.load) return;
    // The courtyard command is always available, even with a passenger.
    // Leave their sling where the player last had all four paws down.
    const landing = events.lastDry();
    ctx.state.drop = landing;
    ctx.state.load = false;
  }
  function returnTrip() {
    ctx.clear();
    ctx.ask(
      'The Last Stop',
      'Take the street below the stop back to Lighthaven?',
      [
        ['home', 'Walk back to the garden'],
        ['stay', 'Stay here'],
      ],
      (reply) => {
        if (reply !== 'home') return;
        setDown();
        ctx.state.away = false;
        ctx.state.perch = null;
        drop();
        ctx.save();
        if (ctx.state.complete) ctx.leave();
      },
    );
  }
  function visit() {
    ctx.clear();
    const begin = () => {
      if (!ctx.active) ctx.follow();
      if (!area) {
        ctx.state.away = true;
        away(false);
      }
      ctx.save();
    };
    const invitation = () =>
      ctx.ask(
        'Tansy',
        ctx.state.complete
          ? 'Dry all the way up today. Coming along?'
          : ctx.awake
            ? 'Coming up the steps again?'
            : 'I’m going back through the rain. Will you come?',
        [
          ['yes', 'Walk uphill with Tansy'],
          ['no', 'Stay at Lighthaven'],
        ],
        (reply) => {
          if (reply === 'yes') begin();
        },
      );
    if (ctx.awake) return invitation();
    ctx.say(
      [
        ['You', 'The squirrel has rain inside her ears. She wipes one, and the other fills up again.'],
        ['Tansy', 'I need somebody who can carry a kitten. Can you do it without making any more holes in her?'],
        ['You', 'Where?'],
        ['Tansy', 'The Last Stop, below the Rose Steps. Every path we have is turning into a stream.'],
      ],
      invitation,
    );
  }
  function action() {
    if (dialog.open || ctx.P.busy || ctx.P.resting || route.points.length || !ctx.P.onGround) return null;
    if (area) return events.action();
    const { x, y, z } = ctx.P.pos;
    if (y < 0.397 && hypot(x - fence[0], z - fence[1]) < 1.168)
      return {
        label: ctx.awake ? 'Walk to the Hundred Steps' : 'Talk to the wet squirrel',
        use: visit,
        highlight: guest.highlight,
      };
  }
  return {
    sync,
    action,
    goHome() {
      if (!area) return;
      setDown();
      ctx.state.away = false;
      ctx.state.perch = null;
      drop();
      ctx.save();
    },
    indoor: () => !!area,
    update(dt, t) {
      if (area && !ctx.active) sync();
      if (area) {
        area.update(dt, t);
        events.update(dt, t);
        remember(ctx);
      } else guest.update(dt, t);
    },
    call() {
      if (area) events.call();
    },
    get frame() {
      return area ? events.frame : null;
    },
    info() {
      return info(ctx, !!area);
    },
    dispose() {
      drop();
      cache = events = null;
      ctx.group.clear();
    },
  };
}

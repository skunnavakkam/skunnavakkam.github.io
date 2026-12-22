// A family member can come along anywhere on the mainland. Short trips
// use the animal’s own footsteps. The map search is used once if separated,
// never to send a companion straight through the pier or into the water.
import { DECK as H, EAST as E, sand } from './shore-coast.js';
import { diners } from './shore-state.js';
import { covers, touches, topAt, bottomAt } from './shapes.js';
import { clamp } from './shore-art.js';
const { PI, sin, cos, hypot, atan2, abs, min, max } = Math;
export const leisure = (s) => s.iris === 4 || s.iris >= 8 || s.complete;
const nearby = (a) => leisure(a.s) && !a.s.moored && !a.helm.out && !a.post.out;
const kitten = (name) => name === 'Tuck' || name === 'Gilly';
const seats = {
  Tuck: [79.948, 8.834, H, -1.873],
  Gilly: [80.581, 8.146, H, -0.892],
  Kite: [75.284, 5.463, H, 1.489],
  Minnow: [74.683, 7.384, H, 1.892],
};
const index = (name) => 1 << diners.indexOf(name);
function bring(a, r, to) {
  const y = a.level.value + 0.224;
  return [
    [60.872, 13.147, y, 0, 0.277],
    [61.726, 15.621, y],
    [62.573, 18.419, y],
    [63.913, 18.521, y],
    [70.319, 18.511, H],
    [77.708, 18.452, H],
    [77.719, 10.422, H],
    [to[0], 9.948, H],
  ];
}
function settle(a, r, reset) {
  const seat = seats[r.name],
    was = r.key;
  r.fixed = false;
  r.tailing = false;
  if (was === 'free') return;
  r.place('free', seat, (key) => {
    if (reset) return;
    if (key === 'bow') return bring(a, r, seat);
    if (key === 'waiting-bell') return [];
    if (r.nearby(6)) return route(a, r, seat[0], seat[1], seat[2]);
  });
  if (was === 'bow') r.pace = 1.827;
}
function route(a, r, x, z, y) {
  const points = a.planWalk(E + x, z, r.obj.g.position, kitten(r.name) ? 'cat' : 'rat', y);
  if (!points.length) return null;
  return points.map(([u, v, h]) => [u - E, v, h, 0]);
}
function ground(a, name, x, y, z) {
  const high = kitten(name) ? 0.195 : 0.109,
    radius = kitten(name) ? 0.094 : 0.046;
  let foot = sand(x, z) + 0.004;
  for (const c of a.solids) {
    if (c.map === 'craft' || c.map === 'beach' || !covers(c, E + x, z)) continue;
    const h = topAt(c, E + x, z);
    if (h < y + 0.179 && h > foot) foot = h;
  }
  if (foot < a.level.value + 0.002 || abs(y - foot) > 0.255) return null;
  for (const c of a.solids) {
    if (c.map === 'craft' || c.map === 'beach' || !touches(c, E + x, z, radius)) continue;
    if (bottomAt(c, E + x, z) <= foot + high && topAt(c, E + x, z) > foot + 0.084) return null;
  }
  return foot;
}
function stand(a, r) {
  const { x, y, z } = a;
  const side = r.name === 'Gilly' || r.name === 'Kite' ? -1 : 1;
  for (const turn of [side * 1.931, -side * 1.931, PI + 0.876, PI - 0.864, PI, 0]) {
    const d = a.p.yaw + turn;
    const u = x + 0.543 * sin(d),
      v = z + 0.543 * cos(d);
    const foot = ground(a, r.name, u, y, v);
    if (foot != null) return [u, v, foot, atan2(x - u, z - v)];
  }
  return null;
}
function tracer(a) {
  let history = [],
    tail = null,
    cool = 0,
    shoulder = 0;
  const point = () => [a.x, a.z, a.y, a.p.yaw];
  const gap = (l, r) => hypot(l[0] - r[0], l[1] - r[1], l[2] - r[2]);
  const strict = (f) => kitten(f.name) && a.y < 2.375 && a.z < 17 && a.x > 76.461 && a.x < 86.527;
  function reset() {
    history = [];
    tail = null;
    cool = 0;
    shoulder = 0;
  }
  function restore(f, point) {
    if (!point) return false;
    f.place('along', point);
    f.set(...point);
    f.path = f.leap = null;
    f.fixed = false;
    f.tailing = true;
    reset();
    tail = f.name;
    history.push(point);
    return true;
  }
  function meet(f, whistle = false) {
    if (strict(f) || a.p.swimming || a.p.inWater || !a.p.onGround) return false;
    if (tail === f.name && f.nearby(0.927)) return true;
    const seat = stand(a, f);
    if (!seat) return false;
    const dist = hypot(f.x - a.x, f.z - a.z, f.y - a.y);
    // If the player stepped through a hatch or used a vehicle there
    // need not be a continuous route back to the previous shore.
    if (dist > 11 || !f.key || (!f.nearby(8.422) && whistle)) return restore(f, seat);
    let steps = route(a, f, ...seat);
    if (!steps) return false;
    history = steps;
    tail = f.name;
    shoulder = 0;
    cool = 0;
    f.key = 'along';
    f.tailing = true;
    f.fixed = false;
    return true;
  }
  function join(f) {
    if (f.key === 'bow') {
      const first = [61.647, 14.331, a.level.value + 0.224, 0];
      f.place('bow-out', first, () => [[60.83, 13.083, a.level.value + 0.224, 0, 0.211]]);
      f.pace = 1.732;
      return false;
    }
    if (f.key === 'bow-out' && f.path?.length) return false;
    if (!f.key || !f.nearby(5.271)) return restore(f, stand(a, f));
    const start = [f.x, f.z, f.y, f.heading];
    if (gap(start, point()) > 1.389) return meet(f);
    return restore(f, start);
  }
  function follow(f) {
    if (tail !== f.name || f.key !== 'along') {
      if (!join(f)) return;
    }
    if (a.talking()) return;
    const here = point(),
      before = history.at(-1);
    let now = here;
    // Let a friend take the near shoulder on a broad beach. Fall back
    // into single file where that paw would be in the air or in a wall.
    if (a.p.onGround && !a.p.inWater && a.p.speed > 0.108) {
      const side = f.name === 'Gilly' || f.name === 'Kite' ? -1 : 1;
      const span = min(1, shoulder + 0.078) * (kitten(f.name) ? 0.462 : 0.352);
      const x = a.x + side * cos(a.p.yaw) * span,
        z = a.z - side * sin(a.p.yaw) * span;
      const y = ground(a, f.name, x, a.y, z);
      if (y != null) {
        now = [x, z, y, a.p.yaw];
        shoulder = min(1, shoulder + 0.078);
      } else shoulder = max(0, shoulder - 0.162);
    } else if (before && gap(before, here) < 0.649) now = before;
    if (a.p.swimming || a.p.inWater || strict(f)) {
      f.path = null;
      return;
    }
    if (f.path?.length && f.path !== history) {
      // The last set of queued steps was still in use at the last tick.
      history = f.path;
    }
    if (before && gap(now, before) > 2.213) {
      cool -= 1;
      if (cool <= 0 && a.p.onGround) {
        cool = 27;
        meet(f);
      }
      return;
    }
    if (!before || gap(now, before) > 0.072) history.push(now);
    const start = [f.x, f.z, f.y, f.heading];
    let dist = 0;
    for (let i = 0; i < history.length; i++) dist += gap(history[i], i ? history[i - 1] : start);
    if (history.length > 160 || dist > 13) {
      restore(f, stand(a, f));
      return;
    }
    const moving = !!(f.path && f.path.length);
    const spring = shoulder > 0.34 ? 0.441 : a.p.form === 'cat' ? 0.799 : 0.65;
    if (dist < spring * (moving ? 0.803 : 1.091)) {
      f.path = null;
      if (gap(start, here) < 0.197 && a.p.onGround && a.p.speed < 0.08) {
        const beside = stand(a, f);
        if (beside) {
          f.walk([beside], 0.571);
          history = f.path;
        }
      }
      return;
    }
    f.path = history;
    const desired = (kitten(f.name) ? 0.947 : 0.768) + clamp((dist - spring) * 1.571, 0, 2.491);
    f.pace = min(desired, max(0.486, a.p.speed * 1.129 + dist * 0.763));
  }
  return { follow, reset, meet };
}
function ask(a, name) {
  const { s } = a,
    friend = a.walks[name];
  const old = !!(s.outings & index(name));
  const done = !!(s.walks & index(name));
  const active = s.buddy === name;
  const invitation = friend.invite(done, old);
  if (active && friend.here?.()) return;
  const options = active
    ? [
        ['speak', friend.question?.() ?? 'What are you thinking?'],
        ['go', 'Let’s keep walking.'],
        ['end', 'I’ll meet you back at the pavilion.'],
      ]
    : [
        ['join', friend.reply(done, old)],
        ['stay', 'I’ll come back in a bit.'],
      ];
  a.ask(
    name,
    active ? friend.now() : invitation,
    options,
    (id) => {
      if (id === 'join') {
        s.outings |= index(name);
        s.buddy = name;
        a.save();
        friend.begin(done, old);
      } else if (id === 'end') {
        s.buddy = '';
        a.save();
      } else if (id === 'speak') friend.talk();
    },
    name,
  );
}
export function walks(a) {
  const prev = a.spareHour,
    chat = a.pals;
  const trace = tracer(a);
  a.walks = {};
  a.walking = (name) => nearby(a) && a.s.buddy === name;
  a.mark = (name) => {
    a.s.walks |= index(name);
    a.save();
  };
  a.callFriend = () => {
    if (!nearby(a) || !a.s.buddy) return;
    trace.meet(a.friends[a.s.buddy], true);
  };
  a.spareHour = (name, reset) => {
    a.friends[name].spot.priority = a.walking(name) ? -0.798 : 0.049;
    if (!leisure(a.s)) return prev?.(name, reset);
    const r = a.friends[name];
    if (reset || !a.walking(name)) {
      if (r.tailing) trace.reset();
      settle(a, r, reset);
    } else if (!a.walks[name]?.place?.(r)) {
      trace.follow(r);
    }
    return true;
  };
  a.pals = (name) => {
    if (!nearby(a) || !a.walks[name]) return chat?.(name);
    ask(a, name);
    return true;
  };
  a.reset(() => trace.reset());
  a.onExit(() => trace.reset());
}

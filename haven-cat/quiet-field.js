// Field exercises run on the same clock, floor and lines of sight as exploring.
// A sentry knows a place it saw or heard something. It gets no position updates
// about a hidden animal, even if that animal is carrying the prize.
import { angle, distance } from './quiet-route.js';
import { B, R, names, held } from './quiet-kit.js';

const { sin, cos, atan2, abs, min, max, exp } = Math;
const wrap = (a) => atan2(sin(a), cos(a));
const point = (p) => [p.pos.x, p.pos.z];
const senses = (p) => p.pos.y + (p.form === 'cat' ? 0.216 : 0.081);
const height = (def) => (def.kind === 'rat' ? 0.102 : def.kind === 'flag' ? 0.243 : 0.092);
const watch = (a) => a.def.role === 'watch';
const hush = (a) => a.def.name === B;
const distTo = (p, a) => distance(point(p), a.pos);
const earlier = (a, b) => a && distance(a, b) < 0.01;
const atStop = (a, i) => a.station === i && a.wait > 0 && !a.interest;

function make(def, nav, last, retain) {
  const same = last && last.def.role === def.role && earlier(last.def.at, def.at);
  const nearby = last && def.keep && distance(last.pos, def.at) < 2.22 && nav.clear(last.pos, def.at);
  const carry =
    last &&
    (def.role !== 'watch' || last.def.path?.length === def.path.length) &&
    def.kind === 'rat' &&
    retain &&
    (same || nearby);
  if (carry && same) {
    if (def.role === 'watch' && last.def.path.some((p, i) => !earlier(p, def.path[i])))
      return { ...last, def, station: 0, wait: 0, goal: null, trail: [] };
    return { ...last, def };
  }
  const pos = (carry ? last.pos : def.at).slice(0, 2);
  const yaw = def.yaw ?? (def.path?.[1] ? angle(pos, def.path[1]) : 0);
  const actor = {
    def,
    pos,
    y: nav.height(def.at),
    yaw,
    spin: 0,
    speed: 0,
    station: 0,
    wait: carry ? 0 : (def.start ?? def.pause?.[0] ?? 0.8),
    moving: carry,
    arrival: false,
    trail: [],
    goal: null,
    seek: 0,
    heat: 0,
    alarm: false,
    pursuit: 0,
    returning: false,
    interest: null,
    investigate: 0,
    heard: 0,
    saw: 0,
    sees: false,
    buddy: false,
    lastSeen: null,
    stop: !!def.hold,
    signal: null,
    tucked: false,
    started: !def.startNear,
  };
  return actor;
}
function turn(a, yaw, dt) {
  const delta = wrap(yaw - a.yaw);
  a.spin = (delta * (1 - exp(-9 * dt))) / max(0.00001, dt);
  a.yaw = wrap(a.yaw + a.spin * dt);
}
function routeSize(a, path) {
  let total = 0;
  for (const b of path) {
    total += distance(a, b);
    a = b;
  }
  return total;
}

export function playingField(nav, ray, windows = []) {
  let stage,
    actors = [],
    guards = [],
    escorts = [],
    byName = {};
  let age = 0,
    previous = null,
    muted = 0,
    remember = 0,
    prevForm,
    flying = false,
    cool = 0,
    script = null;
  function clearView(a, y, b, z) {
    return ray(a[0], y, a[1], b[0] - a[0], z - y, b[1] - a[1], 1) > 0.996;
  }
  function faces(a, p) {
    const d = distance(a.pos, p);
    return d < 0.025 ? 1 : cos(angle(a.pos, p) - a.yaw);
  }
  function visible(a, p) {
    return clearView(a.pos, a.y + height(a.def), point(p), senses(p));
  }
  function deploy(scene, reset = false) {
    stage = scene;
    if (reset) {
      age = 0;
      cool = 0;
      remember = 0;
      muted = 0;
      prevForm = null;
      flying = false;
    }
    script = null;
    previous = null;
    actors = scene.items.map((def) => make(def, nav, byName[def.name], !reset));
    guards = actors.filter(watch);
    escorts = actors.filter((a) => a.def.role === 'escort');
    byName = Object.fromEntries(actors.filter((a) => a.def.name).map((a) => [a.def.name, a]));
  }
  function walk(a, target, v, dt, close = 0.055) {
    if (distance(target, a.pos) < close) {
      a.goal = null;
      a.speed = 0;
      return true;
    }
    if (!a.goal || (distance(a.goal, target) > 0.145 && a.seek <= 0)) {
      a.goal = target.slice(0, 2);
      a.trail = nav.route(a.pos, target);
      a.seek = 0.265;
    }
    while (a.trail.length && distance(a.pos, a.trail[0]) < 0.043) a.trail.shift();
    const step = a.trail[0];
    if (!step) {
      a.speed = 0;
      return true;
    }
    const yaw = angle(a.pos, step);
    turn(a, yaw, dt);
    const d = distance(step, a.pos);
    const length = min(d, v * dt * max(0.22, cos(yaw - a.yaw)));
    const k = length / max(0.001, d);
    for (const j of [0, 1]) a.pos[j] += (step[j] - a.pos[j]) * k;
    a.speed = length / max(0.00001, dt);
    a.y = nav.height(a.pos);
    return false;
  }
  function patrol(a, dt) {
    const { path, pace = 1.03, look, pause, scan = 0.63 } = a.def;
    const next = (a.station + 1) % path.length;
    const fleeing = a.def.cargo && a.tucked && a.started;
    if (fleeing && a.wait > 0) {
      a.wait = 0;
      a.station = next;
    }
    if (a.wait > 0 || !a.started || path.length === 1) {
      a.wait = max(0, a.wait - dt);
      const target = look?.[a.station] ?? path[next];
      const facing = earlier(target, a.pos) ? (a.def.yaw ?? 0) : angle(a.pos, target);
      turn(a, facing + scan * sin(age * 1.57 + a.station * 0.72), dt);
      a.speed = 0;
      if (a.wait > 0 || path.length === 1 || !a.started) return;
      a.station = next;
    }
    if (!walk(a, path[a.station], fleeing ? 1.61 : pace, dt)) return;
    a.wait = pause?.[a.station] ?? a.def.dwell ?? 0.91;
    a.arrival = true;
  }
  function threshold(a, p, d, s) {
    const def = a.def;
    const small = p.form === 'rat';
    if (
      small &&
      stage.sash &&
      stage.sash === def.accept &&
      d > 0.79 &&
      p.speed < 0.77 &&
      !a.alarm &&
      !p.call &&
      !p.busy &&
      p.onGround
    )
      return false;
    const bias = s.habits[p.form] - s.habits[small ? 'cat' : 'rat'];
    // Rook trains the watch to expect the fur which keeps beating them.
    const drilled = def.adapt !== false && s.index >= 3 && bias >= 2;
    const range = (def.view ?? 4.36) * (small ? 0.76 : 1) * (drilled ? 1.22 : 1);
    const cone = (def.cone ?? 1.04) + (drilled ? 0.12 : 0);
    const close = !def.cargo && d < (small ? 0.29 : 0.38);
    return d <= range && abs(p.pos.y - a.y) < 2.32 && (close || faces(a, point(p)) > cos(cone)) && visible(a, p);
  }
  function investigate(a, target, time, voice = false) {
    a.interest = target.slice(0, 2);
    a.investigate = time;
    a.heard = voice ? 0.48 : 0.26;
    a.wait = 0;
  }
  function escortSeen(a) {
    return escorts.find(
      (b) =>
        !b.def.exempt &&
        distance(a.pos, b.pos) < (a.def.view ?? 4.36) * 0.66 &&
        faces(a, b.pos) > 0.56 &&
        clearView(a.pos, a.y + 0.108, b.pos, b.y + 0.095),
    );
  }
  function guard(a, p, dt, s, noise) {
    const d = distTo(p, a);
    if (a.def.neutral) {
      patrol(a, dt);
      return false;
    }
    a.sees = threshold(a, p, d, s);
    const buddy = stage.cover && escortSeen(a);
    a.buddy = !!buddy;
    const looked = a.sees || a.buddy;
    // The bell keeper has a post, not a pursuit. Turning to a new
    // footfall every frame would keep him following the caller forever.
    const keeper = a.def.bellPost || a.def.holdPost || a.def.cargo;
    if (!keeper && a.alarm && !a.returning) {
      a.pursuit += dt;
      if (a.pursuit > 5.6 || a.def.path.every((post) => distance(a.pos, post) > 4.85)) {
        a.returning = true;
        a.interest = null;
        a.goal = null;
        a.wait = 0;
      }
    }
    if (a.returning) {
      if (walk(a, a.def.path[a.station], 1.29, dt)) {
        a.returning = false;
        a.wait = 1.42;
        a.pursuit = 0;
      }
      if (!looked) a.heat = max(0, a.heat - dt * 0.85);
      a.saw = max(0, a.saw - dt);
      if (!a.heat) a.alarm = false;
      return false;
    }
    if (!a.started && d < a.def.startNear && visible(a, p)) a.started = true;
    if (looked) {
      const subject = a.sees ? point(p) : buddy.pos;
      const rate = a.sees
        ? (p.form === 'rat' ? 0.72 : 1) *
          (p.speed > 1.14 ? 1.46 : p.speed < 0.4 ? 0.78 : 1) *
          (d < 1.36 ? 1.46 : 1)
        : 0.82;
      a.heat = min(1, a.heat + dt * (a.def.sharp ?? 0.92) * rate);
      a.saw = 0.32;
      a.lastSeen = subject;
      if (!keeper && a.heat >= 0.27 && !a.def.courier && a.started) {
        investigate(a, subject, 2.6 + a.heat);
        a.heard = 0;
      }
    } else {
      a.heat = max(0, a.heat - dt * (a.alarm ? 0.77 : 1.08));
      a.saw = max(0, a.saw - dt);
      if (a.heat === 0) a.alarm = false;
      if (
        !keeper &&
        !hush(a) &&
        !a.def.courier &&
        a.heard <= 0 &&
        a.started &&
        d < noise &&
        a.heat < 0.51 &&
        visible(a, p)
      ) {
        investigate(a, point(p), 1.86);
      }
    }
    if (a.interest && a.investigate > 0) {
      a.investigate -= dt;
      a.heard -= dt;
      if (a.heard > 0 || distance(a.pos, a.interest) < 0.46) {
        a.speed = 0;
        turn(a, angle(a.pos, a.interest) + (!looked && a.heard <= 0 ? 0.38 * sin(age * 2.7) : 0), dt);
      } else walk(a, a.interest, a.alarm ? 1.51 : 1.25, dt, 0.4);
    } else {
      if (a.interest) {
        a.interest = null;
        a.goal = null;
        a.wait = 0;
        if (a.def.path.length === 1) a.moving = true;
      }
      if (a.moving && a.def.path.length === 1) {
        if (walk(a, a.def.at, 1.28, dt)) a.moving = false;
      } else patrol(a, dt);
    }
    if (a.heat < 1 || a.alarm) return false;
    a.alarm = true;
    a.pursuit = 0;
    return true;
  }
  function hold(a) {
    a.stop = !a.stop;
    a.lastSeen = null;
    a.goal = null;
    return message(
      a.def.name,
      a.stop ? 'A paw pressed flat. I’ll wait.' : 'A paw in the air. I’m with you.',
      1.74,
    );
  }
  function buddy(a, p, dt) {
    if (a.retreat) {
      if (walk(a, a.def.at, 1.45, dt, 0.18)) {
        a.retreat = false;
        a.stop = true;
      }
      return;
    }
    const d = distTo(p, a),
      connected = d < (a.def.reach ?? 4.8) && visible(a, p);
    if (!a.stop && connected) {
      a.lastSeen = point(p);
    }
    if (a.stop || !a.lastSeen) {
      a.speed = 0;
      if (connected) turn(a, angle(a.pos, point(p)), dt);
      return;
    }
    if (walk(a, a.lastSeen, a.def.pace ?? 1.36, dt, connected ? (a.def.gap ?? 0.64) : 0.16)) {
      if (connected) turn(a, angle(a.pos, point(p)), dt);
      else a.lastSeen = null;
    }
  }
  function glance(a, p, dt) {
    if (a.moving) {
      if (walk(a, a.def.at, 1.21, dt)) a.moving = false;
    } else if (distTo(p, a) < 3.8 && visible(a, p)) {
      // Step out from behind the cat’s silhouette when a visitor stops
      // in the aisle. Rats on furniture stay on their perch.
      if (!a.def.at[2] && distTo(p, a) < 1.8 && p.yaw != null) {
        const dx = cos(p.yaw),
          dz = -sin(p.yaw);
        const side = dx * (a.pos[0] - p.pos.x) + dz * (a.pos[1] - p.pos.z);
        if (abs(side) < 0.345) {
          const step = Math.sign(side || 1) * min(0.345 - abs(side), dt * 0.51);
          const next = [a.pos[0] + step * dx, a.pos[1] + step * dz];
          if (distance(next, a.def.at) < 0.45 && nav.clear(a.pos, next)) {
            a.pos = next;
            a.speed = abs(step) / max(dt, 0.0001);
          }
        } else a.speed = 0;
      } else a.speed = 0;
      turn(a, angle(a.pos, point(p)), dt);
    } else if (distance(a.pos, a.def.at) > 0.09) walk(a, a.def.at, 0.64, dt);
    else {
      a.speed = 0;
      turn(a, (a.def.yaw ?? 0) + 0.14 * sin(1.5 * age + a.pos[1]), dt);
    }
  }
  function actorBy(name) {
    return byName[name];
  }
  function closeEnough(name, a, d) {
    const b = byName[name];
    return b && distance(a.pos, b.pos) <= d && clearView(a.pos, a.y + height(a.def), b.pos, b.y + 0.103);
  }
  function inRange(a, p) {
    const { role, range } = a.def;
    const maxGround = role ? 0.71 : 0.31;
    return (
      abs(p.pos.y - a.y) < maxGround &&
      distTo(p, a) <
        (range ?? (role === 'friend' ? 1.15 : role === 'watch' ? 0.79 : role === 'escort' ? 0.84 : 0.78)) &&
      visible(a, p)
    );
  }
  function watched() {
    return guards.some((g) => g.sees || g.saw > 0.012 || g.alarm);
  }
  function valid(a, p) {
    const def = a.def;
    if (a.retreat || (def.form && def.form !== p.form)) return false;
    if (def.quiet && watched()) return false;
    if (def.behind && faces(a, point(p)) >= (def.cargo ? -0.23 : -0.04)) return false;
    if (def.posted) {
      const partner = byName[def.posted[0]];
      if (!partner || !partner.stop || partner.retreat || distance(partner.pos, def.posted[1]) > 1.57)
        return false;
    }
    if (
      def.separate &&
      (!closeEnough(def.separate[0], a, def.separate[2]) || closeEnough(def.separate[0], a, def.separate[1]))
    )
      return false;
    if (def.every && !def.every.every((name) => closeEnough(name, a, 1.95) && !byName[name].retreat)) return false;
    if (def.seen && !def.seen.every((name) => byName[name]?.sees)) return false;
    if (def.hidden && def.hidden.some((name) => byName[name]?.sees)) return false;
    if (def.with && (!closeEnough(def.with[0], a, def.with[1]) || byName[def.with[0]].retreat)) return false;
    if (def.away) {
      const [name, radius] = def.away;
      const watcher = byName[name];
      // A narrow umbrella pole can hide a paw. It can't silence the knot.
      if (watcher?.def.bellPost ? distance(watcher.pos, a.pos) <= radius : closeEnough(name, a, radius))
        return false;
    }
    return true;
  }
  function nearest(p) {
    if (!p.onGround || p.resting || p.busy > 0 || p.kick > 0 || script) return null;
    let best = null,
      least = Infinity;
    for (const a of actors) {
      const def = a.def;
      if (
        def.role === 'escort' &&
        ((!a.stop && p.speed > 0.06) ||
          actors.some((post) => (post.def.with || post.def.every) && distTo(p, post) < 1.04))
      )
        continue;
      if (!def.label || !inRange(a, p) || !valid(a, p)) continue;
      const d = distTo(p, a) / (def.priority ?? 1);
      if (d < least) {
        best = a;
        least = d;
      }
    }
    return best;
  }
  function message(voice, detail, duration = 2.1) {
    return { voice, detail, duration };
  }
  function call(p, s) {
    if (script) return;
    const noise = p.form === 'cat' ? 'meow' : 'squeak';
    const radius = p.form === 'cat' ? 9.3 : 6.4;
    const trick = s.habits[noise] >= 2 && s.habits[noise] > s.habits[noise === 'meow' ? 'squeak' : 'meow'] + 1;
    let visitor,
      span = Infinity;
    for (const a of [...escorts, ...guards]) {
      if (hush(a) || a.stop || a.def.neutral || a.def.courier || distTo(p, a) > radius) continue;
      const trail = nav.route(a.pos, point(p));
      if (!trail.length || distance(trail.at(-1), point(p)) > 1.05) continue;
      const n = routeSize(a.pos, trail);
      if (n > radius || n >= span) continue;
      if (!watch(a)) {
        a.lastSeen = point(p);
        a.stop = false;
        continue;
      }
      span = n;
      visitor = a;
    }
    if (!visitor) {
      if (guards.some((g) => g.def.bellPost && !g.def.neutral && distTo(p, g) < 13))
        return message('North Lawn', 'No answer from Picket.');
      return;
    }
    const a = visitor;
    const wary = trick && s.index >= 3 && a.def.adapt !== false;
    const response = wary ? min(2, span * 0.36) : span / 1.25 + 2.6;
    investigate(a, point(p), response, true);
    if (a.def.holdPost) {
      a.goal = null;
      a.seek = 0;
      return { ...message(a.def.name, '“Who’s there?”'), noise };
    }
    if (a.def.bellPost) {
      const nearby = distance(a.def.bellPost, point(p)) < 2.9;
      a.goal = null;
      a.seek = 0;
      // Finish the trip and search the original spot. A direct sighting
      // can still raise red during the search or the delivery.
      a.investigate += nearby ? 0 : 1.2;
      return { ...message(a.def.name, nearby ? '“I’m right here.”' : '“Hang on, I’m coming!”'), noise };
    }
    // With a partner, Rook can hedge an old trick. One checks the sound,
    // one covers the unclaimed post nearest the suspected point of entry.
    if (wary && stage.counter) {
      const other = guards.find((g) => g !== a && !g.def.courier && !hush(g) && !g.alarm);
      const posts = actors.filter((g) => !g.def.role && g.def.label && !g.def.revisit);
      if (other && posts.length) {
        const post = posts.sort((x, y) => distTo(p, x) - distTo(p, y))[0];
        investigate(other, post.pos, 4.51, true);
      }
    }
    const text = wary ? '“Same voice. A little closer this time?”' : 'A pair of ears turns your way.';
    return { ...message(a.def.name, text), noise };
  }
  function play(def) {
    if (!def.play) return;
    const carrier = actors.find((a) => a.def === def);
    if (carrier) script = { owner: carrier, code: def.play, frame: -1, time: 0 };
  }
  function semaphore(dt) {
    const { owner, code } = script;
    script.time += dt;
    const i = Math.floor(script.time / 1.12);
    owner.signal = script.time % 1.12 < 0.96 ? code[i] : null;
    if (i >= code.length) {
      owner.signal = null;
      script = null;
      return;
    }
    if (script.frame === i) return;
    script.frame = i;
    return { ...message(owner.def.name + ' signs', names[code[i]], 1.08), wood: true };
  }
  function observe(a, p) {
    const d = distTo(p, a),
      def = a.def;
    const trail = stage.trail;
    if (!trail || trail.name !== def.name) {
      a.signal = null;
      return;
    }
    // Record what the player actually saw. A good hiding place
    // halfway round the circuit is as legitimate as its starting line.
    const stamp = trail.stops.find((mark) => atStop(a, mark.stop));
    a.signal = stamp?.crest ?? null;
    if (!stamp || held(trail, stamp.id) || d > (trail.range ?? 3.73) || !visible(a, p)) return;
    if (watched()) return;
    return { mark: stamp.id, of: trail.stops.length, voice: def.name, detail: stamp.detail, duration: 2.74 };
  }
  function update(dt, p, s) {
    const broadcast = script ? semaphore(dt) : null;
    age += dt;
    remember = max(0, remember - dt);
    cool = max(0, cool - dt);
    muted = max(0, muted - dt);
    const before = previous;
    previous = point(p);
    const swap = prevForm && p.form !== prevForm;
    const landing = flying && p.onGround;
    flying = !p.onGround;
    prevForm = p.form;
    const loud = swap ? 2.4 : landing ? 2.1 : p.speed > 1.1 ? 2.95 : p.speed > 0.44 ? 0.9 : 0;
    const noise = loud * (p.form === 'rat' && !swap ? 0.62 : 1);
    let alert, observation;
    for (const a of actors) {
      if (!a.def.role) continue;
      a.arrival = false;
      a.spin = 0;
      a.seek -= dt;
      if (watch(a)) {
        if (guard(a, p, dt, s, noise) && !alert) alert = a;
      } else if (a.def.role === 'escort') buddy(a, p, dt);
      else glance(a, p, dt);
    }
    // A courier protects the item as soon as either guard sees you.
    // Update it after both sight checks, even on an alarm frame.
    let folded = false;
    for (const a of guards) {
      if (!a.def.cargo || !a.def.quiet) continue;
      const exposed = watched();
      folded = exposed && !a.tucked;
      a.tucked = exposed;
    }
    // A missed opportunity does not teleport either side. Break contact,
    // leave the sentry looking in the wrong place and try another route.
    if (stage.disguise && swap && guards.some((a) => a.sees)) {
      return {
        alarm: true,
        back: stage.disguise.back,
        voice: stage.disguise.who,
        detail: '“Two coats, one animal! That signature is void.”',
      };
    }
    if (alert && cool <= 0 && !(stage.warn === false && stage.back == null && !stage.cover)) {
      if (stage.cover && stage.breakaway !== false)
        for (const a of escorts) {
          if (a.def.exempt || a.retreat) continue;
          a.retreat = true;
          a.stop = false;
          a.lastSeen = null;
          a.goal = null;
        }
      const name = alert.def.name;
      const caught = alert.buddy && !alert.sees;
      const detail =
        stage.cover && stage.breakaway !== false
          ? 'Your partner doubles back.'
          : caught
            ? '“There goes your partner.”'
            : stage.back != null
              ? (stage.lost ?? '“I saw the theft. The bell goes back.”')
              : name === R
                ? '“I can describe every whisker.”'
                : '“Witnessed!”';
      cool = 4.5;
      muted = 3.64;
      return { ...message(name, detail, 2.92), alarm: true, back: stage.back };
    }
    for (const a of guards) {
      observation ??= observe(a, p);
      if (a.def.finish && a.arrival && a.station === a.def.path.length - 1) return { act: a.def.finish };
    }
    if (observation) return observation;
    let taps;
    if (stage.exchange) {
      const { sender, reply, station } = stage.exchange;
      const runner = byName[sender],
        sibling = byName[reply];
      // The reply comes from the sill, a little after the first pair.
      // No reply if the courier bolts before finishing his signal.
      const elapsed = !runner.tucked && atStop(runner, station) ? runner.def.pause[station] - runner.wait : -1;
      for (const actor of [runner, sibling]) {
        const reply = actor === sibling;
        const age = elapsed - (reply ? 0.59 : 0);
        if (age >= 0 && actor.tapTime == null && distTo(p, actor) < 5.6 && visible(actor, p))
          taps = { at: actor.pos, reply };
        actor.tapTime = age >= 0 ? age : null;
        actor.signal = age >= 0 ? actor.def.crest : null;
      }
      if (folded && !runner.warned && muted <= 0 && distTo(p, runner) < 4) {
        runner.warned = true;
        muted = 2;
        return message(runner.def.name, 'He tucks the ribbon under his scarf.', 1.8);
      }
    }
    const sash = stage.window;
    if (sash && before && distance(previous, before) < 0.8 && p.form === 'cat') {
      // Use the window’s outward normal. A jump onto the sill, a jump
      // out of the building or moving to a different save won't count.
      for (const w of windows) {
        if (w.room !== sash.room || p.pos.y < w.sill - 0.06 || p.pos.y > w.rail - 0.19) continue;
        const u = (before[0] - w.x) * w.nx + (before[1] - w.z) * w.nz;
        const v = (p.pos.x - w.x) * w.nx + (p.pos.z - w.z) * w.nz;
        const along = (p.pos.x - w.x) * w.nz - (p.pos.z - w.z) * w.nx;
        if (u >= 0 && v < 0 && abs(along) < w.width / 2) return { act: { ...sash.act, fly: true } };
      }
    }
    const trap = stage.crossing;
    if (trap) {
      const runner = byName[trap.name];
      const target = trap.at;
      const d = distance(target, point(p));
      if (
        runner &&
        (!trap.exchange || (byName[stage.exchange.reply].signal && visible(byName[stage.exchange.reply], p))) &&
        distance(runner.pos, target) < (trap.radius ?? 0.5) &&
        d >= (trap.min ?? 1.02) &&
        d <= (trap.max ?? 4.5) &&
        (!trap.quiet || !watched()) &&
        visible(runner, p)
      )
        return { act: trap.act, taps };
    }
    if (taps) return { taps };
    for (const a of actors) {
      if (a.def.pass && p.onGround && !p.busy && inRange(a, p) && valid(a, p)) return { act: a.def };
    }
    if (swap && guards.some((a) => distTo(p, a) < 5.5)) {
      remember = 2.6;
      return { changed: true };
    }
    if (broadcast) return broadcast;
    if (muted <= 0 && !script && guards.length) {
      const officer = guards.find((a) => a.heat >= 0.31 && a.heat < 1);
      if (officer && stage.warn !== false && (s.spotted === 0 || remember > 0)) {
        muted = 7.2;
        return message(
          officer.def.name,
          remember > 0 ? '“A second set of tracks.”' : 'A pennant starts to rise.',
          1.68,
        );
      }
    }
  }
  return {
    deploy,
    update,
    hold,
    nearest,
    actorBy,
    call,
    play,
    watched,
    inRange,
    get actors() {
      return actors;
    },
    get signaling() {
      return !!script;
    },
  };
}

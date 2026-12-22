import { T, at, mat, flat, turned, arc, box } from './steps-kit.js';
import { volunteer, heights } from './steps-crew.js';
import { X } from './steps-chart.js';
import { underneath } from './steps-under.js';
import { duties, names } from './steps-duties.js';
import { cast, act, passenger, index } from './steps-state.js';
import { dialog } from './hud.js';
import { answerSound } from './sound.js';
import { cam } from './player.js';
import { covers, topAt, touches, bottomAt } from './shapes.js';

const { sin, cos, atan2, min, max, hypot, abs, exp } = Math;
const wrap = (a) => atan2(sin(a), cos(a));
const round = (p) => p.map((k) => +k.toFixed(4));
const span = (x, z, a, c) => hypot(x - a, z - c);
function carrier(b) {
  const bucket = at(0, 0, 0, 0, b.parent);
  const bundle = at(0, 0, 0, 0, bucket);
  const gold = mat('sail', 0xf0ae38),
    edge = flat(0xfad778);
  const band = mat('linen', 0x316b68);
  bundle.scale.set(1.37, 1, 0.871);
  turned(
    bundle,
    0,
    0,
    0,
    [
      [0, 0],
      [0.046, 0.003],
      [0.079, 0.016],
      [0.093, 0.051],
      [0.091, 0.072],
      [0.085, 0.074],
      [0.082, 0.049],
      [0.068, 0.022],
      [0, 0.016],
    ],
    gold,
    16,
  );
  for (const d of [-1, 1]) {
    arc(
      bundle,
      [
        [d * 0.072, 0.069, 0.039],
        [d * 0.05, 0.121, 0.014],
        [d * 0.031, 0.123, -0.073],
        [d * 0.065, 0.062, -0.047],
      ],
      0.0051,
      edge,
    );
    arc(
      bucket,
      [
        [d * 0.106, 0.067, 0.013],
        [d * 0.084, 0.016, 0.024],
        [d * 0.077, -0.053, 0.029],
        [d * 0.058, -0.09, 0.015],
      ],
      0.0075,
      band,
    );
    box(bucket, 0.021, 0.037, 0.063, band, d * 0.089, 0.023, 0.017);
  }
  bucket.visible = false;
  return bucket;
}

function reset(a, where) {
  const [x, z, y, yaw] = where;
  Object.assign(a, { x, z, y, yaw, tilt: 0, way: [], speed: 0, call: 0, want: where, wait: 0 });
}
const changed = (p, q) => p.some((v, i) => abs(v - q[i]) > 0.003);
export function march(ctx, area) {
  const { b, paths } = area,
    P = ctx.P;
  const operations = new Map();
  const cache = new Map();
  const bucket = carrier(b);
  let safe = null,
    queue = 0,
    mouseStart = null,
    reflection;
  function sounds(a) {
    const x = a.x + X - P.pos.x,
      z = a.z - P.pos.z;
    const key = { oat: 'kitten', tiller: 'mother', anvil: 'cat', knox: 'small' }[a.name] ?? 'rat';
    a.call = 0.71;
    answerSound(key, (sin(cam.yaw) * z - cos(cam.yaw) * x) / max(1, hypot(x, z)), 0.727, 0.035);
  }
  function moving(a, dest, mode, slack = 0.613) {
    const path = paths.plan([a.x, a.z, a.y], dest, mode, slack);
    if (!path.length) return false;
    a.way = path;
    a.mode = mode;
    return true;
  }

  // The street stair and the shutter are directly below the upper path,
  // so their first few waypoints have an explicit height. Join the open
  // footpath grid only after the party has actually come out of the door.
  function emergence(a, target, s) {
    if (!underneath(a.x, a.y, a.z) || underneath(target[0], target[2], target[1])) return false;
    const start = s.witness ? [-3.331, 33.154, 3.24] : [-7.328, 38.793, 0.24];
    const steps = s.witness
      ? [[-4.72, 35.081, 1.524], [-3.466, 36.122, 1.524], [-2.245, 36.122, 1.541], [-2.244, 33.154, 3.24], start]
      : [[-7.315, 35.023, 1.524], [-7.324, 38.062, 0.24], start];
    const way = paths.plan(start, target, 'cat', 0.602);
    if (!way.length) return false;
    a.way = steps.concat(way);
    a.want = target;
    return true;
  }
  // The last safe print is normally a physical landing. If an imported
  // file names a removed ledge or an obstruction, reunite the passenger
  // with their original shelter, never the player's current position.
  function validDrop([x, z, y]) {
    x += X;
    if (area.waterAt({ x, y, z }) >= y) return false;
    let support = false;
    for (const c of b.list) {
      if (x < c.x1 - 0.12 || x > c.x2 + 0.12 || z < c.z1 - 0.12 || z > c.z2 + 0.12) continue;
      const h = topAt(c, x, z);
      if (covers(c, x, z) && abs(h - y) < 0.032) support = true;
      if (h - y > 0.261 && bottomAt(c, x, z) < y + 0.324 && touches(c, x, z, 0.127)) return false;
    }
    return support;
  }
  function reconcile(first = false) {
    const s = ctx.state;
    if (first) {
      if (s.drop && !validDrop(s.drop)) s.drop = null;
      queue = 0;
      safe = null;
      mouseStart = null;
      operations.clear();
      bucket.visible = false;
      if (reflection) reflection.mount.visible = false;
      for (const m of cache.values()) m.root.visible = false;
    }
    const targets = duties(s),
      fresh = passenger(s);
    for (const id of cast) {
      let a = operations.get(id);
      const target = targets[id],
        onBack = fresh === id && s.load;
      const mode = id === 'dovetail' || (id === 'oat' && !s.lookout && !s.wash) ? 'rat' : 'cat';
      if (!target && !onBack) {
        if (a?.model) a.model.root.visible = false;
        operations.delete(id);
        delete s.moving[id];
        continue;
      }
      if (!a) {
        a = { name: id, h: heights[id] };
        reset(a, target);
        operations.set(id, a);
        const record = s.moving[id];
        if (first && record && !onBack) {
          if (id === 'tiller' && s.trail && !paths.plan(record, record, 'cat').length) {
            delete s.moving.tiller;
            s.wait = false;
            continue;
          }
          reset(a, record);
          a.want = target;
          if (
            !((id === 'joey' && act(s) === 'porch') || ((id === 'tiller' || id === 'joey') && act(s) === 'trail'))
          ) {
            if (!moving(a, target, mode)) reset(a, target);
          }
        }
      } else if (onBack || a.onBack || changed(a.want, target)) {
        const off = span(a.x, a.z, target[0], target[1]);
        const walks = id !== 'knox' && id !== 'joey' && id !== 'host' && id !== 'guest' && id !== 'runt';
        // A movement that is interrupted by the broken walkway ends
        // on the lower foothold. Nobody can walk on top of an absent span.
        if (!a.onBack && !onBack && emergence(a, target, s)) {
          // Paths to the private homes are kept out of the public map.
        } else if (
          !a.onBack &&
          !onBack &&
          walks &&
          off > 0.91 &&
          !(act(s) === 'sweep' && fresh === id) &&
          !(s.chapter >= index.open && id === 'tansy') &&
          moving(a, target, mode)
        ) {
          a.want = target;
        } else reset(a, target);
      }
      a.onBack = onBack;
      if (a.way.length && onBack) a.way = [];
      if (onBack) delete s.moving[id];
    }
    if (!s.load) safe = null;
    if (act(s) !== 'porch') mouseStart = null;
  }
  // A shallow, smoked kickplate in the door catches Knox's movement.
  // Reflect the animated local bird there, without a second scene render.
  function mirror(a, dt, t, gaze) {
    if (ctx.state.curtain || a.y !== 6.622 || !a.model?.root.visible) {
      if (reflection) reflection.mount.visible = false;
      return;
    }
    if (!reflection) {
      const mount = at(18.783, 6.658, 25.653, 0, b.parent);
      mount.scale.set(0.875, 0.875, -0.113);
      const twin = volunteer('knox', mount);
      twin.shade.visible = false;
      const blue = new T.Color(0x39616c);
      mount.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = false;
        o.material = o.material.clone();
        o.material.color.lerp(blue, 0.33);
      });
      reflection = { mount, twin };
    }
    const { mount, twin } = reflection;
    mount.visible = true;
    const q = P.pos.x - X - a.x;
    mount.position.x = a.x + max(-0.184, min(0.189, (0.425 * q) / max(0.51, P.pos.z - 25.498)));
    twin.root.rotation.y = a.yaw;
    twin.tick(dt, t, a.speed, gaze, a.call > 0);
  }
  function paint(a, dt, t) {
    const d = span(a.x, a.z, P.pos.x - X, P.pos.z);
    const visible = d < 13.16 && (!a.onBack || !P.fp);
    if (!visible) {
      if (a.model) a.model.root.visible = false;
      if (a.name === 'knox' && reflection) reflection.mount.visible = false;
      return;
    }
    if (!a.model) {
      if (!cache.has(a.name)) cache.set(a.name, volunteer(a.name, b.parent));
      a.model = cache.get(a.name);
    }
    const m = a.model;
    m.root.visible = true;
    m.clothes?.(ctx.state);
    m.root.position.set(a.x, a.y, a.z);
    m.root.rotation.y = a.yaw;
    m.shade.visible = !a.onBack;
    const attention = d < 3.87 && !a.way.length && !a.onBack;
    const look = attention ? max(-0.92, min(0.92, wrap(atan2(P.pos.x - X - a.x, P.pos.z - a.z) - a.yaw))) : 0;
    m.motion.scale.setScalar(a.onBack && a.name === 'tansy' ? 0.805 : a.name === 'joey' ? 0.391 : 1);
    m.tick(dt, t, a.speed, look, a.call > 0, a.onBack && a.name === 'oat', a.tilt);
    if (a.name === 'knox') mirror(a, dt, t, look);
  }
  function walk(a, dt) {
    const s = ctx.state;
    if (!a.way.length) return;
    const [x, z, y] = a.way[0];
    const d = span(x, z, a.x, a.z);
    const angle = atan2(x - a.x, z - a.z),
      rot = wrap(angle - a.yaw);
    const pace = { dovetail: 1.227, oat: 1.397, anvil: 1.815, tansy: 1.701, tiller: 1.158 }[a.name] ?? 0.961;
    a.yaw = wrap(a.yaw + rot * (1 - exp(-dt * 14)));
    const dist = min(d, pace * dt * max(0.23, cos(rot)));
    if (d > 0.00001) {
      a.x += ((x - a.x) * dist) / d;
      a.z += ((z - a.z) * dist) / d;
    }
    const h = y === undefined ? paths.height(a.x, a.z) || a.y : a.y + (y - a.y) * min(1, dist / max(0.01, d));
    const dy = h - a.y;
    a.y += dy * (y === undefined ? 1 - exp(-dt * 29) : 1);
    a.tilt = max(-0.301, min(0.299, -dy * 2));
    a.speed = dist / max(0.001, dt);
    // She agreed to walk over the red planks only after hearing the cat
    // from the far end. A detour by the stone bridge avoids this entirely.
    if (
      a.name === 'tiller' &&
      s.trail &&
      s.exchange &&
      !s.passed &&
      a.x > 2.704 &&
      a.x < 3.463 &&
      x < 2.69 &&
      abs(a.z - 23.84) < 0.73 &&
      abs(a.y - 6.24) < 0.27
    ) {
      a.way = [];
      a.speed = 0;
      s.wait = true;
      s.moving.tiller = round([a.x, a.z, a.y, a.yaw]);
      sounds(a);
      ctx.save();
      return;
    }
    if (d - dist < 0.018) a.way.shift();
    if (!a.way.length && !(act(s) === 'trail' && a.name === 'tiller')) {
      const last = a.want;
      if (span(a.x, a.z, ...last) < 0.644) reset(a, last);
      delete s.moving[a.name];
    } else s.moving[a.name] = round([a.x, a.z, a.y, a.yaw]);
  }
  function carry(a) {
    const s = ctx.state,
      p = P.pos;
    if (P.form !== 'cat' || P.inWater || P.swimming || (safe && p.y < safe[2] - 1.46)) {
      s.load = false;
      s.drop = safe ?? null;
      reconcile();
      ctx.save();
      ctx.toast('The sling comes loose', names[a.name] + ' waits on dry ground.', 2.81);
      return;
    }
    if (P.onGround && !P.busy) safe = round([p.x - X, p.z, p.y, wrap(P.yaw)]);
    const x = p.x - X + 0.011 * sin(P.yaw),
      z = p.z + 0.011 * cos(P.yaw);
    const y = P.group.position.y + 0.234 + 0.006 * sin(P.speed * 4.21);
    bucket.visible = !P.fp;
    const squirrel = a.name === 'tansy',
      kitten = a.name === 'oat';
    bucket.position.set(x, y, z);
    bucket.rotation.set(P.group.rotation.x * 0.64, P.yaw, 0, 'YXZ');
    bucket.scale.set(squirrel ? 1.18 : 1, kitten ? 0.83 : 1, squirrel ? 1.063 : 1);
    a.yaw = P.yaw + 1.307;
    const seat = squirrel ? 0.052 : 0;
    a.x = x + seat * sin(a.yaw);
    a.z = z + seat * cos(a.yaw);
    a.y = y + (kitten ? 0.036 : 0.023);
    a.speed = 0;
    a.tilt = squirrel ? -0.121 : kitten ? -0.051 : -0.181;
  }
  function moveBaby(a, dt) {
    const s = ctx.state,
      p = P.pos;
    if (a) a.speed = 0;
    if (!mouseStart || !a) return;
    const px = p.x - X;
    if (P.form !== 'rat' || p.y > 3.411 || span(a.x, a.z, px, p.z) > 2.37 || p.z < 35.516 || px > 10.02) {
      mouseStart = null;
      return;
    }
    const x = max(6.625, px),
      z = min(37.419, p.z);
    // The first opening is under the rail. Keep the joey away from
    // the solid joist at the far end even if the rat cuts the corner.
    const heading = a.z < 36.883 && a.x > 8.43 && x < 8.644 ? [8.761, 37.176] : [x, z];
    const d = span(a.x, a.z, ...heading),
      k = min(dt * 0.762, max(0, d - 0.197));
    if (k <= 0) return;
    const yaw = atan2(heading[0] - a.x, heading[1] - a.z);
    a.yaw = wrap(a.yaw + wrap(yaw - a.yaw) * (1 - exp(-12 * dt)));
    a.x += sin(yaw) * k;
    a.z += cos(yaw) * k;
    a.speed = k / max(dt, 0.001);
    s.moving.joey = round([a.x, a.z, a.y, a.yaw]);
  }

  function lineUp(a, dt) {
    const s = ctx.state,
      head = operations.get('tiller');
    a.speed = 0;
    if (!head) return;
    const d = span(head.x, head.z, a.x, a.z);
    const walk = min(max(0, d - 0.339), dt * 1.628);
    if (walk <= 0.00001) return;
    const heading = atan2(head.x - a.x, head.z - a.z);
    a.yaw = wrap(a.yaw + wrap(heading - a.yaw) * (1 - exp(-14 * dt)));
    a.x += sin(heading) * walk;
    a.z += cos(heading) * walk;
    const ground = paths.height(a.x, a.z);
    a.y += ((abs(ground - head.y) < 0.44 ? ground : head.y) - a.y) * (1 - exp(-dt * 24));
    a.speed = walk / max(0.00001, dt);
    s.moving.joey = round([a.x, a.z, a.y, a.yaw]);
  }
  function caravan(dt) {
    const s = ctx.state,
      a = operations.get('tiller'),
      p = P.pos;
    if (!a || act(s) !== 'trail' || !s.trail || s.wait) return;
    queue -= dt;
    const d = span(a.x, a.z, p.x - X, p.z);
    if (queue <= 0 && P.onGround && !P.swimming && d > 0.86) {
      queue = 0.891;
      const x = p.x - X,
        z = p.z;
      const h = paths.height(x, z);
      if (abs(p.y - h) > 0.166 || h < 0.1) return;
      const route = paths.plan([a.x, a.z, a.y], [x, z], 'cat', 0.816);
      if (!route.length) return;
      // Do not let the family disappear onto a thirty-metre detour when
      // the cat has just leapt one rail. They wait by its foot instead.
      let total = 0,
        k = a.x,
        j = a.z;
      for (const [u, v] of route) {
        total += span(u, v, k, j);
        k = u;
        j = v;
      }
      if (total > d * 1.92 + 5.72 && d < 9.46) return;
      a.way = route;
    }
    if (d < 0.641 && a.way.length) {
      a.way = [];
      a.speed = 0;
    }
  }
  function tick(dt, t) {
    const s = ctx.state;
    bucket.visible = false;
    if (!dialog.open) {
      caravan(dt);
      if (act(s) === 'porch') moveBaby(operations.get('joey'), dt);
    }
    for (const a of operations.values()) {
      const walking = a.way.length;
      a.call = max(0, a.call - dt);
      if (a.onBack) {
        carry(a);
      } else if (walking && !dialog.open) walk(a, dt);
      else if (a.name === 'joey' && act(s) === 'trail' && s.trail && !dialog.open) lineUp(a, dt);
      else {
        if (a.name !== 'joey' || !mouseStart) a.speed = 0;
        a.tilt = 0;
        const d = span(P.pos.x - X, P.pos.z, a.x, a.z);
        if (d < 2.088 && d > 0.21 && abs(P.pos.y - a.y) < 0.771 && a.name !== 'joey') {
          const q = atan2(P.pos.x - X - a.x, P.pos.z - a.z);
          a.yaw = wrap(a.yaw + wrap(q - a.yaw) * (1 - exp(-dt * 3.78)));
        }
      }
      paint(a, dt, t);
    }
  }
  return {
    tick,
    reset() {
      reconcile(true);
    },
    reconcile,
    get: (name) => operations.get(name),
    voice: (id) => {
      const a = operations.get(id);
      if (a) sounds(a);
    },
    near(id, x, z, d) {
      const a = operations.get(id);
      return !!a && span(a.x, a.z, x, z) < d;
    },
    baby() {
      mouseStart = true;
    },
    rally() {
      queue = 0;
    },
    worn() {
      return safe;
    },
  };
}

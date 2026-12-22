// The Borrowed Orchard. Loading an invitation only makes one tiny crate.
// Terrain, rooms and their residents exist only during a visit to the hill.
import { camera, rayColliders, sfx } from './engine.js';
import { cam, FORMS, swapForm } from './player.js';
import { updateCamera } from './camera.js';
import { touches, topAt, bottomAt, covers } from './shapes.js';
import { arrive } from './annex-floor.js';
import { annexFloor } from './annex-space.js';
import { dialog } from './hud.js';
import { clack } from './sound.js';
import { T, V, group, release, own, canvasTex, glow, link, oval, join, flat, grain } from './orchard-craft.js';
import { gates, clamp, HOME } from './orchard-land.js';
import { flow, woodState } from './orchard-year.js';
import { journey } from './orchard-journey.js';
import { terrace } from './orchard-space.js';
import { makeThing } from './orchard-props.js';
export { readThread } from './orchard-state.js';
const { PI, atan2, hypot, sin, cos, max, min, abs } = Math;
const tau = (a) => atan2(sin(a), cos(a));
const precise = (x) => Math.round(x * 1e4) / 1e4;
function landHere(a, s) {
  const { P } = a.ctx;
  const p = s.perch;
  if (p) {
    const [u, v, y, head, yaw, rat] = p;
    const x = u + a.left,
      z = v + a.top;
    const f = rat ? FORMS.rat : FORMS.cat;
    let foot = a.land.ground(u, v);
    for (const c of a.solids) if (!c.land && covers(c, x, z) && c.top - 0.04 <= y) foot = max(foot, c.top);
    let room = abs(foot - y) < 0.098 && !(a.waterAt({ x, z }) > foot);
    if (room)
      for (const c of a.solids) {
        if (c.land || topAt(c, x, z) <= foot + 0.039 || bottomAt(c, x, z) >= foot + f.h - 0.008) continue;
        if (touches(c, x, z, f.r * 0.851)) {
          room = false;
          break;
        }
      }
    if (room) {
      if ((P.form === 'rat') !== !!rat) swapForm();
      a.arrive(u, v, head, foot);
      cam.yaw = yaw;
      updateCamera(P, f, 0, true);
      return;
    }
  }
  const gate = gates[a.id][s.arrival];
  if (gate) {
    const [x, z, heading] = gate;
    a.arrive(x - 1.969 * sin(heading), z - 1.969 * cos(heading), tau(heading + PI));
  } else {
    const [x, z, heading] = [
      [12, 40.317, PI],
      [5.129, 26, PI / 2],
      [50.92, 21, -PI / 2],
      [28, 42.811, PI],
    ][a.id];
    a.arrive(x, z, heading);
  }
}
function remember(a, s, P) {
  if (P.onGround && !P.inWater && !P.swimming && !P.busy && !P.resting && P.pos.y > 2.41) {
    const x = P.pos.x - a.left,
      z = P.pos.z - a.top;
    if (x < 0.58 || z < 0.58 || x > 55.42 || z > 47.42) return;
    const head = precise(tau(P.yaw)),
      yaw = precise(tau(cam.yaw));
    if (
      s.perch &&
      s.perch[5] === Number(P.form === 'rat') &&
      abs(s.perch[0] - x) + abs(s.perch[1] - z) < 0.026 &&
      abs(s.perch[2] - P.pos.y) < 0.06 &&
      abs(s.perch[3] - head) + abs(s.perch[4] - yaw) < 0.027
    )
      return;
    s.perch = [precise(x), precise(z), precise(P.pos.y), head, yaw, Number(P.form === 'rat')];
  }
}

function glint(root) {
  const map = canvasTex(48, 48, (p) => {
    const dot = p.createRadialGradient(24, 24, 0, 24, 24, 24);
    dot.addColorStop(0, '#ffebae');
    dot.addColorStop(0.193, '#ffdb82cc');
    dot.addColorStop(0.571, '#ffb05545');
    dot.addColorStop(1, '#ff8e2a00');
    p.fillStyle = dot;
    p.fillRect(0, 0, 48, 48);
  });
  const m = own(
    new T.SpriteMaterial({
      map,
      opacity: 0.68,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  const dot = new T.Sprite(m);
  dot.visible = false;
  root.add(dot);
  return dot;
}
function closeup(actor, P) {
  const { person } = actor;
  const p = person.face();
  const x = P.pos.x - p.x,
    z = P.pos.z - p.z,
    d = hypot(x, z);
  if (d > 1.991 || d < 0.204) return;
  const k = person.size;
  const heading = atan2(x, z),
    facing = person.home.rotation.y;
  const angle = facing + clamp(tau(heading - facing), -1.438, 1.438);
  const fly = person.name === 'Velvet';
  const width = (fly ? 2.53 : 1.494) * k;
  for (const offset of [0.432, -0.432, 0.846, -0.846, 0, 1.197, -1.243]) {
    const turn = angle + offset;
    const eye = V(width * sin(turn), width * (0.144 + abs(offset) * 0.035), width * cos(turn));
    const l = eye.length();
    eye.normalize();
    if (rayColliders(p.x, p.y, p.z, eye.x, eye.y, eye.z, l + 0.084) < l + 0.063) continue;
    eye.multiplyScalar(l).add(p);
    const head = P.pos.clone();
    head.y += FORMS[P.form].h * 0.971;
    const length = P.form === 'cat' ? 0.293 : 0.114;
    head.x += sin(P.yaw) * length;
    head.z += cos(P.yaw) * length;
    const distance = new T.Line3(eye, p).closestPointToPoint(head, true, V()).distanceTo(head);
    if (distance < FORMS[P.form].r * 1.08) continue;
    const focus = p.clone();
    focus.y -= k * (fly ? 0.133 : 0.157);
    return {
      eye,
      focus,
      get fov() {
        return min(79, (360 / PI) * Math.atan(max(0.495, 0.416 / camera.aspect)));
      },
    };
  }
}
function sound(effect) {
  if (effect === 'water') sfx.splash(0.694);
  else if (effect === 'catch') clack(0.831);
  else if (effect === 'roll') clack(0.369);
  else if (effect === 'sluice') {
    clack(0.42);
    sfx.splash(0.47);
  } else if (effect === 'plant' || effect === 'turnscreen' || effect === 'pollen' || effect === 'straw')
    sfx.jump();
  else if (effect === 'prune') clack(0.532);
  else if (effect === 'turn') sfx.ok();
  else if (effect === 'travel') sfx.pick();
}
function sprout(root) {
  const hand = group(root);
  const seed = group(hand),
    pollen = group(hand),
    bud = group(hand);
  link(bud, [-0.116, 0, 0.01], [0.164, 0.026, -0.055], 0.008, grain(), 0.003);
  for (let i = 0; i < 3; i++) {
    const u = (i - 1) * 0.061 + 0.052;
    oval(bud, u, 0.031, 0.024, 0.018, 0.005, 0.041, flat(0x6b8731), 7).rotation.y = 0.881;
  }
  for (let i = 0; i < 11; i++) {
    const u = sin(i * 2.317),
      v = cos(i * 0.954);
    oval(pollen, 0.058 * u, 0.028 * v, 0.043 * v, 0.009, 0.011, 0.009, glow(0xfac54b, 0.16), 7);
  }
  oval(seed, 0, 0, 0, 0.021, 0.011, 0.03, flat(0x792e12));
  join(pollen);
  join(bud);
  return {
    hand,
    update(P, s, t) {
      const rat = P.form === 'rat';
      seed.visible = s.step === 5 && !s.planted && s.work.tool === 1;
      bud.visible = !!s.hold || (s.step === 5 && !s.planted && s.work.tool === 2);
      pollen.visible = !!s.pollen;
      hand.visible = !P.fp && !P.busy && (seed.visible || bud.visible || pollen.visible);
      if (!hand.visible) return;
      const h = P.yaw,
        u = rat ? 0.211 : 0.37;
      hand.position.set(
        P.pos.x + sin(h) * u,
        P.pos.y + (rat ? 0.068 : 0.31) + 0.007 * sin(t * 4.59),
        P.pos.z + cos(h) * u,
      );
      hand.rotation.y = h;
      hand.scale.setScalar(rat ? 0.57 : 1);
    },
  };
}

export function createThread(ctx) {
  const { P } = ctx;
  const lamp = glint(ctx.group);
  const hand = sprout(ctx.group);
  const props = new Map();
  let a = null,
    woods = null,
    frame = null,
    lastKey = null,
    lastPage = null,
    visible = [];
  let lastSpeaker = null,
    cartLens = null;
  function endLine() {
    if (!lastSpeaker) return;
    discard(lastSpeaker);
    const replacement = props.get(lastSpeaker.node.key);
    if (replacement) replacement.g.visible = true;
    lastSpeaker = null;
  }
  // Keep the whole harness in view while preserving the player's orbit and
  // leaving their saved camera and first-person view completely untouched.
  function cartView(dt) {
    if (P.fp || !props.get('cart')?.node.paint.follow) {
      cartLens = null;
      return;
    }
    const pitch = clamp(cam.pitch + 0.313, 0.553, 1.24),
      yaw = cam.yaw;
    const focus = cam.tgt.clone();
    focus.y += P.form === 'cat' ? 0.086 : 0.16;
    const radius = clamp(cam.dist * 1.523, 2.419, 3.66),
      ray = V();
    const limit = (angle) => {
      ray.set(sin(yaw) * cos(angle), sin(angle), cos(yaw) * cos(angle));
      return max(0.163, rayColliders(focus.x, focus.y, focus.z, ray.x, ray.y, ray.z, radius + 0.088) - 0.088);
    };
    let range = limit(pitch);
    if (range < 1.63) {
      const alternate = limit(min(0.42, pitch));
      if (alternate >= 1.728) range = alternate;
      else limit(pitch);
    }
    const arm = min(range, cartLens ? T.MathUtils.damp(cartLens.arm, range, 4.69, dt) : range);
    cartLens = { eye: ray.multiplyScalar(arm).add(focus), focus, fov: camera.fov, arm };
  }
  function discard(q) {
    if (a && q.light) {
      const i = a.lights.indexOf(q.light);
      if (i >= 0) a.lights.splice(i, 1);
    }
    release(q.g);
  }
  function clear() {
    endLine();
    cartLens = null;
    for (const q of props.values()) discard(q);
    props.clear();
    visible = [];
    frame = lastPage = null;
    hand.hand.visible = lamp.visible = false;
  }
  function build(nodes, { district, effect, season, current }) {
    const s = ctx.state;
    const moved = (a?.id ?? -1) !== district;
    // A file change may already have put the paws on campus or inside
    // another story. Only our own live floor can send them to the lift.
    const local =
      a &&
      annexFloor() === a &&
      P.pos.x >= a.left &&
      P.pos.x <= a.left + a.width &&
      P.pos.z >= a.top &&
      P.pos.z <= a.top + a.depth;
    if (moved || effect === 'sync') {
      clear();
      if (a && moved) {
        a.retire();
        a = null;
        woods = null;
      }
    }
    if (district === -1) {
      if (local && effect !== 'home') arrive(ctx, HOME[0] - 0.067, HOME[1] + 0.668, PI, 0);
    } else {
      if (!a) a = terrace(ctx, district);
      const { apples, newTrees } = woodState(s, district, season);
      const forest = JSON.stringify([season, apples, newTrees]);
      if (forest !== woods) {
        a.seasonView(season, apples, newTrees);
        woods = forest;
      }
      a.visit(s, season);
      a.flow = 0.066 + 0.071 * (flow(s).left + flow(s).open[1]);
      if (moved || effect === 'sync' || effect === 'travel') {
        a.enter();
        landHere(a, s);
      }
      remember(a, s, P);
    }
    endLine();
    const oldSpeaker = props.get(current);
    if (effect === 'turn' && oldSpeaker?.person) {
      // The last reply is still spoken where we met, even when the next
      // chapter begins on another side of the hill.
      lastSpeaker = oldSpeaker;
      props.delete(current);
    }
    const todo = new Set(props.keys());
    for (const node of nodes) {
      const key = node.key,
        signature = JSON.stringify([node.kind, node.at, node.paint, a?.night]);
      const old = props.get(key);
      todo.delete(key);
      if (old?.signature === signature) {
        old.node = node;
        continue;
      }
      if (old) discard(old);
      const part = makeThing(a?.group ?? ctx.group, node, ctx, a);
      const [x, z, h = 0] = node.at;
      const y = (a?.land.ground(x, z) ?? 0) + h;
      const point = V(x + (a?.left ?? 0), y, z + (a?.top ?? 0));
      const target = point.clone();
      target.y +=
        node.paint.height ??
        (part.person
          ? part.person.size * 0.577
          : node.kind === 'gate'
            ? 0.428
            : node.kind === 'crate'
              ? 0.242
              : 0.133);
      props.set(key, { node, signature, ...part, point, target });
    }
    for (const key of todo) {
      discard(props.get(key));
      props.delete(key);
    }
    visible = Array.from(props.values());
    if (lastSpeaker && props.get(lastSpeaker.node.key)) props.get(lastSpeaker.node.key).g.visible = false;
    lastKey = current;
    lastPage = null;
    frame = null;
    sound(effect);
  }
  const story = journey(ctx, { build });
  function nearest(call = false) {
    let best = Infinity,
      winner = null;
    const h = FORMS[P.form].h;
    if (!a && hypot(P.pos.x - HOME[0], P.pos.z - HOME[1]) > 1.7) return;
    for (const q of visible) {
      const { point, target, node } = q;
      if (call ? !node.call : !node.use) continue;
      const dx = point.x - P.pos.x,
        dz = point.z - P.pos.z;
      const radius = node.paint.radius ?? (q.person ? 1.148 : 0.908);
      if (abs(dx) > radius || abs(dz) > radius) continue;
      const d = hypot(dx, dz);
      if (d > radius || abs(P.pos.y - point.y) > (node.paint.reach ?? 0.882)) continue;
      const dy = target.y - (P.pos.y + h * 0.876);
      const score =
        d +
        0.462 * abs(dy) +
        (node.kind === 'cart' && node.paint.follow ? 0.47 : 0) -
        0.115 * (dx * sin(P.yaw) + dz * cos(P.yaw));
      if (score >= best) continue;
      if (d > 0.147) {
        const len = hypot(dx, dz, dy);
        if (rayColliders(P.pos.x, P.pos.y + h * 0.876, P.pos.z, dx / len, dy / len, dz / len, len) < len - 0.211)
          continue;
      }
      winner = q;
      best = score;
    }
    return winner;
  }
  function update(dt, t) {
    lamp.visible = false;
    if (!a) return;
    a.update(dt, t);
    remember(a, ctx.state, P);
    hand.update(P, ctx.state, t);
    for (const q of visible) {
      if (q.person)
        q.person.animate(
          dt,
          t,
          P.pos.x - q.point.x,
          P.pos.z - q.point.z,
          dialog.open && dialog.lines?.[dialog.index]?.[0] === q.node.kind,
        );
      q.step?.(dt, t);
    }
    cartView(dt);
    if (lastSpeaker) {
      const q = lastSpeaker;
      q.person.animate(
        dt,
        t,
        P.pos.x - q.point.x,
        P.pos.z - q.point.z,
        dialog.open && dialog.lines?.[dialog.index]?.[0] === q.node.kind,
      );
    }
    if (!dialog.open) {
      endLine();
      frame = lastPage = null;
      story.walk();
    } else if (!lastPage) {
      const first = props.get(dialog.lines?.[0]?.[0]);
      const actor =
        lastSpeaker ?? (first?.person && P.pos.distanceToSquared(first.point) < 3.11 ? first : props.get(lastKey));
      if ((lastKey === 'picnic' || lastKey === 'extra') && props.has('cloth')) {
        const point = props.get('cloth').point;
        const eye = point.clone().add(V(0.318, 1.376, 3.612));
        const focus = point.clone().add(V(0.016, 0.153, 0.122));
        frame = {
          eye,
          focus,
          get fov() {
            return min(95, (360 / PI) * Math.atan(max(0.454, 0.559 / camera.aspect)));
          },
        };
      } else if (actor?.person) frame = closeup(actor, P);
      lastPage = dialog.lines;
    }
  }
  return {
    sync: () => story.sync(),
    goHome() {
      if (!a || annexFloor() !== a) return;
      ctx.state.away = false;
      ctx.state.perch = null;
      story.sync('home');
      ctx.save();
    },
    indoor: () => !!a,
    info: story.info,
    get frame() {
      return dialog.open && frame ? frame : cartLens;
    },
    update,
    call() {
      nearest(true)?.node.call();
    },
    action() {
      const q = nearest();
      if (!q) return;
      return {
        label: q.node.label,
        use: q.node.use,
        highlight(t) {
          lamp.position.copy(q.target);
          lamp.scale.setScalar((q.person?.size ?? 0.222) * 0.644 + 0.048 + 0.028 * sin(t * 3.04));
          lamp.visible = !q.person || q.person.name === 'Velvet';
        },
      };
    },
  };
}

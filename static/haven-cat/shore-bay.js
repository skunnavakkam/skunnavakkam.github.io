import { T, at, haze, join, clamp } from './shore-art.js';
import { scene, colliders, floors as surfaces, rayColliders, renderer } from './engine.js';
import { annexFloor, setAnnexFloor } from './annex-space.js';
import { FORMS, indexWorld, cam, swapForm } from './player.js';
import { covers, topAt, touches, bottomAt } from './shapes.js';
import { updateCamera, centreView } from './camera.js';
import { setDaylight } from './daylight.js';
import { dialog } from './hud.js';
import { EAST, LENGTH, NORTH, SOUTH, DECK, district, levels, hours, sand } from './shore-coast.js';
import { guide } from './shore-route.js';
import { atBerth } from './shore-channel.js';
import { stations } from './shore-currents.js';
import { beach } from './shore-sand.js';
import { surf } from './shore-surf.js';
const { max, sin, cos, hypot, PI, abs } = Math;
export function arrive(ctx, x, z, y, angle = PI) {
  ctx.clear();
  const p = ctx.P;
  p.pos.set(x, y, z);
  p.group.position.copy(p.pos);
  p.vel.set(0, 0, 0);
  p.onGround = true;
  p.coyote = p.vy = p.speed = p.kick = p.crouch = p.bend = p.jumpQueue = 0;
  p.pounce = p.loadJump = p.stanceHeight = null;
  p.swimming = p.inWater = p.dipped = false;
  p.swimTime = 0;
  p.yaw = p.group.rotation.y = p.bearing = angle;
  p.group.rotation.x = p.group.rotation.z = 0;
  cam.yaw = angle - PI;
  cam.pitch = p.fp ? -0.04 : 0.071;
  cam.tgt.set(x, y + FORMS[p.form].h * 0.86, z);
  centreView();
  updateCamera(p, FORMS[p.form], 0, true);
}
function land(a, pad) {
  if (!pad) return false;
  const [x, y, z, rat, facing, yaw, pitch] = pad;
  const f = rat ? FORMS.rat : FORMS.cat;
  let ground = -4;
  for (const c of a.solids) {
    if (!covers(c, EAST + x, z)) continue;
    const top = topAt(c, EAST + x, z);
    if (top <= y + 0.04) ground = max(ground, top);
  }
  if (ground < a.level.value + 0.004 || abs(ground - y) > 0.046) return false;
  for (const c of a.solids) {
    if (!touches(c, EAST + x, z, f.r * 0.9)) continue;
    if (topAt(c, EAST + x, z) > ground + 0.039 && bottomAt(c, EAST + x, z) < ground + f.h - 0.008) return false;
  }
  if (rat !== Number(a.p.form === 'rat')) swapForm();
  arrive(a.ctx, EAST + x, z, ground, facing);
  cam.yaw = yaw;
  if (a.p.fp) cam.shoulderPitch = pitch;
  else cam.pitch = pitch;
  updateCamera(a.p, f, 0, true);
  return true;
}
const wrap = (n) => Math.atan2(sin(n), cos(n));
function rememberVisit(a) {
  const { p, s, x, z } = a;
  const y = a.hoist?.settled(a.y) ?? a.y;
  const last = s.landing;
  if (
    a.helm?.out ||
    a.post?.out ||
    !p.onGround ||
    p.swimming ||
    p.inWater ||
    p.busy ||
    dialog.open ||
    abs(a.level.value - levels[s.tide]) > 0.016
  )
    return;
  const pitch = p.fp ? cam.shoulderPitch : cam.pitch;
  const rat = Number(p.form === 'rat');
  if (
    last &&
    last[3] === rat &&
    hypot(last[0] - x, last[1] - y, last[2] - z) < 0.033 &&
    abs(last[6] - pitch) < 0.071 &&
    cos(last[5] - cam.yaw) > 0.995 &&
    cos(last[4] - p.yaw) > 0.984
  )
    return;
  s.landing = [x, y, z, rat, wrap(p.yaw), wrap(cam.yaw), pitch].map((n) => +n.toFixed(4));
}
function remove(list, items) {
  const tokens = new Set(items);
  for (let i = list.length - 1; i >= 0; i--) if (tokens.has(list[i])) list.splice(i, 1);
}
function near(a, list) {
  const { p, x, z } = a;
  if (p.busy || p.resting || dialog.open || !(p.onGround || p.swimming)) return null;
  const high = p.pos.y + FORMS[p.form].h * 0.92;
  let best = Infinity,
    hit = null;
  for (const q of list) {
    const dx = q.x - x,
      dz = q.z - z;
    const dist = hypot(dx, dz);
    if (dist > q.radius || high < q.y - q.below || high > q.y + q.above || (!q.swim && p.swimming)) continue;
    const score = dist + abs(high - q.y) * 0.34 - (q.priority || 0);
    if (score >= best) continue;
    const label = typeof q.label === 'function' ? q.label(q) : q.label;
    if (!label) continue;
    const h = max(high, q.y) + 0.027;
    if (!q.free && dist > 0.28 && rayColliders(p.pos.x, h, z, dx / dist, 0, dz / dist, dist) < dist - q.lip)
      continue;
    best = score;
    hit = {
      label,
      use: () => {
        a.ctx.clear();
        q.use(q);
      },
      highlight(t) {
        if (q.highlight) return q.highlight(t, q);
        if (q.quiet) return;
        a.spark.visible = true;
        a.spark.position.set(q.x, q.y + 0.055, q.z);
        a.spark.material.opacity = 0.219 + 0.046 * sin(t * 2.1);
      },
    };
  }
  return hit;
}
function findLip(a, p, heading) {
  const f = FORMS[p.form],
    point = p.pos;
  for (let step = 0.17; step < 0.75; step += 0.081) {
    const x = point.x + step * sin(heading),
      z = point.z + step * cos(heading);
    let y = sand(x - EAST, z);
    for (const c of a.solids) {
      if (c.map === 'beach' || c.map === 'craft' || c.bot > point.y + f.h || c.top < y || !covers(c, x, z))
        continue;
      y = max(y, topAt(c, x, z));
    }
    const rise = y - point.y;
    if (y < a.level.value + 0.003 || rise < 0.023 || rise > (p.form === 'cat' ? 0.653 : 0.364)) continue;
    if (
      a.solids.some(
        (c) =>
          c.map !== 'beach' &&
          c.bot < y + f.h - 0.001 &&
          c.top > y + 0.018 &&
          touches(c, x, z, f.r) &&
          topAt(c, x, z) > y + 0.018,
      )
    )
      continue;
    return { x, z, rise, heading };
  }
  return null;
}
export function seaside(ctx, build) {
  const root = at(EAST, 0, 0, 0, ctx.group);
  const fixed = at(0, 0, 0, 0, root),
    live = at(0, 0, 0, 0, root);
  const surface = { x1: EAST, x2: EAST + LENGTH, z1: NORTH, z2: SOUTH, y: 0 };
  let lastFog = null,
    liveLamps = null,
    clock = null,
    changed = false;
  const a = {
    ctx,
    root,
    live,
    fixed,
    left: EAST,
    top: NORTH,
    width: LENGTH,
    depth: SOUTH - NORTH,
    cx: EAST + LENGTH * 0.5,
    cz: (NORTH + SOUTH) * 0.5,
    revision: 0,
    routes: {},
    places: [],
    solids: [],
    points: [],
    calls: [],
    tickers: [],
    resetters: [],
    exits: [],
    lights: [],
    spark: haze(live, 0, 0, 0, 0.32),
    water: 0,
    surface: 'grass',
    level: { value: levels[ctx.state.tide] },
    hour: hours[ctx.state.tide],
    get s() {
      return ctx.state;
    },
    get period() {
      return ['Rising tide', 'High tide', 'Ebb tide', 'Low tide', 'Flood tide', 'Sunset'][a.s.tide];
    },
    get night() {
      return false;
    },
    get p() {
      return ctx.P;
    },
    get x() {
      return ctx.P.pos.x - EAST;
    },
    get z() {
      return ctx.P.pos.z;
    },
    get y() {
      return ctx.P.pos.y;
    },
    name() {
      return district(a.x, a.y, a.z);
    },
    waterAt() {
      return a.level.value;
    },
    foot(p) {
      const x = p.x - EAST,
        z = p.z;
      if (p.y > DECK + 0.05) return 'wood';
      if (p.y - sand(x, z) < 0.055) return 'grass';
      if ((x > 104 && z >= 29) || z > 37 || (x < 45 && p.y < DECK)) return 'concrete';
      return 'wood';
    },
    clamber(p, heading) {
      return findLip(a, p, heading);
    },
    block(x, z, w, d, top, bot = 0, map = '') {
      const c = { x1: EAST + x - w / 2, x2: EAST + x + w / 2, z1: z - d / 2, z2: z + d / 2, top, bot, map };
      a.solids.push(c);
      return c;
    },
    pillar(x, z, r, top, bot = 0, map = 'post') {
      const c = a.block(x, z, 2 * r, 2 * r, top, bot, map);
      Object.assign(c, { outer: r, cx: EAST + x, cz: z });
      return c;
    },
    lamp(x, y, z, color, intensity, distance) {
      const light = { position: new T.Vector3(EAST + x, y, z), color: new T.Color(color), intensity, distance };
      a.lights.push(light);
      return light;
    },
    action(x, y, z, label, use, options = {}) {
      const pt = { x, y, z, label, use, below: 0.81, above: 0.52, radius: 1.12, lip: 0.242, ...options };
      a.points.push(pt);
      return pt;
    },
    signal(x, y, z, use, options = {}) {
      const pt = { x, y, z, label: 'Call', use, below: 1.14, above: 0.74, radius: 1.55, lip: 0.372, ...options };
      a.calls.push(pt);
      return pt;
    },
    look() {
      return a.peek?.() ?? near(a, a.points);
    },
    call() {
      if (a.viewfinder.active) return a.viewfinder.lower();
      const q = near(a, a.calls);
      if (q) q.use();
      else a.callFriend?.();
    },
    on(fn) {
      a.tickers.push(fn);
    },
    reset(fn) {
      a.resetters.push(fn);
    },
    onExit(fn) {
      a.exits.push(fn);
    },
    save: () => ctx.save(),
    say: (lines, done) => ctx.say(lines, done),
    ask: (...args) => ctx.ask(...args),
    toast: (...args) => ctx.toast(...args),
    index() {
      if (annexFloor() !== a) return;
      for (const c of a.solids) if (c.envelope) Object.assign(c, c.envelope);
      indexWorld();
      a.clearPath();
    },
    returnHere() {
      const { landing, airport, moored, air, mail, course, iris } = a.s;
      // A restored tide can have swallowed the last bit of dry ground.
      // Return to the nearest vehicle instead of marooning its crew.
      const flying = !!(air && mail && iris && !course);
      const station = stations[airport];
      let placed = land(a, landing);
      if (!placed && mail && (flying || (airport && moored === 3))) {
        const { x, z, h } = station;
        placed = land(a, [x, h + 0.031, z + 0.678, 1, PI, 0, 0.126]);
      }
      if (!placed && (moored || course))
        placed = land(a, atBerth(moored, a.level.value, landing?.[3] ?? Number(a.p.form === 'rat')));
      if (!placed) arrive(ctx, EAST + 78, 41.554, DECK + 0.022);
      if (flying && a.p.form !== 'rat') swapForm();
      a.helm?.resume();
      a.post?.resume();
    },
    enter() {
      if (annexFloor() === a) return;
      annexFloor()?.exit();
      lastFog = scene.fog.clone();
      setAnnexFloor(a);
      root.visible = true;
      colliders.push(...a.solids);
      surfaces.push(surface);
      a.level.value = levels[a.s.tide];
      a.hour = hours[a.s.tide];
      a.index();
      a.frame = null;
      a.line = null;
      a.t = 0;
      clock = null;
      changed = false;
      for (const fn of a.resetters) fn();
      for (const fn of a.tickers) fn(0, 0, true);
      setDaylight(a.hour);
    },
    exit() {
      if (annexFloor() !== a) return;
      setAnnexFloor(null);
      root.visible = false;
      for (const fn of a.exits) fn();
      a.hush();
      if (liveLamps)
        for (const l of liveLamps) {
          l.userData.source = null;
          l.intensity = 0;
        }
      scene.fog.color.copy(lastFog.color);
      scene.fog.density = lastFog.density;
      setDaylight(ctx.phase);
      remove(colliders, a.solids);
      remove(surfaces, [surface]);
      indexWorld();
    },
    update(dt, t) {
      const { p, x, z } = a;
      if (x < -0.2 || x > LENGTH + 0.2 || z < NORTH - 0.2 || z > SOUTH + 0.2 || p.pos.y < -0.16) {
        a.returnHere();
        return;
      }
      if (p.swimming) {
        const ground = sand(x, z) + 0.006;
        // Swimming out onto a shallow beach needs no jump.
        if (ground > a.level.value + 0.005 && ground < p.pos.y + 0.362) {
          p.pos.y = ground;
          p.swimming = false;
          p.inWater = false;
          p.vy = 0;
          p.onGround = true;
        }
      }
      a.t = t;
      a.spark.visible = false;
      rememberVisit(a);
      const goal = levels[a.s.tide];
      if (abs(a.level.value - goal) > 0.001) {
        a.level.value += clamp(goal - a.level.value, -0.106 * dt, 0.106 * dt);
        changed = true;
      } else if (changed) {
        a.level.value = goal;
        changed = false;
        a.clearPath();
      }
      const next = hours[a.s.tide];
      let rate = next - a.hour;
      if (rate > 3) rate -= 6;
      if (rate < -3) rate += 6;
      if (abs(rate) > 0.0001) a.hour = (a.hour + clamp(rate, -dt * 0.23, dt * 0.23) + 6) % 6;
      for (const fn of a.tickers) fn(dt, t, false);
    },
    light(dt, p, { sun, fill, lamps }) {
      if (clock !== a.hour || a.campus !== ctx.phase) {
        a.campus = ctx.phase;
        clock = a.hour;
        const dir = sun.position.clone().sub(sun.target.position);
        setDaylight(a.hour);
        sun.position.copy(sun.target.position).add(dir);
      }
      liveLamps = lamps;
      const evening = a.hour > 3 ? 0 : clamp((a.hour - 0.47) / 1.52);
      scene.fog.density = 0.0147;
      scene.fog.color.set(0xa4c5cb).lerp(a.sunset, evening);
      fill.groundColor.set(0xd5bc94);
      renderer.toneMappingExposure = 0.991 + 0.11 * evening;
      a.wave(a.t, sun, scene.fog, a.hour);
      for (const q of a.lights) q.score = q.intensity / (1 + q.position.distanceToSquared(p));
      a.lights.sort((u, v) => v.score - u.score);
      for (const l of lamps) {
        const old = l.userData.source;
        if (old && a.lights.includes(old) && a.lights.indexOf(old) < lamps.length) continue;
        l.userData.source = null;
        l.intensity = 0;
      }
      for (const l of lamps) {
        const q = (l.userData.source ??= a.lights.find((u) => !lamps.some((o) => o.userData.source === u)));
        if (!q) continue;
        l.position.copy(q.position);
        l.distance = q.distance;
        l.color.copy(q.color);
        l.intensity = T.MathUtils.damp(l.intensity, q.intensity, 12, dt);
      }
    },
    sunset: new T.Color(0xf0b9a2),
  };
  // Keep the animal near the swimmers' rope, the dunes and the headlands.
  a.block(0, NORTH - 1, 2 * LENGTH + 2, 2, 13);
  a.block(0, SOUTH + 1, 2 * LENGTH + 2, 2, 13);
  for (const x of [-1, LENGTH + 1]) a.block(x, (SOUTH + NORTH) * 0.5, 2, SOUTH - NORTH + 2, 13);
  guide(a);
  beach(a);
  build(a);
  surf(a);
  join(fixed, true);
  root.visible = false;
  return a;
}

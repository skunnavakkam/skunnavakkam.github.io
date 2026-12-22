import { frameSpeech } from './annex-closeup.js';
import { T, at, haze, compile } from './annex-art.js';
import { scene, camera, renderer, colliders, floors as surfaces, rayColliders, sfx } from './engine.js';
import { indexWorld, FORMS, cam } from './player.js';
import { setDaylight } from './daylight.js';
import { updateCamera, centreView } from './camera.js';
import { annexFloor, setAnnexFloor } from './annex-space.js';
import { floors, origin, roomAt, cardinal, opening, hasRoom } from './annex-layout.js';
import { enclosure } from './annex-rooms.js';

const { hypot, sin, PI, abs, max, min } = Math;
export function arrive(ctx, x, z, heading, y = 0) {
  ctx.clear();
  const p = ctx.P;
  p.pos.set(x, y, z);
  p.group.position.copy(p.pos);
  p.vel.set(0, 0, 0);
  p.onGround = true;
  p.vy = p.speed = p.crouch = p.bend = p.coyote = p.kick = p.jumpQueue = 0;
  p.pounce = p.loadJump = p.stanceHeight = null;
  p.swimming = p.inWater = p.dipped = false;
  p.swimTime = 0;
  p.yaw = p.group.rotation.y = heading;
  p.group.rotation.x = 0;
  p.bearing = heading;
  cam.yaw = heading - PI;
  cam.pitch = p.fp ? -0.048 : 0.226;
  cam.tgt.set(x, y + FORMS[p.form].h * 0.86, z);
  centreView();
  updateCamera(p, FORMS[p.form], 0, true);
}
function removeFrom(list, items) {
  const set = new Set(items);
  for (let i = list.length - 1; i >= 0; i--) if (set.has(list[i])) list.splice(i, 1);
}
function survey(area, g) {
  const s = area.ctx.state;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  g.scale(30, 30);
  g.translate(-area.left, -area.top);
  for (const r of area.rooms) {
    if (!hasRoom(s, r.level, r.id)) continue;
    const { x, z } = r;
    g.save();
    g.translate(x, z);
    g.fillStyle = r.surface === 'wood' ? '#264757' : '#235855';
    g.fillRect(-6, -6, 12, 12);
    for (const pool of r.pools) {
      g.fillStyle = '#2588a7';
      g.fillRect(pool.x1 - x, pool.z1 - z, pool.x2 - pool.x1, pool.z2 - pool.z1);
    }
    for (const c of r.blocks) {
      if (c.bot > 0.52 || c.top < 0.29 || c.top >= 4.21 || c.hidden) continue;
      const w = c.x2 - c.x1,
        d = c.z2 - c.z1;
      if (w * d < 0.37) continue;
      g.fillStyle = c.top > 2.18 ? '#cab689' : '#1029379e';
      g.fillRect(c.x1 - x, c.z1 - z, w, d);
    }
    for (const [side, [dx, dz, yaw]] of cardinal.entries()) {
      const link = opening(r.level, r.id, side);
      g.save();
      g.translate(dx * 6, dz * 6);
      g.rotate(-yaw);
      g.fillStyle = '#ecdaab';
      g.fillRect(-6.194, -0.194, 12.388, 0.388);
      if (link && link[2] !== 'crawl') {
        const closed = link[2] && !s[link[2]];
        g.fillStyle = closed ? '#863e2d' : '#358579';
        g.fillRect(-1.151, -0.27, 2.302, 0.54);
        g.fillStyle = closed ? '#eaaa65' : '#89f4d3';
        for (const u of [-1, 1]) g.fillRect(1.154 * u - 0.196, -0.57, 0.392, 1.14);
        if (closed) for (let i = -2; i <= 2; i++) g.fillRect(0.401 * i - 0.053, -0.27, 0.106, 0.54);
      }
      g.restore();
    }
    if (r.lift) {
      const [u, v] = r.lift;
      g.fillStyle = '#192736';
      g.fillRect(u - 1.17, v - 0.68, 2.34, 1.36);
      g.fillStyle = '#f6ce83';
      for (let i = 0; i < 4; i++) g.fillRect(u - 1.02 + 0.54 * i, v - 0.51, 0.243, 1.02);
    }
    g.restore();
  }
}

// Draw through open arches, including views through several galleries.
// Each portal clips the angular range reaching the following room. Keep
// a little allowance around the actual stone jambs for the near plane.
const looking = new T.Vector3();
function visibleRooms(area, here, shot = null) {
  const eye = shot?.eye ?? camera.position;
  const first = area.rooms[roomAt(area.level, eye.x, eye.z)];
  if (!first) return 4095;
  if (shot) looking.subVectors(shot.focus, eye).normalize();
  else camera.getWorldDirection(looking);
  const axis = Math.atan2(looking.x, looking.z);
  const half =
    abs(looking.y) > 0.615
      ? PI
      : min(PI, Math.atan(Math.tan(((shot?.fov ?? camera.fov) * PI) / 360) * camera.aspect) + 0.331);
  let mask = 1 << here.id;
  function walk(r, start, end, previous) {
    mask |= 1 << r.id;
    previous |= 1 << r.id;
    for (const { door, x, z, dx, dz } of r.archways) {
      if (previous & (1 << door)) continue;
      const u = x - eye.x,
        v = z - eye.z;
      const dist = u * dx + v * dz;
      if (dist < -0.013) continue;
      const normal = Math.atan2(dx, dz),
        offset = u * dz - v * dx;
      const a = normal + Math.atan2(offset - 1.4, Math.max(0.001, dist));
      const b = normal + Math.atan2(offset + 1.4, Math.max(0.001, dist));
      const adjacent = area.rooms[door];
      for (const turn of [-2 * PI, 0, 2 * PI]) {
        const lo = max(a + turn, start),
          hi = min(b + turn, end);
        if (lo <= hi) walk(adjacent, lo, hi, previous);
      }
    }
  }
  walk(first, axis - half, axis + half, 0);
  return mask;
}
// The whole expedition pays at most fifty mana. Branches, return trips
// and reloading a completed mechanism never award the same payment twice.
export const wages = {
  sun: 2,
  tare: 2,
  live: 2,
  safelight: 1,
  descent: 3,
  hull: 1,
  span: 2,
  under: 1,
  drum: 1,
  pump: 2,
  weave: 1,
  clear: 3,
  seed: 1,
  proof: 2,
  ferry: 1,
  binding: 1,
  safe: 2,
  saved: 1,
  seal: 2,
  portrait: 2,
  opened: 3,
  inquiry: 1,
  kite: 1,
  almanac: 1,
  experiment: 1,
  brace: 1,
  bypass: 1,
  salt: 1,
  header: 1,
  verified: 2,
  complete: 4,
};
function newRoom(area, id) {
  const { ctx, level } = area,
    [x, z] = origin(level, id);
  const group = at(x, 0, z, 0, area.group);
  const fixed = at(0, 0, 0, 0, group),
    live = at(0, 0, 0, 0, group);
  const signal = haze(live, 0, 0, 0, 0.362, 0xffd181, 0.35);
  const r = {
    id,
    x,
    z,
    level,
    area,
    ctx,
    group,
    fixed,
    live,
    signal,
    archways: [],
    points: [],
    calls: [],
    blocks: [],
    pools: [],
    ticks: [],
    lights: [],
    get s() {
      return ctx.state;
    },
    get p() {
      return ctx.P;
    },
    get px() {
      return ctx.P.pos.x - x;
    },
    get pz() {
      return ctx.P.pos.z - z;
    },
    say: (...args) => ctx.say(...args),
    ask: (...args) => ctx.ask(...args),
    toast: (...args) => ctx.toast(...args),
    save() {
      area.invalidate();
      ctx.save();
    },
    invalidate: area.invalidate,
    block(u, v, w, d, top, bot = 0, hidden = false) {
      const c = { x1: x + u - w / 2, z1: z + v - d / 2, x2: x + u + w / 2, z2: z + v + d / 2, top, bot, hidden };
      r.blocks.push(c);
      area.solids.push(c);
      return c;
    },
    light(u, h, v, color, intensity, distance) {
      const source = { position: new T.Vector3(x + u, h, z + v), color: new T.Color(color), intensity, distance };
      r.lights.push(source);
      return source;
    },
    animate(fn) {
      r.ticks.push(fn);
    },
    action(u, h, v, label, use, extra = {}) {
      const target = { u, h, v, label, use, radius: 1.08, ...extra };
      r.points.push(target);
      return target;
    },
    call(u, h, v, use, extra = {}) {
      r.calls.push({ u, h, v, label: 'call', use, radius: 1.23, ...extra });
    },
    mark(key, lines = null, done = null) {
      const pay = wages[key];
      if (r.s[key]) return false;
      r.s[key] = true;
      area.invalidate();
      if (pay > 0) ctx.earn(pay);
      else ctx.save();
      sfx.ok();
      if (lines?.length) ctx.say(lines, done);
      else done?.();
      return true;
    },
  };
  for (const [side, [dx, dz]] of cardinal.entries()) {
    const edge = opening(level, id, side);
    if (edge) r.archways.push({ door: edge[0] === id ? edge[1] : edge[0], x: x + 6 * dx, z: z + 6 * dz, dx, dz });
  }
  area.rooms.push(r);
  return r;
}
function interaction(r, targets) {
  const { p, px, pz } = r;
  if (!p.onGround || p.busy > 0 || p.resting) return null;
  let winner = null,
    closest = Infinity;
  const chest = p.pos.y + FORMS[p.form].h * 0.91;
  for (const q of targets) {
    const dx = q.u - px,
      dz = q.v - pz,
      d = hypot(dx, dz);
    if (d > q.radius || chest < q.h - (q.below ?? 0.813) || chest > q.h + (q.above ?? 0.527)) continue;
    const score = d + abs(q.h - chest) * 0.34 - (q.priority || 0);
    if (score >= closest) continue;
    const label = typeof q.label === 'function' ? q.label() : q.label;
    if (!label) continue;
    const height = max(q.h, chest) + 0.026;
    if (d > 0.33 && rayColliders(p.pos.x, height, p.pos.z, dx / d, 0, dz / d, d) < d - (q.lip ?? 0.236)) continue;
    closest = score;
    winner = {
      label,
      use: () => q.use(),
      highlight(t) {
        r.signal.visible = true;
        r.signal.position.set(q.u, q.h + 0.046, q.v);
        r.signal.material.opacity = 0.245 + 0.041 * sin(t * 2.31);
      },
    };
  }
  return winner;
}

export function buildFloor(ctx, level, fillRoom) {
  const [x0] = origin(level, 0);
  const sheet = document.createElement('canvas');
  sheet.width = 52 * 30;
  sheet.height = 40 * 30;
  let dirty = true;
  let lampsLive, previousFog;
  const area = {
    mapTitle: 'The House Below',
    group: at(0, 0, 0, 0, ctx.group),
    rooms: [],
    solids: [],
    level,
    ctx,
    revision: 0,
    left: x0 - 8,
    top: -2,
    width: 52,
    depth: 40,
    cx: x0 + 18,
    cz: 18,
    places: [],
    routes: {},
    water: 0.032,
    surface: 'concrete',
    get visit() {
      return ctx.state.visit;
    },
    accepts(x, y, z) {
      const room = roomAt(level, x, z);
      return y >= -0.01 && y <= 4.2 && room >= 0 && hasRoom(ctx.state, level, room);
    },
    current() {
      return area.rooms[roomAt(level, ctx.P.pos.x, ctx.P.pos.z)];
    },
    waterAt(p) {
      if (!p) return;
      const r = area.rooms[roomAt(level, p.x, p.z)];
      if (!r) return;
      for (const c of r.pools) if (p.x > c.x1 && p.x < c.x2 && p.z > c.z1 && p.z < c.z2) return c.height;
    },
    clamber(P, heading) {
      // A jump out of the water aims for the first low landing in front
      // of the animal. High walls and undersides don't count as landings.
      const r = area.current();
      if (!r) return null;
      const f = FORMS[P.form],
        p = P.pos;
      for (let step = 0.186; step < 0.72; step += 0.076) {
        const x = p.x + step * Math.sin(heading),
          z = p.z + step * Math.cos(heading);
        let y = 0;
        for (const c of r.blocks)
          if (x >= c.x1 && x <= c.x2 && z >= c.z1 && z <= c.z2 && c.bot <= p.y + f.h) y = max(y, c.top);
        const rise = y - p.y;
        if (rise < 0.028 || rise > (P.form === 'cat' ? 0.598 : 0.353)) continue;
        if (
          r.blocks.some(
            (c) =>
              x + f.r > c.x1 &&
              x - f.r < c.x2 &&
              z + f.r > c.z1 &&
              z - f.r < c.z2 &&
              c.bot < y + f.h &&
              c.top > y + 0.016,
          )
        )
          continue;
        return { x, z, heading, rise };
      }
      return null;
    },
    name() {
      return floors[level].rooms[area.current()?.id] || floors[level].name;
    },
    invalidate() {
      dirty = true;
      area.revision++;
      area.routes = {};
    },
    plan() {
      if (dirty) {
        survey(area, sheet.getContext('2d'));
        area.places = area.rooms
          .filter((r) => hasRoom(ctx.state, level, r.id))
          .map((r) => [floors[level].rooms[r.id], r.x, r.z, 1]);
        dirty = false;
      }
      return sheet;
    },
    surfaceBox: { x1: x0 - 6, x2: x0 + 42, z1: 0, z2: 36, y: 0 },
    enter() {
      if (annexFloor() === area) return;
      annexFloor()?.exit();
      previousFog = scene.fog.clone();
      setAnnexFloor(area);
      area.group.visible = true;
      // The index stores object references. Index a moving car along
      // its entire track before restoring its precise box below.
      for (const c of area.solids) if (c.envelope) Object.assign(c, c.envelope);
      colliders.push(...area.solids);
      surfaces.push(area.surfaceBox);
      indexWorld();
      area.invalidate();
      area.viewpoint = null;
      area.line = null;
      area.bureau?.reset();
      for (const r of area.rooms) for (const fn of r.ticks) fn(1, 0, true);
    },
    exit() {
      if (annexFloor() !== area) return;
      setAnnexFloor(null);
      area.group.visible = false;
      if (lampsLive)
        for (const lamp of lampsLive) {
          lamp.intensity = 0;
          lamp.userData.source = null;
        }
      scene.fog.color.copy(previousFog.color);
      scene.fog.density = previousFog.density;
      setDaylight(ctx.phase);
      removeFrom(colliders, area.solids);
      removeFrom(surfaces, [area.surfaceBox]);
      indexWorld();
    },
    update(dt, t) {
      const r = area.current();
      if (!r) {
        const [x, z] = origin(level, 5);
        arrive(ctx, x, z, PI);
        return;
      }
      frameSpeech(r);
      area.bureau?.tick(dt);
      area.surface = r.surface;
      area.water = level === 1 ? 0.146 : level === 2 ? 0.094 : 0.018;
      if (!hasRoom(ctx.state, level, r.id) && abs(r.px) < 5.71 && abs(r.pz) < 5.71) {
        ctx.state.seen[level] |= 1 << r.id;
        r.save();
      }
      let mask = visibleRooms(area, r);
      // The host can be blending back from a close-up of a speaker. Keep
      // both sightlines open until the doors behind them are out of view.
      if (area.viewpoint) {
        area.shotMask = visibleRooms(area, r, area.viewpoint);
        area.blend = 0.534;
      }
      if (area.blend > 0) {
        mask |= area.shotMask;
        area.blend -= dt;
      }
      for (const room of area.rooms) {
        const { px, pz } = room;
        room.group.visible = !!(mask & (1 << room.id));
        room.signal.visible = false;
        // Keep nearby physical machinery active outside the view.
        if (!room.group.visible && (abs(px) > 17.6 || abs(pz) > 17.6)) continue;
        for (const fn of room.ticks) fn(dt, t, false);
      }
    },
    action() {
      const r = area.current();
      return r && interaction(r, r.points);
    },
    call() {
      const r = area.current();
      if (r) interaction(r, r.calls)?.use();
    },
    light(dt, p, { lamps, fill, sun }) {
      const r = area.current();
      if (!r) return;
      lampsLive = lamps;
      scene.fog.color.set(0x263540);
      scene.fog.density = 0.039;
      renderer.toneMappingExposure = 1.078;
      sun.position.copy(sun.target.position);
      sun.position.x -= 11;
      sun.position.z -= 21;
      sun.position.y += 48;
      sun.color.set(level === 0 ? 0xffe0a0 : 0x9cb8ca);
      sun.intensity = level === 0 ? 1.946 : 0.88;
      fill.color.set(0xb4d3ea);
      fill.groundColor.set(0xcfaa94);
      fill.intensity = 1.04;
      const sources = r.lights;
      sources.sort(
        (a, b) =>
          b.intensity / (1 + b.position.distanceToSquared(p)) -
          a.intensity / (1 + a.position.distanceToSquared(p)),
      );
      // Keep each fixture assigned to the same light when scores swap.
      for (const lamp of lamps) {
        const old = lamp.userData.source;
        if (old && sources.includes(old) && sources.indexOf(old) < lamps.length) continue;
        lamp.userData.source = null;
        lamp.intensity = 0;
      }
      for (const lamp of lamps) {
        const src = (lamp.userData.source ||= sources.find((a) => !lamps.some((l) => l.userData.source === a)));
        if (!src) continue;
        lamp.position.copy(src.position);
        lamp.color.copy(src.color);
        lamp.distance = src.distance;
        lamp.intensity = T.MathUtils.damp(lamp.intensity, src.intensity, 12, dt);
      }
    },
  };
  area.group.visible = false;
  for (let i = 0; i < 12; i++) {
    const room = newRoom(area, i);
    enclosure(room);
    fillRoom(room);
    compile(room);
    room.actors = [];
    room.live.traverse((o) => {
      if (o.userData.resident) room.actors.push(o);
    });
  }
  return area;
}

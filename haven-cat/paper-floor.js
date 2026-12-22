import { THREE as T, scene, renderer, camera, colliders, floors, rayColliders } from './engine.js';
import { annexFloor, setAnnexFloor } from './annex-space.js';
import { setDaylight } from './daylight.js';
import { indexWorld, FORMS, cam, swapForm } from './player.js';
import { centreView, updateCamera, orbit } from './camera.js';
import { covers, touches, topAt, bottomAt } from './shapes.js';
import { route } from './paths.js';
import { dialog } from './hud.js';
import { X, Z, width, depth, at, stops, lines, switches, points, span, offset, wrap, yaw } from './paper-plan.js';
import { holder } from './paper-cut.js';

const { PI, sin, abs, hypot, max, min } = Math;
export const entrance = [-3, 20.28, 0, PI];
export function arrive(ctx, [x, z, y = 0, heading = PI], campus = false) {
  ctx.clear();
  const p = ctx.P;
  p.pos.set((campus ? 0 : X) + x, y, (campus ? 0 : Z) + z);
  p.group.position.copy(p.pos);
  p.group.rotation.set(0, heading, 0);
  p.vel.set(0, 0, 0);
  p.onGround = true;
  p.vy = p.speed = p.crouch = p.bend = p.coyote = p.kick = p.jumpQueue = 0;
  p.pounce = p.loadJump = p.stanceHeight = p.incline = p.tread = null;
  p.swimming = p.inWater = p.dipped = false;
  p.swimTime = 0;
  p.yaw = p.bearing = heading;
  cam.yaw = heading - PI;
  cam.pitch = p.fp ? -0.048 : 0.202;
  cam.lift = cam.tilt = cam.roof = 0;
  cam.tgt.copy(p.pos);
  cam.tgt.y += FORMS[p.form].h * 0.86;
  centreView();
  updateCamera(p, FORMS[p.form], 0, true);
}
function remove(list, objects) {
  const set = new Set(objects);
  for (let i = list.length - 1; i >= 0; i--) if (set.has(list[i])) list.splice(i, 1);
}
// The map names neighbourhoods and visible street signs. Places high
// above a busy stop keep their own names on the compass.
const signs = [
  ['Night Fair', -2.514, 20.265, 1],
  ['Bevel Works', 1.432, 6.526, 1],
  ['Berkeley Air', 20.494, -14.312, 1],
  ['The Fold', -7.439, 16.721, 2],
  ['Winding Yard', 0.276, 1.215, 2, 8],
  ['Type & Ink', -7.476, -2.79, 2, 9],
  ['Crane shed', -15.826, -8.947, 2, 7],
  ['Press stand', 6.264, 12.895, 3, 10],
  ['Penny Arcade', -15.834, 8.734, 2, 9],
  ['Marina', -21.561, 9.979, 2, 8],
  ['Kites', -7.612, 21.733, 3, 12],
  ['Ferry', -15.491, -14.391, 3, 12],
  ['Buttons', -13.655, 17.138, 3, 10],
  ['Orchard', 18.379, -3.726, 3, 9],
  ['Night School', 1.581, -2.58, 3, 10],
  ['Architects', 3.812, -14.351, 3, 11],
  ['Clock balcony', 7.811, -9.334, 3, 17],
  ['Crane', -23.834, -6.761, 3, 11],
];
const quarters = [
  ['Tilden', 5.84, -22.335],
  ['Greek Theatre', 18.447, 12.746],
  ['Roses', 21.624, 18.041],
  ['Campanile', 7.771, -9.046],
  ['Sather Gate', 6.247, -2.548],
  ['City Hall', -7.278, -8.554],
  ['Foundry', -16.143, -20.691],
  ['Wharf', -23.813, -11.626],
  ['Hillside', 19.127, -7.916],
  ['Campanile', 14.097, 1.018],
  ['Telegraph', 6.527, 18.512],
  ['Marina', -22.671, 17.374],
  ...signs,
];
function streetPlan(area) {
  const sheet = document.createElement('canvas');
  sheet.width = width * 30;
  sheet.height = depth * 30;
  const g = sheet.getContext('2d');
  g.setTransform(30, 0, 0, 30, sheet.width * 0.5, sheet.height * 0.5);
  g.fillStyle = '#244354';
  g.fillRect(-27, -26, 54, 52);
  g.fillStyle = '#28687e';
  g.fillRect(-27, -26, 3.9, 52);
  g.fillStyle = '#2d6056';
  g.fillRect(17, -26, 10, 32);
  g.fillRect(-23, -26, 41, 6.7);
  g.lineWidth = 0.063;
  g.strokeStyle = '#87cedb77';
  for (let z = -25; z < 26; z += 1.238) {
    g.beginPath();
    g.moveTo(-26.79, z);
    for (let i = 0; i < 3; i++) g.quadraticCurveTo(-26.212 + i * 1.062, z + 0.337, -25.679 + i * 1.062, z);
    g.stroke();
  }
  // The six pale through-streets on the printed board.
  g.lineWidth = 2.06;
  g.lineCap = 'square';
  g.strokeStyle = '#355565';
  for (const [x, z, u, v] of [
    [6.1, -4, 6.1, 24],
    [-23, -0.4, 24, -0.4],
    [-3, 13, -3, 25],
    [-24, 12.72, 16, 12.72],
    [-12, -21, -12, 14],
    [-24, -11.7, 23, -11.7],
  ]) {
    g.beginPath();
    g.moveTo(x, z);
    g.lineTo(u, v);
    g.stroke();
  }
  g.lineWidth = 0.113;
  g.strokeStyle = '#d3bb87';
  g.strokeRect(-26.78, -25.78, 53.56, 51.56);
  for (const c of area.solids) {
    const w = c.x2 - c.x1,
      d = c.z2 - c.z1;
    if (c.bot > 0.4 || c.top < 0.23 || c.moving || w * d < 0.14 || c.skip) continue;
    g.fillStyle = c.top > 1.65 ? '#dfc697' : c.top > 1 ? '#9f9984' : '#3b6b71';
    if (c.outer) {
      g.beginPath();
      g.arc(c.cx - X, c.cz - Z, c.outer, 0, 2 * PI);
      g.fill();
    } else g.fillRect(c.x1 - X, c.z1 - Z, w, d);
  }
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const [w, tint] of [
    [1.28, '#193442'],
    [0.395, '#efb75f'],
    [0.152, '#533838'],
  ]) {
    g.lineWidth = w;
    g.strokeStyle = tint;
    g.beginPath();
    for (const line of Object.values(lines)) {
      const samples = line.samples;
      g.moveTo(samples[0].x, samples[0].z);
      for (let i = 1; i < samples.length; i++) g.lineTo(samples[i].x, samples[i].z);
    }
    g.stroke();
  }
  for (const [key, site] of Object.entries(stops)) {
    const [x, z] = site.at;
    g.beginPath();
    g.arc(x, z, 0.464, 0, 2 * PI);
    g.fillStyle = '#fff6dc';
    g.fill();
    g.strokeStyle = '#194050';
    g.lineWidth = 0.153;
    g.stroke();
    const centre = {
      depot: [-2.617, 10.714],
      tower: [8.157, -9.799],
      hall: [-7.316, -8.603],
      gate: [6.19, -3.784],
      greek: [18.438, 12.753],
      tilden: [5.851, -21.871],
      foundry: [-16.186, -21.961],
      market: [-13.81, -3.727],
      roses: [23.145, 11.486],
      library: [-8.662, 7.798],
    };
    area.places.push([
      site.name,
      ...at(centre[key] || offset(site.at, site.side * 1.98, 0)),
      key === 'depot' || key === 'tower' || key === 'pier' ? 1 : 2,
    ]);
  }
  for (const id of points) {
    const [x, z] = switches[id].at;
    g.fillStyle = '#84e1da';
    g.beginPath();
    g.moveTo(x - 0.42, z);
    g.lineTo(x, z - 0.42);
    g.lineTo(x + 0.42, z);
    g.lineTo(x, z + 0.42);
    g.fill();
  }
  for (const [name, x, z, type, limit] of signs) area.places.push([name, X + x, Z + z, type, limit]);
  return sheet;
}
function areaMap(a) {
  const base = streetPlan(a),
    sheet = document.createElement('canvas');
  sheet.width = base.width;
  sheet.height = base.height;
  const g = sheet.getContext('2d');
  let last = -1;
  return () => {
    if (last !== a.revision) {
      last = a.revision;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(base, 0, 0);
      g.setTransform(30, 0, 0, 30, sheet.width * 0.5, sheet.height * 0.5);
      const pos = a.rail?.location;
      if (pos && !a.rail.driving) {
        g.save();
        g.translate(pos[0], pos[1]);
        g.rotate(-pos[3]);
        g.beginPath();
        g.moveTo(-0.53, -1.02);
        g.lineTo(-0.53, 0.68);
        g.lineTo(0, 1.09);
        g.lineTo(0.53, 0.68);
        g.lineTo(0.53, -1.02);
        g.closePath();
        g.fillStyle = '#e35127';
        g.fill();
        g.lineWidth = 0.147;
        g.strokeStyle = '#ffe0aa';
        g.stroke();
        g.restore();
      }
    }
    return sheet;
  };
}
const value = (q) => (typeof q === 'function' ? q() : q);
function action(r, list) {
  const p = r.p;
  if (!p.onGround || p.busy || p.resting || route.points.length || dialog.open) return null;
  const position = r.pos;
  const chest = p.pos.y + FORMS[p.form].h * 0.875;
  let best = Infinity,
    result = null;
  for (const q of list) {
    const pos = value(q.pos);
    if (!pos) continue;
    const [x, z, y = 0] = pos,
      dx = x - position[0],
      dz = z - position[1],
      d = hypot(dx, dz);
    if (d > q.radius || chest < y - (q.up ?? 0.747) || chest > y + (q.down ?? 0.558)) continue;
    const score = d + 0.33 * abs(y - chest) - (q.priority || 0);
    if (score >= best) continue;
    const label = value(q.label);
    if (!label) continue;
    const h = max(chest, y) + 0.022;
    if (d > 0.084 && rayColliders(p.pos.x, h, p.pos.z, dx / d, 0, dz / d, d) < d - (q.lip ?? 0.187)) continue;
    best = score;
    result = {
      label,
      flight: q.flight,
      use() {
        if (!r.ctx.active || annexFloor() !== r || dialog.open || !value(q.label)) return;
        q.use();
      },
      highlight(t) {
        if (q.preview) return q.preview();
        r.glint.visible = true;
        r.glint.position.set(x, y + 0.037, z);
        r.glint.scale.setScalar(q.size || 0.399);
        r.glint.material.opacity = 0.236 + 0.038 * sin(t * 2.67);
      },
    };
  }
  return result;
}
// Don't reappear inside an articulated lift or a moving tram. A landing
// must still have a real floor and enough space for paws and a tail.
function standing(a, foot) {
  if (!Array.isArray(foot)) return false;
  const [x, z, y, , rat] = foot;
  const u = x + X,
    v = z + Z;
  const f = rat ? FORMS.rat : FORMS.cat;
  if (abs(x) > 26.53 || abs(z) > 25.53) return false;
  let height = 0;
  for (const c of a.solids) {
    if (!touches(c, u, v, f.r * 0.926)) continue;
    const head = topAt(c, u, v);
    if (c.moving && head >= y - 0.033 && bottomAt(c, u, v) < y + f.h) return false;
    if (!c.moving && head <= y + 0.034 && covers(c, u, v)) height = max(height, head);
    if (head > y + 0.043 && bottomAt(c, u, v) < y + f.h - 0.008) return false;
  }
  return abs(height - y) < 0.036;
}
function remember(a, dt) {
  const p = a.p;
  if (!p.onGround || p.busy || a.device || p.loadJump || dialog.open || !a.s.inside) return;
  a.since += dt;
  if (a.since < 0.235) return;
  a.since = 0;
  const foot = [...a.pos.slice(0, 3), wrap(p.yaw), Number(p.form === 'rat')].map((x) => +x.toFixed(4));
  if (standing(a, foot)) a.s.perch = foot;
}
export function makeFloor(ctx, shop) {
  const group = holder(ctx.group, X, 0, Z);
  const glint = shop.glow(group, 0xffca68);
  let map, oldFog, lights, work;
  function release() {
    if (work) cam.anchored = false;
    work = null;
  }
  const a = {
    group,
    shop,
    plate: shop.cut(),
    ctx,
    p: ctx.P,
    glint,
    solids: [],
    actors: [],
    tickers: [],
    lights: [],
    spots: [],
    calls: [],
    places: [],
    period: 'Night Fair',
    mapTitle: 'Night Fair',
    night: true,
    width,
    depth,
    cx: X,
    cz: Z,
    left: X - width * 0.5,
    top: Z - depth * 0.5,
    surface: 'wood',
    water: 0,
    routes: {},
    revision: 0,
    device: null,
    time: 0,
    since: 0,
    shot: null,
    get s() {
      return ctx.state;
    },
    get frame() {
      if (dialog.open && a.shot) return a.shot;
      if (a.rideShot) return a.rideShot;
      if (!work) return null;
      if (
        a.p.fp ||
        a.device ||
        !work.here() ||
        abs(wrap(cam.yaw - work.yaw)) > 0.053 ||
        abs(cam.pitch - work.pitch) > 0.047
      ) {
        release();
        return null;
      }
      if (work.aspect !== camera.aspect) {
        work.aspect = camera.aspect;
        const span = (work.width * 0.5) / (max(0.28, camera.aspect) * Math.tan((work.fov * PI) / 360));
        const dist = work.delta.length();
        // A vertical screen needs a wider shot. Stop at the next shopfront
        // and widen the lens for the remaining distance, otherwise the
        // camera can end up inside the Ferry when reading the route drum.
        const wanted = min(dist * 0.967, max(0, span - dist));
        const { x, y, z } = work.origin;
        const dir = work.direction;
        const extra = wanted ? max(0, rayColliders(x, y, z, dir.x, dir.y, dir.z, wanted + 0.267) - 0.267) : 0;
        const arm = dist + extra;
        work.view.eye.copy(work.origin).addScaledVector(dir, extra);
        work.view.fov = min(
          116,
          max(work.fov, (360 / PI) * Math.atan((work.width * 0.5) / (camera.aspect * arm))),
        );
      }
      return work.view;
    },
    // A small animal looking up at a large machine needs both ends in
    // view at once. The paw controls still work. Turning the camera or
    // walking away relinquishes the local framing immediately.
    study(eye, focus, width, here, fov = 48) {
      release();
      if (a.p.fp || a.device) return;
      const vector = ([x, z, h]) => new T.Vector3(x + X, h, z + Z);
      const aim = vector(focus),
        delta = vector(eye).sub(aim);
      const view = { focus: aim, eye: vector(eye), fov, wide: true };
      const angle = yaw(focus, eye);
      orbit(0.0001, 0, false);
      cam.anchored = true;
      cam.yaw = angle;
      cam.pitch = 0.217;
      work = {
        view,
        delta,
        width,
        here,
        fov,
        aspect: 0,
        yaw: angle,
        pitch: cam.pitch,
        origin: view.eye.clone(),
        direction: delta.clone().normalize(),
      };
    },
    get pos() {
      const v = ctx.P.pos;
      return [v.x - X, v.z - Z, v.y, ctx.P.yaw];
    },
    get grounded() {
      return !dialog.open && ctx.P.onGround && !ctx.P.busy && !a.device;
    },
    cut: () => shop.cut(),
    block(x, z, w, d, top, bot = 0, extra = {}) {
      const c = { x1: X + x - w / 2, x2: X + x + w / 2, z1: Z + z - d / 2, z2: Z + z + d / 2, bot, top, ...extra };
      a.solids.push(c);
      return c;
    },
    round(x, z, r, top, bot = 0) {
      return a.block(x, z, r * 2, r * 2, top, bot, { outer: r, cx: X + x, cz: Z + z });
    },
    lamp(x, y, z, intensity, distance, colour = 0xffc27c) {
      const source = {
        position: new T.Vector3(X + x, y, Z + z),
        color: new T.Color(colour),
        intensity,
        distance,
        score: 0,
      };
      a.lights.push(source);
      return source;
    },
    point(pos, label, use, options = {}) {
      const q = { pos, label, use, radius: 0.992, ...options };
      (q.call ? a.calls : a.spots).push(q);
      return q;
    },
    photo(eye, focus, fov = 45) {
      const v = ([x, z, y = 0]) => new T.Vector3(x + X, y, z + Z);
      a.shot = { eye: v(eye), focus: v(focus), fov: camera.aspect < 0.92 ? min(84, fov * 1.338) : fov };
    },
    look(point, from = 0.84, raise = 0.39, fov = 45) {
      const [x, z, y = 0] = point,
        pos = a.pos;
      const d = max(0.01, span(pos, point));
      const dx = (pos[0] - x) / d,
        dz = (pos[1] - z) / d;
      a.photo([x + dx * from + dz * 0.329, z + dz * from - dx * 0.329, y + raise], [x, z, y], fov);
    },
    animate(fn) {
      a.tickers.push(fn);
    },
    actor(o) {
      a.actors.push(o);
      return o;
    },
    play(device) {
      cam.device?.clear();
      ctx.clear();
      cam.device = a.device = device;
    },
    stop(device) {
      if (cam.device === device) cam.device = null;
      if (a.device === device) {
        a.device = null;
        ctx.clear();
      }
    },
    restore() {
      const where = standing(a, a.s.perch) ? a.s.perch : entrance;
      const small = a.s.rider ? a.s.rider === 'rat' : !!where[4];
      if (small !== (ctx.P.form === 'rat')) swapForm();
      arrive(ctx, where);
      a.rail.resume();
    },
    name() {
      const p = a.pos;
      let result = 'Night Fair',
        d = span(p, entrance);
      for (const stop of Object.values(stops)) {
        const range = span(p, stop.at);
        if (range < d) {
          d = range;
          result = stop.name;
        }
      }
      if (d < 1.46) return result;
      for (const [name, x, z] of quarters) {
        const gap = hypot(p[0] - x, p[1] - z);
        if (gap < d) {
          d = gap;
          result = name;
        }
      }
      return result;
    },
    plan() {
      map ??= areaMap(a);
      return map();
    },
    invalidate() {
      a.routes = {};
      a.revision++;
    },
    waterAt() {
      return undefined;
    },
    clamber() {
      return null;
    },
    surfaceBox: { x1: X - width / 2, x2: X + width / 2, z1: Z - depth / 2, z2: Z + depth / 2, y: 0 },
    enter() {
      if (annexFloor() === a) return;
      annexFloor()?.exit();
      oldFog = scene.fog.clone();
      setAnnexFloor(a);
      group.visible = true;
      a.time = a.since = 0;
      a.shot = null;
      for (const c of a.solids) if (c.envelope) Object.assign(c, c.envelope);
      colliders.push(...a.solids);
      floors.push(a.surfaceBox);
      indexWorld();
      a.invalidate();
      for (const o of a.actors) o.reset?.();
      for (const fn of a.tickers) fn(0, 0, true);
    },
    exit() {
      release();
      a.rideShot = null;
      a.device?.clear();
      for (const o of a.actors) o.stop?.();
      if (annexFloor() !== a) return;
      setAnnexFloor(null);
      group.visible = false;
      if (lights)
        for (const lamp of lights) {
          lamp.intensity = 0;
          lamp.userData.source = null;
        }
      scene.fog.color.copy(oldFog.color);
      scene.fog.density = oldFog.density;
      setDaylight(ctx.phase);
      remove(colliders, a.solids);
      remove(floors, [a.surfaceBox]);
      indexWorld();
    },
    update(dt) {
      const p = a.pos;
      if (abs(p[0]) > 27.008 || abs(p[1]) > 26.008) {
        a.device?.clear();
        a.restore();
      }
      glint.visible = false;
      if (!dialog.open) a.shot = null;
      const d = dialog.open ? 0 : dt;
      a.time += d;
      for (const fn of a.tickers) fn(d, a.time, false, dt);
      remember(a, d);
    },
    action() {
      if (a.device) return a.device.action?.();
      return a.air.offer() ?? action(a, a.spots);
    },
    call() {
      if (!a.device) action(a, a.calls)?.use();
      a.story?.event('call');
    },
    light(dt, p, { lamps, sun, fill }) {
      lights = lamps;
      scene.fog.color.set(0x475477);
      scene.fog.density = 0.0195;
      renderer.toneMappingExposure = 1.094;
      sun.position.copy(sun.target.position);
      sun.position.x -= 28;
      sun.position.y += 33;
      sun.position.z -= 21;
      sun.color.set(0xcfdcff);
      sun.intensity = 2.32;
      fill.color.set(0xb3cdfa);
      fill.groundColor.set(0xf3ad8f);
      fill.intensity = 1.26;
      // A little hysteresis keeps two adjacent lanterns from swapping in a bend.
      for (const src of a.lights)
        src.score =
          (src.intensity / (1 + src.position.distanceToSquared(p))) *
          (lamps.some((l) => l.userData.source === src) ? 1.182 : 1);
      a.lights.sort((u, v) => v.score - u.score);
      for (const lamp of lamps) {
        const old = lamp.userData.source;
        if (old && a.lights.includes(old) && a.lights.indexOf(old) < lamps.length) continue;
        lamp.userData.source = null;
        lamp.intensity = 0;
      }
      for (const lamp of lamps) {
        const src = (lamp.userData.source ??= a.lights.find((s) => !lamps.some((l) => l.userData.source === s)));
        if (!src) continue;
        lamp.position.copy(src.position);
        lamp.color.copy(src.color);
        lamp.distance = src.distance;
        lamp.intensity = T.MathUtils.damp(lamp.intensity, src.intensity, 9.6, dt);
      }
    },
  };
  group.visible = glint.visible = false;
  return a;
}

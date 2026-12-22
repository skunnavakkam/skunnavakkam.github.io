import { scene, renderer, camera, colliders, floors, rayColliders } from './engine.js';
import { T, at, halo, weld } from './observatory-art.js';
import { annexFloor, setAnnexFloor } from './annex-space.js';
import { indexWorld, FORMS, cam, resumePerch } from './player.js';
import { updateCamera, centreView } from './camera.js';
import { setDaylight } from './daylight.js';
import { dialog } from './hud.js';
import { route } from './paths.js';
import { X, Z, width, depth, local, zone, districts, bearing, gate, span, wrap } from './observatory-plan.js';
import { ids } from './observatory-book.js';
const { abs, PI, max, min, sin } = Math;
const { damp } = T.MathUtils;
const vec = ([x, z, y]) => new T.Vector3(X + x, y, Z + z);
const value = (q) => (typeof q === 'function' ? q() : q);
export function arrive(ctx, [x, z, y = 0, angle = PI], campus = false) {
  ctx.clear();
  const p = ctx.P;
  p.pos.set((campus ? 0 : X) + x, y, (campus ? 0 : Z) + z);
  p.group.position.copy(p.pos);
  p.group.rotation.set(0, angle, 0);
  p.vel.set(0, 0, 0);
  p.onGround = true;
  p.vy = p.speed = p.crouch = p.bend = p.coyote = p.kick = p.jumpQueue = 0;
  p.pounce = p.loadJump = p.stanceHeight = p.incline = p.tread = null;
  p.swimming = p.inWater = p.dipped = false;
  p.swimTime = 0;
  p.yaw = p.bearing = angle;
  cam.yaw = angle - PI;
  cam.pitch = p.fp ? -0.048 : 0.173;
  cam.lift = cam.tilt = cam.roof = 0;
  cam.tgt.copy(p.pos);
  cam.tgt.y += FORMS[p.form].h * 0.86;
  centreView();
  updateCamera(p, FORMS[p.form], 0, true);
}
const remove = (list, pieces) => {
  const gone = new Set(pieces);
  for (let i = list.length - 1; i >= 0; i--) if (gone.has(list[i])) list.splice(i, 1);
};
function interaction(a, sites) {
  const p = a.p,
    pos = a.pos;
  const chest = pos[2] + FORMS[p.form].h * 0.82;
  let best = Infinity,
    near = null;
  for (const q of sites) {
    const here = value(q.here);
    if (!here) continue;
    const [x, z, h = 0.23] = here,
      dx = x - pos[0],
      dz = z - pos[1],
      d = span(pos, here);
    if (d > q.range || chest < h - (q.up ?? 0.802) || chest > h + (q.down ?? 0.491)) continue;
    const score = d + abs(h - chest) * 0.273 - (q.priority ?? 0);
    if (score >= best) continue;
    const label = value(q.label);
    if (!label) continue;
    const y = max(chest, h) + 0.025;
    if (d > 0.164 && rayColliders(p.pos.x, y, p.pos.z, dx / d, 0, dz / d, d) < d - (q.lip ?? 0.206)) continue;
    best = score;
    near = {
      label,
      use() {
        if (!a.ctx.active || annexFloor() !== a || dialog.open || a.device || !value(q.label)) return;
        a.ctx.clear();
        a.remember(true);
        a.shot = null;
        a.release();
        q.use();
      },
      highlight(t) {
        a.glint.visible = true;
        a.glint.position.set(x, h + 0.045, z);
        a.glint.scale.setScalar(q.size ?? 0.384);
        a.glint.material.opacity = 0.238 + 0.039 * sin(t * 2.45);
      },
    };
  }
  return near;
}
function paperMap(a) {
  const page = document.createElement('canvas');
  page.width = width * 26;
  page.height = depth * 26;
  const c = page.getContext('2d');
  c.setTransform(26, 0, 0, 26, page.width / 2, page.height / 2);
  function rect(x, z, w, h, col) {
    c.fillStyle = col;
    c.fillRect(x - w / 2, z - h / 2, w, h);
  }
  function round(x, z, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, z, r, 0, PI * 2);
    c.fill();
  }
  rect(0, 0, width, depth, '#1f4f4c');
  rect(0, 0, 48.25, 41.67, '#357464');
  for (const x of [-21, 21]) rect(x, 0, 2, 38, '#546863');
  for (const z of [-18, 18]) rect(0, z, 44, 3, '#646455');
  rect(0, 0, 4, 40, '#596d6a');
  rect(0, 0, 44, 3, '#596d6a');
  for (const x of [-1, 1]) {
    rect(x * 6.92, -14.29, 14.16, 1.688, '#596d6a');
    rect(x * 13, 6, 1.58, 12, '#596d6a');
    round(x * 14.421, -12.93, 5.55, '#927858');
    round(x * 14.421, -12.93, 5.326, '#365764');
    round(x * 14.421, 10.64, 4, '#9b7d4c');
    round(x * 14.421, 10.64, 3.81, '#836e5a');
  }
  round(-14.414, 10.66, 2.342, '#26939c');
  rect(0, 0, 15.56, 15.56, '#233449');
  round(0, 0, 7.556, '#39556a');
  round(0, 0, 3, '#295970');
  rect(0, 10.949, 15.493, 6.171, '#345061');
  rect(0, -10.13, 9.87, 4.719, '#31545a');
  for (const x of [-12.839, 12.839]) rect(x, 0, 10.18, 10.546, '#395664');
  for (const o of a.solids) {
    if (o.bot > 0.4 || o.top < 0.25 || o.map === false) continue;
    const w = o.x2 - o.x1,
      d = o.z2 - o.z1;
    const x = (o.x2 + o.x1) * 0.5 - X,
      z = (o.z2 + o.z1) * 0.5 - Z;
    const col = o.top > 2 ? '#ecd8ae' : '#182c43bb';
    if (o.outer) round(x, z, o.outer, col);
    else rect(x, z, max(w, 0.114), max(d, 0.114), col);
  }
  return page;
}
export function hillFloor(ctx) {
  const root = at(X, 0, Z, 0, ctx.group);
  const fixed = at(0, 0, 0, 0, root),
    live = at(0, 0, 0, 0, root);
  const glint = halo(live, 0, 0, 0, 0.3, 0xffce7c);
  let before,
    lampsUsed,
    plan,
    quiet = 0,
    study,
    house = 0;
  function release() {
    if (study) cam.anchored = false;
    study = null;
  }
  const a = {
    root,
    live,
    fixed,
    ctx,
    p: ctx.P,
    glint,
    solids: [],
    spots: [],
    calls: [],
    lights: [],
    ticks: [],
    rest: [],
    props: {},
    mapTitle: 'Sea Gate',
    cx: X,
    cz: Z,
    left: X - width / 2,
    top: Z - depth / 2,
    width,
    depth,
    surface: 'carpet',
    get water() {
      const d = span(a.pos, [-14.421, 10.642]);
      return max(0, 1 - d / 8) * (a.device ? 0.014 : 0.103);
    },
    places: Object.values(districts).map(([name, x, z, n]) => [name, X + x, Z + z, n]),
    routes: {},
    revision: 0,
    surfaceBox: { x1: X - 24.55, x2: X + 24.55, z1: Z - 21.3, z2: Z + 21.3, y: 0 },
    time: 0,
    device: null,
    shot: null,
    release,
    get s() {
      return ctx.state;
    },
    get pos() {
      return local(ctx.P.pos);
    },
    get night() {
      return a.s.step < ids.morning;
    },
    get period() {
      return a.night ? 'After closing' : 'First light';
    },
    get frame() {
      if (dialog.open && a.shot) return a.shot;
      if (a.device) return a.device.frame;
      if (!study) return null;
      if (
        a.p.fp ||
        span(a.pos, study.origin) > study.limit ||
        abs(wrap(cam.yaw - study.yaw)) > 0.051 ||
        abs(cam.pitch - study.pitch) > 0.074
      ) {
        release();
        return null;
      }
      return study.frame;
    },
    point(here, label, use, extra = {}) {
      const q = { here, label, use, range: 1.013, ...extra };
      (q.call ? a.calls : a.spots).push(q);
      return q;
    },
    block(x, z, w, d, top, bot = 0, extra = {}) {
      const c = { x1: X + x - w / 2, x2: X + x + w / 2, z1: Z + z - d / 2, z2: Z + z + d / 2, top, bot, ...extra };
      a.solids.push(c);
      return c;
    },
    round: (x, z, r, top, bot = 0) => a.block(x, z, 2 * r, 2 * r, top, bot, { cx: X + x, cz: Z + z, outer: r }),
    lamp(x, y, z, intensity = 4, distance = 5, color = 0xffc480) {
      const lamp = { position: vec([x, z, y]), color: new T.Color(color), intensity, distance, score: 0 };
      a.lights.push(lamp);
      return lamp;
    },
    animate(fn) {
      a.ticks.push(fn);
    },
    sight(eye, focus, vertical = 46, horizontal = 0, wide = false) {
      const fov = max(
        vertical,
        min(125, (Math.atan(Math.tan((horizontal * PI) / 360) / max(0.32, camera.aspect)) * 360) / PI),
      );
      return { eye: vec(eye), focus: vec(focus), fov, wide };
    },
    photo(...args) {
      a.shot = a.sight(...args);
    },
    portrait([x, z, h = 0.323], size = 0.48) {
      const [u, v] = a.pos,
        dist = max(span([u, v], [x, z]), 0.03);
      const sx = (u - x) / dist,
        sz = (v - z) / dist;
      const height = h + size * 0.34;
      // Decide which shoulder has room for the lens. Do not push a camera
      // through the back of a seat when both subjects are on the carpet.
      let best = -1,
        eye;
      for (const rot of [0.763, -0.763, 1.19, -1.19, 0]) {
        const dx = sx * Math.cos(rot) + sz * Math.sin(rot),
          dz = sz * Math.cos(rot) - sx * Math.sin(rot);
        const wanted = max(0.55, size * 2.683);
        const arm = rayColliders(X + x, height, Z + z, dx, 0, dz, wanted + 0.115) - 0.102;
        const score = arm - 0.087 * abs(rot) - (!rot ? 0.375 : 0);
        if (score > best) {
          best = score;
          eye = [x + dx * arm, z + dz * arm, height];
        }
      }
      if (best < 0.181) return;
      a.photo(eye, [x, z, h - size * 0.144], 42, 36);
    },
    watch(eye, focus, vertical, horizontal, limit = 1.13) {
      release();
      if (a.p.fp || a.device) return;
      cam.anchored = true;
      const angle = bearing(focus, eye);
      cam.yaw = angle;
      cam.pitch = 0.233;
      study = {
        frame: a.sight(eye, focus, vertical, horizontal),
        yaw: angle,
        pitch: cam.pitch,
        origin: a.pos,
        limit,
      };
    },
    play(device) {
      cam.device?.clear();
      release();
      ctx.clear();
      a.shot = null;
      a.device = cam.device = device;
    },
    stop(device) {
      if (cam.device === device) cam.device = null;
      if (a.device === device) {
        if (device.sightline) a.p.bodies[a.p.form].group.visible = !a.p.fp;
        a.device = null;
        ctx.clear();
      }
    },
    action() {
      if (a.device) return { label: a.device.label, use: () => a.device?.key('KeyE') };
      if (dialog.open || !ctx.P.onGround || ctx.P.busy || ctx.P.resting || route.points.length) return null;
      return interaction(a, a.spots);
    },
    call() {
      if (!a.device && ctx.P.onGround && !ctx.P.busy && !ctx.P.resting && !dialog.open)
        interaction(a, a.calls)?.use();
    },
    accepts(x, y, z) {
      return abs(x - X) < 24.01 && abs(z - Z) < 20.913 && y > -0.03 && y < 3.17;
    },
    remember(force = false) {
      const p = a.p;
      if (!p.onGround || p.busy || p.pounce || p.loadJump || !a.s.inside || a.device || dialog.open) return;
      if (!force && quiet < 0.245) return;
      quiet = 0;
      const { x, y, z } = p.pos;
      if (a.accepts(x, y, z))
        a.s.perch = [
          x,
          y,
          z,
          Number(p.form === 'rat'),
          wrap(p.yaw),
          wrap(cam.yaw),
          p.fp ? cam.shoulderPitch : cam.pitch,
        ].map((k) => +k.toFixed(4));
    },
    restore() {
      const foot = a.s.perch;
      arrive(ctx, gate);
      if (resumePerch(foot, a)) {
        ctx.P.bearing = ctx.P.yaw;
        ctx.P.group.rotation.set(0, ctx.P.yaw, 0);
        ctx.P.vel.set(0, 0, 0);
      }
    },
    plan() {
      return (plan ??= paperMap(a));
    },
    name() {
      return districts[zone(a.pos)][0];
    },
    foot(p) {
      if (p.y > 0.15) return 'wood';
      const d = zone(local(p));
      return d === 'house' || d === 'wings' ? 'carpet' : d === 'booth' || d === 'machine' ? 'wood' : 'concrete';
    },
    waterAt() {
      return undefined;
    },
    clamber() {
      return null;
    },
    enter() {
      if (annexFloor() === a) return;
      annexFloor()?.exit();
      before = scene.fog.clone();
      setAnnexFloor(a);
      root.visible = true;
      a.time = quiet = house = 0;
      a.shot = null;
      a.routes = {};
      a.revision++;
      colliders.push(...a.solids);
      floors.push(a.surfaceBox);
      indexWorld();
      for (const f of a.ticks) f(0, 0, true);
    },
    exit() {
      release();
      a.device?.clear();
      a.shot = null;
      for (const f of a.rest) f();
      if (annexFloor() !== a) return;
      setAnnexFloor(null);
      root.visible = false;
      if (lampsUsed)
        for (const lamp of lampsUsed) {
          lamp.intensity = 0;
          lamp.userData.source = null;
        }
      scene.fog.color.copy(before.color);
      scene.fog.density = before.density;
      setDaylight(ctx.phase);
      remove(colliders, a.solids);
      remove(floors, [a.surfaceBox]);
      indexWorld();
    },
    compile() {
      weld(fixed);
    },
    update(dt) {
      glint.visible = false;
      const [x, z, y] = a.pos;
      if (abs(x) > 24.519 || abs(z) > 21.466 || y < -0.055) arrive(ctx, gate);
      quiet += dt;
      a.time += dt;
      a.remember();
      a.device?.tick?.(dt);
      // The normal camera has already selected a body this frame. A seat
      // puts the lens at whisker height, inside that same body.
      if (a.device?.sightline || a.props.trial !== undefined || (dialog.open && a.shot?.observer))
        a.p.bodies[a.p.form].group.visible = false;
      for (const f of a.ticks) f(dt, a.time, false);
    },
    light(dt, p, { lamps, sun, fill }) {
      lampsUsed = lamps;
      const room = zone(a.pos),
        night = a.night;
      const indoors = ['house', 'wings', 'booth', 'machine', 'foyer'].includes(room);
      const show = a.device?.dark || (room === 'house' && a.s.theatre === 'dark');
      house = damp(house, show ? 1 : 0, 6, dt);
      scene.fog.color.set(night ? 0x293555 : 0xbe907d);
      scene.fog.density = indoors ? 0.019 : 0.014;
      renderer.toneMappingExposure = 1.083 - house * 0.143;
      sun.position.copy(sun.target.position);
      sun.position.x -= 22;
      sun.position.y += 26;
      sun.position.z += 9;
      sun.color.set(night ? 0xc2dbff : 0xffd095);
      sun.intensity = (night ? 1.438 : 2.871) * (1 - house * 0.911);
      fill.color.set(night ? 0xcddcff : 0xffe4c2);
      fill.groundColor.set(night ? 0xa87983 : 0xf69d77);
      fill.intensity = (night ? (indoors ? 1.717 : 1.398) : 1.719) * (1 - house * 0.776);
      for (const l of a.lights)
        l.score =
          (l.intensity / (1 + l.position.distanceToSquared(p))) *
          (lamps.some((q) => q.userData.source === l) ? 1.21 : 1);
      a.lights.sort((u, v) => v.score - u.score);
      for (const lamp of lamps) {
        const l = lamp.userData.source;
        if (l && a.lights.slice(0, lamps.length).includes(l)) continue;
        lamp.userData.source = null;
        lamp.intensity = 0;
      }
      for (const lamp of lamps) {
        const l = (lamp.userData.source ??= a.lights.find((h) => !lamps.some((q) => q.userData.source === h)));
        if (!l) continue;
        lamp.position.copy(l.position);
        lamp.color.copy(l.color);
        lamp.distance = l.distance;
        lamp.intensity = damp(lamp.intensity, l.intensity * (1 - house * 0.91), 9, dt);
      }
    },
  };
  root.visible = glint.visible = false;
  return a;
}

import { scene, renderer, colliders, floors } from './engine.js';
import { indexWorld } from './player.js';
import { annexFloor, setAnnexFloor } from './annex-space.js';
import { arrive } from './annex-floor.js';
import { setDaylight } from './daylight.js';
import { T, V, group, release } from './orchard-craft.js';
import { WIDTH, DEPTH, LOW, WATER, left, survey, clamp } from './orchard-land.js';
import { hillside, paths } from './orchard-map.js';
import { moss, meadowGrass, vista } from './orchard-hills.js';
import { woodland } from './orchard-boughs.js';
import { atmosphere } from './orchard-weather.js';
import { village } from './orchard-buildings.js';
import { pollinators } from './orchard-flight.js';
const { abs, hypot, sin, cos, max } = Math;
const skyColor = new T.Color(0xf7e6cf);
const fogBlue = new T.Color(0xaecddd);
const fogGold = new T.Color(0xf4c197);
const remove = (list, items) => {
  const old = new Set(items);
  for (let i = list.length - 1; i >= 0; i--) if (old.has(list[i])) list.splice(i, 1);
};
export function terrace(ctx, id) {
  const x0 = left(id),
    z0 = LOW;
  const root = group(ctx.group, x0, 0, z0);
  const land = survey(id),
    { ground } = land;
  const floor = { x1: x0, x2: x0 + WIDTH, z1: z0, z2: z0 + DEPTH, y: 0 };
  let solids = [],
    oldFog,
    usedLights,
    lastPhase;
  const a = {
    ctx,
    id,
    land,
    group: root,
    left: x0,
    top: z0,
    width: WIDTH,
    depth: DEPTH,
    cx: x0 + WIDTH / 2,
    cz: z0 + DEPTH / 2,
    solids: [],
    lights: [],
    ticks: [],
    clearings: [],
    routes: {},
    revision: 0,
    water: 0,
    surface: 'grass',
    outside: { birds: 0.129, night: 0.084 },
    period: 'Windfalls',
    night: false,
    windClock: { value: 0 },
    wall(x, z, w, d, h, b = 0, props = {}) {
      const c = {
        x1: x0 + x - w / 2,
        x2: x0 + x + w / 2,
        z1: z0 + z - d / 2,
        z2: z0 + z + d / 2,
        top: h,
        bot: b,
        ...props,
      };
      a.solids.push(c);
      return c;
    },
    round(x, z, r, h, b = 0, props = {}) {
      return a.wall(x, z, 2 * r, 2 * r, h, b, { outer: r, cx: x + x0, cz: z + z0, ...props });
    },
    trunk(x, z, r, h) {
      return a.round(x, z, r, ground(x, z) + h, ground(x, z) - 0.33, { tree: true });
    },
    lamp(x, y, z, tint, amount, range) {
      a.lights.push({ point: V(x0 + x, y, z0 + z), tint, amount, range });
    },
    foot(p) {
      const x = p.x - x0,
        z = p.z - z0;
      if (id === 1 && abs(z - 26) < 1.18 && abs(x - 28) < 10) return 'wood';
      if (id === 0 && abs(12 - x) < 1.6 && z > 29) return 'concrete';
      return p.y - ground(x, z) > 0.193 ? 'wood' : land.path(x, z) < 0.79 ? 'concrete' : 'grass';
    },
    waterAt(p) {
      if (!p || id !== 1) return;
      const x = p.x - x0,
        z = p.z - z0;
      if (abs(x - 28) < 9.3 && abs(z - 26) < 8.5 && ground(x, z) < WATER - 0.011) return WATER;
    },
    clamber(P, angle) {
      const { x, y, z } = P.pos;
      for (let d = 0.211; d < 0.793; d += 0.066) {
        const u = x + d * sin(angle),
          v = z + d * cos(angle);
        let h = ground(u - x0, v - z0);
        for (const c of a.solids) if (!c.land && c.x1 < u && u < c.x2 && c.z1 < v && v < c.z2) h = max(h, c.top);
        const rise = h - y;
        if (h > WATER && rise < (P.form === 'cat' ? 0.614 : 0.35)) return { x: u, z: v, heading: angle, rise };
      }
      return null;
    },
    reconcile() {
      if (annexFloor() === a) {
        remove(colliders, solids);
        solids = a.solids.slice();
        colliders.push(...solids);
        indexWorld();
      }
      a.invalidate();
    },
    arrive(x, z, angle, at = ground(x, z)) {
      arrive(ctx, x + x0, z + z0, angle, at + 0.006);
    },
    enter() {
      if (annexFloor() === a) return;
      annexFloor()?.exit();
      oldFog = scene.fog.clone();
      lastPhase = -1;
      setAnnexFloor(a);
      root.visible = true;
      floors.push(floor);
      a.reconcile();
      if (a.season) setDaylight(a.season.sun);
    },
    exit() {
      if (annexFloor() !== a) return;
      setAnnexFloor(null);
      root.visible = false;
      remove(colliders, solids);
      remove(floors, [floor]);
      solids = [];
      indexWorld();
      if (usedLights)
        for (const lamp of usedLights) {
          lamp.intensity = 0;
          lamp.userData.source = null;
        }
      scene.fog.color.copy(oldFog.color);
      scene.fog.density = oldFog.density;
      setDaylight(ctx.phase);
    },
    retire() {
      a.exit();
      a.grove.lose();
      release(root);
    },
    seasonView(season, apples = {}, newTrees = {}) {
      a.season = season;
      a.period = season.period;
      a.night = season.sun === 3;
      a.tintGround(season);
      a.grassSeason(season);
      a.shadeRidge(season);
      a.grove.season(season, apples, newTrees);
      a.chambers?.(newTrees.snag?.size === 0);
      if (annexFloor() === a) setDaylight(season.sun);
      a.reconcile();
    },
    update(dt, t) {
      a.windClock.value = t;
      const p = ctx.P.pos;
      if (!a.season) return;
      const x = p.x - x0,
        z = p.z - z0;
      if (x < 0.19 || x > WIDTH - 0.19 || z < 0.19 || z > DEPTH - 0.19 || p.y < 1.5) {
        if (id === 0) a.arrive(12, 27.9, Math.PI);
        else a.arrive(28, 35.56, Math.PI);
        return;
      }
      const tunnel = id === 0 && abs(x - 12) < 1.56 && z > 29;
      a.outside.birds = tunnel ? 0.034 : 0.116;
      a.water = a.season.rain ? 0.115 : id === 1 ? clamp(0.233 - 0.012 * hypot(x - 31, z - 19), 0.046, 0.216) : 0;
      for (const fn of a.ticks) fn(dt, t, p);
    },
    light(dt, p, { lamps, sun, fill }) {
      if (!a.season) return;
      usedLights = lamps;
      if (lastPhase !== ctx.phase) {
        setDaylight(a.season.sun);
        lastPhase = ctx.phase;
      }
      const golden = a.season.sun === 1 || a.season.sun === 2;
      scene.fog.density = a.night ? 0.017 : 0.0114;
      scene.fog.color.copy(a.night ? nightSky : golden ? fogGold : skyColor);
      if (!a.night) scene.fog.color.lerp(fogBlue, golden ? 0.16 : 0.54);
      sun.target.position.y = 5.7;
      sun.position.y += 5.7;
      fill.intensity = a.night ? 0.974 : golden ? 1.527 : 1.928;
      renderer.toneMappingExposure = a.night ? 1.245 : 1.042;
      for (const l of a.lights) l.d = l.point.distanceToSquared(p);
      a.lights.sort((l, r) => l.d - r.d);
      for (const [i, lamp] of lamps.entries()) {
        const src = a.lights[i];
        lamp.userData.source = null;
        if (!src) {
          lamp.intensity = 0;
          continue;
        }
        lamp.position.copy(src.point);
        lamp.color.set(src.tint);
        lamp.distance = src.range;
        lamp.intensity = src.amount * clamp((36 - src.d) / 26) * (a.night ? 1.33 : 1);
      }
    },
  };
  root.visible = false;
  a.grove = woodland(a);
  moss(a);
  vista(a);
  village(a);
  meadowGrass(a);
  hillside(a);
  paths(a);
  atmosphere(a);
  a.visit = pollinators(a);
  return a;
}
const nightSky = new T.Color(0x4c5275);

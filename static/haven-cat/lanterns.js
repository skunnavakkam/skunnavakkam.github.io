// Linden Street borrows the regular renderer, sun, camera and player. The
// walkable meshes and their contacts enter and leave with the same ticket.
import { colliders, floors } from './engine.js';
import { planLevel } from './paths.js';
import { indexWorld } from './player.js';
import { annexFloor, setAnnexFloor } from './annex-space.js';
import { T, kit, at } from './street-craft.js';
import { blockX, mailbag, flatFloor } from './street-chart.js';
import { satchel } from './post-road.js';
import { avenue } from './street-market.js';
import { pavementShadows } from './street-shade.js';
import { cage } from './street-lift.js';
import { plot } from './street-plan.js';
const { round } = Math;
const cut = (array, parts) => {
  const set = new Set(parts);
  for (let i = array.length - 1; i >= 0; i--) if (set.has(array[i])) array.splice(i, 1);
};
const local = new T.Vector3();
export function lanterns(ctx) {
  const parent = at(blockX, 0, 0, 0, ctx.group);
  parent.visible = false;
  const b = kit(parent);
  const bag = satchel(at(mailbag[0], 0.081, mailbag[1], 1.72, parent));
  b.spot(mailbag[0], 0.081, mailbag[1], 1.18, 0.847);
  b.hit(mailbag[0] - 0.169, mailbag[1] - 0.304, mailbag[0] + 0.169, mailbag[1] + 0.304, 0.492, 0.081);
  avenue(b, ctx);
  cage(b, ctx);
  b.build();
  pavementShadows(b);
  const base = { x1: blockX - 28, z1: -3, x2: blockX + 29, z2: 48, y: 0 };
  const map = plot(ctx, b);
  let lit = null,
    last = -1;
  const area = {
    bag,
    b,
    revision: 0,
    left: blockX - 28,
    top: -3,
    width: 58,
    depth: 52,
    cx: blockX + 1,
    cz: 23,
    routes: {},
    outside: { birds: 0.083, night: 0.049 },
    water: 0,
    surface: 'concrete',
    atlas: map.atlas,
    get places() {
      return map.places;
    },
    get lift() {
      return b.lift;
    },
    get passenger() {
      return !!b.lift?.riding;
    },
    name() {
      return map.name(local);
    },
    foot(p) {
      return p.y >= 18 || ['bookshop', 'flat'].includes(map.inside(local)) ? 'wood' : 'concrete';
    },
    accepts: (x, y, z) => x > blockX - 26 && x < blockX + 28 && z > -2 && z < 47 && y >= -0.01 && y < 31.36,
    plan() {
      return map.plan();
    },
    planWalk(x, z, p, form, task) {
      if (b.lift.riding || (p.y > 1.233 && p.y < flatFloor - 0.044)) return [];
      const high = p.y >= flatFloor - 0.044;
      if (task?.level != null && Boolean(task.level) !== high) {
        // A long walk ends at the call button. The player boards or
        // takes the stairs, and asks again on the other floor.
        x = blockX + (high ? 22.383 : 26.384);
        z = 11.918;
      }
      return planLevel(x, z, p, form, high ? flatFloor : 0);
    },
    waterAt() {
      return null;
    },
    clamber() {
      return null;
    },
    enter() {
      if (annexFloor() === area) {
        area.routes = {};
        for (const o of b.moving) o.reset?.();
        area.revision++;
        last = -1;
        return;
      }
      annexFloor()?.exit();
      setAnnexFloor(area);
      parent.visible = true;
      parent.updateMatrixWorld(true);
      area.routes = {};
      colliders.push(...b.solids);
      floors.push(base);
      for (const o of b.moving) o.prepare?.();
      indexWorld();
      for (const o of b.moving) o.reset?.();
      area.revision++;
      last = -1;
    },
    exit() {
      if (annexFloor() !== area) return;
      parent.visible = false;
      for (const o of b.moving) o.stop?.();
      setAnnexFloor(null);
      cut(colliders, b.solids);
      cut(floors, [base]);
      if (lit)
        for (const lamp of lit) {
          lamp.intensity = 0;
          lamp.userData.source = null;
        }
      indexWorld();
    },
    update(dt, t) {
      b.night = ctx.W.night || 0;
      bag.update();
      local.copy(ctx.P.pos);
      local.x -= blockX;
      if (last !== map.level(local)) {
        last = map.level(local);
        area.revision++;
      }
      for (const q of b.staticLayers)
        if (q.range) {
          q.item.visible = q.bounds.distanceToPoint(local) < q.range;
        }
      area.surface = local.y > 17.9 ? 'wood' : 'concrete';
      for (const a of b.moving) a.update?.(dt, t, local);
      for (const f of b.jobs) f(dt, t, local);
    },
    action() {
      for (const a of b.moving) {
        const offer = a.action?.(local);
        if (offer) return offer;
      }
    },
    light(dt, p, { sun, lamps }) {
      // Track upstairs landings too. Centre in small discrete increments
      // to prevent the sunlight crawling along the window bars.
      const h = round(p.y * 0.5) * 2;
      sun.target.position.y = h;
      sun.position.y += h;
      const indoor = map.inside(local);
      area.outside.birds = indoor ? 0.013 : 0.083;
      area.outside.night = indoor ? 0.009 : 0.049;
      const sources = b.lights;
      lit = lamps;
      for (const l of sources) {
        const delta = l.position.distanceToSquared(p);
        l.score = l.inside === indoor && delta <= l.distance * l.distance ? l.power / (1 + delta) : 0;
      }
      sources.sort((a, b) => b.score - a.score);
      for (const lamp of lamps) {
        const prev = lamp.userData.source;
        const i = sources.indexOf(prev);
        if (i < 0 || !prev.score || i >= lamps.length) {
          lamp.intensity *= Math.exp(-dt * 12);
          if (i < 0 || lamp.intensity < 0.04) {
            const fresh = sources.find((s) => s.score > 0 && !lamps.some((l) => l.userData.source === s));
            lamp.userData.source = fresh ?? null;
            lamp.intensity = 0;
            if (!fresh) continue;
            lamp.position.copy(fresh.position);
            lamp.color.copy(fresh.color);
            lamp.distance = fresh.distance;
          } else continue;
        }
        lamp.intensity += (lamp.userData.source.power - lamp.intensity) * (1 - Math.exp(-dt * 10));
      }
    },
  };
  return area;
}

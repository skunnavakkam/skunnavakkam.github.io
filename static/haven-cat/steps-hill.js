import { colliders, floors } from './engine.js';
import { indexWorld } from './player.js';
import { annexFloor, setAnnexFloor } from './annex-space.js';
import { underneath } from './steps-under.js';
import { X, bounds, here, inHouse } from './steps-chart.js';
import { at, kit } from './steps-kit.js';
import { steps } from './steps-stone.js';
import { houses } from './steps-houses.js';
import { terminus } from './steps-stop.js';
import { borough } from './steps-bay.js';
import { hillside } from './steps-garden.js';
import { footpaths } from './steps-paths.js';
import { slicks } from './steps-waterlight.js';
import { furnish } from './steps-rooms.js';
import { equipment } from './steps-rigging.js';
import { storm } from './steps-rain.js';
import { survey } from './steps-map.js';
export function hill(ctx) {
  const parent = at(X, 0, 0, 0, ctx.group);
  const b = kit(parent);
  steps(b);
  houses(b);
  furnish(b);
  equipment(b);
  terminus(b);
  borough(b);
  hillside(b);
  slicks(b);
  b.build();
  parent.visible = false;
  const paths = footpaths(b);
  const map = survey(b),
    sky = storm(b, ctx);
  const base = { x1: X - 27, z1: -4, x2: X + 27, z2: 47.5, y: 0 };
  const cut = (list, items) => {
    const set = new Set(items);
    for (let i = list.length - 1; i >= 0; i--) if (set.has(list[i])) list.splice(i, 1);
  };
  const area = {
    ...bounds,
    b,
    mapTitle: 'The Hundred Steps',
    get period() {
      return ctx.state.complete ? 'After rain' : 'Storm';
    },
    get night() {
      return !ctx.state.complete;
    },
    outside: { birds: 0, night: 0 },
    water: 0.09,
    routes: {},
    revision: 0,
    surface: 'concrete',
    places: map.places,
    plan: map.plan,
    light: sky.light,
    mix: sky.mix,
    clamber: sky.clamber,
    waterAt: sky.waterAt,
    name() {
      const { x, y, z } = ctx.P.pos;
      return underneath(x - X, y, z) ? 'Below the landing' : here(x - X, z);
    },
    foot(p) {
      return inHouse(p.x - X, p.z) ? 'wood' : 'concrete';
    },
    accepts(x, y, z) {
      return Math.abs(x - X) < 26.79 && z > -3.91 && z < 47.32 && y >= 0.08 && y < 23;
    },
    paths,
    planWalk: paths.planWalk,
    sync() {
      if (b.sync(ctx.state)) {
        paths.clear();
        map.rebuild();
        area.routes = {};
        sky.replot();
        area.revision++;
      }
    },
    enter() {
      if (annexFloor() !== area) {
        annexFloor()?.exit();
        setAnnexFloor(area);
        parent.visible = true;
        parent.updateMatrixWorld(true);
        colliders.push(...b.list);
        floors.push(base);
        indexWorld();
        sky.enter();
      }
      area.sync();
    },
    update(dt, t) {
      area.sync();
      sky.update(dt, t);
      area.water = Math.max(0.011, 0.115 - 0.012 * Math.abs(ctx.P.pos.x - X));
      for (const fn of b.ticks) fn(dt, t, ctx);
    },
    exit() {
      if (annexFloor() !== area) return;
      setAnnexFloor(null);
      parent.visible = false;
      cut(colliders, b.list);
      cut(floors, [base]);
      sky.exit();
      indexWorld();
    },
  };
  return area;
}

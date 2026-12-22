// Timber put up for Friday's window work. The cat can climb it only after
// the old latch releases the first flight over the balcony balustrade.
import { THREE as T, colliders } from './engine.js';
import { mergeScenery } from './batch.js';
import { clearPaths } from './paths.js';
import { indexWorld } from './player.js';
import { stairTower, ridgewalk } from './roof-work.js';
import { weatherHouse } from './weather-house.js';
import { flyer } from './high-kite.js';
import { hallCrossing, weatherDeck } from './roof-lines.js';
import { laundry } from './linen.js';
import { boarders } from './inn-plan.js';
import { inn } from './inn-storey.js';
import { oldClass } from './loft-school.js';
import { garret, upstairs } from './garret.js';
const north = (e) => e && (e.episode >= 30 || (e.episode === 29 && e.stage >= 6));
const sections = [
  ['Service stair', north, stairTower],
  ['Weather walk', north, ridgewalk],
  ['The high school', north, weatherHouse],
  [
    'Star above the Hall',
    (e) => e && (e.episode === 31 || e.episode === 32 || (e.episode === 33 && e.stage < 2)),
    flyer,
  ],
  ['High crossing', (e) => e?.episode >= 32, hallCrossing],
  ['Weather deck', (e) => e?.episode >= 32, weatherDeck],
  ['Morning room', upstairs, garret],
  ['Old classroom', upstairs, oldClass],
  ['Linen sash', upstairs, laundry],
  ['The lost floor', boarders, inn],
];
export function skyWays(parent, W) {
  const parts = sections.map(([name, open, build]) => ({ name, open, build }));
  function attach(section) {
    const group = (section.group = new T.Group());
    group.name = section.name;
    const start = colliders.length;
    const mount = section.build(group, W);
    const bounds = (section.bounds = new Set(colliders.splice(start)));
    for (const c of bounds) c.loft = true;
    parent.add(group);
    mergeScenery(group);
    if (mount) section.animate = mount(group, W);
    return group;
  }
  const sync = (data, snap = false) => {
    W.hatch.state(!!upstairs(data), snap);
    W.innSash.set(!!boarders(data));
    let changed = false;
    for (const section of parts) {
      const on = !!section.open(data);
      if (on === !!section.on) continue;
      section.on = on;
      changed = true;
      const group = section.group ?? attach(section);
      group.visible = on;
      section.animate?.(0, 0, on, data);
      if (on) colliders.push(...section.bounds);
      else
        for (let i = colliders.length - 1; i >= 0; i--)
          if (section.bounds.has(colliders[i])) colliders.splice(i, 1);
    }
    if (snap) W.laundry?.reset(upstairs(data) ? data : null);
    if (changed) indexWorld();
    if (changed || snap) clearPaths();
  };
  sync.update = (dt, t, data) => {
    W.hatch.tick(dt);
    for (const part of parts) if (part.on && part.animate) part.animate(dt, t, true, data);
  };
  return sync;
}

// An animal keeps going once a conversation is over. On the main paths
// it walks to the next sheltered place, using the same clearance map as
// the player. No chasing a quest giver to start the next conversation.
import { plan } from './paths.js';
import { floors, rayColliders } from './engine.js';
import { places } from './sills.js';

const { hypot, min } = Math;
const distance = (a, b) => hypot(a.x - b.x, a.z - b.z);
const homes = {
  Finch: ['board', 'hall', 'study', 'lawn', 'sunroom', 'inn', 'den', 'pod', 'park', 'patio'],
  Sable: [
    'bench',
    'cushion',
    'walk',
    'back',
    'stone',
    'parkTable',
    'hearth',
    'lamp',
    'pianoRug',
    'studio',
    'bed',
    'quilt',
  ],
  Kite: ['bookend', 'grass', 'tin', 'backFence', 'clock', 'pod', 'eigen', 'screens', 'teak', 'cantor', 'inn'],
  Minnow: ['gap', 'bed', 'mat', 'kitchen', 'denBed', 'guitar', 'walk', 'trough', 'teak', 'kerb'],
  Gilly: ['inn', 'brick', 'path', 'grass', 'piano', 'cane', 'park', 'lamp', 'screens'],
  Tuck: ['inn', 'walk', 'guitar', 'stepsMeet', 'market', 'stageLeft', 'lane', 'roses', 'board', 'plant'],
};
const away = (s) => (['Sable', 'Finch', 'Ash', 'Clary', 'Gilly', 'Tuck'].includes(s.prop) ? 'cat' : 'rat');
const surface = (x, z) => {
  let y = 0;
  for (const f of floors) if (x > f.x1 && z > f.z1 && x < f.x2 && z < f.z2) y = Math.max(y, f.y);
  return y;
};
function walk(origin, site, goal) {
  const rat = away(site) === 'rat';
  if (origin.y > 0.11 || site.point.below || !homes[site.prop]) return [];
  const options = homes[site.prop]
    .map((k) => places[k])
    .filter((p) => p.y < 0.1 && !p.below && distance(origin, p) > 3.1);
  options.sort((a, b) => distance(origin, a) - distance(origin, b));
  if (goal) options.unshift(goal.point);
  for (const p of options.slice(0, 3)) {
    if (p.y > 0.11 || p.below) continue;
    const list = plan(p.x, p.z, origin, rat ? 'rat' : 'cat');
    if (!list.length) continue;
    // The search starts on the nearest free grid cell. Don't let it snap
    // someone off a perch, through a chair leg or out of the wall.
    const [x, z] = list[0],
      d = hypot(x - origin.x, z - origin.z);
    if (
      d > 0.06 &&
      rayColliders(
        origin.x,
        origin.y + (rat ? 0.05 : 0.127),
        origin.z,
        (x - origin.x) / d,
        0,
        (z - origin.z) / d,
        d,
      ) <
        d - 0.084
    )
      continue;
    return list;
  }
  return [];
}
export function parting(actor, hero, sites) {
  const old = actor.site,
    point = actor.g.position;
  if (
    !old ||
    old.noLinger ||
    !actor.animal ||
    distance(hero.pos, point) > 4.65 ||
    Math.abs(hero.pos.y - point.y) > 1.1
  )
    return null;
  const next = sites.find((s) => s.prop === actor.kind);
  if (next && distance(point, next.point) < 5.1) return null;
  if (
    (actor.kind === 'Family' && sites.some((s) => ['Gilly', 'Minnow', 'Tuck'].includes(s.prop))) ||
    sites.some((s) => s.prop === 'Family' && distance(s.point, point) < 0.97)
  )
    return null;
  return {
    path: walk(point, old, next),
    wait: old.point.below ? 4.5 : 1.87,
    age: 0,
    pace: away(old) === 'rat' ? 0.68 : actor.kind === 'Sable' ? 0.827 : 0.672,
  };
}
export function linger(actor, p, dt, t) {
  const { g, tick } = actor,
    l = actor.linger;
  const pos = g.position;
  l.age += dt;
  if (distance(pos, p) > 6.5 || (l.age > 5.8 && distance(pos, p) > 4.5)) {
    actor.linger = null;
    g.visible = false;
    return;
  }
  g.visible = true;
  if (l.age > l.wait && l.path.length) {
    const [x, z] = l.path[0],
      d = hypot(x - pos.x, z - pos.z);
    if (d < 0.034) {
      l.path.shift();
      return;
    }
    const speed = min(l.pace * (l.age - l.wait) * 3, l.pace);
    const step = min(d, dt * speed);
    pos.x += ((x - pos.x) * step) / d;
    pos.z += ((z - pos.z) * step) / d;
    pos.y += min(1, dt * 12) * (surface(pos.x, pos.z) - pos.y);
    tick(t, null, dt, { x, z }, speed);
    return;
  }
  tick(t, null, dt, p, 0);
}

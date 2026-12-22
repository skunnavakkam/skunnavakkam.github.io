import { touches } from './shapes.js';
import { annexFloor } from './annex-space.js';
// Optional one-click walking. Build a ground-level map from the same solids
// as player physics. A rat can use shortcuts that have too little headroom
// for a cat. Furniture tops and upper floors are reached by the player.
import { colliders, segs } from './engine.js';
import { P, FORMS } from './player.js';

const cell = 0.115,
  cols = 540,
  rows = 620,
  count = cols * rows;
const col = (x) => Math.round((x - (annexFloor()?.left ?? -26)) / cell);
const row = (z) => Math.round((z - (annexFloor()?.top ?? -22)) / cell);
const worldX = (i) => (i % cols) * cell + (annexFloor()?.left ?? -26);
const worldZ = (i) => Math.floor(i / cols) * cell + (annexFloor()?.top ?? -22);
const at = (x, z) => row(z) * cols + col(x);
let maps = {};
export function clearPaths() {
  maps = {};
}
const queue = new Int32Array(count);
const from = new Int32Array(count);
const steps = [1, -1, cols, -cols, cols + 1, cols - 1, -cols + 1, -cols - 1];

function build(form, baseY = 0) {
  const f = FORMS[form],
    pad = f.r + (form === 'cat' ? 0.084 : 0.042);
  const map = new Uint8Array(count);
  const local = annexFloor();
  if (local) {
    // The annex has its own walls. Closed gates can partition the floor.
    if (baseY > 0) {
      // Paint only load-bearing surfaces before subtracting the furniture.
      for (const c of colliders) {
        if (Math.abs(c.top - baseY) > 0.044 || c.x2 - c.x1 < 0.132 || c.z2 - c.z1 < 0.132) continue;
        const a = Math.max(1, col(c.x1)),
          b = Math.min(cols - 2, col(c.x2));
        if (a > b) continue;
        for (let j = Math.max(1, row(c.z1)); j <= Math.min(rows - 2, row(c.z2)); j++)
          map.fill(2, j * cols + a, j * cols + b + 1);
      }
    } else for (let i = 1; i < rows - 1; i++) map.fill(2, i * cols + 1, (i + 1) * cols - 1);
  } else
    for (let i = 0; i < count; i++) {
      const x = worldX(i),
        z = worldZ(i);
      if (
        z < -20.72 ||
        z > 48.48 - pad ||
        x < -25.35 + pad ||
        (z < 8.12 && x < -20.91 + pad) ||
        (z < -5.45 && x > -8.66) ||
        x > 34.5
      )
        continue;
      let out = false;
      for (const s of segs) {
        if (z < s.z1 || z > s.z2) continue;
        const east = s.x1 + ((s.x2 - s.x1) * (z - s.z1)) / (s.z2 - s.z1);
        if (x > east - pad - 0.16) out = true;
      }
      if (!out) map[i] = 1;
    }
  // A low platform can take away the clearance under an elevated rail
  // or bench. Check only the cells where a step and an overhang meet so
  // a rat can still walk under an ordinary chair or the gazebo seat.
  const platforms = colliders.filter((c) => c.top > baseY && c.top <= baseY + f.step);
  for (const c of colliders) {
    if (c.bot >= baseY + f.h + f.step - 0.001 || c.top <= baseY + f.step) continue;
    const x1 = Math.max(0, col(c.x1 - pad)),
      x2 = Math.min(cols - 1, col(c.x2 + pad));
    const y1 = Math.max(0, row(c.z1 - pad)),
      y2 = Math.min(rows - 1, row(c.z2 + pad));
    if (x1 > x2) continue;
    if (c.bot < baseY + f.h - 0.001) {
      for (let y = y1; y <= y2; y++) map.fill(0, cols * y + x1, cols * y + x2 + 1);
      continue;
    }
    for (const deck of platforms) {
      if (c.bot >= deck.top + f.h - 0.001 || c.top <= deck.top + f.step) continue;
      const left = Math.max(x1, col(deck.x1)),
        right = Math.min(x2, col(deck.x2));
      if (left > right) continue;
      const bottom = Math.min(y2, row(deck.z2));
      for (let y = Math.max(y1, row(deck.z1)); y <= bottom; y++) {
        for (let i = cols * y + left; i <= cols * y + right; i++) {
          if (touches(deck, worldX(i), worldZ(i), cell * 0.5)) map[i] = 0;
        }
      }
    }
  }
  if (local) return map;
  // Exclude isolated pockets inside closed buildings and under props.
  const seed = at(-2.51, 7.36);
  queue[0] = seed;
  map[seed] = 2;
  let tail = 1;
  for (let i = 0; i < tail; i++)
    for (let d = 0; d < 4; d++) {
      const next = queue[i] + steps[d];
      if (map[next] === 1) {
        map[next] = 2;
        queue[tail++] = next;
      }
    }
  return map;
}

function nearest(x, z, map) {
  let best = -1,
    dist = 3.5 ** 2;
  for (let y = Math.max(0, row(z) - 31); y <= Math.min(rows - 1, row(z) + 31); y++)
    for (let u = Math.max(0, col(x) - 31); u <= Math.min(cols - 1, col(x) + 31); u++) {
      const i = y * cols + u;
      if (map[i] !== 2) continue;
      const d = (worldX(i) - x) ** 2 + (worldZ(i) - z) ** 2;
      if (d < dist) {
        best = i;
        dist = d;
      }
    }
  return best;
}

// Shorten a stair-stepped search path to a few straight runs with a clear
// line between the ends. Check diagonal corners on the grid as well.
function visible(map, a, b) {
  const x = worldX(a),
    z = worldZ(a),
    dx = worldX(b) - x,
    dz = worldZ(b) - z;
  const n = Math.ceil((2 * Math.hypot(dx, dz)) / cell);
  let start = a;
  for (let k = 1; k <= n; k++) {
    const next = at(x + (dx * k) / n, z + (dz * k) / n);
    if (map[next] !== 2) return false;
    const step = next - start;
    if (Math.abs(step) > 1 && Math.abs(step) !== cols) {
      const v = Math.sign(step) * cols;
      if (map[start + v] !== 2 || map[next - v] !== 2) return false;
    }
    start = next;
  }
  return true;
}

export function plan(x, z, origin = P.pos, form = P.form, task = null) {
  const local = annexFloor();
  if (local?.planWalk) return local.planWalk(x, z, origin, form, task);
  return planLevel(x, z, origin, form);
}
export function planLevel(x, z, origin, form, baseY = 0) {
  const cache = annexFloor()?.routes ?? maps,
    key = baseY ? form + baseY : form;
  const map = (cache[key] ??= build(form, baseY));
  const start = nearest(origin.x, origin.z, map);
  const goal = nearest(x, z, map);
  if (start < 0 || goal < 0) return [];
  queue[0] = goal;
  from.fill(-1);
  from[goal] = goal;
  let tail = 1;
  for (let i = 0; i < tail && from[start] < 0; i++) {
    const cur = queue[i];
    for (let j = 0; j < 8; j++) {
      const next = cur + steps[j];
      if (map[next] !== 2 || from[next] !== -1) continue;
      if (j >= 4 && (map[cur + steps[j % 2]] !== 2 || map[cur + steps[j < 6 ? 2 : 3]] !== 2)) continue;
      from[next] = cur;
      queue[tail++] = next;
    }
  }
  if (from[start] < 0) return [];
  const result = [];
  let last = start;
  for (let i = start; i !== goal; i = from[i]) {
    if (!visible(map, last, from[i])) {
      result.push([worldX(i), worldZ(i)]);
      last = i;
    }
  }
  result.push([worldX(goal), worldZ(goal)]);
  return result;
}

export const route = { points: [], idle: 0, task: null };
export function stopWalk() {
  route.points.length = 0;
  route.task = null;
  route.idle = 0;
}
export function walkTo(x, z, task = null) {
  stopWalk();
  if (P.pos.y > 3.04 && !annexFloor()?.planWalk) return false;
  route.points = plan(x, z, P.pos, P.form, task);
  if (!route.points.length) return false;
  route.task = task;
  return true;
}
export function followPath(axes, dt) {
  if (!route.points.length) return;
  if (axes.x || axes.z || P.busy || P.jumpQueue || P.resting) {
    stopWalk();
    return;
  }
  const [x, z] = route.points[0];
  const distance = Math.hypot(x - P.pos.x, z - P.pos.z);
  const last = route.points.length === 1;
  if (distance < (last ? 0.093 : 0.115)) {
    route.points.shift();
    if (last) stopWalk();
    else followPath(axes, dt);
    return;
  }
  route.idle = P.speed < 0.065 ? route.idle + dt : 0;
  if (route.idle > 0.71) return stopWalk();
  // Brake before changing direction or arriving at the destination.
  if (distance < 0.93) axes.run = false;
  // Let a long guided walk settle into a trot on the open ground.
  // Walking up to a search area and turning corners still use short steps.
  if (route.task && !P.fp && !annexFloor() && !axes.run && !axes.creep) {
    const u = Math.max(0, Math.min(1, (distance - 0.57) / 1.53));
    axes.cruise = 1 + (P.form === 'cat' ? 0.76 : 0.42) * u * u * (3 - 2 * u);
  }
  axes.z = -Math.min(1, 0.41 + distance * 1.8);
  axes.path = Math.atan2(x - P.pos.x, z - P.pos.z);
}

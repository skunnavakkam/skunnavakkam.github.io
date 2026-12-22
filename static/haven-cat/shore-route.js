import { descent } from './shore-beacon.js';
import { chart } from './shore-chart.js';
// Apricot Pier has two walkable levels in the same patch of map. Keep the
// heights separate all the way through a search, including at the stair foot.
import { topAt, bottomAt, covers, touches } from './shapes.js';
import { EAST, NORTH, SOUTH, LENGTH, sand, labels } from './shore-coast.js';
import { FORMS } from './player.js';
import { ports } from './shore-channel.js';
import { stations } from './shore-currents.js';
const { min, max, floor, ceil, abs, sqrt, hypot, round } = Math;
const unit = 0.19,
  cols = floor(LENGTH / unit) + 1,
  rows = floor((SOUTH - NORTH) / unit) + 1,
  cells = cols * rows;
const X = (i) => EAST + (i % cols) * unit;
const Z = (i) => NORTH + floor((i % cells) / cols) * unit;
const I = (x, z) => round((x - EAST) / unit) + round((z - NORTH) / unit) * cols;
const places = new Set(['deck', 'stair', 'quay', 'jetty', 'berth', 'road', 'landing', 'bridge', 'walk', 'rock']);
const DIR = [1, -1, cols, -cols, 1 + cols, -1 + cols, 1 - cols, -1 - cols];
function range(c, pad, fn) {
  const x0 = max(1, ceil((c.x1 - EAST - pad) / unit)),
    x1 = min(cols - 2, floor((c.x2 - EAST + pad) / unit));
  const z0 = max(1, ceil((c.z1 - NORTH - pad) / unit)),
    z1 = min(rows - 2, floor((c.z2 - NORTH + pad) / unit));
  for (let z = z0; z <= z1; z++) {
    let i = z * cols + x0;
    const end = z * cols + x1;
    for (; i <= end; i++) fn(i, X(i), NORTH + z * unit);
  }
}
function build(a, form) {
  const f = FORMS[form],
    pad = f.r + (form === 'rat' ? 0.054 : 0.122);
  const layers = new Float32Array(2 * cells);
  const level = a.level.value + 0.018;
  for (let z = 1; z < rows - 1; z++)
    for (let x = 1; x < cols - 1; x++) {
      const i = z * cols + x;
      const y = sand(x * unit, NORTH + z * unit) + 0.006;
      if (y > level) layers[i] = y;
    }
  for (const c of a.solids) {
    if (!places.has(c.map) || c.top < level) continue;
    range(c, 0, (i, x, z) => {
      if (!covers(c, x, z)) return;
      if (c.gangway && abs(z - (c.z1 + c.z2) * 0.5) > 0.474) return;
      const y = topAt(c, x, z);
      if (y < level) return;
      if (!layers[i] || abs(layers[i] - y) < 0.085) layers[i] = max(y, layers[i]);
      else if (y > layers[i]) layers[i + cells] = max(layers[i + cells], y);
      else {
        layers[i + cells] = max(layers[i], layers[i + cells]);
        layers[i] = y;
      }
    });
  }
  for (const c of a.solids) {
    if (c.map === 'beach' || c.map === 'craft' || c.top < level) continue;
    const tread = c.map === 'stair' || c.map === 'walk';
    const w = c.x2 - c.x1,
      d = c.z2 - c.z1;
    const steps = c.map === 'stair' && max(w, d) >= 1 && max(w, d) > min(w, d) * 2;
    range(c, pad, (i, x, z) => {
      if (!touches(c, x, z, pad)) return;
      const y = topAt(c, x, z) - (tread ? 0.016 : 0);
      for (let k = i; k < 2 * cells; k += cells) {
        const foot = layers[k];
        if (!foot || foot + f.h <= c.bot + 0.005) continue;
        // A layer of sand intersecting a raised deck is not another
        // passage under a bench or railing in that same spot.
        if (
          k === i &&
          layers[i + cells] &&
          y > foot + 0.012 &&
          covers(c, x, z) &&
          bottomAt(c, x, z) < foot + f.h - 0.006 &&
          !tread &&
          places.has(c.map)
        ) {
          layers[k] = 0;
          continue;
        }
        // Enter a flight of steps through its end. A diagonal through a
        // side stringer can be passable at the centre of one tile while the
        // animal's shoulder catches the next riser on the way up.
        if (steps && abs(y - foot) < 0.491) {
          const edge = w > d ? min(x - c.x1, c.x2 - x) : min(z - c.z1, c.z2 - z);
          const along = w > d ? min(z - c.z1, c.z2 - z) : min(x - c.x1, c.x2 - x);
          if (along > -0.012 && edge > -(f.r + 0.036) && edge < f.r + 0.082) {
            layers[k] = 0;
            continue;
          }
        }
        if (y <= foot + f.step) continue;
        // A stair next to a riser is traversable even if the following
        // tread comes within the nose padding.
        if (tread && y <= foot + 2 * f.step && !touches(c, x, z, f.r)) continue;
        layers[k] = 0;
      }
    });
  }
  return layers;
}
function search(a) {
  // Scratch space is shared by the current route and walking companions.
  const via = new Int32Array(cells * 2),
    cost = new Float32Array(cells * 2);
  const queue = new Int32Array(cells * 2),
    priority = new Float32Array(cells * 2);
  const queued = new Int32Array(cells * 2);
  const touched = [];
  const clear = () => {
    for (const i of touched) {
      via[i] = 0;
      queued[i] = 0;
      cost[i] = 0;
    }
    touched.length = 0;
  };
  let length = 0;
  function add(i, d) {
    let k = queued[i] > 0 ? queued[i] : ++length;
    while (k > 1 && priority[k >> 1] > d) {
      queue[k] = queue[k >> 1];
      queued[queue[k]] = k;
      priority[k] = priority[k >> 1];
      k >>= 1;
    }
    priority[k] = d;
    queue[k] = i;
    queued[i] = k;
  }
  function pop() {
    const i = queue[1],
      last = queue[length],
      d = priority[length--];
    let k = 1;
    while (k * 2 <= length) {
      let n = k * 2;
      if (n < length && priority[n] > priority[n + 1]) n++;
      if (priority[n] >= d) break;
      priority[k] = priority[n];
      queue[k] = queue[n];
      queued[queue[k]] = k;
      k = n;
    }
    queue[k] = last;
    priority[k] = d;
    queued[last] = k;
    queued[i] = -1;
    return i;
  }
  return function path(x, z, origin, form = 'cat', goal = null) {
    const destY = Number.isFinite(goal) ? goal : null;
    if (x < EAST - 0.1 || x > EAST + LENGTH + 0.1 || z < NORTH - 0.1 || z > SOUTH + 0.1) return [];
    const map = (a.routes[form] ??= build(a, form));
    const step = FORMS[form].step + 0.012;
    const accessible = (i, foot) => {
      if (!map[i] || abs(map[i] - foot) > step) {
        i = i < cells ? i + cells : i - cells;
        if (!map[i] || abs(map[i] - foot) > step) return -1;
      }
      return i;
    };
    function nearest(u, v, y, tolerance) {
      let best = -1,
        d = tolerance * tolerance;
      const r = ceil(tolerance / unit);
      const home = I(u, v);
      for (let dz = -r; dz <= r; dz++)
        for (let dx = -r; dx <= r; dx++) {
          for (let i = home + dz * cols + dx; i < cells * 2; i += cells) {
            if (!map[i]) continue;
            const score =
              (X(i) - u) ** 2 + (Z(i) - v) ** 2 + (y == null ? -map[i] * 0.0008 : 1.36 * (map[i] - y) ** 2);
            if (score < d) {
              best = i;
              d = score;
            }
          }
        }
      return best;
    }
    const start = nearest(origin.x, origin.z, origin.y, 1.91);
    const end = nearest(x, z, destY, 2.4);
    if (start < 0 || end < 0) return [];
    clear();
    length = 0;
    const endX = X(end),
      endZ = Z(end);
    via[start] = start;
    touched.push(start);
    add(start, 0);
    while (length) {
      const i = pop();
      if (i === end) break;
      const foot = map[i];
      for (let j = 0; j < 8; j++) {
        const k = accessible(i + DIR[j], foot);
        if (k < 0 || queued[k] === -1) continue;
        if (j >= 4 && (accessible(i + DIR[j % 2], foot) < 0 || accessible(i + DIR[j < 6 ? 2 : 3], foot) < 0))
          continue;
        const d = cost[i] + (j < 4 ? unit : unit * Math.SQRT2) + abs(map[k] - foot) * 0.45;
        if (via[k] && cost[k] <= d + 0.00001) continue;
        if (!via[k]) touched.push(k);
        via[k] = i;
        cost[k] = d;
        add(k, d + sqrt((endX - X(k)) ** 2 + (endZ - Z(k)) ** 2));
      }
    }
    if (!via[end]) return [];
    const route = [];
    for (let i = end; i !== start; i = via[i]) route.push(i);
    route.push(start);
    route.reverse();
    function direct(i, j) {
      const u = X(i),
        v = Z(i),
        dx = X(j) - u,
        dz = Z(j) - v;
      const n = ceil((max(abs(dx), abs(dz)) / unit) * 2);
      let prev = i;
      for (let q = 1; q <= n; q++) {
        const next = accessible(I(u + (dx * q) / n, v + (dz * q) / n), map[prev]);
        if (next < 0) return false;
        const diff = (next % cells) - (prev % cells);
        if (abs(diff) > 1 && abs(diff) !== cols) {
          const vertical = Math.sign(diff) * cols;
          if (accessible(prev + vertical, map[prev]) < 0 || accessible(next - vertical, map[next]) < 0)
            return false;
        }
        prev = next;
      }
      return prev === j;
    }
    const simplified = [];
    let last = 0;
    for (let j = 2; j < route.length; j++) {
      if (j - last < 39 && direct(route[last], route[j])) continue;
      last = j - 1;
      simplified.push(route[last]);
    }
    simplified.push(end);
    return simplified.map((i) => [X(i), Z(i), map[i]]);
  };
}
// A journal selection names a district. Choose a safe public approach
// within that district. Leave the last climb, jump, swim or search to the
// player. A companion following footprints instead supplies a numeric height.
function approach(a, where, goal) {
  const { s } = a;
  const id = goal.id?.split('.').at(-1);
  const x = where.x - EAST,
    z = where.z;
  if ((id === 'bottle' || id === 'mill' || id === 'return') && s.iris === 1) {
    const away = stations.slice(1).find((p) => hypot(x - p.x, z - p.z) < 7.28);
    if (away) return [away.x, away.z + 0.91, away.h];
    const stops = [
      [0, 0, 0],
      [27, -16, 13.4],
      [111, -16, 15.2],
      [143, -17, 10.3],
    ];
    const j = max(
      0,
      stops.findIndex(([u, v, r]) => hypot(x - u, z - v) < r),
    );
    if (j === 1 && id === 'bottle') return s.bottle ? [26.041, -15.447, 2.917] : [28.328, -17.999, 2.917];
    if (j === 2 && id === 'mill') return [107.431, -14.743, 2.796];
    if (j === 0 && id === 'return') return [78, 7.881, 2.68];
    const p = ports[j];
    return [p.edge + 0.21 * Math.sign(p.edge - p.x), p.z, a.level.value + 0.224];
  }
  switch (id) {
    case 'post': {
      const arrival = stations.slice(1).find((p) => hypot(x - p.x, z - p.z) < 8.1);
      if (arrival) return [arrival.x, arrival.z + 0.81, arrival.h];
      return s.stamps === 7 ? [144.192, -16.717, 2.279] : [143.71, -18.55, 2.31];
    }
    case 'gull':
      return [80.29, 5.947];
    case 'menu':
      return [42.889, 36.529];
    case 'whale':
      return s.whale && s.whale < 3 ? [43.216, 25.574] : [43.903, 36.373];
    case 'shell':
      return [26.711, 24.818];
    case 'light':
      if (s.tide >= 3) return [9.112, 13.679, 2.035];
      if (!s.minnow) return [130.241, 38.212];
      if (s.minnow === 3) return [124.914, 35.527];
      break;
    case 'noon':
      return [88.916, 31.865];
    case 'launch':
      return [60.913, 14.821, a.level.value + 0.224];
    case 'plate':
      if (where.y < 2.43 && x > 76 && x < 85 && z < 19.311) return [77.982, 14.157, 1.718];
      return [72.114, 23.737, 1.648];
    case 'rest':
      if (goal.at[1] === 9) return [78, 8.835, 2.68];
      if (s.buddy === 'Kite') return [12.017, 25.431, 1.964];
      // Approach the little beach from the quiet side. Following a
      // journal route shouldn't make the colony fly off by itself.
      if (s.buddy === 'Gilly')
        return [
          [88.103, 26.211],
          [91.21, 26.234],
          [92.41, 26.279],
        ][s.roost];
      if (s.buddy === 'Tuck') return [54.661, 29.641];
      if (s.buddy === 'Minnow') return [100.071, 38.481, 2.702];
      break;
    case 'basket':
      return [76.772, 40.397, 2.702];
    case 'pier':
    case 'camera':
    case 'glass':
    case 'both':
    case 'picture':
      return [78, 7.881, 2.68];
  }
  return null;
}
export function guide(a) {
  a.mapTitle = 'Apricot Pier';
  a.places = labels.map(([name, x, z, ...rest]) => [name, EAST + x, z, ...rest]);
  let sheet = null,
    planner;
  a.plan = () => (sheet ??= chart(a));
  a.planWalk = (x, z, origin, form, goal) => {
    const path = (planner ??= search(a));
    if (!goal || typeof goal !== 'object') return path(x, z, origin, form, goal);
    const stairs = descent(origin);
    if (stairs.length) {
      const [u, v, y] = stairs.at(-1);
      origin = { x: u, z: v, y };
    }
    const point = approach(a, origin, goal);
    if (point) {
      const [u, v, y] = point;
      const walk = path(EAST + u, v, origin, form, y);
      if (walk.length) return stairs.concat(walk);
    }
    return stairs.concat(path(x, z, origin, form));
  };
  a.clearPath = () => {
    sheet = null;
    a.revision++;
    a.routes = {};
  };
}

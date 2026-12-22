// Street rats use the same walls, chair legs, low clearances and fence as the player.
// Plan only on demand. In open ground an ordinary line test is enough.
const { abs, min, max, hypot, round, floor, ceil } = Math;
const scale = 10,
  cols = 632,
  rows = 722,
  size = cols * rows;
const index = (x, z) => round((x + 26) * scale) + cols * round((z + 22) * scale);
const place = (i) => [(i % cols) / scale - 26, floor(i / cols) / scale - 22];
export const distance = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
export const angle = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const moves = [1, -1, cols, -cols, cols + 1, cols - 1, 1 - cols, -1 - cols];
const step = 0.115;
const pad = 0.102;

export function alleys(boxes, edges, surfaces) {
  let free, from, cost, rank, heap, count;
  const sills = boxes.filter((c) => c.bot <= step && c.top <= step);
  function survey() {
    free = new Uint8Array(size).fill(1);
    cost = new Float32Array(size);
    rank = new Float32Array(size);
    from = new Int32Array(size);
    heap = new Int32Array(size);
    function block(x1, z1, x2, z2) {
      const left = max(0, ceil((x1 + 26 - pad) * scale)),
        right = min(cols - 1, floor((x2 + 26 + pad) * scale)),
        front = max(0, ceil((z1 + 22 - pad) * scale)),
        back = min(rows - 1, floor((z2 + 22 + pad) * scale));
      if (left > right) return;
      for (let z = front; z <= back; z++) free.fill(0, z * cols + left, z * cols + right + 1);
    }
    for (const c of boxes) if (c.bot < 0.18 && c.top > step) block(c.x1, c.z1, c.x2, c.z2);
    for (const { x1, x2, z1, z2 } of edges) {
      const n = ceil(hypot(x2 - x1, z2 - z1) * scale * 2);
      for (let i = 0; i <= n; i++) {
        const x = x1 + ((x2 - x1) * i) / n,
          z = z1 + ((z2 - z1) * i) / n;
        block(x, z, x, z);
      }
    }
    for (let z = 0; z < rows; z++) free[z * cols] = free[z * cols + cols - 1] = 0;
    free.fill(0, 0, cols);
    free.fill(0, size - cols);
  }
  function height([x, z, y]) {
    if (y != null) return y;
    let base = 0;
    for (const f of surfaces) if (x >= f.x1 && x <= f.x2 && z >= f.z1 && z <= f.z2) base = max(base, f.y);
    for (const c of sills) if (x >= c.x1 && x <= c.x2 && z >= c.z1 && z <= c.z2) base = max(base, c.top);
    return base;
  }
  function canStand(p) {
    if (!free) survey();
    return !!free[index(...p)];
  }
  // Extra samples only at grid corners, so we can simplify a path without
  // cutting through the side of a chair.
  function clear(a, b) {
    if (!free) survey();
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      n = ceil(max(abs(dx), abs(dz)) * scale * 1.5);
    let last = index(...a);
    if (!free[last]) return false;
    for (let i = 1; i <= n; i++) {
      const next = index(a[0] + (dx * i) / n, a[1] + (dz * i) / n);
      if (!free[next]) return false;
      const delta = next - last;
      if (abs(delta) > 1 && abs(delta) !== cols) {
        const side = delta < 0 ? -cols : cols;
        if (!free[last + side] || !free[next - side]) return false;
      }
      last = next;
    }
    return true;
  }
  function nearest(p) {
    const origin = index(...p);
    if (free[origin]) return origin;
    let best = Infinity,
      found = 0;
    for (let z = -12; z <= 12; z++)
      for (let x = -12; x <= 12; x++) {
        const i = origin + z * cols + x;
        if (free[i] && x * x + z * z < best) {
          best = x * x + z * z;
          found = i;
        }
      }
    return found;
  }
  // Binary heap for A*. Duplicates are cheap; a closed node is skipped at pop.
  function put(i) {
    let j = ++count;
    while (j > 1 && rank[i] < rank[heap[j >> 1]]) {
      heap[j] = heap[j >> 1];
      j >>= 1;
    }
    heap[j] = i;
  }
  function take() {
    const first = heap[1],
      last = heap[count--];
    let j = 1;
    while (j * 2 <= count) {
      let k = j * 2;
      if (k < count && rank[heap[k + 1]] < rank[heap[k]]) k++;
      if (rank[last] <= rank[heap[k]]) break;
      heap[j] = heap[k];
      j = k;
    }
    heap[j] = last;
    return first;
  }
  function route(a, b) {
    if (clear(a, b)) return [b];
    const origin = nearest(a),
      dest = nearest(b);
    if (!origin || !dest) return [];
    const tx = dest % cols,
      tz = floor(dest / cols);
    from.fill(0);
    count = 0;
    cost[origin] = rank[origin] = 0;
    from[origin] = origin;
    put(origin);
    let best = origin,
      bestH = Infinity;
    // A short intercept, patrol leg, or escort. When a cat calls from a
    // table top, get as close to that point as the room actually permits.
    for (let visited = 0; count && visited < 24000; visited++) {
      const i = take();
      if (from[i] < 0) continue;
      from[i] = -from[i];
      if (i === dest) {
        best = i;
        break;
      }
      const h = hypot((i % cols) - tx, floor(i / cols) - tz);
      if (h < bestH) {
        best = i;
        bestH = h;
      }
      for (const m of moves) {
        const j = i + m;
        if (!free[j] || from[j] < 0) continue;
        const diagonal = abs(m) !== 1 && abs(m) !== cols;
        if (diagonal) {
          const side = m < 0 ? -cols : cols;
          if (!free[i + side] || !free[j - side]) continue;
        }
        const g = cost[i] + (diagonal ? 1.4142 : 1);
        if (from[j] && g >= cost[j] - 0.0001) continue;
        const dx = abs((j % cols) - tx),
          dz = abs(floor(j / cols) - tz);
        cost[j] = g;
        rank[j] = g + max(dx, dz) + 0.4142 * min(dx, dz);
        from[j] = i;
        put(j);
      }
    }
    const path = [];
    for (let i = best; i !== origin; i = abs(from[i])) path.push(place(i));
    path.reverse();
    if (best === dest && free[index(...b)]) path.push(b);
    const result = [];
    let point = a;
    for (let i = 0; i < path.length; i++) {
      if (i < path.length - 1 && clear(point, path[i + 1])) continue;
      result.push(path[i]);
      point = path[i];
    }
    return result;
  }
  return { clear, canStand, height, route };
}

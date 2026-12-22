import { WIDTH, DEPTH, landmarks, roads, gates, districts, WATER, pond } from './orchard-land.js';
import { touches, covers } from './shapes.js';
import { lineOfRoad } from './orchard-weather.js';
import { FORMS } from './player.js';
const { abs, hypot, floor, ceil, round, max, min, sign, PI } = Math;

// Shaded relief and the different widths of the real tracks. The map never
// identifies a clue, a secret route, a character's face or a planted label.
export function hillside(a) {
  const sheet = document.createElement('canvas'),
    g = sheet.getContext('2d');
  const size = 30;
  sheet.width = WIDTH * size;
  sheet.height = DEPTH * size;
  const {
    id,
    left,
    top,
    land: { w, h, ground, heights },
  } = a;
  a.places = landmarks[id].map(([label, x, z]) => [label, x + left, z + top, 1]);
  for (const [i, r] of gates[id].entries())
    if (r) a.places.push(['To ' + districts[i], left + r[0], top + r[1], 1]);
  let dirty = true;
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, sheet.width, sheet.height);
    const base = document.createElement('canvas');
    base.width = w;
    base.height = h;
    const brush = base.getContext('2d');
    for (let z = 0; z < h; z++)
      for (let x = 0; x < w; x++) {
        const n = heights[x + z * w];
        const L = (n - ground(0.5 * x - 0.17, 0.5 * z - 0.42)) * 23 + 21 + (n - 6) * 1.61;
        brush.fillStyle = 'hsl(' + (168 - (n - 5) * 4) + ' 33% ' + L + '%)';
        brush.fillRect(x, z, 1, 1);
      }
    g.drawImage(base, 0, 0, sheet.width, sheet.height);
    g.scale(size, size);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = 0.028;
    g.strokeStyle = '#a9d1ad50';
    g.beginPath();
    function mark(u, v, p, q, low) {
      const high = ground(p, q);
      const threshold = ceil(min(low, high) * 2) * 0.5;
      if (!(threshold < max(low, high))) return;
      const f = (threshold - low) / (high - low);
      g.moveTo(u + (p - u) * f, v + (q - v) * f);
      g.lineTo(u + (p - u) * f + 0.146, v + (q - v) * f + 0.134);
    }
    for (let z = 0; z < DEPTH; z += 0.16)
      for (let x = 0; x < WIDTH; x += 0.16) {
        const low = ground(x, z);
        mark(x, z, x + 0.16, z, low);
        mark(x, z, x, z + 0.16, low);
      }
    g.stroke();
    if (id === 1) {
      g.fillStyle = '#3c97af';
      for (let z = 16; z < 36; z += 0.1)
        for (let x = 18; x < 38; x += 0.1) if (ground(x, z) < WATER) g.fillRect(x, z, 0.12, 0.12);
      g.lineWidth = 0.065;
      g.strokeStyle = '#a9e0e6';
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.moveTo(25 + (i % 3), 22 + i * 1.18);
        g.lineTo(27 + (i % 3), 22 + i * 1.18);
        g.stroke();
      }
    }
    for (const edge of [true, false])
      for (const [r, ...points] of roads[id]) {
        g.lineWidth = edge ? 1.93 * r + 0.102 : 1.76 * r;
        g.strokeStyle = edge ? '#9d865c' : '#c5ab73';
        g.beginPath();
        for (const p of points) g.lineTo(...p);
        g.stroke();
      }
    if (id === 3 && a.ctx.state?.path) {
      const track = lineOfRoad(a.ctx.state.path - 1);
      g.strokeStyle = '#f9da94';
      g.lineWidth = 0.639;
      g.beginPath();
      for (const p of track) g.lineTo(...p);
      g.stroke();
    }
    for (const c of a.solids) {
      if (c.land || c.fence || c.tree || c.top < ground(c.x1 - left, c.z1 - top) + 0.25) continue;
      const u = c.x1 - left,
        v = c.z1 - top,
        b = c.x2 - c.x1,
        d = c.z2 - c.z1;
      if (b * d < 0.095) continue;
      g.fillStyle = c.style ?? (c.top - ground(u, v) > 2 ? '#b9754f' : '#77513c');
      g.strokeStyle = '#112b25';
      g.lineWidth = 0.064;
      g.beginPath();
      g.rect(u, v, b, d);
      g.fill();
      g.stroke();
    }
    for (const [x, z, r] of a.grove.spots) {
      g.fillStyle = '#122d2db8';
      g.beginPath();
      g.arc(x + 0.16, z + 0.25, r, 0, 2 * PI);
      g.fill();
      g.fillStyle = '#507341';
      g.strokeStyle = '#87a460';
      g.lineWidth = 0.074;
      g.beginPath();
      g.arc(x, z, r, 0, 2 * PI);
      g.fill();
      g.stroke();
      g.fillStyle = '#aab063';
      g.beginPath();
      g.arc(x - 0.13, z - 0.21, r * 0.382, 0, 2 * PI);
      g.fill();
    }
    for (const tuple of gates[id])
      if (tuple) {
        const [x, z, yaw] = tuple;
        g.save();
        g.translate(x, z);
        g.rotate(-yaw);
        g.beginPath();
        g.moveTo(-0.662, -0.409);
        g.lineTo(0, 0.439);
        g.lineTo(0.662, -0.409);
        g.lineWidth = 0.48;
        g.strokeStyle = '#293c33';
        g.stroke();
        g.strokeStyle = '#feeeb0';
        g.lineWidth = 0.251;
        g.stroke();
        g.restore();
      }
    g.lineWidth = 0.164;
    g.strokeStyle = '#a0ac82';
    g.strokeRect(0.28, 0.27, WIDTH - 0.56, DEPTH - 0.56);
  }
  a.plan = () => {
    if (dirty) {
      draw();
      dirty = false;
    }
    return sheet;
  };
  a.invalidate = () => {
    dirty = true;
    a.revision++;
    a.routes = {};
  };
  a.name = () => {
    const q = a.ctx.P.pos;
    let title = districts[id],
      best = 6.38;
    for (const [name, x, z] of landmarks[id]) {
      const d = hypot(q.x - x - left, q.z - z - top);
      if (d < best) {
        best = d;
        title = name;
      }
    }
    return title;
  };
}

// A local walk uses the slope itself as ground. The bridge and the pond
// have identical x,z, so the solid with walkable decking wins there.
const cell = 0.125,
  W = WIDTH / cell + 1,
  H = DEPTH / cell + 1;
const N = W * H;
const deltas = [1, -1, W, -W, 1 + W, W - 1, 1 - W, -1 - W];
export function paths(a) {
  const {
    id,
    left,
    top,
    land: { ground },
  } = a;
  const at = (x, z) => round((x - left) / cell) + W * round((z - top) / cell);
  const u = (k) => left + (k % W) * cell,
    v = (k) => top + floor(k / W) * cell;
  const within = (x, z) => x > left + 0.45 && x < left + WIDTH - 0.45 && z > top + 0.45 && z < top + DEPTH - 0.45;
  function build(form) {
    const f = FORMS[form],
      pad = f.r + (form === 'cat' ? 0.147 : 0.064);
    const map = new Uint8Array(N),
      land = new Float32Array(N);
    const props = a.solids.filter((o) => !o.land && !o.fence);
    for (let i = 0; i < N; i++) {
      const x = u(i) - left,
        z = v(i) - top;
      if (x < 0.54 + pad || z < 0.54 + pad || x > WIDTH - 0.54 - pad || z > DEPTH - 0.54 - pad) continue;
      const y = ground(x, z) + 0.006;
      land[i] = y;
      if (id !== 1 || y > WATER + 0.046 || pond(x, z) > 9) map[i] = 1;
    }
    for (const c of props)
      if (c.deck) {
        const kx = ceil((c.x2 - left) / cell),
          kz = ceil((c.z2 - top) / cell);
        for (let j = floor((c.z1 - top) / cell); j <= kz; j++)
          for (let i = floor((c.x1 - left) / cell); i <= kx; i++) {
            const n = i + W * j;
            if (covers(c, u(n), v(n))) {
              map[n] = 1;
              land[n] = c.top;
            }
          }
      }
    for (const c of props) {
      if (c.deck) continue;
      const kx = min(W - 1, ceil((c.x2 - left + pad) / cell)),
        kz = min(H - 1, ceil((c.z2 - top + pad) / cell));
      for (let j = max(0, floor((c.z1 - top - pad) / cell)); j <= kz; j++)
        for (let i = max(0, floor((c.x1 - left - pad) / cell)); i <= kx; i++) {
          const n = i + W * j;
          if (!map[n] || land[n] + f.step >= c.top || land[n] + f.h <= c.bot - 0.016) continue;
          if (touches(c, u(n), v(n), pad)) map[n] = 0;
        }
    }
    return map;
  }
  a.planWalk = (x, z, from, form) => {
    if (!within(x, z) || !within(from.x, from.z)) return [];
    const map = (a.routes[form] ??= build(form));
    function nearest(px, pz) {
      const base = at(px, pz);
      if (map[base]) return base;
      let best = 3.69,
        found = -1;
      for (let v1 = -29; v1 <= 29; v1++)
        for (let u1 = -29; u1 <= 29; u1++) {
          const k = base + u1 + W * v1;
          if (!map[k]) continue;
          const d = hypot(u(k) - px, v(k) - pz);
          if (d < best) {
            found = k;
            best = d;
          }
        }
      return found;
    }
    const start = nearest(from.x, from.z),
      goal = nearest(x, z);
    if (start < 0 || goal < 0) return [];
    const queue = new Int32Array(N),
      last = new Int32Array(N);
    queue[0] = goal;
    let tail = 1;
    last[goal] = goal;
    for (let i = 0; i < tail && !last[start]; i++) {
      const cur = queue[i];
      for (const d of deltas) {
        const k = cur + d;
        if (!map[k] || last[k]) continue;
        if (abs(d) > 1 && abs(d) !== W && (!map[cur + W * sign(d)] || !map[k - W * sign(d)])) continue;
        queue[tail++] = k;
        last[k] = cur;
      }
    }
    if (!last[start]) return [];
    function clear(s, t) {
      const dx = u(t) - u(s),
        dz = v(t) - v(s),
        len = ceil((hypot(dx, dz) * 2) / cell);
      let old = s;
      for (let j = 1; j <= len; j++) {
        const k = at(u(s) + (dx * j) / len, v(s) + (dz * j) / len);
        if (!map[k]) return false;
        const d = k - old;
        if (abs(d) > 1 && abs(d) !== W && (!map[old + W * sign(d)] || !map[k - W * sign(d)])) return false;
        old = k;
      }
      return true;
    }
    const result = [];
    let prev = start;
    for (let k = start; k !== goal; k = last[k])
      if (!clear(prev, last[k])) {
        result.push([u(k), v(k)]);
        prev = k;
      }
    result.push([u(goal), v(goal)]);
    return result;
  };
}

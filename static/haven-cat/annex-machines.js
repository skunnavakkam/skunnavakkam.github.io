// State transitions run independently of the renderer. In particular the
// receiver asks which light actually reached it, not which levers were used.
export const vectors = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
export const optics = {
  fernry: {
    source: [[-4, 2, 0, 0]],
    mirrors: [
      [-2, 2],
      [-2, -1],
      [1, -1],
      [1, 1],
    ],
    target: [
      [-1, 1, 0],
      [1, -3, 0],
    ],
    need: 1,
    atRest: 9,
    scale: 1.215,
  },
  iris: {
    source: [
      [-4, 2, 0, 0],
      [4, 3, 2, 1],
    ],
    mirrors: [
      [-2, 2],
      [-2, -2],
      [2, -2],
      [2, 0],
      [1, 3],
      [1, -3],
      [-3, -3],
      [-3, 0],
    ],
    couples: [2, 3, 4, 5, 6, 7, -1, -1],
    target: [
      [4, 0, 0],
      [-4, 0, 1],
    ],
    need: 3,
    atRest: 0b10100001,
    scale: 1.135,
  },
};
export function twist(key, bits, i) {
  const j = optics[key].couples?.[i];
  return bits ^ (1 << i) ^ (j >= 0 ? 1 << j : 0);
}
export function rayPaths(key, bits) {
  const o = optics[key];
  const lines = [],
    lit = [];
  let hit = 0;
  for (const [x, z, d, c] of o.source) {
    let a = x,
      b = z,
      angle = d,
      x0 = x,
      z0 = z;
    const visited = new Set();
    for (let n = 0; n < 128; n++) {
      const [dx, dz] = vectors[angle];
      a += dx;
      b += dz;
      const m = o.mirrors.findIndex((q) => q[0] === a && q[1] === b);
      const dest = o.target.findIndex((q) => q[0] === a && q[1] === b);
      if (m < 0 && dest < 0 && Math.max(Math.abs(a), Math.abs(b)) < 5) continue;
      const clamp = (v) => Math.max(-5.26, Math.min(5.26, v * o.scale));
      lines.push([clamp(x0), clamp(z0), clamp(a), clamp(b), c]);
      if (dest >= 0) {
        if (c === o.target[dest][2]) hit |= 1 << dest;
        break;
      }
      if (m < 0 || visited.has(m * 4 + angle)) break;
      visited.add(m * 4 + angle);
      lit[m] = c;
      const reverse = (((bits ^ o.atRest) >> m) & 1) !== 0;
      angle = reverse ? angle ^ 1 : 3 - angle;
      x0 = a;
      z0 = b;
    }
  }
  return { lines, lit, hit, won: (hit & o.need) === o.need };
}
export function paneMask(bits) {
  let mask = 0;
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 3; x++) mask |= (((bits >> y) ^ (bits >> (3 + x))) & 1) << (3 * y + x);
  return mask;
}
export const stencil = paneMask(0b011001);
export const inverted = Number.parseInt(stencil.toString(2).padStart(9, '0').split('').reverse().join(''), 2);

// Toggle the vane the capsule just struck. Rows of one, two and three
// splitters feed four return bags. Each capsule inherits the previous route.
export const request = [3, 1, 2, 1, 2, 0];
export function pneumatic(bits, count = request.length) {
  const parcels = [];
  let matched = 0;
  for (let i = 0; i < count; i++) {
    let bag = 0;
    const path = [];
    for (let j = 0; j < 3; j++) {
      const station = (j * (j + 1)) / 2 + bag;
      const right = (bits >> station) & 1;
      path.push({ station, row: j, column: bag, right, before: bits });
      bits ^= 1 << station;
      bag += right;
    }
    parcels.push({ path, bag, bits });
    if (request[i] === bag) matched++;
  }
  return { parcels, matched, won: matched === request.length };
}
export const bottleMax = [8, 5, 3];
export function pour(volumes, from, to, capacity = bottleMax) {
  const moved = to === from ? 0 : Math.min(volumes[from], capacity[to] - volumes[to]);
  const after = volumes.slice();
  after[from] -= moved;
  after[to] += moved;
  return { after, moved };
}
export const laundry = [
  // Name, distance from the axle, dry weight and absorbed water
  ['Linen', -3, 1, 2],
  ['Flannel', -2, 2, 1],
  ['Apron', -1, 3, 2],
  ['Robe', 1, 2, 3],
  ['Towel', 3, 1, 2],
];
export function deflection(wet) {
  return laundry.reduce((net, [, arm, dry, water], i) => net + arm * (dry + ((wet >> i) & 1) * water), 0);
}

// Two reeds respond to different registers. A missing echo on one reed is
// a real measurement, deliberately distinct from a reed we haven't tested.
export const registers = [
  ['Press', 1, 2],
  ['Boats', 0, 1],
  ['Quay', 2, 0],
  ['Drying', 2, 1],
  ['Linen', 1, 0],
  ['Desk', 1, 1],
];
const wiring = [3, 5, 4, 0, 2, 1];
export const socket = (i) => registers[wiring[i]];
export function pair(wires, lead, plug) {
  const next = wires.slice(),
    other = wires.indexOf(plug);
  if (other !== -1) next[other] = wires[lead];
  next[lead] = plug;
  return next;
}
export function mismatched(wires) {
  return wires.findIndex((target, i) => target !== wiring[i] + 1);
}
export const stuck = [3, 4, 5];
export function expose(dark, i) {
  // Two teeth advance the selected ring. Its pin backs the next by one.
  return dark.map((n, k) => (n + (i === k ? 2 : (i + 1) % 3 === k ? 5 : 0)) % 6);
}
export function clearGlass(dark) {
  return dark.every((v, i) => (v + stuck[i]) % 6 === 0);
}

// Both sides of the real inn wall have their own timber or stone skin.
// Remove only the missing piece. The back of a gap is still solid for
// the cat, so sprinting against the skirting never clips through it.
import { THREE as T, scene, mat, flat, box, cyl } from './engine.js';
import { holes, width, head } from './mouse-path.js';

export function cuts(name, p) {
  if (name !== 'Aumann Hall') return [];
  return holes.filter((q) => (q.west ? p.ax === 'x' && p.c === 0 : p.ax === 'z' && p.c === -2.5));
}
export function along(edge, a, b, out, join) {
  let start = a;
  for (const q of edge) {
    if (out !== (q.side === -1)) continue;
    const lo = q.at - width / 2,
      hi = q.at + width / 2;
    if (hi <= start || lo >= b) continue;
    if (lo > start) join(start, lo);
    start = hi;
  }
  if (start < b) join(start, b);
}

export function missingBlocks() {
  const worn = mat('cedar', 0x83583c),
    ash = mat('stone', 0x996f55),
    brass = flat(0xb98843, { metalness: 0.47, roughness: 0.52 });
  const dark = new T.MeshBasicMaterial({ color: 0x120e0b });
  for (const q of holes) {
    const out = q.side < 0,
      wall = out ? ash : worn;
    const g = new T.Group();
    scene.add(g);
    g.position.set(q.x, 0, q.z);
    g.rotation.y = Math.atan2(q.dx, q.dz);
    const floor = out ? 0.01 : 0.031;
    box(g, width + 0.009, head + 0.02, 0.008, dark, 0, 0, 0.024);
    for (const s of [-1, 1]) {
      box(g, 0.033, head + 0.014, 0.138, wall, s * (width / 2 + 0.014), 0, 0.084, 0.27);
      const split = box(g, 0.012, 0.036, 0.108, wall, s * (width / 2 - 0.003), head - 0.033, 0.083, 0.4);
      split.rotation.z = s * 0.439;
    }
    box(g, width + 0.024, 0.019, 0.147, wall, 0, head - 0.004, 0.08, 0.47);
    box(g, width + 0.016, 0.033, 0.132, mat('oak', 0x764531), 0, floor - 0.031, 0.088, 0.42);
    if (!out) {
      const rim = mat('stucco', 0xe4dbbf);
      const lifted = box(g, width + 0.01, 0.021, 0.072, rim, -0.001, head - 0.002, 0.171);
      lifted.rotation.z = 0.015;
      for (const [i, s] of [-1, 1].entries()) {
        const b = box(g, 0.015, 0.094 - 0.013 * i, 0.058, worn, s * (width / 2 - 0.001), 0.037, 0.171, 0.3);
        b.rotation.z = s * 0.088;
      }
    }
    const crumbs = out ? mat('stone', 0xdfb689) : mat('cedar', 0xd6b183);
    for (let i = 0; i < 12; i++) {
      const shard = new T.Mesh(new T.DodecahedronGeometry(1, 0), crumbs);
      shard.scale.set(0.004 + 0.007 * Math.sin(5 * i) ** 2, 0.0023 + 0.004 * Math.cos(i) ** 2, 0.012);
      shard.rotation.set(0.13, 3.37 * i, 0.18);
      shard.position.set(
        (i % 2 ? 1 : -1) * (0.074 + 0.072 * Math.sin(7 * i) ** 2),
        floor + 0.003,
        0.18 + 0.087 * Math.cos(7 * i) ** 2,
      );
      g.add(shard);
    }
    // A loop of a copper pull, and one waxed thread that runs inside.
    const loop = new T.Mesh(new T.TorusGeometry(0.022, 0.0028, 6, 16), brass);
    loop.position.set(0.073, head - 0.036, 0.144);
    loop.rotation.y = -0.34;
    g.add(loop);
    const pin = cyl(g, 0.004, 0.005, 0.035, brass, 0.076, head - 0.024, 0.135);
    pin.rotation.x = Math.PI * 0.388;
    const cord = new T.CatmullRomCurve3(
      [
        [0.076, 0.088, 0.14],
        [0.048, 0.058, 0.159],
        [0.015, floor + 0.004, 0.188],
        [-0.074, floor + 0.004, 0.216],
        [-0.08, floor + 0.004, 0.282],
        [-0.018, floor + 0.004, 0.331],
        [-0.003, floor + 0.004, 0.309],
        [-0.016, floor + 0.004, 0.301],
      ].map((v) => new T.Vector3(...v)),
    );
    const strand = new T.Mesh(new T.TubeGeometry(cord, 32, 0.0033, 6, false), mat('linen', 0xc74538));
    g.add(strand);
  }
}

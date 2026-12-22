import { at, box, cyl, rod, mat, brass, copper, iron, trim, luminous, ring, post } from './annex-art.js';
import { cardinal } from './annex-layout.js';
const { PI, sin, cos } = Math;

// Fluted columns and narrow blue clerestories from the old weather lab.
export function rainRoof(r) {
  const g = r.fixed;
  for (const [dx, dz, yaw] of cardinal) {
    const wall = at(dx * 5.615, 0, dz * 5.615, yaw, g);
    for (const end of [-1, 1]) {
      const panel = at(end * 3.533, 0, 0.044, 0, wall);
      box(panel, 2.739, 1.396, 0.114, trim(), 0, 1.856, 0);
      for (let j = 0; j < 5; j++) {
        const x = (j - 2) * 0.518;
        box(
          panel,
          0.46,
          1.264,
          0.031,
          luminous([0x465fa0, 0x3b6297, 0x4f91a2, 0x677ba6, 0x6d7393][j], 0.588),
          x,
          1.938,
          0.059,
        );
        for (let k = 0; k < 4; k++) {
          const a = at(x, 2.116 + k * 0.277, 0.094, 0, panel);
          box(a, 0.144, 0.116, 0.018, luminous((k + j) % 3 ? 0x86a7bc : 0x729ab3, 0.74), 0, -0.052, 0).rotation.z =
            0.743;
        }
        rod(panel, [x - 0.243, 1.909, 0.074], [x - 0.243, 3.221, 0.074], 0.017, brass());
      }
      for (const h of [1.822, 3.231]) box(panel, 2.794, 0.103, 0.216, brass(), 0, h, 0.016);
      const brace = at(5.047 * end, 0.142, 0.116, 0, wall);
      post(brace, 0, 0, 0.021, 3.388, 0.213, mat('slate', 0x415763));
      for (const y of [0.061, 0.334, 2.967, 3.287]) ring(brace, 0, y, 0, 0.21, 0.035, copper(), true);
      rod(brace, [0, 2.517, 0], [-end * 0.572, 3.573, 0.879], 0.093, trim());
    }
  }
  ring(g, 0, 3.663, 0, 1.563, 0.061, brass(), true);
  ring(g, 0, 3.694, 0, 1.397, 0.024, copper(), true);
  for (let i = 0; i < 12; i++) {
    const t = (i * PI) / 6,
      x = 1.5 * sin(t),
      z = 1.5 * cos(t);
    rod(g, [x * 0.831, 3.697, z * 0.831], [x * 1.183, 3.697, z * 1.183], 0.033, brass());
    cyl(g, 0.077, 0.036, 0.171, luminous(0xc3ddde, 0.582), x, 3.504, z, 6);
    if (i % 3 === 0) rod(g, [x, 3.691, z], [x, 4.217, z], 0.021, iron());
  }
}

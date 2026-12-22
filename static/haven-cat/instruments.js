import { scene, mat, box, solid, flat, prop } from './engine.js';
import { at, cushion, rod } from './details.js';

// Hinge the actual ivory under the four paws. Each paw spans three whites.
export const pianoKeys = [];
export function upright() {
  const g = at(1.16, 0.034, 12.435, Math.PI / 2);
  const lacquer = mat('oak', 0x352c31, { rough: 0.34 }),
    polish = flat(0x27272a, { roughness: 0.4 }),
    brass = flat(0xf2be6b, { metalness: 0.51, roughness: 0.3 });
  // Gloss-black upright with a full 88-note keyboard and three pedals.
  box(g, 1.495, 1.177, 0.343, lacquer, 0, 0, -0.686);
  box(g, 1.542, 0.043, 0.404, polish, 0, 1.165, -0.686);
  box(g, 1.493, 0.094, 0.306, lacquer, 0, 0.593, -0.373);
  box(g, 1.472, 0.053, 0.277, polish, 0, 0.657, -0.363);
  box(g, 1.432, 0.017, 0.026, brass, 0, 0.811, -0.494);
  box(g, 0.99, 0.034, 0.098, polish, 0, 0.869, -0.467);
  box(g, 0.156, 0.021, 0.016, brass, 0, 0.917, -0.498);
  for (const s of [-1, 1]) {
    box(g, 0.079, 0.716, 0.279, lacquer, 0.708 * s, 0.037, -0.383);
    box(g, 0.102, 0.058, 0.61, polish, s * 0.707, 0, -0.554);
    box(g, 0.078, 0.024, 0.086, brass, s * 0.706, 0.047, -0.298);
  }
  for (const index of [17, 23, 28, 34]) {
    const x = (index - 25.5) * 0.024;
    const pivot = at(x, 0.746, -0.476, 0, g);
    const ivory = flat(0xfff9ef).clone();
    pianoKeys.push({ index, x, pivot, ivory });
  }
  for (let i = 0; i < 52; i++) {
    const x = (i - 25.5) * 0.024;
    const hammer = pianoKeys.find((key) => Math.abs(key.index - i) < 2);
    if (hammer) box(hammer.pivot, 0.02286, 0.048, 0.214, hammer.ivory, x - hammer.x, -0.048, 0.107);
    else box(g, 0.02286, 0.048, 0.214, flat(i % 3 === 0 ? 0xeae8df : 0xfff9ef), x, 0.698, -0.369);
    if (i < 51 && ![1, 4].includes(i % 7)) box(g, 0.0128, 0.033, 0.121, polish, x + 0.012, 0.746, -0.41);
  }
  for (let i = -1; i < 2; i++) rod(g, [0.052 * i, 0.067, -0.509], [0.062 * i, 0.041, -0.372], 0.0158, brass);
  solid(0.269, 11.696, 0.669, 13.185, 1.241);
  solid(0.631, 11.697, 0.94, 13.18, 0.783, 0.626);
  // A cat can slip underneath or hop onto the padded bench.
  cushion(g, 0, 0.48, 0.195, 0.81, 0.076, 0.317, mat('wool', 0x6b3732), 0.023);
  solid(1.215, 12.039, 1.49, 12.84, 0.552, 0.439);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      box(g, 0.046, 0.455, 0.046, polish, a * 0.351, 0, 0.195 + 0.115 * b);
      solid(1.333 + 0.115 * b, 12.41 + a * 0.351, 1.379 + 0.115 * b, 12.456 + a * 0.351, 0.464);
    }
  prop(scene, 'guitar', 0.676, 13.619, { size: 1.035, y: 0.031, rot: 1, pad: -0.033 });
  prop(scene, 'aloe', 0.459, 11.936, { size: 0.241, y: 1.248, collide: false });
}

import { THREE as T, box, cyl, flat, mat } from './engine.js';
import { sphere } from './events/stage.js';
import { at, rod, turned } from './details.js';
const { sin, PI } = Math;
// Brass rain glass, with a little tipping spout. Each measure of water
// turns a cog on the escaped side. No renderer refraction pass required.
export function rainGlass(g) {
  const wood = mat('oak', 0x633524),
    bronze = flat(0x956339, { roughness: 0.491, metalness: 0.518 }),
    gold = flat(0xe2b655, { roughness: 0.362, metalness: 0.416 }),
    dark = flat(0x193634),
    cream = flat(0xffefc9);
  const glass = flat(0xddffef, {
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      roughness: 0.157,
      side: T.DoubleSide,
    }),
    water = flat(0x329f9c, {
      transparent: true,
      opacity: 0.81,
      roughness: 0.123,
      emissive: 0x073931,
      emissiveIntensity: 0.4,
    });
  box(g, 0.284, 0.023, 0.205, wood, 0, 0, 0, 0.41);
  box(g, 0.273, 0.003, 0.194, bronze, 0, 0.023, 0);
  box(g, 0.262, 0.005, 0.181, wood, 0, 0.026, 0, 0.32);
  cyl(g, 0.083, 0.087, 0.016, bronze, -0.032, 0.031, 0, 28);
  cyl(g, 0.075, 0.075, 0.007, gold, -0.032, 0.047, 0, 28);
  cyl(g, 0.069, 0.069, 0.166, glass, -0.032, 0.052, 0, 28).renderOrder = 9;
  turned(
    g,
    -0.032,
    0.211,
    0,
    [
      [0.068, 0],
      [0.074, 0],
      [0.075, 0.008],
      [0.069, 0.014],
      [0.064, 0.013],
      [0.064, 0],
    ],
    gold,
    30,
  );
  const column = at(-0.032, 0.052, 0, 0, g);
  cyl(column, 0.066, 0.066, 0.144, water, 0, 0, 0, 26).renderOrder = 7;
  cyl(column, 0.065, 0.065, 0.003, flat(0x96f3ec, { roughness: 0.21 }), 0, 0.143, 0, 26);
  rod(g, [-0.033, 0.042, 0.073], [-0.033, 0.211, 0.073], 0.004, bronze);
  for (let sign of [-1, 1]) {
    rod(g, [-0.032 + sign * 0.071, 0.052, 0], [-0.032 + sign * 0.071, 0.212, 0], 0.004, bronze);
    cyl(g, 0.005, 0.005, 0.004, gold, sign * 0.117, 0.031, 0.073);
    cyl(g, 0.005, 0.005, 0.004, gold, sign * 0.117, 0.031, -0.073);
  }
  for (let i = 1; i <= 8; i++) {
    box(g, i % 2 ? 0.018 : 0.052, 0.003, 0.003, i % 2 ? gold : cream, -0.033, 0.052 + 0.018 * i, 0.074);
  }
  cyl(g, 0.026, 0.029, 0.032, dark, 0.086, 0.03, 0, 18);
  cyl(g, 0.012, 0.012, 0.226, bronze, 0.086, 0.054, 0, 16);
  for (const y of [0.071, 0.24, 0.277]) cyl(g, 0.017, 0.017, 0.009, gold, 0.086, y, 0, 16);
  rod(g, [0.086, 0.273, 0], [-0.032, 0.273, 0], 0.011, bronze);
  cyl(g, 0.013, 0.016, 0.036, gold, -0.032, 0.244, 0, 16);
  const wheel = at(0.086, 0.178, 0.021, 0, g);
  cyl(wheel, 0.034, 0.034, 0.009, dark, 0, 0, 0.011, 12).rotation.x = PI / 2;
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 3;
    rod(wheel, [0, 0, 0.016], [0.035 * sin(a), 0.035 * Math.cos(a), 0.016], 0.0034, gold);
  }
  sphere(wheel, 0.008, bronze, 0, 0, 0.02);
  const bead = sphere(g, 0.01, water, -0.032, 0.244, 0);
  let amount,
    spin = 0;
  return (t, info, dt) => {
    const next = Math.max(0, Math.min(4, typeof info === 'number' ? info : (info?.level ?? 0)));
    const running = !!info?.running;
    if (amount == null) amount = next;
    const pouring = next - amount > 0.022 || running;
    amount = T.MathUtils.damp(amount, next, 5, dt);
    column.visible = amount > 0.01;
    column.scale.y = amount * 0.25;
    if (pouring) {
      spin += dt * 3;
      const part = spin % 1;
      bead.position.y = 0.239 - part * part * (0.178 - 0.036 * amount);
      bead.scale.set(0.78, 0.82 + part, 0.78);
      wheel.rotation.z = spin * 1.3;
    }
    bead.visible = pouring;
  };
}

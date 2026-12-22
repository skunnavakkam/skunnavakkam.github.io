// The path is counted by risers, not landings. Each of the four banks
// gains exactly three metres and has its own east and west approach.
export const X = 1400;
export const fence = [28.51, 14.18];
export const glen = 2.7;
export const run = 0.274;
export const rise = 0.12;
export const level = (i) => 0.24 + 3 * i;
export const foot = (i) => 48 - 10 * i;
export const bank = (z) => Math.max(0, Math.min(4, Math.ceil((38 - z) / 10)));
export const bounds = { left: X - 28, top: -5, width: 56, depth: 53, cx: X, cz: 21.5 };
export const names = ['The Last Stop', 'Rose Steps', 'Plum Court', 'Sky Hall', 'The Outcrop'];
export const stairs = [
  [1, -14.28, 2.26, 'rose', -1],
  [1, -10.32, 2.26, 'rose', 1],
  [1, 20.46, 2.16, 'wood'],
  [2, -20.76, 2.06, 'granite'],
  [2, 8.42, 2.34, 'brick'],
  [3, -7.2, 2.01, 'wood'],
  [3, 20.3, 2.39, 'granite'],
  [4, -20.86, 1.95, 'wood'],
  [4, 8.37, 2.28, 'brick'],
];
export const bend = (s, n) => s[1] + (s[4] ?? 0) * 0.395 * Math.sin((n * Math.PI) / 25);
const home = (key, title, x, z, w, d, tier, h, paint, trim) => ({
  key,
  title,
  x,
  z,
  w,
  d,
  tier,
  h,
  paint,
  trim,
  y: level(tier),
  a: x - w / 2,
  b: x + w / 2,
  back: z - d / 2,
  front: z + d / 2,
});
export const homes = {
  wash: home('wash', 'The Wash House', -21.07, 33.016, 6.42, 5.85, 1, 2.92, 0x517371, 0xf4dca5),
  ivy: home('ivy', 'Ivy Cottage', 10.63, 32.456, 6.76, 5.82, 1, 3.12, 0xb87545, 0x533e34),
  view: home('view', 'Grand View', 18.64, 22.46, 8.7, 5.92, 2, 3.18, 0x984b3d, 0xf2cf8a),
  hall: home('hall', 'Sky Hall', -18.18, 12.83, 8.28, 5.8, 3, 3.39, 0x775448, 0x516660),
  glass: home('glass', 'The Glasshouse', 11.42, 13.25, 7.04, 5.82, 3, 3.18, 0x4a766e, 0x99bead),
  attic: home('attic', 'The Starling', 18.75, 1.32, 7.81, 6.61, 4, 3.28, 0x746183, 0xf1cc91),
};
export const bridges = [
  [1, 29.56, 1.94, 'Rose Arch'],
  [2, 23.84, 1.47, 'Red Bridge'],
  [3, 14.06, 1.26, 'The Broken Spar'],
  [4, 1.41, 2.18, 'Lantern Bridge'],
];
export const inHouse = (x, z) => Object.values(homes).find((h) => x > h.a && x < h.b && z > h.back && z < h.front);
export const here = (x, z) => {
  const i = bank(z);
  if (Math.abs(x) < glen && i) {
    const [, k, w, title] = bridges[i - 1];
    return Math.abs(z - k) < w / 2 ? title : 'The Glen';
  }
  if (!i) return x > 5 && z < 41 ? 'The Garage' : names[0];
  return (
    inHouse(x, z)?.title ??
    (x > 0 ? ['', 'Ivy Steps', 'Grand View', 'The Glasshouse', 'The Starling'][i] : names[i])
  );
};
export const park = { x: -14.956, y: 0.24, z: 41.806, yaw: 0.59 };
export const onHill = (p) => Math.abs(p.x - X) < 32;

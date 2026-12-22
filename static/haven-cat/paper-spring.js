// The register has seven equally spaced teeth on each of three wheels.
// All seven positions matter. A backward turn really undoes the previous
// forward turn, including the effects on the adjacent wheels.
export const startCogs = [1, 4, 3];
export const ratios = [
  [1, 2, 0],
  [-1, 1, -1],
  [0, -1, 3],
];
export function mesh(cogs, shoe, backward) {
  return cogs.map((v, i) => (v + (backward ? -1 : 1) * ratios[shoe][i] + 7) % 7);
}
export function seated(cogs) {
  return !cogs.some(Boolean);
}
// The curve on the approach to West Berkeley is a little harder work
// on the wheel flanges. s is the distance from the turnout, in metres.
export function drag(s) {
  return 1.099 + (s >= 12 && s < 18.284 ? 0.293 : 0);
}
export const white = 11.298;
export function release(s, speed) {
  return s.line === 'coast' && Math.abs(s.s - white) < 1.394 && speed > 1.064;
}

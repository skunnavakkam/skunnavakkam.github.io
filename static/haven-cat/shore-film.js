// x is the horizontal coordinate on a strip of film, t the instant the
// travelling slit passes it. We expose only what is behind the slit at t.
// The stage boat is 18 percent of the useful track.
export const initial = [5, 2, 0, 6, 1, 3, 4];
export const count = initial.length;
export function readPanes(raw) {
  if (
    !Array.isArray(raw) ||
    raw.length !== count ||
    new Set(raw).size !== count ||
    raw.some((n) => !Number.isInteger(n) || n < 0 || n >= count)
  )
    return initial.slice();
  return raw.slice();
}
export function exchange(panes, i, j) {
  const result = panes.slice();
  [result[i], result[j]] = [panes[j], panes[i]];
  return result;
}
export const whole = (panes) => panes.every((id, j) => id === j);
export const ferryWidth = 0.18;
export const goal = 3 * ferryWidth;
export function timing(gears) {
  const direction = gears & 1 ? 1 : -1;
  const sweep = gears & 2 ? 1 : -1;
  const speed = 1 + (gears >> 2);
  const velocity = (direction * speed) / 6;
  return { direction, sweep, speed, velocity };
}
export function passing(gears, t) {
  const { velocity, sweep } = timing(gears);
  return { boat: 0.5 + (t - 0.5) * velocity, window: 0.5 + (t - 0.5) * sweep };
}
export function trace(gears) {
  const { direction, velocity, sweep } = timing(gears);
  return (direction * ferryWidth) / (1 - velocity * sweep);
}
export const replica = (gears) => Math.abs(trace(gears) - goal) < 0.003;
export const turn = (gears, j) => (j === 0 ? gears ^ 1 : j === 1 ? (gears + 4) % 20 : gears ^ 2);

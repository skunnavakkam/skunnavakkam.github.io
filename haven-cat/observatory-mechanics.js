export const mod = (i, n = 12) => ((i % n) + n) % n;
// Gears engage in pairs. Hour zero is north. The belly of the blue
// moon hides the copper lamp when both pass the southern pin.
export function turn([ferry, moon], driver, reverse = false) {
  const [u, v] = driver === 'drive' ? [2, -1] : [1, 2];
  const sign = reverse ? -1 : 1;
  return [mod(ferry + sign * u), mod(moon + sign * v)];
}
export const eclipse = ([f, m]) => f === 6 && m === 6;
// The travelling version lacks a motor. The clock will run the two
// chipped teeth still in the spring, once each, in the painted order.
export const release = (gear) => turn(turn(gear, 'moon'), 'drive');
// The landing lens sits at the south end of the instrument. Use the
// same perspective as the visible arms, regardless of who moved them.
export const radii = [0.517, 0.856],
  landing = 2.466;
function sideways(hour, r) {
  const t = (hour * Math.PI) / 6;
  return (r * Math.sin(t)) / (landing + r * Math.cos(t));
}
export function ferrySide(driver) {
  const [f, m] = turn([6, 6], driver);
  return sideways(f, radii[0]) < sideways(m, radii[1]) ? 'west' : 'east';
}
// Two echo paths cross in the wooden cabinet. The patched oak sound
// boards have one catching face, one sending face and a split face.
// A return can die at either end. No marker of the right settings.
export const sounds = ['horn', 'cloth', 'sea', 'gong'];
export const instruments = ['The ferry horn', 'The flag', 'The tide drum', 'The bell'];
export const states = ['Open', 'Split', 'Felt'];
export function shift(settings, control) {
  const out = settings.slice();
  const n = sounds.indexOf(control);
  out[n] = mod(out[n] + 1, 3);
  out[(n + 1) % 4] = mod(out[(n + 1) % 4] - 1, 3);
  return out;
}
// Each entry is a pulse in a different place. Splits divide the sound.
// The pilot's own sound is carried on the brass rail between the vents.
export function echoes([horn, cloth, sea, gong]) {
  const direct = horn !== 2 && sea !== 2;
  const wall = horn === 0 || cloth !== 2;
  const floor = sea === 0 || gong !== 2;
  return { direct, wall, floor, lone: direct && !wall && !floor };
}
export const lit = ([a, b]) => Math.abs(a + 0.215 * b) < 0.064 && Math.abs(b - 0.14 * a) < 0.092;

// Signed distance to the nearest aperture, allowing for a leaning back
// in the empty seat. Below it the cloth changes what can be heard.
export function hearing(stations) {
  const [left, right] = stations;
  const raw = [1 + 2 * left - right, 3 + 2 * right - left, 9 - left - right];
  return { raw, seats: raw.map((n) => n >= 3 && n <= 5), all: raw.every((n) => n >= 3 && n <= 5) };
}

// Compare runs that differ in just one lamp. Any three of the
// four observations establish both independent contrasts.
export function evidence(bits) {
  const seen = (c) => !!(bits & (1 << c));
  const dome = (seen(0) && seen(1)) || (seen(2) && seen(3));
  const pilot = (seen(0) && seen(2)) || (seen(1) && seen(3));
  return dome && pilot;
}
export const heard = (c) => !!(c & 2);

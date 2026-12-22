// The negative runs left to right through a vertical slit. For each small
// turn of the camera, project that strip onto one shared cylindrical sheet.
// A straight cut between square photographs would bend the two horizons.
import { DECK as H } from './shore-coast.js';

const { PI, cos, sin, min, max, tan, abs, hypot, floor, ceil } = Math;

export const slots = 9,
  turn = 0.283,
  setback = 0.173;
export const span = slots * turn;
export const pivot = [78, H + 0.626, 6.91];
export const subject = (i, d, y, tilt = 0) => {
  const heading = (4 - i) * turn;
  return [pivot[0] - d * sin(heading), pivot[2] - d * cos(heading), H + y, heading + tilt];
};
export const marks = [subject(0, 1.586, 0.199), subject(8, 1.586, 0.199)];
export const seats = {
  Gilly: subject(2, 1.279, 0.264, -0.119),
  Minnow: subject(3, 1.141, 0.341, -0.156),
  Tuck: subject(4, 1.248, 0.246, 0.058),
  Iris: subject(5, 1.125, 0.316, -0.084),
  Kite: subject(6, 1.166, 0.314, 0.126),
};
// Tuples on the negative are sufficient to make a new print after a save.
// No image data, camera or Three objects are written into a story.
export function readSit(raw) {
  if (!Array.isArray(raw) || raw.length !== 5 || !Array.from(raw).every(Number.isFinite)) return null;
  const [x, y, z, angle, rat] = raw;
  if (
    x < 75.62 ||
    x > 80.38 ||
    y < H - 0.037 ||
    y > H + 1.461 ||
    z < 4.688 ||
    z > 7.633 ||
    abs(angle) > 3.143 ||
    (rat !== 1 && rat !== 0)
  )
    return null;
  return raw.slice();
}
export const readNegative = (raw) => Array.from({ length: slots }, (_, i) => readSit(raw?.[i]));
export const end = (i) => i === 0 || i === slots - 1;
export const atSeat = (pos, i) => {
  if (!pos || !end(i)) return false;
  const [x, z, y] = marks[i ? 1 : 0];
  return hypot(x - pos[0], z - pos[2]) < 0.314 && abs(y - pos[1]) < 0.083;
};
export function outcome(strip) {
  const start = strip[0],
    stop = strip[slots - 1];
  if (!atSeat(start, 0)) return 'west';
  if (!atSeat(stop, slots - 1)) return 'east';
  if (start[4] === stop[4]) return 'alone';
  if (strip.some((r, i) => r && i >= 2 && i <= 6 && hypot(r[0] - pivot[0], r[2] - pivot[2]) < 1.136))
    return 'middle';
  return 'both';
}
const fov = 34,
  th = tan((fov * PI) / 360),
  cs = cos(setback),
  sn = sin(setback);
export function lens(w = 198, h = 368) {
  const W = ceil(w * 1.286),
    H = ceil(h * 1.286);
  const focal = H / (2 * th);
  const sample = new Uint32Array(w * h);
  for (let i = 0; i < w; i++) {
    const a = ((i + 0.5) / w - 0.5) * turn;
    for (let j = 0; j < h; j++) {
      const dy = ((h * 0.5 - (j + 0.5)) * turn) / w - tan(setback);
      const dz = cos(a);
      const z = dz * cs - dy * sn;
      const u = floor(W * 0.5 + (focal * sin(a)) / z);
      const v = floor(H * 0.5 - (focal * (dy * cs + dz * sn)) / z);
      sample[i + j * w] = min(W - 1, max(0, u)) + W * min(H - 1, max(0, v));
    }
  }
  return { w, h, W, H, sample, fov };
}
export function expose(stage, i, line, scene) {
  const { w, h, W, H, sample, fov } = line;
  const source = scene([...pivot, (4 - i) * turn, setback, fov], W, H);
  const pixels = source.getContext('2d').getImageData(0, 0, W, H).data;
  const c = stage.getContext('2d');
  const tile = c.createImageData(w, h);
  const dst = new Uint32Array(tile.data.buffer),
    src = new Uint32Array(pixels.buffer);
  for (let j = 0; j < sample.length; j++) dst[j] = src[sample[j]];
  c.putImageData(tile, i * w, 0);
}

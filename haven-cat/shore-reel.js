// Each lantern shows six minutes, but the four loops were joined at
// different cuts. A clutch between adjacent spools carries all the reels
// to the right round with it, so their relative timing is left alone.
export const titles = ['Daymark', 'Picnic', 'Ferry', 'Mill'];
const cuts = [0, 3, 1, 4];
export const moment = (reel, i) => (reel[i] + cuts[i]) % 6;
export const spools = (raw) =>
  titles.map((_, i) => (Number.isInteger(raw?.[i]) && raw[i] >= 0 && raw[i] < 6 ? raw[i] : 0));
export const wind = (reel, i, steps = 1) => reel.map((p, k) => (k < i ? p : (p + steps + 6) % 6));
export function outOfTime(reel) {
  for (let i = 0; i < 4; i++) if (moment(reel, i) !== 2) return i;
  return -1;
}
export const highNoon = titles.map((_, i) => (8 - cuts[i]) % 6);

// All of this runs off the same physical model as the recorder in front
// of the mill. Playback rate and a player's frame rate change neither the
// ink trace nor the decision to leave the machinery running unattended.
const { max, min, sqrt } = Math;
const limit = (n, lo, hi) => max(lo, min(hi, n));
export const tare = 3;
export const weight = (form) => (form === 'rat' ? 1 : 5);
export const reading = (bags, help, form) => bags + (help ? 2 : 0) - tare - weight(form);
export const liftHeight = (bags, help, form) => limit(reading(bags, help, form), 0, 5);
export const settings = [2, 3, 3, 3];
export const governor = (raw) =>
  settings.map((max, i) => (Number.isInteger(raw?.[i]) && raw[i] >= 0 && raw[i] < max ? raw[i] : 0));
export const tags = [
  ['Straight belt', 'Crossed belt'],
  ['Short reach', 'Half reach', 'Long reach'],
  ['Dry', 'Machine oil', 'Heavy grease'],
  ['High spring', 'Low spring', 'Salt mark'],
];
export const bands = ['A breeze', 'A squall', 'The lull'];
export const gusts = [1.762, 2.812, 1.184];
export const tempo = 90;
export const length = 220;
export const tolerance = 0.108;
export const startTest = 152;
export function station() {
  return { shaft: 1, balls: 1, thrust: 0, brake: 0.55 };
}
export function regulate(q, wind, gear) {
  const [belt, reach, lubricant, tension] = gear;
  const target = [1.193, 0.784, 1][tension];
  const oil = [0.026, 0.58, 1.95][lubricant];
  const arm = [0.273, 0.923, 2.216][reach];
  const side = belt ? 1 : -1;
  const delta = 1 / tempo;
  const spring = 6.71;
  // Flyball lift is nonnegative. A sleeve connects the rising weights
  // to the leather brake in either sense, depending on the crossing.
  q.shaft += ((wind * q.brake - q.shaft) * delta) / 0.227;
  const height = sqrt(max(0, 2 * q.shaft - 1));
  const force = (height - q.balls) * spring * spring - 2 * spring * oil * q.thrust;
  q.thrust += force * delta;
  q.balls += q.thrust * delta;
  q.brake = limit(q.brake + side * arm * delta * (target - q.balls - 0.063 * q.thrust), 0.102, 0.99);
  return q;
}
export function trace(gear, clock = false) {
  const samples = [];
  const q = station();
  const results = [];
  let first = -1;
  for (let i = 0; i < gusts.length; i++) {
    let high = 0,
      low = 10;
    for (let j = 0; j < length; j++) {
      if (clock) {
        q.shaft = 1;
        q.balls = 1;
        q.brake = 1 / gusts[i];
      } else regulate(q, gusts[i], gear);
      samples.push({ ...q });
      if (j >= startTest) {
        high = max(high, q.shaft);
        low = min(low, q.shaft);
      }
    }
    const cause =
      high <= 1 + tolerance && low >= 1 - tolerance
        ? 'fair'
        : high - low > 0.153
          ? 'hunting'
          : high - 1 > 1 - low
            ? 'powder'
            : 'pebbles';
    if (cause !== 'fair' && first < 0) first = i;
    results.push({ high, low, cause });
  }
  return { samples, results, first };
}

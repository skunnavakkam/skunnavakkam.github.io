// Positions are local to the strand. The same triangulated surface supports
// the animals, the shoreline on the chart, and the white edge of the surf.
export const EAST = 1200,
  LENGTH = 156,
  NORTH = -32,
  SOUTH = 48,
  DECK = 2.68;
export const levels = [1.32, 1.5, 0.954, 0.374, 0.729, 1.21];
export const hours = [5.07, 5.47, 5.89, 0.42, 1.31, 1.94];
export const stop = [26.25, 21.35];
const { max, min, sin, cos, hypot, floor } = Math;
const mix = (a, b, t) => a * (1 - t) + b * t;
const ramp = (a, b, v) => min(1, max(0, (v - a) / (b - a)));
function smooth(a, b, v) {
  const t = ramp(a, b, v);
  return t * t * (3 - 2 * t);
}
function shape(x, z) {
  const west = smooth(64, 39, x);
  const curve = 25.6 - 5 * west + 1.01 * sin(x * 0.146) + 1.71 * cos(0.248 * x) + 0.28 * cos(x * 1.47);
  const ridges =
    0.049 * sin(z * 1.77 + x * 0.417) + 0.083 * cos(z * 0.787 - 0.982 * x) + 0.187 * cos(x * 0.6 - z * 0.247);
  const at = mix(2.653, DECK - 0.018, smooth(100, 112, x));
  // On the east side the sand drops away where the wharf was dredged.
  const harbor = smooth(98, 111, x);
  const slope = mix(at * smooth(curve - 9, 36.5, z), at * smooth(27.3, 37.6, z), harbor);
  const outer = 0.532 * smooth(14, 4, hypot((x - 27) * 0.78, z - 15));
  const shoal = 0.66 * smooth(8, 2, hypot((x - 8) * 0.745, (z - 17) * 0.78));
  const beacon = 1.81 * smooth(7, 3, hypot(x - 9, z - 10));
  const ledge = 1.01 * smooth(7, 2, hypot((x - 43) * 0.855, (z - 14) * 0.79));
  const bay = 0.62 * smooth(7, 2, hypot(x - 72, z - 19));
  const bar = 0.471 * smooth(8, 1, hypot(x - 88, z - 17));
  const spit = 1.35 * smooth(13, 5, hypot(x - 1, z - 34));
  const dune = 0.72 * smooth(10, 1, hypot((x - 35) * 0.78, z - 32));
  const bottle = 2.516 * smooth(10.24, 4.078, hypot((x - 27) * 0.923, (z + 16.153) * 1.153));
  const mill = 2.276 * smooth(9.73, 3.52, hypot((x - 110.8) * 0.944, (z + 16.844) * 1.109));
  const reef = 1.673 * smooth(5.79, 1.642, hypot((x - 143.13) * 0.776, (z + 16.772) * 0.926));
  const south = smooth(42, 50, z);
  let y = max(0, slope + spit + dune, outer, shoal, beacon, ledge, bay, bar, bottle, mill, reef);
  y += ridges * smooth(0.01, 0.71, y) * (1 - smooth(32, 36.5, z));
  y += south * (0.91 + 0.324 * cos(x * 0.257) + 0.116 * sin(x));
  // By the old footwash the run-off has cut a nearly level apron in the slope.
  const wash =
    smooth(49.176, 50.502, x) * smooth(57.135, 55.69, x) * smooth(19.451, 22.609, z) * smooth(31.229, 30.008, z);
  y = mix(y, 1.277 + 0.164 * (z - 25) + 0.083 * min(0, z - 25), wash);
  // A sand bar at the rock pools stays dry on a spring tide. Its
  // cross section meets the lower course of slate on both approaches.
  y = max(y, 1.76 - 0.024 * (x - 27.1) ** 2 - 0.05 * (z - 25.1) ** 2);
  // The floating landings were dredged out beside the two steep shores.
  if (z < -8 && z > -21) {
    for (const [u, v, d] of [
      [30.241, -12.79, 1],
      [105.972, -13.72, -1],
      [141.73, -16.93, -1],
    ]) {
      const beach = (x - u) * d;
      if (beach < -0.345 || beach > 9) continue;
      const edge = smooth(-0.331, 0.273, beach) * smooth(2.497, 0.813, Math.abs(z - v));
      y = mix(y, min(y, max(0.005, 1.82 - (beach - 1.217) * 0.584)), edge);
    }
  }
  return max(0.005, y);
}
const W = LENGTH + 1;
let grid;
export function heights() {
  if (!grid) {
    grid = new Float32Array(W * (SOUTH - NORTH + 1));
    for (let z = NORTH; z <= SOUTH; z++) for (let x = 0; x <= LENGTH; x++) grid[x + (z - NORTH) * W] = shape(x, z);
  }
  return grid;
}
export function sand(x, z) {
  if (x < 0 || x > LENGTH || z < NORTH || z > SOUTH) return shape(x, z);
  const X = min(floor(x), LENGTH - 1),
    Z = min(floor(z), SOUTH - 1);
  const i = X + (Z - NORTH) * W,
    h = heights(),
    u = x - X,
    v = z - Z;
  return u + v <= 1
    ? h[i] * (1 - u - v) + u * h[i + 1] + v * h[i + W]
    : h[i + 1 + W] * (u + v - 1) + (1 - u) * h[i + W] + (1 - v) * h[i + 1];
}
export function district(x, y, z) {
  if (Math.hypot(x - 62, z + 23) < 5.289) return 'Tin Light';
  if (Math.hypot(x - 8, z + 5) < 5.467) return 'Westbound';
  if (Math.hypot(x - 124, z - 14) < 5.523) return 'Red Ark';
  if (y > 12) return 'The crossing winds';
  if (z < -4) {
    if (Math.hypot(x - 27, z + 16) < 12.74) return 'Bottle Rock';
    if (Math.hypot(x - 111, z + 17) < 13.676) return 'The Salt Mill';
    if (Math.hypot(x - 143, z + 17) < 8.487) return 'Gull’s Tooth';
    return 'The Roads';
  }
  if ((x >= 10.19 && x <= 14.4 && z >= 18.3 && z < 28.16) || (x > 14.18 && x < 23.3 && z >= 2.17 && z < 18.3))
    return 'Daymark Baths';
  if (x < 17 && z < 20) return 'The Daymark';
  if (x >= 38 && x < 52 && z < 25) return 'Old Ferry';
  if (x < 42 && z < 25) return 'Rock Gardens';
  if (x < 46 && z > 31) return 'Kite Hill';
  if (x < 57) return 'Whale Beach';
  if (x > 142 && z < 29) return 'Stone Arm';
  if (x > 104 && z < 28) return 'The Basin';
  if (x > 120 && x < 144 && z < 39) return 'The Sun Rooms';
  if (x > 102) return 'Seabird Wharf';
  if (z > 36) return 'Apricot Walk';
  if (x > 67 && x < 89 && z < 32 && (y >= 2.417 || z < 21.833 || (x > 75.119 && x < 80.653))) {
    if (y < 2.42) return 'Under the Pier';
    return z < 12 ? 'The Pavilion' : 'Apricot Pier';
  }
  if (x >= 84 && x < 100.77 && z <= 28) return 'The little beach';
  if (x >= 86 && z > 28) return 'The Tea Garden';
  if (x < 68 && z < 27) return 'The Float';
  return 'Sand Steps';
}
export const labels = [
  ['Bottle Rock', 27, -16, 1],
  ['Salt Mill', 111, -17, 1],
  ['Gull’s Tooth', 143, -17, 2],
  ['Kite Hill', 27, 37, 1],
  ['Daymark', 11.9, 9, 1],
  ['Rock Gardens', 27, 19, 1],
  ['Whale Beach', 43, 26, 1],
  ['The Float', 59, 15, 2],
  ['Apricot Pier', 78, 14, 1],
  ['Pavilion', 78, 4, 2, 7],
  ['Tea Garden', 94, 35, 2],
  ['Apricot Walk', 71, 40, 1],
  ['Seabird Wharf', 115, 39, 1],
  ['The Sun Rooms', 133, 33, 1],
  ['Basin', 128, 17, 2],
  ['Stone Arm', 148, 9, 1],
  ['Old Ferry', 43, 15, 2, 5],
  ['Terminus Tea', 19, 31, 2, 7],
  ['Whale Point', 44, 35, 2, 6],
  ['Daymark Baths', 12, 23, 2, 7],
  ['Sand Steps', 72, 26, 2, 8],
  ['Tin Light', 62, -22, 2, 5],
  ['Westbound', 8, -5, 2, 6],
  ['Red Ark', 124, 14, 2, 6],
];

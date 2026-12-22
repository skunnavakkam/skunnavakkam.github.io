// Campus locations are [east, south, height], in metres. A patch’s last
// number is the direction its flower faces. Nothing here adds collision
// to a path, narrows a doorway, or changes another story’s scenery.
export const book = [-5.25, 47, 0.011],
  bookAngle = -2.15;
export const home = [-5.571, 47.403, 0.351];
export const pool = [4, 44, 0.024],
  rim = [3.46, 45.477, 0.508];
export const poolRoses = [
  [0.156, 44.81, 0.02, 1.23],
  [4.04, 47.13, 0.01, 3.14],
  [7.82, 44.68, 0.02, -1.217],
];
export const log = [-17.8, 44.2, 0.403];
export const evening = [
  [-18.59, 42.91, 0.013, 0.51],
  [-16.98, 42.87, 0.013, -0.57],
];
export const smudge = [-18.49, 43.27, 0.017];
export const lumen = [-3.174, 11.664, 0.764];
export const rosebushes = [
  [23.79, 13.36, 0.011, 1.728],
  [26.69, 12.65, 0.011, -1.166],
];
export const reeds = [
  [21.52, 4.12, 0.011, 1.06],
  [23.71, 8.21, 0.011, 0.56],
  [28.93, 5.28, 0.021, -0.832],
];
export const young = [
  [23.56, 11.7, 0.011, 0.97],
  [24.025, 10.87, 0.02, 1.426],
];
export const bench = [26.881, 9.422, 0.665];
export const lunch = [
  [26.12, 8.713, 0.021, 0.58],
  [28.51, 9.87, 0.011, -1.35],
  [26.72, 10.788, 0.011, 3.02],
];
export const verge = [26.45, 15.32, 0.013],
  far = [27.942, 17.566, 0.012];
export const bask = [26.824, 16.18, 0.016],
  cover = [27.624, 15.818, 0.013];
export const nook = [-18.887, 18.46, 0.009];
export const pods = [16.969, 44.079, 0.011],
  husk = [16.78, 44.373, 0.022];
export const opening = [
  [-21.77, 38.22, 0.013, 0.94],
  [-21.648, 40.646, 0.013, 1.51],
  [-21.827, 43.202, 0.013, 2.11],
];
export const chairs = [-16.376, 41.816, 0.013, 1.021];
export const fence = [2.074, 47.178, 0.011, 2.497];
export const hosts = [fence, [4.962, 47.381, 0.011, -2.826], [6.748, 47.033, 0.011, -1.914]];
export const oldCoat = [-11.92, 46.313, 0.017];
export const patches = [
  [8.84, 43.446, 0.022, 0.653],
  [-14.229, 44.437, 0.013, 1.081],
  [22.65, 3.03, 0.012, 1.42],
];
export const { sin, cos, PI, abs, min, max, atan2, hypot } = Math;
export const unit = (x) => min(1, max(0, x));
export const smooth = (x) => unit(x) ** 2 * (3 - 2 * unit(x));
export const mix = (a, b, t) => a + (b - a) * t;
export const range = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
export function shift(a, x, z, y = 0) {
  return [a[0] + x, a[1] + z, (a[2] || 0) + y];
}
export function offset(a, yaw, x, z, y = 0) {
  return shift(a, cos(yaw) * x + sin(yaw) * z, cos(yaw) * z - sin(yaw) * x, y);
}
export function local(a, point) {
  const dx = point[0] - a[0],
    dz = point[1] - a[1],
    k = a[3] || 0;
  return [dx * cos(k) - dz * sin(k), dz * cos(k) + dx * sin(k), (point[2] || 0) - (a[2] || 0)];
}
export const face = (from, to) => atan2(to[0] - from[0], to[1] - from[1]);
export const turn = (a, b) => atan2(sin(b - a), cos(b - a));
export const yaw = (a, b, k) => a + turn(a, b) * k;
export function arc(a, b, t, rise = 0, bend = 0) {
  const lift = sin(PI * t);
  const heading = face(a, b);
  return [
    a[0] + (b[0] - a[0]) * t + bend * lift * cos(heading),
    a[1] + (b[1] - a[1]) * t - bend * lift * sin(heading),
    (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t + rise * lift,
  ];
}
export const corolla = (plant, high = false) =>
  offset(plant, plant[3], 0.006, high ? 0.113 : 0.019, high ? 0.552 : 0.448);
export const sip = (plant, high = false) =>
  offset(corolla(plant, high), plant[3], 0, high ? 0.079 : 0.111, high ? -0.014 : 0.011);
export const leafOf = (bush) => offset(bush, bush[3], 0.006, 0.208, 0.206);
export const entrance = (reed) => offset(reed, reed[3], -0.008, 0.101, 0.176);
export const plot = (site) => {
  const centre = patches[max(0, site - 1)],
    theta = centre[3];
  const at = (x, z, t = 0) => [...offset(centre, theta, x, z), theta + t];
  return {
    centre,
    theta,
    origin: at(-0.914, -0.179, 0.74),
    destination: at(0.962, -0.142, 0),
    left: at(-0.768, 1.013, 2.53),
    right: at(0.915, 0.902, -1.94),
    coat: at(0.595, -0.76, -0.23),
  };
};

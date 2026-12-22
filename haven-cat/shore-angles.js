// Two objects at different depths can make one silhouette. Sight lines are
// evaluated at the height of the observer's eyes, never at the chase camera.
export const eyeHeight = { cat: 0.322, rat: 0.083 };
const point = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function line(eye, near, z, region, framing, error) {
  const far = point(eye, near, (eye[2] - z) / (eye[2] - near[2]));
  return { eye, near, far, region, framing, error };
}
const pot = [19.143, 2.727 + eyeHeight.rat, 30.137],
  tower = [9, 2.161, 10];
export const angles = [
  line(
    [81.614, 2.68 + eyeHeight.cat, 5.218],
    [81.162, 3.431, 1.269],
    -8.613,
    [79.218, 83.041, 3.314, 7.036, 2.56, 2.87],
    [1.882, 0.125],
    [0.163, 0.114],
  ),
  line(
    [44, 3.623 + eyeHeight.cat, 35.74],
    [43.044, 3.698, 20.822],
    11.114,
    [41.822, 46.251, 33.073, 36.638, 3.59, 3.659],
    [7.44, 0.169],
    [0.106, 0.078],
  ),
  line(
    pot,
    point(pot, tower, (pot[2] - 22.32) / (pot[2] - tower[2])),
    10,
    [17.485, 20.711, 29.239, 31.831, 2.61, 2.918],
    [3.613, 0.849],
    [0.127, 0.071],
  ),
];
export function inFrame(i, x, y, z) {
  const [u, v, a, b, lo, hi] = angles[i].region;
  return x >= u && x <= v && y >= lo && y <= hi && z >= a && z <= b;
}
export function sight(i, x, y, z, form) {
  const { near, far, error } = angles[i];
  const p = [x, y + eyeHeight[form], z];
  const t = (z - near[2]) / (z - far[2]);
  const seen = point(p, far, t);
  const dx = seen[0] - near[0],
    dy = seen[1] - near[1];
  return { p, dx, dy, matched: Math.abs(dx) < error[0] && Math.abs(dy) < error[1] && inFrame(i, x, y, z) };
}

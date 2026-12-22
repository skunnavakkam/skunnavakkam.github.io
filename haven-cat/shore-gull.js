// Captain Plover's travelling plumage. Tapered sections run along the
// spine. The long wing tips and black primaries meet over the tail.
import {
  T,
  at,
  flat,
  mat,
  rod,
  box,
  cyl,
  ring,
  disc,
  egg,
  brass,
  iron,
  line,
  join,
  panel,
  mesh,
  clamp,
} from './shore-art.js';
const { PI, sin, cos, atan2, abs, min } = Math;
function back(g, points, m, n = 12) {
  const v = [],
    faces = [];
  for (const [z, x, y, w, h] of points) {
    for (let i = 0; i < n; i++) {
      const t = (i * 2 * PI) / n;
      v.push(x + w * sin(t), y + h * cos(t), z);
    }
  }
  for (let j = 0; j < points.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const k = n * j + i,
        l = n * j + ((i + 1) % n);
      faces.push(k, k + n, l, k + n, l + n, l);
    }
  const shape = new T.BufferGeometry();
  shape.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  shape.setIndex(faces);
  shape.computeVertexNormals();
  return mesh(g, shape, m);
}
function foot(p, pink) {
  rod(p, [0, 0.041, 0.015], [0, 0.166, -0.035], 0.011, pink);
  rod(p, [0, 0.166, -0.035], [0, 0.291, 0.031], 0.012, pink);
  egg(p, 0, 0.155, -0.035, 0.015, 0.017, 0.014, pink);
  egg(p, 0, 0.025, 0.019, 0.021, 0.019, 0.027, pink);
  for (const u of [-0.041, 0, 0.041]) {
    const end = [u, 0.017, 0.1 - 0.277 * abs(u)];
    rod(p, [0, 0.028, 0.014], end, 0.007, pink);
    rod(p, end, [u, 0.009, end[2] + 0.012], 0.004, iron());
  }
  panel(p, pink, [0, 0.026, 0.018], [-0.042, 0.019, 0.092], [0, 0.017, 0.104], [0.042, 0.019, 0.092]);
}
function wing(g, s) {
  const p = at(0, 0.001, 0, 0, g);
  const depth = flat(0x283942, { side: T.DoubleSide });
  const grey = flat(0x899b9e, { side: T.DoubleSide });
  const light = flat(0xe9e3c9, { side: T.DoubleSide });
  back(
    p,
    [
      [-0.438, 0.027 * s, 0.455, 0.007, 0.002],
      [-0.371, 0.033 * s, 0.452, 0.036, 0.008],
      [-0.211, 0.052 * s, 0.408, 0.083, 0.038],
      [-0.094, 0.069 * s, 0.393, 0.096, 0.073],
      [0.033, 0.112 * s, 0.394, 0.06, 0.084],
      [0.167, 0.128 * s, 0.411, 0.036, 0.05],
      [0.208, 0.118 * s, 0.401, 0.019, 0.017],
    ],
    grey,
  );
  back(
    p,
    [
      [-0.489, 0.022 * s, 0.473, 0.006, 0.003],
      [-0.391, 0.03 * s, 0.453, 0.038, 0.012],
      [-0.228, 0.058 * s, 0.425, 0.069, 0.029],
      [-0.166, 0.069 * s, 0.393, 0.017, 0.014],
    ],
    depth,
  );
  for (let j = 0; j < 4; j++) {
    const quill = at(s * (0.051 + j * 0.023), 0.436 - j * 0.009, -0.304 + j * 0.071, s * (0.137 - j * 0.038), p);
    quill.rotation.x = 0.178;
    egg(quill, 0, 0, 0, 0.037, 0.021, 0.156, j === 0 ? depth : grey);
    egg(quill, 0, 0.004, -0.119, 0.027, 0.014, 0.027, light);
  }
  for (let j = 0; j < 7; j++) {
    const z = 0.104 - j * 0.043;
    const q = at(s * (0.157 - 0.002 * j * j), 0.358 + 0.004 * j, z, 0, p);
    q.rotation.z = s * 0.517;
    egg(q, 0, 0, 0, 0.012, 0.029, 0.062, grey, 8);
  }
  return p;
}
export function visitor() {
  const g = at(0, 0, 0);
  const down = flat(0xfff8df, { side: T.DoubleSide });
  const legs = flat(0xc48868, { side: T.DoubleSide });
  const gold = flat(0xe4a642, { side: T.DoubleSide });
  const dark = flat(0x1f3138);
  const eye = flat(0xffdf78, { emissive: 0xaa8042, emissiveIntensity: 0.239 });
  const blue = flat(0x204b5a, { side: T.DoubleSide });
  const body = at(0, 0, 0, 0, g);
  back(
    body,
    [
      [-0.408, 0, 0.428, 0.041, 0.012],
      [-0.306, 0, 0.382, 0.069, 0.058],
      [-0.192, 0, 0.349, 0.116, 0.087],
      [-0.068, 0, 0.343, 0.146, 0.137],
      [0.097, 0, 0.337, 0.146, 0.152],
      [0.2, 0, 0.378, 0.124, 0.128],
      [0.25, 0, 0.388, 0.069, 0.049],
      [0.271, 0, 0.391, 0.011, 0.015],
    ],
    down,
  );
  for (const s of [-1, 1]) {
    const step = at(0.061 * s, 0, 0.024, -s * 0.178, g);
    foot(step, legs);
    join(step);
    wing(body, s);
    const tail = at(0.047 * s, 0.416, -0.348, -s * 0.083, body);
    tail.rotation.x = 0.168;
    egg(tail, 0, 0, 0, 0.054, 0.016, 0.127, down);
  }
  egg(body, 0, 0.454, 0.151, 0.116, 0.161, 0.109, down, 16);
  egg(body, 0, 0.413, 0.196, 0.099, 0.105, 0.081, down, 15);
  ring(body, 0, 0.501, 0.161, 0.109, 0.018, blue, true);
  ring(body, 0, 0.479, 0.159, 0.112, 0.018, blue, true);
  for (let j = 0; j < 2; j++) {
    const r = ring(body, 0, 0.472 + j * 0.033, 0.162, 0.117, 0.006, brass(), true);
    r.rotation.z = 0.118;
  }
  egg(body, 0.061, 0.476, 0.268, 0.026, 0.026, 0.026, blue);
  const sack = at(0.172, 0.352, 0.142, 0.611, body);
  box(sack, 0.14, 0.143, 0.037, mat('oak', 0x8d562d), 0, -0.073, 0);
  box(sack, 0.15, 0.062, 0.014, mat('oak', 0x614026), 0, 0.016, 0.021);
  disc(sack, 0, 0.022, 0.034, 0.021, 0.017, brass());
  rod(body, [0.037, 0.491, 0.29], [0.152, 0.413, 0.165], 0.013, line());
  join(body);
  const head = at(0, 0.533, 0.172, 0, g);
  egg(head, 0, 0.077, 0.023, 0.109, 0.107, 0.109, down, 18);
  egg(head, 0, 0.064, 0.083, 0.093, 0.074, 0.079, down, 16);
  for (const s of [-1, 1]) {
    const iris = at(0.092 * s, 0.078, 0.078, s * 0.843, head);
    disc(iris, 0, 0, 0, 0.024, 0.009, dark);
    disc(iris, 0, 0, 0.005, 0.02, 0.009, eye);
    disc(iris, 0, 0, 0.014, 0.014, 0.007, dark);
    egg(iris, -0.006, 0.006, 0.019, 0.004, 0.004, 0.004, down);
    egg(head, 0.091 * s, 0.097, 0.064, 0.027, 0.008, 0.042, down);
  }
  back(
    head,
    [
      [0.101, 0, 0.051, 0.053, 0.028],
      [0.161, 0, 0.052, 0.029, 0.024],
      [0.239, 0, 0.047, 0.025, 0.021],
      [0.263, 0, 0.038, 0.019, 0.017],
      [0.276, 0, 0.027, 0.006, 0.008],
    ],
    gold,
    12,
  );
  const hat = at(-0.014, 0.166, 0.022, 0.171, head);
  hat.rotation.z = 0.176;
  cyl(hat, 0.069, 0.073, 0.038, blue, 0, -0.021, 0, 17);
  cyl(hat, 0.083, 0.069, 0.023, blue, 0, 0.012, 0, 17);
  cyl(hat, 0.073, 0.073, 0.009, brass(), 0, 0.001, 0, 17);
  egg(hat, 0, -0.011, 0.043, 0.069, 0.009, 0.059, dark);
  disc(hat, 0, 0.016, 0.077, 0.014, 0.01, brass());
  join(head);
  const beak = at(0, 0.021, 0.111, 0, head);
  back(
    beak,
    [
      [0, 0, 0, 0.04, 0.015],
      [0.046, 0, 0, 0.029, 0.014],
      [0.103, 0, 0.001, 0.023, 0.014],
      [0.156, 0, 0.006, 0.003, 0.003],
    ],
    gold,
    11,
  );
  egg(beak, 0, -0.008, 0.103, 0.025, 0.011, 0.019, flat(0xb93d27));
  join(beak);
  let bearing = 0;
  return {
    g,
    tick(dt, t, angle, talk) {
      const yaw = atan2(sin(angle), cos(angle));
      bearing += min(1, dt * 4.226) * (clamp(yaw, -1.493, 1.493) - bearing);
      head.rotation.y = bearing + 0.169 * sin(t * 1.164);
      head.rotation.z = 0.053 * cos(t * 2.331) + (talk ? 0.126 : 0);
      head.rotation.x =
        0.045 * sin(0.781 * t) + 0.138 + 0.054 * sin(t * 2.317) + (talk ? 0.071 * sin(5.431 * t) : 0);
      head.position.y = 0.529 + 0.005 * sin(t * 1.317);
      body.rotation.x = 0.009 * sin(t * 1.483);
      beak.rotation.x = talk ? 0.132 * (1 + sin(t * 19.3)) : 0.021;
    },
  };
}

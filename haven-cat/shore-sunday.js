// A lateen dinghy with a short, laced sail, low tiller and two carpeted
// benches. The sheet pulls the boom across the wind as the boat turns.
import {
  at,
  T,
  flat,
  box,
  cyl,
  disc,
  ring,
  mesh,
  rod,
  beam,
  brass,
  iron,
  blue,
  cedar,
  line,
  egg,
  coil,
  mat,
  paint,
  clamp,
  join,
  plaque,
  dice,
  preserver,
} from './shore-art.js';
import { hull } from './shore-sail.js';
import { damp } from './shore-channel.js';
const { sin, cos, PI, max, min, abs } = Math;
function boards(g) {
  hull(g, 3.18, 1.384, 0.545, 0x246977, 22);
  for (let j = 0; j < 9; j++) {
    const z = j * 0.276 - 1.01;
    const edge = max(abs(z - 0.144 - 0.137), abs(z + 0.144 - 0.137));
    const width = 1.132 * (1 - (edge * 0.579) ** 2) ** 0.628;
    box(g, width, 0.086, 0.27, cedar(j % 3 ? 0xdbac67 : 0xd6a764), 0, 0.084, z, 0.71);
  }
  for (const side of [-1, 1]) {
    const trim = side * 0.339;
    rod(g, [trim, 0.127, 1.147], [trim, 0.156, 0.91], 0.057, cedar());
    rod(g, [trim, 0.136, -0.957], [trim, 0.136, 0.997], 0.04, cedar());
    for (let j = 0; j < 6; j++) {
      const v = j * 0.371 - 1.002;
      const u = side * (0.607 - 0.194 * v * v + 0.073 * v);
      beam(g, [u - 0.079 * side, 0.129, v], [u, 0.37 + 0.04 * v * v, v], 0.049, 0.063, cedar(0x965638));
      egg(g, u, 0.366 + 0.04 * v * v, v, 0.032, 0.02, 0.026, brass(), 7);
    }
  }
  for (const [z, w, d] of [
    [-0.927, 0.596, 0.168],
    [-0.336, 1.078, 0.634],
    [0.342, 1.21, 0.164],
    [0.939, 0.944, 0.384],
    [1.272, 0.734, 0.384],
  ]) {
    box(g, w, 0.082, d, cedar(), 0, 0.271, z, 0.816);
    for (const s of [-1, 1]) {
      const u = s * (0.5 * w - 0.113);
      box(g, 0.062, 0.126, d * 0.738, cedar(0xa16340), u, 0.158, z);
      cyl(g, 0.011, 0.013, 0.007, brass(), u, 0.353, z, 7);
    }
    if (d > 0.3) {
      box(g, w - 0.341, 0.019, d - 0.042, mat('plaid', z < 0 ? 0x8b493c : 0xa98234), 0, 0.354, z, 0.945);
    }
  }
  const rudder = at(0, 0.031, 1.628, 0, g);
  box(rudder, 0.044, 0.76, 0.199, cedar(0x9c6139), 0, -0.327, 0);
  box(rudder, 0.047, 0.096, 0.24, blue(), 0, 0.37, 0.01);
  for (let i = 0; i < 3; i++) box(rudder, 0.074, 0.043, 0.127, brass(), 0, 0.27 - 0.108 * i, -0.114);
  beam(g, [0, 0.471, 1.609], [0.28, 0.501, 0.86], 0.046, 0.043, cedar(0x71412c));
  egg(g, 0.292, 0.505, 0.832, 0.047, 0.049, 0.073, brass());
  coil(g, 0.269, 0.379, 1.182, 0.078, 0.006);
  preserver(g, 0.498, 0.431, 0.943, 0.123, PI * 0.438);
  for (const side of [-1, 1]) {
    const pos = at(side * 0.706, 0.298, 0.276, side * 0.045, g);
    box(pos, 0.029, 0.166, 0.759, blue(), 0, -0.083, 0);
    const plate = at(0, 0, 0, side * PI * 0.5, pos);
    plaque(plate, 0, 0, 0.018, 0.685, 0.147, 'S U N D A Y', 0, '#e8c583', '#224450');
  }
  const bow = at(0, 0.097, -1.544, 0, g);
  cyl(bow, 0.046, 0.054, 0.578, iron(), 0, 0, 0, 8);
  cyl(bow, 0.057, 0.046, 0.044, brass(), 0, 0.544, 0, 8);
  ring(bow, 0, 0.346, -0.061, 0.042, 0.011, brass()).rotation.y = 0.5 * PI;
  rod(g, [-0.437, 0.344, -0.867], [0.441, 0.321, -0.883], 0.017, line());
}
function rigging(g) {
  const mast = at(-0.31, 0.293, -0.799, 0, g);
  cyl(mast, 0.023, 0.042, 2.353, cedar(0xc3803a), 0, 0, 0, 11);
  cyl(mast, 0.038, 0.036, 0.192, iron(), 0, 2.146, 0, 9);
  egg(mast, 0, 2.354, 0, 0.049, 0.06, 0.049, brass(), 9);
  for (const y of [0.115, 0.377, 0.403, 1.069, 2.043]) ring(mast, 0, y, 0, 0.046, 0.009, brass(), true);
  rod(mast, [0, 2.118, 0], [0.31, 0.257, -0.748], 0.011, line());
  rod(mast, [0, 2.097, 0], [-0.387, 0.042, 1.051], 0.011, line());
  rod(mast, [0, 2.101, 0], [0.947, 0.035, 1.101], 0.011, line());
  const f = at(0, 2.159, 0, PI, mast);
  const cloth = flat(0xd85237, { side: T.DoubleSide });
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, 0, 0, 0.249, 0.021, 0, 0.633, 0.064, -0.088, 0.257, 0.162, 0.021, 0, 0.197, 0],
      3,
    ),
  );
  geo.setIndex([0, 1, 3, 3, 1, 2, 0, 3, 4]);
  geo.computeVertexNormals();
  mesh(f, geo, cloth);
  const block = at(0.147, 0.147, -1.184, 0, g);
  box(block, 0.189, 0.152, 0.215, blue(), 0, 0, 0);
  box(block, 0.208, 0.034, 0.23, cedar(), 0, 0.148, 0);
  disc(block, 0, 0.078, 0.121, 0.037, 0.04, brass());
}
function sail(root) {
  const g = at(-0.31, 0.293, -0.799, 0, root);
  const paintFilm = paint(
    'sunday',
    420,
    740,
    (c, w, h) => {
      c.fillStyle = '#e7bc6d';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) {
        c.fillStyle = i % 2 ? '#fff5dd' : '#f4e9c5';
        c.fillRect(1, 2 + i * 107, w - 1, 104);
      }
      c.fillStyle = '#b44a32';
      c.fillRect(0, 47, w, 62);
      c.fillRect(0, 560, w, 28);
      c.fillStyle = '#205f65';
      c.fillRect(0, 597, w, 73);
      c.fillStyle = '#d78939';
      c.beginPath();
      c.arc(289, 393, 61, 0, 6.283);
      c.fill();
      c.strokeStyle = '#b0502f';
      c.lineWidth = 7;
      c.beginPath();
      c.arc(289, 393, 75, 0, 6.283);
      c.stroke();
      c.fillStyle = '#266870';
      c.font = 'italic bold 93px Georgia, serif';
      c.fillText('S', 255, 421);
      c.strokeStyle = '#744636';
      c.lineWidth = 4;
      c.strokeRect(4, 5, w - 8, h - 11);
      const r = dice(320);
      c.fillStyle = '#50291219';
      for (let i = 0; i < 5000; i++) c.fillRect(r() * w, r() * h, 1, 3);
    },
    0.051,
    { side: T.DoubleSide },
  );
  const n = 10,
    verts = [],
    uv = [],
    indexes = [],
    params = [];
  function point(i, j) {
    const u = i / n,
      v = j / n;
    return [0.05 + u * 1.451, 2.045 - 0.324 * u - v * 1.621, 0];
  }
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= j; i++) {
      const a = verts.length / 3;
      verts.push(...point(i, j));
      uv.push(1 - i / n, 1 - j / n);
      params.push([i / n, j / n]);
      if (i < j) indexes.push(a, a - j, a + 1);
      if (i > 0 && i < j) indexes.push(a, a - j - 1, a - j);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indexes);
  geo.computeVertexNormals();
  mesh(g, geo, paintFilm);
  for (let i = 0; i <= 7; i++) ring(g, 0.038, 2.047 - i * 0.232, 0.004, 0.027, 0.006, line(), true, 9);
  rod(g, [0, 0.413, 0], [1.633, 0.069, 0], 0.018, cedar());
  rod(g, [0, 2.051, 0], [1.5, 0.101, 0], 0.009, line());
  for (const y of [0.052, 0.096]) rod(g, [1.524, 0.097, 0], [1.373, y, 0.001], 0.01, brass());
  const sheet = at(0, 0, 0, 0, g);
  rod(sheet, [1.39, 0.105, 0.017], [0.124, -0.015, 0.079], 0.012, line());
  const positions = geo.attributes.position;
  let lift = -0.095;
  return function trim(b, dt, t, under) {
    const wind = sin(b.dir - 1.838);
    const swing = wind < 0 ? 0.197 : 0.598;
    g.rotation.y = damp(g.rotation.y, PI - 0.231 - swing, dt === 0 ? 999 : 3.68, dt || 1);
    lift = damp(lift, (0.124 * wind + 0.021 * sin(2.714 * t)) * (0.4 + 0.6 * b.fill), 3.15, dt);
    for (let i = 0; i < params.length; i++) {
      const [u, v] = params[i];
      positions.setZ(i, lift * 27 * u * (1 - v) * (v - u) + 0.013 * sin(5.162 * t + 4 * u) * v * (1 - u));
    }
    positions.needsUpdate = true;
    geo.computeVertexNormals();
    // A stowed sail hangs from its bottom spar while she is tied up.
    const open = under ? 1 : 0.038;
    g.scale.y = damp(g.scale.y, open, dt === 0 ? 999 : 3.68, dt || 1);
    g.position.y = 0.293 + 0.293 * (1 - g.scale.y);
  };
}
function wake(a) {
  const n = 44;
  const points = [];
  const strips = [];
  const m = new T.MeshBasicMaterial({
    color: 0xe3f8de,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  });
  for (const side of [-1, 1]) {
    const geo = new T.BufferGeometry(),
      xy = new Float32Array(6 * n),
      index = [];
    geo.setAttribute('position', new T.BufferAttribute(xy, 3));
    for (let j = 0; j < n - 1; j++) {
      const i = j * 2;
      index.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    }
    geo.setIndex(index);
    const trail = mesh(a.live, geo, m);
    trail.frustumCulled = trail.castShadow = trail.receiveShadow = trail.visible = false;
    strips.push({ trail, side, xy, geo });
  }
  let prev = -1;
  return (b, t, under) => {
    if (!under || t < prev) {
      points.length = 0;
      prev = -1;
    }
    if (under && t - prev > 0.033) {
      points.unshift({ x: b.x, z: b.z, t, yaw: b.dir, rate: b.rate });
      if (points.length > n) points.pop();
      prev = t;
    }
    for (const { trail, xy, side, geo } of strips) {
      trail.visible = under && points.length > 1;
      if (!trail.visible) continue;
      for (let j = 0; j < n; j++) {
        const p = points[min(j, points.length - 1)];
        const time = t - p.t,
          push = clamp(p.rate * 0.24);
        const width = (0.121 + 0.083 * sin(j * 3.271 + t * 6.234)) * push * clamp(1 - time * 0.467);
        for (let k = 0; k < 2; k++) {
          const s = side * (0.597 + 0.071 * sin(j * 0.331) * time + 0.429 * time + k * width);
          const i = 6 * j + k * 3;
          xy[i] = p.x + 0.216 * sin(p.yaw) + s * cos(p.yaw);
          xy[i + 1] = a.level.value + 0.032 + 0.011 * sin(j * 0.23 + t * 2.214);
          xy[i + 2] = p.z - 0.216 * cos(p.yaw) + s * sin(p.yaw);
        }
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}
export function sunday(a) {
  const p = at(0, 0, 0, 0, a.live);
  const g = at(0, 0, 0, 0, p);
  boards(g);
  rigging(g);
  join(g);
  const trim = sail(p),
    foam = wake(a);
  return (b, t, dt, under) => {
    p.position.set(b.x, a.level.value + 0.013 * sin(2.658 * t), b.z);
    p.rotation.order = 'YXZ';
    p.rotation.y = -b.dir;
    p.rotation.x = 0.01 * sin(1.571 * t + 0.762);
    p.rotation.z = 0.011 * sin(2.139 * t) + 0.039 * b.turn;
    trim(b, dt, t, under);
    foam(b, t, under);
  };
}

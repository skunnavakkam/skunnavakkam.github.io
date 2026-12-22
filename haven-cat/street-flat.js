// A co-op apartment for the night staff. May's room and Kit's workshop
// are separated by the print room. All three face away from Linden.
import {
  box,
  at,
  cyl,
  T,
  mat,
  flat,
  mesh,
  turned,
  rod,
  badge,
  placard,
  sans,
  serif,
  seed,
} from './street-craft.js';
import { pegboard, letterTin } from './house-keys.js';
import { asset } from './assets.js';
import { demonstrator } from './street-sash.js';
import { timingBoard } from './street-ticker.js';
import { railing } from './street-glass.js';
import { flatFloor as Y } from './street-chart.js';
import { cushion, arc } from './details.js';
const { sin, cos, PI } = Math;
const quarter = PI / 2;
const timber = () => mat('cedar', 0x86543b);
const red = () => mat('oak', 0xac5735);
const white = () => flat(0xffefcf);
const celadon = () => mat('siding', 0x3f766b);
const brass = () => flat(0xdca23f, { roughness: 0.463, metalness: 0.61 });
const ceiling = 2.786;
// The two clocks that stopped on Monday are part of the photographic
// record. The glass on the scanned case has no legible numerals.
function dial(h, m) {
  const face = placard(512, 512, (g, w) => {
    const color = g.createRadialGradient(221, 198, 51, 251, 251, 262);
    color.addColorStop(0, '#fff1c7');
    color.addColorStop(1, '#cfaa72');
    g.fillStyle = color;
    g.fillRect(0, 0, w, w);
    g.translate(256, 256);
    g.strokeStyle = '#483421';
    for (const r of [246, 235, 150, 38]) {
      g.lineWidth = r === 235 ? 5 : 2;
      g.beginPath();
      g.arc(0, 0, r, 0, 2 * PI);
      g.stroke();
    }
    for (let n = 0; n < 60; n++) {
      g.fillStyle = '#372519';
      g.fillRect(-1.5, n % 5 ? -229 : -231, n % 5 ? 3 : 6, n % 5 ? 9 : 17);
      if (!(n % 5)) {
        g.save();
        g.translate(0, -185);
        g.rotate((-n * PI) / 30);
        serif(g, n / 5 || 12, 0, 1, 47, 74, '#322719');
        g.restore();
      }
      g.rotate(PI / 30);
    }
    serif(g, 'ALDER', 0, -87, 26, 126, '#603b23');
    for (const [theta, reach, width] of [
      [((h + m / 60) * PI) / 6, 118, 18],
      [(m * PI) / 30, 201, 13],
    ]) {
      g.save();
      g.rotate(theta);
      g.fillStyle = '#18272a';
      g.beginPath();
      g.moveTo(-5, 63);
      g.lineTo(-width, -reach * 0.695);
      g.lineTo(0, -reach);
      g.lineTo(width, -reach * 0.695);
      g.lineTo(5, 63);
      g.closePath();
      g.fill();
      g.fillStyle = '#d4a64e';
      g.beginPath();
      g.arc(0, -reach * 0.7, width * 0.5, 0, PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#5e301b';
    g.beginPath();
    g.arc(0, 0, 19, 0, 2 * PI);
    g.fill();
  });
  face.emissive.setHex(0xffefda);
  face.emissiveMap = face.map;
  face.emissiveIntensity = 0.43;
  return face;
}
export function residence(b, ctx) {
  const { fixed: g, light } = b;
  const f = at(0, Y, 0, 0, g),
    burnt = timber(),
    ivory = white(),
    cream = mat('stucco', 0xffeed2),
    jade = celadon();
  const azure = mat('stucco', 0x70a6a5),
    redStone = mat('stucco', 0xe9a275);
  const pen = flat(0x393c39);
  const foam = mat('linen', 0xffedc6),
    oak = mat('oak', 0xdeaa77);
  const solid = (x, z, w, d, lo, hi) => b.hit(x - w / 2, z - d / 2, x + w / 2, z + d / 2, Y + hi, Y + lo);
  const make = (x, z, w, d, lo, hi, m = burnt, tile = 1.3) => {
    box(f, w, hi - lo, d, m, x, lo, z, tile);
    return solid(x, z, w, d, lo, hi);
  };
  const hang = (x, z, power, size = 0.913, style = 'pendant') => {
    b.put(style, x, Y + ceiling - size - 0.03, z, size);
    light(x, Y + ceiling - size + 0.031, z, 0xffda94, power, 6.692, 'flat');
  };
  const join = (x, z, w, d, bottom, top, angle = 0, ink = burnt) => {
    const frame = at(x, bottom, z, angle, f);
    const dx = Math.abs(cos(angle)) > 0.45;
    const part = (u, v, width, depth, lo, hi, m) => {
      box(frame, width, hi - lo, depth, m, u, lo, v);
      const s = sin(angle),
        c = cos(angle);
      solid(
        x + u * c + v * s,
        z + v * c - u * s,
        dx ? width : depth,
        dx ? depth : width,
        bottom + lo,
        bottom + hi,
      );
    };
    const height = top - bottom;
    part(0, 0, w, d, height - 0.068, height, ink);
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        part(s * (w * 0.5 - 0.067), t * (d * 0.5 - 0.069), 0.07, 0.077, 0, height - 0.064, burnt);
        box(frame, 0.075, 0.097, 0.084, brass(), s * (w * 0.5 - 0.067), 0.019, t * (d * 0.5 - 0.069));
      }
    for (const s of [-1, 1]) {
      box(frame, 0.064, 0.093, d - 0.164, ink, s * (w * 0.5 - 0.067), height - 0.153, 0);
      box(frame, w - 0.175, 0.093, 0.053, ink, 0, height - 0.153, s * (d * 0.5 - 0.069));
    }
    return frame;
  };
  const lamp = (x, y, z, d = 0.45, shade = foam) => {
    turned(
      f,
      x,
      y,
      z,
      [
        [0.023, 0],
        [0.082, 0.002],
        [0.076, 0.023],
        [0.035, 0.04],
        [0.012, 0.08],
        [0.009, d - 0.116],
      ],
      brass(),
      12,
    );
    cyl(f, 0.093, 0.153, 0.17, shade, x, y + d - 0.189, z, 14);
    cyl(f, 0.012, 0.013, 0.088, brass(), x, y + d - 0.086, z);
    cyl(f, 0.011, 0.011, 0.037, pen, x + 0.038, y + d - 0.224, z);
    b.round(x, z, 0.091, Y + y, d);
    light(x, Y + y + d - 0.168, z, 0xffb571, 0.82, 2.98, 'flat');
  };
  const rug = (x, z, w, d, hue = 0xae4c46) => {
    const c = mat('wool', hue);
    box(f, w, 0.009, d + 0.084, mat('linen'), x, 0.004, z, 1.426);
    box(f, w + 0.042, 0.009, d, c, x, 0.011, z, 1.263);
    for (const s of [-1, 1]) {
      for (const k of [0.078, 0.124]) {
        box(f, w - 0.141, 0.007, 0.02, foam, x, 0.015, z + s * (d * 0.5 - k));
        box(f, 0.02, 0.007, d - 0.141, foam, x + s * (w * 0.5 - k), 0.015, z);
      }
      for (let j = -4; j <= 4; j++) {
        const r = at(x + (j * (w - 0.621)) / 8, 0.022, z + s * (d * 0.5 - 0.254), PI / 4, f);
        box(r, 0.129, 0.001, 0.129, mat('wool', 0xfed078), 0, 0, 0);
        box(r, 0.081, 0.002, 0.081, c, 0, 0, 0);
      }
    }
  };
  const still = (x, y, z, u, d, s, ang = 0) => {
    // The cabinet has separate inset doors and a brass top rail.
    const q = at(x, y, z, ang, f),
      along = Math.abs(cos(ang)) > 0.5;
    solid(x, z, along ? u : d, along ? d : u, y, y + s + 0.017);
    box(q, u, s - 0.114, d - 0.042, jade, 0, 0.103, 0);
    box(q, u - 0.115, 0.115, d - 0.123, burnt, 0, 0, 0);
    box(q, u + 0.067, 0.069, d + 0.057, oak, 0, s - 0.052, 0, 0.883);
    const count = Math.round(u / 0.568);
    for (let i = 0; i < count; i++) {
      const w = u / count - 0.031,
        v = ((i - (count - 1) / 2) * u) / count;
      box(q, w, s - 0.239, 0.047, jade, v, 0.148, d * 0.5 - 0.028);
      box(q, w - 0.074, s - 0.307, 0.023, mat('siding', 0x648875), v, 0.186, d * 0.5 - 0.004);
      for (let j = 0; j < 2; j++) {
        box(q, w - 0.063, 0.027, 0.022, jade, v, 0.209 + j * (s - 0.392), d * 0.5 + 0.006);
      }
      rod(q, [v - 0.076, s - 0.246, d * 0.5 + 0.052], [v + 0.076, s - 0.246, d * 0.5 + 0.052], 0.014, brass());
      for (const a of [-1, 1]) box(q, 0.024, 0.024, 0.052, brass(), v + a * 0.07, s - 0.258, d * 0.5 + 0.024);
    }
    return q;
  };
  const place = (name, x, y, z, size, yaw, opts) => b.place(name, x, y + Y, z, size, yaw, opts);
  const put = (name, x, y, z, h, ang, opts) => b.put(name, x, Y + y, z, h, ang, opts);
  const potted = (x, y, z, s, f, r) => b.pot(x, y + Y, z, s, f, r);
  const pile = (x, y, z, n, angle) => b.stack(x, y + Y, z, n, angle);
  const seat = (type, x, z, h, ang) => b.seat(type, x, Y, z, h, ang);
  const shelf = (x, z, n, rot = 0, width) => b.shelf(x, z, n, rot, Y, width);
  const screen = (x, z, u, v, m, doors = [], air = false) => {
    const w = Math.hypot(u - x, v - z),
      s = (u - x) / w,
      t = (v - z) / w;
    const front = at(x, 0, z, Math.atan2(-t, s), f);
    const strip = (a, c, lo, hi) => {
      if (c <= a) return;
      const mid = (a + c) * 0.5,
        len = c - a;
      box(front, len, hi - lo, 0.132, m, mid, lo, 0, 1.553);
      if (lo === 0) {
        box(front, len, 0.143, 0.195, ivory, mid, 0, 0);
        box(front, len, 0.039, 0.207, burnt, mid, 0.141, 0);
      }
      box(front, len, 0.084, 0.189, ivory, mid, hi - 0.111, 0);
      box(front, len, 0.028, 0.211, burnt, mid, hi - 0.148, 0);
      solid(x + mid * s, z + mid * t, s ? len : 0.165, t ? len : 0.165, lo, hi);
    };
    let a = 0;
    for (const [center, span, label] of doors) {
      const c = center - span * 0.5,
        d = c + span;
      strip(a, c, 0, ceiling);
      strip(c, d, 2.294, ceiling);
      for (const side of [-1, 1]) {
        box(front, 0.118, 2.313, 0.223, burnt, center + side * (span * 0.5 - 0.013), 0, 0);
        box(front, 0.081, 2.279, 0.242, ivory, center + side * (span * 0.5 + 0.029), 0, 0);
      }
      box(front, span + 0.274, 0.137, 0.27, ivory, center, 2.283, 0);
      if (label) {
        const card = placard(384, 96, (g, w, h) => {
          g.fillStyle = '#163d39';
          g.fillRect(0, 0, w, h);
          g.lineWidth = 3;
          g.strokeStyle = '#cf9d54';
          g.strokeRect(4, 4, w - 8, h - 8);
          serif(g, label, w * 0.5, h * 0.434, 74, w - 26, '#ffefc0', 'bold italic');
        });
        badge(front, center, 2.444, 0.143, 0.725, 0.181, card);
        box(front, 0.77, 0.208, 0.11, burnt, center, 2.337, 0.079);
      }
      a = d;
    }
    if (air) {
      strip(a, w - 1.702, 0, ceiling);
      strip(w - 1.702, w - 0.973, 0.21, ceiling);
      strip(w - 0.973, w, 0, ceiling);
      // A brass threshold where the rats take the short way from May's room.
      box(front, 0.741, 0.047, 0.238, brass(), w - 1.337, 0, 0);
    } else strip(a, w, 0, ceiling);
  };
  // There is no sealed corridor. You can see the west window from the cage.
  make(14, 10.31, 18, 16.62, -0.093, 0, mat('parquet', 0xe8b683), 2.385);
  make(14, 10.307, 17.762, 16.329, 2.783, 2.847, cream);
  box(f, 6.592, 0.005, 5.41, mat('slate', 0xcab99d), 19.481, 0, 15.723, 1.627);
  screen(5.197, 9.02, 22.809, 9.02, azure, [
    [3.912, 1.83, 'May'],
    [8.813, 1.742, 'Prints'],
    [14.41, 1.887, 'Kit'],
  ]);
  screen(11.566, 2.189, 11.566, 9.019, cream, [], true);
  screen(16.612, 2.189, 16.612, 9.019, cream, [], true);
  screen(5.201, 13.023, 22.82, 13.023, cream, [
    [4.192, 2.324],
    [8.427, 2.153],
    [13.978, 2.577],
  ]);
  screen(16.22, 13.056, 16.22, 18.445, redStone, [[2.152, 2.436]]);
  for (const [a, c] of [
    [5.171, 8.813],
    [10.425, 22.836],
  ]) {
    const len = c - a,
      m = (a + c) / 2;
    box(f, len, 0.126, 0.056, ivory, m, 0, 18.427);
    box(f, len, 0.085, 0.078, burnt, m, 2.672, 18.416);
  }
  for (const side of [-1, 1]) {
    const u = side < 0 ? 5.216 : 22.78;
    const end = side < 0 ? 18.456 : 11.044;
    box(f, 0.069, 0.121, end - 2.18, ivory, u, 0, (2.18 + end) / 2);
    box(f, 0.083, 0.137, 16.258, burnt, u, 2.665, 10.307);
  }
  box(f, 17.723, 0.129, 0.052, ivory, 14.036, 0, 2.216);
  box(f, 17.722, 0.118, 0.077, burnt, 14.027, 2.668, 2.216);
  // Low light on the sill and a long chest. Tiny envelope ends rest on top.
  still(7.132, 0, 9.418, 2.424, 0.565, 0.714);
  put('vase', 6.408, 0.731, 9.39, 0.376);
  pile(7.642, 0.731, 9.476, 3, 0.12);
  pile(7.272, 0.731, 9.428, 1, -0.09);
  lamp(6.928, 0.731, 9.533, 0.459);
  shelf(11.632, 9.304, 3, 0, 1.663);
  shelf(16.806, 9.301, 4, 0, 1.391);
  seat('armchair', 6.093, 12.489, 0.818, 2.693);
  potted(5.887, 0.001, 9.982, 0.651, 'caladium');
  potted(21.999, 0, 9.852, 0.913, 'houseplant');
  rug(13.81, 11.163, 13.742, 1.634, 0x8e3933);
  const month = placard(256, 336, (g, w, h) => {
    g.fillStyle = '#f8e6ca';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#66393a';
    g.fillRect(0, 0, w, 84);
    serif(g, 'October', w * 0.5, 37, 63, 225, '#fff3cd', 'italic bold');
    for (let i = 0; i < 31; i++)
      sans(g, i + 1, 25 + ((i + 3) % 7) * 34, 111 + Math.floor((i + 3) / 7) * 45, 24, 32, '#392514');
    g.strokeStyle = '#c04a2e';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(195, 203, 21, 0, PI * 2);
    g.stroke();
  });
  box(f, 0.642, 0.86, 0.081, burnt, 18.114, 0.947, 9.114);
  badge(f, 18.114, 1.387, 9.163, 0.596, 0.773, month);
  make(15.163, 12.778, 1.313, 0.323, 1.648, 1.711, burnt);
  function clock(x, y, z, size, yaw, h, m) {
    const o = put('clock', x, y, z, size, yaw);
    mesh(o, new T.CircleGeometry(0.331 * size, 52), dial(h, m), 0, size * 0.567, size * 0.362);
  }
  clock(15.163, 1.714, 12.783, 0.547, PI, 3, 55);
  for (const u of [7.854, 13.931, 20.203]) hang(u, 11.001, 4.381, 0.724);
  // A Juliet balcony outside the west window is just deep enough for two cats.
  make(4.207, 11.558, 1.628, 3.002, 0.237, 0.339, mat('slate', 0xbc9a6d));
  railing(at(3.447, 0.317, 11.551, quarter, f), -1.478, 1.478, 0, 0, 0.976, b.iron, true);
  solid(3.449, 11.551, 0.058, 2.963, 0.312, 1.311);
  for (const z of [10.106, 13.039]) {
    railing(f, 3.488, 5.017, 0.312, z, 0.978, b.iron, true);
    solid(4.264, z, 1.568, 0.061, 0.312, 1.315);
    rod(f, [3.588, 0.291, z], [5, -0.634, z], 0.047, b.iron, true);
  }
  potted(3.839, 0.342, 12.721, 0.538, 'roses');
  // One cup has its handle at a different angle from all the rest.
  const cup = (x, y, z, dir = 0, shared = false) => {
    const u = at(x, y, z, dir, f);
    const shape = flat(0xfff7da, { roughness: 0.237 });
    turned(
      u,
      0,
      0,
      0,
      [
        [0, 0],
        [0.081, 0],
        [0.116, 0.017],
        [0.116, 0.029],
        [0.089, 0.019],
        [0.061, 0.021],
        [0.043, 0.036],
        [0.065, 0.053],
        [0.071, 0.116],
        [0.08, 0.122],
        [0.06, 0.123],
        [0.052, 0.069],
        [0.015, 0.048],
      ],
      shape,
      22,
    );
    if (shared) {
      // The low water line in the white china is visible from the shelf.
      cyl(u, 0.05, 0.026, 0.019, flat(0xffeed5, { roughness: 0.238 }), 0, 0.052, 0, 32);
      mesh(u, new T.TorusGeometry(0.053, 0.00166, 6, 48), flat(0x513b2b), 0, 0.083, 0).rotation.x = Math.PI / 2;
    } else cyl(u, 0.059, 0.047, 0.017, flat(0x82472c), 0, 0.079, 0, 21);
    const handle = mesh(u, new T.TorusGeometry(0.033, 0.008, 6, 15), shape, 0.087, 0.083, 0);
    handle.scale.y = 0.93;
    mesh(u, new T.TorusGeometry(0.0747, 0.0036, 6, 28), brass(), 0, 0.107, 0).rotation.x = Math.PI / 2;
    b.round(x, z, 0.072, Y + y, 0.123);
    return u;
  };
  // Windows on two sides. A free lane between the fire door and the hall.
  rug(6.799, 15.582, 2.613, 3.714, 0xbc6636);
  seat('settee', 5.794, 15.642, 0.977, quarter);
  seat('armchair', 7.268, 14.053, 0.966, -0.477);
  potted(5.891, 0.01, 17.834, 0.841, 'caladium');
  join(7.235, 15.969, 0.759, 1.185, 0, 0.402, 0, oak);
  pile(7.167, 0.403, 15.813, 1, -0.129);
  cup(7.269, 0.402, 16.298, -0.394, true);
  place('guitar', 7.832, 0.003, 17.976, 1.07, PI - 0.319);
  put('reading', 5.798, 0, 13.635, 1.481, 0.68);
  b.round(5.798, 13.635, 0.154, Y, 1.431);
  hang(7.818, 16.197, 3.93, 0.785);
  // The planter, narrow stool and a small plate of milk on the window ledge.
  const stool = (x, z, h) => {
    cyl(f, 0.221, 0.211, 0.075, red(), x, h - 0.072, z, 21);
    b.round(x, z, 0.216, Y + h - 0.073, 0.079);
    for (let j = 0; j < 3; j++) {
      const a = (2 * PI * j) / 3;
      const px = cos(a) * 0.164,
        pz = sin(a) * 0.164;
      rod(f, [x + px, 0, z + pz], [x + px * 0.5, h - 0.06, z + pz * 0.5], 0.027, burnt);
      b.round(x + px * 0.81, z + pz * 0.81, 0.044, Y, h - 0.063);
    }
  };
  stool(14.483, 17.817, 0.394);
  put('kettle', 14.511, 0.701, 18.473, 0.202, -0.384);
  potted(15.684, 0, 17.942, 0.765, 'fern');
  seat('sofa3', 12.518, 13.866, 0.913, 0.069);
  seat('armchair', 14.669, 15.796, 0.986, -1.946);
  rug(12.478, 15.716, 4.068, 3.968, 0x616a6c);
  join(12.396, 15.361, 1.895, 0.892, 0, 0.474, 0, red());
  // May has piled all of yesterday's papers between the saucers.
  cup(11.651, 0.474, 15.575, 0.065);
  cup(12.478, 0.474, 15.023, -0.542);
  cup(13.141, 0.474, 15.545, 1.823);
  place('tea', 12.894, 0.474, 15.225, 0.277, 1.182, { fit: 'w' });
  b.daily(12.154, Y + 0.475, 15.27, 1, 0.019, 0);
  pile(13.371, 0.022, 14.464, 3, 0.319);
  join(10.87, 13.693, 0.71, 0.723, 0, 0.643);
  lamp(10.845, 0.643, 13.681, 0.573, mat('sail', 0xd27449));
  shelf(11.279, 18.15, 3, PI, 1.097);
  shelf(12.534, 18.15, 3, PI, 1.319);
  hang(12.638, 15.536, 5.092, 0.756);
  // Watercolours from the trip to the bay. One child drew in a third swimmer.
  function bay(n) {
    return placard(576, 373, (g, w, h) => {
      const random = seed(243 + n);
      const paper = g.createLinearGradient(0, 0, 0, h);
      paper.addColorStop(0, n % 2 ? '#608784' : '#4e7281');
      paper.addColorStop(0.68, n % 2 ? '#ffe5b1' : '#ffc794');
      paper.addColorStop(0.682, '#638686');
      paper.addColorStop(1, '#374552');
      g.fillStyle = paper;
      g.fillRect(0, 0, w, h);
      const sx = 153 + ((n * 157) % 263);
      g.fillStyle = '#ffe594';
      g.beginPath();
      g.arc(sx, 157, 53, 0, 2 * PI);
      g.fill();
      for (let j = 0; j < 4; j++) {
        g.fillStyle = ['#72898a', '#517472', '#38565b', '#243f43'][j];
        g.beginPath();
        g.moveTo(0, 254);
        for (let i = 0; i <= 39; i++) {
          g.lineTo(i * 15, 178 + j * 17 + 37 * sin(0.16 * i + n + j * 0.5) + 12 * cos(i * 0.3) + 18 * random());
        }
        g.lineTo(580, 254);
        g.fill();
      }
      for (let j = 0; j < 200; j++) {
        const x = 584 * random();
        g.fillStyle = Math.abs(x - sx) < 26 + 26 * random() ? '#f7cb84' : '#95a8a3';
        g.fillRect(x, 255 + random() * 115, 3 + random() * 27, random() * 3.49);
      }
      g.fillStyle = '#253b3d';
      for (let j = 0; j < 4; j++) {
        const x = 82 + random() * 391,
          y = 48 + random() * 57;
        g.beginPath();
        g.moveTo(x - 21, y - 6);
        g.lineTo(x, y);
        g.lineTo(x + 22, y - 8);
        g.lineTo(x, y + 7);
        g.fill();
      }
      if (n === 1)
        for (let i = 0; i < 3; i++) {
          const x = 286 + i * 57,
            y = 302 - 9 * sin(i * 4);
          g.fillStyle = i === 2 ? '#d15522' : '#202532';
          g.beginPath();
          g.arc(x, y, i === 2 ? 6 : 8, 0, PI * 2);
          g.fill();
          g.fillStyle = '#e6d2a2';
          g.fillRect(x - 19, y + 6, 38, 2);
        }
    });
  }
  const pictures = [
    bay(0),
    bay(1),
    bay(2),
    ...Array.from({ length: 3 }, (_, i) =>
      placard(561, 376, (g, w, h) => {
        g.fillStyle = ['#763f2e', '#253846', '#486346'][i];
        g.fillRect(0, 0, w, h);
        const colors = ['#cf872b', '#db9e6b', '#cfac60', '#ece2b1', '#efd49a'];
        let noise = seed(895 + i * 3);
        if (i === 0) {
          for (let j = 0; j < 7; j++) {
            const x = noise() * 311 + 126,
              y = 45 + 94 * noise();
            g.strokeStyle = '#b1ac71';
            g.lineWidth = 5;
            g.beginPath();
            g.moveTo(279, 288);
            g.quadraticCurveTo(x + 28, y + 59, x, y);
            g.stroke();
            g.save();
            g.translate(x, y);
            g.rotate(0.5 * j);
            for (let k = 0; k < 8; k++) {
              g.fillStyle = colors[j % 5];
              g.rotate(PI / 4);
              g.beginPath();
              g.ellipse(27, 0, 28, 16, 0, 0, PI * 2);
              g.fill();
            }
            g.fillStyle = '#663521';
            g.beginPath();
            g.arc(0, 0, 14, 0, 2 * PI);
            g.fill();
            g.restore();
          }
          g.fillStyle = '#2e4d51';
          g.beginPath();
          g.ellipse(280, 295, 109, 74, 0, 0, PI * 2);
          g.fill();
          g.fillStyle = '#3a6b76';
          g.fillRect(203, 196, 146, 63);
          g.fillStyle = '#dae0b1';
          g.fillRect(192, 189, 171, 12);
        } else if (i === 1) {
          for (let j = 0; j < 179; j++) {
            const x = noise() * w,
              y = noise() * h;
            g.fillStyle = colors[j % 5];
            g.beginPath();
            g.arc(x, y, noise() * 2.39, 0, 2 * PI);
            g.fill();
          }
          g.fillStyle = '#f9df9a';
          g.beginPath();
          g.arc(339, 114, 78, 0, PI * 2);
          g.fill();
          g.fillStyle = '#253846';
          g.beginPath();
          g.arc(304, 89, 66, 0, PI * 2);
          g.fill();
          for (let j = 0; j < 9; j++) {
            const x = (j * w) / 8,
              y = 217 + noise() * 91;
            g.fillStyle = '#191b21';
            g.fillRect(x - 45, y, 90, 183);
            for (let n = 0; n < 6; n++) {
              if (noise() < 0.5) continue;
              g.fillStyle = colors[j % 5];
              g.fillRect(x - 23 + 27 * (n % 2), y + 16 + 27 * Math.floor(n / 2), 17, 19);
            }
          }
        } else {
          g.fillStyle = '#efd197';
          g.fillRect(0, 182, w, 194);
          for (let j = 0; j < 28; j++) {
            const x = j * 19 + (noise() - 0.5) * 31,
              y = 149 + noise() * 143;
            const v = 12 + noise() * 15;
            g.fillStyle = '#3b251e';
            g.fillRect(x - 4, y - 145, 8, 146);
            g.fillStyle = j % 4 === 2 ? '#98512f' : '#283c2c';
            g.beginPath();
            g.moveTo(x - v * 1.6, y - 41);
            g.lineTo(x, y - 127 - 3 * v);
            g.lineTo(x + v * 1.5, y - 53);
            g.fill();
          }
        }
      }),
    ),
  ];
  const picture = (x, y, z, size, angle = 0, i = 1) => {
    const t = at(x, y, z, angle, f);
    t.scale.setScalar(size);
    box(t, 1.203, 0.826, 0.069, burnt, 0, -0.413, 0);
    box(t, 1.131, 0.758, 0.076, brass(), 0, -0.379, 0);
    box(t, 1.098, 0.726, 0.08, white(), 0, -0.363, 0);
    badge(t, 0, 0, 0.043, 0.98, 0.633, pictures[i]);
  };
  picture(6.782, 1.642, 18.383, 1.413, PI, 3);
  picture(15.216, 1.656, 13.152, 1.056, 0, 1);
  picture(16.099, 1.628, 17.203, 1.391, -quarter, 4);
  picture(11.978, 1.945, 18.382, 1.283, PI, 0);
  // Kit's old gas stove. Coloured tins, colander and a sink on the east wall.
  still(20.032, 0, 17.988, 4.233, 0.744, 0.915, PI);
  still(22.392, 0, 16.063, 3.727, 0.704, 0.915, -quarter);
  still(21.313, 1.494, 18.162, 2.126, 0.439, 0.843, PI);
  place('fridge', 17.018, 0, 17.936, 1.894, PI);
  place('kettle', 20.167, 0.934, 17.938, 0.304, -1.694);
  const steel = flat(0xbbb9ad, { metalness: 0.636, roughness: 0.361 });
  const dark = flat(0x405454, { metalness: 0.538, roughness: 0.63 });
  box(f, 0.573, 0.023, 1.092, steel, 22.366, 0.933, 16.748);
  box(f, 0.493, 0.025, 0.957, dark, 22.367, 0.942, 16.748);
  box(f, 0.415, 0.022, 0.882, steel, 22.367, 0.951, 16.748);
  arc(
    f,
    [
      [22.669, 0.94, 16.753],
      [22.67, 1.258, 16.751],
      [22.513, 1.319, 16.753],
      [22.421, 1.246, 16.753],
    ],
    0.021,
    steel,
  );
  box(f, 1.306, 0.081, 0.724, steel, 19.134, 0.917, 17.981);
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      cyl(f, 0.127, 0.14, 0.013, pen, 19.134 + s * 0.336, 0.991, 17.981 + 0.175 * d, 18);
      cyl(f, 0.103, 0.12, 0.022, dark, 19.134 + s * 0.336, 0.997, 17.981 + 0.175 * d, 16);
      const key = cyl(f, 0.027, 0.026, 0.047, dark, 19.134 + s * 0.349 + d * 0.09, 0.906, 17.542);
      key.rotation.x = quarter;
    }
  const tins = [0xf3e0a4, 0x9d3e30, 0x37544d, 0xc8834e].map((c) => mat('sail', c));
  const cookie = (x, y, z, i) => {
    const u = at(x, y, z, 0.217 * i, f);
    const h = 0.181 + 0.037 * (i % 4);
    cyl(u, 0.091, 0.089, h, tins[i % 4], 0, 0, 0, 16);
    cyl(u, 0.096, 0.098, 0.039, steel, 0, h - 0.038, 0, 16);
    for (const t of [0.026, h - 0.063]) cyl(u, 0.093, 0.093, 0.012, brass(), 0, t, 0, 16);
    b.round(x, z, 0.097, Y + y, h);
  };
  for (let i = 0; i < 5; i++) cookie(21.857 - i * 0.228, 0.933, 18.183, i + 1);
  potted(22.412, 0.932, 14.696, 0.477, 'aloe');
  put('mug', 22.364, 0.932, 15.22, 0.121, PI);
  join(19.566, 15.419, 1.766, 1.158, 0, 0.762, 0.0, oak);
  seat('dining', 18.345, 15.457, 1.017, 1.411);
  seat('dining', 20.902, 15.328, 1.074, -1.528);
  seat('dining', 19.566, 16.414, 1.058, PI + 0.221);
  // The unfinished late breakfast.
  put('pizza', 19.439, 0.762, 15.378, 0.562, -0.073, { fit: 'w' });
  cup(20.122, 0.762, 15.736);
  cup(18.961, 0.762, 15.084, PI);
  cookie(19.775, 0.762, 15.044, 2);
  put('reading', 16.886, 0, 13.611, 1.489, 0.41);
  b.round(16.886, 13.611, 0.186, Y, 1.437);
  hang(19.632, 15.427, 5.616, 0.874);
  picture(20.981, 1.508, 13.134, 1.247, 0, 5);
  // May sleeps by day. Her curtains are reversible and her suitcase is
  // packed, open, and half-filled with cat hair.
  put('bed', 7.281, 0.007, 3.763, 1.129, 0);
  solid(7.281, 3.763, 1.778, 2.086, 0.161, 0.586);
  solid(7.281, 2.771, 1.784, 0.181, 0, 1.123);
  for (const s of [-1, 1])
    for (const d of [-1, 1]) solid(7.281 + s * 0.816, 3.763 + d * 0.971, 0.097, 0.113, 0, 0.338);
  for (const x of [5.918, 8.593]) {
    join(x, 3.069, 0.688, 0.699, 0, 0.509);
    if (x > 7) lamp(x, 0.509, 3.167, 0.437);
    else pile(x, 0.509, 3.149, 3, 0.031);
  }
  const bedroll = cushion(f, 7.628, 0.623, 4.267, 0.89, 0.176, 0.653, mat('plaid'), 0.077);
  bedroll.rotation.y = -0.128;
  solid(7.628, 4.257, 0.884, 0.644, 0.561, 0.707);
  rug(7.462, 6.087, 3.612, 1.961, 0x655364);
  put('desk', 10.214, 0, 2.74, 0.808, 0);
  solid(10.214, 2.74, 1.576, 0.721, 0.737, 0.809);
  for (const s of [-1, 1]) solid(10.204 + s * 0.73, 2.74, 0.1, 0.723, 0, 0.745);
  seat('swivel', 10.112, 3.619, 1.088, 2.918);
  put('laptop', 10.187, 0.81, 2.798, 0.388, 0.27, { fit: 'w' });
  lamp(10.785, 0.81, 2.61, 0.45);
  cup(9.617, 0.809, 2.926, 0.81);
  hang(8.487, 5.592, 4.317, 0.826);
  shelf(11.317, 5.926, 5, -quarter, 1.437);
  still(6.607, 0, 8.558, 2.298, 0.654, 1.112, PI);
  picture(6.617, 1.8, 8.887, 1.318, PI, 0);
  make(8.991, 2.374, 0.989, 0.376, 1.588, 1.649, burnt);
  clock(8.987, 1.649, 2.373, 0.419, 0, 6, 43);
  picture(7.153, 1.709, 2.233, 1.437, 0, 1);
  potted(10.813, 0.001, 8.194, 0.697, 'fern');
  b.parcel(7.349, Y + 1.128, 8.631, 0.547, 0.446, 0.498, 0);
  pile(6.046, 1.129, 8.488, 5, 0.013);
  put('vase', 6.654, 1.13, 8.609, 0.367, -0.38);
  const baggage = at(9.953, 0, 5.391, 0.037, f);
  const leather = mat('sail', 0x803726);
  cushion(baggage, 0, 0.093, 0, 1.044, 0.185, 0.612, leather, 0.048);
  box(baggage, 1.013, 0.016, 0.572, oak, 0, 0.178, 0);
  const cover = at(0, 0.179, -0.289, 0, baggage);
  cover.rotation.x = -0.14;
  cushion(cover, 0, 0.273, 0, 1.044, 0.625, 0.107, leather, 0.044);
  box(cover, 0.993, 0.561, 0.043, oak, 0, 0, 0.053);
  for (const s of [-1, 1]) {
    box(baggage, 0.092, 0.183, 0.619, burnt, s * 0.373, 0.008, 0.001);
    box(baggage, 0.087, 0.077, 0.014, brass(), s * 0.374, 0.099, 0.308);
    box(cover, 0.089, 0.125, 0.016, burnt, s * 0.371, 0.473, 0.079);
    box(cover, 0.096, 0.075, 0.017, brass(), s * 0.371, 0.536, 0.083);
    cushion(baggage, s * 0.229, 0.218, 0, 0.415, s > 0 ? 0.151 : 0.083, 0.436, s > 0 ? foam : mat('plaid'), 0.041);
  }
  arc(
    baggage,
    [
      [-0.128, 0.093, 0.311],
      [-0.103, 0.095, 0.373],
      [0.104, 0.095, 0.371],
      [0.129, 0.093, 0.313],
    ],
    0.013,
    burnt,
  );
  solid(9.944, 5.391, 1.034, 0.598, 0, 0.267);
  solid(9.946, 5.058, 1.031, 0.173, 0.138, 0.791);
  // Simple curtains gathered at the edge, soft folds backed by blackout cloth.
  function cloth(x, z, phi, w, m, closed = false) {
    const a = at(x, 0.055, z, phi, f);
    rod(a, [-w * 0.5 - 0.186, 2.443, 0.162], [w * 0.5 + 0.187, 2.443, 0.162], 0.018, burnt);
    const n = 36;
    for (const s of [-1, 1]) {
      const pts = [],
        uv = [],
        idx = [];
      const iw = closed ? w * 0.55 : w * 0.194;
      for (let k = 0; k <= n; k++) {
        const p = k / n,
          l = sin(p * PI * 9),
          x = s * (w * 0.5 + 0.117);
        for (let j = 0; j <= 6; j++) {
          const t = j / 6;
          pts.push(
            x - s * iw * p * (closed ? 1 : 1 - 0.394 * sin(t * PI)),
            0.161 + 2.274 * t + 0.013 * l,
            0.161 + 0.039 * l + 0.056 * (1 - t),
          );
          uv.push(p, t);
          if (j < 6 && k < n) {
            const a = k * 7 + j;
            idx.push(a, a + 7, a + 8, a + 8, a + 1, a);
          }
        }
      }
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      q.setIndex(idx);
      q.computeVertexNormals();
      mesh(a, q, m);
    }
  }
  const heavy = mat('wool', 0x793b36).clone();
  heavy.side = T.DoubleSide;
  const muslin = mat('linen', 0xeece88).clone();
  muslin.side = T.DoubleSide;
  for (const z of [3.748, 7.031]) cloth(5.21, z, quarter, 1.62, heavy, true);
  for (const z of [14.223, 16.834]) cloth(5.239, z, quarter, 1.616, muslin, false);

  // Kit and May both use the little darkroom. Film is clipped to the line
  // so that the frames can be read from the other side as well.
  cloth(13.993, 2.251, 0, 1.977, heavy, true);
  still(14.331, 0, 2.737, 3.968, 0.834, 0.817, 0);
  for (let i = 0; i < 3; i++) {
    const u = 12.985 + i * 0.736;
    box(f, 0.622, 0.062, 0.526, ivory, u, 0.831, 2.838);
    box(f, 0.594, 0.065, 0.489, i === 2 ? steel : dark, u, 0.835, 2.838);
    box(f, 0.27, 0.004, 0.367, foam, u, 0.901, 2.796).rotation.y = i * 0.381;
  }
  join(16.076, 5.732, 3.638, 0.81, 0, 0.874, -quarter, oak);
  shelf(11.889, 3.689, 4, quarter, 2.527);
  shelf(11.889, 5.485, 3, quarter, 1.028);
  timingBoard(b, ctx);
  stool(14.971, 5.641, 0.564);
  cookie(15.313, 0.838, 2.703, 3);
  cookie(15.664, 0.838, 2.796, 1);
  lamp(16.012, 0.877, 4.178, 0.528, mat('sail', 0xdb3c27));
  const lab = at(16.078, 0.875, 5.692, -quarter, f);
  for (let i = 0; i < 2; i++) {
    box(lab, 0.652, 0.056, 0.543, pen, 0, 0.057 * i, 0);
    cyl(lab, 0.024, 0.035, 1.216, steel, 0.218 * (i ? 1 : -1), 0.031, -0.213, 13);
  }
  box(lab, 0.569, 0.101, 0.232, dark, 0, 1.15, -0.188);
  box(lab, 0.386, 0.217, 0.53, burnt, 0, 0.917, -0.027);
  const ruby = flat(0xc53722, { emissive: 0xad1008, emissiveIntensity: 0.446 });
  for (let i = 0; i < 8; i++) {
    const k = i % 2;
    box(lab, 0.247 + 0.066 * k, 0.046, 0.237 + 0.064 * k, k ? pen : dark, 0, 0.608 + i * 0.043, 0.077);
  }
  turned(
    lab,
    0,
    0.333,
    0.072,
    [
      [0.101, 0],
      [0.13, 0.023],
      [0.129, 0.066],
      [0.106, 0.073],
      [0.097, 0.202],
      [0.141, 0.219],
      [0.152, 0.295],
    ],
    pen,
    18,
  );
  cyl(lab, 0.093, 0.104, 0.018, ruby, 0, 0.331, 0.072, 18);
  solid(16.079, 5.692, 0.511, 0.642, 0.884, 1.999);
  const border = mat('linen', 0xffdfbd);
  const highline = at(14.392, 1.925, 3.356, 0, f);
  arc(
    highline,
    [
      [-2.77, 0.279, 0],
      [-1, 0.038, 0],
      [0.025, 0, 0],
      [1.228, 0.08, 0],
      [2.141, 0.255, 0],
    ],
    0.006,
    pen,
    22,
  );
  const film = Array.from({ length: 4 }, (_, n) =>
    placard(256, 192, (g, w, h) => {
      const rand = seed(9931 + n);
      g.fillStyle = '#ccbba1';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        const roof = 22 + rand() * 107;
        g.fillStyle = ['#756858', '#51463e', '#302b27'][i % 3];
        g.fillRect(57 * i, roof, 59, 196);
        for (let j = 0; j < 3; j++) {
          g.fillStyle = '#a2937d';
          g.fillRect(57 * i + 7, roof + 12 + 25 * j, 17, 18);
          g.fillRect(57 * i + 31, roof + 12 + 25 * j, 17, 18);
        }
      }
      g.fillStyle = '#251c1b';
      g.fillRect(0, 158, w, 46);
      if (n !== 3) {
        g.translate([87, 148, 156][n], 141);
        g.beginPath();
        g.ellipse(0, 2, 21, 32, 0, 0, PI * 2);
        g.fill();
        g.beginPath();
        g.moveTo(-19, -17);
        g.lineTo(-25, -49);
        g.lineTo(-9, -41);
        g.lineTo(11, -43);
        g.lineTo(27, -53);
        g.lineTo(18, -18);
        g.fill();
        g.fillStyle = '#ece9c9';
        g.fillRect(-12, -34, 5, 5);
        g.fillRect(7, -34, 5, 5);
      }
    }),
  );
  const exposures = ['left', 'shutter'].map((name) => {
    const texture = new T.TextureLoader().load(asset('prints/' + name + '.jpg'));
    texture.colorSpace = T.SRGBColorSpace;
    return new T.MeshBasicMaterial({ map: texture, toneMapped: false });
  });
  for (let i = 0; i < 9; i++) {
    const u = -2.218 + i * 0.446;
    const y = 0.047 * u * u + 0.01;
    const paper = at(u, y - 0.134, 0, sin(i * 31) * 0.138, highline);
    paper.rotation.z = 0.095 * u;
    box(paper, 0.34, 0.271, 0.006, border, 0, -0.136, 0);
    box(paper, 0.019, 0.078, 0.029, oak, 0, 0.103, 0);
    const print = exposures[i - 4] ?? film[i % 4];
    for (const s of [-1, 1]) badge(paper, 0, 0, 0.0034 * s, 0.311, 0.227, print, s > 0 ? 0 : PI);
    box(paper, 0.042, 0.007, 0.039, brass(), 0, 0.141, 0);
  }
  pile(15.942, 0.874, 6.867, 2, -0.125);
  b.daily(16.023, Y + 0.877, 4.768, 3, 0.211, 1);
  hang(13.818, 5.513, 2.815, 0.629);
  light(14.82, Y + 1.497, 4.913, 0xfe4b34, 1.683, 4.121, 'flat');
  picture(16.483, 1.526, 7.871, 0.835, -quarter, 4);

  // A window fitter keeps different woods and brass samples on the bench.
  const kit = at(20.458, 0, 3.158, 0, f);
  join(20.458, 3.158, 3.834, 1.017, 0, 0.846, 0, timber());
  still(17.617, 0, 2.744, 1.511, 0.813, 1.034);
  clock(17.582, 1.051, 2.834, 0.336, 0, 7, 19);
  cookie(18.124, 1.052, 2.751, 1);
  make(17.617, 2.814, 1.268, 0.164, 1.793, 1.863, oak);
  for (let i = 0; i < 4; i++) {
    const w = 0.211 + i * 0.384;
    const base = at(w - 1.011, 0.853, -0.159, 0, kit);
    for (let j = 0; j < 5; j++) {
      const r = mesh(
        base,
        new T.TorusGeometry(0.13 - j * 0.014, 0.006, 6, 27),
        i % 2 ? brass() : jade,
        0,
        0.008,
        0,
      );
      r.rotation.x = quarter;
    }
    box(base, 0.104, 0.042, 0.029, i % 2 ? jade : brass(), 0.031, 0.006, 0.241);
  }
  const vice = at(1.016, 0.854, 0.338, 0, kit);
  cyl(vice, 0.149, 0.172, 0.088, dark, 0, 0, 0, 12);
  box(vice, 0.398, 0.116, 0.251, pen, 0, 0.067, 0.034);
  for (const k of [-1, 1]) {
    box(vice, 0.098, 0.222, 0.264, steel, k * 0.141, 0.076, 0.037);
    box(vice, 0.019, 0.068, 0.289, burnt, k * 0.093, 0.239, 0.036);
  }
  rod(vice, [-0.176, 0.151, 0.038], [0.321, 0.151, 0.038], 0.023, steel);
  rod(vice, [0.325, 0.016, 0.023], [0.325, 0.34, 0.05], 0.013, dark);
  solid(21.472, 3.485, 0.541, 0.271, 0.853, 1.126);
  picture(20.056, 1.731, 2.237, 1.514, 0, 4);
  pile(18.983, 0.846, 3.129, 3, 0.241);
  lamp(22.011, 0.846, 2.863, 0.42);
  seat('swivel', 20.322, 4.216, 1.143, 2.763);
  // A panel of locks, each with a key nearby. The long window catch
  // over the trunk is the one on loan from Lighthaven.
  still(17.146, 0, 4.918, 2.89, 0.773, 1.006, quarter);
  pegboard(b);
  letterTin(b, ctx);
  for (const [i, z] of [3.984, 4.834, 5.281, 5.807].entries()) cookie(17.238, 1.022, z, i + 3);
  const latch = at(18.106, 1.729, 8.914, PI, f);
  box(latch, 1.639, 0.412, 0.055, timber(), 0, -0.201, 0);
  for (const s of [-1, 1]) box(latch, 0.091, 0.204, 0.099, brass(), s * 0.577, -0.105, 0.06);
  rod(latch, [-0.722, 0, 0.122], [0.722, 0, 0.122], 0.043, steel);
  rod(latch, [0.264, 0, 0.141], [0.251, -0.074, 0.314], 0.037, brass());
  const latchPlate = placard(512, 114, (g, w, h) => {
    g.fillStyle = '#f6cb7e';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#643624';
    g.lineWidth = 5;
    g.strokeRect(6, 6, w - 12, h - 12);
    sans(g, 'E A S Y   E X I T', w * 0.5, h * 0.5, 50, w - 98, '#552714');
    for (const x of [29, w - 29]) {
      g.beginPath();
      g.arc(x, 57, 8, 0, 2 * PI);
      g.fill();
    }
  });
  badge(latch, -0.216, 0.115, 0.057, 0.526, 0.117, latchPlate);
  b.parcel(18.11, Y, 8.424, 1.316, 0.543, 0.806, 2);
  b.parcel(18.11, Y + 0.543, 8.519, 0.922, 0.517, 0.624, 1);
  b.parcel(21.774, Y, 7.532, 0.922, 0.525, 0.624, 1);
  b.parcel(22.293, Y, 8.424, 0.571, 0.41, 0.538, 3);
  shelf(21.109, 8.764, 5, PI, 1.601);
  demonstrator(b, ctx);
  seat('settee', 22.147, 6.772, 0.83, -quarter);
  stool(21.108, 6.375, 0.49);
  put('mug', 21.07, 0.492, 6.413, 0.122, 0.693);
  rug(19.661, 6.072, 2.691, 2.783, 0x79643f);
  hang(19.978, 5.438, 4.889, 0.807);
  light(17.91, Y + 1.791, 4.271, 0xffe7b8, 1.491, 3.729, 'flat');
}

// The two page atlas shows pedestrian entrances and the real footprint of
// every public room. Secret passages and case evidence stay off the page.
import { blockX, flatFloor } from './street-chart.js';
const { PI, hypot } = Math;
const local = (names) => names.map(([name, x, z, ...rest]) => [name, x + blockX, z, ...rest]);
const ground = local([
  ['The Lanterns', 14, 6.126, 1],
  ['Little Kettle', -19.48, 14.594, 1],
  ['Odd Volumes', 14.106, 13.727, 1],
  ['Two Stems', 20.14, 42.084, 1],
  ['Post Office', -19.618, 39.584, 1],
  ['Linden Street', -4.927, 26.222, 2, 4.895],
  ['Fire escape', 14.892, 21.38, 3, 5.676],
  ['Lift', 24.888, 11.961, 3, 6.837],
  ['No. 18', 7.347, 42.834, 2, 5.122],
  ['Back garden', -19.408, 4.038, 2, 6.457],
  ['Parcel post', -16.827, 31.046, 3, 7.59],
  ['Reading room', -19.726, 43.264, 3, 11.247],
]);
const above = local([
  ['The Lanterns', 13.768, 0.564, 1],
  ['Workshop', 19.644, 5.672, 2],
  ['Bedroom', 8.453, 5.588, 2],
  ['Prints', 14.141, 5.264, 2],
  ['Kitchen', 19.669, 15.91, 2],
  ['Sitting room', 10.34, 15.675, 2],
  ['Balcony', 4.208, 11.49, 3, 15.331],
  ['Lift', 24.382, 11.97, 3],
  ['Fire escape', 14.113, 22.602, 3],
]);
const district = ({ x, y, z }) => {
  if (y >= flatFloor - 0.229 && x > 5 && x < 23 && z > 2 && z < 18.631) return 'flat';
  if (y >= 3.481) return false;
  if (x < -13.28 && x > -25 && z > 10 && z < 19.61 && x + z < 4.62) return 'bakery';
  if (x < -13.354 && x > -25.365 && z > 33.822 && z < 46.301) return 'post';
  if (x > 14.635 && x < 25.612 && z > 37.865 && z < 46.3) return 'flowers';
  if (x > 5 && x < 23 && z > 10.25 && z < 18.62) return 'bookshop';
  return false;
};
const insideNames = {
  post: 'Parcel Post',
  flowers: 'Two Stems',
  bakery: 'The Little Kettle',
  bookshop: 'Odd Volumes',
};
function name(p) {
  const { x, y, z } = p;
  const d = district(p);
  if (d === 'flat') {
    if (z < 9.012) return x < 11.566 ? 'May’s room' : x < 16.612 ? 'Print room' : 'Kit’s workshop';
    if (z > 13.05) return x < 16.204 ? 'Sitting room' : 'The kitchen';
    return 'The Lanterns';
  }
  if (d) return insideNames[d];
  if (x > 23.039 && x < 25.621 && z > 10.834 && z < 13.16) return 'Goods lift';
  if (y > 0.616 && z > 18.607 && z < 22.39 && x > 7.784 && x < 20.512) return 'Fire escape';
  if (y > 17.823 && x < 5 && x > 3.348 && z > 10 && z < 13.141) return 'West balcony';
  if (x < -13.195 && z < 9.997) return 'Back garden';
  if (x > 2.653 && x < 11.966 && z > 35.511) return 'Number 18';
  if (x > 0 && x < 28 && z >= 30.794) return 'Fairground';
  return 'Linden Street';
}
const detail = 30;
function render(b, up) {
  const sheet = document.createElement('canvas');
  sheet.width = 58 * detail;
  sheet.height = 52 * detail;
  const g = sheet.getContext('2d');
  g.scale(detail, detail);
  g.translate(28, 3);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const color = (c) => (g.fillStyle = c);
  const pen = (c, n = 0.071) => {
    g.lineWidth = n;
    g.strokeStyle = c;
    g.stroke();
  };
  const r = (x, z, w, d, c) => {
    color(c);
    g.fillRect(x, z, w, d);
  };
  const s = (x, z, w, d, c, radius = 0.136) => {
    g.beginPath();
    g.roundRect(x, z, w, d, radius);
    color(c);
    g.fill();
  };
  const disk = (x, z, u, c) => {
    g.beginPath();
    g.arc(x, z, u, 0, PI * 2);
    color(c);
    g.fill();
  };
  const edge = (x, z, u, v, c, size = 0.052) => {
    g.beginPath();
    g.moveTo(x, z);
    g.lineTo(u, v);
    pen(c, size);
  };
  const door = (x, z, w, angle = 0) => {
    g.save();
    g.translate(x, z);
    g.rotate(angle);
    r(-w * 0.5, -0.39, w, 0.78, '#204c47');
    s(-w * 0.5, -0.162, w, 0.324, '#a2ffcf', 0.044);
    for (const m of [-1, 1]) s(m * w * 0.484 - 0.085, -0.309, 0.17, 0.618, '#9af3c5', 0.034);
    g.restore();
  };
  const stairs = (u, v, len, width) => {
    s(u, v, len, width, '#284450');
    pen('#ecdda3', 0.12);
    for (let i = 1; i < 17; i++)
      edge(
        u + (i * len) / 17,
        v + 0.062,
        u + (i * len) / 17,
        v + width - 0.062,
        i % 3 ? '#95b8b7' : '#efdfb2',
        0.087,
      );
  };
  const closed = (x, z, w, d) => {
    s(x, z, w, d, '#233f47', 0.24);
    pen('#112d39', 0.21);
    const n = Math.min(w, d) * 0.292;
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++)
        edge(x + i * w, z + j * d, x + i * w + (i ? -n : n), z + j * d + (j ? -n : n), '#446069', 0.092);
    g.beginPath();
    g.roundRect(x + n, z + n, w - 2 * n, d - 2 * n, 0.147);
    pen('#446069', 0.091);
  };
  if (!up) {
    s(-26, -2, 54, 49, '#132e3a', 0.471);
    pen('#588080', 0.148);
    for (const x of [-6.146, -5.854])
      for (const z of [-2, 33.311]) edge(x, z, x, z < 0 ? 19.562 : 47, '#867c54', 0.097);
    for (const z of [26.339, 26.661])
      for (const x of [-26, 1.464]) edge(x, z, x > 0 ? 28 : -13.522, z, '#867c54', 0.097);
    for (const [x, w] of [
      [-26, 15.6],
      [-1.6, 29.6],
    ])
      for (const [z, d] of [
        [-2, 24.9],
        [30.1, 16.9],
      ]) {
        s(x, z, w, d, '#456d70', 0.544);
        pen('#92b3a2', 0.131);
        for (let ix = 1; ix < w; ix += 1.62) r(x + ix, z, 0.037, d, '#263e422e');
        for (let iz = 1; iz < d; iz += 1.62) r(x, z + iz, w, 0.037, '#263e4229');
      }
    for (const d of [-1, 1]) {
      for (let j = 0; j < 9; j++) r(-10.19 + j * 0.969, 26.5 + 4.784 * d - 0.891, 0.54, 1.782, '#acc1b0');
      for (let j = 0; j < 8; j++) r(-6 + 5.537 * d - 0.902, 23.122 + j * 0.876, 1.804, 0.462, '#acc1b0');
    }
    for (const [x, z, turn] of [
      [-9.118, 39.131, 0],
      [-2.928, 4.883, 0],
      [-9.076, 5.002, 0],
      [22.997, 28.71, PI / 2],
    ]) {
      g.save();
      g.translate(x, z);
      g.rotate(turn);
      s(-0.94, -2.194, 1.88, 4.392, '#536660', 0.39);
      pen('#9ca68c', 0.089);
      s(-0.731, -1.346, 1.462, 2.671, '#102433', 0.18);
      s(-0.699, -1.038, 1.398, 1.79, '#77867c');
      g.restore();
    }
    s(-24.932, -0.988, 11.302, 10.18, '#256354', 0.481);
    s(1.884, 33.663, 10.727, 11.6, '#326355', 0.536);
    s(6.378, 32.482, 2.643, 5.077, '#a08c70');
    s(-25, 10, 11.69, 9.61, '#a17658', 0.543);
    s(-25.365, 33.82, 12.011, 12.481, '#8c8265', 0.305);
    s(14.62, 37.865, 11, 8.458, '#52795d');
    r(5, 10.229, 18, 8.38, '#966d54');
    closed(5, 2, 18, 8.28);
    closed(2.361, 39.42, 9.785, 7.012);
    s(2.82, 36.781, 8.89, 2.633, '#826452');
    stairs(12.251, 19.637, 6.166, 1.228);
  } else {
    s(5, 2, 18, 16.62, '#8e705a', 0.241);
    r(5.13, 9.081, 17.738, 3.921, '#ac805d');
    r(16.173, 13.024, 6.632, 5.414, '#6f827b');
    s(3.362, 10.031, 1.939, 3.069, '#557876');
    s(8.093, 18.617, 4.158, 3.536, '#4c6868');
    stairs(12.251, 20.963, 6.166, 1.228);
  }
  s(23, 10.831, 2.596, 2.311, '#647774');
  pen('#e3c88d', 0.159);
  // A shade along the outside of the pane separates a window from a door.
  const glass = up
    ? [
        [5.09, 2.186, 5.09, 10.598],
        [5.09, 12.465, 5.09, 18.4],
        [5, 2.084, 23, 2.084],
        [22.9, 2.084, 22.9, 11.087],
        [22.9, 12.89, 22.9, 18.6],
        [5, 18.53, 8.846, 18.53],
        [10.41, 18.53, 13.19, 18.53],
        [14.93, 18.53, 22.89, 18.53],
      ]
    : [
        [14.62, 37.864, 14.62, 46.3],
        [25.62, 37.864, 25.62, 46.3],
        [14.62, 37.864, 19.051, 37.864],
        [21.18, 37.864, 25.62, 37.864],
      ];
  for (const a of glass) edge(...a, '#ffe6b7', 0.227);
  const y = up ? flatFloor : 0.081;
  const parts = new Path2D(),
    walls = new Path2D();
  for (const c of b.solids) {
    if (c.hidden || c.edge || c.bot > y + 0.504 || c.top < y + 0.105) continue;
    const a = c.x1 - blockX,
      z = c.z1,
      w = c.x2 - c.x1,
      d = c.z2 - c.z1;
    if (!up && ((a > 4.87 && z < 10.31 && a < 22.821 && z > 1.96) || (a > 2.281 && w > 7.618 && z > 39 && a < 10)))
      continue;
    if (w < 0.091 && d < 0.091) continue;
    if (c.outer) {
      if (c.outer < 0.117 || c.cz >= 46.91 || c.cz <= -1.99) continue;
      if (!up && c.top > 1.6 && c.bot < 0.169) {
        disk(c.cx - blockX, c.cz, 0.92, '#1b504b');
        pen('#579768', 0.119);
        disk(c.cx - blockX - 0.168, c.cz - 0.166, 0.592, '#42815c');
        disk(c.cx - blockX - 0.348, c.cz - 0.296, 0.233, '#7d9c63');
      } else disk(c.cx - blockX, c.cz, c.outer, '#0a2735a2');
      continue;
    }
    if ((w > 0.628 || d > 0.628) && w * d > 9.515 && c.top < y + 0.645) continue;
    const wall = c.top - y > 2.293 && (w < 0.411 || d < 0.411);
    const extra = wall ? 0.109 : 0.006;
    (wall ? walls : parts).rect(a - extra, z - extra, w + 2 * extra, d + 2 * extra);
  }
  color('#0c212690');
  g.fill(parts);
  g.strokeStyle = '#152a32';
  g.lineWidth = 0.283;
  g.stroke(walls);
  color('#f1d9a2');
  g.fill(walls);
  if (!up) {
    for (const [x, z, w, a] of [
      [-14.131, 18.759, 2.166, -PI / 4],
      [-19.363, 33.897, 2.321, 0],
      [-13.421, 40.778, 2.111, PI / 2],
      [5.098, 15.315, 1.796, PI / 2],
      [11.488, 18.565, 1.741, 0],
      [20.12, 37.879, 1.891, 0],
      [25.548, 11.99, 1.866, PI / 2],
    ])
      door(x, z, w, a);
  } else {
    for (const [x, z, w, a] of [
      [9.103, 9.017, 1.728, 0],
      [14.014, 9.017, 1.64, 0],
      [19.611, 9.017, 1.781, 0],
      [9.37, 13.032, 2.193, 0],
      [13.63, 13, 2.026, 0],
      [19.187, 13, 2.421, 0],
      [16.179, 15.218, 2.266, PI / 2],
      [9.64, 18.556, 1.471, 0],
      [22.891, 11.987, 1.511, PI / 2],
    ])
      door(x, z, w, a);
  }
  return sheet;
}
export function plot(ctx, b) {
  const level = () => (ctx.P.pos.y > 16.422 ? 1 : 0);
  const cache = [];
  const sheet = (i) => (cache[i] ??= render(b, i === 1));
  const names = ['Street', 'Top floor'];
  const labels = [ground, above];
  const maps = labels.map((places, i) => ({
    name: names[i],
    plan: () => sheet(i),
    places,
    level: i,
    left: blockX - 28,
    top: -3,
    width: 58,
    depth: 52,
    ...(i
      ? { cx: blockX + 14.174, cz: 11.288, fitWidth: 28.263, fitDepth: 26.112 }
      : { cx: blockX + 1, cz: 22.5 }),
  }));
  const atlas = { title: 'Linden Street', level, pages: maps };
  return {
    level,
    plan: () => sheet(level()),
    inside: district,
    atlas,
    name,
    get places() {
      return labels[level()];
    },
  };
}

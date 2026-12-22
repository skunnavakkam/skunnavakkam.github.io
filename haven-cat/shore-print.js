// The first print has been coloured by hand. Its subjects share the chipped
// ear, but the scarf, cake, and boat out on the water have changed.
import {
  at,
  box,
  mat,
  flat,
  cyl,
  disc,
  face,
  laid,
  paint,
  plaque,
  dice,
  rod,
  brass,
  iron,
  cedar,
  join,
} from './shore-art.js';
import { camera } from './engine.js';
import { DECK as H } from './shore-coast.js';
import { view } from './shore-company.js';
const { PI, sin, cos, atan, max } = Math;
const ink = '#3e4342',
  berry = '#ad3d26',
  honey = '#f1b540';
const shape = (c, d, fill, stroke = ink, w = 3) => {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke(p);
  }
};
function round(c, x, y, r, m, l = 0) {
  c.fillStyle = m;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * PI);
  c.fill();
  if (l) {
    c.strokeStyle = ink;
    c.lineWidth = l;
    c.stroke();
  }
}
export function iris(c, x, y, pose) {
  c.save();
  c.translate(x, y);
  const mirror = pose === 2;
  if (mirror) c.scale(-1, 1);
  c.lineJoin = c.lineCap = 'round';
  shape(c, 'M-41 -38 C-126 19 -204 -67 -133 -78 C-184 -56 -123 -9 -64 -51', '#c89971', ink, 4);
  shape(
    c,
    'M-76 -17 Q-97 -120 8 -115 C68 -109 79 -46 54 -17 L69 -13 L74 -5 L13 -4 L6 -14 Q-29 -3 -41 -15 L-33 -11 L-24 -3 L-82 -4 Q-92 -9 -76 -17',
    '#ada596',
    ink,
    5,
  );
  shape(c, 'M22 -84 Q5 -38 59 -32 Q77 -72 42 -100', '#dfd4b8', null);
  shape(c, 'M-43 -51 Q-3 -56 -16 -21 M-37 -8 H-66 M55 -8 H29', null, '#746354', 3);
  const h = pose === 0 ? -6 : pose === 1 ? -11 : 1;
  c.save();
  c.translate(18, h);
  c.rotate([0.03, -0.21, 0.065][pose]);
  shape(
    c,
    'M-35 -115 Q-61 -163 -13 -163 L-21 -148 L-3 -153 L4 -139 Q32 -144 42 -121 L92 -93 Q109 -81 69 -78 Q24 -63 7 -81 Q-35 -69 -35 -115',
    '#bfb7a8',
    ink,
    5,
  );
  shape(c, 'M-28 -125 Q-34 -153 -16 -130 Q-11 -117 -24 -108', '#bd866f', null);
  shape(c, 'M16 -121 Q32 -132 41 -124 M45 -99 L113 -112 M54 -94 L126 -96 M53 -91 L118 -76', null, ink, 2.7);
  round(c, 34, -111, 7.8, ink);
  round(c, 36, -113, 2.2, '#fff7dd');
  round(c, 93, -91, 5.3, '#6e3b2f', 2);
  shape(c, 'M70 -81 Q48 -77 44 -85', null, ink, 2);
  shape(c, 'M-31 -103 Q-1 -77 28 -76 L24 -60 Q-1 -53 -37 -79Z', berry, ink, 4);
  shape(
    c,
    'M-27 -95 C-83 -99 -74 -111 -101 -91 L-88 -89 L-89 -78 Q-70 -72 -38 -80 L-62 -66 L-41 -59 L-22 -80Z',
    berry,
    ink,
    4,
  );
  round(c, -17, -83, 10, honey, 3.5);
  shape(c, 'M-21 -89 L-19 -80 L-13 -84', null, ink, 2.4);
  c.restore();
  if (pose === 0) {
    shape(c, 'M-31 -45 H-3 Q23 -57 55 -51 L40 -17 H-18 Z', '#f1c578', ink, 3);
    shape(c, 'M-30 -45 Q-24 -124 13 -87 Q27 -73 24 -52', null, '#694b36', 6);
    for (let i = 0; i < 4; i++) round(c, -16 + i * 19, -48, 9.2, '#db6a27', 2);
    shape(c, 'M-31 -66 Q-11 -51 8 -42 Q1 -23 -33 -41', '#b8ae9c', ink, 3.5);
  } else if (pose === 1) {
    shape(c, 'M3 -56 Q56 -49 66 -92 Q45 -102 33 -73 L-7 -75', '#b8ae9c', ink, 3);
    round(c, 69, -98, 18, '#e57830', 3);
    shape(c, 'M65 -116 Q66 -128 84 -129 Q79 -118 65 -116', '#366356', ink, 2);
    round(c, 54, -109, 7, '#d9d3b8');
    shape(c, 'M0 -75 Q15 -96 36 -89 L68 -83 Q78 -69 59 -63 Q38 -50 13 -50', '#b8ae9c', ink, 4);
  } else {
    shape(c, 'M9 -63 Q55 -43 72 -73 Q91 -60 65 -41 Q42 -28 9 -42', '#c3b8a3', ink, 4);
    shape(c, 'M52 -73 Q55 -80 77 -78 Q74 -66 62 -65 Z M72 -74 Q87 -78 73 -66', '#e1efe2', ink, 2.4);
    shape(c, 'M-47 -25 Q-11 -21 -3 -46', null, '#766a54', 2);
  }
  c.restore();
}
function paintPrint(c, w, h) {
  const r = dice(92731);
  c.save();
  c.scale(w / 1440, h / 516);
  c.lineCap = c.lineJoin = 'round';
  c.fillStyle = '#eddcb6';
  c.fillRect(0, 0, 1440, 516);
  c.save();
  c.beginPath();
  c.rect(29, 27, 1382, 392);
  c.clip();
  const sky = c.createLinearGradient(0, 0, 0, 205);
  sky.addColorStop(0, '#638681');
  sky.addColorStop(1, '#e7ddbb');
  c.fillStyle = sky;
  c.fillRect(0, 0, 1440, 241);
  round(c, 874, 137, 67, '#efe7c5');
  c.globalAlpha = 0.49;
  for (let k = 0; k < 21; k++) {
    c.fillStyle = '#ffecd1';
    c.fillRect(r() * 1440, r() * 87 + 52, r() * 122 + 47, r() * 3 + 1);
  }
  c.globalAlpha = 1;
  shape(
    c,
    'M-6 143 Q58 107 141 158 Q205 143 238 155 Q273 179 391 142 Q542 163 660 159 Q702 125 777 126 Q912 198 1021 136 Q1153 122 1177 131 Q1280 136 1455 111 V206 H-6Z',
    '#6c8580',
    null,
  );
  c.fillStyle = '#487770';
  c.fillRect(0, 201, 1440, 107);
  c.fillStyle = '#7f9480';
  c.fillRect(0, 201, 1440, 7);
  for (let i = 0; i < 237; i++) {
    c.globalAlpha = 0.12 + r() * 0.48;
    c.fillStyle = i % 3 ? '#f6d69f' : ink;
    c.fillRect(r() * 1450, 203 + r() * 83, 3 + r() * 64, 1 + r() * 4);
  }
  c.globalAlpha = 1;
  // The suspension bridge, the daymark and the afternoon ferry.
  for (const x of [449, 874]) {
    c.fillStyle = '#394e4e';
    c.fillRect(x - 11, 72, 7, 126);
    c.fillRect(x + 6, 72, 7, 127);
    for (let j = 0; j < 5; j++) c.fillRect(x - 11, 83 + 18 * j, 22, 4);
  }
  const arch = 'M308 173 Q406 144 449 76 Q671 248 874 76 Q957 151 1103 173 M323 172 H1099';
  shape(c, arch, null, '#394e4e', 3);
  for (let i = 1; i < 28; i++) {
    const t = i / 28;
    const x = 449 + 425 * t,
      top = 76 + 344 * t * (1 - t);
    c.fillStyle = '#475958';
    c.fillRect(x, top, 1.55, 171 - top);
  }
  shape(c, 'M62 221 L75 99 H119 L139 226Z', '#f1e2c5');
  shape(c, 'M69 139 H126 L132 173 H66Z', berry, null);
  shape(c, 'M71 107 H124 V76 H72Z M63 74 L96 46 L132 74Z', berry);
  c.fillStyle = honey;
  c.fillRect(81, 82, 33, 16);
  shape(c, 'M1101 201 L1121 163 H1190 L1216 192 H1257 L1231 212 H1091 L1074 201Z', '#f6e7c9');
  c.fillStyle = berry;
  c.fillRect(1142, 145, 24, 19);
  c.fillRect(1089, 201, 143, 7);
  c.fillStyle = ink;
  for (let u = 1126; u <= 1180; u += 17) c.fillRect(u, 172, 12, 9);
  shape(c, 'M1151 135 Q1126 119 1168 100 Q1181 94 1168 83', null, '#ede7d2', 6);
  for (const [x, y] of [
    [219, 77],
    [372, 103],
    [529, 79],
    [1223, 99],
    [1289, 83],
    [631, 87],
  ]) {
    shape(c, 'M' + x + ' ' + y + ' q14 -8 24 5 q9 -13 21 -12', null, ink, 3);
  }
  // The little clock on the pier is visible at either end of the print.
  c.fillStyle = '#bd9360';
  c.fillRect(0, 279, 1440, 153);
  for (let j = 0; j < 9; j++) {
    c.fillStyle = '#896340';
    c.fillRect(0, 276 + 18 * j, 1440, 3);
    c.fillStyle = '#e1b275';
    c.fillRect(0, 279 + 18 * j, 1440, 2);
    c.fillStyle = '#937453';
    for (let i = 0; i < 19; i++) c.fillRect(r() * 1440, 283 + j * 18 + r() * 13, r() * 76, 1);
  }
  for (const x of [103, 543, 993, 1331]) {
    c.fillStyle = '#5a4135';
    c.fillRect(x - 15, 243, 30, 48);
    c.fillStyle = '#dab880';
    c.fillRect(x - 17, 241, 34, 7);
    round(c, x, 234, 9.5, ink);
  }
  for (const [x, u] of [
    [102, 540],
    [542, 991],
    [994, 1327],
  ]) {
    shape(c, 'M' + x + ' 250 Q' + (x + u) / 2 + ' 299 ' + u + ' 250', null, '#765339', 4);
  }
  for (const [i, x] of [307, 711, 1156].entries()) {
    c.save();
    c.translate(x, 376);
    c.scale(1.012, 0.161);
    round(c, 0, 0, 119, '#826545');
    c.restore();
    iris(c, x, 377, i);
  }
  c.restore();
  for (let j = 0; j < 4; j++) {
    c.strokeStyle = j === 0 ? ink : '#73583a';
    c.lineWidth = j === 0 ? 4 : 1.4;
    c.strokeRect(29 - j * 3, 27 - j * 3, 1382 + j * 6, 392 + j * 6);
  }
  c.textAlign = 'center';
  c.fillStyle = ink;
  c.font = 'bold italic 52px Georgia, serif';
  c.fillText('A morning off', 716, 479);
  c.font = 'bold 27px Georgia, serif';
  c.fillStyle = '#754b31';
  c.fillText('A P R I C O T    P I E R', 248, 471);
  c.fillText('I R I S     •     N º  6', 1195, 471);
  for (const x of [448, 985]) {
    c.save();
    c.translate(x, 464);
    c.rotate(PI * 0.25);
    c.fillStyle = berry;
    c.fillRect(-7, -7, 14, 14);
    c.restore();
  }
  for (let i = 0; i < 42000; i++) {
    c.fillStyle = i % 2 === 0 ? '#39270e15' : '#fdf0c520';
    c.fillRect(r() * 1440, r() * 516, r() * 2.32, 1 + r() * 1.33);
  }
  for (let i = 0; i < 8; i++) {
    const x = r() * 1440;
    c.strokeStyle = '#e8d6b848';
    c.lineWidth = 0.72 + r() * 1.42;
    c.beginPath();
    c.moveTo(x, 27);
    c.lineTo(x + r() * 3, 419);
    c.stroke();
  }
  c.restore();
}
export const firstPrint = () => paint('morning-off', 1872, 671, paintPrint, 0.309);
function bench(a) {
  const x = 74.267,
    z = 7.782,
    h = 0.372;
  const g = at(x, H, z, 0, a.fixed);
  const wood = cedar(0xb88258);
  for (const u of [-0.46, 0.46]) for (const v of [-0.249, 0.249]) box(g, 0.037, h, 0.035, wood, u, 0, v);
  for (let j = 0; j < 6; j++)
    box(g, 1.102, 0.05, 0.104, cedar(j % 2 ? 0xe0aa78 : 0xeabe87), 0, h - 0.05, 0.107 * (j - 2.5));
  for (const side of [-1, 1]) box(g, 0.019, 0.082, 0.635, wood, side * 0.545, h - 0.077, 0);
  for (const [u, v] of [
    [-0.443, -0.194],
    [-0.472, -0.091],
    [-0.426, -0.079],
    [-0.382, -0.123],
  ]) {
    cyl(g, 0.024, 0.024, 0.014, brass(), u, h, v);
    cyl(g, 0.018, 0.018, 0.001, flat(0xb78958), u, h + 0.014, v);
  }
  const pencil = at(0.409, h + 0.012, 0.061, 0.36, g);
  rod(pencil, [0, -0.003, 0.162], [0, -0.003, -0.156], 0.013, flat(0xe8a937));
  rod(pencil, [0, -0.003, 0.163], [0, -0.003, 0.188], 0.007, flat(0x473624));
  const pos = at(x + 0.03, H + h + 0.007, z - 0.019, -0.022, a.live);
  laid(pos, 0, 0, 0, 0.614, 0.22, firstPrint());
  laid(g, -0.029, h + 0.004, -0.021, 0.654, 0.244, flat(0xecdcb9), 0.068);
  a.block(x, z, 1.107, 0.641, H + h, H, 'landing');
  plaque(g, 0, h - 0.117, 0.321, 0.496, 0.108, 'IRIS  •  PHOTOS', 0, '#563534');
  const leaf = () => {
    const fov = (360 / PI) * atan(max(0.318, 0.411 / camera.aspect) / 0.547);
    return view([x + 0.023, H + h + 0.523, z + 0.143], [x + 0.03, H + h, z + 0.05], fov, true);
  };
  a.oldPrint = leaf;
  a.on(() => {
    pos.visible = a.s.found || a.s.bet || a.talking();
  });
  a.action(
    x,
    H + h,
    z,
    () => (a.s.bet ? 'Study the old print' : ''),
    () => a.revisit(),
    { lip: 0.48, radius: 1.14 },
  );
}
function cameraBox(a) {
  const x = 78,
    z = 6.91;
  const base = at(x, H, z, 0, a.fixed);
  const m = mat('oak', 0x844a32),
    trim = brass(),
    steel = iron();
  cyl(base, 0.301, 0.343, 0.023, steel, 0, 0, 0, 19);
  for (let j = 0; j < 3; j++) {
    const u = 0.258 * sin((2 * PI * j) / 3),
      v = 0.258 * cos((2 * PI * j) / 3);
    rod(base, [u, 0.026, v], [u * 0.161, 0.441, v * 0.161], 0.023, m);
    rod(base, [u, 0.019, v], [u * 0.812, 0.109, v * 0.812], 0.026, trim);
    rod(base, [u * 0.4, 0.34, v * 0.4], [u * 0.027, 0.154, v * 0.027], 0.009, trim);
  }
  for (let j = 0; j < 4; j++)
    cyl(base, 0.064 + (j === 1 ? 0.04 : 0), 0.071, 0.047, j % 2 ? trim : steel, 0, 0.287 + 0.037 * j, 0);
  cyl(base, 0.294, 0.292, 0.024, trim, 0, 0.418, 0, 24);
  cyl(base, 0.296, 0.291, 0.027, steel, 0, 0.438, 0, 24);
  for (let i = 0; i < 9; i++)
    cyl(base, 0.009, 0.009, 0.028, trim, 0.302 * sin(i * 0.368 - 1.472), 0.437, -0.302 * cos(i * 0.368 - 1.472));
  const mount = at(x, H + 0.469, z, 0, a.live);
  box(mount, 0.383, 0.305, 0.26, m, 0, 0, 0);
  for (const s of [-1, 1]) {
    box(mount, 0.411, 0.018, 0.296, trim, 0, s === 1 ? 0.291 : 0.003, 0);
    box(mount, 0.024, 0.292, 0.269, trim, s * 0.185, 0.007, 0);
    cyl(mount, 0.063, 0.063, 0.318, steel, s * 0.225, -0.006, 0, 16);
    cyl(mount, 0.062, 0.062, 0.016, trim, s * 0.225, 0.311, 0);
    disc(mount, s * 0.23, 0.138, 0.044, 0.097, 0.018, trim, 16).rotation.y = PI * 0.5;
    for (let j = 0; j < 5; j++)
      disc(
        mount,
        s * 0.24,
        0.141 + 0.069 * cos((j * 2 * PI) / 5),
        0.044 + 0.069 * sin((j * 2 * PI) / 5),
        0.023,
        0.022,
        steel,
      ).rotation.y = PI * 0.5;
  }
  for (let j = 0; j < 8; j++)
    box(
      mount,
      0.247 - j * 0.009,
      0.232 - j * 0.009,
      0.023,
      j % 2 ? steel : flat(0x615048),
      0,
      0.044 + j * 0.004,
      -0.131 - j * 0.018,
    );
  for (const [r, d, depth, m] of [
    [0.083, -0.274, 0.062, trim],
    [0.069, -0.302, 0.024, steel],
    [0.061, -0.321, 0.023, trim],
    [0.044, -0.336, 0.017, flat(0x3a7492)],
  ])
    disc(mount, 0, 0.157, d, r, depth, m);
  plaque(mount, 0, 0.211, 0.135, 0.282, 0.114, 'IRIS', 0, '#354044');
  box(mount, 0.214, 0.039, 0.011, iron(), 0, 0.051, 0.14);
  const paper = at(x, H + 0.551, z + 0.152, 0, a.live);
  paper.rotation.x = 0.456;
  face(paper, 0, -0.046, 0, 0.218, 0.088, firstPrint());
  a.block(x, z, 0.549, 0.617, H + 0.81, H);
  join(mount);
  a.on(() => {
    paper.visible = !a.s.found;
  });
  a.mount = mount;
  a.action(
    x,
    H + 0.571,
    z + 0.167,
    () => a.cameraLabel?.(),
    () => a.handle(),
    { radius: 1.262, priority: 0.416, lip: 0.455 },
  );
}
export function photographs(a) {
  bench(a);
  cameraBox(a);
}

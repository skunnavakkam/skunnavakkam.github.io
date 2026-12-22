// Number 18. All of the objects in the two prints have their actual
// street locations. Monday's decorations have since come down.
import { at, box, cyl, mat, flat, T, canvasTex, mesh, rod, badge, placard, serif } from './street-craft.js';

const { PI, cos, sin } = Math;
const bottom = 0.512;
export const stereo = {
  eye: [8.723, 0.674, 35.822],
  az: 7,
  up: 52.6,
  fov: 31,
  gap: 0.198,
  tin: [9.164, 4.573, 33.351],
  flower: [8.042, 4.568, 33.207],
  star: [7.637, 7.33, 32.492],
};
const painted = (w, h, draw) =>
  new T.MeshBasicMaterial({
    map: canvasTex(w, h, draw),
    alphaTest: 0.47,
    side: T.DoubleSide,
    color: 0xffe5c5,
    toneMapped: false,
  });
export function tin(g) {
  const path = (d) => new Path2D(d);
  const orange = path(
    'M95 102 L84 53 134 83 Q158 75 180 86 L205 63 202 127 Q227 154 295 148 C378 141 416 154 474 134 Q537 117 573 155 C625 165 653 118 689 119 Q719 117 732 144 C744 174 722 180 707 158 C689 138 653 201 586 197 C627 248 680 205 692 240 Q698 255 681 257 Q665 252 632 267 Q594 289 538 230 Q485 221 432 231 L540 277 Q553 285 540 299 L519 300 Q433 278 400 262 Q389 250 397 227 Q328 263 234 223 L161 247 78 314 Q52 316 62 294 Q126 219 180 210 Q134 196 71 246 Q20 263 22 243 Q23 228 66 217 Q110 182 139 179 Q96 177 79 148 L58 131 85 113 Z',
  );
  g.strokeStyle = '#6a3822';
  g.lineWidth = 10;
  g.stroke(orange);
  g.fillStyle = '#df843b';
  g.fill(orange);
  g.save();
  g.clip(orange);
  g.fillStyle = '#fff4d5';
  g.fill(path('M55 125 Q117 120 123 149 Q179 175 236 148 L236 219 77 352 -2 319 6 136 Z'));
  g.fillRect(652, 224, 68, 70);
  g.fillRect(502, 267, 49, 63);
  g.fillStyle = '#8d4327';
  for (const x of [226, 275, 320, 367, 431, 469, 506, 546, 596, 635, 675])
    g.fill(path('M' + x + ' 100 q-6 81 24 102 l8 -100 Z'));
  g.restore();
  g.fillStyle = '#ffc77d';
  g.fill(path('M96 71 L126 98 109 107 Z'));
  g.fillStyle = '#241f19';
  g.beginPath();
  g.arc(105, 121, 8, 0, PI * 2);
  g.fill();
  g.fillRect(61, 130, 15, 9);
  g.strokeStyle = '#155f63';
  g.lineWidth = 19;
  g.beginPath();
  g.moveTo(193, 121);
  g.quadraticCurveTo(221, 173, 160, 188);
  g.stroke();
  g.beginPath();
  g.arc(173, 208, 17, 0, PI * 2);
  g.fillStyle = '#f9bb45';
  g.lineWidth = 5;
  g.strokeStyle = '#6b3917';
  g.fill();
  g.stroke();
  g.fillStyle = '#462619';
  g.fillRect(158, 207, 29, 5);
}
function moon(g, w, h) {
  g.translate(w / 2, h / 2);
  for (let i = 0; i < 5; i++) {
    g.rotate(0.4 * PI);
    const path = new Path2D('M0 0 Q-95 -113 -23 -146 Q-18 -164 0 -165 Q89 -127 29 -30 Z');
    g.fillStyle = '#fff9ef';
    g.fill(path);
    g.lineWidth = 7;
    g.strokeStyle = '#8c6241';
    g.stroke(path);
    g.beginPath();
    g.moveTo(0, -42);
    g.lineTo(6, -107);
    g.lineTo(-6, -43);
    g.fillStyle = '#e19b46';
    g.fill();
  }
  g.beginPath();
  g.arc(0, 0, 35, 0, 2 * PI);
  g.fillStyle = '#753e22';
  g.fill();
  g.beginPath();
  g.arc(0, 0, 27, 0, 2 * PI);
  g.fillStyle = '#efb72c';
  g.fill();
  g.fillStyle = '#583528';
  g.fillRect(-12, -12, 25, 25);
}
function star(g) {
  const p = new Path2D('M180 20 L222 127 346 142 249 215 280 330 180 265 80 330 111 215 14 142 138 127 Z');
  g.fillStyle = '#ac361e';
  g.fill(p);
  g.strokeStyle = '#452c1f';
  g.lineWidth = 12;
  g.stroke(p);
  g.translate(180, 180);
  g.scale(0.61, 0.61);
  g.translate(-180, -180);
  g.fillStyle = '#ffdc90';
  g.fill(p);
  g.lineWidth = 8;
  g.stroke(p);
  g.beginPath();
  g.arc(180, 199, 28, 0, 2 * PI);
  g.fillStyle = '#592919';
  g.fill();
}
let amber, white, red;
function dye() {
  amber ??= painted(756, 362, tin);
  white ??= painted(360, 360, moon);
  red ??= painted(360, 360, star);
}
export function photograph(g) {
  dye();
  const props = at(0, 0, 0, 0, g);
  for (const [where, m, w, h, tilt] of [
    [stereo.tin, amber, 0.232, 0.111, 0.246],
    [stereo.flower, white, 0.182, 0.182, -0.32],
    [stereo.star, red, 0.34, 0.34, 0.24],
  ]) {
    const [x, y, z] = where;
    const item = badge(props, x, y, z, w, h, m);
    item.lookAt(new T.Vector3(...stereo.eye));
    item.rotateZ(tilt);
    if (m !== amber) rod(props, [x, y + h * 0.32, z], [x - 0.044, y + 3.76, z], 0.0017, flat(0x665545));
  }
  return props;
}
function darkslide(b) {
  // A re-purposed wood stereoscope on the bench. The two print holders
  // move independently, with a rack and pinion on the near edge.
  const mount = at(4.668, 0.969, 38.605, PI + 0.209, b.fixed);
  const walnut = mat('cedar', 0x85523c),
    brass = b.gold,
    black = b.iron;
  box(mount, 0.592, 0.027, 0.298, walnut, 0, 0, 0);
  box(mount, 0.586, 0.037, 0.058, black, 0, 0.025, 0.118);
  box(mount, 0.544, 0.018, 0.018, brass, 0, 0.044, 0.134);
  for (let j = -18; j <= 18; j++) box(mount, 0.004, 0.013, 0.016, black, j * 0.014, 0.047, 0.138);
  box(mount, 0.061, 0.023, 0.036, brass, -0.113, 0.061, 0.14);
  const eye = at(0, 0.159, -0.09, 0, mount);
  eye.rotation.x = -0.22;
  box(eye, 0.503, 0.28, 0.014, black, 0, -0.131, -0.011);
  const view = placard(363, 237, (g, w, h) => {
    g.fillStyle = '#fff0c4';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#694030';
    g.fillRect(7, 7, w - 14, h - 14);
    g.fillStyle = '#e5d7af';
    g.fillRect(9, 9, w - 18, h - 18);
    serif(g, 'THE LANTERNS', w / 2, 64, 34, w - 38, '#2c3639');
    serif(g, 'L   +   R', w / 2, 133, 55, w - 30, '#af4d20');
    serif(g, 'Nº  18   ·   Monday', w / 2, 189, 26, w - 50, '#2c3639');
  });
  badge(eye, 0, 0.009, 0.006, 0.417, 0.247, view);
  for (const s of [-1, 1]) {
    box(eye, 0.025, 0.292, 0.05, brass, s * 0.24, -0.137, 0);
    rod(eye, [s * 0.263, -0.114, 0], [s * 0.263, 0.012, 0], 0.015, black);
    cyl(mount, 0.041, 0.038, 0.031, brass, 0.241, 0.056, s * 0.087, 16);
    cyl(mount, 0.031, 0.03, 0.036, black, 0.241, 0.063, s * 0.087, 16);
  }
  b.hit(4.34, 38.437, 4.991, 38.761, 1.295, 0.952);
}
export function cameraHouse(b) {
  dye();
  const { fixed: g, gold, iron } = b;
  darkslide(b);
  const [x, y, z] = stereo.eye,
    ground = 0.189;
  for (let j = 0; j < 3; j++) {
    const angle = j * 0.667 * PI;
    const a = [x + 0.162 * sin(angle), ground, z + 0.116 * cos(angle)];
    rod(g, a, [x, y - 0.127, z], 0.013, b.wood, true);
    cyl(g, 0.018, 0.011, 0.036, iron, ...a);
  }
  cyl(g, 0.058, 0.039, 0.043, gold, x, y - 0.167, z, 18);
  b.hit(x - 0.162, z - 0.111, x + 0.149, z + 0.107, y + 0.166, ground);
  const f = at(x, y, z, (-stereo.az * PI) / 180, g);
  const camera = at(0, 0, 0, 0, f);
  camera.rotation.x = (stereo.up * PI) / 180;
  const dark = mat('cedar', 0x492317);
  box(camera, 0.357, 0.207, 0.157, dark, 0, -0.103, 0.008);
  for (const side of [-1, 1]) {
    box(camera, 0.366, 0.215, 0.013, iron, 0, -0.108, side * 0.083);
    box(camera, 0.369, 0.005, 0.025, gold, 0, 0.093, side * 0.063);
    const lens = at(side * stereo.gap * 0.5, 0, -0.104, 0, camera);
    lens.rotation.x = -PI * 0.5;
    cyl(lens, 0.074, 0.082, 0.064, iron, 0, -0.018, 0, 24);
    cyl(lens, 0.069, 0.073, 0.013, gold, 0, 0.045, 0, 24);
    cyl(lens, 0.061, 0.061, 0.011, iron, 0, 0.057, 0, 24);
    cyl(lens, 0.052, 0.055, 0.003, flat(0x294252, { metalness: 0.39, roughness: 0.14 }), 0, 0.068, 0, 24);
    cyl(camera, 0.024, 0.026, 0.032, gold, side * 0.119, 0.099, 0);
  }
  cyl(camera, 0.013, 0.015, 0.014, iron, 0.117, 0.132, 0);
  box(camera, 0.063, 0.028, 0.029, gold, 0, -0.011, -0.105);
  box(camera, 0.061, 0.058, 0.029, iron, 0, -0.031, 0.104);
  b.spot(x, ground, z, 0.385, 0.304);
  // Three messages. A spent paper flower is left on the stoop every morning.
  for (let j = 0; j < 3; j++) {
    const petal = at(7.449 + 0.104 * j, bottom + 0.008 + j * 0.003, 38.638 + sin(j * 2.21) * 0.072, 0.732 * j, g);
    const rad = 0.157 - 0.009 * j;
    rod(petal, [0, 0.003, 0], [0.013, 0.004, -0.221], 0.004, mat('cedar', 0x705422));
    badge(petal, 0, 0.008, 0, rad, rad, white).rotation.x = -PI / 2;
  }
  const loose = at(5.738, bottom + 0.014, 38.662, 0.151, g);
  box(loose, 0.334, 0.04, 0.227, mat('cedar', 0x964527), 0, 0, 0);
  box(loose, 0.346, 0.054, 0.235, b.paper, 0, 0.022, 0);
  badge(loose, 0, 0.081, 0, 0.15, 0.15, red).rotation.x = -PI / 2;
  // The crop is also visible in the street once the folded tin comes down.
  const reveal = at(8.842, 0.117, 33.144, 0.071, b.group);
  const tag = badge(reveal, 0, 0, 0, 0.232, 0.111, amber);
  tag.rotation.x = -1.362;
  box(reveal, 0.073, 0.026, 0.064, b.gold, 0, -0.034, 0.014);
  const loop = mesh(reveal, new T.TorusGeometry(0.039, 0.0035, 6, 24), b.gold, 0.03, -0.024, -0.062);
  loop.rotation.x = 1.55;
  return reveal;
}

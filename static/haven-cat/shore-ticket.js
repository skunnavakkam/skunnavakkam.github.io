import { at, flat, box, mat, arc, egg, brass, paint, face, shade, haze, join, plaque } from './shore-art.js';
import { stop } from './shore-coast.js';
const { PI, sin } = Math;
function ticket(c, w, h) {
  const sea = c.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, '#8cc5cd');
  sea.addColorStop(0.48, '#ffddaa');
  sea.addColorStop(0.56, '#638f93');
  sea.addColorStop(1, '#175169');
  c.fillStyle = sea;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffefd0';
  c.beginPath();
  c.arc(103, 95, 51, 0, 2 * PI);
  c.fill();
  c.fillStyle = '#36525b';
  c.beginPath();
  c.moveTo(0, 124);
  c.lineTo(89, 107);
  c.lineTo(229, 137);
  c.lineTo(0, 152);
  c.fill();
  c.fillStyle = '#af4934';
  c.fillRect(65, 52, 33, 64);
  c.fillRect(59, 39, 45, 15);
  c.fillStyle = '#fff4cf';
  c.fillRect(65, 69, 33, 23);
  c.fillRect(65, 22, 33, 16);
  c.fillStyle = '#263d51';
  c.fillRect(76, 17, 9, 22);
  c.fillRect(57, 14, 48, 8);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? '#fbb57d' : '#7eaca5';
    c.fillRect(80 + sin(i * 31) * 31, 129 + i * 5, 37 + 31 * sin(i * 0.92), 2);
  }
  c.fillStyle = '#1c3a48';
  c.font = 'bold 41px Georgia, serif';
  c.fillText('APRICOT', 149, 66);
  c.font = 'bold 50px Georgia, serif';
  c.fillText('PIER', 174, 110);
  c.font = 'bold 22px sans-serif';
  c.fillStyle = '#ffe4b0';
  c.fillText('S A T U R D A Y', 175, 161);
  c.lineWidth = 5;
  c.strokeStyle = '#ffeeb9';
  c.strokeRect(3, 3, w - 6, h - 6);
}
export function picnic(g, x, y, z, dir = 0) {
  const a = at(x, y, z, dir, g);
  const cane = mat('cane', 0xebbd83);
  const trim = flat(0x835130),
    edge = mat('oak', 0xd49a57);
  box(a, 0.651, 0.288, 0.425, cane, 0, 0.018, 0, 0.32);
  for (let i = 0; i < 3; i++) box(a, 0.68, 0.021, 0.455, edge, 0, [0.005, 0.252, 0.296][i], 0);
  box(a, 0.637, 0.028, 0.407, mat('sail', 0xb84d34), 0, 0.307, 0, 0.44);
  for (const sign of [-1, 1]) {
    box(a, 0.077, 0.334, 0.463, trim, sign * 0.209, 0.004, 0);
    for (const side of [-1, 1]) {
      box(a, 0.061, 0.048, 0.018, brass(), sign * 0.209, 0.211, side * 0.235);
      box(a, 0.041, 0.029, 0.023, trim, sign * 0.209, 0.221, side * 0.237);
      for (let i = 0; i < 3; i++)
        egg(a, sign * 0.209, 0.057 + 0.041 * i, side * 0.235, 0.007, 0.007, 0.004, brass());
    }
    box(a, 0.042, 0.307, 0.433, edge, sign * 0.286, 0.012, 0);
    arc(
      a,
      [
        [sign * 0.289, 0.281, 0.181],
        [sign * 0.312, 0.49, 0.145],
        [sign * 0.302, 0.543, 0],
        [sign * 0.294, 0.48, -0.162],
        [sign * 0.275, 0.273, -0.179],
      ],
      0.017,
      edge,
    );
  }
  arc(
    a,
    [
      [-0.202, 0.318, 0],
      [-0.151, 0.455, 0],
      [0.008, 0.463, 0],
      [0.164, 0.451, 0],
      [0.201, 0.327, 0],
    ],
    0.021,
    trim,
  );
  const badge = at(0, 0.126, 0.235, -0.032, a);
  badge.rotation.z = 0.079;
  box(badge, 0.31, 0.167, 0.011, flat(0xf8e6b7), 0, -0.083, 0);
  plaque(badge, 0, 0, 0.006, 0.296, 0.144, 'School', 0, '#fff0c5', '#984222');
  shade(a, 0, 0, 0, 1.074, 0.801);
  return a;
}
export function invitation(ctx) {
  const g = at(stop[0], 0.003, stop[1], -1.24, ctx.group);
  const still = at(0, 0, 0, 0, g);
  picnic(still, 0, 0, 0);
  const parcel = at(-0.474, 0, 0.061, 0.17, still);
  box(parcel, 0.227, 0.176, 0.254, mat('linen', 0x469394), 0, 0, 0, 0.31);
  box(parcel, 0.234, 0.182, 0.031, mat('linen', 0xffda95), 0, 0, 0);
  box(parcel, 0.029, 0.186, 0.258, mat('linen', 0xffda95), 0, 0, 0);
  shade(parcel, 0, 0, 0, 0.441, 0.458);
  const board = at(0.118, 0.712, -0.429, 0, still);
  box(board, 0.054, 0.964, 0.056, mat('oak'), 0, -0.712, 0);
  box(board, 0.782, 0.32, 0.044, mat('oak', 0xe4b451), 0, -0.126, 0.031);
  face(board, 0, 0.039, 0.056, 0.736, 0.274, paint('schoolticket', 368, 192, ticket, 0.41));
  const back = at(0, 0, 0, PI, board);
  plaque(back, 0, 0.047, 0.036, 0.704, 0.226, 'East Bay');
  join(still);
  const print = at(0.102, 0.346, 0.133, 0.21, g);
  print.rotation.x = -1.39;
  box(print, 0.253, 0.144, 0.008, flat(0xffebbe), 0, -0.072, 0);
  const photo = plaque(print, 0, 0, 0.005, 0.231, 0.119, 'One way', 0, '#f9e5b3', '#35647a');
  const original = photo.material;
  const spark = haze(g, 0, 0.147, 0.258, 0.374);
  return {
    update() {
      spark.visible = false;
      g.visible = ctx.P.pos.x > 6 && ctx.P.pos.x < 48 && Math.abs(ctx.P.pos.z - stop[1]) < 24;
    },
    highlight(t) {
      spark.visible = true;
      spark.material.opacity = 0.223 + 0.043 * sin(2.24 * t);
    },
    reset() {
      photo.material = original;
    },
    picture(m) {
      photo.material = m;
    },
  };
}

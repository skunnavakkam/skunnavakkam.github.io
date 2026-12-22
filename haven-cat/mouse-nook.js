import {
  T,
  place,
  wood,
  metal,
  wire,
  flat,
  egg,
  thimble,
  glow,
  book,
  brass,
  box,
  mat,
  cyl,
  disk,
  spool,
  shadow,
  sin,
  cos,
  abs,
  label,
} from './mouse-craft.js';
import { houseMouse } from './house-mouse.js';
export const mum = 1.482,
  warm = 28.304;
function china(g, x, y, z, color) {
  const cup = place(g, x, y, z);
  const paint = flat(color, { roughness: 0.26 });
  cyl(cup, 0.016, 0.011, 0.022, paint, 0, 0, 0, 18);
  cyl(cup, 0.0154, 0.0154, 0.001, brass(), 0, 0.022, 0, 18);
  cyl(cup, 0.0134, 0.013, 0.0012, flat(0x482812), 0, 0.022, 0, 18);
  wire(
    cup,
    [
      [0.011, 0.002, 0],
      [0.022, 0.005, 0],
      [0.022, 0.018, 0],
      [0.014, 0.018, 0],
    ],
    0.0022,
    paint,
  );
}
function round(g, x, y, z, r, h, m) {
  cyl(g, r, r, h, m, x, y, z, 24);
  for (const s of [-1, 1])
    cyl(g, r + 0.0016, r + 0.0016, 0.0024, brass(), x, y + (h - 0.0024) * (0.5 + s * 0.48), z, 24);
}
export function breakfast(a) {
  const g = a.group(mum);
  // A matchbox, a jar of jam and a chequered drying towel.
  const red = mat('plaid', 0xc44c3d);
  const green = mat('linen', 0x3a7466);
  box(g, 0.223, 0.179, 0.048, wood(), 0.196, 0.003, -0.084, 0.178);
  box(g, 0.229, 0.011, 0.076, wood(0xdca563), 0.196, 0.18, -0.07, 0.247);
  for (const s of [-1, 1]) {
    box(g, 0.097, 0.14, 0.012, green, 0.196 + s * 0.052, 0.024, -0.056, 0.09);
    box(g, 0.074, 0.106, 0.005, mat('linen', 0x528b7c), 0.196 + s * 0.052, 0.041, -0.048, 0.131);
    egg(g, brass(), 0.196 + s * 0.021, 0.105, -0.042, 0.005);
  }
  for (const i of [-1, 0, 1]) {
    round(
      g,
      0.188 + i * 0.057,
      0.192,
      -0.071,
      0.021,
      0.052,
      flat([0xa34628, 0x75907c, 0xcc9444][i + 1], { roughness: 0.26 }),
    );
    disk(g, 0.011, 0.004, flat(0xeedbb4), 0.188 + i * 0.057, 0.222, -0.051);
  }
  box(g, 0.072, 0.086, 0.01, red, 0.123, 0.109, -0.026, 0.068);
  const stool = thimble(g, -0.167, 0.002, 0.023);
  china(g, -0.167, 0.045, 0.023, 0xffedde);
  shadow(g, -0.167, 0.001, 0.023, 0.116, 0.096);
  label(g, 0.113, 0.311, -0.047, 'TOAST', 0.149, 0.051, '#856044', '#ffe299', 1);
  const adult = houseMouse(1);
  g.add(adult.group);
  adult.group.position.set(0, 0.003, -0.027);
  adult.group.rotation.y = -0.811;
  const child = houseMouse(2);
  child.group.scale.setScalar(0.57);
  g.add(child.group);
  child.group.position.set(-0.114, 0.003, 0);
  child.group.rotation.y = 0.86;
  shadow(g, 0, 0.001, -0.027, 0.184, 0.092, 0.71);
  a.frame((dt, t, x, dark, r) => {
    child.group.visible = r.home;
    if (abs(x - mum) > 2) return;
    if (child.group.visible) child.scurry(dt, 0, 0, 0);
    adult.group.rotation.y += (Math.atan2(x - mum, 0.061) - adult.group.rotation.y) * (1 - Math.exp(-5 * dt));
    adult.scurry(dt, 0, 0, 0);
  });
  const nook = a.group(warm);
  box(nook, 0.527, 0.148, 0.064, mat('plaid', 0xa14334), 0, 0.417, -0.091, 0.075);
  for (const s of [-1, 1]) box(nook, 0.123, 0.056, 0.142, mat('wool', 0xe1a174), s * 0.164, 0.41, -0.021, 0.074);
  for (let j = 0; j < 3; j++)
    book(nook, 0.252, 0.412 + j * 0.025, 0.03, 0.155, 0.085, 0.024, [0x4c5e63, 0xb75128, 0xd4ae74][j]);
  china(nook, 0.253, 0.489, 0.024, 0x70b18c);
}

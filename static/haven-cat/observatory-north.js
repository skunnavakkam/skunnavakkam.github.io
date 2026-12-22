import {
  T,
  at,
  mesh,
  egg,
  brass,
  old,
  dark,
  box,
  steel,
  mat,
  flat,
  rod,
  arc,
  hoop,
  tube,
  cyl,
  shade,
  plaque,
  wheel,
  halo,
  die,
  disc,
  jade,
  weld,
  rng,
} from './observatory-art.js';
import { tau, wrap } from './observatory-plan.js';
const { PI, cos, sin, hypot } = Math;
const x = 14.918,
  z = -13.393,
  height = 1.637;
export const north = 1;
export const aim = [0.5726, 0.7471];
export const locked = (s) =>
  s.shutter && s.slit === north && hypot(s.altitude - aim[1], s.heading - aim[0]) < 0.0231;
function direction(h, t, r) {
  const d = r * cos(t);
  return [sin(h) * d, sin(t) * r, -cos(h) * d];
}
function enclosure(a) {
  const g = at(x, 0, z, 0, a.fixed);
  cyl(g, 4.469, 4.484, 0.094, mat('cedar', 0xaf9d83), 0, -0.09, 0, 54);
  const radius = 4.176;
  for (let j = 2; j <= 30; j++) {
    const t = (j * tau) / 32;
    const slice = at(0, 0, 0, t, g);
    box(slice, 0.849, 2.408, 0.188, mat('stucco', 0xb1d1cf), 0, 0, radius, 1.395);
    box(slice, 0.862, 0.618, 0.271, steel(), 0, 0, radius);
    box(slice, 0.876, 0.048, 0.285, brass(), 0, 0.613, radius);
    box(slice, 0.876, 0.148, 0.257, old(), 0, 2.261, radius);
    if (j % 2 === 0) box(slice, 0.064, 2.278, 0.276, dark(), 0, 0, radius);
    const cx = x + sin(t) * radius,
      cz = z + cos(t) * radius;
    for (const side of [-1, 1]) a.round(cx + side * cos(t) * 0.211, cz - side * sin(t) * 0.211, 0.224, 2.425);
  }
  const ledge = { map: true };
  for (const s of [-1, 1]) {
    const p = s * 1.234;
    box(g, 0.193, 2.45, 0.277, dark(), p, 0, 4.012);
    box(g, 0.074, 2.281, 0.311, brass(), p, 0.085, 4.016);
    a.block(x + p, z + 4.01, 0.173, 0.311, 2.461);
  }
  box(g, 2.657, 0.315, 0.264, steel(), 0, 2.127, 4.021);
  a.block(x, z + 4.027, 2.644, 0.261, 2.446, 2.112, ledge);
  plaque(g, 'TRANSIT', 0, 2.284, 4.161, 1.799, 0.278);
  const pivot = at(x, 2.399, z, 0, a.live);
  const width = 0.501;
  const metal = mat('slate', 0x376172, { side: T.DoubleSide });
  const cut = new T.SphereGeometry(4.213, 68, 22, PI / 2 + width, tau - 2 * width, 0, PI / 2);
  const uv = cut.attributes.uv;
  for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 11, uv.getY(j) * 4);
  mesh(pivot, cut, metal);
  hoop(pivot, 0, 0, 0, 4.176, 0.087, brass(), true, 64);
  for (let j = 0; j < 19; j++) {
    const angle = width + ((tau - 2 * width) * j) / 18;
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const elev = (k * PI) / 32,
        r = cos(elev) * 4.2;
      pts.push([sin(angle) * r, sin(elev) * 4.223, cos(angle) * r]);
    }
    arc(pivot, pts, j === 0 || j === 18 ? 0.077 : 0.048, j === 0 || j === 18 ? brass() : steel(), 16);
  }
  weld(pivot);
  const door = at(x, 2.407, z, 0, a.live);
  const shutter = mesh(
    door,
    new T.SphereGeometry(4.142, 18, 20, PI / 2 - width - 0.012, 2 * width + 0.024, 0, PI / 2),
    mat('slate', 0x325964, { side: T.DoubleSide }),
  );
  shutter.receiveShadow = true;
  for (const v of [-1, 1]) {
    const s = at(0, 0, 0, v * 0.476, door);
    const path = [];
    for (let j = 0; j <= 15; j++) path.push([0, sin((j * PI) / 30) * 4.134, cos((j * PI) / 30) * 4.134]);
    arc(s, path, 0.023, brass(), 15);
  }
  a.animate((dt, t, start) => {
    const turn = PI - (a.s.slit * PI) / 6;
    pivot.rotation.y = start
      ? turn
      : pivot.rotation.y + wrap(turn - pivot.rotation.y) * (1 - Math.exp(-dt * 4.346));
    const target = turn + (a.s.shutter ? -1.079 : 0);
    door.rotation.y = start
      ? target
      : door.rotation.y + wrap(target - door.rotation.y) * (1 - Math.exp(-dt * 5.294));
  });
  const wheelbox = at(17.593, 0, -14.256, -PI / 2, a.fixed);
  cyl(wheelbox, 0.17, 0.312, 0.437, steel(), 0, 0, 0, 16);
  box(wheelbox, 0.644, 0.479, 0.193, old(), 0, 0.398, 0);
  wheel(wheelbox, 0, 0.652, 0.117, 0.217);
  plaque(wheelbox, 'SHELL', 0, 0.347, 0.225, 0.43, 0.151);
  a.round(17.593, -14.256, 0.292, 0.899);
  const brassTrack = at(12.381, 0, -14.331, 0, a.fixed);
  box(brassTrack, 0.964, 1.325, 0.411, mat('oak', 0xb17f53), 0, 0, 0);
  plaque(brassTrack, '02', 0, 1.094, 0.226, 0.511, 0.238);
  disc(brassTrack, 0, 0.682, 0.223, 0.21, 0.067, steel());
  pinHour(brassTrack, 0, 0.683, 0.261);
  const pointer = at(12.381, 0.679, -14.051, 0, a.live);
  box(pointer, 0.029, 0.171, 0.018, brass(), 0, 0, 0);
  a.animate((dt, t) => {
    pointer.rotation.z = -t * 0.511;
  });
  a.block(12.381, -14.331, 0.964, 0.411, 1.325);
  function pinHour(g, x, y, z) {
    for (let i = 0; i < 12; i++) {
      const b = (i * tau) / 12;
      disc(g, x + 0.17 * sin(b), y + 0.17 * cos(b), z, 0.009, 0.015, brass(), 8);
    }
  }
  a.lamp(x, 2.813, z + 2.381, 5.369, 6.115, 0xffcd8c);
  a.lamp(x - 2.127, 1.635, z - 1.991, 2.528, 4.518, 0x7aaeff);
}
function instrument(a) {
  const g = at(x, 0, z, 0, a.fixed);
  shade(g, 0, 0.017, 0, 3.234, 3.217);
  for (let j = 0; j < 3; j++) {
    const s = at(0, 0, 0, PI / 3 + (j * tau) / 3, g);
    tube(s, [0, 0.042, 0.763], [0, 0.883, 0.169], 0.095, 0.061, old());
    rod(s, [0, 0.344, 0.57], [0, 0.345, 0.06], 0.031, brass());
    cyl(s, 0.139, 0.152, 0.094, steel(), 0, 0, 0.778, 14);
  }
  cyl(g, 0.211, 0.276, 0.391, steel(), 0, 0.798, 0, 24);
  cyl(g, 0.316, 0.331, 0.119, brass(), 0, 1.061, 0, 34);
  const az = at(x, height, z, 0, a.live);
  for (const s of [-1, 1]) {
    const support = at(0.321 * s, -0.505, 0, 0, az);
    box(support, 0.113, 0.531, 0.163, old(), 0, 0, 0);
    tube(support, [s * 0.129, 0.501, 0], [-s * 0.178, 0.501, 0], 0.121, 0.138, steel());
    tube(support, [s * 0.173, 0.501, 0], [s * 0.132, 0.501, 0], 0.069, 0.072, brass());
  }
  weld(az);
  const scope = at(0, 0, 0, 0, az);
  tube(scope, [0, 0, -0.672], [0, 0, 1.218], 0.114, 0.177, flat(0xedc88d));
  for (const [p, r] of [
    [-0.636, 0.129],
    [-0.367, 0.148],
    [0, 0.171],
    [0.876, 0.199],
    [1.182, 0.201],
  ])
    disc(scope, 0, 0, p, r, 0.094, p < 0 ? old() : steel(), 22);
  disc(scope, 0, 0, 1.246, 0.169, 0.044, dark());
  disc(scope, 0, 0, 1.273, 0.154, 0.025, jade());
  tube(scope, [0, 0, -0.668], [0, 0, -0.913], 0.054, 0.039, dark());
  disc(scope, 0, 0, -0.915, 0.067, 0.055, old());
  weld(scope);
  const sight = at(0, 0, 1.814, 0, scope);
  const faded = die(0xecc887, { fog: false, toneMapped: false });
  hoop(sight, 0, 0, 0, 0.116, 0.00092, faded, false, 54);
  hoop(sight, 0, 0, 0, 0.0104, 0.00045, faded, false, 22);
  for (let j = 0; j < 4; j++) {
    const arm = at(0, 0, 0, 0, sight);
    arm.rotation.z = (PI * j) / 2;
    box(arm, 0.00081, 0.096, 0.0011, faded, 0, 0.018, 0);
  }
  weld(sight);
  const controller = at(x, 0, z + 1.539, 0, a.fixed);
  cyl(controller, 0.221, 0.269, 0.489, old(), 0, 0, 0, 12);
  box(controller, 0.572, 0.157, 0.421, steel(), 0, 0.489, 0);
  for (const s of [-1, 1]) wheel(controller, s * 0.138, 0.611, 0.217, 0.109);
  a.round(x, z, 0.767, 1.426);
  a.block(x, z + 1.539, 0.527, 0.443, 0.718);
  a.animate(() => {
    sight.visible = a.device?.kind === 'scope';
    az.rotation.y = PI - a.s.heading;
    scope.rotation.x = -a.s.altitude;
  });
  a.props.telescope = () => {
    const [u, h, v] = direction(a.s.heading, a.s.altitude, 1);
    const eye = [x + 1.341 * u, z + 1.341 * v, height + 1.341 * h];
    return a.sight(eye, [eye[0] + u, eye[1] + v, eye[2] + h], 38, 36);
  };
}
function night(a) {
  const g = at(x, height, z, 0, a.live);
  const random = rng(511);
  const pale = die(0xf1ffff, { fog: false, toneMapped: false }),
    yellow = die(0xffbd58, { fog: false, toneMapped: false });
  const sky = [];
  function star(yaw, angle, size, warm = false, bright = false) {
    const p = direction(yaw, angle, 42);
    const item = egg(g, ...p, size, size, size, warm ? yellow : pale, 8);
    item.castShadow = false;
    item.receiveShadow = false;
    if (bright) {
      const glow = halo(g, ...p, size * 11, warm ? 0xffbf62 : 0x86d5ff, 0.56);
      glow.material.fog = false;
    }
    sky.push(item);
  }
  for (let i = 0; i < 491; i++)
    star(-0.193 + random() * 1.61, 0.188 + random() * 1.006, 0.019 + 0.074 * random() ** 4);
  const [u, v] = aim;
  for (let j = 0; j < 5; j++) {
    const t = (tau * j) / 5;
    star(u + sin(t) * 0.128, v + cos(t) * 0.084, 0.173, false, true);
  }
  star(u, v, 0.202, true, true);
  for (const base of [0.222, 0.85])
    for (let j = 0; j < 4; j++) {
      const t = (tau * j) / 4;
      star(base + sin(t) * 0.091, v - 0.192 + cos(t) * 0.061, 0.111, j === 1, true);
    }
  a.animate(() => {
    g.visible = a.night || a.device?.kind === 'scope';
  });
  return sky;
}
export function northDome(a) {
  enclosure(a);
  instrument(a);
  night(a);
}

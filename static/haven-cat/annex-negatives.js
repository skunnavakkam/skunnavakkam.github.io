import {
  T,
  at,
  box,
  cyl,
  mat,
  flat,
  brass,
  copper,
  oak,
  trim,
  pale,
  luminous,
  ring,
  disc,
  post,
  lantern,
  haze,
  scroll,
  cabinet,
  sideTable,
  rack,
  easel,
  face,
} from './annex-art.js';
import { canvasTex } from './engine.js';
import { lever } from './annex-rooms.js';
import { expose, clearGlass, stuck } from './annex-machines.js';

const { PI, sin, cos } = Math;
let album;
// A little cut-paper family portrait. Three colour separations are projected
// from the same contact print. Register the glass by lining up the ink.
function familyPrint() {
  return (album ??= canvasTex(640, 640, (c) => {
    const paper = '#f5dfae',
      ink = '#162325';
    const circle = (x, y, r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.fill();
    };
    const oval = (x, y, w, h, angle, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, w, h, angle, 0, PI * 2);
      c.fill();
    };
    const stroke = (p, col, width) => {
      c.strokeStyle = col;
      c.lineWidth = width;
      c.stroke(new Path2D(p));
    };
    const silhouette = (p, col) => {
      c.fillStyle = col;
      c.fill(new Path2D(p));
    };
    c.clearRect(0, 0, 640, 640);
    for (const [i, tint] of [ink, paper, ink, paper, ink].entries())
      circle(320, 320, 318 - [0, 5, 9, 19, 22][i], tint);
    c.beginPath();
    c.arc(320, 320, 289, 0, 2 * PI);
    c.clip();
    const sky = c.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#305556');
    sky.addColorStop(0.68, '#d2bb8c');
    sky.addColorStop(1, '#d87032');
    c.fillStyle = sky;
    c.fillRect(0, 0, 640, 640);
    for (let i = 0; i < 127; i++) {
      const u = (23.18 * i) % 631,
        v = 84 + ((i * i * 14.127) % 273);
      circle(u, v, 0.861 + (i % 6) * 0.27, paper);
    }
    circle(320, 222, 118, paper);
    for (let i = 0; i < 21; i++) {
      const theta = -PI + (i * PI) / 20;
      const q = 139 + 5 * (i % 3);
      c.strokeStyle = paper;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(320 + 125 * cos(theta), 222 + 125 * sin(theta));
      c.lineTo(320 + q * cos(theta), 222 + q * sin(theta));
      c.stroke();
    }
    c.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      c.save();
      if (i) {
        c.translate(640, 0);
        c.scale(-1, 1);
      }
      stroke('M18,471 C 55,360 127,312 144,108', ink, 7);
      for (let j = 0; j < 7; j++) {
        oval(135 - j * j * 1.37, 125 + j * 36, 43, 13, 1.02 - j * 0.11, ink);
        oval(154 - j * j * 1.37, 130 + j * 36, 34, 12, -1.012 + j * 0.087, ink);
      }
      for (let j = 0; j < 4; j++) {
        const x = 149 + j * 13,
          y = 112 + 37 * j;
        stroke('M' + x + ',' + y + ' l25,-28', paper, 3);
        oval(x + 22, y - 16, 8, 12, 0.496, paper);
      }
      c.restore();
    }
    silhouette('M-20 474 Q90 431 267 462 T690 429 V647 H-20 Z', ink);
    function rat(x, y, scale, mirror, shade) {
      c.save();
      c.translate(x, y);
      c.scale(scale * (mirror ? -1 : 1), scale);
      stroke('M-30 -26 C-98 31 -193 -50 -172 -100 C-149 -151 -94 -95 -134 -80', shade, 8);
      oval(-9, -91, 76, 103, 0.237, shade);
      oval(31, -170, 63, 58, -0.27, shade);
      silhouette('M69 -213 L122 -145 Q98 -126 38 -116 Z', shade);
      oval(0, -224, 27, 31, -0.27, shade);
      oval(4, -222, 17, 21, -0.27, '#ae7148');
      circle(113, -144, 7, ink);
      circle(72, -174, 7, paper);
      circle(76, -173, 3, ink);
      for (let i = 0; i < 3; i++) stroke('M95 -145 L148 ' + (-144 + i * 11), ink, 1.62);
      oval(-19, -11, 59, 13, 0, shade);
      oval(63, -65, 44, 12, -0.62, shade);
      stroke('M-31 -144 Q22 -118 65 -124', paper, 7);
      c.restore();
    }
    rat(238, 468, 1, 0, ink);
    rat(415, 459, 0.616, 1, '#24352e');
    silhouette('M193 321 L218 338 L158 399 L154 367 L137 351 Z', '#bb5b34');
    stroke('M204 326 Q267 357 302 345', '#bd613f', 17);
    c.textAlign = 'center';
    c.fillStyle = paper;
    c.font = 'italic 29px Georgia,serif';
    c.fillText('Fen & her mother', 320, 525);
    stroke('M214 543 H426', paper, 2);
    circle(320, 543, 6, paper);
    // Screen-print flecks are deterministic across the three channels.
    c.globalAlpha = 0.125;
    for (let i = 0; i < 5700; i++) {
      const x = (sin(i * 7.2173) + 1) * 320,
        y = (cos(i * 14.453) + 1) * 320;
      c.fillStyle = i % 2 ? ink : paper;
      c.fillRect(x, y, (i % 3) * 0.86 + 1, 1.53);
    }
  }));
}
export function picture(g, x, y, z, width, yaw = 0) {
  const a = at(x, y, z, yaw, g);
  const map = familyPrint();
  const image = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  disc(a, 0, 0, 0, width * 0.535, 0.114, trim());
  ring(a, 0, 0, 0.065, width * 0.507, width * 0.012, brass());
  face(a, 0, 0, 0.076, width, width, image);
  return a;
}
export function darkroom(r) {
  const g = r.fixed,
    x = 0,
    z = 4.983;
  const scene = at(x, 0, z, PI, g);
  const spin = at(x, 2.02, z - 0.148, PI, r.live);
  disc(scene, 0, 2.02, 0.017, 1.901, 0.192, trim());
  disc(scene, 0, 2.02, 0.103, 1.784, 0.026, flat(0x000000));
  for (let i = 0; i < 24; i++) {
    const t = (2 * PI * i) / 24;
    disc(scene, 1.846 * cos(t), 2.02 + 1.846 * sin(t), 0.132, 0.032, 0.048, brass());
  }
  const channel = [];
  r.block(0, z, 3.742, 0.364, 3.915);
  for (const side of [-1, 1]) {
    box(scene, 0.136, 3.171, 0.169, oak(), side * 1.387, 0.031, -0.108);
    post(scene, side * 2.196, 0, 0, 3.684, 0.118, copper());
    for (let i = 0; i < 17; i++) {
      const u = side * (2.213 + i * 0.221);
      const matFold = mat('linen', i % 2 ? 0x6c1d22 : 0x451728);
      box(
        scene,
        0.246,
        3.692 - (i % 4) * 0.048,
        0.169,
        matFold,
        u,
        0.26 + (i % 4) * 0.047,
        0.108 + 0.09 * sin(i * 1.634),
        1.21,
      );
    }
    const sideShelf = cabinet(g, side * 3.546, 4.256, 2.034, 0.914, 0.705, 0, PI);
    r.block(side * 3.546, 4.256, 2.029, 0.718, 0.914);
    lantern(sideShelf, 0, 0.914, 0, 1.545, 0xff3d23);
    r.light(side * 3.546, 1.244, 3.857, 0xff4429, 8.92, 5.7);
    haze(r.live, side * 3.546, 1.211, 4.24, 2.616, 0xff4221, 0.294);
    for (let j = 0; j < 4; j++) {
      scroll(sideShelf, side * 0.672, 0.944 + j * 0.093, 0, 0.071, 0.547);
    }
  }
  const tints = [0xff0000, 0x00ff00, 0x0000ff];
  for (let i = 0; i < 3; i++) {
    const material = new T.MeshBasicMaterial({
      map: familyPrint(),
      color: tints[i],
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    const sheet = at(0, 0, 0.009 * i, 0, spin);
    const print = face(sheet, 0, 0, 0, 3.153, 3.153, material);
    print.renderOrder = 50 + i;
    const border = [0xff6042, 0x77d497, 0x679fe7][i];
    const rim = 1.594 + i * 0.078;
    ring(sheet, 0, 0, 0.002, rim, 0.019, brass());
    for (let j = 0; j < 6; j++) {
      const a = (j * PI) / 3;
      disc(sheet, rim * sin(a), rim * cos(a), 0.027, 0.038, 0.027, j ? trim() : luminous(border, 0.984));
    }
    channel.push(sheet);
    const u = (1 - i) * 1.895;
    lever(
      r,
      u,
      0.286,
      'Advance the ' + ['red', 'green', 'blue'][i] + ' glass',
      () => r.s.safelight,
      () => {
        r.s.dark = expose(r.s.dark, i);
        if (!clearGlass(r.s.dark)) return r.save();
        r.s.portraits |= 4;
        r.mark('safelight', [
          [
            'A strip of gummed paper',
            'Fen and her mother, in the summer the hotel bought a camera. Printed by Fen.',
          ],
          [
            'A curling signature',
            'A print in every room. Now when you wake up anywhere in the world I can keep you company.',
          ],
        ]);
      },
      { yaw: PI, name: ['Red', 'Green', 'Blue'][i], condition: () => !r.s.safelight },
    );
    ring(g, u, 0.067, 0.286, 0.263, 0.021, luminous(border, 0.571), true);
  }
  r.animate((dt, t, reset) => {
    for (let i = 0; i < 3; i++) {
      const turn = channel[i].rotation;
      const diff = (-PI / 3) * (r.s.dark[i] + stuck[i]) - turn.z;
      turn.z += Math.atan2(sin(diff), cos(diff)) * (reset ? 1 : 1 - Math.exp(-dt * 9.3));
    }
  });
  const sink = sideTable(g, -3.767, -3.43, 3.051, 0.781, 1.131);
  r.block(-3.767, -3.43, 3.044, 1.127, 0.922);
  for (let k = -1; k <= 1; k++) {
    const a = at(k * 0.946, 0.784, 0, 0, sink);
    box(a, 0.874, 0.117, 0.697, mat('sandstone', 0xcabca9), 0, 0, 0);
    box(a, 0.774, 0.02, 0.591, flat(0x53646f, { roughness: 0.087 }), 0, 0.117, 0);
    box(a, 0.448, 0.014, 0.339, pale(), 0, 0.141, 0).rotation.y = k * 0.265;
  }
  const jars = rack(g, 4.578, -3.78, 1.939, 2.146, 0.713, -PI * 0.44);
  r.block(4.578, -3.78, 0.875, 1.943, 2.155);
  for (let i = 0; i < 8; i++) {
    const u = ((i % 4) - 1.5) * 0.431,
      v = 0.12 + Math.floor(i / 4) * 0.389;
    cyl(jars, 0.083, 0.085, 0.271, flat(0x747254), u, v, 0);
    cyl(jars, 0.062, 0.063, 0.051, brass(), u, v + 0.271, 0);
  }
  easel(
    r,
    1.843,
    -2.342,
    'In register',
    [
      [
        'The enlarger',
        'Red, green, blue. Each handle turns one glass two stops forward, dragging the next back a stop. Blue drags at red.',
      ],
      [
        'In square handwriting',
        'I never could get Mum to sit still while I took all three pictures. I’ll start with her scarf.',
      ],
    ],
    PI * 0.836,
  );
  r.action(-3.761, 0.738, -2.82, 'Look in the developing tray', () =>
    r.say([
      [
        'An unfinished caption',
        'One soft click before the room fills with light. Somewhere in the building I’ve hidden two more photographs.',
      ],
      ['A smaller line', 'A portrait of the photographer. And of me, by him.'],
    ]),
  );
}

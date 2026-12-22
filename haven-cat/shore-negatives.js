import {
  T,
  at,
  box,
  cyl,
  mat,
  rod,
  ring,
  disc,
  cedar,
  brass,
  iron,
  dice,
  paint,
  face,
  plaque,
  once,
  join,
} from './shore-art.js';
import { DECK as H } from './shore-coast.js';
import { view } from './shore-company.js';
import { camera } from './engine.js';
import { count, exchange, whole, goal } from './shore-film.js';
import { cam, orbit } from './camera.js';
const { PI, sin, max, min, abs, atan } = Math;
function paintBoat(c, x, y, width, fullHeight = 151) {
  c.save();
  c.translate(x, y);
  c.scale(width / 270, fullHeight / 151);
  c.lineCap = c.lineJoin = 'round';
  const shape = (d, color, line = 3) => {
    const p = new Path2D(d);
    c.fillStyle = color;
    c.strokeStyle = '#2b4348';
    c.lineWidth = line;
    c.fill(p);
    c.stroke(p);
  };
  shape('M -127 33 Q -57 46 132 26 L 107 62 L -106 62 Z', '#b44130', 4);
  shape('M -115 44 Q -37 51 122 39 L 117 49 L -112 54 Z', '#ffe1a4', 1);
  shape('M -78 34 L -76 -13 L 73 -13 L 93 32 Z', '#f0d59b');
  shape('M -79 -12 L -79 -23 L72 -23 L 72 -11 L-79 -11', '#225461');
  shape('M -12 -23 L -12 -44 H52 L66 -24 Z', '#ecdaaf');
  shape('M -19 -46 H55 L56 -42 H-19 Z', '#9b3d2e', 2);
  shape('M -51 -24 L -59 -64 H-37 L-32 -24 Z', '#2a4a4f');
  shape('M -58 -61 L-37 -61 L-36 -51 L-56 -50 Z', '#b54a35', 1);
  shape('M 16 -48 L 16 -82 L 19 -83 L19 -48 Z', '#344747', 1);
  shape('M 15 -81 H -32 L -20 -73 L-32 -66 H15 Z', '#d2492c', 1);
  c.fillStyle = '#286274';
  for (let i = 0; i < 8; i++) c.fillRect(-67 + i * 18, -1, 11, 14);
  for (let i = 0; i < 4; i++) c.fillRect(-2 + i * 14, -38, 10, 11);
  c.strokeStyle = '#273c45';
  c.lineWidth = 2;
  for (const x of [-89, 101]) {
    c.beginPath();
    c.moveTo(x, 22);
    c.lineTo(x, 43);
    c.stroke();
    c.beginPath();
    c.arc(x, 38, 11, 0, 2 * PI);
    c.fillStyle = '#283e47';
    c.fill();
    c.beginPath();
    c.arc(x, 38, 5, 0, 2 * PI);
    c.fillStyle = '#76614c';
    c.fill();
  }
  c.restore();
}
const w = 1540,
  h = 323;
function panorama(c, r) {
  const ink = '#244654';
  const line = (d, color, width = 2) => {
    const shape = new Path2D(d);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(shape);
  };
  c.fillStyle = '#81b2b9';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#cbdbbb';
  c.fill(new Path2D('M 0 97 Q 386 51 791 86 Q 1070 102 1540 47 V233 H0 Z'));
  c.fillStyle = '#4d8580';
  c.fill(new Path2D('M0 165 Q80 97 241 146 Q546 68 706 162 Q924 129 1077 157 Q1350 63 1540 142 V243 H0 Z'));
  c.fillStyle = '#265965';
  c.fillRect(0, 185, w, h - 185);
  c.fillStyle = '#eee4c4';
  c.beginPath();
  c.arc(1342, 79, 52, 0, 2 * PI);
  c.fill();
  c.fillStyle = '#ebd2a2';
  c.fillRect(109, 92, 61, 98);
  c.fillRect(98, 81, 83, 13);
  c.fillStyle = '#af422b';
  c.fillRect(109, 125, 61, 26);
  c.fillRect(99, 73, 79, 13);
  c.fillStyle = '#244654';
  c.fillRect(119, 52, 39, 22);
  c.fillStyle = '#e1d5ad';
  c.fillRect(125, 55, 27, 16);
  line('M 101 49 H177 L138 23 Z', '#234554', 7);
  line('M 329 121 Q625 -14 809 49 Q1034 124 1379 92', ink, 3);
  line('M 134 38 C419 176 684 119 849 63 C1115 -27 1350 25 1541 97', ink, 3);
  line(
    'M 1169 191 V 38 L1190 39 L 1194 191 M 1287 191 V 22 L1304 21 L1304 191 M 1058 154 H1524 M 1131 46 H1342',
    ink,
    4,
  );
  for (let i = 0; i < 220; i++) {
    c.globalAlpha = 0.267 + r() * 0.64;
    c.fillStyle = i % 2 ? '#98c3ae' : '#507d7d';
    c.fillRect(r() * 1540, r() * 126 + 186, r() * 61 + 4, 1 + r() * 3);
  }
  c.globalAlpha = 1;
  for (const [x, y] of [
    [122, 22],
    [290, 67],
    [1049, 49],
    [1157, 23],
    [1441, 123],
    [698, 18],
  ]) {
    line('M' + x + ' ' + y + ' q23 -8 29 8 q13 -11 33 -4', ink, 3);
  }
  paintBoat(c, w * 0.5, 195, w * goal, 173);
  line('M320 247 Q94 287 67 217 M344 246 C305 242 103 329 -6 246 M360 258 Q295 263 211 316', '#d3e3c4', 5);
  line('M 1171 252 Q 1201 205 1271 227 Q 1203 232 1261 251 Q 1344 286 1539 209', '#d3e3c4', 6);
  line('M0 300 C320 318 783 265 1103 280 Q1384 310 1543 285', '#dbb466', 5);
  c.fillStyle = '#eed8a8';
  c.font = 'italic bold 28px Georgia, serif';
  c.fillText('No. 4', 46, 279);
  c.fillText('Iris', 1445, 281);
  c.fillStyle = '#f4ebcc22';
  for (let i = 0; i < 7600; i++) c.fillRect(r() * w, r() * h, r() * 4, 1);
}
export function oldFerry() {
  return once('long-boat', () => {
    const original = document.createElement('canvas');
    original.width = w;
    original.height = h;
    panorama(original.getContext('2d'), dice(729));
    return original;
  });
}
export { paintBoat };
const spacing = 0.843,
  cx = 122.644,
  z = 30.276;
const x0 = cx - (count - 1) * 0.5 * spacing;
function glass(i) {
  return paint(
    'negative' + i,
    440,
    646,
    (c, W, H) => {
      const dx = w / count;
      c.drawImage(oldFerry(), i * dx, 0, dx, h, 0, 0, W, H);
      const r = dice(46684 + i);
      c.fillStyle = '#cfe4c221';
      for (let j = 0; j < 3; j++) c.fillRect(434 * r(), 0, r() * 3.1, H);
    },
    0.981,
    { side: T.DoubleSide },
  );
}
function prop(g, x, y, z, i) {
  const p = at(x, y, z, 0, g);
  box(p, 0.813, 1.244, 0.023, mat('oak', 0x64382f), 0, -0.611, 0);
  const picture = face(p, 0, 0.013, 0.015, 0.799, 1.184, glass(i));
  for (const s of [-1, 1]) {
    box(p, 0.017, 1.239, 0.016, brass(), 0.411 * s, -0.607, 0.003);
    box(p, 0.774, 0.019, 0.028, brass(), 0, s * 0.607, 0.002);
  }
  const clip = at(0.019, 0.674, 0, 0, p);
  box(clip, 0.116, 0.211, 0.064, cedar(), 0, -0.102, 0);
  for (const r of [-1, 1]) disc(clip, 0, 0, r * 0.046, 0.028, 0.015, brass());
  ring(clip, 0, 0.076, 0, 0.049, 0.014, iron());
  picture.userData.loose = true;
  join(p);
  return { p, picture };
}
export function plates(a) {
  const g = a.fixed,
    y = H + 0.124;
  box(g, 6.119, 0.087, 0.602, cedar(), cx, y + 0.03, z - 0.048);
  box(g, 6.159, 0.046, 0.099, brass(), cx, y + 0.084, z + 0.212);
  box(g, 6.132, 1.844, 0.102, mat('siding', 0x332e34), cx, y + 0.022, z - 0.344);
  box(g, 6.096, 0.121, 0.455, cedar(), cx, y + 1.801, z - 0.15);
  rod(g, [119.526, y + 1.57, z], [125.766, y + 1.57, z], 0.031, brass());
  for (const x of [119.655, 125.647]) {
    box(g, 0.115, 2.193, 0.412, cedar(), x, H + 0.036, z - 0.033);
    a.block(x, z, 0.104, 0.403, H + 2.188, H);
  }
  a.block(cx, z - 0.048, 6.173, 0.612, H + 1.992, H);
  plaque(g, cx, y + 2.063, z, 2.795, 0.364, 'THE EARLY FERRY', 0, '#352635');
  const clips = Array.from({ length: count }, (_, i) => prop(a.live, x0 + i * spacing, y + 0.823, z, i));
  let selected = -1,
    shot = null,
    heading = 0;
  const overview = () => {
    const eye = [cx, y + 0.985, 32.977];
    return view(eye, [cx, y + 0.854, z], (360 / PI) * atan(max(1.275, 3.286 / camera.aspect) / 2.701), true);
  };
  function close() {
    if (a.frame === shot && shot) a.frame = null;
    if (selected >= 0) {
      cam.yaw = heading;
      cam.anchored = false;
    }
    selected = -1;
    shot = null;
  }
  a.reset(close);
  a.onExit(close);
  function take(i) {
    const { s } = a;
    if (s.minnow !== 2 || whole(s.panes)) {
      return a.say([
        [
          'The early ferry',
          whole(s.panes)
            ? 'The hull goes on and on. The smokestack is wider than the cabin on a real ferry.'
            : 'Seven strips of glass in clips. The contact print is gone. In the empty frame, three brass circles.',
          overview,
        ],
      ]);
    }
    if (selected === i) {
      close();
      return;
    }
    if (selected < 0) {
      selected = i;
      heading = cam.yaw;
      orbit(0.00001, 0, a.p.fp);
      cam.anchored = true;
      cam.yaw = 0;
      a.frame = shot = overview();
      return;
    }
    s.panes = exchange(s.panes, selected, i);
    a.save();
    close();
    if (whole(s.panes)) {
      a.say([
        ['The early ferry', 'One unbroken line from the tip of the bow to the very end of the wake.', overview],
        ['Minnow', 'Four regular windows, four by the stern. That’s an ordinary boat.', overview],
        ['You', 'If I was that long I could rub my nose on two sides of the room.'],
        ['Minnow', 'There’s an ordinary one on the bench. Want to try?'],
      ]);
    }
  }
  for (let i = 0; i < count; i++) {
    const x = x0 + i * spacing;
    const pad = at(x, H + 0.039, z + 0.577, 0, g);
    cyl(pad, 0.126, 0.141, 0.024, iron(), 0, 0, 0, 13);
    cyl(pad, 0.062, 0.074, 0.03, brass(), 0, 0.023, 0, 11);
    a.action(
      x,
      H + 0.348,
      z + 0.422,
      () => {
        if (a.s.minnow !== 2 || whole(a.s.panes)) return 'Look at the strip';
        return selected < 0 ? 'Lift a plate' : selected === i ? 'Hang it back' : 'Exchange the plates';
      },
      () => take(i),
      {
        radius: 0.842,
        free: true,
        highlight(t) {
          if (a.s.minnow !== 2 || whole(a.s.panes)) return;
          const lamp = a.spark;
          lamp.position.set(x, clips[i].p.position.y - 0.56, z + 0.152);
          lamp.material.opacity = 0.481 + 0.084 * sin(t * 2.719);
          lamp.visible = true;
        },
      },
    );
  }
  a.on((dt, t, reset) => {
    if (abs(a.x - cx) > 4 || a.z > 32.174 || a.z < 30.26 || a.talking() || a.p.busy) close();
    if (selected >= 0) cam.yaw = 0;
    if (!reset && abs(a.x - cx) > 36) return;
    for (let i = 0; i < count; i++) {
      const { p, picture } = clips[i];
      picture.material = glass(a.s.panes[i]);
      const n = selected === i ? 0.225 : 0;
      p.position.y += (y + 0.823 + n - p.position.y) * (reset ? 1 : min(1, dt * 13.64));
      p.position.z = z + n * 0.52;
    }
  });
  a.contactPrint = overview;
}

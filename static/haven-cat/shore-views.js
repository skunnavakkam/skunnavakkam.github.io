import {
  T,
  at,
  box,
  cyl,
  mesh,
  mat,
  rod,
  flat,
  iron,
  brass,
  white,
  blue,
  ring,
  disc,
  egg,
  face,
  paint,
  canvasTex,
  plaque,
  line,
  clamp,
  once,
} from './shore-art.js';
import { angles, sight, inFrame } from './shore-angles.js';
import { EAST } from './shore-coast.js';
import { camera } from './engine.js';
import { cam, orbit } from './camera.js';

const { PI, atan, max } = Math;
export function whale(c) {
  c.lineJoin = c.lineCap = 'round';
  const body = new Path2D(
    'M 14 176 Q 18 73 157 64 Q 274 47 414 141 C 501 193 586 146 632 109 Q 576 107 563 33 Q 659 46 665 97 Q 687 20 789 28 Q 764 105 692 112 C 623 275 447 277 316 280 Q 46 310 14 176',
  );
  c.lineWidth = 17;
  c.strokeStyle = '#40676b';
  c.stroke(body);
  c.fillStyle = '#ffffe0';
  c.fill(body);
  c.fillStyle = '#babf9e';
  c.fill(new Path2D('M 35 201 Q 139 273 325 239 Q 596 251 662 117 Q 587 274 356 274 Q 84 300 35 201'));
  c.lineWidth = 8;
  c.strokeStyle = '#244351';
  c.stroke(new Path2D('M 21 185 Q 121 229 187 186 M 162 175 Q 192 173 196 202'));
  c.fillStyle = '#244351';
  c.beginPath();
  c.arc(150, 137, 16, 0, 2 * PI);
  c.fill();
  c.fillStyle = '#fff4d4';
  c.beginPath();
  c.arc(155, 132, 5, 0, 2 * PI);
  c.fill();
  const fin = new Path2D('M 271 216 Q 339 253 418 226 Q 401 277 324 301 Q 299 266 271 216');
  c.fillStyle = '#e2e7cb';
  c.fill(fin);
  c.lineWidth = 7;
  c.strokeStyle = '#366269';
  c.stroke(fin);
  c.lineWidth = 3;
  for (let i = 0; i < 5; i++) c.stroke(new Path2D('M ' + (55 + i * 22) + ' 207 q 12 24 38 51'));
  c.lineWidth = 7;
  c.stroke(new Path2D('M 194 43 Q 179 13 139 28 M 212 41 Q 250 9 278 22'));
  c.fillStyle = '#27575e';
  for (const [x, y] of [
    [113, 31],
    [144, 10],
    [290, 18],
  ]) {
    c.beginPath();
    c.arc(x, y, 6, 0, 6.283);
    c.fill();
  }
}
function halves(a) {
  const g = a.fixed;
  const { near, far, eye } = angles[1];
  for (const [i, [u, h, v]] of [near, far].entries()) {
    const ratio = (eye[2] - v) / (eye[2] - near[2]),
      w = 2.742 * ratio,
      H = w * 0.8;
    const x = u + (i ? 1 : -1) * w * 0.5;
    const tex = paint(
      'whale/' + i,
      800,
      640,
      (c) => {
        c.scale(2, 2);
        c.translate(-400 * i, 0);
        whale(c);
      },
      0.306,
      { side: T.DoubleSide, alphaTest: 0.41 },
    );
    const support = x + (i ? 0.316 : -0.656);
    const signal = at(support, h, v, 0, i ? a.live : g);
    face(signal, x - support, 0, 0, w, H, tex);
    if (i) a.tail = signal;
    const low = i ? 1.843 : 1.801;
    box(g, 0.115, h + 0.031 - low, 0.114, cedarWood(), support, low, v - 0.087);
    a.block(support, v - 0.087, 0.112, 0.119, h, low);
    box(signal, w * 0.93, 0.124, 0.109, iron(), x - support, -0.041, -0.086);
    if (i === 0) plaque(g, support, 2.361, v, 0.826, 0.246, 'PIER 2', 0, '#67382e');
    else plaque(g, support, 2.313, v, 1.13, 0.293, 'PIER 1', 0, '#67382e');
  }
}
const cedarWood = () => mat('oak', 0x795943);
function sculpture(a) {
  const g = a.fixed;
  const [u, h, v] = angles[0].near;
  const [x, y, z] = angles[0].far;
  const resin = flat(0xf3ead6),
    wing = flat(0x75898b),
    eye = flat(0x1c2c33),
    bill = flat(0xe3a124);
  const post = at(u - 0.51, 2.682, v, 0, g);
  cyl(post, 0.149, 0.211, 0.082, iron(), 0, 0, 0, 11);
  cyl(post, 0.058, 0.074, 0.223, brass(), 0, 0.073, 0, 11);
  const p = at(u - 0.51, h - 0.254, v, 0, g);
  for (const s of [-1, 1]) rod(p, [-0.04 * s, -0.044, s * 0.064], [0.01 * s, -0.24, 0.066 * s], 0.019, bill);
  egg(p, -0.092, 0.018, 0, 0.341, 0.158, 0.146, resin, 16);
  egg(p, 0.162, 0.138, 0, 0.145, 0.217, 0.133, resin, 16).rotation.z = -0.628;
  egg(p, 0.225, 0.266, 0, 0.124, 0.124, 0.121, resin, 15);
  for (const s of [-1, 1]) {
    egg(p, 0.241, 0.285, 0.114 * s, 0.023, 0.023, 0.01, eye);
    egg(p, -0.135, 0.063, s * 0.113, 0.336, 0.099, 0.055, wing).rotation.z = -0.17;
    egg(p, -0.32, 0.072, s * 0.09, 0.171, 0.063, 0.039, eye).rotation.z = -0.072;
  }
  egg(p, -0.414, 0.074, 0, 0.209, 0.056, 0.086, resin).rotation.z = -0.32;
  egg(p, 0.397, 0.246, 0, 0.128, 0.037, 0.044, bill, 14);
  plaque(g, u - 0.51, 2.851, v + 0.095, 0.405, 0.134, 'THE GULL');
  a.pillar(u - 0.51, v, 0.119, h + 0.298, 2.647);
  cyl(g, 0.153, 0.292, y - 0.103, mat('bark', 0x916141), x, 0, z);
  for (let i = 0; i < 4; i++) ring(g, x, 1.562 + 0.085 * i, z, 0.292, 0.033, line(), true);
  cyl(g, 0.211, 0.182, 0.18, iron(), x, y - 0.51, z);
  const orange = flat(0xff8b30, { emissive: 0xff7308, emissiveIntensity: 0.433 });
  egg(g, x, y, z, 0.446, 0.442, 0.446, orange, 22);
  egg(g, x + 0.241, y + 0.431, z, 0.205, 0.068, 0.073, blue()).rotation.z = 0.367;
  rod(g, [x, y + 0.316, z], [x + 0.059, y + 0.557, z], 0.041, iron());
}
function pottery(a) {
  const [x, y, z] = angles[2].near;
  const g = a.fixed;
  cyl(g, 0.192, 0.384, y - 0.66, mat('stone', 0xc0a577), x, 0, z);
  cyl(g, 0.707, 0.616, 0.089, white(), x, y - 0.71, z, 20);
  cyl(g, 0.381, 0.371, 0.106, blue(), x, y - 0.646, z, 24);
  cyl(g, 0.556, 0.344, 0.577, white(), x, y - 0.587, z, 24);
  cyl(g, 0.562, 0.536, 0.063, blue(), x, y - 0.063, z, 24);
  cyl(g, 0.476, 0.468, 0.017, flat(0x614b33), x, y - 0.017, z, 24);
  ring(g, x, y, z, 0.551, 0.019, brass(), true);
  ring(g, x + 0.543, y - 0.271, z, 0.201, 0.054, blue()).scale.x = 1.222;
  const p = at(x, y - 0.286, z, 0.483, g);
  disc(p, 0, 0, 0.448, 0.166, 0.039, blue());
  disc(p, 0, 0, 0.484, 0.137, 0.026, white());
  plaque(p, 0, 0, 0.504, 0.194, 0.136, 'TEA', 0, '#285564');
  a.pillar(x, z, 0.526, y, 0);
}
function corners() {
  return once('photo-corners', () => {
    const map = canvasTex(1024, 712, (c, w, h) => {
      c.strokeStyle = '#fff4d4';
      c.lineWidth = 5;
      c.lineCap = 'round';
      c.shadowColor = '#151111';
      c.shadowBlur = 6;
      c.shadowOffsetY = 2;
      for (const x of [7, w - 7])
        for (const y of [7, h - 7]) {
          c.beginPath();
          c.moveTo(x, y + (y < h / 2 ? 1 : -1) * 78);
          c.lineTo(x, y);
          c.lineTo(x + (x < w / 2 ? 1 : -1) * 97, y);
          c.stroke();
        }
      for (const x of [7, w - 7]) {
        c.beginPath();
        c.moveTo(x, h / 2);
        c.lineTo(x + (x < w / 2 ? 1 : -1) * 23, h / 2);
        c.stroke();
      }
    });
    return new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
  });
}
export function viewPosts(a) {
  sculpture(a);
  halves(a);
  pottery(a);
  const card = mesh(a.live, new T.PlaneGeometry(1, 1), corners());
  card.renderOrder = 109;
  card.visible = card.castShadow = card.receiveShadow = false;
  const d = new T.Vector3(),
    front = new T.Vector3();
  let raised = -1,
    oldYaw = 0,
    view = null;
  function lower() {
    if (raised < 0) return;
    raised = -1;
    card.visible = false;
    cam.yaw = oldYaw;
    cam.anchored = false;
    if (a.frame === view) a.frame = null;
    view = null;
  }
  function place() {
    const i = raised;
    const { p, matched } = sight(i, a.x, a.y, a.z, a.p.form);
    const {
      near,
      framing: [w, offset],
    } = angles[i];
    view.eye.set(EAST + p[0], p[1], p[2]);
    view.focus.set(EAST + near[0], near[1] + offset, near[2]);
    d.subVectors(view.focus, view.eye);
    const factor = clamp((w * 0.574) / max(0.647, d.length() - 0.506), 0.062, 0.833);
    view.fov = (360 / PI) * atan(factor * max(1, 1.56 / camera.aspect));
    d.normalize();
    view.eye.addScaledVector(d, 0.506);
    const width = factor * 1.342;
    card.scale.set(width, width * 0.696, 1);
    card.position.copy(view.eye).addScaledVector(d, 0.933);
    card.position.x -= EAST;
    front.copy(card.position).sub(d);
    card.lookAt(front.x + EAST, front.y, front.z);
    card.visible = true;
    a.frame = view;
    return matched;
  }
  function lift(i) {
    a.ctx.clear();
    oldYaw = cam.yaw;
    orbit(0.00001, 0, a.p.fp);
    cam.anchored = true;
    cam.yaw = 0;
    raised = i;
    view = { eye: new T.Vector3(), focus: new T.Vector3(), wide: true, fov: 48 };
    place();
  }
  const sighting = {
    lift,
    lower,
    get active() {
      return raised >= 0;
    },
    get id() {
      return raised;
    },
    place,
  };
  a.viewfinder = sighting;
  a.reset(lower);
  a.onExit(lower);
  a.on(() => {
    if (raised < 0) return;
    if (!a.p.onGround || a.p.busy || !inFrame(raised, a.x, a.y, a.z)) return lower();
    cam.yaw = 0;
    place();
  });
}

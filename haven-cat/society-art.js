import { THREE as T, canvasTex, box, flat, cyl, mat, model, rayColliders } from './engine.js';
import { postOffice } from './post-balance.js';
import { pipDinner, milkJug } from './inn-pip.js';
import { counterTray } from './bookmaking.js';
import { rainGlass } from './rain-gauge.js';
import { speakingHorn } from './sounding.js';
import { bellBox } from './bell-wire.js';
import { parting, linger } from './neighbours.js';
import { member } from './chapters.js';
import { printOn } from './cantor-paper.js';
import { lantern, mothFlight } from './pearl.js';
import { actor, shadow, sphere, loop } from './events/stage.js';
import { mesh, rod, arc, turned } from './details.js';

const { sin, cos, PI, hypot } = Math;
const gold = () => flat(0xd7a851, { metalness: 0.42, roughness: 0.38 });
const metal = () => flat(0x324244, { roughness: 0.47, metalness: 0.38 });
const wire = () => flat(0x704929);
const chalk = () => flat(0xfff7df);
const plum = () => flat(0xa43540);
const silver = () => flat(0xe5eaed, { metalness: 0.4, roughness: 0.32 });
const green = () => flat(0x168477);
const wax = () => flat(0xad3331, { roughness: 0.413 });
function part(g, x = 0, y = 0, z = 0) {
  const p = new T.Group();
  g.add(p);
  p.position.set(x, y, z);
  return p;
}
function freehandStamp(c, x, y, r) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.21);
  c.beginPath();
  c.ellipse(0, 0.24 * r, 0.7 * r, 0.47 * r, 0, 0, PI * 2);
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.637;
    c.moveTo(r * sin(a), -r * cos(a));
    c.ellipse(r * sin(a), -r * 0.81 * cos(a), r * 0.192, r * 0.3, a, 0, PI * 2);
  }
  c.fill();
  c.restore();
}
let pageMap;
function letter(g, seal) {
  pageMap ??= canvasTex(512, 336, (c) => {
    const paper = c.createLinearGradient(0, 0, 512, 297);
    paper.addColorStop(0, '#fff6d1');
    paper.addColorStop(0.55, '#fff7e5');
    paper.addColorStop(1, '#d7b98b');
    c.fillStyle = paper;
    c.fillRect(0, 0, 512, 336);
    c.strokeStyle = '#aa8c58';
    c.lineWidth = 3;
    c.strokeRect(18, 18, 476, 300);
    c.strokeStyle = '#76532844';
    c.lineWidth = 1;
    c.strokeRect(23, 23, 466, 290);
    c.fillStyle = '#245857';
    c.font = 'italic bold 45px Georgia';
    c.fillText('Lighthaven', 46, 73);
    c.lineWidth = 5;
    c.strokeStyle = '#3e4041';
    c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      const end = [417, 338, 443, 241][i];
      for (let x = 43; x < end; x += 3) {
        const y = 115 + i * 36 + sin(x * 0.3 + i) * 4 + sin(x * 0.14 + i * 8) * 5 + sin(x * 0.07) * 2;
        if (x % 83 < 7) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    c.fillStyle = '#435f64';
    freehandStamp(c, 397, 251, 54);
  });
  const board = part(g, 0, 0.004, 0);
  board.rotation.y = -0.27;
  box(board, 0.298, 0.005, 0.197, flat(0xe1cfaa), 0, 0, 0);
  const page = mesh(
    board,
    new T.PlaneGeometry(0.298, 0.197, 16, 4),
    flat(0xffffff, { map: pageMap, side: T.DoubleSide }),
    0,
    0.0056,
    0,
  );
  const a = page.geometry.attributes.position;
  for (let i = 0; i < a.count; i++) a.setZ(i, Math.pow(a.getX(i) / 0.15, 4) * 0.012 + 0.001);
  page.geometry.computeVertexNormals();
  page.rotation.x = -PI / 2;
  if (seal) {
    const flap = part(board, 0, 0.0047, 0);
    const geo = new T.BufferGeometry();
    geo.setAttribute(
      'position',
      new T.Float32BufferAttribute([-0.148, 0.013, -0.097, 0.148, 0.013, -0.097, 0, 0.005, 0.022], 3),
    );
    geo.computeVertexNormals();
    mesh(flap, geo, flat(0xf5e1b9, { side: T.DoubleSide }));
    cyl(flap, 0.024, 0.025, 0.009, wax(), 0, 0.008, 0.017, 16);
    loop(flap, 0.018, 0.002, gold(), 0, 0.018, 0.017);
    cyl(flap, 0.005, 0.005, 0.0015, gold(), 0, 0.017, 0.017, 4);
  }
}
let plume;
function feather(g) {
  plume ??= canvasTex(256, 768, (c) => {
    c.lineCap = 'round';
    for (const sign of [-1, 1])
      for (let i = 0; i < 408; i++) {
        const t = i / 408,
          w = Math.pow(sin(PI * t), 0.63) * (sign > 0 ? 112 : 91);
        if ((t > 0.267 && t < 0.275 && sign > 0) || (t > 0.653 && t < 0.663 && sign < 0)) continue;
        const y = 67 + t * 593;
        const f = 0.5 + 0.5 * sin(i * 18.64 + sign);
        const light = (1 - t) ** 4;
        c.strokeStyle =
          'rgb(' +
          [236 + 14 * f - 110 * light, 230 + 21 * f - 104 * light, 210 + 34 * f - 72 * light].join(',') +
          ')';
        c.lineWidth = 1.9 + f * 2.25;
        c.beginPath();
        c.moveTo(128, y);
        c.quadraticCurveTo(128 + sign * w * 0.58, y - 25, 128 + sign * (w - 4 + 4 * f), y - 79 * t - 32 * (1 - t));
        c.stroke();
      }
  });
  const geo = new T.PlaneGeometry(0.099, 0.304, 8, 20);
  const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i);
    a.setX(i, x + y * y * 0.71);
    a.setZ(i, 0.003 + Math.abs(x) * 0.25 + Math.pow(y + 0.028, 2) * 0.99);
  }
  geo.computeVertexNormals();
  mesh(g, geo, flat(0xffffff, { map: plume, side: T.DoubleSide, alphaTest: 0.31 })).rotation.x = -PI / 2;
  arc(
    g,
    Array.from({ length: 10 }, (_, i) => {
      const t = (i / 9) * 0.284 - 0.142;
      return [t * t * 0.71, 0.006 + (t + 0.028) ** 2 * 0.99, -t];
    }),
    0.0023,
    flat(0xe2c8a1),
  );
  g.rotation.y += 0.971;
}
function chime(g) {
  turned(
    g,
    0,
    0,
    0,
    [
      [0.059, 0],
      [0.06, 0.008],
      [0.045, 0.016],
      [0.041, 0.063],
      [0.036, 0.08],
      [0.022, 0.093],
      [0.001, 0.094],
    ],
    gold(),
    24,
  );
  for (const [r, y] of [
    [0.056, 0.012],
    [0.042, 0.043],
  ])
    loop(g, r, 0.0026, wire(), 0, y, 0);
  const ring = loop(g, 0.022, 0.005, gold(), 0, 0.109, 0);
  ring.rotation.x = 0;
}
function pull(g) {
  chime(g);
  const twine = flat(0xe6c688);
  arc(
    g,
    [
      [0, 0.121, 0.009],
      [0.046, 0.143, 0.097],
      [0.027, 0.03, 0.268],
      [0.02, -0.226, 0.301],
      [0.018, -0.799, 0.31],
    ],
    0.0034,
    twine,
    26,
  );
  const tug = loop(g, 0.031, 0.0057, gold(), 0.018, -0.778, 0.31);
  tug.rotation.x = PI / 2;
  for (const s of [-1, 1]) rod(g, [0.02, -0.811, 0.31], [s * 0.019, -0.86, 0.31], 0.0076, plum());
}
function weight(g, c = green()) {
  cyl(g, 0.062, 0.073, 0.029, metal(), 0, 0, 0, 20);
  cyl(g, 0.059, 0.068, 0.039, c, 0, 0.026, 0, 20);
  cyl(g, 0.059, 0.06, 0.008, gold(), 0, 0.064, 0, 20);
  cyl(g, 0.027, 0.027, 0.014, gold(), 0, 0.071, 0, 14);
  sphere(g, 0.027, c, 0, 0.089, 0);
}
function key(g) {
  const ring = loop(g, 0.038, 0.007, gold(), 0.087, 0.009, 0);
  ring.scale.y = 0.756;
  rod(g, [-0.137, 0.01, 0], [0.058, 0.01, 0], 0.009, gold());
  for (const [a, b] of [
    [-0.128, 0.043],
    [-0.114, 0.034],
    [-0.09, 0.022],
  ])
    box(g, 0.012, 0.018, b, gold(), a, 0.002, b * 0.5);
  g.rotation.y += 0.4;
}
function spool(g) {
  for (const h of [0, 0.104]) cyl(g, 0.067, 0.067, 0.011, mat('oak', 0xbd9661), 0, h, 0, 24);
  for (let i = 0; i < 16; i++)
    cyl(g, 0.055, 0.056, 0.0059, mat('plaid', i % 2 ? 0xb6252b : 0xff6e44), 0, 0.011 + 0.00582 * i, 0, 20);
  cyl(g, 0.019, 0.019, 0.002, metal(), 0, 0.115, 0, 12);
  arc(
    g,
    [
      [0.026, 0.017, 0.04],
      [0.113, 0.002, 0.035],
      [0.141, 0.003, -0.046],
      [0.245, 0.002, -0.081],
    ],
    0.0031,
    plum(),
  );
}
function clip(g) {
  for (const x of [-0.035, 0.035]) {
    const a = part(g, x, 0.017, 0.002);
    a.rotation.y = x * 2;
    box(a, 0.024, 0.02, 0.208, mat('oak', 0xe9b786), 0, 0, 0);
  }
  arc(
    g,
    [
      [-0.048, 0.023, 0],
      [-0.045, 0.045, 0],
      [0.043, 0.045, 0],
      [0.049, 0.024, 0],
    ],
    0.004,
    silver(),
  );
}
function gauge(g) {
  const m = mat('oak', 0xc5946d);
  box(g, 0.317, 0.04, 0.168, m, 0, 0.001, 0, 0.25);
  box(g, 0.268, 0.006, 0.145, flat(0x295053), 0, 0.039, 0);
  for (let i = 0; i <= 12; i++)
    box(g, 0.004, 0.003, i % 3 ? 0.016 : 0.029, i % 3 ? chalk() : gold(), (i - 6) * 0.019, 0.046, -0.052);
  const dial = part(g, 0, 0.05, 0.045);
  rod(dial, [0, 0, 0.007], [0, 0, -0.11], 0.005, plum());
  cyl(g, 0.018, 0.019, 0.013, gold(), 0, 0.051, 0.045, 18);
  return (t, state) => {
    dial.rotation.y = state === null ? 0.074 * sin(t * 2) : 0.8 * (state / 2 - 1);
  };
}
function dial(g) {
  const oak = mat('oak', 0xa3643d),
    disk = flat(0x123e43);
  box(g, 0.281, 0.033, 0.247, oak, 0, 0.002, 0, 0.252);
  for (const s of [-1, 1])
    for (const z of [-1, 1]) cyl(g, 0.008, 0.008, 0.005, gold(), s * 0.121, 0.035, z * 0.103, 8);
  cyl(g, 0.109, 0.111, 0.011, gold(), 0, 0.035, 0, 32);
  cyl(g, 0.099, 0.099, 0.005, disk, 0, 0.046, 0, 32);
  const hand = part(g, 0, 0.061, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.82;
    const p = part(g, 0, 0.053, 0);
    p.rotation.y = a;
    box(p, 0.012, 0.006, 0.019, chalk(), 0, 0, -0.084);
  }
  rod(hand, [0, 0, 0.022], [0, 0, -0.086], 0.006, plum());
  sphere(hand, 0.011, chalk(), 0, 0, -0.079);
  cyl(g, 0.027, 0.031, 0.041, gold(), 0, 0.063, 0, 16);
  cyl(g, 0.018, 0.018, 0.004, green(), 0, 0.104, 0, 16);
  return (t, state) => {
    hand.rotation.y = (state - 2) * 0.82;
  };
}
function mirror(g) {
  const frame = mat('oak', 0xa76038);
  box(g, 0.24, 0.031, 0.148, frame, 0, 0, 0, 0.32);
  const plate = part(g, 0, 0.134, 0.021);
  plate.rotation.x = -0.288;
  cyl(plate, 0.11, 0.109, 0.017, gold(), 0, 0, 0, 30).rotation.x = PI / 2;
  cyl(
    plate,
    0.098,
    0.098,
    0.016,
    flat(0xc8dadb, { roughness: 0.09, metalness: 0.19 }),
    0,
    0,
    0.009,
    30,
  ).rotation.x = PI / 2;
  for (const s of [-1, 1]) rod(g, [s * 0.095, 0, 0], [s * 0.095, 0.14, 0.004], 0.011, frame);
}
function streamer(g) {
  const holder = part(g, 0.31, 0.022, 0);
  clip(holder);
  holder.scale.setScalar(0.53);
  const flag = part(holder, 0, 0.032, 0.012);
  const ribbon = mesh(
    flag,
    new T.PlaneGeometry(0.047, 0.225, 1, 12).translate(0, -0.108, 0),
    flat(0xcb4936, { side: T.DoubleSide }),
  );
  ribbon.castShadow = false;
  const v = ribbon.geometry.attributes.position;
  return (t, state) => {
    const d = state === null ? 1 : state === 0 ? 0.24 : state === 1 ? -1 : 1.45;
    for (let i = 0; i < v.count; i++) {
      const a = Math.floor(i / 2) / 12;
      v.setZ(i, a * (0.127 + 0.012 * sin(t * 9 - a * 6)) * d);
      v.setY(i, 0.004 - a * ((state === 2 ? 0.095 : 0.152) + 0.014 * sin(t * 5 - a * 3)));
    }
    v.needsUpdate = true;
    ribbon.geometry.computeVertexNormals();
    holder.position.z = 0.19 * Math.sign(d);
  };
}
function boxCamera(g) {
  const wood = mat('oak', 0x643219);
  box(g, 0.228, 0.135, 0.13, wood, 0, 0, 0, 0.24);
  box(g, 0.213, 0.117, 0.042, metal(), 0, 0.01, 0.058);
  for (let i = 0; i < 3; i++)
    cyl(g, 0.047, 0.047, 0.022, i === 1 ? gold() : metal(), -0.039, 0.061, 0.083 + i * 0.022, 20).rotation.x =
      Math.PI / 2;
  sphere(g, 0.034, flat(0x426a72, { roughness: 0.15 }), -0.039, 0.075, 0.137).scale.z = 0.31;
  box(g, 0.057, 0.032, 0.079, metal(), -0.027, 0.135, 0);
  cyl(g, 0.013, 0.013, 0.019, gold(), 0.079, 0.135, 0, 12);
}
function cloth(g) {
  const base = mesh(g, new T.PlaneGeometry(0.37, 0.225, 14, 10), mat('plaid', 0xc45352, { side: T.DoubleSide }));
  const a = base.geometry.attributes.position;
  for (let i = 0; i < a.count; i++) a.setZ(i, 0.009 + 0.007 * cos(a.getX(i) * 56) * sin(a.getY(i) * 27));
  base.geometry.computeVertexNormals();
  base.rotation.x = -PI / 2;
  g.rotation.y += 0.57;
}
function paw(g) {
  const ink = flat(0x804132, { transparent: true, opacity: 0.88 });
  for (let i = -1; i < 2; i++) {
    const p = part(g, i * 0.116, 0.002, i === 0 ? 0.031 : -0.021);
    p.rotation.y = i * 0.61;
    sphere(p, 0.033, ink, 0, 0.003, 0.01).scale.set(1, 0.054, 0.71);
    for (let j = 0; j < 4; j++) {
      const a = (j - 1.5) * 0.641;
      sphere(p, 0.011, ink, 0.04 * sin(a), 0.003, -0.044 * cos(a)).scale.set(0.87, 0.11, 1.23);
    }
  }
}
// The same solid bears both of Nettle's predictions. You can read
// them even without the inspection view by getting below the overhang.
function trickWeight(g) {
  const lid = gold(),
    iron = metal();
  cyl(g, 0.105, 0.091, 0.012, iron, 0, 0, 0, 24);
  cyl(g, 0.048, 0.084, 0.019, lid, 0, 0.012, 0, 24);
  cyl(g, 0.018, 0.031, 0.133, iron, 0, 0.03, 0, 24);
  cyl(g, 0.108, 0.103, 0.014, lid, 0, 0.162, 0, 32);
  for (let j = 0; j < 4; j++) {
    const theta = ((j + 0.5) * PI) / 2;
    rod(
      g,
      [0.084 * sin(theta), 0.017, 0.084 * cos(theta)],
      [0.098 * sin(theta), 0.16, 0.098 * cos(theta)],
      0.0053,
      lid,
    );
  }
  const handle = loop(g, 0.031, 0.007, iron, 0, 0.188, -0.056);
  handle.rotation.x = 0;
  box(g, 0.128, 0.082, 0.009, iron, 0, 0.067, 0.075);
  for (let sign of [1, -1]) {
    const label = canvasTex(320, 138, (c, w, h) => {
      c.fillStyle = sign === 1 ? '#b87a30' : '#ffeec1';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#4c3019';
      c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = '#321e12';
      c.font = 'italic bold 104px Georgia';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(sign === 1 ? 'Cat' : 'Rat', w / 2, h * 0.533);
    });
    const text = mesh(
      g,
      new T.PlaneGeometry(0.122, 0.054),
      new T.MeshStandardMaterial({
        map: label,
        roughness: 0.43,
        emissiveMap: label,
        emissive: 0xffe9cd,
        emissiveIntensity: 0.266,
      }),
      0,
      sign === 1 ? 0.177 : 0.109,
      sign === 1 ? 0.032 : 0.08,
    );
    text.rotation.x = sign === 1 ? -PI / 2 : 0;
  }
  box(g, 0.153, 0.009, 0.056, lid, 0, 0.151, 0.072);
}
import { glaze } from './lullaby.js';
import { postArt } from './letter-stand.js';
// One drawing for both pieces, cut through the mark and the stroke of
// the pen. The cut is jagged in the same place on each sheet.
function pass(g, which = 0) {
  const paired = which === 2;
  const ticket = canvasTex(paired ? 1820 : 940, 389, (c, w, h) => {
    const seam = 910;
    if (which === 1) c.translate(-880, 0);
    if (!paired) {
      const end = which ? 1820 : 0;
      c.beginPath();
      c.moveTo(end, 0);
      for (let i = 0; i < 87; i++) c.lineTo(seam + 9 * sin(i * 7.21) + 13 * cos(i * 1.184), (i * h) / 86);
      c.lineTo(end, h);
      c.closePath();
      c.clip();
    }
    c.fillStyle = '#f5deb1';
    c.fillRect(0, 0, 1820, h);
    c.lineWidth = 4;
    c.strokeStyle = '#804526';
    c.strokeRect(15, 17, 1790, h - 34);
    c.font = 'bold 32px Nunito Sans, sans-serif';
    c.fillStyle = '#1a5455';
    c.fillText('THE    LANTERNS      •      RETURN', 71, 66, 660);
    c.fillText('No. 18        O U T W A R D', 1123, 66, 620);
    c.font = 'italic 61px Alegreya, Georgia, serif';
    c.fillStyle = '#203951';
    c.fillText('I should like my friend to have', 67, 152, 774);
    c.fillText('the rest of my', 68, 233, 461);
    c.fillText('Monday', 639, 228, 189);
    c.strokeStyle = '#203951';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(807, 237);
    c.bezierCurveTo(817, 256, 976, 180, 985, 203);
    c.bezierCurveTo(992, 227, 879, 241, 852, 251);
    c.stroke();
    c.fillText('Rye', 603, 328);
    c.save();
    c.translate(910, 91);
    c.rotate(0.19);
    c.strokeStyle = '#a33923';
    c.lineWidth = 9;
    c.fillStyle = '#a33923';
    c.beginPath();
    c.arc(0, 0, 79, 0, 2 * PI);
    c.stroke();
    freehandStamp(c, 0, 6, 59);
    c.restore();
    c.fillStyle = '#523121';
    c.font = 'italic 52px Alegreya, Georgia, serif';
    c.fillText('Slipped in the Sunday bag', 1061, 155, 633);
    c.fillText('by the small passenger.', 1061, 228, 634);
    c.fillText('18', 1624, 331);
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 4; i++)
      for (const x of [0, 972]) c.fillRect([70, 286, 357, 430][i] + x, 288, i ? 39 : 162, 23);
  });
  const width = paired ? 0.673 : 0.347;
  const strip = mesh(
    g,
    new T.PlaneGeometry(width, 0.145, 16, 1),
    flat(0xffffff, { map: ticket, emissive: 0x382c1e, emissiveMap: ticket, alphaTest: 0.4, side: T.DoubleSide }),
    0,
    0.004,
    0,
  );
  strip.rotation.x = -PI / 2;
  const a = strip.geometry.attributes.position;
  for (let i = 0; i < a.count; i++) a.setZ(i, 0.012 * Math.pow(a.getX(i) / (width * 0.5), 6));
  strip.geometry.computeVertexNormals();
}
function guestBook(g, day) {
  const leather = mat('cedar', 0x144b3b);
  const edge = flat(0xcea867);
  const width = 0.154,
    depth = 0.232;
  box(g, 0.336, 0.009, 0.256, leather, 0, 0.002, 0);
  for (const sign of [-1, 1]) {
    const page = part(g, 0.078 * sign, 0.013, 0);
    page.rotation.z = sign * 0.047;
    for (let i = 0; i < 3; i++)
      box(
        page,
        width - 0.001 * i,
        0.004,
        depth - i * 0.003,
        flat([0xc5a559, 0xe5c786, 0xffdfaa][i]),
        0,
        i * 0.004,
        0,
      );
    const note = canvasTex(448, 662, (c, w, h) => {
      const gradient = c.createLinearGradient(0, 0, w, 43);
      gradient.addColorStop(0, sign === 1 ? '#987548' : '#e3c490');
      gradient.addColorStop(0.173, '#ffeec5');
      gradient.addColorStop(0.74, '#fff4d6');
      gradient.addColorStop(1, sign === 1 ? '#efce9a' : '#b5905c');
      c.fillStyle = gradient;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#9d865878';
      c.lineWidth = 2;
      for (let i = 2; i < 13; i++) {
        c.beginPath();
        c.moveTo(48, i * 48);
        c.lineTo(406, i * 48);
        c.stroke();
      }
      c.translate(4, 18);
      c.rotate(-0.035);
      c.fillStyle = '#243737';
      c.font = 'italic 39px Alegreya, Georgia, serif';
      const lines =
        day === 'tea'
          ? sign < 0
            ? ['Thursday', '', 'Tea       5', 'Dinner   7', '', 'Your turn to', 'feed the birds.', '']
            : []
          : day === 'milk'
            ? sign < 0
              ? [
                  'Monday',
                  '',
                  'Came in at eight.',
                  'Found it to the',
                  'mark.',
                  '',
                  'First time he’s',
                  'missed a day.',
                ]
              : ['Have asked May', 'to stay home', 'tomorrow.', '', '', 'Ash']
            : sign < 0
              ? [
                  'For the visitor',
                  '',
                  'First, a glass of',
                  'water. A blanket',
                  'if necessary, etc.',
                  '',
                  'Ask them their',
                  'name.',
                ]
              : [
                  'No matter what',
                  'name they give you,',
                  'ask them to stay.',
                  '',
                  'If I’ve remembered',
                  'nothing, please',
                  'understand I shall',
                  'be very frightened.',
                ];
      lines.forEach((line, i) => c.fillText(line, 54, 76 + i * 48, 336));
      c.fillStyle = '#96311a';
      if (sign < 0 || day !== 'tea') freehandStamp(c, sign < 0 ? 329 : 153, 510, 64);
      c.font = '25px Alegreya, Georgia, serif';
      c.fillText(
        day === 'tea'
          ? sign < 0
            ? 'lxi'
            : 'lxii'
          : day === 'milk'
            ? sign < 0
              ? 'liii'
              : 'liv'
            : sign < 0
              ? 'viii'
              : 'ix',
        216,
        609,
      );
    });
    const p = mesh(
      page,
      new T.PlaneGeometry(width - 0.002, depth - 0.006),
      flat(0xffffff, { map: note, emissive: 0x302714, emissiveMap: note }),
      0,
      0.0126,
      0,
    );
    p.rotation.x = -PI / 2;
  }
  box(g, 0.013, 0.004, 0.091, plum(), 0.019, 0.024, 0.141);
  box(g, 0.031, 0.006, 0.021, gold(), 0.019, 0.023, 0.178);
}
import { talkingCase, lastWord } from './talking-case.js';
import { pad } from './carbon.js';
import { runner, saucer } from './runners.js';
const pieces = {
  saucer,
  carbonPage: pad,
  courierRed: (g) => runner(g),
  courierBlue: (g) => runner(g, true),
  talkingCase,
  lastWord,
  pass: (g) => pass(g),
  stub: (g) => pass(g, 1),
  join: (g) => pass(g, 2),
  glimmer: () => {},
  guestBook,
  daybook: (g) => guestBook(g, 'tea'),
  missedDay: (g) => guestBook(g, 'milk'),
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['post' + i, postArt(i)])),
  ...Object.fromEntries(Array.from({ length: 5 }, (_, i) => ['cup' + i, glaze(i)])),
  trickWeight,
  horn: speakingHorn,
  measure: rainGlass,
  tickets: counterTray,
  pipDinner,
  milkJug,
  applePost: postOffice,
  bellBox,
  note: (g) => letter(g, false),
  sealed: (g) => letter(g, true),
  bell: chime,
  dial,
  pull,
  feather,
  key,
  ribbon: streamer,
  clip,
  spool,
  balance: gauge,
  camera: boxCamera,
  cantorPhoto: (g) => printOn(g, 'photo'),
  cantorFrame: (g) => printOn(g, 'earlier'),
  cantorGlass: (g) => printOn(g, 'glass'),
  cloth,
  paw,
  mirror,
  oldLamp: (g) => lantern(g, true),
  newLamp: (g) => lantern(g, false),
  pearl: mothFlight,
  brass: (g) => weight(g, gold()),
  red: (g) => weight(g, plum()),
  green: (g) => weight(g),
  silver: (g) => weight(g, silver()),
  china(g) {
    const bowl = part(g);
    const ceramic = flat(0xffeaca, { roughness: 0.4 });
    const band = flat(0x2a6374);
    turned(
      bowl,
      0,
      0,
      0,
      [
        [0.16, 0],
        [0.163, 0.014],
        [0.153, 0.09],
        [0.117, 0.164],
        [0.086, 0.18],
        [0.081, 0.191],
        [0.081, 0.198],
        [0, 0.198],
      ],
      ceramic,
      26,
    );
    for (const [v, r] of [
      [0.011, 0.164],
      [0.04, 0.162],
      [0.147, 0.13],
      [0.189, 0.088],
    ])
      loop(bowl, r, 0.005, band, 0, v, 0);
    arc(
      bowl,
      [
        [0.142, 0.038, 0],
        [0.21, 0.031, 0],
        [0.226, 0.106, 0],
        [0.165, 0.14, 0],
        [0.113, 0.131, 0],
      ],
      0.016,
      ceramic,
      18,
    );
    for (let j = 0; j < 14; j++) {
      const a = (j * PI) / 7;
      const mark = sphere(bowl, 0.013, j % 2 ? gold() : band, 0.155 * sin(a), 0.08, 0.155 * cos(a));
      mark.scale.y = 1.68;
    }
    arc(
      g,
      [
        [0.012, 0.012, -0.065],
        [0.014, 0.012, -0.221],
        [-0.137, 0.008, -0.274],
        [-0.226, 0.009, -0.164],
        [-0.208, 0.005, -0.084],
      ],
      0.007,
      flat(0xcc806b),
      20,
    );
    return (t) => {
      const a = Math.max(0, sin(2.14 * t)) ** 8;
      bowl.rotation.z = 0.113 * a * sin(t * 19);
      bowl.position.y = 0.164 * Math.abs(bowl.rotation.z) + 0.002;
    };
  },
  mug: (g) => g.add(model('mug', 0.132)),
  cheese: (g) => g.add(model('cheese', 0.091)),
  book: (g) => {
    const p = model('book', 0.248, 'w');
    p.rotation.x = -PI / 2;
    p.position.y = -new T.Box3().setFromObject(p).min.y + 0.003;
    g.add(p);
  },
};
function siblings(g) {
  const members = [
    ['Tuck', -0.173, -0.064],
    ['Gilly', 0.173, -0.042],
    ['Minnow', 0.016, 0.099],
  ].map(([name, x, z]) => {
    const group = part(g, x, 0, z),
      animate = player(group, name);
    return { x, z, animate };
  });
  let yaw = null;
  return (t, state, dt, p) => {
    const dx = p.x - g.position.x,
      dz = p.z - g.position.z;
    if (yaw === null || hypot(dx, dz) > 1.55) yaw = Math.atan2(dx, dz);
    g.rotation.y = yaw;
    const local = { x: dx * cos(yaw) - dz * sin(yaw), z: dz * cos(yaw) + dx * sin(yaw) };
    for (const { x, z, animate } of members) animate(t + x * 9 - z, state, dt, local);
  };
}
// Nettle keeps her reading glasses on a thread behind both ears. The
// scale here is the rat mesh's bind pose, before its world transform.
function spectacles(who) {
  const head = part(who.mesh.skeleton.bones[2]);
  const patina = flat(0xf4ba56, { metalness: 0.43, roughness: 0.344 });
  const glass = flat(0x99dddd, {
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    metalness: 0.17,
    roughness: 0.22,
    side: T.DoubleSide,
  });
  const silk = flat(0x0e8071);
  for (const side of [-1, 1]) {
    const rim = part(head, 0.0095 * side, 0.0043, 0.01135);
    rim.rotation.y = 0.677 * side;
    rim.rotation.x = -0.08;
    loop(rim, 0.00522, 0.00059, patina).rotation.x = 0;
    mesh(rim, new T.CircleGeometry(0.00521, 20), glass);
    arc(
      head,
      [
        [0.01355 * side, 0.00455, 0.00818],
        [0.0137 * side, 0.0058, 0.00453],
        [0.012 * side, 0.004, -0.0026],
        [0.0128 * side, 0.001, -0.0033],
      ],
      0.00047,
      patina,
      10,
    );
    arc(
      head,
      [
        [0.0125 * side, 0.002, -0.003],
        [0.013 * side, -0.004, -0.005],
        [0.011 * side, -0.005, -0.01],
      ],
      0.00054,
      silk,
      9,
    );
  }
  arc(
    head,
    [
      [-0.0057, 0.0042, 0.0149],
      [0, 0.006, 0.0159],
      [0.0057, 0.0042, 0.0149],
    ],
    0.00053,
    patina,
    7,
  );
  const shawl = part(who.mesh.skeleton.bones[1], 0, 0.001, 0.002);
  for (let i = 0; i < 3; i++) {
    const fold = loop(shawl, 0.0124 + i * 0.0002, 0.00235, silk, 0, 0.0008 * i, -0.0017 * i);
    fold.rotation.x = 1.421;
  }
  sphere(shawl, 0.00284, patina, 0.01, -0.008, 0.003);
}
// The light ear and dark stocking on the ledger's old photograph survive
// the turn of Ash's head. Clary has a mask, half a moustache and spats.
export function streetCoat(actor, name, retouched = false) {
  const old = name === 'Ash',
    m = actor.mesh.material;
  const cook = m.onBeforeCompile;
  m.onBeforeCompile = function (shader, ...args) {
    cook.call(this, shader, ...args);
    shader.vertexShader =
      'varying vec3 coatPos;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncoatPos=position;');
    const tint = old
      ? `
      vec3 base=vec3(.31,.295,.28)*(.122+textureTone*.93);
      float ear=smoothstep(.31,.331,coatPos.y)*smoothstep(.194,.241,coatPos.z)*smoothstep(.006,.031,coatPos.x);
      ${retouched ? `ear=max(ear,smoothstep(.321,.338,coatPos.y+noise*.008)*smoothstep(.194,.241,coatPos.z)*smoothstep(.006,.031,-coatPos.x));` : ''}
      float ankle=1.-smoothstep(.092,.112,coatPos.y+noise*.008);
      float cheeks=(1.-smoothstep(.021,.063,length((headPos-vec3(0.,-.021,.032))*vec3(.92,1.2,.8))))*.56;
      base=mix(base,ivory,max(max(ear,cheeks),bib*.712));
      base=mix(base,ink*.41,ankle);
      ${retouched ? `base=mix(base,ivory,smoothstep(.014,.027,coatPos.x)*(1.-smoothstep(.028,.046,coatPos.y+noise*.008))*smoothstep(.04,.1,coatPos.z));` : ''}`
      : `
      vec3 base=ink*vec3(.73,.768,.801);
      float shoes=1.-smoothstep(.037,.078,coatPos.y+noise*.014);
      float muzzle=1.-smoothstep(.028,.062,length((headPos-vec3(.036,-.023,.04))*vec3(1.1,1.,.714)));
      float blaze=(1.-smoothstep(.0,.021,abs(headPos.x-.012+noise*.003)))*smoothstep(.0,.04,headPos.z);
      float chest=(1.-smoothstep(.034,.068,abs(coatPos.x)))*smoothstep(.078,.19,coatPos.z)*(1.-smoothstep(.145,.276,coatPos.y))*smoothstep(.124,.167,coatPos.y);
      base=mix(base,ivory,max(max(chest,shoes),max(muzzle,blaze)));`;
    shader.fragmentShader =
      'varying vec3 coatPos;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      float v=dot(diffuseColor.rgb,vec3(.43,.421,.149));
      float textureTone=pow(v,.919);
      float bib=smoothstep(.489,.817,diffuseColor.b/(diffuseColor.r+.017));
      float noise=sin(coatPos.x*317.)*sin(coatPos.y*234.)+.527*sin(coatPos.z*270.);
      vec3 headPos=coatPos-vec3(0.,.292,.277);
      vec3 ivory=vec3(1.,.931,.808)*(.259+.817*sqrt(v));
      vec3 ink=vec3(.108,.093,.087)*(.163+textureTone);
      ${tint}
      diffuseColor.rgb=base;`,
      );
  };
  m.customProgramCacheKey = () => (old ? 'street-ash-' + +retouched : 'street-clary-1');
  actor.group.scale.setScalar(old ? 1.094 : 0.981);
  actor.group.traverse((o) => {
    if (o.material?.color?.getHex() === 0x06777c) o.material.color.set(old ? 0x895d34 : 0xdd663b);
    if (o.material?.name === 'SHD_eye')
      o.material.color.setRGB(...(old ? [1.41, 1.23, 0.523] : [1.259, 1.72, 0.715]));
  });
}
function player(g, name) {
  if (name === 'Family') return siblings(g);
  const kitten = name === 'Tuck' || name === 'Gilly';
  const cat = name === 'Sable' || name === 'Finch' || name === 'Ash' || name === 'Clary' || kitten;
  const who = actor(g, cat ? 'cat' : 'rat');
  const m = who.mesh.material;
  if (name === 'Ash' || name === 'Clary') {
    streetCoat(who, name);
  } else if (name === 'Finch') {
    // A seal-point coat painted in the cat's bind pose, so the markings
    // stay with the moving head, ear tips, tail and legs.
    const cook = m.onBeforeCompile;
    m.onBeforeCompile = function (shader, ...args) {
      cook.call(this, shader, ...args);
      shader.vertexShader =
        'varying vec3 birth;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n birth=position;');
      shader.fragmentShader =
        'varying vec3 birth;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        #include <map_fragment>
        float pigment=dot(diffuseColor.rgb, vec3(.50,.34,.16));
        float mask=length((birth-vec3(0.,.292,.277))*vec3(1.08,1.24,.93));
        float face=1.-smoothstep(.04,.091,mask);
        float ears=smoothstep(.316,.353,birth.y);
        float tail=1.-smoothstep(-.24,-.157,birth.z);
        float sock=1.-smoothstep(.054,.173,birth.y+.012*sin(birth.x*61.));
        float point=max(max(face,ears),max(tail,sock));
        float under=1.-smoothstep(.101,.277,birth.y);
        vec3 coat=(vec3(.84,.598,.4)+under*.2)*(.372+.675*sqrt(pigment));
        vec3 cocoa=vec3(.164,.089,.067)*(.132+pow(pigment,.68)*.744);
        diffuseColor.rgb=mix(coat,cocoa,point);
      `,
        );
    };
    m.customProgramCacheKey = () => 'finch-seal-v1';
    who.group.scale.setScalar(1.056);
    who.group.traverse((o) => {
      if (o.material?.color?.getHex() === 0x06777c) o.material.color.set(0x574574);
      if (o.material?.name === 'SHD_eye') o.material.color.setRGB(0.31, 1.19, 4.16);
    });
  } else if (cat) {
    // Cool slate tabby with white socks and cheek fur. Retain the source
    // fur normals, whiskers, hand-shaped eyelids and separate eye surfaces.
    const cook = m.onBeforeCompile;
    m.onBeforeCompile = function (shader, ...args) {
      cook.call(this, shader, ...args);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
       #include <map_fragment>
       float pigment=dot(diffuseColor.rgb,vec3(.31,.53,.16));
       float bib=smoothstep(.41,.84,diffuseColor.b/(.025+diffuseColor.r));
       vec3 ink=vec3(.36,.49,.68)*(.011+pow(pigment,1.34)*.78);
       diffuseColor.rgb=mix(ink,vec3(.96,.972,.98)*pigment,bib*.88);
     `,
      );
    };
    m.customProgramCacheKey = () => 'sable-slate-1';
    who.group.scale.setScalar(kitten ? (name === 'Tuck' ? 0.617 : 0.567) : 1.074);
    if (kitten) {
      const head = who.group.getObjectByName('head');
      if (head) head.scale.setScalar(1.156);
      const scale = name === 'Tuck' ? 0.82 : 1.64;
      m.color.setRGB(scale, scale, scale);
    }
    who.group.traverse((o) => {
      if (o.material?.color?.getHex() === 0x06777c)
        o.material.color.set(name === 'Tuck' ? 0xffaa2b : name === 'Gilly' ? 0x2f85dd : 0xb43235);
      if (o.material?.name === 'SHD_eye') o.material.color.setRGB(0.726, 1.582, 1.237);
    });
  } else if (name === 'Rye') {
    who.group.scale.setScalar(1.338);
    const cook = m.onBeforeCompile;
    m.onBeforeCompile = function (shader, ...args) {
      cook.call(this, shader, ...args);
      shader.vertexShader =
        'varying vec3 born;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nborn=position*2.84;');
      shader.fragmentShader =
        'varying vec3 born;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
       #include <map_fragment>
       float grey=dot(diffuseColor.rgb,vec3(.31,.51,.18));
       float ear=smoothstep(.008,.014,born.x)*smoothstep(.058,.075,born.y)*smoothstep(.036,.045,born.z);
       float bib=1.-smoothstep(.005,.031,length((born-vec3(0.,.049,.067))*vec3(1.1,1.,.84)));
       vec3 coal=vec3(.253,.267,.294)*(.119+sqrt(grey)*1.64);
       diffuseColor.rgb=mix(coal+diffuseColor.rgb*.3,vec3(.943,.897,.809)*(.751+.871*sqrt(grey)),max(ear,bib*.938));
      `,
        );
    };
    m.customProgramCacheKey = () => 'rye-pale-right-1';
    loop(who.group, 0.031, 0.0028, flat(0x18786d), 0, 0.048, 0.036).rotation.set(1.29, 0, 0);
    sphere(who.group, 0.0051, gold(), 0, 0.017, 0.047);
  } else if (name === 'Marl') {
    // A dark hood, one patch above the left eye and an enamel transit token.
    who.group.scale.setScalar(1.257);
    const cook = m.onBeforeCompile;
    m.onBeforeCompile = function (shader, ...args) {
      cook.call(this, shader, ...args);
      shader.vertexShader =
        'varying vec3 hair;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhair=position*2.84;');
      shader.fragmentShader =
        'varying vec3 hair;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      float grey=dot(diffuseColor.rgb,vec3(.29,.55,.16));
      float hood=smoothstep(.003,.015,hair.z+.014*sin(181.*hair.x))*smoothstep(.004,.034,hair.y);
      float brow=1.-smoothstep(.003,.014,length((hair-vec3(-.013,.063,.078))*vec3(1.,1.3,.8)));
      float spots=smoothstep(.014,.022,hair.y)*smoothstep(-.02,.004,hair.z-.023*cos(191.*hair.x));
      vec3 coat=mix(vec3(.91,.824,.749)*(.29+sqrt(grey)*1.67),vec3(.161,.159,.196)*(.309+sqrt(grey)*1.65),max(hood,spots));
      diffuseColor.rgb=mix(coat+diffuseColor.rgb*.156,vec3(.92,.577,.251),brow);
      `,
        );
    };
    m.customProgramCacheKey = () => 'marls-hood';
    loop(who.group, 0.031, 0.003, flat(0x425599), 0, 0.048, 0.034).rotation.set(1.277, 0, 0);
    const badge = part(who.group);
    badge.position.set(0, 0.019, 0.057);
    badge.rotation.x = 0.68;
    cyl(badge, 0.009, 0.009, 0.002, gold(), 0, 0, 0).rotation.x = PI * 0.5;
    box(badge, 0.011, 0.007, 0.003, flat(0x326891), 0, -0.004, 0.003);
    box(badge, 0.006, 0.0018, 0.002, flat(0xffebca), 0, -0.001, 0.005);
  } else if (name === 'Briar') {
    // The old teacher has a snowy nape, ink-dark hands and a coral thread.
    who.group.scale.setScalar(1.307);
    const cook = m.onBeforeCompile;
    m.onBeforeCompile = function (shader, ...args) {
      cook.call(this, shader, ...args);
      shader.vertexShader =
        'varying vec3 born;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nborn=position*2.84;');
      shader.fragmentShader =
        'varying vec3 born;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        #include <map_fragment>
        float grey=dot(diffuseColor.rgb,vec3(.33,.50,.17));
        float ink=1.-smoothstep(.013,.021,born.y+.002*sin(born.x*610.));
        float snow=smoothstep(.017,.067,born.y)*smoothstep(-.059,.007,born.z)*(1.-smoothstep(.048,.077,born.z));
        vec3 cream=vec3(1.,.893,.735)*(.298+sqrt(grey)*1.32);
        diffuseColor.rgb=mix(mix(diffuseColor.rgb*vec3(3.,2.11,1.66),cream,snow),vec3(.034,.027,.025),ink);
      `,
        );
    };
    m.customProgramCacheKey = () => 'briar-coral-1';
    const band = loop(who.group, 0.031, 0.0023, flat(0xe04240), 0, 0.048, 0.036);
    band.rotation.set(1.277, 0, 0);
    sphere(who.group, 0.0046, gold(), 0, 0.017, 0.048);
  } else if (name === 'Nettle') {
    who.group.scale.setScalar(1.467);
    m.color.setRGB(3.124, 3.2, 3.457);
    spectacles(who);
  } else {
    who.group.scale.setScalar(name === 'Kite' ? 1.36 : name === 'Minnow' ? 0.92 : 1.169);
    m.color.setRGB(
      ...(name === 'Kite'
        ? [2.473, 2.199, 2.178]
        : name === 'Minnow'
          ? [2.781, 1.434, 0.751]
          : [1.668, 1.21, 0.84]),
    );
    const token = part(who.group);
    const band = loop(token, 0.027, 0.004, name === 'Minnow' ? gold() : green(), 0, 0.06, 0.029);
    band.rotation.set(1.18, 0, 0);
    band.scale.x = 0.91;
    sphere(token, 0.006, gold(), 0, 0.035, 0.041);
  }
  let yaw;
  return (t, state, dt, p, speed = 0) => {
    const dx = p.x - g.position.x,
      dz = p.z - g.position.z;
    const goal = state?.facing ?? Math.atan2(dx, dz);
    if (yaw == null || state?.snap) yaw = goal;
    if (state?.speak) who.call();
    const delta = Math.atan2(sin(goal - yaw), cos(goal - yaw));
    const turn = delta * Math.min(1, dt * (speed > 0 ? 10 : 4.8));
    yaw += turn;
    who.set(
      0,
      0,
      0,
      yaw,
      dt,
      speed ? speed / who.group.scale.x : (Math.abs(turn) * 0.073) / Math.max(0.001, dt),
      0,
      0,
      (state?.glance ?? 0.4 * delta) + 0.15 * sin(t * 0.842),
      state?.rest ?? false,
    );
  };
}

let glintMap;
function gleam(g, kind) {
  glintMap ??= canvasTex(128, 128, (c) => {
    const fade = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [u, color] of [
      [0, '#fffacf'],
      [0.17, '#ffdf97ba'],
      [0.48, '#ffad4455'],
      [1, '#ff983800'],
    ])
      fade.addColorStop(u, color);
    c.fillStyle = fade;
    c.fillRect(0, 0, 128, 128);
  });
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: glintMap,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  sprite.scale.set(0.274, 0.212, 1);
  sprite.position.set(kind === 'ribbon' ? 0.31 : 0.04, 0.054, 0.048);
  g.add(sprite);
  sprite.visible = false;
  return sprite;
}

export function gallery(root, hero) {
  const stock = [];
  function create(kind) {
    const g = part(root);
    let tick;
    const animal = member(kind);
    if (animal) tick = player(g, kind);
    else {
      const prop = part(g);
      if (!pieces[kind]) throw Error('Unknown clue ' + kind);
      tick = pieces[kind](prop);
      if (typeof tick !== 'function') tick = null;
      if (!['ribbon', 'paw', 'note', 'sealed', 'cloth', 'glimmer', 'pearl', 'oldLamp', 'newLamp'].includes(kind))
        shadow(g, 0.3, 0.207).position.y = 0.003;
    }
    const glint = animal ? null : gleam(g, kind);
    const obj = { g, kind, tick, glint, animal, site: null };
    stock.push(obj);
    return obj;
  }
  function clear() {
    for (const o of stock) {
      o.g.visible = false;
      o.linger = o.site = null;
    }
  }
  function arrange(sites) {
    for (const o of stock) {
      if (o.site) o.linger = parting(o, hero, sites);
      if (
        o.linger &&
        sites.some(
          (s) =>
            s.prop === o.kind &&
            s.obj?.g !== o.g &&
            Math.hypot(o.g.position.x - s.point.x, o.g.position.z - s.point.z) < 5.1,
        )
      )
        o.linger = null;
      o.g.visible = !!o.linger;
      o.site = null;
    }
    for (const site of sites) {
      const { prop, point } = site;
      if (!prop) continue;
      const item = stock.find((o) => o.kind === prop && !o.site && !o.linger) ?? create(prop);
      item.g.position.set(point.x, point.y, point.z);
      item.g.rotation.y = item.animal ? 0 : point.dir;
      if (item.glint) {
        item.glint.visible = false;
        if (site.gleam || site.prop === 'glimmer') item.glint.position.set(...(site.gleam || [0, 0.079, 0]));
      }
      item.g.visible = true;
      item.site = site;
      site.obj = item;
    }
  }
  function update(dt, t, p) {
    for (const o of stock) {
      if (o.linger) {
        linger(o, p, dt, t);
        continue;
      }
      const { g, tick, site, glint, animal } = o;
      if (site) {
        if (glint) glint.visible = false;
        const dx = p.x - g.position.x,
          dz = p.z - g.position.z;
        g.visible = dx * dx + dz * dz < (animal ? 324 : 169);
        if (g.visible && tick) {
          const play = site.perform?.(g.position, dt, t, p);
          if (play?.vanish) {
            g.visible = false;
            continue;
          }
          tick(t, play ?? site.indicator ?? null, dt, play?.target ?? p, play?.speed ?? 0);
        }
      }
    }
  }
  return { arrange, update, clear };
}

// A conversational two-shot. The view is sampled once, leaving free look
// untouched. Reject angles that would put a wall or railing across the shot.
export function portrait(point, name, p) {
  const cat = name === 'Sable' || name === 'Finch' || name === 'Ash' || name === 'Clary',
    family = name === 'Family',
    smallCat = name === 'Tuck' || name === 'Gilly';
  const dx = p.x - point.x,
    dz = p.z - point.z,
    d = Math.max(0.15, hypot(dx, dz));
  const focus = new T.Vector3(point.x, point.y + (cat ? 0.196 : family || smallCat ? 0.123 : 0.074), point.z);
  const rise = point.below ? 0.051 : family ? 0.272 : cat ? 0.267 : smallCat ? 0.216 : 0.147,
    radius = point.below ? 0.399 : family ? 1.044 : cat ? 1.022 : smallCat ? 0.662 : 0.493;
  for (const angle of family
    ? [0.55, -0.55, 0.86, -0.86, 1.2, -1.2]
    : [0.88, -0.88, 1.16, -1.16, 1.68, -1.68, 2.31, -2.31]) {
    if (
      point.district === 'gate' &&
      point.z + (radius * (dz * cos(angle) - dx * sin(angle))) / d > 7.42 &&
      Math.abs(angle) < 1
    )
      continue;
    const eye = new T.Vector3(
      (radius * (dx * cos(angle) + dz * sin(angle))) / d,
      rise,
      (radius * (dz * cos(angle) - dx * sin(angle))) / d,
    );
    const len = eye.length();
    eye.normalize();
    if (rayColliders(...focus.toArray(), ...eye.toArray(), len + 0.054) < len + 0.03) continue;
    eye.multiplyScalar(len).add(focus);
    focus.y -= cat ? 0.096 : 0.056;
    return { eye, focus };
  }
  return null;
}

export function inspection(site, p, form) {
  const q = site.point;
  if (site.shot) {
    const [x, y, z, dy = 0, fov = 40] = site.shot;
    const focus = new T.Vector3(q.x, q.y + dy, q.z);
    const eye = new T.Vector3(q.x + x, q.y + y, q.z + z);
    return { eye, focus, fov };
  }
  if (site.prop === 'trickWeight') {
    const low = form === 'rat';
    const focus = new T.Vector3(q.x, q.y + (low ? 0.089 : 0.136), q.z + 0.02);
    const eye = new T.Vector3(q.x - 0.025, q.y + (low ? 0.073 : 0.494), q.z + (low ? 0.369 : 0.134));
    return { eye, focus, fov: 36 };
  }
  if (
    !q.sash &&
    ![
      'key',
      'mug',
      'horn',
      'measure',
      'spool',
      'sealed',
      'bell',
      'balance',
      'camera',
      'book',
      'mirror',
      'cloth',
      'paw',
      'feather',
    ].includes(site.prop)
  )
    return null;
  const { x, y, z, nx, nz } = q;
  const dx = p.x - x,
    dz = p.z - z;
  const high = site.prop === 'measure' || site.prop === 'horn';
  const target = new T.Vector3(x, y + (high ? 0.146 : 0.035), z);
  const side = q.sash ? Math.sign(dx * nx + dz * nz || 1) : 1;
  const rot = q.sash ? q.dir + (side < 0 ? PI : 0) : Math.atan2(dx, dz);
  const distance = q.sash ? 0.72 : 0.635;
  const alt = q.below ? 0.067 : high ? 0.232 : 0.42;
  if (site.prop === 'ribbon') target.x += 0.16;
  for (const shift of [0.74, -0.74, 0, 1.483, -1.483, 2.01, -2.01]) {
    const eye = new T.Vector3(distance * sin(rot + shift), alt, distance * cos(rot + shift));
    const len = eye.length();
    eye.normalize();
    if (rayColliders(...target.toArray(), ...eye.toArray(), len + 0.035) < len + 0.03) continue;
    eye.multiplyScalar(len).add(target);
    if (hypot(eye.x - p.x, eye.z - p.z) < 0.289 && eye.y < p.y + 0.573) continue;
    const focus = target.clone();
    focus.y -= q.below ? 0.035 : 0.103;
    return { eye, focus };
  }
  return null;
}

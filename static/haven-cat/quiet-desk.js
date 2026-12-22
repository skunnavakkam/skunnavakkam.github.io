// The clue at Button's place. The grooves sit on the actual floorboards.
// A torn scrap curls away from the floor, beside the tool she used.
import { THREE as T, canvasTex, flat } from './engine.js';
import { at, mesh } from './details.js';

const { sin, cos, PI } = Math;

function floorMarks(c, w, h) {
  const k = 1024 / 0.285;
  c.save();
  c.translate(w / 2, h / 2);
  c.fillStyle = '#2c1409a0';
  c.shadowColor = '#1f1108e8';
  c.shadowBlur = 26;
  c.shadowOffsetX = 7;
  c.shadowOffsetY = 12;
  c.save();
  c.translate(-0.033 * k, 0.037 * k);
  c.rotate(0.13);
  c.fillRect(-0.094 * k, -0.061 * k, 0.188 * k, 0.122 * k);
  c.restore();
  c.translate(0.123 * k, 0.001 * k);
  c.rotate(0.31);
  c.shadowBlur = 11;
  c.shadowOffsetX = 5;
  c.shadowOffsetY = 8;
  c.fillRect(-13, -125, 26, 422);
  c.fillRect(-41, -174, 82, 50);
  for (const t of [-12, -4, 4, 12]) c.fillRect(t * 0.001 * k - 6, -314, 12, 145);
  c.restore();
  const offsetX = w / 2 - 0.1815 * k,
    offsetY = h / 2 - 0.108625 * k;
  c.translate(offsetX, offsetY);
  const letters = new Path2D(
    'M120 215L112 47L171 48L198 68L196 104L166 122L116 125L185 122L211 157L199 197L175 211L116 209 ' +
      'M245 39L251 181L273 210L317 204L339 180L343 50 ' +
      'M378 62L481 46 M425 56L434 210 ' +
      'M512 41L620 52 M568 51L562 199 ' +
      'M686 47L655 70L647 163L670 203L720 211L748 184L746 77L719 49L683 44 ' +
      'M786 212L796 45L876 211L884 38',
  );
  c.lineJoin = 'bevel';
  for (const [x, y, width, color] of [
    [4, 6, 10, '#ffde9d'],
    [0, -2, 13, '#522310'],
    [-2, -2, 7, '#341c12'],
    [1, 2, 5, '#ae6f39'],
    [1, 3, 2, '#f5c985'],
    [-7, 10, 2, '#ffc9948f'],
    [-12, -6, 2, '#532411af'],
  ]) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(letters);
    c.restore();
  }
  // Broken edges catch the light. Two false starts before the B.
  c.fillStyle = '#ffdda0';
  for (let i = 0; i < 139; i++) {
    const x = 95 + 795 * (0.5 + 0.5 * sin(i * 32.9)),
      y = 34 + 175 * (0.5 + 0.5 * cos(i * 54.74));
    if (c.isPointInStroke(letters, x + offsetX, y + offsetY)) c.fillRect(x, y, 3 + (i % 6), 2);
  }
  c.stroke(new Path2D('M68 95L72 133M57 111L61 155M914 195L957 180M114 237L233 213'));
}

function sketch(c, w, h) {
  c.fillStyle = '#fff4d6ed';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = '#8096a556';
  c.lineWidth = 2;
  for (let y = 54; y < h; y += 49) c.strokeRect(0, y, w, 0.7);
  c.fillStyle = '#cf736555';
  c.fillRect(91, 0, 4, h);
  c.lineCap = c.lineJoin = 'round';
  // Uneven double pencil strokes on the bell, its blanket and the tassels.
  function pencil(d, fill, ink = '#653e2b', width = 7) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke(p);
    c.save();
    c.translate(5, -4);
    c.strokeStyle = ink + '8c';
    c.lineWidth = 2;
    c.stroke(p);
    c.restore();
    return p;
  }
  pencil('M376 130Q339 36 414 30Q482 36 442 124L417 111Q443 56 409 56Q379 53 400 113Z', '#e0a036');
  pencil('M371 451Q405 554 460 457Z', '#e89a32');
  pencil('M209 401C291 290 217 105 391 90C584 55 535 269 626 380L618 425Q425 512 216 452Z', '#f4be45c7');
  pencil('M295 222Q301 157 351 144M374 134L399 130M234 413Q419 452 602 391', null, '#fff1ae', 14);
  const shawl = pencil('M192 222Q354 286 589 192L643 357Q489 461 211 383Z', '#368e85', '#153f44', 9);
  c.save();
  c.clip(shawl);
  for (let i = 0; i < 11; i++) {
    c.fillStyle = i % 2 ? '#13535b69' : '#b2e9af54';
    c.fillRect(203 + i * 44, 184, 21, 280);
  }
  for (let j = 0; j < 3; j++) pencil('M192 ' + (224 + j * 58) + 'q220 55 460 -49', null, '#f9e7ae', 5);
  c.restore();
  for (let i = 0; i < 9; i++) {
    const x = 571 + 6 * i,
      y = 202 + 18 * i;
    pencil('M' + x + ' ' + y + 'q36 -23 50 -16', null, '#174850', 5);
  }
  pencil('M363 311Q414 262 466 289Q492 335 455 365Q358 371 363 311Z', '#e5ae46');
  for (const x of [398, 434]) for (const y of [314, 339]) c.fillRect(x - 6, y - 6, 11, 11);
  pencil('M395 309l44 36m-42 -3l42 -35', null, '#734722', 7);
  // A paw print in the same ink as Button's Leaf pennant.
  c.translate(709, 418);
  c.rotate(-0.5);
  c.fillStyle = '#1c625ccd';
  for (const [x, y, r] of [
    [-42, -33, 11],
    [-16, -56, 14],
    [16, -55, 13],
    [41, -30, 10],
    [0, 0, 32],
  ]) {
    c.beginPath();
    c.ellipse(x, y, r, r > 20 ? r * 0.76 : r * 1.46, x / 83, 0, 2 * PI);
    c.fill();
  }
}

function fork(g, trim) {
  // Extrude the silhouette and bend it up through the neck and the tines.
  const shape = new T.Shape();
  shape.moveTo(0, -96);
  shape.bezierCurveTo(-17, -96, -3, -54, -4, 17);
  shape.bezierCurveTo(-4, 32, -16, 25, -14, 53);
  for (const x of [-12, -4, 4, 12]) {
    shape.lineTo(x - 0.9, 89);
    shape.lineTo(x + 0.9, 89);
    shape.lineTo(x + 2.5, 51);
    if (x < 12) shape.quadraticCurveTo(x + 4, 43, x + 5.5, 51);
  }
  shape.bezierCurveTo(16, 25, 4, 32, 4, 17);
  shape.bezierCurveTo(3, -54, 17, -96, 0, -96);
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 1.3,
    steps: 1,
    bevelSegments: 2,
    bevelSize: 0.53,
    bevelThickness: 0.45,
  });
  const v = geo.attributes.position;
  const colors = new T.BufferAttribute(new Float32Array(v.count * 3), 3);
  for (let i = 0; i < v.count; i++) {
    const y = v.getY(i),
      x = v.getX(i);
    const bend = sin(0.062 * (y + 20));
    v.setZ(i, v.getZ(i) + 4.6 * (1 + bend));
    const sheen = 0.65 + 0.38 * bend - 0.17 * sin(x * 0.22) + 0.026 * v.getZ(i);
    colors.setXYZ(i, sheen * 1.06, sheen, sheen * 0.96);
  }
  geo.setAttribute('color', colors);
  geo.computeVertexNormals();
  const utensil = at(0.123, 0.001, 0.001, -0.31, g);
  const steel = flat(0xfffbf2, {
    vertexColors: true,
    roughness: 0.27,
    metalness: 0.34,
    emissive: 0xadb0b2,
    emissiveIntensity: 0.16,
  });
  const item = mesh(utensil, geo, steel);
  item.rotation.x = -PI / 2;
  item.scale.setScalar(0.001);
  const inlay = mesh(utensil, new T.SphereGeometry(0.0053, 10, 8), trim, 0, 0.0105, 0.084);
  inlay.scale.set(0.91, 0.27, 1.33);
}
export function deskEvidence(g, keep, trim) {
  function paint(draw, decal) {
    const map = keep(canvasTex(decal ? 1408 : 800, decal ? 928 : 512, draw, decal ? undefined : 'linen'));
    return keep(
      new T.MeshStandardMaterial({
        map,
        roughness: 0.94,
        transparent: decal,
        depthWrite: !decal,
        emissiveMap: map,
        emissive: 0xffefd6,
        emissiveIntensity: decal ? 0.33 : 0.49,
        side: decal ? T.FrontSide : T.DoubleSide,
      }),
    );
  }
  const cut = mesh(
    g,
    new T.PlaneGeometry((0.285 * 1408) / 1024, (0.285 * 928) / 1024),
    paint(floorMarks, true),
    0,
    0.001,
    0,
  );
  cut.rotation.x = -PI / 2;
  cut.castShadow = false;
  const paper = new T.PlaneGeometry(0.195, 0.125, 32, 16);
  const v = paper.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i) * 10,
      y = v.getY(i) * 16;
    if (y < -0.97 || y > 0.97 || x < -0.96) v.setY(i, v.getY(i) + 0.0016 * sin(i * 57.6));
    v.setZ(i, 0.001 * (1 + sin(x * 5 + y)) + 0.024 * Math.max(0, x + y - 1) ** 3 + 0.008 * Math.abs(x) ** 7);
  }
  paper.computeVertexNormals();
  const leaf = mesh(g, paper, paint(sketch, false), -0.033, 0.004, 0.037);
  leaf.rotation.order = 'YXZ';
  leaf.rotation.set(-PI / 2, -0.13, 0);
  fork(g, trim);
}
export function inspectDesk({ pos: [x, z], y }, camera) {
  const eye = new T.Vector3(x + 0.015, y + 0.396, z + 0.199);
  const focus = new T.Vector3(x - 0.012, y + 0.003, z + 0.042);
  const distance = eye.distanceTo(focus);
  return {
    eye,
    focus,
    detail: true,
    get fov() {
      const span = Math.max(0.157, 0.206 / camera.aspect);
      return (360 / PI) * Math.atan(span / distance);
    },
  };
}

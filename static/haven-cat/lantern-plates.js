// Glass positives made in the loft. A pair is inked separately; overlapping
// the emulsion darkens shared lines and leaves a coloured fringe on movement.
import { THREE as T } from './engine.js';
import { mesh } from './details.js';
const { PI, sin, cos } = Math;
function profile(c, d) {
  c.fill(new Path2D(d));
}
function cat(c) {
  // A sitting cat with the tail folded over its toes.
  profile(
    c,
    'M 118 52 C 132 47 157 44 174 51 L 203 19 Q 210 40 206 77 Q 211 93 223 98 L 218 109 Q 207 119 198 125 L 180 127 Q 168 142 175 168 Q 191 199 179 235 L 166 267 L 172 314 Q 198 315 199 329 L 194 333 L 143 334 L 122 339 Q 38 363 17 310 Q -2 238 57 191 C 68 182 88 165 96 135 Q 79 120 76 86 L 89 67 Q 80 35 84 16 Z',
  );
  c.beginPath();
  c.moveTo(31, 288);
  c.bezierCurveTo(-81, 378, 97, 368, 189, 356);
  c.strokeStyle = c.fillStyle;
  c.lineCap = 'round';
  c.lineWidth = 27;
  c.stroke();
  c.globalCompositeOperation = 'destination-out';
  profile(
    c,
    'M 175 86 Q 189 77 195 81 Q 194 95 175 86 M 96 142 L 96 154 Q 143 179 171 147 L 166 139 Q 142 166 96 142 M 52 227 Q 101 212 106 254 Q 86 222 52 227 M 106 287 L 124 262 L 118 311 L 148 313 L 138 324 L 79 326 L 108 316 Z',
  );
  c.beginPath();
  c.arc(158, 173, 6, 0, PI * 2);
  c.fill();
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) {
    c.lineWidth = 1.81;
    c.beginPath();
    c.moveTo(194, 111);
    c.quadraticCurveTo(215, 107 + i * 3, 243, 92 + 17 * i);
    c.stroke();
  }
}
function rat(c) {
  profile(
    c,
    'M 86 59 Q 106 33 118 41 Q 123 15 144 25 Q 162 37 145 52 Q 160 62 164 84 Q 188 94 206 95 L 206 101 Q 184 108 157 100 Q 154 118 174 125 L 175 130 L 153 133 Q 115 122 111 110 L 103 113 Q 114 148 94 174 L 72 183 Q 92 185 93 192 L 87 195 L 43 194 C -12 181 7 102 50 86 Z',
  );
  c.strokeStyle = c.fillStyle;
  c.lineWidth = 8;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(22, 163);
  c.bezierCurveTo(-10, 217, 199, 188, 175, 222);
  c.bezierCurveTo(160, 246, 91, 229, 74, 260);
  c.stroke();
  c.globalCompositeOperation = 'destination-out';
  c.beginPath();
  c.arc(131, 64, 5, 0, PI * 2);
  c.fill();
  profile(c, 'M 125 44 Q 123 29 136 31 Q 152 32 143 46 Q 142 35 125 44 M 51 124 Q 86 137 67 168 Q 77 143 51 124');
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) {
    c.lineWidth = 1.37;
    c.beginPath();
    c.moveTo(151, 86);
    c.quadraticCurveTo(189, 73 + i * 8, 198, 67 + 13 * i);
    c.stroke();
  }
}
function plate(which) {
  const front = which === 0;
  const ink = front ? '#176270' : '#a33129',
    pale = front ? '#8fa9a1' : '#c69386';
  const layer = document.createElement('canvas');
  layer.width = 1280;
  layer.height = 608;
  const c = layer.getContext('2d');
  const line = (x, y, u, v, w = 3, col = ink) => {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  };
  const circle = (x, y, r, w = 3, col = ink) => {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.stroke();
  };
  const rect = (x, y, w, h, col = ink) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  // Registration marks belong to the scene, not to the frame.
  for (const [i, x, y] of [
    [0, 119, 104],
    [1, 1043, 86],
    [2, 203, 536],
    [3, 1156, 492],
  ]) {
    c.save();
    c.translate(x, y);
    circle(0, 0, 19, 3);
    circle(0, 0, 25, 2);
    rect(-3, -3, 6, 6);
    for (let k = 0; k < 4; k++) {
      line(0, 15, 0, k === i ? 42 : 31, k === i ? 5 : 3);
      c.rotate(PI / 2);
    }
    c.restore();
  }
  // Two halves of a sash frame. Five panes look out onto Berkeley.
  for (const y of [38, 46, 371, 382, 464]) line(55, y, 1220, y, y === 382 ? 6 : 2, pale);
  for (const x of [147, 437, 832, 1129]) {
    line(x, 37, x, 374, 8, pale);
    line(x - 8, 42, x - 8, 372, 2, pale);
  }
  for (const x of [290, 975]) line(x, 45, x, 371, 3, pale);
  for (const y of [150, 274]) for (const x of [149, 834]) line(x, y, x + 292, y, 2.7, pale);
  for (let i = 0; i < 22; i++) {
    const x = 152 + i * 44;
    if (x > 392 && x < 830) continue;
    const y = 313 + 18 * sin(i * 2.14);
    line(x, 366, x, y, 1.4, pale);
    line(x, y, x + 24, y - 17, 3, pale);
    line(x + 24, y - 17, x + 48, y, 3, pale);
    for (const k of [8, 24]) line(x + k, y + 4, x + k, y + 17, 6, pale);
  }
  rect(966, 181, 18, 184, pale);
  c.fillStyle = pale;
  profile(c, 'M 963 179 L 975 132 L 987 179 Z');
  // The clock's hands are painted on the separate plates.
  const x = 640,
    y = 190;
  for (const [r, w] of [
    [115, 7],
    [105, 1.9],
    [99, 2],
    [8, 4],
  ])
    circle(x, y, r, w);
  for (let i = 0; i < 60; i++) {
    const a = (PI * i) / 30;
    const tip = i % 5 === 0 ? 75 : 87;
    line(x + 94 * sin(a), y - 94 * cos(a), x + tip * sin(a), y - tip * cos(a), i % 5 === 0 ? 6 : 2);
  }
  const hand = (m, l, w) => {
    const a = (m * PI) / 30;
    line(x, y, x + l * sin(a), y - l * cos(a), w);
  };
  const m = front ? 6 : 21;
  hand(10 + m / 12, 51, 10);
  hand(m, 84, 5);
  // Candle and the owner's stamp. Only the later light has run down.
  const flame = front ? 346 : 405;
  rect(619, flame, 40, 463 - flame);
  line(610, 458, 668, 458, 6);
  line(639, flame, 639, flame - 14, 4);
  c.save();
  c.translate(640, flame - 21);
  c.fillStyle = ink;
  profile(c, 'M 0 -22 Q -24 10 0 13 Q 21 13 0 -22');
  c.restore();
  c.save();
  c.fillStyle = ink;
  if (front) {
    c.translate(254, 113);
    cat(c);
  } else {
    c.translate(945, 278);
    c.scale(-0.921, 0.93);
    rat(c);
  }
  c.restore();
  c.font = 'italic bold 42px Georgia';
  c.textAlign = 'center';
  c.fillStyle = ink;
  c.fillText(front ? 'Glass I' : 'Glass II', front ? 415 : 857, 549);
  if (!front) {
    c.translate(636, 535);
    c.rotate(0.785);
    rect(-8, -8, 16, 16);
  }
  return layer;
}
export function imageBox(group) {
  const surface = document.createElement('canvas');
  surface.width = 1280;
  surface.height = 608;
  const texture = new T.CanvasTexture(surface);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const mat = new T.MeshBasicMaterial({ map: texture, toneMapped: false });
  const picture = mesh(group, new T.PlaneGeometry(2.56, 1.216), mat, 10.759, 7.171, 6.523);
  picture.rotation.y = -PI / 2;
  picture.castShadow = picture.receiveShadow = false;
  const c = surface.getContext('2d'),
    plates = [plate(0), plate(1)];
  const base = c.createRadialGradient(614, 296, 18, 640, 304, 702);
  base.addColorStop(0, '#fff3ca');
  base.addColorStop(0.7, '#ffdea4');
  base.addColorStop(1, '#b48356');
  function draw(dx = 0, dy = 0, flip = false, turn = false, only = -1) {
    c.fillStyle = base;
    c.fillRect(0, 0, 1280, 608);
    c.save();
    c.beginPath();
    c.rect(24, 17, 1232, 574);
    c.clip();
    c.globalCompositeOperation = 'multiply';
    if (only !== 1) c.drawImage(plates[0], 0, 0);
    if (only !== 0) {
      c.translate(640 + dx, 304 + dy);
      c.scale((flip ? -1 : 1) * (turn ? -1 : 1), turn ? -1 : 1);
      c.drawImage(plates[1], -640, -304);
    }
    c.restore();
    c.strokeStyle = '#5a331d';
    c.lineWidth = 6;
    c.strokeRect(17, 13, 1246, 582);
    c.lineWidth = 1.5;
    c.strokeRect(28, 22, 1224, 564);
    c.fillStyle = '#1f120a17';
    for (let y = 0; y < 608; y += 4) c.fillRect(0, y, 1280, 1.1);
    texture.needsUpdate = true;
  }
  draw();
  return {
    draw,
    dispose() {
      picture.removeFromParent();
      texture.dispose();
      mat.dispose();
      picture.geometry.dispose();
    },
  };
}

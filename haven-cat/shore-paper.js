// A strip of gold paint on a folding wooden frame. The corners of the opening
// are the corners of the drawing, including on a small portrait display.
import { T, canvasTex, dice } from './shore-art.js';
import { ratio, things, ways } from './shore-atlas.js';
import { canvas } from './shore-frame.js';
const { min, max, PI } = Math;

function grain(c, w, h, n, seed = 8124) {
  const r = dice(seed);
  c.save();
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 3 ? '#765344' : '#fff8d9';
    c.globalAlpha = 0.011 + r() * 0.11;
    c.fillRect(r() * w, r() * h, 0.81 + r() * 7, 0.491 + r() * 1.27);
  }
  c.restore();
}
function border(c, w, h) {
  const x = 43,
    y = 40,
    wide = w - 2 * x,
    high = h - 2 * y;
  const line = (gap, broad, color) => {
    c.lineWidth = broad;
    c.strokeStyle = color;
    c.strokeRect(x - gap, y - gap, wide + 2 * gap, high + 2 * gap);
  };
  line(19, 34, '#2d281e');
  const wood = c.createLinearGradient(0, 0, w, h);
  ['#65412d', '#906044', '#47281e', '#825038', '#a67d53'].forEach((s, i) => wood.addColorStop(i / 4, s));
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.rect(x, y, wide, high);
  c.clip('evenodd');
  line(19, 28, wood);
  grain(c, w, h, 43313);
  c.restore();
  line(5, 3, '#e8bd77');
  line(30, 1, '#f7da89');
  line(2, 3, '#462a21');
  line(0, 1, '#ffeab9');
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      c.save();
      c.translate(i < 0 ? w - x : x, j < 0 ? h - y : y);
      c.scale(i, j);
      c.fillStyle = '#e1b472';
      c.strokeStyle = '#6b412b';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-38, -38);
      c.lineTo(91, -38);
      c.lineTo(64, -7);
      c.lineTo(0, -7);
      c.lineTo(-7, 0);
      c.lineTo(-7, 65);
      c.lineTo(-38, 93);
      c.closePath();
      c.fill();
      c.stroke();
      for (const [u, v] of [
        [-21, -21],
        [54, -22],
        [-22, 54],
      ]) {
        c.fillStyle = '#956338';
        c.beginPath();
        c.arc(u, v, 7, 0, PI * 2);
        c.fill();
        c.fillStyle = '#ffdf95';
        c.beginPath();
        c.arc(u - 2, v - 2, 4, 0, PI * 2);
        c.fill();
      }
      for (const [count, step] of [
        [28, wide / 28],
        [16, high / 16],
      ]) {
        for (let k = 3; k < count - 2; k++) {
          const low = k % 4 === 0 ? 16 : k % 2 === 0 ? 10 : 6;
          c.fillStyle = '#ffedbd';
          if (count === 28) c.fillRect(k * step, -low - 5, 1.5, low);
          else c.fillRect(-low - 5, k * step, low, 1.5);
        }
      }
      c.restore();
    }
  // Four short taut threads through holes in the frame. Leave the subject clear.
  for (const s of [1 / 3, 2 / 3]) {
    const i = s * wide + x,
      j = s * high + y;
    c.strokeStyle = '#faedd56f';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(i, y);
    c.lineTo(i, h - y);
    c.moveTo(x, j);
    c.lineTo(w - x, j);
    c.stroke();
    c.strokeStyle = '#41311f82';
    c.beginPath();
    c.moveTo(i + 1, y);
    c.lineTo(i + 1, h - y);
    c.moveTo(x, j + 1);
    c.lineTo(w - x, j + 1);
    c.stroke();
  }
}
function band(c, w, h, col) {
  const r = dice(w * 192 + h * 173);
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(-w / 2, -h / 2);
  for (const i of [1, -1]) for (let k = 0; k <= 11; k++) c.lineTo((i * w) / 2 + r() * 5, i * h * (k / 11 - 0.5));
  c.closePath();
  c.fill();
}
export function paper(c, w, h, src, title, credit, known) {
  c.clearRect(0, 0, w, h);
  c.save();
  c.fillStyle = '#461e16';
  c.fillRect(19, 20, w - 38, h - 39);
  c.fillStyle = '#384343';
  c.fillRect(22, 19, w - 47, h - 49);
  c.fillStyle = '#784e33';
  c.fillRect(23, 25, 53, h - 64);
  for (let j = 5; j > 0; j--) {
    c.fillStyle = ['#f5e2b7', '#bc986b', '#987444'][j % 3];
    c.fillRect(67 - j * 0.7, 33 + j * 0.81, w - 104 + j * 1.312, h - 92 + j * 2.672);
  }
  const x = 69,
    r = w - x - 37;
  const bg = c.createLinearGradient(x, 24, w, 194);
  ['#c89e69', '#f9eacea8', '#faecd0', '#efdbaf', '#f7eacc'].forEach((s, i) =>
    bg.addColorStop([0, 0.08, 0.23, 0.54, 1][i], s),
  );
  c.fillStyle = bg;
  c.fillRect(x, 29, r, h - 81);
  grain(c, w, h, 16274);
  c.fillStyle = '#ffffe2';
  for (let j = 0; j < 13; j++) {
    const v = 56 + (j * (h - 132)) / 12;
    c.fillStyle = '#8d6848';
    c.beginPath();
    c.arc(x + 14, v, 6.3, 0, PI * 2);
    c.fill();
    c.strokeStyle = '#352a24';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(17, v + 3);
    c.bezierCurveTo(18, v - 11, 72, v - 6, x + 13, v);
    c.stroke();
    c.strokeStyle = '#dcbd81';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(17, v);
    c.bezierCurveTo(18, v - 10, 72, v - 8, x + 13, v - 1);
    c.stroke();
  }
  const cx = x + 55,
    cy = 64,
    iw = r - 83,
    ih = iw / ratio;
  if (src) {
    c.fillStyle = '#c6ae88';
    c.fillRect(cx + 3, cy + 5, iw + 3, ih + 2);
    c.fillStyle = '#ffe9c5';
    c.fillRect(cx - 4, cy - 4, iw + 9, ih + 11);
    c.drawImage(src, cx, cy, iw, ih);
    c.strokeStyle = '#745332';
    c.lineWidth = 1.1;
    c.strokeRect(cx - 0.5, cy - 0.5, iw + 1, ih + 1);
    for (const [u, v, t] of [
      [cx + 11, cy + 5, -0.636],
      [cx + iw - 6, cy + ih - 2, -0.584],
    ]) {
      c.save();
      c.translate(u, v);
      c.rotate(t);
      band(c, 109, 36, '#ddc38caa');
      c.restore();
    }
  }
  c.fillStyle = '#4b453c';
  c.font = 'italic bold 43px Alegreya, Georgia, serif';
  c.fillText(title, cx, cy + ih + 59, iw - 251);
  c.save();
  c.translate(cx + iw - 5, cy + ih + 65);
  c.rotate(-0.051);
  c.fillStyle = known ? '#a34a2f' : '#335958';
  c.textAlign = 'right';
  c.font = 'italic 36px Alegreya, Georgia, serif';
  c.fillText(credit, 0, 0, 286);
  c.restore();
  c.strokeStyle = '#c6986e';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(cx, cy + ih + 76);
  c.lineTo(cx + iw, cy + ih + 75);
  c.stroke();
  c.restore();
}
export function labelOf(d) {
  const names = [things[d[0]], ways[d[1]]].filter(Boolean);
  return names.map((z) => z[0]).join('  /  ') || 'A Saturday afternoon';
}
export function folio(src, title, credit, known = false) {
  const sheet = canvas(1144, 788);
  paper(sheet.getContext('2d'), sheet.width, sheet.height, src, title, credit, known);
  return sheet;
}

// A held object stays fixed relative to the eye during a camera cut. Give
// it the rendering camera's actual projection, never the ideal desktop size.
export function held(parent, w, h, painter, dimensions) {
  const tex = canvasTex(w, h, painter);
  tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
  const material = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    fog: false,
    toneMapped: false,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(1, 1), material);
  plane.frustumCulled = false;
  plane.renderOrder = 659;
  const shift = new T.Matrix4();
  plane.onBeforeRender = (renderer, scene, eye) => {
    const b = dimensions(eye);
    const z = 0.493;
    const u = z * Math.tan((eye.fov * PI) / 360);
    const dx = u * b[0],
      dy = u * b[1];
    shift.makeRotationZ(b[2] || 0);
    shift.elements[0] *= 2 * dx;
    shift.elements[1] *= 2 * dx;
    shift.elements[4] *= 2 * dy;
    shift.elements[5] *= 2 * dy;
    shift.setPosition(u * (b[3] || 0), u * (b[4] || 0), -z);
    plane.matrixWorld.multiplyMatrices(eye.matrixWorld, shift);
  };
  plane.visible = false;
  parent.add(plane);
  return {
    plane,
    material,
    tex,
    print(image) {
      const c = tex.image.getContext('2d');
      c.clearRect(0, 0, w, h);
      c.drawImage(image, 0, 0, w, h);
      tex.needsUpdate = true;
    },
  };
}
export const margin = (aspect) => 0.759 / max(1, ratio / aspect);
export function kit(parent) {
  const brass = held(parent, 1478, 880, border, (eye) => {
    const s = margin(eye.aspect);
    return [(s * 1478) / 800, (s * 880) / 800];
  });
  let angle = 0,
    y = 0,
    spread = 1;
  const book = held(
    parent,
    1144,
    788,
    () => {},
    (eye) => {
      const s = spread * min((0.786 * 1144) / 788, 0.966 * eye.aspect);
      return [s, (s * 788) / 1144, angle, 0, y];
    },
  );
  return {
    frame: brass.plane,
    sheet: book.plane,
    book,
    rise(k, talking) {
      angle = -0.016 + 0.137 * (1 - k);
      spread = 1 - 0.293 * (1 - k);
      y = (talking ? 0.196 : 0.069) - 1.254 * (1 - k);
    },
  };
}

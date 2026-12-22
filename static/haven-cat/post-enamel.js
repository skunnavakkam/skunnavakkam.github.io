// Local x/y measurements are shared by the enamel keys and the ray picker.
import { THREE as T, canvasTex } from './engine.js';
import { mesh } from './details.js';
import { groups } from './post-weigh.js';
const teal = '#144543',
  cream = '#ffedbc',
  rose = '#9b392b',
  black = '#193034',
  slate = '#324961';
const gold = '#f2bd62';
const face = 'Georgia, "DejaVu Serif", serif',
  stamp = 'Arial, "DejaVu Sans", sans-serif';
export const keyX = (i) => ((i % 6) - 2.5) * 0.211;
export const keyY = (i) => (i < 6 ? 0.404 : 0.243);
export const faceZ = 0.153,
  logZ = 0.233;
function print(c, x, y, txt, sz, ink = cream, serif = true, w = 1200) {
  c.fillStyle = ink;
  c.font = 'bold ' + sz + 'px ' + (serif ? face : stamp);
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.fillText(txt, x, y + sz * 0.036, w);
}
function key(c, x, y, w, h, bg, chosen) {
  const paint = (a, b, t, r, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x - w / 2 + a, y - h / 2 + b, w - 2 * a, h - 2 * t, r);
    c.fill();
  };
  paint(0, 5, 2, 16, '#201814');
  paint(1, -1, 4, 16, chosen ? '#fff9d5' : '#845729');
  paint(3, 1, 5, 14, chosen ? '#fff5b2' : '#e6aa58');
  paint(chosen ? 10 : 6, chosen ? 7 : 4, chosen ? 13 : 9, 11, bg);
  if (chosen) {
    c.beginPath();
    c.moveTo(x - w / 2 + 1, y - 19);
    c.lineTo(x - w / 2 + 21, y);
    c.lineTo(x - w / 2 + 1, y + 19);
    c.fillStyle = '#fff1bd';
    c.fill();
  }
}
function coat(c, w, h, bg) {
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  for (let j = 0; j < w; j += 4) {
    c.fillStyle = j % 7 === 0 ? '#361a0b12' : '#ffefae09';
    c.fillRect(j, 0, 1, h);
  }
  c.strokeStyle = '#eebb7480';
  c.lineWidth = 3;
  for (let t of [4, 10]) c.strokeRect(t, t, w - t * 2, h - t * 2);
}
function panel(g, w, h, y, z, opacity) {
  const map = canvasTex(w, h, () => {});
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
  const m = mesh(
    g,
    new T.PlaneGeometry(w * 0.001, h * 0.001),
    new T.MeshBasicMaterial({ map, transparent: !!opacity, alphaTest: opacity ? 0.4 : 0 }),
    0,
    y,
    z,
  );
  m.castShadow = m.receiveShadow = false;
  const c = map.image.getContext('2d');
  return {
    draw(f) {
      c.clearRect(0, 0, w, h);
      f(c, w, h);
      map.needsUpdate = true;
    },
    get visible() {
      return m.visible;
    },
    set visible(v) {
      m.visible = v;
    },
  };
}
function instruction(job) {
  if (job.prove >= 0) return ['Lighter', 'Cancel', 'Heavier'];
  if (job.opening) return ['', 'Back', ''];
  return ['Clear', 'Weigh', 'Open'];
}
function nameplate(c, w, h, k) {
  coat(c, w, h, '#203b37');
  const labels = instruction(k);
  for (let i = 0; i < 12; i++) {
    const x = w / 2 + keyX(i) * 1000,
      y = h + 17 - keyY(i) * 1000;
    const pan = Number(k.book.row[i]);
    const who = i === k.prove,
      selected = k.current === i;
    const col = who ? gold : pan === 1 ? rose : pan === 2 ? slate : '#ffe2aa';
    const text = who || !pan ? black : cream;
    key(c, x, y, 197, 145, col, selected && k.prove < 0);
    print(c, x, y, 1 + i, 79, text, false, 113);
    if (pan && !who) {
      const d = pan === 1 ? -1 : 1;
      print(c, x + d * 70, y + 0.01, d < 0 ? '‹' : '›', 61, cream, false, 31);
      c.fillStyle = cream;
      c.fillRect(x + d * 62 - 12, y - 3, 24, 6);
    }
  }
  for (let i = 0; i < 3; i++) {
    if (!labels[i]) continue;
    const x = w / 2 + (i - 1) * 422;
    const bg = k.prove >= 0 ? [slate, teal, rose] : ['#523c31', teal, '#753d2a'];
    key(c, x, h - 84, 404, 113, bg[i], k.current === 12 + i);
    print(c, x, h - 85, labels[i], 55, cream, true, 342);
  }
}
const relation = ['<', '=', '>'];
function ledger(c, w, h, k) {
  coat(c, w, h, '#f4deb2');
  print(c, w / 2, 69, 'Book of Weights', 57, teal);
  const pages = Math.max(1, Math.ceil(k.book.log.length / 7));
  print(c, w - 124, 72, k.page + 1 + ' / ' + pages, 41, rose, false);
  print(c, w / 2, 142, 'LEFT  PAN                           RIGHT  PAN', 31, '#66391f', false);
  for (let j = 0; j < 7; j++) {
    const x = w / 2,
      y = 218 + 91 * j;
    c.fillStyle = '#84411555';
    c.fillRect(34, y - 49, w - 68, 2);
    const test = k.book.log[k.page * 7 + j];
    if (!test) continue;
    const [a, b] = groups(test.row);
    print(c, x - 309, y, a.join('  '), 48, black, false, 483);
    print(c, x + 309, y, b.join('  '), 48, black, false, 483);
    print(c, x, y - 4, relation[test.sign + 1], 67, rose, false);
  }
  if (!k.book.log.length) {
    print(c, w / 2, 384, 'Nothing weighed yet.', 56, black);
  }
  print(c, w / 2, 836, 'Only new evidence is copied here.', 37, '#824a2f', true, w - 44);
  for (let i = 0; i < 3; i++) {
    const x = w / 2 + (i - 1) * 386;
    key(c, x, h - 83, 355, 120, i === 1 ? teal : '#523c31', i + 12 === k.current);
    print(c, x, h - 86, ['Earlier', 'Close', 'Later'][i], 49, cream);
  }
}
export function enamel(g) {
  const keys = panel(g, 1302, 486, 0.26, faceZ);
  const top = panel(g, 1295, 141, 1.181, faceZ);
  const record = panel(g, 1212, 1018, 0.649, logZ);
  const window = panel(g, 1264, 92, 0.576, 0.12);
  function draw(k) {
    record.visible = k.reading;
    if (k.reading) {
      record.draw((...v) => ledger(...v, k));
      return;
    }
    top.draw((c, w, h) => {
      coat(c, w, h, '#153a35');
      print(c, 151, 66, '◆  ' + k.book.count, 62, gold, false, 245);
      print(c, 585, 68, 'APPLE POST', 60, cream, true, 604);
      key(c, 1098, 71, 354, 113, '#52352d', k.current === 15);
      print(c, 1098, 70, 'Ledger', 52, cream);
    });
    keys.draw((...v) => nameplate(...v, k));
    window.draw((c, w, h) => {
      coat(c, w, h, '#3a2821');
      const [l, r] = groups(k.book.row);
      const v = k.sign;
      if (k.opening) {
        print(
          c,
          w / 2,
          44,
          k.prove < 0 ? 'Select the odd apple' : 'No. ' + (1 + k.prove) + '   ·   Turn the seal',
          50,
          cream,
          true,
          w - 54,
        );
        return;
      }
      print(c, 290, 45, l.length ? l.join('   ') : 'LEFT', 46, l.length ? cream : '#d69a7a', false, 511);
      print(c, w - 290, 45, r.length ? r.join('   ') : 'RIGHT', 46, r.length ? cream : '#a6d5dd', false, 511);
      print(c, w / 2, 43, v == null ? '·' : relation[v + 1], 73, gold, false);
    });
  }
  return { draw };
}
export function keyAt(k, x, y) {
  if (k.reading) {
    if (Math.abs(x) > 0.623 || y < 0.131 || y > 0.306) return null;
    return x < -0.196 ? 12 : x > 0.196 ? 14 : 13;
  }
  if (Math.abs(x) > 0.664 || y < 0) return null;
  if (y > 1.08 && x > 0.244 && y < 1.289) return 15;
  if (y > 0.516) return null;
  if (y <= 0.18) {
    const n = x < -0.211 ? 12 : x > 0.211 ? 14 : 13;
    return k.opening && k.prove < 0 && n !== 13 ? null : n;
  }
  if (k.prove >= 0) return null;
  return (y < 0.323 ? 6 : 0) + Math.max(0, Math.min(5, Math.floor(x / 0.211 + 3)));
}

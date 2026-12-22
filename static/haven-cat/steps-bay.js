import { canvasTex, random, flat, mat, box, at, rod } from './steps-kit.js';
const { PI, sin, cos } = Math;
// A painted, seamless bay at the far end of the street. The lights and
// water sit below the eye. A cat looking up sees only the cloud cover.
export function outlook() {
  return canvasTex(4096, 448, (g, W, H) => {
    const dice = random(939253);
    const rect = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    const lights = ['#dbb785', '#d39d6e', '#c0b5a9', '#b3a18e', '#f2cb8d'];
    const brush = (x1, y1, x2, y2, r, c) => {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokeStyle = c;
      g.lineWidth = r;
      g.stroke();
    };
    g.clearRect(0, 0, W, H);
    const sky = '#607691',
      far = '#576d89',
      ridge = '#47607c';
    for (let i = 0; i < W; i++) {
      const k = (i / W) * PI * 2;
      const h = 112 + 22 * sin(k * 3) + 8 * cos(k * 9) + 5 * sin(k * 33) + 3 * cos(k * 86) + dice() * 2;
      rect(i, h, 1, 215, sky);
      const y = 135 + 14 * cos(k * 5) + 9 * sin(k * 8) + sin(k * 92) * 1.78;
      rect(i, y, 1, 215, far);
    }
    rect(0, 169, W, H - 169, '#576d82');
    for (let j = 0; j < 4620; j++) {
      rect(dice() * W, 171 + dice() * 119, 1 + dice() * 33, 0.58 + dice(), 'rgba(108,139,156,.25)');
    }
    for (let i = 0; i < W; ) {
      const w = 3 + dice() * 8;
      const h = 3 + dice() * (dice() < 0.15 ? 48 : 19);
      const u = 171 - h;
      rect(i, u, w, h, ridge);
      if (h > 30) rect(i + w * 0.35, u - 6, w * 0.37, 7, ridge);
      for (let k = 0; k < h * 0.291; k++)
        if (dice() > 0.278)
          rect(i + dice() * w, u + dice() * h, 1.2, 1, lights[Math.floor(dice() * lights.length)]);
      i += w + dice() * 2;
    }
    // Suspension spans and their broken amber reflections.
    for (const center of [471, 1711, 2988, 3908]) {
      const left = center - 242,
        right = center + 242;
      rect(left, 166, 484, 2.84, '#3e5368');
      for (let x = left; x < right; x += 14) {
        rect(x, 164, 1.4, 2.9, '#ffc684');
        rect(x + 1.8, 184 + dice() * 18, 1.9, 6 + dice() * 5, '#9b9589');
      }
      for (const s of [-1, 1]) {
        const x = center + s * 82;
        for (const a of [-1, 1]) rect(x + 4 * a, 101, 2, 89, '#3a4d66');
        rect(x - 6.14, 187, 14.2, 3.91, '#3e546a');
        for (let y = 108; y < 166; y += 12) rect(x - 4, y, 9.5, 2.65, '#3e5268');
        rect(x - 3, 98, 2.5, 2.5, '#f7ab85');
        for (let i = 0; i < 34; i++) {
          rect(x + dice() * 7 - 5, 196 + dice() * 52, 1 + dice() * 8, 1 + dice() * 2, '#a89e85');
        }
        brush(x, 104, x + s * 146, 166, 1.32, '#354e68');
      }
      g.strokeStyle = '#364f6c';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(center - 82, 106);
      g.quadraticCurveTo(center, 206, center + 82, 106);
      g.stroke();
      for (let i = 0; i < 20; i++) {
        const v = (i + 0.5) / 20;
        rect(center - 82 + 164 * v, 106 + 200 * v * (1 - v), 0.77, 60 - 200 * v * (1 - v), '#425a75');
      }
    }
    for (let i = 0; i < W; i += 2) {
      const u = (i / W) * PI * 2;
      const y = 248 + 32 * sin(4 * u) + 29 * sin(9 * u) + 5 * cos(78 * u) + dice() * 5;
      rect(i, y, 2, 290, '#354d67');
      for (let k = 0; k < 3; k++) {
        const h = dice() * 91;
        rect(i, y + h, dice() * 4, 1.4, dice() < 0.14 ? '#ffd594' : '#71808b');
      }
    }
    for (let i = 0; i < W; i += 10) {
      const y = 302 + dice() * 39;
      rect(i, y, 21, 180, '#283f56');
      rect(i + 3, y + 16, 3, 4, dice() < 0.35 ? '#d59860' : '#203448');
    }
  });
}
function distantHomes(b) {
  const { g, iron } = b;
  const dice = random(473);
  const muted = [0x913c33, 0x416456, 0x355469, 0xa58b71, 0x7e6761, 0x454252];
  const light = flat(0xffda89, { emissive: 0xffb85d, emissiveIntensity: 0.61 });
  const shadow = flat(0x273346);
  const roof = mat('shingle', 0x4b4b44);
  function facade(x, y, z, w, h, d, a) {
    const p = at(x, y, z, a, g),
      paint = mat('siding', muted[Math.floor(dice() * muted.length)]);
    const piece = (w, h, d, m, x, y, z) => {
      const k = box(p, w, h, d, m, x, y, z);
      k.castShadow = false;
      return k;
    };
    piece(w, h + 5, d, paint, 0, -5, 0);
    for (const s of [-1, 1]) {
      piece(w + 0.74, 0.319, d * 0.61, roof, 0, h + 0.38, d * 0.25 * s).rotation.x = 0.376 * s;
      piece(w + 0.1, 0.28, 0.209, iron, 0, h - 0.079, s * d * 0.5);
    }
    piece(0.72, 1.714, 0.62, paint, w * 0.321, h + 0.22, d * 0.108);
    for (let j = 0; j < Math.floor(w / 1.51); j++)
      for (let k = 0; k < (h > 4.8 ? 2 : 1); k++) {
        const u = -w * 0.5 + 1.16 + j * 1.51,
          v = h - 1.74 - 2.41 * k;
        piece(0.841, 1.024, 0.065, dice() < 0.48 ? light : shadow, u, v, d * 0.5 + 0.041);
        piece(0.051, 1.067, 0.079, iron, u, v, d * 0.5 + 0.083);
      }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = -3 + i * 7.127;
      const y = 13.64 - i * 2.285;
      facade(
        s * (33.123 + dice() * 4.8),
        y - 1.3,
        z,
        4.21 + dice() * 2.98,
        3.21 + dice() * 4.56,
        6,
        s * (-PI / 2 + 0.105),
      );
    }
  }
  for (let i = -4; i <= 4; i++) {
    const u = (i + 0.27) * 8.15;
    facade(u, 12.31, -13 - dice() * 4.28, 6.91 + dice() * 1.51, 3.177 + dice() * 3.89, 7.76, dice() * 0.29);
    if (Math.abs(i) > 1 || i === 0)
      facade(u, -7 - dice() * 4.133, 57 + dice() * 7, 7.594, 4.12 + dice() * 3.68, 7.18, PI + dice() * 0.176);
  }
  // Street beyond the police barrier and a lane cresting behind the fence.
  box(g, 98, 0.121, 14, mat('asphalt', 0x8e9697), 0, -0.018, 43.352).castShadow = false;
  box(g, 91, 0.21, 12, mat('grass', 0x656d51), 0, 11.933, -9.88).castShadow = false;
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const z = 3.1 + i * 10;
      box(g, 14, 4, 11.1, mat('grass', 0x606d44), s * 33.33, 8.154 - i * 3, z).castShadow = false;
    }
}
export function borough(b) {
  distantHomes(b);
  const { g, dark, iron } = b;
  // Timber garden enclosures follow the profile rather than ending in sky.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const y = 3.246 + j * 3,
        end = 37.95 - j * 10;
      const n = j === 3 ? 72 : 60;
      for (let i = 0; i < n; i++) {
        const x = s * 26.996,
          z = end - i / 6;
        const h = 1.71 + sin(i * 0.548 + j) * 0.066;
        box(g, 0.076, h, 0.161, dark, x, y, z);
      }
      for (let k = 0; k < 4; k++) {
        const z = end - k * 3.077;
        box(g, 0.192, 1.844, 0.199, dark, s * 26.899, y, z);
        box(g, 0.187, 0.09, 0.241, iron, s * 26.899, y + 1.762, z);
      }
      for (const h of [0.326, 1.319]) box(g, 0.059, 0.094, n / 6, dark, s * 26.94, y + h, end - n / 12);
    }
    for (let j = 0; j < 12; j++) {
      const x = s * (2.891 + 2.04 * j);
      box(g, 0.165, 1.264, 0.15, dark, x, 12.24, -4.029);
      box(g, 0.222, 0.091, 0.193, iron, x, 13.419, -4.029);
    }
    for (const y of [12.545, 13.261]) box(g, 24.381, 0.169, 0.144, dark, s * 14.82, y, -4.039);
    // Temporary road barricade beyond the path ends.
    const p = at(27.068 * s, 0.142, 43.727, -s * PI * 0.5, g);
    const red = flat(0xb84724),
      cream = flat(0xf2dcaa);
    for (const u of [-1.44, 1.44]) {
      for (const m of [-1, 1]) box(p, 0.149, 1.053, 0.11, dark, u, 0, 0.246 * m).rotation.x = -m * 0.324;
      box(p, 0.147, 0.216, 0.149, b.light, u, 1.08, 0);
    }
    for (const y of [0.443, 0.813]) {
      box(p, 3.714, 0.227, 0.124, cream, 0, y, 0);
      for (let j = 0; j < 12; j++) box(p, 0.138, 0.232, 0.137, red, -1.682 + j * 0.312, y, 0).rotation.z = 0.35;
    }
  }
  // Poles frame the bay view from either end of the stop.
  const copper = flat(0x604932);
  for (const x of [-23, -4.96, 19.91]) {
    box(g, 0.158, 6.356, 0.163, dark, x, 0, 48.232);
    box(g, 0.125, 0.163, 1.56, copper, x, 5.822, 48.232);
  }
  for (const z of [47.87, 48.368, 48.822]) {
    for (const x of [-22.83, -4.881]) {
      const end = x < -6 ? -4.881 : 19.97;
      const n = 16;
      for (let i = 0; i < n; i++) {
        const point = (k) => [x + ((end - x) * k) / n, 5.918 - 0.838 * sin((k * PI) / n), z];
        rod(g, point(i), point(i + 1), 0.012, iron);
      }
    }
  }
}

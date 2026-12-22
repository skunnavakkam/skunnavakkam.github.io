import { T, mesh, at, flat, mat, rod, box, badge, cyl, placard, serif, sans, seed } from './street-craft.js';
const { PI } = Math;
export function bindery(b) {
  const print = seed(35894);
  const news = ['FIVE HUNDRED|EXPECTED', 'STREET FAIR|TODAY', 'THE SHORTER|WAY HOME'].map((title, j) =>
    placard(398, 537, (g, w, h) => {
      const ink = '#463731',
        paper = ['#eadfc6', '#e3d9c2', '#d8cfb2'][j];
      g.fillStyle = paper;
      g.fillRect(0, 0, w, h);
      serif(g, 'The Evening Light', w / 2, 43, 49, w - 34, ink, 'bold italic');
      g.strokeStyle = ink;
      for (const q of [9, 77, 82, h - 14]) {
        g.beginPath();
        g.moveTo(15, q);
        g.lineTo(w - 15, q);
        g.stroke();
      }
      for (const [i, s] of title.split('|').entries()) serif(g, s, w / 2, 116 + i * 49, 51, w - 41, ink);
      g.lineWidth = 3;
      g.strokeRect(18, 197, 224, 145);
      g.save();
      g.beginPath();
      g.rect(18, 197, 224, 145);
      g.clip();
      for (let k = 0; k < 15; k++) {
        const x = k * 23 - 27,
          y = 199 + 84 * print();
        g.fillStyle = ['#9a8161', '#705f49', '#7e6249', '#9f9071', '#96816d'][k % 5];
        g.fillRect(x, y, 35, 173);
        g.fillStyle = ink;
        g.fillRect(x - 3, y, 39, 6);
        for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) g.fillRect(x + 5 + 10 * i, y + 13 + 24 * j, 6, 12);
      }
      g.restore();
      g.fillStyle = ink;
      for (let j = 0; j < 3; j++) {
        for (let k = j === 2 ? 0 : 24; k < 52; k++) {
          let x = 17 + j * 124;
          for (let i = 0; i < 6; i++) {
            const n = 8 + print() * 12;
            g.fillRect(x, 197 + 6.17 * k, n, 2.8);
            x += n + 3;
          }
        }
      }
    }),
  );
  const label = placard(256, 158, (g, w, h) => {
    g.fillStyle = '#fcf7db';
    g.fillRect(0, 0, w, h);
    sans(g, 'L I N D E N', 101, 28, 27, 156, '#312d30');
    for (let i = 0; i < 4; i++) {
      g.fillStyle = '#716048';
      g.fillRect(25, 65 + i * 16, 88 + print() * 62, 3);
    }
    g.fillStyle = '#427d78';
    g.fillRect(182, 20, 56, 77);
    g.beginPath();
    g.arc(210, 54, 17, 0, 2 * PI);
    g.strokeStyle = '#eed3ad';
    g.lineWidth = 4;
    g.stroke();
  });
  const stock = [0xcf8e51, 0xb68463, 0xd4945c, 0xb8754c, 0xdeaf76, 0x9c7454].map((x) =>
    mat('sail', x, { rough: 0.92 }),
  );
  const band = [0x33595c, 0xe9c48a, 0x923b28, 0xb9844c, 0xa4987a].map((c) => flat(c));
  b.parcel = (x, y, z, w, h, d, i = 0, solid = true, parent = b.fixed) => {
    const p = at(x, y, z, 0, parent),
      tie = band[(i + 1) % 5],
      wrap = stock[i % 6];
    box(p, w, h, d, wrap, 0, 0, 0, 0.46);
    box(p, 0.023, h + 0.003, d + 0.004, tie, -w * 0.118, 0, 0);
    box(p, w + 0.004, h + 0.003, 0.021, tie, 0, 0, d * 0.166);
    const a = badge(p, w * 0.157, h + 0.004, -d * 0.122, 0.373 * w, 0.37 * d, label);
    a.rotation.x = -PI * 0.5;
    if (i % 3 === 2)
      badge(p, w * 0.219, h * 0.548, d / 2 + 0.003, 0.278 * w, Math.min(0.57 * h, 0.307 * w), label);
    if (solid) b.hit(x - w / 2, z - d / 2, x + w / 2, z + d / 2, y + h, y);
    return p;
  };
  b.daily = (x, y, z, n = 1, yaw = 0.08, i = 0, p = b.fixed) => {
    const t = at(x, y, z, yaw, p);
    for (let k = 0; k < Math.min(5, n); k++) {
      const thick = (0.019 * n) / Math.min(5, n);
      const q = at(0, k * thick, 0, k * 0.017, t);
      box(q, 0.319, thick * 0.899, 0.421, flat(k % 2 ? 0xe7dcbe : 0xcaba9b), 0, 0, 0);
    }
    badge(t, 0, 0.019 * n + 0.002, 0, 0.322, 0.421, news[i % 3]).rotation.x = -PI / 2;
    if (n > 3) {
      box(t, 0.011, n * 0.019 + 0.004, 0.448, b.iron, -0.097, 0, 0);
      box(t, 0.011, n * 0.019 + 0.004, 0.448, b.iron, 0.087, 0, 0);
    }
    return t;
  };
  // Loose sheets in the gutters move a little when a paw goes past.
  const sheets = [
    [-9.725, 11.602],
    [1.412, 22.018],
    [-20.894, 30.755],
    [-16.947, 22.673],
    [18.152, 23.514],
    [-2.371, 36.83],
  ];
  for (const [i, [x, z]] of sheets.entries()) {
    const y = x < -10.4 || x > -1.6 ? (z < 22.9 || z > 30.1 ? 0.082 : 0.001) : 0.001;
    const p = at(x, y, z, 0.38 + i * 0.797, b.group);
    const tile = badge(p, 0, 0.004, 0, 0.275, 0.368, news[i % 3]);
    tile.rotation.x = -PI / 2;
    let wind = 0;
    b.jobs.push((dt, t, u) => {
      const air = u.y < 0.5 && Math.hypot(u.x - x, u.z - z) < 0.449;
      wind += (Number(air) - wind) * (1 - Math.exp(-dt * (air ? 8 : 4)));
      p.rotation.z = wind * (0.179 + 0.082 * Math.sin(15 * t));
      p.position.y = y + 0.004 + Math.abs(Math.sin(p.rotation.z)) * 0.151;
    });
  }
}

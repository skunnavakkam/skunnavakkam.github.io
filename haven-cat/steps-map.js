import { X, bounds, stairs, bend, bridges, run, foot, homes, glen } from './steps-chart.js';
const P = [
  ['Last Stop', -11.6, 45.9, 1],
  ['Stone Grate', 0.045, 39.52, 3, 7.52],
  ['Garage', 10.46, 39.59, 2],
  ['Rose Steps', -12.14, 34.8, 2, 5.01],
  ['Wash House', -21.07, 33.09, 1],
  ['Ivy Cottage', 10.63, 32.47, 1],
  ['Rose Arch', 0, 29.56, 3, 7.1],
  ['Plum Court', -11.97, 23.29, 1],
  ['Grand View', 18.7, 22.97, 1],
  ['Red Bridge', 0, 23.75, 2, 5.28],
  ['Sky Hall', -18.5, 12.87, 1],
  ['Broken Spar', -0.21, 14, 3, 7.31],
  ['Glasshouse', 11.61, 13.3, 1],
  ['Outcrop', -12.84, 1.5, 1],
  ['Lantern Bridge', 0, 1.41, 2, 5.32],
  ['The Starling', 18.75, 1.84, 1],
].map(([label, x, ...rest]) => [label, x + X, ...rest]);
export function survey(b) {
  let sheet = null;
  const render = () => {
    sheet ??= document.createElement('canvas');
    const R = 30;
    sheet.width = R * bounds.width;
    sheet.height = R * bounds.depth;
    const g = sheet.getContext('2d');
    g.setTransform(R, 0, 0, R, 28 * R, 5 * R);
    g.lineCap = g.lineJoin = 'round';
    function r(x, z, w, d, c, edge = '', radius = 0.092) {
      g.beginPath();
      g.roundRect(x, z, w, d, radius);
      g.fillStyle = c;
      g.fill();
      if (edge) {
        g.lineWidth = 0.134;
        g.strokeStyle = edge;
        g.stroke();
      }
    }
    function line(x, z, k, q, w, c) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(k, q);
      g.stroke();
    }
    r(-27, 38, 54, 9.5, '#485f64', '#7d9792');
    r(-27, 42.27, 54, 3.38, '#253c49');
    for (let j = -26.5; j < 26; j += 2.41) line(j, 43.96, j + 1.13, 43.96, 0.062, '#cbbd8d');
    r(-13.92, 45.91, 4.11, 1.28, '#977940', '#ecc471');
    r(7.71, 38, 6.279, 2.106, '#487a94', '#bed3bc');
    r(-glen, -4, 2 * glen, 42, '#285c75', '#75babd');
    for (let n = 0; n < 120; n++) {
      const x = 2.31 * Math.sin(n * 2.73),
        z = -3.91 + n * 0.341;
      line(x, z, x + 0.035, z + 0.32, 0.076, '#578594');
    }
    for (let i = 1; i <= 4; i++) {
      const z = foot(i),
        len = i === 4 ? 12 : 10;
      for (const a of [-27, glen]) {
        r(a, z - len, 27 - glen, len, ['', '#35635c', '#326a5d', '#327766', '#418372'][i], '#84a692');
        r(a + 0.211, z - 8.76, 26.63 - glen, 1.89, '#758982');
        r(a > 0 ? a + 0.11 : -glen - 1.901, z - 6.919, 1.82, 6.74, '#6b847e');
        line(a + 0.11, z - 0.076, a + (27 - glen) - 0.111, z - 0.076, 0.207, '#123635');
      }
    }
    for (const s of stairs) {
      const z = foot(s[0]),
        w = s[2],
        k = z - 25 * run;
      for (let m = 0; m < 25; m++) {
        const x = bend(s, m + 0.5),
          v = z - (m + 0.5) * run;
        line(x - w * 0.5, v, x + w * 0.5, v, run + 0.113, s[3] === 'rose' ? '#9e695c' : '#4f5450');
        line(x - w * 0.48, v, x + w * 0.48, v, m % 5 === 4 ? 0.093 : 0.047, m % 5 === 4 ? '#ffdeb0' : '#c6c7a4');
      }
      for (const d of [-1, 1]) {
        const x = s[1] + d * w * 0.519;
        line(x, k, x, z, 0.12, '#e3d3a4');
      }
    }
    for (const [i, z, w] of bridges) {
      const show = b.nodes.get(i === 2 ? 'red' : i === 3 ? 'spar' : null)?.visible ?? true;
      for (const d of [-1, 1]) {
        const x = show ? 0 : 1.78 * d;
        line(d * glen, z, x, z, w, show ? '#957456' : '#684f44');
        for (const s of [-1, 1])
          line(d * glen, z + w * 0.5 * s, x, z + w * 0.5 * s, 0.094, show ? '#f8df9d' : '#da916b');
      }
      if (i === 4)
        for (const [name, x] of [
          ['west', -2.5],
          ['east', 2.5],
        ])
          if (b.nodes.get(name)?.visible) line(x, z - w * 0.48, x, z + w * 0.48, 0.198, '#e1a664');
    }
    const colors = {
      wash: '#7c6656',
      hall: '#946a4c',
      glass: '#4b8583',
      attic: '#736581',
      ivy: '#a07758',
      view: '#926550',
    };
    for (const h of Object.values(homes)) {
      r(h.a, h.back, h.w, h.d, colors[h.key], '#f7daa6', 0.157);
      r(h.x - 0.718, h.front - 0.261, 1.436, 0.522, '#21524f');
      line(h.x - 0.696, h.front, h.x + 0.696, h.front, 0.212, '#a7f9ce');
    }
    for (const c of b.list) {
      if (
        c.edge ||
        c.path ||
        c.refuge ||
        c.top < 0 ||
        c.bot > 16 ||
        c.top - c.bot < 0.292 ||
        !c.outer ||
        c.outer < 0.13
      )
        continue;
      const x = c.cx - X,
        z = c.cz,
        t = c.outer + 0.47;
      r(x - t, z - t, 2 * t, 2 * t, '#224737', '#87a664', t);
      r(x - t * 0.623, z - t * 0.733, t, t, '#477255', '', t);
    }
    return sheet;
  };
  return {
    plan: () => sheet || render(),
    places: P,
    rebuild: () => {
      sheet = null;
    },
  };
}

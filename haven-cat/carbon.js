// The copy under Monday's sheet. A row of sampled pressures is sufficient
// to repaint the page after a save. There is no screenshot in the slot.
import { THREE as T, box, flat, mat, canvasTex } from './engine.js';
import { at, arc, mesh, rod } from './details.js';
import { places } from './sills.js';
import { twoShot } from './companions.js';
import { found, field } from './chapters.js';
import { sfx } from './sound.js';
const { PI, abs, max, min, floor, cos, sin } = Math;
const cols = 24,
  rows = 16;
const width = cols * 42,
  height = rows * 42,
  step = 0.069,
  w = cols * step,
  h = rows * step;
const tag = (y) => 'mark' + y;
const marked = (r, x, y) => ((r.w[tag(y)] ?? 0) >> x) & 1;
const scale = (v, n) => max(0, min(n - 1, v));
export const evening = (r) => ((r.data.seed >> 4) & 1 ? 'square' : 'dots');
const impression = (c, x, y, dots) => {
  c.strokeStyle = c.fillStyle = '#2e2f35';
  c.lineWidth = 5;
  if (dots) {
    for (let i of [-11, 11])
      for (let j of [-11, 11]) {
        c.beginPath();
        c.arc(x + i, y + j, 5, 0, 2 * PI);
        c.fill();
      }
  } else c.strokeRect(x - 14, y - 14, 28, 28);
};
function stock(c, a, b) {
  const paper = c.createLinearGradient(0, 0, a, b);
  paper.addColorStop(0, '#e3d3ad');
  paper.addColorStop(0.286, '#fff6da');
  paper.addColorStop(0.69, '#f6e5bb');
  paper.addColorStop(1, '#deccae');
  c.fillStyle = paper;
  c.fillRect(0, 0, a, b);
  c.fillStyle = '#34230d';
  c.globalAlpha = 0.091;
  for (let i = 1; i < 20213; i++) c.fillRect((i * 872.836) % a, (i * i * 39.91) % b, 0.781 + (i % 3), 0.95);
  c.globalAlpha = 1;
  c.lineWidth = 2;
  c.strokeStyle = '#405d58';
  c.strokeRect(27, 26, a - 54, b - 52);
  c.lineWidth = 1;
  c.strokeRect(32, 31, a - 64, b - 62);
  c.textAlign = 'center';
  c.fillStyle = '#214d54';
  c.font = 'bold 40px Georgia,serif';
  c.fillText('T H E    I N N', a / 2, 84);
  c.font = 'bold 18px Georgia,serif';
  c.fillText('T E L E G R A P H     •     B E R K E L E Y', a / 2, 115);
  c.font = 'italic 32px Georgia,serif';
  c.fillStyle = '#523d28';
  c.fillText('Night porter', 190, 98);
  c.fillStyle = '#ab4a37';
  c.font = 'bold 32px Georgia,serif';
  c.fillText('Nº  16', 830, 91);
  for (const x of [300, 709]) {
    c.fillStyle = '#98553b';
    c.fillRect(x - 6, 67, 12, 20);
    c.fillRect(x - 11, 63, 22, 5);
    c.fillRect(x - 10, 88, 20, 4);
    c.fillRect(x - 6, 53, 12, 8);
    for (let j of [-1, 1]) {
      c.beginPath();
      c.moveTo(x + 11 * j, 58);
      c.lineTo(x + 29 * j, 53);
      c.lineTo(x + 29 * j, 63);
      c.fill();
    }
  }
  c.fillStyle = '#3e5b59';
  c.fillRect(28, 144, a - 56, 43);
  c.font = 'bold 21px Georgia,serif';
  c.fillStyle = '#fff1d2';
  for (const [x, s] of [
    [136, 'DAY'],
    [319, 'AT'],
    [466, 'SEAL'],
    [651, 'FROM'],
    [862, 'TO'],
  ])
    c.fillText(s, x, 173);
  c.fillStyle = '#ae4633';
  c.fillRect(49, 200, 2, 379);
  c.fillRect(54, 200, 1, 379);
  c.strokeStyle = '#82714d';
  c.lineWidth = 1.35;
  for (let i = 0; i <= 5; i++) {
    c.beginPath();
    c.moveTo(32, 199 + i * 76);
    c.lineTo(a - 32, 199 + i * 76);
    c.stroke();
  }
  for (let x of [230, 400, 526, 774]) {
    c.beginPath();
    c.moveTo(x, 188);
    c.lineTo(x, 579);
    c.stroke();
  }
  c.fillStyle = '#704431';
  c.font = 'italic 24px Georgia,serif';
  c.fillText('Please turn the sheet over when full.', a / 2, 621);
  for (let x of [59, 949]) {
    c.strokeStyle = '#604224';
    c.beginPath();
    c.arc(x, 58, 7, 0, PI * 2);
    c.stroke();
  }
}
function print(c, dots) {
  // The copper impression and the porter’s pencil both disturb the fibres.
  const data = [
    ['Sat.', '11.20', 'Hall', 'Post'],
    ['Sun.', '8.00', 'Test', 'Loft'],
    ['Mon.', '7.14', 'Loft', 'Desk'],
    ['Mon.', '4.30', 'No. 0', 'Desk'],
    ['Tues.', '6.55', 'Linen', 'West'],
  ];
  c.fillStyle = '#302b2a';
  c.textAlign = 'center';
  data.forEach(([day, when, from, to], i) => {
    let y = 237 + 76 * i;
    c.save();
    c.translate(0, y);
    c.transform(1, -0.004, 0.031, 1, 0, 0);
    c.font = 'bold italic 36px Georgia,serif';
    for (let [x, t] of [
      [138, day],
      [314, when],
      [650, from],
      [868, to],
    ])
      c.fillText(t, x, 14);
    if (i === 2 || i === 3) impression(c, 462, 0, i === 3 ? dots : !dots);
    if (i === 1 || i === 4) {
      c.beginPath();
      c.ellipse(461, 0, 18, 15, 0.2, 0, PI * 2);
      c.stroke();
    }
    c.restore();
  });
}
function brush(out, x, y, radius = 66) {
  const g = out.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.61, '#fff');
  g.addColorStop(1, '#ffffff00');
  out.fillStyle = g;
  out.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
function paw(c, x, y, yaw, rat) {
  c.save();
  c.translate(x, y);
  c.rotate(yaw + PI);
  const s = rat ? 0.68 : 1;
  c.scale(s, s);
  c.fillStyle = '#362b244c';
  c.beginPath();
  c.ellipse(0, 5, 13, 8, 0, 0, PI * 2);
  c.fill();
  for (let k = 0; k < 4; k++) {
    let a = (k - 1.5) * 0.552;
    c.beginPath();
    c.ellipse(18 * sin(a), 3 - 18 * cos(a), 4.5, 6, a, 0, PI * 2);
    c.fill();
  }
  c.restore();
}
function layer() {
  const el = document.createElement('canvas');
  el.width = width;
  el.height = height;
  return el.getContext('2d');
}
function pad(g) {
  const tan = mat('sail', 0x1c504e),
    paper = flat(0xc4b595),
    clasp = flat(0xd2a144, { metalness: 0.47 }),
    brown = flat(0x782918);
  box(g, w + 0.082, 0.008, h + 0.095, tan, 0, 0, 0);
  for (let i = 0; i < 4; i++)
    box(g, w + 0.008, 0.0018, h + 0.012, paper, sin(i) * 0.004, 0.008 + i * 0.002, cos(i) * 0.003);
  const page = canvasTex(width, height, stock);
  const lith = mesh(g, new T.PlaneGeometry(w, h), flat(0xfffaec, { map: page }), 0, 0.0169, 0);
  lith.rotation.x = -PI / 2;
  const c = page.image.getContext('2d'),
    stamps = layer(),
    dirty = layer(),
    smudge = layer(),
    plain = layer();
  stock(plain, width, height);
  for (let k of [-1, 1]) {
    let x = k * (w * 0.5 - 0.063);
    arc(
      g,
      [
        [x - 0.012, 0, -h / 2 - 0.02],
        [x - 0.013, 0.026, -h / 2 + 0.113],
        [x + 0.017, 0.023, -h / 2 + 0.096],
        [x + 0.017, 0.017, -h / 2 - 0.038],
      ],
      0.0034,
      clasp,
    );
    box(g, 0.064, 0.021, 0.041, brown, x, 0.012, -h / 2 - 0.006);
  }
  const graphite = flat(0x302e31);
  for (let i = 0; i < 4; i++) {
    const a = at(-w / 2 + 0.061 + i * 0.077, 0.023, h / 2 - 0.032, 0.26 + i * 0.39, g);
    rod(a, [0, 0, 0], [0.065, 0, 0.028], 0.0072, graphite, true);
  }
  let last,
    count = 0,
    sheet = [];
  return (t, play) => {
    if (!play || (last === play && !play.redraw)) return;
    play.redraw = false;
    const r = play.run;
    if (last !== play) {
      last = play;
      count = 0;
      sheet = [];
      stamps.clearRect(0, 0, width, height);
      dirty.clearRect(0, 0, width, height);
      dirty.fillStyle = '#807462';
      dirty.fillRect(0, 0, width, height);
      dirty.strokeStyle = '#efe3cc39';
      dirty.lineWidth = 1.16;
      for (let i = 1; i < 5301; i++) {
        const x = (i * 813.198) % width,
          y = (i * i * 218.692) % height;
        dirty.beginPath();
        dirty.moveTo(x - 14, y + 3.3);
        dirty.lineTo(x + 14, y - 3.3);
        dirty.stroke();
      }
      print(dirty, evening(r) === 'dots');
    }
    for (let y = 0; y < rows; y++) {
      const change = (sheet[y] || 0) ^ (r.w[tag(y)] || 0);
      if (!change) continue;
      sheet[y] = r.w[tag(y)];
      for (let x = 0; x < cols; x++) if (change & (1 << x)) brush(stamps, x * 42 + 21, y * 42 + 21);
    }
    while (count < play.n) {
      const code = r.w['paw' + count++];
      if (Number.isInteger(code) && code >= 0)
        paw(dirty, code & 1023, (code >> 10) & 1023, (((code >> 20) & 31) * PI) / 16, !!(code & 33554432));
    }
    smudge.clearRect(0, 0, width, height);
    smudge.drawImage(dirty.canvas, 0, 0);
    smudge.globalCompositeOperation = 'destination-in';
    smudge.drawImage(stamps.canvas, 0, 0);
    smudge.globalCompositeOperation = 'source-over';
    c.drawImage(plain.canvas, 0, 0);
    c.globalAlpha = 0.06;
    c.drawImage(dirty.canvas, 0, 0);
    c.globalAlpha = 0.91;
    c.drawImage(smudge.canvas, 0, 0);
    c.globalAlpha = 1;
    page.needsUpdate = true;
  };
}
export { pad };
const fields = [
  [3, 9],
  [7, 9],
  [10, 9],
  [15, 9],
  [20, 9],
  [7, 11],
  [10, 11],
  [15, 11],
  [20, 11],
];
// Move a broad paw or the soft block of charcoal. A field only needs
// a partial transfer. A narrow miss should still leave a legible impression.
export const visible = (r, i) => {
  const [x, y] = fields[i];
  for (let v = y - 1; v <= y; v++) for (let u = x - 1; u <= x + 1; u++) if (marked(r, u, v)) return true;
  return false;
};
export const legible = (r) => [1, 2, 3, 5, 6, 7].every((i) => visible(r, i));
export function scuff(r, x, y, size = 2.3) {
  let change = false;
  for (let v = scale(floor(y - size), rows); v <= scale(floor(y + size), rows); v++) {
    for (let u = scale(floor(x - size), cols); u <= scale(floor(x + size), cols); u++) {
      if ((u + 0.5 - x) ** 2 + (v + 0.5 - y) ** 2 > size ** 2 || marked(r, u, v)) continue;
      r.w[tag(v)] = (r.w[tag(v)] || 0) | (1 << u);
      change = true;
    }
  }
  return change;
}
const camera = () => {
  const { x, y, z } = places.carbon;
  return { ...twoShot({ x, y: y + 1.964, z: z + 0.153 }, { x, y, z: z + 0.133 }, 44), detail: true };
};
export function daybook() {
  let play;
  return {
    ...field(
      found(
        'carbon',
        'Bring up the impressions on Monday’s sheet',
        'Study the impressions',
        'carbonPage',
        (r) =>
          'At 7.14 a ' +
          (evening(r) === 'dots' ? 'square' : 'pattern of dots') +
          ' from the loft. At 4.30 ' +
          (evening(r) === 'dots' ? 'four dots' : 'a square') +
          ' from Room 0.',
        null,
        {
          frame: camera,
          radius: 1.391,
          height: 0.268,
          perform: () => play,
        },
      ),
    ),
    problem: {
      rub: true,
      begin(r) {
        play = { run: r, redraw: true, n: scale(r.w.prints || 0, 85), foot: 0, side: 1, delay: 0 };
      },
      update(r, dt) {
        const { x, z } = places.carbon,
          p = r.p;
        if (play.delay > 0) {
          play.delay -= dt;
          if (play.delay <= 0) r.ctx.save();
        }
        if (
          !dt ||
          !p.onGround ||
          p.busy ||
          p.speed < 0.043 ||
          p.pos.y > 0.073 ||
          abs(p.pos.x - x) > w * 0.5 + 0.158 ||
          abs(p.pos.z - z) > h * 0.5 + 0.156
        )
          return;
        const rat = p.form === 'rat',
          u = (p.pos.x - x) / step + cols / 2,
          v = (p.pos.z - z) / step + rows / 2;
        const changed = scuff(r, u, v, rat ? 1.85 : 2.58);
        play.foot -= dt * p.speed;
        if (play.foot <= 0 && play.n < 84) {
          play.foot = rat ? 0.123 : 0.202;
          play.side *= -1;
          let d = play.side * (rat ? 15 : 36);
          const x = floor(u * 42 + cos(p.yaw) * d);
          const y = floor(v * 42 - sin(p.yaw) * d);
          if (x > 0 && x < width && y > 0 && y < height) {
            // Pixel coordinates, thirty-two headings and the print size.
            r.w['paw' + play.n++] =
              x | (y << 10) | ((Math.round((-p.yaw * 16) / PI) & 31) << 20) | (rat ? 33554432 : 0);
            r.w.prints = play.n;
            play.redraw = true;
          }
        }
        if (changed || play.redraw) {
          play.redraw = true;
          play.delay = 0.284;
          if (!r.w.doneCopy && legible(r)) {
            r.w.doneCopy = true;
            sfx.page();
          }
        }
      },
      prompt: (r) => (legible(r) ? 'Read Monday’s entries' : 'Inspect the paper'),
      use(r, s) {
        if (!legible(r)) {
          const start = !fields.some((_, i) => visible(r, i));
          r.say([
            [
              'The paper',
              start
                ? 'The lines of the table are here. Something has pressed through from the missing sheet.'
                : 'Soft black furrows. Here and there, a smear in the shape of a paw.',
            ],
            [
              'Gilly',
              start
                ? 'My feet got in the soft pencil. Look what happened where I crossed it.'
                : 'If you stand on it for long enough it’ll start to smell of you. I’ve been trying it.',
            ],
          ]);
          return;
        }
        // Transcribe the legible rows for the journal. Widen the print for
        // the reader without filling any unrelated part of the sheet.
        for (let n = 0; n < 9; n++) {
          let [x, y] = fields[n];
          scuff(r, x + 0.5, y + 0.21, 2);
        }
        play.redraw = true;
        r.d.afternoonStamp = evening(r);
        r.say(
          [
            ['Monday', '7.14 from the loft. Half past four from Room 0. Both delivered to the desk.'],
            [
              'You',
              evening(r) === 'dots'
                ? 'The four dots are on the second line.'
                : 'The little square is on the second line.',
            ],
            ['Gilly', 'I didn’t know there was a Room 0. I thought they started at 1.'],
          ],
          () => r.done(s.i),
        );
      },
    },
  };
}

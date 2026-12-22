import {
  T,
  at,
  box,
  face,
  mat,
  flat,
  brass,
  iron,
  oak,
  trim,
  luminous,
  disc,
  post,
  textPlate,
  contact,
  sprig,
  lantern,
  rug,
  scroll,
  cabinet,
  easel,
} from './annex-art.js';
import { canvasTex } from './engine.js';
import { clack } from './sound.js';
import { books, imprint, readSeals, linesOfDescent } from './annex-printlogic.js';
const { PI } = Math;
const pages = [];
function borough(c, x, y, turn, flipped, mark) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  if (flipped) c.scale(-1, 1);
  const gold = '#dcb561';
  c.fillStyle = gold;
  c.strokeStyle = gold;
  c.lineWidth = 3.8;
  const circle = (u, v, r) => {
    c.beginPath();
    c.arc(u, v, r, 0, PI * 2);
    c.fill();
  };
  const path = (p) => c.fill(new Path2D(p));
  if (mark === 0) {
    circle(0, 0, 19);
    for (let k = 0; k < 12; k++) {
      c.rotate(PI / 6);
      c.fillRect(-2, 22, 4, 10);
    }
  } else if (mark === 1) {
    circle(0, 0, 28);
    c.fillStyle = '#853e2d';
    circle(11, -5, 23);
  } else if (mark === 2) {
    path('M-26 14H29L19 26H-19Z M0 -31L-21 9H0Z M5 -24L25 9H5Z');
  } else if (mark === 3) {
    for (let k = 0; k < 8; k++) {
      c.rotate(PI / 4);
      c.beginPath();
      c.ellipse(0, 15, 6, 14, 0, 0, 2 * PI);
      c.fill();
    }
  } else if (mark === 4) {
    path('M-34 -12Q-11 -17 0 2Q19 -23 36 -14Q14 -8 0 18Q-17 -5 -34 -12');
  } else {
    path('M-19 21Q-32 -15 22 -30Q29 16 -12 19L-24 32L-28 29L7 -12Z');
  }
  c.restore();
}
function broadside(i) {
  if (pages[i]) return pages[i];
  const map = canvasTex(384, 480, (c, W, H) => {
    const paper = '#e9d8af',
      blue = '#203b40';
    c.fillStyle = paper;
    c.fillRect(0, 0, W, H);
    c.fillStyle = blue;
    c.strokeStyle = blue;
    for (const offset of [9, 15, 23]) {
      c.lineWidth = offset === 15 ? 3 : 1.3;
      c.strokeRect(offset, offset, W - 2 * offset, H - 2 * offset);
    }
    c.textAlign = 'center';
    c.font = 'bold 24px Georgia,serif';
    c.fillText('HOTEL   •   CENSUS', 192, 59);
    c.font = 'italic 32px Georgia,serif';
    c.fillText(books[i], 192, 105);
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(192 + s * 72, 94);
      c.lineTo(192 + s * 154, 94);
      c.stroke();
    }
    c.fillRect(44, 131, 296, 84);
    c.fillStyle = paper;
    c.font = 'bold 32px Georgia,serif';
    c.fillText('No guests', 192, 168);
    c.font = '16px Georgia,serif';
    c.fillText('In residence below stairs', 192, 193);
    for (let k = 0; k < 6; k++) {
      const x = 95 + (k % 3) * 97,
        y = 278 + Math.floor(k / 3) * 103;
      const stained = imprint[i] & (1 << k);
      c.fillStyle = stained ? '#853e2d' : '#ceb994';
      c.strokeStyle = stained ? '#56342a' : '#a88961';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(x, y, 38, 0, 2 * PI);
      c.fill();
      c.stroke();
      if (stained) borough(c, x, y, 0, false, k);
    }
    c.fillStyle = blue;
    c.font = 'italic 19px Georgia,serif';
    c.fillText('Registry copy', 192, 446);
  });
  return (pages[i] = new T.MeshStandardMaterial({
    map,
    emissive: 0xffffff,
    emissiveMap: map,
    emissiveIntensity: 0.41,
  }));
}
function pageStand(r, i, select, held) {
  const x = [-4.398, -2.357, 2.357, 4.398][i % 4];
  const side = i < 4 ? -1 : 1;
  const yaw = side < 0 ? 0 : PI;
  const g = at(x, 0, 4.73 * side, yaw, r.fixed);
  const live = at(x, 0, 4.73 * side, yaw, r.live);
  const h = 1.662;
  box(g, 1.842, 2.263, 0.15, trim(), 0, h - 1.127, 0);
  for (const s of [-1, 1]) {
    box(g, 0.056, 2.202, 0.177, brass(), s * 0.867, h - 1.098, 0);
    post(g, s * 0.698, 0, 0, 2.918, 0.061, oak());
    box(g, 1.763, 0.046, 0.187, brass(), 0, h + s * 1.067 - 0.024, 0);
  }
  face(g, 0, h, 0.106, 1.629, 2.026, broadside(i));
  box(g, 1.829, 0.524, 0.851, mat('oak', 0x714534), 0, 0, 0.221);
  box(g, 1.916, 0.058, 0.913, trim(), 0, 0.496, 0.212);
  r.block(x, 4.73 * side, 1.837, 0.164, 2.802);
  r.block(x, 4.483 * side, 1.836, 0.886, 0.538);
  const source = [];
  for (const label of ['Unfiled', ...books.map((book) => 'From ' + book)])
    source.push(textPlate(live, 0, 0.286, 0.677, label, 1.264, 0.246));
  const tie = disc(live, 0, 0.606, 0.578, 0.098, 0.12, iron());
  const hook = at(0, 0.622, 0.526, 0, live);
  for (const s of [-1, 1])
    box(hook, 0.08, 0.407, 0.019, flat(0xa63a34), s * 0.053, -0.412, 0.184).rotation.z = s * 0.173;
  r.animate(() => {
    const edge = r.s.edges[i];
    for (const [j, m] of source.entries()) m.visible = j === edge;
    hook.visible = edge !== 0;
    tie.material = held() === i ? luminous(0xf0be67) : edge ? luminous(0x5dccc1, 0.716) : brass();
  });
  contact(g, 0, 0, 0.22, 2.292, 1.361);
  const name = books[i];
  r.action(
    x,
    0.639,
    side * 4.026,
    () => {
      if (r.s.catalogue) return 'Inspect ' + name;
      const heldIndex = held();
      if (heldIndex === i) return 'Drop the ribbon';
      return heldIndex < 0 ? 'Take ' + name + '’s ribbon' : 'Trace ' + books[heldIndex] + ' back to ' + name;
    },
    () => select(i),
    { radius: 1.192 },
  );
}

export function library(r) {
  const g = r.fixed;
  let hand = -1;
  for (const side of [-1, 1]) {
    const x = side * 5.449;
    for (const end of [-1, 1]) {
      const z = end * 2.743;
      const shelf = at(x, 0, z, (-side * PI) / 2, g);
      sprig(shelf, 'bookcase', 0, 0, 0, 2.578);
      sprig(shelf, 'ivy', 0.367, 2.017, 0.32, 0.771);
      r.block(x, z, 0.601, 2.158, 2.579);
    }
  }
  function select(i) {
    if (r.s.catalogue) return r.toast(books[i], readSeals(i));
    if (hand < 0) {
      hand = i;
      clack(0.43);
      r.toast(books[i] + ' · Seals', readSeals(i), 4.171);
      return;
    }
    clack(0.722);
    r.s.edges[hand] = hand === i ? 0 : i + 1;
    hand = -1;
    r.save();
  }
  for (let i = 0; i < 8; i++) pageStand(r, i, select, () => hand);
  r.animate((dt, t, reset) => {
    if (reset || absent(r)) hand = -1;
  });
  function absent(r) {
    return Math.abs(r.px) > 5.794 || Math.abs(r.pz) > 5.792;
  }
  const desk = cabinet(g, 0, -0.027, 2.652, 0.676, 1.173);
  r.block(0, -0.027, 2.655, 1.173, 0.676);
  sprig(desk, 'reading', -0.383, 0.679, 0.046, 0.431);
  lantern(desk, 1.019, 0.68, 0, 0.884);
  scroll(desk, 0.337, 0.694, -0.036, 0.119, 0.827);
  rug(g, 0, -0.064, 5.284, 3.569, 2);
  r.light(0, 2.089, 0.176, 0xffc475, 14.714, 5.75);
  r.action(
    0,
    0.688,
    0.546,
    'Read the register',
    () =>
      r.say([
        [
          'Vale’s evidence',
          'Eight offices filed the same return. Eight signatures. All eight swear the rooms are empty.',
        ],
        [
          'Library rules',
          'A clerk making a copy reproduces every seal on the parent page, then adds one of their own. An original has no seals.',
        ],
        [
          'The filing desk',
          'Take a copy’s ribbon and tie it to its immediate parent. Drop it on the same page to untie it. The register fastener is at the other end of this desk.',
        ],
      ]),
    { radius: 1.247 },
  );
  r.action(
    0,
    0.707,
    -0.616,
    () => (r.s.catalogue ? null : 'Close the register'),
    () => {
      const { missing, bad, won } = linesOfDescent(r.s.edges);
      if (!won) {
        if (missing) return r.toast('An unfiled return', 'A page with a seal needs a source.');
        return r.toast(
          'The silk snarls',
          bad ? 'One of these copies doesn’t follow from its source.' : 'An original has no parent.',
        );
      }
      hand = -1;
      r.mark('catalogue', [
        ['The register falls open', 'The very first page is marked “Practice form. Return to the library.”'],
        ['You', 'Nobody went downstairs to count.'],
        ['Vale, on the line', 'Eight signatures. And I knew every one of them.'],
        ['You', 'Did you know the clerk at the first desk?'],
        ['Vale', 'It was me. I made a practice sheet on my first day. I was very proud of it.'],
        ['Vale', 'I think I’ll go down and count now. The ferry’s on the east side.'],
      ]);
    },
    { radius: 1.293 },
  );
  easel(
    r,
    -2.815,
    -1.154,
    'Eight returns',
    [
      [
        'Three rules',
        'A page gains one seal every time it is copied. The ink can fade but a seal is pressed clear through the paper.',
      ],
      [
        'Underneath',
        'Take a page’s ribbon to its source. Fasten the register at the centre table when the filing is done.',
      ],
    ],
    0.827,
  );
}

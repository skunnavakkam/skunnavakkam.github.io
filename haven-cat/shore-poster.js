import {
  T,
  box,
  rod,
  at,
  face,
  canvasTex,
  paint,
  disc,
  brass,
  cedar,
  iron,
  blue,
  dice,
  shade,
} from './shore-art.js';
import { DECK as H } from './shore-coast.js';
import { view } from './shore-company.js';
import { pages } from './shore-atlas.js';

const { PI, sin, cos } = Math;
function rough(c, w, h) {
  const r = dice(74819);
  c.save();
  for (let i = 0; i < w * h * 0.041; i++) {
    c.globalAlpha = 0.005 + r() * 0.118;
    c.fillStyle = i % 3 ? '#fff7d5' : '#32170d';
    c.fillRect(r() * w, r() * h, 1 + 7 * r(), 0.77 + 1.144 * r());
  }
  c.restore();
}
function border(c, w, h) {
  c.fillStyle = '#f6d695';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#fbe7b9';
  c.fillRect(16, 13, w - 32, h - 26);
  c.lineWidth = 3;
  c.strokeStyle = '#273e40';
  c.strokeRect(27, 27, w - 54, h - 54);
  c.fillStyle = '#20605d';
  c.fillRect(37, 37, w - 74, h - 74);
}
function holiday(c, w, h) {
  c.save();
  border(c, w, h);
  const sky = c.createLinearGradient(0, 175, 0, 586);
  sky.addColorStop(0, '#4f9f98');
  sky.addColorStop(1, '#ecdaa4');
  c.fillStyle = sky;
  c.fillRect(37, 152, w - 74, 454);
  c.fillStyle = '#ef9739';
  c.beginPath();
  c.arc(472, 394, 193, 0, PI * 2);
  c.fill();
  function fill(color, ...v) {
    c.beginPath();
    c.fillStyle = color;
    c.moveTo(...v[0]);
    for (const q of v.slice(1)) c.lineTo(...q);
    c.closePath();
    c.fill();
  }
  // Lithographic inks, hand-cut silhouette of the old ferry.
  c.save();
  c.beginPath();
  c.rect(37, 152, w - 74, 507);
  c.clip();
  for (let j = 0; j < 4; j++) {
    const h = 455 + j * 27;
    const v = [];
    for (let k = -1; k < 13; k++) v.push([k * 77, h + 24 * sin(k * 0.61 + j) + 14 * cos(k * 0.413 + j * 2.47)]);
    fill(['#a76342', '#885438', '#315855', '#153b40'][j], ...v, [w, 557], [0, 557]);
  }
  c.fillStyle = '#408779';
  c.fillRect(0, 548, w, 116);
  for (let i = 0; i < 19; i++) {
    const x = (141 * i + 153) % w,
      y = 550 + i * 6;
    fill('#eacea2', [x, y], [x + 169 - i * 3, y], [x + 128, y + 4.5]);
  }
  fill('#18373a', [252, 565], [599, 565], [648, 536], [706, 537], [645, 587], [287, 587]);
  fill('#e48531', [273, 544], [651, 544], [631, 562], [277, 562]);
  c.fillStyle = '#ffebb6';
  c.fillRect(296, 509, 323, 34);
  c.fillRect(353, 474, 181, 35);
  c.fillStyle = '#17383c';
  c.fillRect(282, 505, 345, 7);
  c.fillRect(344, 469, 198, 7);
  c.fillRect(422, 425, 29, 51);
  c.fillStyle = '#b84934';
  c.fillRect(422, 430, 29, 32);
  c.fillStyle = '#154247';
  for (let j = 0; j < 12; j++) c.fillRect(303 + j * 26, 517, 13, 15);
  for (let j = 0; j < 7; j++) c.fillRect(359 + j * 24, 482, 13, 18);
  fill('#17373c', [-4, 574], [43, 514], [163, 489], [242, 549], [223, 594], [-18, 653]);
  fill('#fff1bd', [93, 523], [139, 252], [197, 252], [242, 517]);
  fill('#215156', [93, 523], [139, 252], [173, 252], [167, 526]);
  for (let j = 0; j < 3; j++) {
    const y = 276 + j * 72;
    const dx = (y - 252) * 0.161;
    fill('#c2402b', [139 - dx, y], [198 + dx, y], [204 + dx, y + 37], [132 - dx, y + 37]);
  }
  c.fillStyle = '#143740';
  c.fillRect(110, 231, 114, 32);
  c.fillRect(133, 176, 63, 68);
  fill('#143740', [110, 182], [168, 153], [224, 182]);
  c.fillStyle = '#ffdb8a';
  c.fillRect(147, 190, 39, 37);
  fill('#ffecad77', [186, 191], [850, 160], [850, 335], [186, 221]);
  for (const [x, y, r] of [
    [553, 292, 35],
    [628, 339, 19],
    [505, 377, 23],
  ]) {
    c.beginPath();
    c.lineWidth = 7;
    c.strokeStyle = '#1f3939';
    c.moveTo(x - r, y);
    c.quadraticCurveTo(x - 0.36 * r, y - 0.14 * r, x, y + 0.37 * r);
    c.quadraticCurveTo(x + 0.62 * r, y - 0.22 * r, x + r * 1.4, y - 0.22 * r);
    c.stroke();
  }
  c.restore();
  c.fillStyle = '#c74f33';
  c.fillRect(37, 655, w - 74, 113);
  c.textAlign = 'center';
  c.fillStyle = '#ffedb3';
  c.font = 'bold 85px Alegreya,Georgia,serif';
  c.fillText('APRICOT PIER', w / 2, 124, w - 104);
  c.font = 'bold 72px Alegreya,Georgia,serif';
  c.fillText('Anyone can come!', w / 2, 734, w - 119);
  c.font = 'bold 33px Lato,sans-serif';
  c.fillText('114 OF 114 VISITORS ASKED', w / 2, 828, w - 151);
  c.font = 'italic 39px Alegreya,Georgia,serif';
  c.fillText('reported no trouble getting here.', w / 2, 888, w - 124);
  c.font = 'bold 22px Lato,sans-serif';
  c.fillText('THE APRICOT BOARD OF TRADE     •     SUMMER NUMBER', w / 2, 954, w - 131);
  rough(c, w, h);
  c.restore();
}
export const headlines = {
  can: [
    'Come if you can.',
    'There’s a list in my classroom for a lift.',
    'We’ll bring you something if you can’t.',
  ],
  ask: ['Do you want to come?', 'Tell us where to put the next stop.', 'We’d like to start at the other end.'],
  who: [
    'Who didn’t make it?',
    'A place for the people who missed the van.',
    'Write your name on the back of this.',
  ],
};
function drawing(c, src, x, y, w, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const h = (w * src.height) / src.width;
  c.fillStyle = '#0f3333';
  c.fillRect(-0.5 * w - 7, -0.5 * h - 6, w + 24, h + 28);
  c.fillStyle = '#f8e5c9';
  c.fillRect(-0.5 * w - 12, -0.5 * h - 12, w + 24, h + 28);
  c.drawImage(src, -w / 2, -h / 2, w, h);
  c.restore();
}
function homemade(c, w, h, images, title) {
  c.save();
  border(c, w, h);
  const [head, line, second] = headlines[title];
  c.textAlign = 'center';
  c.fillStyle = '#fce8b1';
  c.font = 'bold 61px Alegreya,Georgia,serif';
  c.fillText('APRICOT PIER', w / 2, 108, w - 141);
  if (images[0] !== images[1]) {
    drawing(c, images[0], 335, 299, 513, -0.037);
    drawing(c, images[1], 458, 564, 475, 0.045);
  } else {
    drawing(c, images[0], 400, 393, 631, -0.024);
    c.font = 'italic 37px Alegreya,Georgia,serif';
    c.fillText('Both ways in one view', w / 2, 672, w - 128);
  }
  c.fillStyle = '#f6d995';
  c.fillRect(48, 728, w - 96, 220);
  c.fillStyle = '#a94731';
  c.font = 'bold italic 69px Alegreya,Georgia,serif';
  c.fillText(head, w / 2, 801, w - 126);
  c.fillStyle = '#25494b';
  c.font = 'bold 31px Alegreya,Georgia,serif';
  c.fillText(line, w / 2, 866, w - 159);
  c.fillText(second, w / 2, 911, w - 159);
  c.fillStyle = '#f6d995';
  c.font = 'bold 19px Lato,sans-serif';
  c.fillText('MINNOW   /   THE SATURDAY CLASS', w / 2, 980, w - 153);
  rough(c, w, h);
  c.restore();
}
export function poster(a, book, accept) {
  const x = 100.056,
    z = 37.591;
  const g = at(x, H, z, 0, a.fixed);
  for (const s of [-1, 1]) {
    box(g, 0.069, 1.672, 0.067, cedar(), s * 0.526, 0, -0.057);
    rod(g, [s * 0.526, 0.031, -0.624], [s * 0.526, 1.417, -0.038], 0.038, cedar());
    box(g, 0.153, 0.063, 0.64, iron(), s * 0.526, 0.003, -0.319);
  }
  a.block(x, z - 0.23, 1.316, 0.661, H + 1.752, H + 0.133);
  box(g, 1.27, 1.59, 0.068, blue(), 0, 0.154, 0);
  box(g, 1.37, 0.102, 0.174, cedar(), 0, 0.072, 0.047);
  box(g, 1.34, 0.088, 0.135, cedar(), 0, 1.693, 0.036);
  for (const s of [-1, 1]) {
    box(g, 0.062, 1.52, 0.09, cedar(), s * 0.616, 0.174, 0.021);
    disc(g, s * 0.608, 1.729, 0.112, 0.024, 0.007, brass());
  }
  shade(g, 0, 0.002, 0, 1.993, 1.083);
  face(g, 0, 0.925, 0.043, 1.168, 1.504, paint('apricot-poster', 800, 1024, holiday, 0.221));
  const map = canvasTex(800, 1024, () => {});
  const print = face(
    a.live,
    x,
    H + 0.925,
    z + 0.044,
    1.169,
    1.505,
    new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.223 }),
  );
  const look = () => view([x, H + 1.127, z + 1.942], [x, H + 0.746, z], 57);
  let mark = '';
  a.action(
    x,
    H + 0.614,
    z + 0.033,
    () =>
      a.s.headline ? 'Read Minnow’s poster' : a.walking('Minnow') ? 'Show Minnow the poster' : 'Read the poster',
    () => {
      if (a.s.headline) return accept(look);
      if (a.walking('Minnow')) return accept(look);
      a.say([
        [
          'The Board of Trade',
          '“Anyone can come! 114 of 114 visitors asked reported no trouble getting here.”',
          look,
        ],
        ['The Board of Trade', 'In small letters at the bottom, “Survey taken at the end of the pier.”', look],
      ]);
    },
    { radius: 1.367, free: true, quiet: true },
  );
  a.reset(() => {
    mark = '';
    print.visible = false;
  });
  a.on(() => {
    const { s } = a;
    if (!s.headline || Math.abs(a.x - x) > 27 || Math.abs(a.z - z) > 21) return;
    const pair = pages(s.published.length ? s.published : s.album);
    if (!pair[0] || !pair[1]) return;
    const key = [s.headline, ...pair].join('/');
    if (key === mark) return;
    mark = key;
    const images = pair.map((d) => book.lines(d));
    print.visible = true;
    homemade(map.image.getContext('2d'), 800, 1024, images, s.headline);
    map.needsUpdate = true;
  });
}

// Four of Iris’s mistakes. A plate seen through a water glass is turned
// over about the horizon, so a reflection takes its original orientation.
import { paint, dice } from './shore-art.js';
import { iris } from './shore-print.js';
const { PI, sin, cos } = Math;
const ink = '#283c41',
  blue = '#437277',
  gold = '#efc782',
  red = '#b74e31',
  green = '#27605c',
  brown = '#916347',
  white = '#ede0bf';
const fill = (c, d, color, edge = ink, n = 4) => {
  const p = new Path2D(d);
  if (color) {
    c.fillStyle = color;
    c.fill(p);
  }
  if (edge) {
    c.lineWidth = n;
    c.strokeStyle = edge;
    c.stroke(p);
  }
};
const ellipse = (c, x, y, r, v, color, edge, n = 4) => {
  c.beginPath();
  c.ellipse(x, y, r, v, 0, 0, PI * 2);
  c.fillStyle = color;
  c.fill();
  if (edge) {
    c.lineWidth = n;
    c.strokeStyle = edge;
    c.stroke();
  }
};
function pupil(c) {
  c.save();
  c.translate(596, 346);
  c.rotate(0.067);
  fill(c, 'M22 11Q164 26 143 -89C156 -21 153 57 11 24Z', '#c68c6d', ink);
  fill(c, 'M-62 3Q-65 -162 20 -149Q75 -149 72 -28Q67 32 32 42Q-67 42 -62 3Z', brown);
  fill(c, 'M-43 2Q-51 -122 -9 -99Q22 -86 11 10Q-5 21 -43 2Z', '#c49663', null);
  fill(c, 'M-44 -141Q-84 -112 -89 -173L-84 -205L-81 -191L-70 -219L-64 -202L-53 -213L-55 -169L-28 -135Z', brown);
  fill(c, 'M-82 -187Q-78 -166 -58 -177', null, ink, 3);
  fill(
    c,
    'M-17 -129Q-92 -122 -101 -153L-55 -191Q-4 -247 42 -194Q90 -224 98 -181Q105 -148 66 -147Q59 -99 -17 -129Z',
    '#a7744d',
  );
  fill(c, 'M50 -181Q83 -213 85 -179Q91 -153 63 -162Z', '#b27869', null);
  ellipse(c, -96, -156, 9, 8, ink);
  ellipse(c, -39, -166, 10, 11, ink);
  ellipse(c, -43, -170, 3, 3, white);
  fill(c, 'M-65 -142Q-39 -123 -20 -143Q-44 -102 -65 -142Z', ink);
  fill(c, 'M-139 -175 L-65 -159 M-119 -139 L-62 -151 M-118 -123 L-61 -147', null, ink, 3);
  fill(c, 'M-30 -114Q11 -119 48 -139L63 -121Q12 -88 -32 -100Z', green);
  fill(c, 'M-28 -113Q-65 -91 -42 -53L-7 -64Z', green);
  ellipse(c, -20, -107, 9, 9, gold, ink, 3);
  fill(c, 'M53 -87Q76 -78 102 -114L139 -157L156 -138L145 -108Q70 -35 43 -42Q28 -46 27 -65Z', brown);
  fill(c, 'M135 -134L146 -166L153 -154L169 -174L167 -152L185 -160L174 -129L149 -106Z', '#ba8468', ink);
  fill(c, 'M144 -137L147 -146M151 -132L158 -145M159 -128L169 -141', null, ink, 2);
  fill(c, 'M-45 7Q-51 47 -98 44L-109 61L-61 62Q-26 61 -21 32M12 15Q40 49 9 69L21 77L57 54L57 -7', brown);
  c.restore();
}
function scene(c, i) {
  const r = dice(11911 + i);
  const sky = c.createLinearGradient(0, 0, 0, 424);
  sky.addColorStop(0, '#94b1a5');
  sky.addColorStop(0.65, '#ead8a8');
  sky.addColorStop(1, '#769d94');
  c.fillStyle = sky;
  c.fillRect(0, 0, 960, 564);
  ellipse(c, 649, 111, 99, 99, '#ddd7ac');
  for (let j = 0; j < 91; j++) {
    c.fillStyle = '#fff7cd4e';
    c.fillRect(r() * 960, r() * 314, 38 * r() + 19, 1 + 3 * r());
  }
  fill(c, 'M-5 233Q142 152 248 231Q383 121 531 241Q637 218 715 157Q844 99 976 192V293H-5Z', '#627776', null);
  c.fillStyle = blue;
  c.fillRect(0, 288, 960, 244);
  for (let j = 0; j < 322; j++) {
    c.fillStyle = j % 3 ? '#f7dda378' : '#24435869';
    c.fillRect(r() * 960, 292 + 231 * r(), 31 * r() + 7, r() * 4 + 1);
  }
  for (let j = 0; j < 5; j++) {
    const x = 78 + r() * 784,
      y = 61 + r() * 112;
    fill(c, 'M' + x + ' ' + y + 'q17 -4 27 14q11 -21 28 -18', null, ink, 3);
  }
  if (i === 0) {
    for (const [x, y, k] of [
      [849, 153, 0.84],
      [247, 243, 1.13],
      [397, 426, 0.46],
    ]) {
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      fill(c, 'M-74 -153Q-53 -153 -31 -131L1 23H-115Z', white);
      fill(c, 'M-91 -69L-37 -69L-23 -17H-107Z', red);
      fill(c, 'M-92 -145H-23V-172H-92Z M-102 -173L-64 -203L-13 -170Z', red);
      c.fillStyle = gold;
      c.fillRect(-66, -166, 19, 13);
      c.restore();
    }
    fill(c, 'M56 401Q215 449 338 431Q541 365 973 438V538H0Z', gold);
    c.fillStyle = ink;
    c.font = 'bold italic 42px Georgia,serif';
    c.fillText('One for each sister', 442, 485);
  } else if (i === 1) {
    fill(
      c,
      'M11 388L98 391L189 313L183 401L321 402L377 313L404 406L651 411L767 283L800 408L981 407V527H12Z',
      green,
    );
    for (const x of [148, 351, 733]) {
      c.save();
      c.translate(x, 299);
      fill(c, 'M-69 122Q-82 21 -70 -42Q-38 64 -14 42Q34 -111 111 -81Q46 -36 43 116Z', white);
      ellipse(c, 4, 16, 47, 58, white, ink);
      fill(c, 'M-19 21L16 81L39 26Z', gold);
      for (const u of [-13, 25]) ellipse(c, u, 7, 6, 6, ink);
      c.restore();
    }
  } else if (i === 2) {
    for (let j = 0; j < 4; j++) {
      const p = 384 + 29 * j;
      c.fillStyle = j === 3 ? ink : brown;
      c.fillRect(0, p, 960, 28);
      c.fillStyle = gold;
      c.fillRect(0, p, 960, 4);
    }
    for (const u of [89, 863]) {
      c.fillStyle = ink;
      c.fillRect(u - 13, 317, 26, 103);
      c.fillStyle = brown;
      c.fillRect(u - 23, 310, 46, 23);
    }
    c.save();
    c.translate(368, 411);
    c.scale(1.34, 1.34);
    iris(c, 0, 0, 1);
    c.restore();
    pupil(c);
    const drop =
      'M453 189Q476 169 468 153Q448 158 453 189 M437 136Q432 92 411 105Q420 129 437 136 M490 139Q506 121 528 121Q508 105 490 139';
    fill(c, drop, '#e5e2c8', blue, 3);
  } else {
    fill(c, 'M112 289L344 281Q338 122 492 106Q648 97 666 279L811 291Q794 369 702 386H216Z', brown);
    fill(c, 'M357 275Q389 116 472 128Q588 119 633 275Z', '#e9c56d');
    fill(c, 'M166 329L757 329 M257 373H676', null, gold, 8);
    c.save();
    c.translate(468, 331);
    c.rotate(0.13);
    c.font = 'italic bold 94px Georgia,serif';
    c.fillStyle = ink;
    c.fillText('HAT', -93, -11);
    c.restore();
  }
}
// The surface breaks the picture into thin, slightly displaced strips.
// Keeping the original on a small canvas lets both panes use the same art.
function exposed(c, w, h, i, up) {
  const plate = document.createElement('canvas');
  plate.width = w;
  plate.height = h;
  const p = plate.getContext('2d');
  p.scale(w / 960, h / 524);
  p.lineCap = p.lineJoin = 'round';
  scene(p, i);
  const r = dice(i + 3579);
  c.fillStyle = '#f0dcb4';
  c.fillRect(0, 0, w, h);
  c.save();
  c.beginPath();
  c.rect(19, 19, w - 38, h - 38);
  c.clip();
  if (!up) {
    c.translate(0, h);
    c.scale(1, -1);
  }
  for (let j = 0; j < h; j += 2) {
    const k = j / h;
    const dx = sin(53 * k) * 2 + cos(134 * k) * 0.66 + sin(39 * k) * 3.6 + r() * 3;
    c.drawImage(plate, 0, j, w, 2, dx * 1.362, j, w, 2);
  }
  c.fillStyle = '#1f50625c';
  c.fillRect(0, 0, w, h);
  for (let j = 0; j < 241; j++) {
    c.fillStyle = r() < 0.78 ? '#d8c78954' : '#fffbd77e';
    c.fillRect(9 + w * r(), r() * h, 51 * r() + 9, r() * 4);
  }
  for (let j = 0; j < 865; j++) {
    c.fillStyle = j % 3 ? '#9474535e' : '#f3e5aa6a';
    c.fillRect(w * r(), h * r(), 1.8 * r() + 1, r() + 1);
  }
  c.restore();
  c.lineWidth = 4;
  c.strokeStyle = '#284044';
  c.strokeRect(15, 15, w - 30, h - 30);
}
export const proof = (i, up) =>
  paint('second-camera/' + i + up, 936, 511, (c, w, h) => exposed(c, w, h, i, up), 0.483);

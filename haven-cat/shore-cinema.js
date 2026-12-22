// The framed positive. Each of the four cameras began its exposure on
// the same tick. Marks in the sand can only be seen from the gallery roof.
import { T, canvasTex, dice, paint } from './shore-art.js';
import { moment } from './shore-reel.js';
const { PI, sin, cos } = Math;
const W = 1664,
  H = 766,
  S = W / 4;
const ink = '#293f46',
  foam = '#fae3ba',
  coral = '#b7472f',
  light = '#fff0c3',
  honey = '#d99748',
  dark = '#413a33',
  jade = '#296668';
const minutes = ['11.58', '11.59', '12.00', '12.01', '12.02', '12.03'];
function brush(c) {
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const path = (d, color, fill = null, w = 4) => {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (color) {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke(p);
    }
  };
  const circle = (x, y, r, fill, border = null, w = 3, h = r) => {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, 2 * PI);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = w;
      c.stroke();
    }
  };
  const rect = (x, y, w, h, fill) => {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  };
  const line = (x, y, u, v, w, color) => path('M' + x + ' ' + y + 'L' + u + ' ' + v, color, null, w);
  function text(str, x, y, size, color, width = 322) {
    c.fillStyle = color;
    c.font = 'bold ' + size + 'px Georgia,serif';
    c.textAlign = 'center';
    c.fillText(str, x, y, width);
  }
  return { path, circle, rect, text, line };
}
function base(c, t) {
  const { circle, rect, path, line } = brush(c);
  rect(0, 0, W, H, '#bad1bf');
  const r = dice(328579);
  circle(1133, 132, 69, light);
  for (let j = 0; j < 27; j++) {
    const x = r() * W + 6 * t,
      y = 43 + r() * 119;
    circle(x, y, 37 + r() * 86, '#f2dfbd', null, 0, 6 + r() * 12);
  }
  path(
    'M0 236L99 134 276 175Q406 86 512 171L690 113 932 211Q1057 114 1265 184L1467 99 1664 179V255H0Z',
    null,
    '#78948a',
  );
  path('M0 248L242 188 385 246Q490 126 682 207L1004 237Q1213 143 1428 221L1664 195V257H0Z', null, '#4e7874');
  rect(0, 247, W, 303, '#4b8d8e');
  for (let i = 0; i < 277; i++)
    rect(r() * W, 247 + r() * 212, 6 + r() * 72, 2 + r() * 3, r() < 0.41 ? '#79aaa2' : '#407776');
  line(0, 246, W, 246, 4, '#f7d692');
  const tide = 456 + (t - 2) * 13;
  c.save();
  c.translate(0, tide);
  path('M0 -12Q300 33 621 -22T1231 -2Q1512 -42 1665 -1V432H0Z', '#e5efce', '#dbb072', 14);
  for (let j = 0; j < 1701; j++) {
    const x = r() * W,
      y = 19 + r() * 271,
      s = r() * 2;
    circle(x, y, s, r() < 0.4 ? '#eac385' : '#b68754', null, 3, s * 0.673);
  }
  c.restore();
}
function tower(c, t) {
  const { path, circle, text, line } = brush(c);
  path('M-4 448L40 383 218 347 308 416Z', ink, '#615853');
  path('M35 360L91 84H201L248 366Z', ink, foam, 7);
  path('M66 205H221L237 301H44Z', ink, coral);
  path('M76 106L85 53H211L218 106Z', ink, jade);
  path('M42 68L145 9 254 68Z', ink, coral, 7);
  for (let k = 0; k < 5; k++) line(88 + k * 28, 74, 88 + k * 28, 95, 17, light);
  path('M51 99H234V117H51Z', ink, ink);
  path('M93 355V290Q145 241 197 290V357Z', ink, jade, 6);
  circle(144, 205, 77, foam, ink, 8);
  for (let k = 0; k < 12; k++) {
    let a = (k * PI) / 6;
    line(144 + sin(a) * 57, 205 - cos(a) * 57, 144 + sin(a) * 66, 205 - cos(a) * 66, k % 3 ? 4 : 7, ink);
  }
  line(144, 205, 144, 164, 11, ink);
  line(144, 205, 144 + sin(((t - 2) * PI) / 30) * 58, 205 - cos(((t - 2) * PI) / 30) * 58, 5, coral);
  circle(144, 205, 8, coral);
  text(minutes[t], 144, 326, 38, light);
  c.save();
  c.translate(274 + t * 11, 124 - t * 9);
  c.rotate(t * 0.113);
  path('M-52 4Q-41 -24 0 1Q26 -23 61 -4Q25 -7 0 20Q-21 0 -52 4Z', ink, foam);
  c.restore();
}
function aloft(c, t) {
  const { path, circle, line, text } = brush(c);
  const mast = 542,
    angle = (t - 2) * 0.082;
  // A promenading ice-cream seller with striped cart.
  c.save();
  c.translate(mast + 38 * t, 374);
  for (const x of [-69, 69]) {
    circle(x, 18, 44, foam, ink, 7);
    circle(x, 18, 32, honey, ink);
    for (let k = 0; k < 4; k++)
      line(
        x + 32 * sin(k * 0.785),
        18 + 32 * cos(k * 0.785),
        x - 32 * sin(k * 0.785),
        18 - 32 * cos(k * 0.785),
        4,
        ink,
      );
  }
  path('M-97 -114H93L85 -6H-81Z', ink, jade, 7);
  text('ICES', -1, -43, 39, foam);
  c.save();
  c.rotate(angle);
  line(0, -111, 0, -277, 7, ink);
  path('M-119 -209Q-3 -321 119 -209Q71 -166 50 -203Q-3 -166 -46 -203Q-82 -174 -119 -209Z', ink, coral, 6);
  path('M-120 -209Q-73 -254 -3 -266Q-47 -226 -46 -203Q-83 -168 -120 -209Z', ink, foam);
  path('M119 -209Q70 -255 0 -266Q42 -238 50 -203Q83 -168 119 -209Z', ink, foam);
  circle(0, -268, 7, honey, ink);
  c.restore();
  for (let k = 0; k < 3; k++) {
    let x = -55 + k * 56;
    path('M' + (x - 18) + ' -148h36l-10 34h-16Z', ink, honey);
    circle(x, -150, 16, k === 1 ? '#ec9e77' : foam, ink);
  }
  c.restore();
}
function packet(c, t) {
  const { path, circle, text, line } = brush(c);
  c.save();
  c.translate(1061, 298 + sin(t * 1.523) * 8);
  for (let k = 0; k < 4; k++) {
    const x = 42 + 19 * k + 13 * t,
      y = -175 - k * 17 + 5 * sin(t - k);
    circle(x, y, 12 + k * 4, '#eee3ca', null, 0, 9 + k * 2);
  }
  line(-132, -151, -132, 9, 6, ink);
  path('M-130 -151L-65 -138 -130 -117Z', ink, coral);
  path('M29 -71V-155H77V-71Z', ink, coral, 6);
  path('M27 -141H79V-122H27Z', ink, ink);
  path('M-104 -29V-113H2V-32M-133 -30V-61H122V-26Z', ink, foam, 6);
  path('M-111 -118H6V-102H-111Z', ink, jade);
  path('M-91 -89H-18V-61H-91Z', ink, '#85aca1');
  path('M-179 -41H157L130 23H-129Z', ink, coral, 7);
  path('M-144 10H135L125 26H-128Z', ink, ink);
  text('SUNDAY', -8, -6, 29, light);
  line(-158, 32, 182, 32, 7, foam);
  c.restore();
}
function windmill(c, t) {
  const { path, line, circle } = brush(c);
  path('M1272 349L1361 294 1592 271 1691 342Z', ink, '#42675d');
  path('M1384 298L1422 112 1525 110 1571 299Z', ink, foam, 6);
  path('M1418 114L1435 82Q1473 37 1522 85L1530 112Z', ink, coral, 7);
  path('M1443 297V241Q1472 210 1505 241V297Z', ink, jade);
  c.save();
  c.translate(1476, 131);
  c.rotate(t * 0.489 + 0.144);
  for (let j = 0; j < 4; j++) {
    c.rotate(PI * 0.5);
    path('M0 -35V-133H31V-41Z', ink, '#fff2bf', 5);
    line(0, -144, 0, 0, 6, ink);
    for (let k = 0; k < 4; k++) line(0, -53 - k * 20, 31, -53 - k * 20, 3, ink);
  }
  circle(0, 0, 15, honey, ink, 6);
  c.restore();
}
function seams(c, t) {
  const { path, line, circle } = brush(c);
  // Lofted pennants and a passing bow-wave go right across the joins.
  const colors = [coral, foam, jade, honey, '#975050', '#274659'];
  for (const [j, offset] of [
    [1, 0],
    [2, 1],
    [3, 4],
  ]) {
    const x = j * S;
    const k = (t + offset) % 6;
    const y = [192, 108, 325, 155, 284, 238][k];
    line(x - 78, 412, x - 78, 66, 6, dark);
    line(x + 78, 412, x + 78, 66, 6, dark);
    for (const d of [-78, 78]) circle(x + d, 63, 9, honey, ink);
    const u = y - 33;
    path('M' + (x - 78) + ' ' + u + 'q78 33 156 0', ink, null, 5);
    c.save();
    c.translate(x, y);
    path('M-55 -29L55 -29 60 46 0 30 -60 46Z', ink, colors[k], 6);
    const other = k === 1 ? coral : light;
    if (j === 1) circle(0, 0, 17, other, null);
    if (j === 2) path('M-17 -4H17M0 -19V11', other, null, 9);
    if (j === 3) path('M-20 11L0 -18 20 11Z', null, other);
    c.restore();
    const r = 347 + 11 * ((t + 2 * j) % 6);
    path('M' + (x - 119) + ' ' + r + 'q66 36 127 4t114 -7', foam, null, 6);
  }
}
function sandDrawing(c, t, proof = false) {
  const { path, line, circle } = brush(c);
  c.save();
  c.translate(829 + 19 * (t - 2), 593 + 7 * (t - 2));
  c.scale(1, 0.443);
  c.rotate(0.034 * (t - 2));
  const light = '#f3d093',
    shadow = '#885c3a';
  const trace = (d, n = 13) => {
    path(d, light, null, n + 13);
    path(d, shadow, null, n);
  };
  // An enormous portrait scratched into the wet sand. The photographer
  // is hidden in the audience until the *whole* beach is visible.
  trace(
    'M-666 143Q-661 -36 -512 -105Q-428 -226 -246 -89L-161 -19Q-238 45 -332 57Q-302 102 -289 144H-387L-433 62M-554 91Q-494 113 -491 155H-654Q-742 245 -799 123T-720 7Q-670 1 -709 49',
  );
  trace('M-384 -128C-457 -334 -638 -205 -512 -93M-474 -116Q-546 -210 -481 -197Q-449 -197 -434 -147', 11);
  trace('M-320 -61Q-309 -80 -295 -61Q-311 -43 -320 -61Z', 13);
  trace('M-235 -68L-176 -94M-214 4L-185 48', 9);
  trace('M-479 -79Q-421 -68 -343 40M-451 -102Q-397 -103 -315 32L-344 58L-383 48L-507 56L-493 12L-428 2', 13);
  trace(
    'M-76 155L-10 -44L61 144M-20 33L14 171M-126 -119H102V-5H-126Z M-122 -99L-174 -126V-36L-125 -48M60 -122C-13 -239 125 -263 114 -173L114 -119',
    12,
  );
  trace(
    'M530 140Q581 21 519 -69Q483 -132 393 -88L280 -21Q304 29 389 41L348 103H392L445 53M523 142H415Q391 100 478 81M529 144Q762 279 759 0Q757 -97 679 -84Q665 -27 708 -19',
  );
  trace(
    'M411 -89Q451 -245 544 -145Q605 -86 541 -31Q479 -20 446 -76M468 -91Q495 -163 533 -104Q541 -72 502 -68',
    11,
  );
  trace('M377 -36Q387 -56 402 -36Q391 -12 377 -36Z', 13);
  trace('M334 -41L277 -83M337 -7L264 6M421 -55Q335 16 337 70L224 31L188 51', 11);
  trace('M229 41Q203 -179 71 -38', 10);
  // His left paw. Three claw marks. On the right there are four.
  for (const side of [-1, 1]) {
    const x = side * 706,
      y = -129;
    circle(x, y, 26, shadow, light, 6, 24);
    for (let i = 0; i < 4; i++) {
      const angle = (i - 1.5) * 0.633;
      const px = x + sin(angle) * 49,
        py = y - cos(angle) * 55;
      circle(px, py, 9, shadow, light, 5, 16);
      if (side === 1 || i !== 1) line(px + sin(angle) * 8, py - 12, px + sin(angle) * 14, py - 31, 6, shadow);
    }
  }
  c.restore();
  const y = [537, 491, 424, 502, 588, 633][t];
  if (t !== 2) {
    path('M0 426H1664V' + y + ' q-175 53 -364 7t-381 -1t-381 0t-538 1Z', null, '#649b95');
    path('M1664 ' + y + ' q-175 53 -364 7t-381 -1t-381 0t-538 1', foam, null, 13);
  }
}
function picture(c, t) {
  base(c, t);
  tower(c, t);
  aloft(c, t);
  packet(c, t);
  windmill(c, t);
  seams(c, t);
  sandDrawing(c, t);
  const { rect } = brush(c);
  for (let j = 0; j < 2; j++) {
    const y = j === 0 ? 10 : H - 10;
    rect(0, y - 10, W, 20, ink);
    for (let i = 0; i < 56; i++) rect(((i + 0.5) * W) / 56, y - 4, 11, 9, light);
  }
  const r = dice(3536);
  c.globalAlpha = 0.213;
  for (let j = 0; j < 22161; j++) rect(r() * W, r() * H, r() + 0.5, r() + 0.5, r() < 0.61 ? '#f5e8bc' : '#655244');
  c.globalAlpha = 1;
}
function createReel() {
  const cells = Array.from({ length: 6 }, (_, t) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    picture(c.getContext('2d'), t);
    return c;
  });
  const map = canvasTex(W, H, (c) => c.drawImage(cells[0], 0, 0));
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
  const material = new T.MeshStandardMaterial({
    map,
    emissive: 0xffffff,
    emissiveMap: map,
    emissiveIntensity: 0.62,
    roughness: 0.92,
  });
  const c = map.image.getContext('2d');
  let signature = '';
  return {
    material,
    set(reel, together) {
      const key = reel.join() + (together ? '*' : '');
      if (key === signature) return;
      signature = key;
      for (let i = 0; i < 4; i++) {
        c.drawImage(cells[moment(reel, i)], i * S, 0, S, H, i * S, 0, S, H);
        if (i && !together) {
          c.fillStyle = '#283238';
          c.fillRect(i * S - 7, 0, 14, H);
          c.fillStyle = '#b79455';
          c.fillRect(i * S - 8, 0, 2, H);
          c.fillRect(i * S + 6, 0, 2, H);
        }
      }
      map.needsUpdate = true;
    },
  };
}
// These film cels stay on the CPU until they are actually projected.
let reel;
export const positive = () => (reel ??= createReel());
export const noonPrint = () =>
  paint(
    'noon-positive',
    832,
    383,
    (c) => {
      c.save();
      c.scale(0.5, 0.5);
      picture(c, 2);
      c.restore();
    },
    0.317,
  );
export function ticket() {
  return paint(
    'lantern-ticket',
    758,
    392,
    (c, w, h) => {
      const { rect, line, text } = brush(c);
      rect(0, 0, w, h, '#edce93');
      rect(11, 10, w - 22, h - 20, '#973f28');
      rect(15, 14, w - 30, h - 28, '#f3dba7');
      c.save();
      c.translate(157, 0);
      text('BOTTLE ROCK', 0, 139, 37, coral, 250);
      text('No. 812', 0, 222, 44, ink);
      text('ONE SMILE', 0, 297, 29, coral);
      c.restore();
      c.setLineDash([13, 9]);
      line(313, 13, 313, 378, 3, ink);
      c.setLineDash([]);
      text('A print for Iris', 528, 101, 42, ink);
      c.translate(523, 224);
      c.rotate(-0.127);
      c.font = 'italic bold 65px Georgia,serif';
      c.fillStyle = '#98412b';
      c.textAlign = 'center';
      c.fillText('High noon', 0, 0);
      text('all four, please', 0, 86, 34, ink);
    },
    0.372,
  );
}

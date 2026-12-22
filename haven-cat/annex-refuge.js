import {
  T,
  at,
  mesh,
  box,
  rod,
  face,
  mat,
  flat,
  brass,
  iron,
  oak,
  trim,
  ring,
  disc,
  post,
  tablet,
  textPlate,
  contact,
  sprig,
  vase,
  lantern,
  haze,
  rug,
  sideTable,
} from './annex-art.js';
import { canvasTex } from './engine.js';
import { picture } from './annex-negatives.js';
import { clack } from './sound.js';
import { lever } from './annex-rooms.js';
const { PI, sin, cos } = Math;

// Cut-paper silhouettes for the unnumbered opening-day negatives.
function keepsake(index) {
  return canvasTex(640, 640, (c) => {
    const ink = '#152b30',
      ivory = '#ffe6ae',
      gold = '#e6a550',
      red = '#9a4034',
      tea = '#336b62';
    const dot = (x, y, r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, 2 * PI);
      c.fill();
    };
    const oval = (x, y, w, h, a, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, w, h, a, 0, 0 + 2 * PI);
      c.fill();
    };
    const cut = (d, col) => {
      c.fillStyle = col;
      c.fill(new Path2D(d));
    };
    const line = (d, col, width) => {
      c.strokeStyle = col;
      c.lineWidth = width;
      c.stroke(new Path2D(d));
    };
    const sun = (x, y, r, col) => {
      c.save();
      c.translate(x, y);
      dot(0, 0, r * 0.745, col);
      c.fillStyle = col;
      for (let i = 0; i < 12; i++) {
        c.rotate(PI / 6);
        c.fillRect(-r * 0.043, -r, r * 0.086, r * 0.211);
      }
      c.restore();
    };
    c.lineCap = c.lineJoin = 'round';
    for (const [i, tint] of [ink, ivory, ink, ivory, ink].entries())
      dot(320, 320, 319 - [0, 5, 9, 19, 23][i], tint);
    c.beginPath();
    c.arc(320, 320, 290, 0, 2 * PI);
    c.clip();
    const sky = c.createLinearGradient(0, 54, 0, 543);
    sky.addColorStop(0, [tea, red, ink, '#435072', '#693449'][index]);
    sky.addColorStop(0.76, [gold, '#ce8954', ink, '#d09357', '#d78648'][index]);
    sky.addColorStop(1, '#f6da94');
    c.fillStyle = sky;
    c.fillRect(0, 0, 640, 640);
    for (let i = 0; i < 241; i++)
      dot((i * 79.018) % 642, (i * i * 5.638) % 631, 0.69 + (1.6 * (i % 7)) / 6, ivory);
    dot(320, 258, 165, ivory);
    for (let i = 0; i < 2; i++) {
      c.save();
      if (i) {
        c.translate(640, 0);
        c.scale(-1, 1);
      }
      line('M48 521 Q153 418 105 175', ink, 9);
      for (let j = 0; j < 8; j++) {
        const u = 105 + 18 * sin(j * 0.51),
          v = 175 + 36 * j;
        oval(u - 22, v, 37, 13, 1.087 - j * 0.069, ink);
        oval(u + 16, v + 11, 31, 14, -1.038 + j * 0.097, ink);
        dot(u + 24, v + 6, 3, ivory);
      }
      c.restore();
    }
    cut('M-30 446 Q180 486 305 459 T710 464 V641 H-30Z', ink);
    if (index === 0) {
      cut(
        'M148 488 Q142 355 217 307 L203 226 Q185 154 258 152 Q326 147 322 207 L344 239 L324 245 Q322 298 280 282 L290 328 Q342 337 344 486 Z',
        ink,
      );
      dot(206, 183, 45, ink);
      dot(301, 219, 5, ivory);
      line('M222 211 Q261 213 279 165 Q308 183 312 204', ivory, 5);
      line('M227 301 Q257 321 292 302', gold, 13);
      cut('M361 288 H483 V409 H349Z', ink);
      line('M413 405 L358 490 M413 405 L491 470', ink, 12);
      dot(409, 347, 53, gold);
      dot(409, 347, 44, ink);
      dot(394, 328, 14, ivory);
      line('M237 371 Q267 427 369 353 M286 354 L335 392 449 382', ink, 31);
      line('M366 353 L434 382 494 341 M441 382 Q457 409 441 458', tea, 21);
      sun(411, 261, 42, red);
    } else if (index === 1) {
      for (let i = 0; i < 2; i++) {
        c.save();
        if (i) {
          c.translate(640, -8);
          c.scale(-1, 1);
        }
        cut(
          'M134 463 Q146 345 186 332 L201 306 Q163 211 239 205 Q293 207 278 258 L289 275 L271 278 Q263 318 238 300 L231 332 Q262 382 251 469Z',
          ink,
        );
        dot(264, 254, 4, ivory);
        if (i) line('M185 242 Q151 289 185 341', ink, 18);
        line('M191 324 Q214 349 236 335', i ? red : gold, 13);
        c.restore();
      }
      cut('M217 335 L413 322 L423 472 L219 461Z', ink);
      sun(318, 394, 61, ivory);
      for (let i = 0; i < 2; i++) {
        const q = 412 + i * 24;
        line('M' + q + ' 349 L' + (i ? 356 : 380) + ' 391', gold, 7);
        dot(q, 347, 16, gold);
        dot(q, 347, 10, ink);
      }
    } else if (index === 3) {
      cut('M310 176 L447 155 L473 295 L335 314Z', ink);
      oval(271, 369, 114, 139, 0.148, ink);
      oval(277, 262, 93, 76, -0.04, ink);
      cut('M348 224 L401 295 Q372 312 315 306Z', ink);
      dot(235, 184, 46, ink);
      dot(239, 181, 32, red);
      dot(335, 255, 9, ivory);
      dot(338, 256, 5, ink);
      cut('M232 347 Q283 375 327 329 L366 469 L212 482Z', ivory);
      line('M220 322 L241 369 M309 315 L325 345', ivory, 9);
      line('M174 379 Q224 451 298 389', ink, 34);
      line('M332 387 L372 389', gold, 8);
      cut('M321 371 Q330 434 366 423 Q390 427 397 371Z', red);
      line('M392 387 C438 355 433 415 387 407', red, 9);
      oval(364, 372, 37, 7, ivory);
      line('M500 464 Q493 391 401 401', ink, 23);
      line('M365 352 C335 316 404 331 362 303', ivory, 7);
    } else {
      line('M237 443 C105 498 66 353 153 326', ink, 36);
      cut(
        'M177 460 Q139 405 226 286 Q190 263 195 156 L253 190 Q289 168 300 189 L354 155 Q361 243 331 257 Q360 320 316 314 L330 448 Q321 470 302 470Z',
        ink,
      );
      line('M225 287 Q264 316 322 292', gold, 13);
      dot(305, 305, 13, red);
      oval(253, 228, 9, 4, -0.29, ivory);
      oval(317, 228, 9, 4, 0.26, ivory);
      line('M271 249 L321 262 M266 253 L317 269', ivory, 3);
      line('M444 458 C551 468 543 355 494 388', ink, 9);
      oval(419, 414, 51, 65, 0.052, ink);
      oval(402, 363, 46, 43, 0, ink);
      cut('M366 350 L333 385 L400 399Z', ink);
      dot(430, 327, 24, ink);
      dot(425, 324, 15, red);
      dot(381, 359, 5, ivory);
      dot(382, 359, 2, ink);
      line('M260 396 Q322 454 396 409', ink, 23);
    }
    c.textAlign = 'center';
    c.fillStyle = ivory;
    c.font = 'italic 31px Georgia,serif';
    c.fillText(['Green silk', 'A summer sun', '', 'Tea with Madder', 'One visitor'][index], 320, 525);
    line('M219 545 H421', gold, 2);
    dot(320, 545, 6, gold);
    c.globalAlpha = 0.13;
    for (let i = 0; i < 4200; i++) {
      c.fillStyle = i % 2 ? ink : ivory;
      c.fillRect((i * 47.3829) % 640, (i * i * 2.5687) % 640, i % 4, 2);
    }
  });
}

function frame(g, x, y, z, index, width, yaw = 0) {
  if (index === 2) return picture(g, x, y, z, width, yaw);
  const surface = at(x, y, z, yaw, g);
  disc(surface, 0, 0, 0, width * 0.522, 0.12, trim());
  ring(surface, 0, 0, 0.071, width * 0.517, 0.029, brass());
  const ink = new T.MeshBasicMaterial({ map: keepsake(index), transparent: true, depthWrite: false });
  face(surface, 0, 0, 0.084, width, width, ink);
  return surface;
}
const labels = ['Scarf', 'Sun', 'Summer', 'Tea'];
const captions = [
  [
    'Green silk',
    'A woman knots green silk around the camera lens. In the mirror, the little paper sun is already pinned to the case.',
  ],
  ['A summer sun', 'A boy holds out a square of black paper while his sister cuts free the last ray of the sun.'],
  [
    'Fen and her mother',
    'A strand of silk hangs down from the knot on the lens. Right at the edge of the print you can see a thumb.',
  ],
  [
    'Tea with Madder',
    'Someone’s paw catches Madder just under the elbow. Behind her, a boy holds up an uncut square of black paper.',
  ],
];
const blank = [
  'A dry fern leaf pressed under glass.',
  'The sun, upside down in a little window.',
  'A piece of red felt. It smells of the darkroom.',
  'White cloth with a stain of indigo in the middle.',
];
const sequence = [4, 2, 1, 3];
function wall(r) {
  const g = r.fixed;
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 2.614,
      y = 1.996;
    const a = at(x, 0, -5.26, 0, g);
    disc(a, 0, y, 0, 1.222, 0.177, trim());
    disc(a, 0, y, 0.052, 1.171, 0.117, mat('linen', 0x8e7054));
    ring(a, 0, y, 0.072, 1.21, 0.041, brass());
    const art = frame(r.live, x, y, -5.134, i, 2.163);
    const rail = at(0, 0, 0, 0, a);
    post(rail, 0, 0.048, 0, 0.98, 0.107, trim());
    tablet(a, 0, 0.538, 0.27, labels[i], 1.121);
    for (const end of [-1, 1]) {
      post(a, end * 0.84, 0.121, 0, 0.796, 0.051, brass());
      lantern(a, end * 0.84, 0.806, 0.167, 0.661);
    }
    r.light(x, 1.483, -4.471, 0xffaf68, 4.374, 4.093);
    r.block(x, -5.176, 2.528, 0.347, 3.154);
    const mark = at(x, 0.738, -1.716, 0, r.live);
    const numbers = ['–', '1', '2', '3', '4'].map((v) => textPlate(mark, 0, 0, 0, v, 0.287, 0.201));
    r.animate(() => {
      art.visible = !!(r.s.portraits & (1 << i));
      const n = r.s.album.indexOf(i + 1) + 1;
      for (const [j, label] of numbers.entries()) label.visible = j === n;
    });
    r.action(
      x,
      0.536,
      -4.856,
      'Look at ' + labels[i],
      () => {
        r.say(art.visible ? [captions[i]] : [['An empty mount', blank[i]]]);
      },
      { radius: 1.531 },
    );
    lever(
      r,
      x,
      -1.872,
      () =>
        r.s.album.includes(i + 1) ? 'Take ' + labels[i] + ' and later prints down' : 'Hang ' + labels[i] + ' next',
      () => r.s.album.includes(i + 1),
      () => {
        const album = r.s.album,
          seen = album.indexOf(i + 1);
        if (seen >= 0) album.fill(0, seen);
        else {
          const next = album.indexOf(0);
          if (next === -1) return r.toast('There’s no room.', 'Take a print down to change the order.');
          album[next] = i + 1;
        }
        if (sequence.every((v, j) => album[j] === v)) {
          r.mark('plates', [
            [
              'The last photograph',
              'You slide the four pictures together. The black paper from one frame overlaps the next. A thumb, then a paw, then the same thumb.',
            ],
            ['A line in the margin', 'Everybody took a turn. Including you.'],
            ['A rustle', 'A little spring opens on the camera by the cushion.'],
          ]);
        } else {
          r.save();
          if (!album.includes(0)) r.toast('The story doesn’t quite run from one picture to the next.');
        }
      },
      { name: labels[i], condition: () => !r.s.plates && !!(r.s.portraits & (1 << i)) },
    );
  }
}
function cabinetCamera(r) {
  const g = r.fixed;
  const a = at(0.096, 0, 0.183, 0, g);
  for (let i = 0; i < 3; i++) {
    const t = (i * PI * 2) / 3;
    rod(a, [0.482 * sin(t), 0.012, 0.482 * cos(t)], [0, 0.754, 0], 0.037, trim());
  }
  box(a, 0.819, 0.561, 0.513, oak(), 0, 0.692, 0);
  box(a, 0.741, 0.416, 0.066, iron(), 0, 0.748, 0.266);
  for (let i = 0; i < 5; i++)
    disc(a, 0, 0.959, 0.312 + i * 0.052, 0.228 - i * 0.017, 0.041, i % 2 ? brass() : iron());
  disc(a, 0, 0.957, 0.587, 0.136, 0.066, iron());
  disc(a, 0, 0.957, 0.621, 0.099, 0.041, flat(0x466974, { roughness: 0.104 }));
  r.block(0.096, 0.183, 0.761, 0.831, 1.216);
  const click = haze(r.live, 0.096, 0.959, 0.827, 0.842, 0xffedbd, 0.348);
  const cushion = at(0.096, 0, 2.124, 0, g);
  const puff = mesh(cushion, new T.SphereGeometry(1, 24, 12), mat('linen', 0xa94233), 0, 0.104, 0);
  puff.scale.set(0.576, 0.117, 0.657);
  ring(cushion, 0, 0.104, 0, 0.591, 0.018, brass(), true);
  contact(cushion, 0, 0, 0, 1.657, 2.123);
  r.block(0.096, 2.124, 0.854, 0.977, 0.191);
  const pair = frame(r.live, -2.816, 1.876, 5.394, 4, 1.88, PI);
  let flare = 0;
  r.animate((dt, t, reset) => {
    flare = reset ? 0 : Math.max(0, flare - dt);
    click.material.opacity = r.s.plates ? 0.113 + flare : 0.036;
    pair.visible = r.s.portrait;
  });
  r.action(
    0.096,
    0.377,
    2.124,
    () => (r.s.plates ? 'Sit for the camera' : 'Look at the shutter'),
    () => {
      if (!r.s.plates)
        return r.say([
          ['The shutter', 'A fine brass wire runs from the catch to the four frames on the wall.'],
          [
            'Very faint writing',
            'Opening day. Hang them in the order they were taken. You can tell if you look at the corners.',
          ],
        ]);
      const bit = r.p.form === 'cat' ? 1 : 2;
      r.s.likeness |= bit;
      clack(0.532);
      flare = 0.529;
      if (r.s.likeness === 3 && !r.s.portrait)
        return r.mark('portrait', [
          [
            'Two exposures',
            'You stare at the picture. There you are on the left. On the right, there you are again.',
          ],
          ['Fen', 'What shall I put in the caption?'],
          ['You', 'I think “One visitor” would be quite funny.'],
          ['Fen', 'Come and see it over the sofa.'],
        ]);
      r.save();
      r.toast('Click', r.s.portrait ? 'The timer winds itself back up.' : 'The shutter is still half open.');
    },
    { radius: 0.653 },
  );
  r.action(
    -2.813,
    1.089,
    4.535,
    () => (r.s.portrait ? 'Read the small print' : null),
    () =>
      r.say([
        ['One visitor', 'First photograph of two species of mammal taken from the same seat in one sitting.'],
        ['An addition in pencil', 'Possibly the third. The other two were of a boy with a rat in his pocket.'],
      ]),
    { radius: 1.281, below: 1.113, lip: 0.71 },
  );
}
export function refuge(r) {
  wall(r);
  cabinetCamera(r);
  const g = r.fixed;
  rug(g, 0.062, 1.433, 5.433, 5.666, 2);
  const bench = at(-2.79, 0, 4.393, PI, g);
  sprig(bench, 'settee', 0, 0, 0, 1.058);
  contact(bench, 0, 0, 0, 3.427, 1.714);
  r.block(-2.79, 4.393, 2.298, 1.092, 0.637);
  const bed = at(3.929, 0, 3.882, PI * 0.8, g);
  sprig(bed, 'bed', 0, 0, 0, 2.469, 0, 'w');
  contact(bed, 0, 0, 0, 3.523, 3.577);
  r.block(3.929, 3.882, 2.246, 2.277, 0.559);
  for (const side of [-1, 1]) {
    vase(g, 5.123 * side, 1.751, 1.942, 'fern');
    r.block(5.123 * side, 1.751, 0.486, 0.546, 0.526);
  }
  const board = sideTable(g, -4.811, 0.017, 1.297, 0.543, 1.313);
  sprig(board, 'tea', 0, 0.546, 0, 1.011, 0, 'w');
  r.block(-4.811, 0.017, 1.291, 1.309, 0.59);
  r.action(-4.448, 0.673, 0.429, 'Read the card under the tray', () =>
    r.say([
      ['Shelter rules', 'Come in at any hour of the day or night. The tea is already paid for.'],
      ['Underneath', 'Nobody will ask you to sign for it.'],
    ]),
  );
  r.action(
    5.173,
    0.682,
    0.935,
    () => (r.s.refuge ? null : 'Draw back the bolt'),
    () => {
      r.mark('refuge', [['The bolt', 'The chapel opens. A note wedged in the jamb asks you to close it softly.']]);
    },
    { radius: 1.294, priority: 0.638 },
  );
  box(g, 0.298, 0.138, 0.148, brass(), 5.678, 0.704, 0.901);
}

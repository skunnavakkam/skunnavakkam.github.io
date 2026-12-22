// The last leaf is a real door. A small reader can enter it on foot.
// A large reader has a different way of getting to the other side.
import {
  at,
  painted,
  face,
  box,
  cyl,
  rod,
  flat,
  mat,
  trim,
  pale,
  brass,
  weld,
  lantern,
  contact,
} from './annex-art.js';
import { clack } from './sound.js';
import { dialog } from './hud.js';

const { PI, sin, cos, abs } = Math;
const width = 1.436,
  height = 0.932;
const door = (width * 264) / 1024,
  head = (height * 118) / 664;
function endpaper(front) {
  return painted(
    'last-leaf/' + front,
    1024,
    664,
    (c, w, h) => {
      const line = (points, stroke = '#532e24', weight = 5) => {
        c.strokeStyle = stroke;
        c.lineWidth = weight;
        c.beginPath();
        for (const [i, [x, y]] of points.entries()) i ? c.lineTo(x, y) : c.moveTo(x, y);
        c.stroke();
      };
      const contour = (points, fill, stroke = '#472527', weight = 5) => {
        c.fillStyle = fill;
        line([...points, points[0]], stroke, weight);
        c.fill();
        c.stroke();
      };
      const dot = (x, y, r, color) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, r, 0, 2 * PI);
        c.fill();
      };
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.fillStyle = '#f1d79e';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffebc4';
      c.fillRect(16, 16, w - 32, h - 32);
      for (const d of [7, 19, 27])
        line(
          [
            [d, h - d],
            [d, d],
            [w - d, d],
            [w - d, h - d],
            [d, h - d],
          ],
          '#924129',
          d === 19 ? 5 : 2,
        );
      for (const x of [43, w - 43])
        for (const y of [43, h - 43]) {
          dot(x, y, 20, '#702d22');
          dot(x, y, 16, '#e6bc65');
          dot(x, y, 6, '#702d22');
        }
      c.fillStyle = '#642822';
      c.font = 'italic 700 65px Alegreya, Georgia, serif';
      c.textAlign = 'center';
      c.fillText(front ? 'Everybody Who Came Downstairs' : 'For the reader', 512, 108, w - 169);
      // A lantern over the little dumbwaiter and twin shelves of letters.
      for (const side of [-1, 1]) {
        c.save();
        c.translate(512, 0);
        c.scale(side, 1);
        line(
          [
            [23, 148],
            [342, 148],
            [401, 129],
          ],
          '#ba6e29',
          4,
        );
        line(
          [
            [332, 157],
            [406, 138],
          ],
          '#ba6e29',
          3,
        );
        c.fillStyle = '#8f4022';
        c.fillRect(183, 225, 218, 303);
        c.fillStyle = '#244952';
        c.fillRect(200, 237, 184, 277);
        for (let i = 0; i < 3; i++) {
          let x = 204;
          const base = 318 + i * 96;
          for (let j = 0; x < 374; j++) {
            const k = Math.min(179 - (x - 204), 9 + ((j * 17 + i * 29) % 21));
            const y = base - 39 - ((36 * j + 13 * i) % 38);
            const m = ['#b44831', '#6e825a', '#eab663', '#293f46', '#c78240', '#de7745'][
              (j + i * 2 + (side + 1)) % 6
            ];
            c.fillStyle = m;
            if (front) {
              c.fillRect(x, y, k, base - y);
              for (const a of [5, base - y - 12, base - y - 8])
                line(
                  [
                    [x + 3, y + a],
                    [x + k - 3, y + a],
                  ],
                  '#f1cf80',
                  2,
                );
            }
            x += k + 3;
          }
          if (!front) {
            c.fillStyle = '#f2ce9e';
            c.fillRect(234, base - 64, 118, 64);
            line(
              [
                [234, base - 63],
                [294, base - 19],
                [352, base - 63],
              ],
              '#92533b',
              4,
            );
            dot(294, base - 23, 13, '#b23c21');
          }
          c.fillStyle = '#bf6a36';
          c.fillRect(187, base, 211, 13);
        }
        contour(
          [
            [162, 217],
            [188, 200],
            [395, 200],
            [423, 217],
            [397, 231],
            [178, 231],
          ],
          '#db9555',
        );
        // Round finials and a pulled curtain.
        for (const x of [182, 400]) dot(x, 196, 16, '#9e5031');
        contour(
          [
            [331, 171],
            [458, 171],
            [461, 612],
            [414, 612],
            [383, 364],
          ],
          side > 0 ? '#986242' : '#ad6035',
        );
        line(
          [
            [417, 179],
            [432, 582],
          ],
          '#eab572',
          6,
        );
        contour(
          [
            [151, 391],
            [136, 266],
            [94, 257],
            [87, 334],
            [83, 448],
            [58, 513],
            [113, 496],
            [131, 509],
          ],
          '#237067',
        );
        line(
          [
            [139, 270],
            [129, 424],
            [104, 489],
          ],
          '#a7c785',
          6,
        );
        line(
          [
            [109, 289],
            [102, 429],
            [85, 488],
          ],
          '#80b79c',
          3,
        );
        contour(
          [
            [128, 354],
            [159, 352],
            [153, 378],
            [124, 378],
          ],
          '#d7a050',
        );
        // Stair stringers frame the actual hole.
        line(
          [
            [168, 657],
            [168, 510],
            [122, 493],
          ],
          '#683825',
          12,
        );
        line(
          [
            [147, 656],
            [147, 517],
            [128, 504],
          ],
          '#ce923d',
          5,
        );
        for (let i = 0; i < 4; i++)
          line(
            [
              [165, 530 + i * 34],
              [365, 530 + i * 34],
            ],
            '#79432d',
            5,
          );
        c.restore();
      }
      contour(
        [
          [375, 542],
          [375, 341],
          [445, 292],
          [579, 292],
          [649, 341],
          [649, 542],
        ],
        '#21515b',
      );
      contour(
        [
          [354, 344],
          [512, 258],
          [670, 344],
          [630, 347],
          [512, 296],
          [388, 347],
        ],
        '#b55332',
      );
      for (const x of [392, 632])
        line(
          [
            [x, 369],
            [x, 532],
          ],
          '#cf9e54',
          6,
        );
      line(
        [
          [512, 145],
          [512, 209],
        ],
        '#453027',
        7,
      );
      dot(512, 218, 40, '#663423');
      dot(512, 218, 31, '#edab49');
      dot(512, 218, 21, '#fff8cd');
      for (let j = 0; j < 7; j++) {
        const a = ((j + 1) * PI) / 4;
        line(
          [
            [512 + sin(a) * 52, 218 + cos(a) * 52],
            [512 + sin(a) * 71, 218 + cos(a) * 71],
          ],
          '#a64e22',
          5,
        );
      }
      c.fillStyle = '#ffdeaa';
      c.font = '700 47px Alegreya, Georgia, serif';
      c.fillText(front ? 'Cantor' : 'Works', 512, 438, 198);
      // Paper cutout and gold rule. The camera and the player fit under it.
      c.clearRect(380, 546, 264, 118);
    },
    { alphaTest: 0.49, roughness: 0.96 },
  );
}

export function atlas(r) {
  const x = 4.859,
    z = -2.079;
  const root = at(x, 0, z, 0, r.live);
  // The cloth-bound cover lies open. The page rises at the gutter.
  const stand = at(0, 0, 0, 0, root),
    leaf = at(0, 0.018, 0, 0, root);
  box(stand, width + 0.086, 0.013, 0.852, mat('sail', 0x4b271e), 0, 0.001, 0);
  box(stand, width + 0.041, 0.011, 0.821, pale(), 0, 0.013, 0);
  contact(stand, 0, 0, 0, 1.937, 1.181);
  for (const s of [-1, 1]) {
    box(stand, width, 0.005, 0.017, brass(), 0, 0.024, 0.38 * s);
    box(stand, 0.017, 0.005, 0.742, brass(), 0.692 * s, 0.024, 0);
    rod(stand, [0.52 * s, 0.028, 0.09], [0.65 * s, 0.028, 0.229], 0.007, brass());
    rod(stand, [0.52 * s, 0.028, 0.257], [0.65 * s, 0.028, 0.119], 0.007, brass());
    box(leaf, 0.022, height, 0.034, trim(), 0.718 * s, 0, 0);
    face(leaf, 0, height / 2, 0.009 * s, width, height, endpaper(s > 0), s < 0 ? PI : 0);
  }
  box(leaf, width + 0.053, 0.031, 0.153, brass(), 0, height, 0);
  lantern(stand, 0.618, 0.025, 0.249, 0.493, 0xffdfab);
  weld(leaf);
  weld(stand);
  const prints = [false, true].map((rat) => {
    const ink = flat(rat ? 0x274949 : 0x7d3423);
    const paws = at(0, 0.027, rat ? 0.226 : -0.226, rat ? PI : 0, root);
    for (const i of [-1, 1]) {
      const p = at(0.109 * i, 0, 0.023 * i, 0, paws);
      p.scale.setScalar(rat ? 0.547 : 0.893);
      cyl(p, 0.048, 0.048, 0.004, ink, 0, 0, 0, 14);
      for (let j = 0; j < (rat ? 5 : 4); j++) {
        const a = (j - (rat ? 2 : 1.5)) * 0.435;
        const t = cyl(p, 0.019, 0.021, 0.004, ink, 0.08 * sin(a), 0, -0.072 * cos(a), 9);
        t.scale.z = 1.278;
      }
    }
    return weld(paws);
  });
  const sides = [-1, 1].map((side) => r.block(x + (side * (width + door)) / 4, z, (width - door) / 2, 0.154, 0));
  const lintel = r.block(x, z, door, 0.154, 0, head + 0.016);
  const floor = r.block(x, z, width, 0.861, 0);
  let shown = false,
    previous = null;
  r.animate((dt, t, reset) => {
    const dx = r.px - x,
      dz = r.pz - z;
    if (reset || !r.s.complete) shown = false;
    // Let a visitor standing on the spine move aside before the book rises.
    const visible = r.s.complete && (shown || Math.abs(dz) > 0.513 || Math.abs(dx) > 0.929);
    root.visible = visible;
    if (shown !== visible || reset) {
      shown = visible;
      for (const c of [...sides, lintel]) c.top = shown ? height + 0.046 : 0;
      floor.top = shown ? 0.024 : 0;
      previous = null;
      r.invalidate();
    }
    if (!shown) return;
    for (const [i, p] of prints.entries()) p.visible = !!(r.s.reader & (1 << i));
    const old = previous;
    previous = dz;
    if (dialog.open || r.area.current() !== r || old === null || old * dz > 0 || abs(old - dz) > 0.368) return;
    const rat = r.p.form === 'rat';
    const bit = rat ? 2 : 1;
    if (r.s.reader & bit) return;
    if (rat ? abs(dx) > door / 2 || r.p.pos.y > 0.124 : abs(dx) > width / 2 || r.p.pos.y < height - 0.035) return;
    r.s.reader |= bit;
    r.save();
    clack(0.432);
    r.toast(
      rat ? 'You fit.' : 'You turn the page.',
      r.s.reader === 3 ? 'Two sets of tracks. One reader.' : 'A pair of prints appears in the margin.',
    );
  });
  r.action(
    x,
    0.346,
    z,
    () => (shown ? 'Read Fen’s dedication' : null),
    () =>
      r.say([
        [
          'The last leaf',
          r.s.reader === 3
            ? 'Two pairs of footprints. A thin, rather familiar line joins them.'
            : 'A little paper lift stands between the bookshelves.',
        ],
        [
          'Fen',
          'For the reader who came through the wall and asked me a question I’d been waiting a year to hear.',
        ],
        ['Underneath', '“Is anybody down there?”'],
        ...(r.s.reader === 3 ? [['A later amendment', 'The reader may, of course, go over the top.']] : []),
      ]),
    { lip: 0.49, radius: 1.142 },
  );
}

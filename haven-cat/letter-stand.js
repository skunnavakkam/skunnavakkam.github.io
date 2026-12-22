// The inn keeps a little post for returns. A letter is carried between
// pigeonholes at each stop. Work out the sender by reversing the trip.
import { THREE as T, flat, canvasTex, cyl, mat, box } from './engine.js';
import { clack, chime } from './sound.js';
import { at, mesh, rod } from './details.js';
import { contacts } from './temporary.js';
import { where } from './sills.js';
import { found } from './chapters.js';

const { PI, sin, cos } = Math;
export const oaks = ['Organ', 'Bindery', 'Glasshouse'];
export const printed = (n) =>
  (n & 4 ? 'red' : 'blue') + ' ' + (n & 2 ? 'moon' : 'sun') + (n & 1 ? ' with two bands' : ' with one band');
export const postLine = (r) => {
  const v = (r.data.seed >>> 2) % 4;
  return [
    [1, 0, 2, 1, 0],
    [2, 1, 0, 2, 1],
    [0, 2, 1, 2, 0],
    [2, 0, 1, 0, 2],
  ][v];
};
export const copyLine = (r) =>
  postLine(r)
    .map((i) => oaks[i])
    .join(' → ');
export const routeSlip = (r) => (r.data.seed >>> 8) % 8;
const rules = [
  (n) => (n & 1 ? n ^ 2 : n), // Two bands, exchange sun and moon.
  (n) => (n & 4 ? n ^ 1 : n), // Red, exchange single and double.
  (n) => (n & 2 ? n ^ 4 : n), // Moon, exchange red and blue.
];
export const sendBack = (n, r) => postLine(r).reduce((a, i) => rules[i](a), n);
const routeNotes = (r) => [
  'Ours arrived in the ' + printed(routeSlip(r)) + '.',
  'From the hill · ' + copyLine(r) + '.',
  'Organ · With two bands, exchange sun and moon.',
  'Bindery · On red, exchange one band and two.',
  'Glasshouse · With a moon, exchange red and blue.',
];
function emblem(n) {
  return canvasTex(256, 304, (c) => {
    const moon = n & 2,
      dark = n & 4 ? '#8c2533' : '#23426b',
      ivory = '#fff1cd',
      edge = '#ecba6a';
    c.fillStyle = dark;
    c.fillRect(0, 0, 256, 304);
    c.strokeStyle = edge;
    c.lineWidth = 5;
    c.strokeRect(9, 10, 238, 286);
    c.lineWidth = 1.5;
    c.strokeRect(18, 18, 220, 268);
    const dot = (x, y, r, ink) => {
      c.beginPath();
      c.arc(x, y, r, 0, 2 * PI);
      c.fillStyle = ink;
      c.fill();
    };
    if (!moon) {
      dot(128, 112, 44, ivory);
      dot(128, 112, 35, edge);
      for (let j = 0; j < 12; j++) {
        c.save();
        c.translate(128, 112);
        c.rotate((j * PI) / 6);
        c.fillStyle = ivory;
        c.beginPath();
        c.moveTo(-6, 52);
        c.lineTo(6, 52);
        c.lineTo(0, 84);
        c.closePath();
        c.fill();
        c.restore();
      }
    } else {
      dot(128, 112, 69, ivory);
      dot(155, 91, 63, dark);
      for (const [x, y, size] of [
        [184, 67, 2],
        [161, 133, 1],
        [117, 89, 1.19],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(0.187);
        c.scale(size, size);
        c.fillStyle = edge;
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 ? 3.3 : 11;
          c.lineTo(r * sin((i * PI) / 4), r * cos((i * PI) / 4));
        }
        c.fill();
        c.restore();
      }
    }
    c.fillStyle = ivory;
    if (n & 1) {
      c.fillRect(27, 210, 202, 18);
      c.fillRect(27, 245, 202, 18);
    } else c.fillRect(27, 228, 202, 18);
    for (let j = 0; j <= 304; j += 3) {
      c.fillStyle = '#36120019';
      c.fillRect(0, j, 256, 0.86);
      c.fillRect(j, 0, 0.86, 304);
    }
  });
}
export function postArt(i) {
  return (parent) => {
    const brass = flat(0xe5bb71, { roughness: 0.424, metalness: 0.46 });
    const steel = flat(0x1b3941),
      oak = mat('cedar', 0x916849);
    const ink = flat(0xffffff, { map: emblem(i), emissive: 0x101010, side: T.DoubleSide });
    cyl(parent, 0.124, 0.165, 0.044, oak, 0, 0, 0, 16);
    cyl(parent, 0.086, 0.095, 0.037, steel, 0, 0.04, 0);
    cyl(parent, 0.024, 0.03, 0.668, steel, 0, 0.061, 0);
    for (const h of [0.083, 0.213, 0.682]) cyl(parent, 0.036, 0.036, 0.021, brass, 0, h, 0, 10);
    cyl(parent, 0.006, 0.039, 0.068, brass, 0, 0.713, 0);
    rod(parent, [-0.214, 0.662, 0], [0.214, 0.662, 0], 0.013, brass);
    const flag = at(0, 0.663, 0.027, 0, parent);
    mesh(flag, new T.PlaneGeometry(0.325, 0.386), ink, 0, -0.202, 0);
    for (const x of [-0.13, 0.13]) {
      rod(flag, [x, -0.023, 0.009], [x, 0.004, -0.027], 0.007, brass);
    }
    box(parent, 0.239, 0.043, 0.132, oak, 0, 0.159, 0.031);
    box(parent, 0.185, 0.082, 0.104, oak, 0, 0.201, 0.039);
    box(parent, 0.154, 0.029, 0.009, steel, 0, 0.235, 0.091);
    box(parent, 0.204, 0.017, 0.124, brass, 0, 0.282, 0.039);
    return (t) => {
      flag.rotation.x = -0.094 + 0.06 * sin(2.347 * t + i * 1.14);
    };
  };
}
export function postRack() {
  const sites = Array.from({ length: 8 }, (_, i) => {
    const a = (i - 3.5) * 0.614;
    const point = where('gate', 24.058 + 1.973 * sin(a), 6.007 - 1.973 * cos(a), 0.025, -a);
    return found(
      point,
      i ? null : 'Put the reply in the post at the inn gate',
      'Post to the ' + printed(i),
      'post' + i,
      (r) => 'I sent my reply by the ' + printed(r.d.parcel) + '. The copy reached the right address.',
      null,
      { radius: 0.798 },
    );
  });
  const poles = contacts();
  return {
    sites,
    need: 1,
    problem: {
      begin(r) {
        for (const s of r.sites) {
          poles.round(s.point, 0.129, 0.302);
          poles.round(s.point, 0.09, 0.389, 0.301);
        }
        poles.mount();
      },
      stop() {
        poles.clear();
      },
      post: { sendBack, routeSlip },
      notes(r) {
        const list = routeNotes(r);
        for (let i = 0; i < 8; i++)
          if (r.w.tested & (1 << i)) list.push('Test strip · ' + printed(i) + ' → ' + printed(sendBack(i, r)));
        return list;
      },
      use(r, s) {
        const n = sendBack(s.i, r);
        if (n === routeSlip(r)) {
          chime(1);
          r.d.parcel = s.i;
          r.d.stamps = r.w.tested || 0;
          r.say(
            [
              [
                'The return post',
                'The little paper tongue rattles through the teeth. It comes out beside the invitation. The two marks are identical.',
              ],
              ['Finch', 'We have a house. What are you going to put in the envelope?'],
            ],
            () => r.done(s.i),
          );
        } else {
          clack(0.631);
          r.w.tested = (r.w.tested || 0) | (1 << s.i);
          r.save();
          r.say([
            ['The test strip', 'From the ' + printed(s.i) + ' it would come back to the ' + printed(n) + '.'],
            ['You', 'The strip won’t fit under the mark on the invitation.'],
          ]);
        }
      },
    },
  };
}

// No answer sheet. A phrase invented by the player on the rug one night
// becomes the yardstick for a second experiment the next morning.
import { THREE as T, flat, cyl } from './engine.js';
import { at, turned } from './details.js';
import { playIvory, clack } from './sound.js';
import { site, found } from './chapters.js';
import { contacts } from './temporary.js';
import { where } from './sills.js';

const { sin, cos, PI } = Math;
const china = [
  ['poppy', 0xe34829, 62, 4],
  ['iris', 0x4179c3, 65, 3],
  ['lemon', 0xf6bd35, 67, 2],
  ['jade', 0x27a37e, 69, 5],
  ['lilac', 0xab72c2, 74, 6],
];
const stands = [
  [4.189, 6.617],
  [5.39, 4.889],
  [7.143, 5.412],
  [7.283, 6.984],
  [5.098, 7.621],
].map(([x, z]) => where('loft', x, z, 6.249, Math.atan2(5.82 - x, 6.31 - z)));
// Include non-colour identifiers in the decoration, prompt and record.
const word = (i) => china[i][0];
export function glaze(i) {
  return (g) => {
    const [, colour, , n] = china[i];
    const ivory = flat(0xffefcf, { roughness: 0.38 });
    const paint = flat(colour, { roughness: 0.37 });
    const gilt = flat(0xc69950, { metalness: 0.43, roughness: 0.368 });
    const wooden = flat(0x4b231d);
    const y = 0.069;
    turned(
      g,
      0,
      0,
      0,
      [
        [0.163, 0],
        [0.168, 0.019],
        [0.156, 0.027],
        [0.138, 0.03],
        [0.135, 0.047],
        [0.108, 0.059],
        [0.094, y],
        [0, y],
      ],
      wooden,
      20,
    );
    cyl(g, 0.165, 0.165, 0.007, gilt, 0, 0.016, 0, 24);
    const bowl = at(0, y, 0, 0, g);
    const height = 0.135 + (4 - i) * 0.014;
    turned(
      bowl,
      0,
      0,
      0,
      [
        [0.074, 0],
        [0.076, 0.023],
        [0.057, 0.033],
        [0.122, height * 0.58],
        [0.142, height - 0.014],
        [0.14, height],
        [0.125, height - 0.003],
        [0.114, height * 0.61],
        [0.046, 0.049],
        [0, 0.048],
      ],
      paint,
      28,
    );
    turned(
      bowl,
      0,
      0,
      0,
      [
        [0.139, height - 0.027],
        [0.144, height - 0.009],
        [0.139, height + 0.002],
        [0.128, height + 0.002],
        [0.125, height - 0.006],
        [0.124, height - 0.017],
      ],
      gilt,
      28,
    );
    const flower = at(0, height + 0.002, 0, 0, bowl);
    cyl(flower, 0.115, 0.112, 0.006, ivory, 0, -0.035, 0, 24);
    const shape = new T.SphereGeometry(1, 10, 6);
    for (let k = 0; k < n; k++) {
      const a = (PI * 2 * k) / n;
      const mark = (x, y, z) => {
        const petal = new T.Mesh(shape, paint);
        flower.add(petal);
        petal.position.set(x, y, z);
        return petal;
      };
      const petal = mark(0.056 * sin(a), -0.026, 0.056 * cos(a));
      petal.rotation.y = a;
      petal.scale.set(n === 2 ? 0.024 : 0.018, 0.008, 0.043);
      const glint = mark(0.137 * sin(a), -0.041, 0.137 * cos(a));
      glint.material = ivory;
      glint.scale.setScalar(0.0119);
    }
    cyl(flower, 0.021, 0.019, 0.009, gilt, 0, -0.026, 0, 15);
    return (t, state, dt, p) => {
      const angle = state?.played ? 0.468 : 0;
      bowl.rotation.x = T.MathUtils.damp(bowl.rotation.x, angle, 12, dt);
      flower.rotation.y = t * 0.074;
      const u = state?.played ? 1 : 0;
      const close = p.distanceToSquared(g.parent.position) < 0.73;
      bowl.position.y = y + (close && !u ? 0.005 * sin(2.19 * t) : 0) + u * 0.024;
    };
  };
}
const safe = (s) => (typeof s === 'string' && /^[0-4]{0,5}$/.test(s) && new Set(s).size === s.length ? s : '');
const path = (r) => safe(r.w.order);
const choose = (r, i, again) => {
  const seed = r.data.seed;
  const j = again ? 2 + ((seed >>> 9) % 3) : 1;
  return (((seed >>> 5) % 5) + i * j + (again ? 1 : 0)) % 5;
};
export const songName = (seq) => [...safe(seq)].map((n) => word(+n)).join(' · ');
export function fiveCups(again) {
  const key = again ? 'morningSong' : 'eveningSong';
  const animal = again ? 'rat' : 'cat';
  function title(r) {
    const phrase = again ? 'Play last night’s tune as the rat' : 'Make a tune as the cat. Touch each cup once';
    return phrase + (path(r) ? '  ·  ' + path(r).length + '/5' : '');
  }
  const sites = stands.map((point, i) => {
    const n = (r) => choose(r, i, again);
    const selected = (r) => path(r).includes(String(n(r)));
    const label = (r) => (selected(r) ? 'Take back ' : 'Tap ') + word(n(r));
    return site(
      point,
      i ? null : title,
      label,
      (r) => 'cup' + n(r),
      (r) =>
        again
          ? 'On waking I played ' + songName(r.d.morningSong) + '.'
          : 'I made up a tune and left it sealed until morning.',
      null,
      {
        form: animal,
        indicator: (r) => ({ played: selected(r) }),
        radius: 0.984,
        wrongForm: again
          ? 'I promised to do this with the smallest possible paws.'
          : 'The first tune belongs to the cat.',
      },
    );
  });
  const footprints = contacts();
  const problem = {
    begin(r) {
      for (const s of r.sites) footprints.round(s.point, 0.147, 0.268);
      footprints.mount();
    },
    stop() {
      footprints.clear();
    },
    cups: { again, path, at: (r, i) => choose(r, i, again) },
    notes(r) {
      const order = path(r);
      return order ? ['Under my paw · ' + songName(order)] : [];
    },
    use(r, s) {
      const n = choose(r, s.i, again);
      const old = path(r);
      const j = old.indexOf(String(n));
      if (j >= 0) {
        clack(0.4);
        r.w.order = old.slice(0, j);
        r.save();
        return;
      }
      playIvory(n * 0.75, china[n][2]);
      r.w.order = old + n;
      if (r.w.order.length < 5) {
        r.save();
        return;
      }
      r.d[key] = path(r);
      r.w.order = '';
      r.done(s.i);
    },
  };
  return { sites, need: 1, problem };
}
export function putToBed() {
  const exact = (r) =>
    r.p.form === 'cat' &&
    r.p.pos.y > 6.721 &&
    r.p.pos.y < 7.05 &&
    Math.hypot(r.p.pos.x - 2.416, r.p.pos.z - 10.383) < 1.27;
  const pillow = found(
    'garretPillow',
    'Go to sleep on the bed in the loft',
    'Curl up with the wool',
    'ribbon',
    'I put my nose to the wool, my tail over my nose and a paw over my tail.',
    null,
    { form: 'cat', perch: true, high: 'I’ll have to get up onto the quilt.', radius: 1.216, mark: 'sleptInLoft' },
  );
  const problem = {
    slumber: true,
    use(r, s) {
      r.done(s.i);
      r.ctx.sleep();
    },
    update(r) {
      if (r.p.resting && exact(r)) r.done(0);
    },
  };
  return { sites: [pillow], problem };
}

// Follow a reply by ear, or use the matching spatial captions. A pipe may
// return your own voice. The sound sources stay put while the camera turns.
import { camera, cyl, flat, mat, box } from './engine.js';
import { at, turned, rod } from './details.js';
import { answerSound } from './sound.js';
import { field, resolve, site } from './chapters.js';
import { places } from './sills.js';

export function speakingHorn(g) {
  const brass = flat(0xb47832, { roughness: 0.42, metalness: 0.4 });
  const rim = flat(0xf0c367, { roughness: 0.34, metalness: 0.52 });
  const iron = flat(0x253b37, { roughness: 0.57, metalness: 0.438 });
  const inner = flat(0x191e19);
  const wood = mat('oak', 0x795033);
  box(g, 0.141, 0.022, 0.164, wood, 0, 0, -0.032, 0.46);
  for (const x of [-0.054, 0.054]) {
    for (const z of [-0.093, 0.03]) cyl(g, 0.007, 0.008, 0.004, brass, x, 0.023, z, 8);
    rod(g, [x, 0.015, -0.054], [x, 0.122, -0.054], 0.007, iron);
  }
  rod(g, [-0.068, 0.12, -0.054], [0.068, 0.12, -0.054], 0.008, rim);
  cyl(g, 0.021, 0.036, 0.104, brass, 0, 0.022, -0.061, 20);
  const mouth = at(0, 0.112, -0.059, 0, g);
  mouth.rotation.x = 0.954;
  turned(
    mouth,
    0,
    0,
    0,
    [
      [0.018, -0.03],
      [0.023, 0.008],
      [0.034, 0.062],
      [0.05, 0.101],
      [0.077, 0.133],
      [0.098, 0.146],
      [0.095, 0.153],
      [0.073, 0.144],
      [0.045, 0.111],
      [0.028, 0.064],
      [0.014, 0.01],
    ],
    brass,
    24,
  );
  turned(
    mouth,
    0,
    0,
    0,
    [
      [0.096, 0.146],
      [0.101, 0.146],
      [0.104, 0.149],
      [0.103, 0.153],
      [0.099, 0.156],
      [0.093, 0.155],
      [0.092, 0.151],
      [0.096, 0.146],
    ],
    rim,
    24,
  );
  for (const [y, v] of [
    [0.008, 0.024],
    [0.053, 0.033],
    [0.095, 0.049],
  ])
    turned(
      mouth,
      0,
      y,
      0,
      [
        [v, -0.003],
        [v + 0.003, -0.002],
        [v + 0.004, 0.003],
        [v + 0.001, 0.004],
      ],
      iron,
      24,
    );
  cyl(mouth, 0.02, 0.02, 0.02, inner, 0, 0.006, 0, 22);
  const reed = at(0.064, 0.12, -0.055, 0, g);
  rod(reed, [0, 0, 0], [0, 0.086, 0], 0.005, brass);
  box(reed, 0.008, 0.042, 0.055, iron, 0, 0.061, -0.024);
  box(reed, 0.009, 0.006, 0.042, rim, 0, 0.079, -0.023);
  return (t, motion, dt) => {
    if (motion && typeof motion === 'object') motion.life = Math.max(0, motion.life - dt);
    reed.rotation.x = 0.28 + Math.sin(37 * t) * (motion?.life || 0) * 0.41 + (motion === 1 ? 0.42 : 0);
  };
}
const voiceNames = {
  cat: 'meow',
  rat: 'squeak',
  kitten: 'little mew',
  mother: 'low trill',
  knock: 'tap',
  small: 'chirrup',
  bell: 'ring',
  cloth: 'rustle',
};
function bearing(ahead, right, distance) {
  if (distance < 1.26) return 'right here';
  const point = [
    'ahead',
    'ahead on the right',
    'on the right',
    'behind on the right',
    'behind',
    'behind on the left',
    'on the left',
    'ahead on the left',
  ];
  return (
    (distance > 10 ? 'faint, ' : distance < 4 ? 'close, ' : '') +
    point[(8 + Math.round((4 * Math.atan2(right, ahead)) / Math.PI)) % 8]
  );
}
export function sounding({
  title,
  start,
  range,
  rule,
  sources,
  note,
  record,
  listen = 'Listen at the mouthpiece',
  needVoice,
  inspect,
}) {
  const q = places[start] ?? start;
  const sockets = sources.map(([point, , , , , prop], i) =>
    site(point, i ? null : title, listen, prop === undefined ? 'horn' : prop, note, null, {
      area: [q.x, q.z],
      range,
      radius: 1.013,
      view: true,
      indicator: () => ({ life: 0 }),
    }),
  );
  const correct = (r, i) => resolve(sources[i][2], r);
  let sounds = [];
  return {
    ...field(...sockets),
    need: 1,
    problem: {
      acoustic: { sources, needVoice, correct },
      stop() {
        for (const sound of sounds) sound?.stop();
        sounds = [];
      },
      call(r) {
        const a = camera.matrixWorld.elements,
          ear = r.p.pos;
        const heard = [];
        sounds = [];
        for (const s of r.sites) {
          const { x, y, z } = s.point,
            dx = x - ear.x,
            dz = z - ear.z,
            dy = y - ear.y;
          const d = Math.hypot(dx, dz, dy);
          if (d > (sources[s.i][4] || 16)) continue;
          const form = r.p.form;
          const type = resolve(sources[s.i][1], r);
          const voice = type === 'echo' ? form : type;
          if (!voice) continue;
          const right = a[0] * dx + a[2] * dz;
          const ahead = a[2] * dx - a[0] * dz;
          const near = d < 1.395 && Math.abs(dy) < 1.05;
          heard.push({ s, voice, d, right, ahead, near, form });
          if (near) {
            r.w['heard' + s.i] = (r.w['heard' + s.i] || 0) | (form === 'cat' ? 1 : 2);
          }
        }
        heard.sort((a, b) => a.d - b.d);
        if (heard.some((x) => x.near)) r.save();
        const phrases = [];
        for (const [i, h] of heard.slice(0, 3).entries()) {
          const { s, d, ahead, right, voice } = h;
          const m = r.sites[s.i]?.indicator;
          if (m) m.life = 1.47;
          const pan = Math.min(0.94, Math.max(-0.94, right / (d + 0.368)));
          sounds.push(answerSound(voice, pan, 1.01 / (1 + 0.071 * d + 0.008 * d * d), 0.47 + i * 0.31));
          phrases.push(voiceNames[voice] + ' ' + bearing(ahead, right, d));
        }
        if (phrases.length) r.tell('An answer', phrases.join('  ·  '), 3.4);
        else r.tell('Only the wind', '', 1.6);
      },
      notes: (r) => [resolve(rule, r)],
      use(r, s) {
        const i = s.i,
          valid = correct(r, i),
          signal = r.w['heard' + i] || 0;
        const want = resolve(needVoice, r);
        const mode = want === 'rat' ? 2 : want === 'cat' ? 1 : want === 'both' ? 3 : 0;
        if (!signal || (signal & mode) !== mode)
          return r.say(inspect || 'A brass ear, open to the wind. It trembles a little when you breathe on it.');
        if (!valid) {
          r.w['heard' + i] = 0;
          r.save();
          return r.say(sources[i][3]);
        }
        if (record) r.d[record] = valid === true ? i : valid;
        r.say(sources[i][3], () => r.done(i));
      },
    },
  };
}

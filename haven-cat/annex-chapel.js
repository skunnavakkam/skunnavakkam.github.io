import {
  T,
  at,
  box,
  cyl,
  rod,
  face,
  brass,
  copper,
  iron,
  oak,
  trim,
  pale,
  luminous,
  ring,
  disc,
  tube,
  post,
  textPlate,
  contact,
  sprig,
  vase,
  lantern,
  haze,
  rug,
  easel,
} from './annex-art.js';
import { canvasTex } from './engine.js';
import { lever } from './annex-rooms.js';
import { playIvory } from './sound.js';
import { air, measures, register, staff } from './annex-printlogic.js';

const { PI, sin, cos } = Math;
const reeds = [-2.348, -0.778, 0.778, 2.348];
const palms = [
  ['The gardener', 'I’ll sing to the fruit trees at the end of every ladder.'],
  [
    'The bookbinder',
    'That last note is where my friend used to come in. I can still feel her elbow against my arm.',
  ],
  ['The cook', 'Start it low. You can always sing higher once you’ve got all that flour out of your nose.'],
  ['The night porter', 'Please put me on drums. I have a splendid set of buckets.'],
  ['The lift attendant', 'I like the way the tune goes upstairs.'],
  ['The washerwoman', 'The little ones call it the hill song.'],
];
function roseWindow(r) {
  const plate = canvasTex(768, 768, (c) => {
    c.translate(384, 384);
    const dots = (x, y, u, color) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, u, 0, 2 * PI);
      c.fill();
    };
    const quartz = ['#64578f', '#46708a', '#9a565d', '#338480', '#428185', '#bc883c'];
    dots(0, 0, 384, '#161d28');
    for (let i = 0; i < 12; i++) {
      c.rotate(PI / 6);
      c.fillStyle = quartz[i % 6];
      c.beginPath();
      c.moveTo(0, -151);
      c.quadraticCurveTo(-148, -289, 0, -363);
      c.quadraticCurveTo(148, -289, 0, -151);
      c.fill();
      c.strokeStyle = '#15232b';
      c.lineWidth = 7;
      c.stroke();
      c.strokeStyle = '#f6d68e';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(0, -194);
      c.lineTo(0, -329);
      c.stroke();
      for (let j = 0; j < 3; j++)
        for (const v of [-1, 1]) {
          c.fillStyle = j === 2 ? '#e9cb86' : '#efbc70';
          c.beginPath();
          c.ellipse(22 * v, -223 - 32 * j, 24, 8, -0.69 * v, 0, PI * 2);
          c.fill();
        }
      dots(0, -367, 7, '#f2c679');
      c.save();
      c.rotate(0.262);
      dots(0, -226, 11, '#f0d491');
      c.restore();
    }
    for (const [k, tint] of [
      [154, '#efc66a'],
      [147, '#171e26'],
      [138, '#953e40'],
      [113, '#ecaf51'],
      [97, '#333943'],
      [84, '#ffe4a5'],
    ])
      dots(0, 0, k, tint);
    c.lineWidth = 5;
    c.strokeStyle = '#eddfb8';
    for (let i = 0; i < 18; i++) {
      c.rotate(PI / 9);
      c.beginPath();
      c.moveTo(-8, -104);
      c.lineTo(0, -128);
      c.lineTo(8, -104);
      c.stroke();
    }
    c.globalAlpha = 0.166;
    for (let j = 0; j < 3200; j++) {
      const angle = j * 0.842,
        radius = 382 * Math.sqrt((j * 0.21741) % 1);
      dots(cos(angle) * radius, sin(angle) * radius, 2 + (j % 5), j % 3 ? '#fff' : '#412426');
    }
  });
  const ink = new T.MeshBasicMaterial({ map: plate, transparent: true, depthWrite: false });
  const a = at(0, 2.724, -5.483, 0, r.fixed);
  disc(a, 0, 0, 0, 1.277, 0.176, trim());
  ring(a, 0, 0, 0.077, 1.221, 0.058, brass());
  face(a, 0, 0, 0.108, 2.419, 2.419, ink);
  for (let i = 0; i < 16; i++) {
    const t = (i * PI) / 8;
    disc(a, 1.249 * cos(t), 1.249 * sin(t), 0.129, 0.041, 0.037, copper());
  }
  haze(r.live, 0, 2.647, -5.269, 2.671, 0xffda75, 0.187);
  r.light(0, 2.546, -4.716, 0xffb177, 12.883, 5.682);
}
function roots(r) {
  const g = r.fixed;
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const x = (1.482 + j * 0.272) * side,
        h = 3.72 - j * 0.248;
      post(g, x, -5.398, 0.101, h, 0.124, copper());
      cyl(g, 0.106, 0.106, h - 0.443, brass(), x, 0.439, -5.186);
      box(g, 0.128, 0.179, 0.068, iron(), x, 1.051, -5.103);
      ring(g, x, h - 0.037, -5.186, 0.137, 0.026, brass(), true);
    }
    for (let i = 0; i < 4; i++) {
      const x = side * (3.893 + i * 0.284);
      rod(g, [x, 0.066, -4.911], [x - 0.236 * side, 1.796, -5.29], 0.159, trim());
      rod(g, [x - 0.236 * side, 1.796, -5.29], [x - 0.711 * side, 2.94, -5.219], 0.117, trim());
      rod(g, [x - 0.711 * side, 2.94, -5.219], [side * (1.233 + 0.302 * i), 3.799, -5.044], 0.079, trim());
      rod(g, [x - 0.236 * side, 1.796, -5.29], [x + 0.507 * side, 3.449, -4.823], 0.097, trim());
      rod(g, [x - 0.018 * side, 0.496, -4.986], [x - 0.589 * side, 0.12, -4.411], 0.121, trim());
      rod(g, [x - 0.589 * side, 0.12, -4.411], [x - 1.427 * side, 0.08, -4.767], 0.065, trim());
    }
    r.block(side * 3.617, -5.097, 3.947, 0.774, 2.851);
    sprig(g, 'ivy', side * 3.493, 2.619, -4.941, 1.123);
    sprig(g, 'ivy', side * 4.776, 2.067, -4.798, 1.363);
    vase(g, side * 4.676, -3.72, 1.816, 'fern');
    r.block(side * 4.676, -3.72, 0.452, 0.469, 0.495);
    for (const z of [-2.542, 4.754]) {
      post(g, 4.223 * side, z, 0.006, 1.261, 0.116);
      lantern(g, 4.223 * side, 1.286, z, 0.954);
      r.light(4.273 * side, 1.589, z, 0xffc05d, 6.966, 4.496);
    }
  }
  rug(g, 0, 0.376, 4.419, 8.973, 1);
}
function bench(r, x, z, id, hear) {
  const yaw = x < 0 ? PI / 2 : -PI / 2;
  const b = at(x, 0, z, yaw, r.fixed);
  for (const end of [-1, 1]) {
    post(b, 0.694 * end, 0, 0.011, 0.543, 0.094, trim());
    cyl(b, 0.136, 0.173, 0.081, brass(), 0.694 * end, 0.496, 0, 8);
  }
  box(b, 1.682, 0.106, 0.554, oak(), 0, 0.379, 0);
  box(b, 1.731, 0.547, 0.082, trim(), 0, 0.464, -0.239);
  box(b, 1.796, 0.069, 0.107, brass(), 0, 0.986, -0.239);
  textPlate(b, 0, 0.783, -0.188, palms[id][0].slice(4), 1.311, 0.228);
  const page = at(0, 0.493, 0.073, 0, b);
  page.rotation.x = -1.204;
  box(page, 0.791, 0.258, 0.035, pale(), 0, -0.106, 0);
  textPlate(page, 0, 0.025, 0.029, staff(measures[id]), 0.739, 0.164, 0, 'paper');
  contact(b, 0, 0, 0, 2.57, 1.049);
  r.block(x, z, 0.551, 1.648, 0.718);
  r.action(
    x - Math.sign(x) * 0.267,
    0.536,
    z,
    'Read ' + palms[id][0].toLowerCase() + '’s part',
    () => {
      r.s.leaves |= 1 << id;
      r.save();
      hear(measures[id]);
      r.say([palms[id], ['Four notes', staff(measures[id])]]);
    },
    { radius: 1.007 },
  );
}

export function rootChapel(r) {
  roseWindow(r);
  roots(r);
  const g = r.fixed;
  const lamps = [],
    scores = [];
  const hot = luminous(0xf7bc61, 1.417),
    cool = luminous(0x71d9e9, 0.811);
  let playing = [],
    time = 0,
    lit = 0;
  function sound(code) {
    const i = (code - 1) % 4;
    playIvory(i, [55, 57, 60, 62][i] + (code > 4 ? 12 : 0));
    lit = code;
  }
  function hear(notes) {
    playing = notes.filter(Boolean);
    time = 0;
  }
  for (const [i, x] of reeds.entries()) {
    const stem = at(x, 0, -2.087, 0, g);
    post(stem, 0, 0, 0.072, 0.486, 0.118, copper());
    cyl(stem, 0.179, 0.239, 0.104, trim(), 0, 0, 0);
    for (const index of [0, 1]) {
      const a = at(0, 0.574 + index * 0.323, 0, 0, stem);
      disc(a, 0, 0, 0, 0.183, 0.147, brass());
      disc(a, 0, 0, 0.068, 0.144, 0.057, trim());
      const code = i + 1 + 4 * index;
      textPlate(a, 0, 0, 0.105, register(code), 0.214, 0.178);
      lamps[code] = ring(r.live, x, 0.574 + index * 0.323, -1.999, 0.174, 0.027, iron());
      rod(a, [0, 0, 0], [0, 0.173, -0.237], 0.099, brass());
      tube(a, [0, 0.123, -0.268], [0, 1.365 - 0.23 * i, -0.268], 0.061, copper());
    }
    r.block(x, -2.116, 0.321, 0.483, 1.38);
    ring(stem, 0, 0.022, 0.627, 0.326, 0.027, brass(), true);
    const tone = () => i + 1 + (r.p.form === 'cat' ? 0 : 4);
    r.action(
      x,
      0.577,
      -1.793,
      () => 'Try ' + register(tone()) + ' · F to add',
      () => {
        playing = [];
        sound(tone());
        time = 0.582;
      },
      { radius: 0.886 },
    );
    r.call(
      x,
      0.377,
      -1.66,
      () => {
        if (r.s.root) return hear(air);
        const k = r.s.hymn.indexOf(0);
        if (k < 0) return r.toast('The roll is full.', 'The stop lever can take back one note at a time.');
        playing = [];
        const value = tone();
        sound(value);
        time = 0.569;
        r.s.hymn[k] = value;
        if (k === 13 && air.every((v, n) => r.s.hymn[n] === v)) {
          r.mark(
            'root',
            [
              ['Fen, very quietly', 'Bring the river up the hill. Send the river home again.'],
              [
                'Fen',
                'I thought Mum made that up for us. Then one day I walked in and a dozen people I’d never met were singing it.',
              ],
              ['You', 'Who wrote it?'],
              ['Fen', 'There are six signatures on the sheet. I expect they all did.'],
            ],
            () => hear(air),
          );
        } else {
          r.save();
          if (k === 13) r.toast('One or more parts don’t join.');
        }
      },
      { radius: 0.889 },
    );
  }
  const rail = at(0, 1.177, -4.333, 0, g);
  box(rail, 6.757, 0.493, 0.202, trim(), 0, -0.226, 0);
  for (const side of [-1, 1]) {
    post(rail, side * 2.742, 0, -1.174, 1.486, 0.142, brass());
    box(rail, 6.841, 0.069, 0.223, brass(), 0, 0.219 * side, 0);
    r.block(2.742 * side, -4.332, 0.254, 0.286, 1.465);
  }
  for (let i = 0; i < 14; i++) {
    const x = (i - 6.5) * 0.464;
    const shown = [];
    for (let k = 0; k < 9; k++)
      shown.push(textPlate(r.live, x, 1.189, -4.204, register(k), 0.433, 0.292, 0, k > 4 ? 'paper' : 'night'));
    scores.push(shown);
  }
  r.animate((dt, t, reset) => {
    if (reset) {
      playing = [];
      time = lit = 0;
    }
    time -= dt;
    if (time <= 0) {
      if (playing.length) {
        const value = playing.shift();
        sound(value);
        time = 0.449;
      } else lit = 0;
    }
    for (let k = 1; k <= 8; k++) lamps[k].material = k === lit ? (k > 4 ? hot : cool) : iron();
    for (const [i, block] of scores.entries()) for (let k = 0; k < 9; k++) block[k].visible = k === r.s.hymn[i];
  });
  for (const [i, z] of [-1.573, 1.386, 3.637].entries())
    for (const side of [-1, 1]) bench(r, 3.719 * side, z, i + (side > 0 ? 3 : 0), hear);
  lever(
    r,
    -1.613,
    0.756,
    'Take back one note',
    () => false,
    () => {
      const n = r.s.hymn.findLastIndex(Boolean);
      if (n >= 0) r.s.hymn[n] = 0;
      playing = [];
      r.save();
    },
    { name: 'Stop', condition: () => !r.s.root },
  );
  lever(
    r,
    1.613,
    0.756,
    'Play the paper roll',
    () => playing.length > 0,
    () => {
      if (!r.s.hymn[0]) return r.toast('The paper roll is empty.');
      hear(r.s.hymn);
      r.say([['The paper roll', staff(r.s.hymn)]]);
    },
    { name: 'Play' },
  );
  easel(
    r,
    0.126,
    1.676,
    'The river',
    () => {
      const verses = measures.map((v, i) => [palms[i][0], staff(v)]).filter((_, i) => r.s.leaves & (1 << i));
      return [
        [
          'A score in six pieces',
          'Every singer kept four notes. Each part ends with the two notes that begin the next. The whole air has fourteen.',
        ],
        [
          'Written above the pipes',
          'L is a low voice. H is a high one. Call with F into a pipe to add its note to the roll.',
        ],
        ...verses,
      ];
    },
    0.328,
  );
}

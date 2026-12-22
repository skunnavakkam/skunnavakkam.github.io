import {
  T,
  at,
  mesh,
  box,
  cyl,
  rod,
  turned,
  mat,
  flat,
  brass,
  copper,
  iron,
  oak,
  trim,
  marble,
  luminous,
  ring,
  disc,
  post,
  textPlate,
  contact,
  sprig,
  vase,
  rug,
  cabinet,
  easel,
} from './annex-art.js';
import { lever, counter } from './annex-rooms.js';
import { clack } from './sound.js';
import {
  balancedPans,
  seedTruth,
  alternatives,
  packedPan,
  tiltOf,
  unpackPan,
  breeds,
} from './annex-printlogic.js';
const { PI, sin, cos } = Math;
const { damp } = T.MathUtils;
const place = (i) => (i - 5.5) * 0.784;
const labels = ['the rack', 'the left pan', 'the right pan'];
const slope = (v) => (v > 0 ? 'Left down' : v < 0 ? 'Right down' : 'Level');
function line(trays) {
  const side = (pan) => trays.map((v, i) => (v === pan ? breeds[i][0] : '')).join('') || '–';
  return side(1) + ' against ' + side(2);
}

function tree(r, x, z, size) {
  const a = at(x, 0, z, 0, r.fixed);
  cyl(a, 0.491, 0.394, 0.413, mat('stucco', 0xa36b4e), 0, 0.009, 0, 10);
  ring(a, 0, 0.388, 0, 0.503, 0.036, brass(), true);
  cyl(a, 0.441, 0.434, 0.023, mat('mulch'), 0, 0.397, 0, 10);
  post(a, 0, 0, 0.405, size * 0.574, 0.148, trim());
  for (let i = 0; i < 6; i++) {
    const b = at(0, 0.633 + size * 0.092 * i, 0, PI * 0.683 * i, a);
    rod(b, [0, 0, 0], [0.242, 0.302, 0.327], 0.039, oak());
    sprig(b, 'fern', 0.242, 0.214, 0.323, 0.931 + 0.289 * cos(i), i);
  }
  contact(a, 0, 0, 0, 1.873, 1.737);
  r.block(x, z, 0.629, 0.627, 1.137);
}
function measuring(r) {
  const g = at(0, 0, -2.459, 0, r.fixed),
    beam = at(0, 2.378, -2.459, 0, r.live);
  const wood = mat('oak', 0x67412d);
  post(g, 0, 0, 0.064, 2.483, 0.342, wood);
  cyl(g, 0.366, 0.545, 0.189, marble(), 0, 0, 0, 12);
  box(beam, 5.061, 0.133, 0.141, wood, 0, -0.066, 0);
  for (const end of [-1, 1]) {
    rod(beam, [0.05, 0.337, 0], [end * 2.342, 0.011, 0], 0.041, brass());
    disc(beam, end * 2.282, 0, 0.007, 0.141, 0.252, brass());
  }
  disc(beam, 0, 0, 0.149, 0.218, 0.118, brass());
  disc(beam, 0, 0, 0.236, 0.116, 0.082, iron());
  rod(beam, [0, 0.093, 0.297], [0, 0.956, 0.297], 0.032, copper());
  for (let i = -1; i <= 1; i++) {
    const a = at(0, 2.378, 0.096, 0, g);
    a.rotation.z = i * 0.164;
    disc(a, 0, 0.934, 0, 0.054, 0.126, i ? copper() : brass());
  }
  const pans = [];
  for (const end of [-1, 1]) {
    const a = at(end * 2.282, 0, 0, 0, beam);
    pans.push(a);
    turned(
      a,
      0,
      -1.274,
      0,
      [
        [0.021, 0],
        [0.346, 0.026],
        [0.572, 0.143],
        [0.676, 0.221],
        [0.646, 0.246],
        [0.598, 0.134],
        [0.064, 0.12],
      ],
      brass(),
    );
    for (let j = 0; j < 4; j++) {
      const b = at(0, 0, 0, (j * PI) / 2 + PI * 0.25, a);
      rod(b, [0, 0, 0], [0.661, -1.039, 0], 0.013, copper());
    }
    ring(a, 0, -1.055, 0, 0.654, 0.019, brass(), true);
    textPlate(a, 0, -1.207, 0.599, end < 0 ? 'L' : 'R', 0.283, 0.251);
    contact(g, end * 2.282, 0, 0, 2.363, 2.062);
    r.block(end * 2.282, -2.459, 1.056, 1.081, 2.536, 0.659);
  }
  r.block(0, -2.459, 0.516, 0.546, 2.859);
  return { pans, beam };
}

export function seedBank(r) {
  const g = r.fixed;
  for (const s of [-1, 1]) {
    tree(r, 4.634 * s, -4.476, 2.993);
    tree(r, 4.736 * s, 4.877, 2.061);
    const c = cabinet(g, 2.497 * s, -5.066, 2.157, 0.646, 0.746);
    r.block(2.497 * s, -5.066, 2.117, 0.745, 0.663);
    for (let i = 0; i < 4; i++) vase(c, (i - 1.5) * 0.532, -0.044, 0.717 + 0.199 * sin(i), 'fern', 0.651);
  }
  const { beam, pans } = measuring(r);
  const table = counter(r, 0, 0.051, 9.527, 0.486, 0.759);
  const seeds = [];
  const dark = flat(0x382721),
    green = luminous(0x4effd4),
    gold = luminous(0xffb442);
  let result = 0,
    naming = false;
  function record() {
    const s = r.s;
    if (!balancedPans(s.trays))
      return r.toast('A brass stop catches.', 'Each pan needs the same number of seeds.');
    const assay = packedPan(s.trays),
      i = s.weighings.indexOf(0);
    if (i === -1 || s.weighings.includes(assay)) return r.toast('That comparison is in the book.');
    const was = alternatives(s);
    result = tiltOf(s.trays, seedTruth(s));
    s.weighings[i] = assay;
    const test = alternatives(s);
    if (was === test) s.weighings[i] = 0;
    r.toast(
      line(s.trays) + ' · ' + slope(result),
      test === was ? 'The same result follows from the earlier trials.' : 'The pen moves across the page.',
    );
    clack(0.667);
    r.save();
  }
  function identify(i) {
    naming = false;
    r.ask(
      'The gardener’s book',
      breeds[i] + ' has a different weight?',
      [
        ['heavy', 'Heavier than the rest'],
        ['light', 'Lighter than the rest'],
        ['stop', 'Keep weighing'],
      ],
      (answer) => {
        if (answer === 'stop') return;
        const s = r.s,
          n = i * 2 + (answer === 'light' ? 1 : 0),
          mask = alternatives(s);
        if (!(mask & (1 << n))) return r.say([['A folded note', 'One of your own weighings rules that out.']]);
        if (mask !== 1 << n)
          return r.say([
            [
              'A folded note',
              'Another seed could give all the same readings. Which one would you risk putting through the mill?',
            ],
          ]);
        s.trays.fill(0);
        result = 0;
        r.mark('seed', [
          ['The altered seed', 'The two halves unscrew. A key to the press turns in the lock.'],
          ['Fen, on the line', 'Mum hid the key here to keep us from getting our tails caught.'],
          ['You', 'How long did that work?'],
          [
            'Fen',
            s.weighings.filter(Boolean).length <= 3
              ? 'Three weighings. About as long as it worked on you.'
              : 'One wet afternoon, but that’s a long time for two children.',
          ],
        ]);
      },
    );
  }
  for (const [i, name] of breeds.entries()) {
    const x = place(i);
    const stone = at(x, 0.503, 0.051, 0, r.live);
    const bulb = mesh(stone, new T.SphereGeometry(0.128, 16, 12), copper(), 0, 0.147, 0);
    bulb.scale.set(0.867, 1.131, 0.854);
    ring(stone, 0, 0.155, 0, 0.112, 0.008, brass(), true);
    rod(stone, [0, 0.273, 0], [0.038, 0.339, 0], 0.013, brass());
    cyl(table, 0.169, 0.183, 0.028, iron(), x, 0.486, 0, 16);
    textPlate(table, x, 0.352, 0.418, name, 0.698, 0.176, 0, 'paper');
    const lights = [];
    for (const end of [-1, 1]) {
      lights.push(disc(r.live, x + end * 0.205, 0.18, 0.475, 0.036, 0.044, dark));
      textPlate(table, x + end * 0.118, 0.18, 0.417, end < 0 ? 'L' : 'R', 0.093, 0.098);
    }
    seeds.push({ stone, lights });
    r.action(
      x,
      0.512,
      0.393,
      () => (r.s.seed ? null : naming ? 'Name ' + name : name + ' · Move to ' + labels[(r.s.trays[i] + 1) % 3]),
      () => {
        if (naming) return identify(i);
        result = 0;
        r.s.trays[i] = (r.s.trays[i] + 1) % 3;
        clack(0.533);
        r.save();
      },
      { radius: 1.075 },
    );
  }
  r.animate((dt, t, reset) => {
    if (reset) {
      result = 0;
      naming = false;
    }
    beam.rotation.z = damp(beam.rotation.z, result * 0.164, 5.96, dt);
    for (const p of pans) p.rotation.z = -beam.rotation.z;
    const used = [0, 0, 0];
    for (let i = 0; i < 12; i++) {
      const { stone, lights } = seeds[i],
        pan = r.s.trays[i];
      const seat = used[pan]++,
        col = seat % 4,
        row = Math.floor(seat / 4);
      let x = place(i),
        y = 0.503,
        z = 0.051;
      if (pan) {
        const box = pans[pan - 1],
          offset = box.position.x;
        x = offset * cos(beam.rotation.z) + (col - 1.5) * 0.232;
        y = beam.position.y + offset * sin(beam.rotation.z) - 1.142;
        z = beam.position.z + (row - 1) * 0.227;
      }
      const p = stone.position;
      p.x = damp(p.x, x, 11.775, dt);
      p.y = damp(p.y, y, 11.775, dt);
      p.z = damp(p.z, z, 11.775, dt);
      lights[0].material = pan === 1 ? green : dark;
      lights[1].material = pan === 2 ? gold : dark;
    }
  });
  lever(
    r,
    -3.078,
    2.528,
    () => line(r.s.trays) + ' · Weigh',
    () => !r.s.seed && balancedPans(r.s.trays),
    record,
    { name: 'Weigh', condition: () => !r.s.seed },
  );
  lever(
    r,
    3.078,
    2.528,
    'Empty both pans',
    () => false,
    () => {
      r.s.trays.fill(0);
      result = 0;
      naming = false;
      r.save();
    },
    { name: 'Clear', condition: () => !r.s.seed },
  );
  lever(
    r,
    0,
    2.528,
    () => (naming ? 'Cancel my choice' : 'Name the altered seed'),
    () => naming,
    () => {
      naming = !naming;
      if (naming) r.toast('Which seed?', 'Mark it at the rack.');
    },
    { name: 'Name', condition: () => !r.s.seed },
  );
  easel(
    r,
    1.377,
    2.467,
    'Trials',
    () => {
      const s = r.s,
        steps = s.weighings.filter(Boolean);
      return steps.length
        ? steps.map((packet, i) => {
            const trays = unpackPan(packet);
            return ['Trial ' + (i + 1), line(trays) + ' · ' + slope(tiltOf(trays, seedTruth(s)))];
          })
        : [['A new page', 'A pen is linked by a chain to the balance.']];
    },
    -0.776,
  );
  easel(
    r,
    4.461,
    1.871,
    'Seeds',
    [
      [
        'A gardener’s warning',
        'One brass seed hides the press key. It may be heavier or lighter. The other eleven weigh exactly the same.',
      ],
      [
        'Two small corrections',
        'Mark a seed once for the left pan, twice for the right. Weigh equal numbers, then give its name and weight. No guessing.',
      ],
      ['In pencil', 'Brine owes me a plum if I can always do it in three weighings.'],
    ],
    -0.556,
  );
  r.light(-0.654, 2.29, 0.949, 0xffcff1, 9.42, 5.911);
  rug(g, 0.116, 2.767, 7.948, 2.455, 1);
}

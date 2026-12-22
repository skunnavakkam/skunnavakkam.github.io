import { atlas } from './annex-atlas.js';
import { cam } from './camera.js';
import {
  T,
  at,
  box,
  cyl,
  rod,
  mat,
  flat,
  brass,
  copper,
  iron,
  oak,
  trim,
  luminous,
  weld,
  ring,
  disc,
  wheel,
  tube,
  post,
  tablet,
  textPlate,
  sprig,
  lantern,
  haze,
  sideTable,
  easel,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { chime, clack } from './sound.js';
import { sfx } from './engine.js';
import { dialog } from './hud.js';
import { pool, coping } from './annex-water.js';
import { limits, tides, sluices, waters, sendWater } from './annex-rainlogic.js';
const { PI, sin, cos, max, abs } = Math;
const colors = [0x69cda4, 0x7ea1e6, 0xe99762];
const z0 = (i) => (i - 1) * 2.487;
const inks = () => colors.map((n) => luminous(n, 0.586));

function bowl(r, i) {
  const x = 4.229,
    z = z0(i);
  const g = at(x, 0, z, -PI / 2, r.fixed),
    q = at(x, 0, z, -PI / 2, r.live);
  const unit = 0.269,
    h0 = 0.381,
    h = h0 + unit * limits[i];
  const color = luminous(colors[i], 0.333);
  const slab = mat('slate', 0x2a5057);
  box(g, 2.363, 3.492, 0.298, slab, 0, 0.066, -0.917);
  cyl(g, 0.879, 0.978, 0.348, mat('brick', 0x416664), 0, 0.041, 0, 24);
  for (const y of [0.133, 0.346, h, h + 0.082]) ring(g, 0, y, 0, 0.899, 0.048, brass(), true);
  for (let k = 0; k < 6; k++) {
    const t = (k * PI) / 3 + PI / 6;
    post(g, 0.853 * sin(t), 0.853 * cos(t), 0.364, h - 0.349, 0.067, copper());
  }
  const level = at(0, h0, 0, 0, q);
  cyl(
    level,
    0.798,
    0.817,
    1,
    flat(colors[i], { emissive: colors[i], emissiveIntensity: 0.227, roughness: 0.184 }),
    0,
    0,
    0,
    24,
  );
  ring(level, 0, 0.988, 0, 0.816, 0.036, color, true);
  for (let j = 1; j <= limits[i]; j++) {
    const y = h0 + unit * j;
    box(g, 0.216, 0.036, 0.092, brass(), -0.717, y - 0.018, 0.718);
    textPlate(g, -0.979, y, 0.563, String(j), 0.185, 0.177);
  }
  for (const s of [-1, 1]) {
    post(g, 1.152 * s, -0.617, 0.146, 3.324, 0.097, iron());
    tube(g, [s * 0.613, h - 0.027, -0.691], [s * 0.612, 3.263, -0.69], 0.056);
  }
  const roof = at(0, 3.169, -0.076, 0, g);
  tube(roof, [0, 0.042, -1.071], [0, 0.04, 0], 0.192);
  cyl(roof, 0.207, 0.25, 0.211, copper(), 0, -0.126, 0, 16);
  ring(roof, 0, -0.114, 0, 0.261, 0.031, brass(), true);
  const surge = at(0, 3.046, -0.074, 0, q);
  cyl(surge, 0.193, 0.271, 1, color, 0, -1, 0, 14);
  const spray = haze(surge, 0, -0.876, 0, 1.121, colors[i], 0.426);
  tablet(g, 0, 2.969, 0.482, waters[i] + ' · ' + limits[i], 1.761);
  const lamps = [];
  for (let j = 0; j < limits[i]; j++) {
    const px = (j - (limits[i] - 1) / 2) * 0.206;
    disc(g, px, 0.192, 0.967, 0.074, 0.082, brass());
    lamps.push(disc(q, px, 0.192, 1.014, 0.054, 0.047, iron()));
  }
  const dull = iron(),
    lit = luminous(colors[i], 1.118);
  r.block(x, z, 1.91, 2.317, 3.366);
  const roofSpinner = wheel(q, 0, 3.466, 0.124, 0.287);
  weld(roofSpinner);
  return (levels, flow, dt, t, snap) => {
    const v = levels[i];
    const target = max(0.012, unit * v);
    level.scale.y = snap ? target : T.MathUtils.damp(level.scale.y, target, flow ? 5.772 : 7.867, dt);
    for (const [k, p] of lamps.entries()) p.material = k < v ? lit : dull;
    surge.visible = !!flow;
    surge.scale.y = 3.041 - h0 - level.scale.y + 0.062;
    spray.material.opacity = 0.331 + 0.103 * sin(13 * t);
    if (flow) roofSpinner.rotation.z += dt * 3.719;
  };
}

function machine(r) {
  const g = r.fixed;
  for (const s of [-1, 1]) {
    const z = s * 4.714;
    post(g, 3.701, z, 0, 3.594, 0.215, trim());
    post(g, 4.848, z, 0, 3.597, 0.166, brass());
    for (const x of [3.701, 4.848])
      for (const y of [0.114, 1.229, 2.614, 3.417]) ring(g, x, y, z, 0.214, 0.036, brass(), true);
    const pipes = at(3.683, 0, z, -PI / 2, g);
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.29;
      tube(pipes, [x, 0.128, 0], [x, 1.644 + 0.363 * cos(i), 0], 0.094);
      wheel(pipes, x, 1.291 + 0.364 * cos(i), 0.091, 0.144);
    }
    box(pipes, 1.642, 0.227, 0.534, oak(), 0, 0.027, 0);
    r.block(3.674, z, 0.523, 1.641, 1.622);
    r.light(2.193, 1.881, z * 0.648, 0xb2e6f7, 8.689, 6.417);
  }
  tube(g, [3.683, 3.423, -4.943], [3.683, 3.423, 4.934], 0.171);
  pool(r, 2.741, 0, 1.641, 8.861, (s) => (s.complete ? 0.364 : 0.166), 0x1d756e);
  coping(r, 2.741, 0, 1.641, 8.861, 0.41, 0.224);
  const row = at(1.578, 0, 0, -PI / 2, g);
  const live = at(1.578, 0, 0, -PI / 2, r.live);
  for (const s of [-1, 1]) {
    post(row, s * 3.819, 0, 0.014, 3.338, 0.124, iron());
    rod(row, [s * 3.815, 2.932, 0], [s * 3.814, 3.584, -2.149], 0.071, brass());
    r.block(1.576, s * 3.821, 0.237, 0.245, 3.337);
    lantern(row, 3.812 * s, 3.263, 0, 0.951, 0xffba79);
  }
  box(row, 7.876, 0.379, 0.161, trim(), 0, 2.927, 0);
  box(row, 7.891, 0.043, 0.176, brass(), 0, 2.889, 0);
  box(row, 7.891, 0.043, 0.175, brass(), 0, 3.299, 0);
  const turns = [],
    lit = inks(),
    dark = iron();
  for (let i = 0; i < tides.length; i++) {
    const x = (i - 7) * 0.478;
    disc(row, x, 3.114, 0.097, 0.167, 0.081, brass());
    const pip = disc(live, x, 3.114, 0.144, 0.129, 0.061, dark);
    const halo = ring(live, x, 3.114, 0.17, 0.17, 0.028, luminous(0xffcf84));
    turns.push({ pip, halo });
  }
  return (step, s) => {
    for (const [k, { pip, halo }] of turns.entries()) {
      pip.material = k < step && s.gates[k] ? lit[s.gates[k] - 1] : dark;
      halo.visible = k === step;
    }
  };
}
function display(r, plan) {
  const q = at(-1.172, 0, 0, -PI / 2, r.live);
  const h = at(-1.172, 0, 0, -PI / 2, r.fixed);
  box(h, 2.951, 0.616, 0.181, trim(), 0, 0.261, 0);
  box(h, 2.86, 0.528, 0.213, mat('slate', 0x294755), 0, 0.312, 0);
  for (const x of [-1.361, 1.361]) post(h, x, 0, 0.037, 0.886, 0.071, brass());
  r.block(-1.177, 0, 0.322, 2.929, 0.88);
  const signals = [];
  const methods = ['Inlet', 'Next'];
  for (let i = 0; i < 2; i++) {
    const x = (i - 0.5) * 1.342;
    textPlate(h, x, 0.682, 0.119, methods[i], 0.804, 0.198);
    const lamps = [];
    for (let j = 0; j < 5; j++) {
      const u = x + (j - 2) * 0.214;
      disc(h, u, 0.479, 0.134, 0.081, 0.072, brass());
      lamps.push(disc(q, u, 0.479, 0.175, 0.067, 0.053, iron()));
    }
    signals.push(lamps);
  }
  const hot = luminous(0xb1dcff, 1.229),
    off = iron();
  r.animate(() => {
    const seq = plan();
    for (const [i, lamps] of signals.entries()) {
      const volume = i && !r.s.almanac ? 0 : tides[seq.step + i] || 0;
      for (const [j, p] of lamps.entries()) p.material = j < volume ? hot : off;
    }
  });
  r.action(
    -1.413,
    0.536,
    0,
    () => (r.s.primed ? null : 'Read the inlet'),
    () => {
      r.say(table(r, plan()));
    },
    { radius: 0.901, lip: 0.446 },
  );
}

const stepName = (step) => 'Rise ' + (step + 1) + ' of ' + tides.length;
function predict(s, step) {
  if (step >= tides.length) return 'Strip complete.';
  return (
    stepName(step) +
    ' · ' +
    tides[step] +
    ' marks' +
    (s.almanac && step < tides.length - 1 ? ' · Then ' + tides[step + 1] : '')
  );
}
function table(r, { levels, step, last, ready }) {
  return [
    ['The inlet', predict(r.s, step)],
    ['Current levels', waters.map((name, i) => name + '   ' + levels[i] + ' / ' + limits[i]).join('     ')],
    [
      'Reset springs',
      ready
        ? 'Fifteen teeth set. The strip fits.'
        : last === -1
          ? 'All three wells available.'
          : waters[last] + ' has to skip this rise.',
    ],
  ];
}

function explain(r) {
  if (r.s.storm) return;
  r.mark('storm', [
    ['Wick, at the pipe', 'We’ve got the big gate ready. There’s one thing about it you ought to know.'],
    ['You', 'Go on.'],
    [
      'Wick',
      'It sends water to three wells. The garden holds six marks, the mill eight, the bath seven. That’s twenty-one altogether.',
    ],
    ['Orlo', 'We’re expecting fifty-two.'],
    ['You', 'Do you have another three wells?'],
    ['Orlo', 'While the rain’s on the way, a mark drains out of every well that has one. At every rise.'],
    ['Wick', 'Each handle records one rise on the brass strip. Then that well has to rest for the next one.'],
    ['Wick', 'The inlet shows what’s coming. We can still rewind the strip until all fifteen teeth are cut.'],
    [
      'Orlo',
      r.s.almanac
        ? 'The little clock in the next corner has given us some advance warning.'
        : 'If you hear the clock wind up, we’ll have an extra reading on the inlet.',
    ],
  ]);
}

function controls(r, plan, remake) {
  const colors0 = inks();
  for (let i = 0; i < 3; i++) {
    const z = z0(i),
      x = 0.467;
    const body = at(x, 0, z, -PI / 2, r.fixed);
    cyl(body, 0.293, 0.338, 0.158, trim(), 0, 0, 0, 16);
    post(body, 0, 0, 0.133, 0.531, 0.121, brass());
    disc(body, 0, 0.627, 0, 0.291, 0.088, iron());
    const gear = wheel(r.live, x - 0.083, 0.629, z, 0.321, brass(), true);
    gear.rotation.y = -PI / 2;
    disc(body, 0, 0.627, 0.151, 0.069, 0.034, colors0[i]);
    textPlate(body, 0, 0.301, 0.126, waters[i], 0.691, 0.21);
    r.block(x, z, 0.579, 0.578, 0.889);
    r.action(
      x - 0.263,
      0.611,
      z,
      () => {
        const seq = plan();
        if (!r.s.verified || r.s.primed) return null;
        if (!r.s.storm) return 'Inspect the gate strip';
        return (
          waters[i] +
          ' · ' +
          seq.levels[i] +
          '/' +
          limits[i] +
          ' · ' +
          (seq.last === i ? 'Resetting' : tides[seq.step] + ' coming')
        );
      },
      () => {
        const seq = plan();
        if (!r.s.storm) return explain(r);
        if (seq.last === i) return r.toast(waters[i] + ' is still resetting.', 'It must skip a rise.');
        const next = sendWater(seq.levels, i, seq.step);
        if (next[i] > limits[i])
          return r.toast(
            waters[i] + ' would spill.',
            next[i] + ' marks · Holds ' + limits[i] + ' · Pull back the strip to change an earlier rise.',
          );
        r.s.gates[seq.step] = i + 1;
        const now = remake();
        clack(0.964);
        if (!now.ready) {
          r.save();
          return r.toast(
            predict(r.s, now.step),
            waters.map((v, j) => v + ' ' + now.levels[j] + '/' + limits[j]).join('  ·  '),
            3.118,
          );
        }
        r.mark('primed', [
          ['Wick', 'Room enough for all fifteen rises. Nobody in the channel. All the doors are shut.'],
          ['You', 'Except the door I’m going out by.'],
          ['Wick', 'See you under the bridge. The release wire comes out on the west bank.'],
          ['The night watch', 'You’ll have to come all the way out. That’s the rule now.'],
        ]);
      },
      { radius: 1.073, lip: 0.497 },
    );
    r.animate(
      (dt) =>
        (gear.rotation.z = T.MathUtils.damp(
          gear.rotation.z,
          r.s.gates.filter((n) => n === i + 1).length * 1.571,
          9.876,
          dt,
        )),
    );
  }
  const undo = (n) => {
    const k = plan().step;
    r.s.gates.fill(0, Math.max(0, k - n));
    const s = remake();
    r.save();
    r.toast(predict(r.s, s.step), waters.map((v, j) => v + ' ' + s.levels[j] + '/' + limits[j]).join('  ·  '));
  };
  lever(
    r,
    -1.224,
    -2.487,
    'Take back the last rise',
    () => plan().step > 0,
    () => undo(1),
    { name: 'Back', yaw: -PI / 2, condition: () => !r.s.primed && plan().step > 0 },
  );
  lever(
    r,
    -1.227,
    2.479,
    'Wind the strip all the way back',
    () => false,
    () => undo(tides.length),
    { name: 'Reset', yaw: -PI / 2, red: true, condition: () => !r.s.primed && plan().step > 0 },
  );
}

function surveyor(r) {
  const g = r.fixed;
  const table0 = sideTable(g, -3.472, -4.307, 2.763, 0.657, 0.774);
  sprig(table0, 'reading', 0, 0.663, 0.046, 0.271);
  lantern(table0, -0.977, 0.66, 0.042, 0.873, 0xffcea1);
  r.block(-3.472, -4.306, 2.779, 0.792, 0.658);
  const paper = at(-3.477, 0.663, -4.077, 0, r.live);
  textPlate(paper, 0, 0.168, 0, 'Weather strip', 1.096, 0.237, 0, 'paper');
  r.animate(() => (paper.visible = r.s.almanac));
  r.action(-3.422, 0.692, -3.917, 'Read the reserve log', () => {
    if (r.s.complete)
      return r.say([
        [
          'A careful entry',
          'Fifteen rises. No water in the works. Sixteen people who would like their hats back, one person who would like to know where the hats went.',
        ],
        ['In an unsteady hand', 'The hats are on their way to the roof.'],
      ]);
    if (!r.s.verified)
      return r.say([
        ['Orlo', 'No trial of the full gate until we have a clean reading from the relay house at full pressure.'],
        ['Wick', 'Nobody on the walk. No lead weights. A green mark on the slip.'],
      ]);
    if (!r.s.storm) return explain(r);
    return r.say(table(r, sluices(r.s.gates)));
  });
  easel(
    r,
    -3.241,
    1.764,
    'Three wells',
    () =>
      !r.s.verified
        ? [
            [
              'Commissioning',
              'Test the new brace from the relay house. A full head of water. Nobody and nothing on the walk.',
            ],
          ]
        : [
            [
              'The brass strip',
              'Send each rise to one well. The handle for that well rests for the following rise. Before every rise one mark drains out of every well with water in it.',
            ],
            [
              'Gauge marks',
              'Garden holds six. Mill holds eight. Bath holds seven. A full well is safe. The foreman won’t let you send more than that.',
            ],
            ['Springs', 'The handle marked Back rewinds one rise. Reset clears the whole strip.'],
            ...table(r, sluices(r.s.gates)),
          ],
    -1.913,
  );
}

function ending(r, go) {
  const s = r.s;
  const first =
    s.end === 1
      ? 'Seventeen pairs of slips. One visitor on the bank who won’t say how many legs they’ve got.'
      : 'Two walks. Two counts. I did mine from the kitchen. Brine did hers from the gate.';
  const water = s.almanac
    ? 'Every mark where the clock said it would be. Except the last one. It was a minute early.'
    : 'The garden took the first water. The last of it went into the wells.';
  r.mark(
    'complete',
    [
      ['The gate', 'A long noise like a train going by under the floor. Then one small drop.'],
      ['Wick', 'I’ve still got my socks on.'],
      ['Orlo', water],
      ['You', 'The printworks?'],
      ['Vale', first],
      ['Brine', 'Dry. All of it. Even the paper at the bottom of the pile.'],
      ['Fen', 'I’ve been trying to work out what to put on the last page of the atlas.'],
      [
        'The night watch',
        s.unlisted === 1 ? 'You left my job in, didn’t you?' : 'Could you leave my page as it is?',
      ],
      ['Fen', s.unlisted === 1 ? 'I drew you a rope, right across the spine.' : 'Of course. I turned the page.'],
      [
        'Fen',
        'On the next one I drew the inside of the little room under Cantor. And then I thought, where do you draw a door?',
      ],
      ['Brine', 'You work in a print shop.'],
      ['Fen', 'I know.'],
      ['A rustle', 'There’s a hole in the paper. A neat rectangle, the exact size of a rat.'],
      ['Fen', 'Go on. I want to know if you fit.'],
    ],
    () =>
      r.ask(
        'Brine',
        'I’ve got the lift all the way to Cantor. Coming up?',
        [
          ['ride', 'I’ll ride up with you.'],
          ['stay', 'I’d like to look around.'],
        ],
        (answer) => {
          if (answer === 'ride') {
            go(-1);
            r.ctx.leave();
          }
        },
      ),
  );
}

function wire(r, start, active) {
  const bank = r.area.rooms[10];
  atlas(bank);
  let yaw = 0,
    pitch = 0,
    watch = 0;
  const x = 4.916,
    z = 1.437;
  const latch = at(x, 0, z, PI, bank.live);
  post(latch, 0, 0, 0.049, 0.941, 0.087, iron());
  wheel(latch, 0, 0.539, 0.088, 0.182, brass());
  rod(latch, [0, 0.622, 0.114], [0, 0.283, 0.146], 0.036, trim());
  tablet(latch, 0, 1.024, 0.011, 'All clear', 0.924);
  tube(latch, [0, 0.029, 0], [-1.012, 0.06, 0], 0.029, brass());
  const lamp = disc(latch, 0, 0.539, 0.153, 0.077, 0.046, iron());
  const wait = iron(),
    ready = luminous(0xffc168),
    released = luminous(0x86fff1);
  bank.block(x, z, 0.224, 0.219, 1.166);
  const begin = () => {
    if (!r.s.primed || r.s.complete || active()) return;
    bank.ctx.clear();
    clack(1.063);
    start();
    yaw = cam.yaw;
    pitch = cam.pitch;
    watch = cam.follow && !bank.p.fp ? 2.354 : 0;
  };
  bank.action(
    x,
    0.638,
    z - 0.313,
    () => {
      if (!r.s.primed || active()) return null;
      return r.s.complete ? 'Listen to the works' : 'Give the all-clear';
    },
    () => {
      if (!r.s.complete) return begin();
      r.say([
        ['The west bank', 'Somebody is singing an old tune, keeping time with a turning wheel.'],
        ['A small voice', 'Bring the river up the hill. Send the river home again.'],
      ]);
    },
    { radius: 1.456, lip: 0.533 },
  );
  bank.call(x, 0.55, z - 0.434, begin, { radius: 1.663 });
  bank.animate((dt) => {
    lamp.material = r.s.complete ? released : r.s.primed ? ready : wait;
    if (!active() || watch <= 0) return;
    if (bank.p.fp || !cam.follow || abs(yaw - cam.yaw) > 0.001 || abs(pitch - cam.pitch) > 0.001) {
      watch = 0;
      return;
    }
    const target = Math.atan2(bank.px - 14, bank.pz);
    const delta = Math.atan2(sin(target - yaw), cos(target - yaw));
    yaw = cam.yaw += T.MathUtils.clamp(delta * (1 - Math.exp(-dt * 3.627)), -dt * 1.942, dt * 1.942);
    pitch = cam.pitch = T.MathUtils.damp(pitch, -0.114, 3.124, dt);
    watch -= dt;
  });
}

export function reserve(r, go) {
  let plan = sluices(r.s.gates),
    step = 0,
    elapsed = 0,
    active = false,
    pressure = null;
  const wells = waters.map((_, i) => bowl(r, i));
  const timeline = machine(r);
  function read() {
    return plan;
  }
  function update() {
    return (plan = sluices(r.s.gates));
  }
  controls(r, read, update);
  display(r, read);
  surveyor(r);
  wire(
    r,
    () => {
      step = 0;
      active = true;
      pressure = null;
      elapsed = 0;
      r.toast('The storm gate opens', 'The works are clear.');
    },
    () => active,
  );
  r.animate((dt, t, reset) => {
    if (reset) {
      update();
      step = elapsed = 0;
      active = false;
      pressure = null;
    }
    const bank = r.area.current()?.id === 10;
    if (active && bank && !dialog.open) {
      elapsed += dt;
      if (elapsed >= 0.709) {
        elapsed = 0;
        if (step === tides.length) {
          active = false;
          pressure = null;
          ending(r, go);
        } else {
          pressure = r.s.gates[step] - 1;
          step++;
          if (step === 1 || step % 3 === 0) sfx.splash(0.324);
          if (step === tides.length) chime(3);
        }
      }
    }
    const frame = active ? step : plan.step;
    const levels = plan.history[frame] || plan.levels;
    for (const [i, fill] of wells.entries()) fill(levels, pressure === i, dt, t, reset);
    timeline(frame, r.s);
  });
  r.action(
    -5.057,
    0.523,
    0.214,
    () => (r.s.primed && !r.s.complete ? 'Read the safety notice' : null),
    () =>
      r.say([
        [
          'The night watch',
          'Come right out onto the west bank under the bridge to give the all-clear. Stay on the bank while the water comes in.',
        ],
      ]),
    { radius: 1.214 },
  );
}

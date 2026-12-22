import {
  T,
  at,
  mesh,
  box,
  cyl,
  rod,
  mat,
  flat,
  brass,
  copper,
  iron,
  trim,
  pale,
  luminous,
  ring,
  disc,
  wheel,
  tube,
  post,
  textPlate,
  sprig,
  vase,
  lantern,
  haze,
  cabinet,
  sideTable,
  easel,
  glass,
} from './annex-art.js';
import { lever, liftArt } from './annex-rooms.js';
import { sfx } from './engine.js';
import { playIvory, clack } from './sound.js';
import { cams, nextCam, pumpStart, pumpTick, levels, settle } from './annex-waterlogic.js';
import { dialog } from './hud.js';
import { trumpet } from './annex-post.js';
import { operator } from './annex-helpers.js';

const { sin, cos, PI, abs, max, hypot } = Math;
const titles = ['draw', 'feed', 'return'];
const tune = [
  [62, 66, 69, 74],
  [69, 66, 62, 66, 64, 69],
  [66, 69, 71, 74, 73, 69, 66, 62],
];
const pitch = PI / 6;
const camColor = () => luminous(0xffb244, 1.211);
const green = () => luminous(0x63e7c5, 1.014);
export function pumpHall(r) {
  const g = r.fixed;
  const z = 4.791;
  const housing = at(z, 0, 0, -PI / 2, g),
    live = at(z, 0, 0, -PI / 2, r.live);
  box(housing, 3.787, 3.617, 0.614, mat('siding', 0x29484e), 0, 0, -0.251);
  box(housing, 3.912, 0.163, 0.918, trim(), 0, 0, 0);
  for (const s of [-1, 1]) {
    post(housing, s * 1.823, 0.177, 0, 3.749, 0.123, brass());
    const q = at(s * 3.121, 0, 0.43, 0, housing);
    cyl(q, 0.548, 0.617, 2.836, mat('slate', 0x394e51), 0, 0.119, 0, 18);
    for (let j = 0; j < 4; j++) cyl(q, 0.648, 0.645, 0.128, brass(), 0, 0.186 + 0.776 * j, 0, 18);
    cyl(q, 0.577, 0.581, 0.111, copper(), 0, 2.936, 0, 18);
    tube(q, [0, 3.003, 0], [0, 3.676, 0], 0.136);
    tube(q, [0, 3.676, 0], [s * 1.814, 3.676, 0], 0.123);
    tube(q, [s * 1.82, 0, 0], [s * 1.82, 3.676, 0], 0.134);
    wheel(q, 0, 1.401, 0.608, 0.329, brass());
    r.block(z - 0.43, s * 3.121, 1.241, 1.193, 3.053);
    const arm = at(s * 2.21, 0, 0.544, 0, live);
    cyl(arm, 0.21, 0.201, 1.554, copper(), 0, 0, 0, 16);
    for (const y of [0, 1.519]) cyl(arm, 0.326, 0.313, 0.124, brass(), 0, y, 0);
    r.animate(() => (arm.position.y = 0.557 + 0.456 * sin(shaft.rotation.z * 3 + s * PI * 0.5)));
  }
  r.block(z, 0, 1.266, 4.744, 3.668);
  const pivot = at(0, 1.824, 0.121, 0, housing);
  const center = at(0, 1.824, 0.277, 0, live);
  disc(pivot, 0, 0, 0, 1.479, 0.149, iron());
  ring(pivot, 0, 0, 0.092, 1.477, 0.061, copper());
  const shaft = wheel(center, 0, 0, 0.056, 1.337, brass(), false);
  const pawls = [];
  for (let j = 0; j < 12; j++) {
    const q = at(0, 0, 0.043, 0, shaft);
    q.rotation.z = j * pitch + PI / 2;
    disc(q, 0, 1.177, 0.057, 0.136, 0.094, copper());
    pawls.push(disc(q, 0, 1.177, 0.137, 0.116, 0.083, iron()));
  }
  const needle = mesh(pivot, new T.ConeGeometry(0.146, 0.299, 5), pale(), -1.507, 0, 0.372);
  needle.rotation.z = -PI / 2;
  const current = disc(center, 0, 0, 0.329, 0.128, 0.181, iron());
  const sparks = haze(center, -1.191, 0, 0.391, 0.841, 0xffd267, 0.483);
  const pressure = [];
  for (let i = 0; i < 8; i++) {
    const u = (i - 3.5) * 0.349;
    ring(housing, u, 0.229, 0.536, 0.116, 0.017, brass());
    pressure.push(disc(live, u, 0.229, 0.538, 0.099, 0.054, iron()));
  }
  const chamber = [];
  for (let i = 0; i < 3; i++) {
    const u = (i - 1) * 1.161;
    textPlate(housing, u, 3.489, 0.224, titles[i], 0.756, 0.204);
    chamber.push(disc(live, u - 0.447, 3.489, 0.231, 0.067, 0.069, iron()));
  }
  r.light(z - 1.854, 2.577, 0.408, 0xffb765, 9.719, 6.616);
  let run = null;
  const flash = camColor(),
    lit = green(),
    miss = luminous(0xe25138, 0.828),
    closed = iron();
  const x = -1.856,
    handle = 0;
  let kick = 0;
  const push = () => {
    if (r.s.pump) return;
    if (!r.s.drum || !(r.s.span || r.s.dew)) {
      if (!r.s.drum)
        return r.say([
          ['The pump', 'All three rope drums are loose. A chain runs under the door to the Windlass.'],
        ]);
      return r.say([
        ['The pump', 'The gauge is at zero.'],
        [
          'An inscription',
          'Take pressure from the aqueduct header or steam from the condenser. Never try to start a dry engine.',
        ],
      ]);
    }
    if (!run) {
      run = pumpStart(r.s.chamber);
      clack(0.674);
      return;
    }
    kick = 0.237;
    const event = pumpTick(run, 0, true);
    if (event === 'miss') {
      clack(0.263);
      return;
    }
    const stage = r.s.chamber;
    playIvory(stage, tune[stage][run.hits - 1]);
    if (event === 'ready') {
      run = null;
      if (stage < 2) {
        r.s.chamber++;
        r.save();
        r.toast(stage === 0 ? 'The first piston catches' : 'The second piston catches');
      } else
        r.mark('pump', [
          ['The connecting rod', 'The wheel carries on after you take your paw away.'],
          ['Fen', 'That’s it. That’s the bit I couldn’t remember.'],
          ['Fen', '“Bring the river up the hill, send the river home again.” Mum sang it to the wheel.'],
          ['You', 'Is the water going down?'],
          ['Fen', 'No. I’d be quite keen on the second line now.'],
        ]);
    }
  };
  lever(
    r,
    x,
    handle,
    () => (run ? 'Push the piston' : 'Start the ' + titles[r.s.chamber] + ' piston'),
    () => kick > 0 || r.s.pump,
    push,
    { name: 'Prime', yaw: -PI / 2, condition: () => !r.s.pump },
  );
  r.animate((dt, t, reset) => {
    if (reset || hypot(r.px - x, r.pz - handle) > 1.554) run = null;
    if (!dialog.open && run) pumpTick(run, dt);
    kick = max(0, kick - dt);
    const stage = r.s.chamber;
    if (r.s.pump) {
      if (!r.s.clear) shaft.rotation.z -= dt * 1.174;
    } else shaft.rotation.z = run ? -run.tick * pitch : pitch * 2;
    for (const [j, pawl] of pawls.entries()) {
      const live = cams[stage].includes(j);
      pawl.material = r.s.pump ? lit : live ? flash : closed;
      pawl.scale.setScalar(live ? 1 : 0.581);
    }
    for (const [i, m] of pressure.entries()) {
      m.visible = i < cams[stage].length;
      m.material = r.s.pump || (run && i < run.hits) ? lit : closed;
    }
    for (const [i, m] of chamber.entries())
      m.material = r.s.pump || i < stage ? lit : i === stage ? flash : closed;
    const hot = run?.flash > 0;
    sparks.visible = Boolean(hot);
    current.material = r.s.pump ? lit : hot ? (run.hit ? lit : miss) : closed;
    const ready = run && abs(nextCam(stage, run.index) - run.tick) < 0.443;
    needle.material = ready ? lit : pale();
  });
  easel(
    r,
    -1.895,
    -2.068,
    'Piston strokes',
    [
      [
        'The first turn',
        'Use the prime handle while facing the wheel. Push again each time a gold pin passes the white pointer on the left. Some pins are missing.',
      ],
      [
        'Pressure',
        'A clean stroke adds a measure. An early push or a missed pin loses one. Fill the row of lamps and start the next piston.',
      ],
      ['Small print', 'Let go and walk away whenever you like. A piston that’s running will keep running.'],
    ],
    -0.777,
  );
  const table = cabinet(g, -3.871, 3.934, 2.632, 0.756, 0.733);
  r.block(-3.871, 3.934, 2.636, 0.733, 0.756);
  sprig(table, 'book', -0.451, 0.761, 0.136, 0.124);
  lantern(table, 0.891, 0.759, 0);
  r.action(-3.684, 0.718, 4.366, 'Read the shift register', () =>
    r.say([
      [
        'The ink is smudged',
        'The spillway had been opened from above. The river was running the wrong way before we even turned the wheel.',
      ],
      ['A familiar hand', 'If this is the last shift, someone tell Fen I put the tea on.'],
    ]),
  );
}

// A glass teaching siphon built over the live outlet. The small cistern
// on the left shares a level with the printworks.
const noises = {
  shut: ['A solid stop', 'The charging neck is closed.'],
  spill: ['Water on the floor', 'The pump drives water straight out of the open end.'],
  joint: ['Water on the floor', 'The join in the pipe is still leaking.'],
  primed: ['A clear note', 'The pipe fills all the way over the hump.'],
  held: ['A soft click', 'No bubbles. The water is staying up.'],
  air: ['A long slurp', 'Air enters the top. The column breaks.'],
  back: ['A little gurgle', 'The outlet is higher than the supply. The water runs back.'],
  level: ['Still water', 'The surface stops falling at the height of the outlet.'],
};
function siphon(r) {
  const g = r.fixed;
  const z = -4.853;
  const west = -2.634,
    right = 2.269;
  const source = at(west, 0, z, 0, g);
  cyl(source, 0.916, 0.989, 0.185, trim(), 0, 0, 0, 24);
  cyl(source, 0.853, 0.853, 1.941, glass(), 0, 0.144, 0, 26);
  for (let i = 0; i < 6; i++) {
    const a = PI / 6 + (i * PI) / 3;
    rod(source, [0.867 * cos(a), 0.141, 0.867 * sin(a)], [0.867 * cos(a), 2.023, 0.867 * sin(a)], 0.041, brass());
  }
  for (const y of [0.184, 0.627, 2.068])
    ring(source, 0, y, 0, 0.881, 0.036, y === 0.627 ? camColor() : brass(), true);
  textPlate(source, 0, 0.407, 0.941, 'Printworks', 1.189, 0.258);
  const chamber = cyl(
    r.live,
    0.811,
    0.811,
    1,
    flat(0x3a8d9f, { emissive: 0x124c63, emissiveIntensity: 0.391 }),
    west,
    0.136,
    z,
    26,
  );
  r.block(west, z, 1.733, 1.733, 2.084);
  const full = luminous(0x67c5d4, 0.646);
  const q = at(0, 0, z, 0, g);
  const wet = at(0, 0, z, 0, r.live);
  const column = at(0, 0, 0, 0, wet);
  rod(q, [west, 1.921, 0], [west, 2.851, 0], 0.152, glass());
  rod(q, [west, 2.851, 0], [right, 2.851, 0], 0.153, glass());
  rod(column, [west, 0.278, 0], [west, 2.851, 0], 0.106, full);
  rod(column, [west, 2.851, 0], [right, 2.851, 0], 0.109, full);
  for (const u of [west, right]) {
    disc(q, u, 2.851, 0, 0.201, 0.322, brass());
    disc(q, u, 2.851, 0.171, 0.112, 0.034, iron());
  }
  tube(q, [0, 2.814, 0], [0, 3.716, 0], 0.109);
  tube(q, [0, 3.713, 0], [0, 3.713, -1.389], 0.095);
  for (const u of [-1.731, -0.757, 0.937, 1.747]) {
    rod(q, [u - 0.047, 2.851, 0], [u + 0.049, 2.851, 0], 0.167, copper());
    rod(q, [u, 2.851, 0], [u, 4.167, 0], 0.017, iron());
  }
  const feeder = wheel(wet, 0, 3.284, 0.192, 0.264);
  const neck = cyl(
    wet,
    0.153,
    0.153,
    1,
    flat(0x88cad1, { transparent: true, opacity: 0.38, depthWrite: false }),
    right,
    0,
    0,
  );
  const outlet = cyl(column, 0.109, 0.109, 1, full, right, 0, 0);
  const cap = at(right, 0, 0, 0, wet);
  cyl(cap, 0.18, 0.181, 0.133, brass(), 0, 0, 0, 16);
  const stopper = cyl(cap, 0.168, 0.176, 0.069, iron(), 0, -0.042, 0);
  post(q, 3.382, 0, 0, 2.269, 0.081, copper());
  for (const u of [-3.011, -1.009, 1.014, 2.996]) {
    tube(g, [u, 0.036, -0.067], [u, 0.036, -3.769], 0.031);
  }
  for (let k = 0; k < 3; k++) {
    const h = levels[k];
    tube(q, [right + 0.422, h, 0], [right + 1.021, h, 0], 0.043);
    textPlate(q, right + 1.127, h, 0.125, ['High', 'Half', 'Low'][k], 0.534, 0.183);
  }
  for (let k = 0; k < 20; k++) {
    const u = west + 0.213 + k * 0.229;
    if (Math.abs(u) > 0.234) ring(q, u, 2.851, 0, 0.163, 0.008, brass()).rotation.y = PI / 2;
  }
  const pail = at(right, 0.042, 0.036, 0, q);
  cyl(pail, 0.576, 0.491, 0.173, trim(), 0, 0, 0, 18);
  cyl(pail, 0.511, 0.521, 0.073, flat(0x214e56), 0, 0.133, 0, 18);
  ring(pail, 0, 0.221, 0, 0.541, 0.028, brass(), true);
  r.block(right, z, 1.136, 1.134, 0.226);
  const stream = cyl(wet, 0.079, 0.067, 1, full, right, 0, 0);
  r.light(0.811, 2.184, z + 0.777, 0x8fd1ff, 9.512, 5.422);
  let pulse = 0;
  const attempt = (prime) => {
    const status = settle(r.s, prime);
    if (status === 'clear') {
      return r.mark('clear', [
        ['From the cistern', 'Something sighs in the pipe. The engine turns once more, then stops.'],
        ['You', 'It’s working. With the pump off.'],
        ['Fen', 'The table’s got all four feet on the floor.'],
        ['Fen', 'I’d quite like to sit on it for a minute.'],
      ]);
    }
    if (prime || status === 'air' || status === 'level') sfx.splash(0.469);
    if (status === 'spill' || status === 'level') pulse = 1.274;
    if (noises[status]) r.toast(...noises[status]);
    r.save();
  };
  lever(
    r,
    -2.996,
    0.051,
    'Charge the pipe',
    () => r.s.charged,
    () => {
      if (!r.s.pump) return r.toast('No pressure', 'The drive in the pump hall is at rest.');
      attempt(true);
    },
    { name: 'Charge', condition: () => !r.s.clear, red: true },
  );
  lever(
    r,
    -1.009,
    0.051,
    () => (r.s.hatch ? 'Close the neck' : 'Open the neck'),
    () => r.s.hatch,
    () => {
      r.s.hatch = !r.s.hatch;
      attempt(false);
    },
    { name: 'Neck', condition: () => !r.s.clear },
  );
  lever(
    r,
    1.014,
    0.051,
    () => (r.s.capped ? 'Remove the outlet cap' : 'Cap the outlet'),
    () => r.s.capped,
    () => {
      r.s.capped = !r.s.capped;
      attempt(false);
    },
    { name: 'Cap', condition: () => !r.s.clear },
  );
  lever(
    r,
    3.011,
    0.051,
    () => (r.s.head < 2 ? 'Lower the outlet' : 'Raise the outlet'),
    () => !!r.s.head,
    () => {
      r.s.head = (r.s.head + 1) % 3;
      attempt(false);
    },
    { name: 'Height', condition: () => !r.s.clear },
  );
  r.animate((dt, t, reset) => {
    if (reset) pulse = 0;
    pulse = max(0, pulse - dt);
    const source = r.s.clear ? 0.548 : r.s.partial ? levels[1] : 1.867;
    const next = T.MathUtils.damp(chamber.scale.y, source - 0.131, 1.39, dt);
    chamber.scale.y = next;
    chamber.position.y = 0.131 + next * 0.5;
    column.visible = r.s.charged;
    feeder.rotation.z = T.MathUtils.damp(feeder.rotation.z, r.s.hatch ? 2.33 : 0, 5, dt);
    stopper.visible = r.s.capped;
    const height = T.MathUtils.damp(cap.position.y, levels[r.s.head], 4, dt);
    cap.position.y = height;
    neck.scale.y = outlet.scale.y = 2.851 - height;
    neck.position.y = outlet.position.y = (height + 2.851) * 0.5;
    stream.visible = pulse > 0 || r.s.clear;
    stream.scale.y = height;
    stream.position.y = height * 0.5;
  });
}
function nextFloor(r) {
  const who = () => (r.s.bet === 2 ? 'Vale' : 'Brine');
  if (!r.s.clear)
    return r.say([
      [
        who(),
        'The printworks door is still underwater. That cylinder shares its level. We only have to get it below the brass ring.',
      ],
      ['You', 'What did the engine do?'],
      [
        who(),
        !r.s.pump
          ? 'Nothing yet. We have to get the drive turning in the pump hall.'
          : !r.s.weave
            ? 'It sprang a leak. The filter from the thread mill goes over the bad joint.'
            : 'It puts water up through a little neck at the highest point. If you let in any air there, the two sides fall apart.',
      ],
    ]);
  if (r.s.landing) return;
  r.mark('landing', [
    [who(), 'The cage is dry. I felt the cable go slack.'],
    ['Fen', 'Before you come down, could you tell my sister something?'],
    ['Brine', 'I’m here.'],
    ['Fen', 'When you get to the press, take the plate off it. It’s the only copy of everybody’s names.'],
    ['Brine', 'Fen, I’m coming for you. We can do the rest after.'],
    ['Fen', 'I know. That’s why I’m asking now.'],
  ]);
}
export function sluiceHouse(r, go) {
  siphon(r);
  const g = r.fixed;
  easel(
    r,
    -3.861,
    2.187,
    'The long pipe',
    [
      [
        'Waterworks',
        'The engine puts water in through the neck when it’s open. If we cap the outlet it fills the entire arch.',
      ],
      ['In black ink', 'Once filled, the pipe stays full as long as it can’t draw air in at the top.'],
      [
        'A separate sheet',
        'The water in the cylinder stops rising or falling at the same height as the outlet. The brass ring is the safe mark.',
      ],
    ],
    0.521,
  );
  const table = sideTable(g, 1.428, 2.921, 2.872, 0.684, 0.882);
  r.block(1.428, 2.921, 2.877, 0.882, 0.687);
  trumpet(table, 0.542, 1.193, 0, 0.837, PI);
  post(table, 0.542, 0, 0.682, 0.51, 0.137, brass());
  lantern(table, -1.172, 0.689, 0, 0.712);
  const who = operator(r, 0.873, 0.69, 2.839, () => !r.s.landing);
  r.action(
    0.943,
    0.814,
    2.514,
    () => (r.s.landing ? null : 'Talk to ' + who()),
    () => nextFloor(r),
    { radius: 1.387, lip: 0.426 },
  );
  liftArt(g, 3.616, 5.528, PI, 'Printworks');
  r.lift = [3.616, 5.119];
  r.block(3.616, 5.538, 1.85, 0.418, 2.471);
  r.action(
    3.616,
    0.511,
    5.138,
    () => (r.s.clear ? 'Ride to the printworks' : 'Check the waterline'),
    () => {
      if (!r.s.landing) return nextFloor(r);
      go(2);
    },
  );
  vase(g, -4.469, 4.768, 1.882, 'caladium');
}

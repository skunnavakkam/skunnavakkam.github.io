import { dialog } from './hud.js';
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
  trim,
  luminous,
  ring,
  disc,
  wheel,
  tube,
  post,
  tablet,
  textPlate,
  vase,
  lantern,
  easel,
} from './annex-art.js';
import { sfx } from './engine.js';
import { chime, clack } from './sound.js';
import { pool, quay, coping } from './annex-water.js';
import { describe, observation, onGantry, release } from './annex-rainlogic.js';
const { PI, cos, sin } = Math;

function workstation(r) {
  const sign = at(0, 0, 3.379, PI, r.fixed);
  for (const side of [-1, 1]) {
    post(sign, 2.214 * side, 0, 0.067, 2.866, 0.136, iron());
    lantern(sign, 2.211 * side, 2.897, 0, 0.836);
  }
  box(sign, 4.841, 0.918, 0.216, trim(), 0, 1.608, 0);
  tablet(sign, 0, 2.336, 0.115, 'The spare basin', 2.276);
  r.block(0, 3.379, 4.716, 0.263, 2.531, 1.606);
  const slots = [];
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.521;
    disc(sign, -x, 1.92, 0.126, 0.174, 0.095, brass());
    slots.push(disc(r.live, x, 1.921, 3.219, 0.139, 0.054, iron()));
  }
  const empty = iron(),
    red = luminous(0xd34b28, 0.828),
    aqua = luminous(0x55ebd2, 1.025);
  r.animate(() => {
    for (const [i, v] of r.s.observations.entries()) slots[i].material = !v ? empty : v & 32 ? aqua : red;
  });
}
export function trialManager(r) {
  const lab = (r.area.bureau = {
    time: 0,
    remote: false,
    code: 0,
    reset() {
      lab.time = 0;
      lab.remote = false;
      lab.code = 0;
    },
    activate(remote = false) {
      if (lab.time > 0) return r.toast('The piston is still coming down.');
      lab.time = 3.843;
      lab.remote = remote;
      lab.code = 0;
      clack(1.06);
      r.toast(remote ? 'Relay release' : 'Local release', 'Sample at the second stroke.');
    },
    tick(dt) {
      if (!lab.time || dialog.open) return;
      const last = lab.time;
      lab.time = Math.max(0, lab.time - dt);
      if (last > 2.842 && lab.time <= 2.842) chime(1);
      if (last > 1.311 && lab.time <= 1.311) {
        const p = r.p;
        const aboard = onGantry(r.px, p.pos.y, r.pz) && p.onGround;
        lab.code = release(r.s, p.form === 'cat', aboard, lab.remote);
        chime(2);
      }
      if (lab.time > 0 || !lab.code) return;
      const code = lab.code,
        record = observation(code),
        s = r.s;
      s.observations.unshift(code);
      s.observations.pop();
      s.citation = 0;
      s.observed = true;
      if (record.held) s.heldRain = true;
      else s.lostRain = true;
      if (!s.bypass && record.remote && !record.aboard && !record.cargo && !s.emptyTrial) {
        s.emptyTrial = true;
        if (s.forecastRain)
          return r.say(
            [
              ['The black needle', 'A mark against Works. The spare basin leaks when there’s nobody on the walk.'],
              [
                'Wick',
                s.forecastRain === 2
                  ? 'You got it right. My sock says we wouldn’t even get a reading.'
                  : s.forecastRain === 1
                    ? 'You fancied it’d hold. I thought we wouldn’t get a reading.'
                    : 'We both thought we wouldn’t even get a reading.',
              ],
              [
                'Wick',
                'This is terribly unfair. How do we get a result like one of Orlo’s without making somebody spend the night out there?',
              ],
            ],
            r.save,
          );
      }
      if (!s.bypass && record.held && record.cargo > 0 && !record.aboard && record.remote && !s.experiment) {
        return r.mark('experiment', [
          ['The black needle', 'The sample stays in the reserve. Nobody’s on the walk.'],
          ['Wick', 'Well. Lead is a lot cheaper to feed.'],
          ['You', 'Would it hold in a storm?'],
          [
            'Wick',
            'Those weights? They’d roll straight off. There’s a brace on the bridge below, through the east arch. That might do.',
          ],
        ]);
      }
      if (
        s.bypass &&
        record.held &&
        !record.cargo &&
        !record.aboard &&
        record.remote &&
        record.strong &&
        !s.verified
      ) {
        r.mark('verified', [
          [
            'The register',
            'Full pressure. Empty walk. No loose weight on the floor. The water stays in the basin.',
          ],
          ['Wick', 'Well, there goes my last objection.'],
          ['Orlo', 'You could try harder.'],
          ['Wick', 'The test tap is the width of my thumb. The storm pipe is the width of your office.'],
          ['Orlo', 'Ah.'],
        ]);
        return;
      }
      r.save();
      const detail =
        (record.remote ? 'Relay' : 'Local') +
        ' · ' +
        (record.cat ? 'Cat' : 'Rat') +
        ' · ' +
        (record.aboard ? 'On the walk' : 'Off the walk');
      r.toast(record.held ? 'The basin holds' : 'Water spills into the works', detail);
      if (record.held) chime(3);
      else sfx.splash(0.668);
    },
  });
  return lab;
}

function chute(r, side, lab) {
  const g = r.fixed,
    x = side * 2.157;
  const pipe = at(x, 0, 2.497, 0, g);
  for (const end of [-1, 1]) {
    post(pipe, 0.593 * end, 0, 0, 3.142, 0.14, iron());
    ring(pipe, 0.593 * end, 2.611, 0, 0.166, 0.032, copper(), true);
  }
  tube(pipe, [-0.593, 2.879, 0], [0.593, 2.879, 0], 0.174);
  tube(pipe, [0, 2.884, 0], [0, 2.884, -1.166], 0.175);
  disc(pipe, 0, 2.873, -1.06, 0.182, 0.184, iron());
  const head = at(x, 2.87, 1.263, 0, r.live);
  cyl(head, 0.158, 0.198, 1, luminous(side > 0 ? 0x3db6ba : 0xf0b67c, 0.295), 0, -1, 0);
  const tank = at(x, 0, 0.324, 0, g);
  cyl(tank, 0.61, 0.584, 0.594, mat('brick', 0x80462e), 0, 0, 0, 16);
  for (const h of [0.581, 1.933]) ring(tank, 0, h, 0, 0.615, 0.053, brass(), true);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    post(tank, 0.604 * sin(a), 0.604 * cos(a), 0.555, 1.431, 0.046, brass());
  }
  const level = at(x, 0.534, 0.324, 0, r.live);
  cyl(
    level,
    0.566,
    0.566,
    1,
    flat(side > 0 ? 0x3eaca6 : 0xff8847, {
      emissive: side > 0 ? 0x07585a : 0x7f2009,
      emissiveIntensity: 0.653,
      roughness: 0.141,
    }),
    0,
    0,
    0,
    24,
  );
  for (const s of [-1, 1]) tablet(tank, 0, 1.233, s * 0.69, side > 0 ? 'Reserve' : 'Works', 0.973, s < 0 ? PI : 0);
  r.block(x, 0.324, 1.194, 1.198, 1.971);
  r.block(x, 2.497, 1.227, 0.134, 3.071);
  r.animate((dt, t, reset) => {
    const active = lab.code || r.s.observations[0];
    const feeding = active && !!(active & 32) === side > 0;
    const target = feeding && (lab.code || !lab.time) ? 1.321 : 0.017;
    level.scale.y = reset ? target : T.MathUtils.damp(level.scale.y, target, 3.523, dt);
    head.visible = !!feeding && !!lab.time && !!lab.code;
    head.scale.y = 1.417 + sin(t * 3.79) * 0.027;
    head.rotation.x = 0.67;
  });
}
export function witnessWalk(r) {
  const g = r.fixed,
    lab = trialManager(r);
  pool(r, 0, 0, 8.754, 6.244, () => 0.416, 0x12626b);
  coping(r, 0, 0, 8.754, 6.244, 0.502, 0.384);
  for (const side of [-1, 1]) {
    for (const [d, y] of [
      [3.887, 0.193],
      [3.622, 0.371],
      [3.331, 0.537],
      [3.048, 0.716],
    ])
      quay(r, 0, d * side, 1.765, 0.307, y, true);
    quay(r, side * 5.022, 0.061, 0.325, 1.866, 0.227, true);
    quay(r, side * 4.848, 0.061, 0.298, 1.861, 0.356, true);
    chute(r, side, lab);
  }
  const deck = at(0, 0, 0, 0, g);
  box(deck, 1.762, 0.182, 5.817, mat('deck', 0xa46743), 0, 0.746, 0);
  r.block(0, 0, 1.762, 5.817, 0.932);
  for (let i = -9; i <= 9; i++) box(deck, 1.733, 0.014, 0.02, trim(), 0, 0.921, 0.289 * i);
  for (const side of [-1, 1]) {
    tube(deck, [side * 0.799, 0.768, -2.911], [side * 0.799, 0.768, 2.911], 0.047, brass());
    for (let j = -1; j <= 1; j++) {
      post(deck, side * 0.801, 1.523 * j, 0.914, 0.432, 0.046, brass());
      rod(deck, [side * 0.803, 1.274, 1.523 * j], [side * 0.979, 1.296, 1.523 * j], 0.023, iron());
    }
    rod(deck, [side * 0.801, 1.318, -1.511], [side * 0.801, 1.318, 1.511], 0.033, iron());
    r.block(side * 0.814, 0, 0.078, 3.051, 1.345, 0.933);
  }
  const releaseBar = at(-0.549, 0.933, -1.746, 0, g);
  post(releaseBar, 0, 0, 0, 0.519, 0.071, iron());
  wheel(releaseBar, 0, 0.523, 0, 0.202, copper());
  textPlate(releaseBar, 0, 0.311, -0.059, 'Test', 0.372, 0.182, PI);
  ring(deck, 0.056, 0.943, -1.689, 0.377, 0.023, brass(), true);
  r.action(
    -0.158,
    1.289,
    -1.739,
    () => {
      if (!r.p.onGround || !onGantry(r.px, r.p.pos.y, r.pz)) return null;
      return lab.time ? 'Listen for the second stroke' : 'Open the test tap';
    },
    () => lab.activate(),
    { radius: 1.037 },
  );
  const crates = [];
  for (let i = 0; i < 3; i++) {
    const x = sideWeight(i);
    cyl(g, 0.126, 0.184, 0.09, trim(), x, 0.965, 1.812);
    const q = at(x, 1.003, 1.812, 0, r.live);
    cyl(q, 0.093, 0.114, 0.225, iron(), 0, 0.01, 0, 10);
    ring(q, 0, 0.138, 0, 0.108, 0.016, brass(), true);
    crates.push(q);
  }
  function sideWeight(i) {
    return (i - 1) * 0.409;
  }
  r.animate(() => {
    for (const [i, q] of crates.entries()) q.visible = i < r.s.cargo;
  });
  r.action(
    0,
    1.321,
    1.914,
    () =>
      !r.s.inquiry || lab.time
        ? null
        : r.s.cargo === 3
          ? 'Take all three weights off'
          : 'Add one lead weight · ' + r.s.cargo + ' aboard',
    () => {
      if (lab.time) return;
      r.s.cargo = (r.s.cargo + 1) % 4;
      clack(0.657);
      r.save();
      r.toast(r.s.cargo ? r.s.cargo + ' on the floor' : 'The walk is clear');
    },
    { radius: 0.871, below: 0.756 },
  );
  workstation(r);
  easel(
    r,
    -2.629,
    -4.296,
    'Trials',
    [
      ['The witness walk', 'Climb the steps at the north end. Turn the tap and watch where the sample goes.'],
      [
        'A cast-iron rule',
        'The recorder seals a new slip on the second stroke. File all slips in the Rain Office.',
      ],
      ['In pencil', 'Wick thinks I do them too early in the morning. We’re going to try after lunch.'],
    ],
    1.314,
  );
  easel(
    r,
    2.717,
    -4.348,
    'Two gauges',
    () => [
      ['Reserve', 'The green tank takes water safely away from both the garden and the house.'],
      ['Works', 'The orange tank shows the water we’d have to send to the lower rooms.'],
      ['Last sample', r.s.observations[0] ? describe(r.s.observations[0]) : 'No receipt on file.'],
    ],
    -1.489,
  );
  for (const x of [-4.907, 4.811]) vase(g, x, -4.838, 2.136, 'fern');
}

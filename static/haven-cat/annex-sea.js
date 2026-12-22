import { operator, returnLift } from './annex-helpers.js';
import { pumpHall, sluiceHouse } from './annex-pumps.js';
import { windlass } from './annex-crane.js';
import { indigoVat, culvert, threadMill } from './annex-indigo.js';
import { northLock, aqueduct } from './annex-canal.js';
import { condenser, windRoom } from './annex-wind.js';
import {
  T,
  at,
  box,
  cyl,
  rod,
  mat,
  brass,
  copper,
  iron,
  oak,
  trim,
  marble,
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
  scroll,
  sideTable,
  rack,
  easel,
  glass,
} from './annex-art.js';
import { pool, quay, coping, tideWheel, stepsIn, waterline } from './annex-water.js';
import { platform } from './annex-transport.js';
const { PI } = Math;

function relief(r) {
  const island = quay(r, 0, 0, 2.214, 2.328, 0.531);
  const live = at(0, 0.533, 0, 0, r.live);
  const body = at(0, 0.533, 0, 0, island);
  box(body, 1.891, 0.096, 1.956, brass(), 0, 0.017, 0);
  box(body, 1.762, 0.098, 1.845, mat('slate', 0x224353), 0, 0.05, 0);
  for (const [i, [u, v, width, depth, height]] of [
    [-0.677, -0.33, 0.229, 0.881, 0.368],
    [-0.222, -0.707, 0.604, 0.311, 0.257],
    [0.516, -0.642, 0.326, 0.394, 0.423],
    [-0.53, 0.488, 0.485, 0.491, 0.24],
    [0.553, 0.337, 0.406, 0.593, 0.367],
    [0.04, 0.697, 0.363, 0.153, 0.202],
  ].entries()) {
    const model = at(u, 0.149, v, 0, body);
    box(model, width, height, depth, marble(), 0, 0, 0, 0.181);
    for (const side of [-1, 1]) {
      const roof = box(
        model,
        width * 0.573,
        0.041,
        depth + 0.029,
        i % 2 ? copper() : iron(),
        side * width * 0.239,
        height + 0.028,
        0,
      );
      roof.rotation.z = -0.487 * side;
    }
    box(model, 0.073, height * 0.67, 0.076, iron(), 0, 0, depth * 0.5 - 0.032);
    cyl(model, 0.024, 0.031, 0.164, trim(), 0.045, height, 0.041);
  }
  cyl(body, 0.302, 0.293, 0.536, glass(), -0.056, 0.151, -0.109, 24);
  for (const h of [0.173, 0.349, 0.509, 0.676]) ring(body, -0.056, h, -0.109, 0.299, 0.016, brass(), true);
  const volume = cyl(live, 0.278, 0.278, 1, luminous(0x3895a3, 0.477), -0.056, 0.15, -0.109, 24);
  r.animate((dt) => {
    volume.scale.y = T.MathUtils.damp(volume.scale.y, 0.165 + 0.161 * r.s.tide, 5, dt);
    volume.position.y = 0.15 + 0.5 * volume.scale.y;
  });
  r.block(0, 0, 1.871, 1.871, 1.069, 0.53);
  r.light(-0.42, 2.683, -0.44, 0x9dd7d6, 9.1, 5.68);
  for (const [u, v, label, yaw] of [
    [0, 1.077, 'Indigo', 0],
    [1.056, 0, 'Crane', PI / 2],
    [-1.056, 0, 'Boats', -PI / 2],
    [0, -1.077, 'Air', PI],
  ]) {
    textPlate(island, u * 1.075, 0.393, v * 1.075, label, 0.837, 0.184, yaw);
    r.action(
      u,
      0.712,
      v,
      'Read the reservoir plan',
      () =>
        r.say([
          [
            'A copper relief',
            'North, the fan house. West, the boats. The tall glass measures tide in the channels beyond.',
          ],
          [
            'In indigo ink',
            'If a pipe fails, use the tracing colours from the south workshop. The thread mill can patch a breach.',
          ],
          [
            'In green ink',
            'East, the crane and pump hall. Each feeds one wheel at the sluices in the far corner.',
          ],
        ]),
      { radius: 0.997 },
    );
  }
}

function reservoir(r, go) {
  const g = r.fixed;
  returnLift(r, go, 'Despatch');
  pool(r, 0, 0, 5.422, 5.422);
  coping(r, 0, 0, 5.422, 5.422, 0.428, 0.494);
  coping(r, 0, 0, 6.417, 6.417, 0.208, 0.287);
  relief(r);
  for (let j = 0; j < 4; j++) {
    const a = at(0, 0, 0, (j * PI) / 2, g);
    for (const u of [-1, 1]) {
      tube(a, [u * 0.428, 0.197, -2.852], [u * 0.428, 0.197, -0.873], 0.053);
      rod(a, [u * 2.593, 0.168, -2.593], [u * 2.593, 1.487, -2.593], 0.061, brass());
    }
    post(a, 2.593, -2.593, 0, 1.414, 0.154, copper());
    lantern(a, 2.593, 1.415, -2.593, 0.845, 0xffb551);
    const drive = wheel(at(0, 0, 0, (j * PI) / 2, r.live), 0, 0.932, -2.919, 0.297);
    r.animate((dt) => {
      if (r.s.pump && !r.s.clear) drive.rotation.z += dt * (j % 2 ? 1 : -1) * 1.174;
    });
    post(a, 0, -2.976, 0.414, 0.491, 0.061, iron());
  }
  for (const u of [-1, 1]) for (const v of [-1, 1]) r.block(u * 2.593, v * 2.593, 0.224, 0.224, 1.62);
  quay(r, 0, -1.983, 1.083, 1.616, 0.495, true);
  for (const side of [-1, 1]) quay(r, 0, 1.792 + 0.223 * side, 0.692, 0.287, 0.438, true);
  r.action(0, 0.767, -3.108, 'Inspect the drive wheels', () =>
    r.say([
      [
        'A stamp',
        'Water returns to the hill garden through the east sluice house. Watch the tall vanes for a change in direction.',
      ],
      [
        'You',
        r.s.clear
          ? 'The wheels have stopped. The water’s still running.'
          : r.s.pump
            ? 'Two clockwise, two anticlockwise. The water’s still going up.'
            : 'All four wheels are still.',
      ],
    ]),
  );
  tideWheel(r, -4.359, -1.786, PI / 2);
  const stand = sideTable(g, -3.999, 4.754, 2.246, 0.482, 0.686);
  r.block(-3.999, 4.754, 2.254, 0.699, 0.487);
  sprig(stand, 'reading', -0.385, 0.482, 0, 0.312);
  lantern(stand, 0.836, 0.482, 0, 0.719);
  const who = operator(r, -3.539, 0.492, 4.728, () => !r.s.landing);
  r.action(
    -3.533,
    0.623,
    4.366,
    () => (r.s.landing ? null : 'Talk to ' + who()),
    () => {
      if (r.s.clear)
        return r.say([
          [who(), 'Water going downhill. Now there’s an innovation. Shall we take the cage at the sluices?'],
        ]);
      if (r.s.survey)
        return r.say(
          r.s.pump
            ? [[who(), 'The east wheel’s going. We can meet at the sluices now.']]
            : [[who(), 'When the pump goes round, I’d like to know where the water comes out.']],
        );
      r.mark('survey', [
        [
          who(),
          who() === 'Vale'
            ? 'There used to be a sign on the garden walk. “All proceeds to the hotel works.” I found the receipts.'
            : 'I used to go boating with Fen in the wheelbarrow. Mum just pretended not to notice.',
        ],
        ['You', 'Who built this place?'],
        [
          who(),
          'The laundresses, the cooks, a couple of porters. And whenever the hotel threw out a machine, we got it for parts.',
        ],
        [
          who(),
          'The wind drives the pumps. The pumps drain the old printworks. Only the wind’s up today and the water keeps rising.',
        ],
        ['You', 'Where does the pump put it?'],
        [who(), 'The garden. Supposed to, anyway.'],
        ['You', 'I’d like to check the “anyway.”'],
      ]);
    },
    { radius: 1.574, lip: 0.469 },
  );
  easel(
    r,
    4.341,
    1.965,
    'Reservoir',
    [
      [
        'Valve schedule',
        'Every wheel with three tide marks controls the same header tank. Turning one sets all of them.',
      ],
      ['A pencilled note', 'The old boat and the aqueduct answer to the tide. This model pond is fed by a tap.'],
      [
        'Another note',
        'The cage for the printworks is in the sluice house to the southeast. The water must drop below the door.',
      ],
    ],
    -PI * 0.579,
  );
  for (const side of [-1, 1]) {
    const u = side * 3.544;
    const bank = rack(g, u, -5.26, 2.679, 2.812, 0.648);
    r.block(u, -5.26, 2.679, 0.649, 2.814);
    for (let i = 0; i < 7; i++) {
      const x = ((i % 4) - 1.5) * 0.637,
        y = 0.12 + 0.438 * Math.floor(i / 4);
      wheel(bank, x, y + 0.183, 0.254, 0.176);
    }
    for (let k = 0; k < 6; k++) scroll(bank, -1.076 + 0.418 * k, 1.45, 0.027, 0.116, 0.467);
    vase(g, u, -4.035, 1.582, 'fern');
    r.block(u, -4.035, 0.413, 0.411, 0.582);
  }
}

function barge(r, x, z) {
  const p = platform(r, x, z, 2.146, 1.689, 0.468, 1.628, 'Nell', true);
  const g = p.a;
  for (const side of [-1, 1]) {
    box(g, 2.16, 0.088, 0.117, oak(), 0, 0, side * 0.786);
    for (let j = -2; j <= 2; j++) disc(g, j * 0.37, 0.04, side * 0.854, 0.034, 0.017, brass());
    const oar = at(0.093, 0, side * 0.687, 0, g);
    rod(oar, [-0.682, 0.074, 0], [0.642, 0.074, 0], 0.026, trim());
    box(oar, 0.416, 0.031, 0.12, oak(), -0.718, 0.06, 0);
  }
  for (let i = -3; i <= 3; i++)
    box(g, 0.281, 0.024, 1.451, mat('deck', i % 2 ? 0xbb7b45 : 0x925e39), i * 0.286, -0.014, 0);
  lantern(g, -0.836, 0.018, -0.451, 0.592);
  return p;
}
function boathouse(r) {
  const g = r.fixed;
  const top = 1.631,
    x = -0.489;
  const poolBody = pool(r, x, 0, 6.146, 6.437, waterline, 0x256676);
  coping(r, x, 0, 6.146, 6.437, top, 0.511, true);
  stepsIn(r, 3.513, 4.942, 0, -0.282, 0.859, 13, 0.125, top, true);
  // The shore stair descends into the pool. Its bottom step is reachable
  // from a swim at the lowest tide in either body.
  stepsIn(r, 2.226, 0.126, 0, 0.271, 0.753, 12, 0.39, top, true);
  for (const u of [3.116, 3.913]) post(g, u, 1.396, 1.547, 0.662, 0.052, iron());
  for (const y of [1.847, 2.172]) rod(g, [3.116, y, 1.396], [3.913, y, 1.396], 0.036, brass());
  r.block(3.514, 1.396, 0.842, 0.076, 2.168, 1.594);
  // Timber ribs, water stains and brass tide gauges on the inside of the dock.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const u = x - 2.932 + i * 0.975,
        v = -2.993 + i * 0.998;
      box(g, 0.078, top - 0.101, 0.082, trim(), u, 0, s * 3.193);
      box(g, 0.078, top - 0.101, 0.082, trim(), x + s * 3.052, 0, v);
    }
    for (const y of [0.332, 0.858, 1.432]) {
      box(g, 6.113, 0.026, 0.017, brass(), x, y, s * 3.177);
      box(g, 0.022, 0.026, 6.351, brass(), x + s * 3.039, y, 0);
    }
  }
  const raft = barge(r, -0.286, 0.258);
  const h = 0.419;
  quay(r, -0.486, -1.674, 2.175, 1.221, h, true);
  const canopy = at(-0.486, h, -1.674, 0, g);
  box(canopy, 2.201, 0.103, 1.319, oak(), 0, 0.185, 0);
  r.block(-0.486, -1.674, 2.204, 1.319, h + 0.288, h + 0.185);
  for (const u of [-1, 1])
    for (const v of [-1, 1]) {
      rod(canopy, [u * 0.978, 0, v * 0.508], [u * 0.978, 1.632, v * 0.508], 0.049, brass());
      r.block(-0.486 + u * 0.978, -1.674 + v * 0.508, 0.094, 0.094, 2.057, h);
    }
  for (const u of [-1, 1]) rod(canopy, [u * 0.979, 1.611, -0.557], [u * 0.979, 1.611, 0.557], 0.037, copper());
  box(canopy, 2.106, 0.047, 1.264, trim(), 0, 1.577, 0);
  textPlate(canopy, 0, 1.423, 0.574, 'Keel catch', 1.228, 0.214);
  const catchPin = at(-0.484, 0.429, -1.361, 0, r.live);
  rod(catchPin, [0, 0, 0], [0, 0.134, 0], 0.034, copper());
  rod(catchPin, [-0.148, 0.112, 0], [0.148, 0.112, 0], 0.017, brass());
  r.action(
    -0.489,
    0.507,
    -1.451,
    () => (r.s.keel || r.p.form !== 'rat' ? null : 'Free the lighter'),
    () => {
      r.mark('keel', [
        ['A tug on the line', 'The chain slips off. Nell rocks under her own weight.'],
        ['A faded inscription', 'First launch, Fen and Brine. Second launch, Fen and Brine and a bucket.'],
      ]);
    },
    { radius: 0.927, below: 0.117, above: 0.072 },
  );
  r.animate((dt, t, reset) => {
    const y = r.s.keel ? poolBody.height + 0.169 : 0.469;
    if (reset) raft.set(y);
    else raft.step(y, dt, 0.848);
    catchPin.rotation.z = T.MathUtils.damp(catchPin.rotation.z, r.s.keel ? 0.929 : 0, 8, dt);
  });
  const high = 2.616;
  quay(r, -2.756, 0.408, 1.608, 2.251, high, true);
  for (const u of [-3.475, -2.033])
    for (const v of [-0.633, 1.451]) {
      post(g, u, v, 0, high, 0.099, iron());
      cyl(g, 0.125, 0.112, 0.09, brass(), u, high - 0.099, v);
    }
  for (const y of [0.229, 1.307, 2.428]) box(g, 0.068, 0.053, 2.011, brass(), -1.946, y, 0.408);
  for (let i = 0; i < 6; i++) {
    const h = 0.416 + i * 0.336;
    box(g, 0.037, 0.272, 0.913, oak(), -1.947, h, 0.391);
    disc(g, -1.927, h + 0.133, 0.391, 0.052, 0.033, brass()).rotation.y = PI / 2;
  }
  const winch = at(-3.012, high, 0.408, PI / 2, g);
  box(winch, 0.496, 0.65, 0.328, iron(), 0, 0, 0);
  box(winch, 0.588, 0.121, 0.474, oak(), 0, 0.642, 0);
  const fly = wheel(r.live, -2.753, high + 0.413, 0.409, 0.329);
  fly.rotation.y = PI / 2;
  r.action(
    -2.626,
    high + 0.372,
    0.414,
    () => (r.s.hull ? null : 'Turn the capstan'),
    () => {
      if (!r.s.keel) return r.toast('Nell’s chain is still fast.');
      if (raft.y < 1.564) return r.toast('The axle is too low.');
      r.mark('hull', [
        [
          'A little spray of salt',
          'The chain clears the north arch. A trickle of warm water runs over your paws.',
        ],
        ['You', 'There shouldn’t be salt in a rain barrel.'],
      ]);
    },
    { below: 0.533 },
  );
  r.animate((dt) => (fly.rotation.x = T.MathUtils.damp(fly.rotation.x, r.s.hull ? 2.266 : 0, 2.862, dt)));
  for (const side of [-1, 1]) {
    tube(g, [-3.147, 3.122, 0.409 + side * 0.315], [-3.147, 3.122, -5.408], 0.029, iron());
    post(g, -3.221, 0.408 + side * 0.312, high, 0.607, 0.077, iron());
  }
  tideWheel(r, 4.746, 1.729, PI * 0.614);
  easel(
    r,
    3.963,
    -1.852,
    'Nell',
    [
      [
        'The harbour book',
        'All captains must undo the keel catch before trying to float the lighter. The chain will hold even at flood.',
      ],
      [
        'Written by a smaller paw',
        'There’s a stair in the corner. Kick off the water with Space if you get in too deep.',
      ],
    ],
    PI * 0.374,
  );
  const storage = at(-4.878, 0, -4.736, 0.717, g);
  for (let i = -1; i <= 1; i++) {
    cyl(storage, 0.459, 0.412, 1.046, mat('cedar', 0x976043), i * 0.903, 0, 0);
    for (const y of [0.169, 0.839]) ring(storage, i * 0.903, y, 0, 0.464, 0.029, iron(), true);
  }
  r.block(-4.878, -4.736, 1.714, 1.568, 1.037);
  r.light(-0.318, 2.857, -1.398, 0xa1dadf, 10.032, 7.148);
}
export function waterRoom(r, go) {
  ({
    0: condenser,
    1: windRoom,
    2: northLock,
    3: aqueduct,
    4: boathouse,
    5: reservoir,
    6: windlass,
    7: pumpHall,
    8: culvert,
    9: indigoVat,
    10: threadMill,
    11: sluiceHouse,
  })[r.id]?.(r, go);
}

import { load, platform, scaleDial } from './annex-transport.js';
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
  oak,
  trim,
  pale,
  luminous,
  ring,
  disc,
  wheel,
  tube,
  post,
  textPlate,
  contact,
  sprig,
  vase,
  lantern,
  haze,
  scroll,
  cabinet,
  sideTable,
  rack,
  easel,
  glass,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { sfx } from './engine.js';
import { clack } from './sound.js';
import { request, pneumatic, pour, bottleMax, laundry, deflection } from './annex-machines.js';
const { sin, cos, PI, hypot } = Math;

const peg = (i, j) => [(j - i * 0.5) * 2.28, 3.112 - i * 0.786];
function tubeBoard(r) {
  // The face of the sorting frame looks west, towards the booking hall.
  const yaw = -PI / 2;
  const a = at(3.043, 0, 0, yaw, r.fixed),
    live = at(3.043, 0, 0, yaw, r.live);
  box(a, 8.459, 3.427, 0.156, mat('siding', 0x21524d), 0, 0.139, 0);
  r.block(3.043, 0, 0.398, 8.48, 3.614);
  for (const side of [-1, 1]) {
    box(a, 0.157, 3.58, 0.32, trim(), 4.214 * side, 0, 0);
    box(a, 8.637, 0.128, 0.299, trim(), 0, side < 0 ? 0.109 : 3.494, 0);
    post(a, 4.132 * side, 0.146, 0.156, 3.388, 0.129, brass());
  }
  contact(a, 0, 0, 0, 10.48, 1.29);
  const paddles = [],
    lamps = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j <= i; j++) {
      const [x, y] = peg(i, j);
      for (const k of [0, 1]) {
        const [u, v] = peg(i + 1, j + k);
        for (const off of [-1, 1]) rod(a, [x, y + off * 0.09, 0.134], [u, v + off * 0.09, 0.134], 0.025, copper());
      }
      const n = (i * (i + 1)) / 2 + j;
      disc(a, x, y, 0.119, 0.216, 0.033, trim());
      ring(a, x, y, 0.149, 0.217, 0.022, brass());
      textPlate(a, x + 0.347, y + 0.164, 0.234, 'ABCDEF'[n], 0.301, 0.231);
      const hand = at(x, y, 0.197, 0, live);
      rod(hand, [0, 0.127, 0], [0, -0.174, 0], 0.033, brass());
      const tip = mesh(hand, new T.ConeGeometry(0.095, 0.183, 6), luminous(0xffb44b, 0.89), 0, -0.191, 0);
      tip.rotation.z = PI;
      paddles.push(hand);
    }
  for (let j = 0; j < 4; j++) {
    const [x, y] = peg(3, j);
    box(a, 0.789, 0.552, 0.498, oak(), x, 0.15, 0.223);
    box(a, 0.844, 0.088, 0.534, brass(), x, 0.658, 0.219);
    textPlate(a, x, 0.406, 0.501, 'Bag ' + (j + 1), 0.628, 0.235);
    lamps.push(disc(live, x, y + 0.109, 0.245, 0.078, 0.026, iron()));
  }
  const parcel = at(0, 0, 0.268, 0, live);
  disc(parcel, 0, 0, 0, 0.161, 0.054, brass());
  disc(parcel, 0, 0, 0.04, 0.099, 0.047, luminous(0xc2fff4, 1.25));
  haze(parcel, 0, 0, 0.111, 0.854, 0xfeeeac, 0.39);
  // The docket above the outgoing tray stays in sight while the test runs.
  const spots = [];
  box(a, 3.319, 0.604, 0.124, trim(), 0, 0.119, 0.476);
  for (const [i, num] of request.entries()) {
    const u = (i - 2.5) * 0.531;
    textPlate(a, u, 0.517, 0.574, String(num + 1), 0.528, 0.327);
    spots.push(disc(live, u, 0.259, 0.578, 0.071, 0.035, iron()));
  }
  return { parcel, paddles, lamps, spots };
}
export function postRoom(r) {
  const { parcel, paddles, lamps, spots } = tubeBoard(r);
  let running = false,
    elapsed = 0,
    route = null,
    preview = 0,
    caught = -1;
  const on = luminous(0x77ffe1, 1.01),
    off = iron(),
    bad = luminous(0xff7a4a, 0.78);
  const duration = 1.28;
  const order = (items) => items.map((n) => n + 1).join(' · ');
  function stop() {
    running = false;
    parcel.visible = false;
    caught = -1;
    preview = r.s.parcel;
    for (const lamp of lamps) lamp.material = off;
  }
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
  for (const [i, name] of labels.entries()) {
    lever(
      r,
      -0.819,
      (i - 2.5) * 1.361,
      'Reverse vane ' + name,
      () => preview & (1 << i),
      () => {
        r.s.parcel ^= 1 << i;
        preview = r.s.parcel;
        for (const spot of spots) spot.material = off;
        r.save();
      },
      { name, yaw: -PI / 2, condition: () => !running && !r.s.post },
    );
  }
  function operate() {
    if (running) return stop();
    elapsed = 0;
    running = true;
    parcel.visible = true;
    route = pneumatic(r.s.parcel);
    caught = -1;
    for (const spot of spots) spot.material = off;
  }
  lever(
    r,
    -2.96,
    0,
    () => (running ? 'Recall the post' : 'Send the docket'),
    () => running || r.s.post,
    operate,
    { yaw: -PI / 2, name: 'Send', condition: () => !r.s.post, red: true },
  );
  r.animate((dt, t, reset) => {
    if (reset) {
      stop();
      for (const spot of spots) spot.material = r.s.post ? on : off;
    }
    if (running) {
      elapsed += dt;
      const i = Math.floor(elapsed / duration),
        phase = elapsed / duration - i;
      if (i >= request.length) {
        stop();
        if (route.won) {
          r.mark('post', [
            [
              'A delivery receipt',
              'Six letters to three guests and the laundry. Every one in the same square hand.',
            ],
            [
              'Brine, through the pipe',
              'That release you heard was the barometer door. Try to leave the tunnel drier than you found it.',
            ],
          ]);
        } else r.toast('Returned · ' + order(route.parcels.map((o) => o.bag)), 'Docket · ' + order(request), 4.6);
      } else {
        const travel = phase * 3.52,
          step = Math.min(2, Math.floor(travel));
        const ball = route.parcels[i],
          { row, column, right, before } = ball.path[step];
        const w = Math.min(1, travel - step);
        preview = travel < 3 ? before : ball.bits;
        const [x, y] = peg(row, column),
          [u, v] = peg(row + 1, column + right);
        parcel.position.set(x + (u - x) * w, y + (v - y) * w, 0.291);
        for (const [j, lamp] of lamps.entries()) lamp.material = j === request[i] ? on : off;
        if (travel >= 3 && caught !== i) {
          caught = i;
          const match = request[i] === ball.bag;
          spots[i].material = match ? on : bad;
          clack(match ? 0.763 : 0.398);
        }
      }
    }
    for (let i = 0; i < paddles.length; i++) {
      const q = paddles[i];
      q.rotation.z = T.MathUtils.damp(q.rotation.z, (preview >> i) & 1 ? 0.968 : -0.968, 18, dt);
    }
  });
  easel(
    r,
    -3.037,
    -2.239,
    'Docket',
    [
      ['Today’s post', order(request) + '. The little lamps show the bag each tube is meant for.'],
      [
        'Porter’s handbook',
        'The vane sends a tube down the way it points. After each tube goes past, the vane swings the other way.',
      ],
      [
        'The same square hand',
        'If anything comes back, the points return to their starting positions. Nobody likes a mystery parcel.',
      ],
    ],
    -PI * 0.6,
  );
  const g = r.fixed;
  for (const s of [-1, 1]) {
    const a = rack(g, 4.972, 3.28 * s, 3.42, 2.534, 0.697, -PI / 2);
    r.block(4.972, 3.28 * s, 0.71, 3.416, 2.531);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 7; j++) {
        if ((i + j) % 5 !== 2) scroll(a, -1.32 + j * 0.415, 0.12 + 0.401 * i, 0, 0.127, 0.535);
      }
    for (let i = 0; i < 3; i++)
      tube(g, [-5.531, 2.669 + 0.276 * i, 4.61 * s], [3.104, 2.669 + 0.276 * i, 4.61 * s], 0.08);
    const trunk = cabinet(g, -3.87, 4.387 * s, 2.283, 0.748, 0.793, 0, s === 1 ? PI : 0);
    r.block(-3.87, 4.387 * s, 2.279, 0.783, 0.754);
    sprig(trunk, 'book', 0.621, 0.747, 0, 0.235);
    lantern(trunk, -0.739, 0.748, 0, 0.821);
  }
}

function measuringGlass(r, x, z, cap, width) {
  const a = at(x, 0, z, 0, r.fixed);
  const h = cap * 0.277;
  cyl(a, width * 1.141, width * 1.223, 0.239, trim(), 0, 0, 0, 18);
  for (const y of [0.206, 0.296 + h]) cyl(a, width * 1.191, width * 1.191, 0.092, brass(), 0, y, 0, 24);
  cyl(a, width, width, h, glass(), 0, 0.296, 0, 24).castShadow = false;
  for (let i = 0; i < 4; i++) {
    const phi = PI / 4 + (i * PI) / 2;
    rod(
      a,
      [width * cos(phi), 0.121, width * sin(phi)],
      [width * cos(phi), h + 0.339, width * sin(phi)],
      0.018,
      copper(),
    );
  }
  for (let i = 1; i <= cap; i++) {
    const y = 0.296 + 0.277 * i;
    ring(a, 0, y, 0, width * 1.037, i === 4 ? 0.037 : 0.011, i === 4 ? luminous(0xffce6c, 0.918) : brass(), true);
    textPlate(a, width + 0.24, y, 0.031, String(i), 0.283, 0.148);
  }
  const wet = cyl(
    r.live,
    width * 0.938,
    width * 0.938,
    1,
    flat(0x388da7, { roughness: 0.21, emissive: 0x15596e, emissiveIntensity: 0.532 }),
    x,
    0,
    z,
    24,
  );
  const capRing = ring(r.live, x, 0.302, z, width * 0.934, 0.012, luminous(0xabeeea, 0.926), true);
  wet.castShadow = false;
  const float = mesh(r.live, new T.SphereGeometry(0.086, 11, 7), brass(), x, 0.297, z);
  r.block(x, z, width * 2.17, width * 2.17, h + 0.358);
  contact(a, 0, 0.002, 0, width * 3.79, width * 3.79);
  return (value, dt) => {
    const size = T.MathUtils.damp(wet.scale.y, value * 0.277, 9.72, dt);
    wet.scale.y = size;
    wet.position.y = 0.296 + size / 2;
    wet.visible = size > 0.003;
    capRing.position.y = 0.296 + size;
    float.position.y = 0.339 + size;
  };
}

export function barometer(r) {
  const g = r.fixed;
  const keys = ['Eight', 'Five', 'Three'];
  let src = -1;
  for (const [i, cap] of bottleMax.entries()) {
    const x = 2.256 * (i - 1),
      z = -2.914,
      drive = measuringGlass(r, x, z, cap, 0.591);
    const top = 0.385 + 0.277 * cap;
    tube(g, [x, top, z], [x, 3.33, z], 0.063);
    const handle = wheel(g, x, top + 0.328, z + 0.012, 0.247);
    tube(g, [x, 3.33, z], [x, 3.33, -5.665], 0.061);
    tube(g, [x, 0.043, z], [x, 0.043, z + 1.632], 0.031);
    lever(
      r,
      x,
      -1.232,
      () => (src === i ? 'Close ' + keys[i] : src < 0 ? 'Draw from ' + keys[i] : 'Pour into ' + keys[i]),
      () => src === i,
      () => {
        if (src === i) {
          src = -1;
          return;
        }
        if (src < 0) {
          if (!r.s.bottles[i]) return r.toast('Empty glass');
          src = i;
          return;
        }
        const { after, moved } = pour(r.s.bottles, src, i);
        src = -1;
        if (!moved) return r.toast('Full glass');
        r.s.bottles = after;
        sfx.splash(0.472);
        if (after[0] === 4 && after[1] === 4)
          r.mark('mercury', [
            ['Vale, through the pipe', 'Remarkable. The first guest to return all eight measures of water.'],
            ['You', 'Where did the others go?'],
            ['Vale', 'It was a very warm summer.'],
          ]);
        else r.save();
      },
      { name: keys[i], condition: () => !r.s.mercury },
    );
    r.animate((dt, t, reset) => {
      if (reset) src = -1;
      drive(r.s.bottles[i], dt);
      handle.rotation.z = T.MathUtils.damp(handle.rotation.z, src === i ? 1.57 : 0, 8, dt);
    });
  }
  tube(g, [-2.256, 3.33, -2.914], [2.256, 3.33, -2.914], 0.085);
  tube(g, [0, 0.092, -5.489], [0, 3.718, -5.489], 0.112);
  for (const x of [-4.611, 4.611]) {
    const row = rack(g, x, -4.293, 2.145, 2.521, 0.662, x > 0 ? -PI * 0.381 : PI * 0.381);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        const u = (i - 1.5) * 0.467;
        const y = 0.122 + j * 0.398;
        cyl(row, 0.086, 0.086, 0.294, flat(0x739788), u, y, 0, 10);
        cyl(row, 0.067, 0.067, 0.076, copper(), u, y + 0.239, 0, 10);
      }
    r.block(x, -4.293, 0.926, 1.985, 2.529);
  }
  easel(
    r,
    -2.587,
    1.771,
    'Paired floats',
    [
      ['Flood watch', 'Four measures under each of the two brass bands. Leave the spare glass empty.'],
      [
        'A sketch in the margin',
        'Open a tap, then a second. The siphon runs until the first glass empties or the second fills.',
      ],
    ],
    0.63,
  );
  const desk = sideTable(g, 3.964, 3.842, 2.341, 0.858, 1.231);
  r.block(3.964, 3.842, 2.341, 1.231, 0.858);
  sprig(desk, 'reading', 0.414, 0.858, 0, 0.381);
  sprig(desk, 'vase', -0.619, 0.858, 0, 0.363);
  r.action(3.893, 0.73, 4.454, 'Read the water log', () =>
    r.say([
      ['Water log', 'A litre entered for every litre released, and yet the tide rises.'],
      [
        'F.',
        'The new window catches make a whistle when the wind is from the west. Go up and hold a handkerchief to one.',
      ],
    ]),
  );
  vase(g, -3.824, 4.664, 2.1, 'roses');
}
export function laundryRoom(r) {
  const g = r.fixed,
    arm = at(0, 2.51, -2.33, 0, r.live);
  for (const v of [-1, 1]) {
    post(g, 0, -2.33 + v * 0.328, 0, 2.552, 0.184, iron());
    disc(g, 0, 2.51, -2.33 + v * 0.327, 0.176, 0.191, brass());
  }
  r.block(0, -2.33, 0.367, 0.85, 2.57);
  box(arm, 8.234, 0.122, 0.113, trim(), 0, -0.061, 0);
  for (let i = -4; i <= 4; i++) box(arm, 0.035, 0.143, 0.157, brass(), i, -0.071, 0);
  const meter = at(0, 2.51, -1.806, 0, g);
  disc(meter, 0, 0, 0, 0.361, 0.085, pale());
  ring(meter, 0, 0, 0.051, 0.37, 0.018, brass());
  for (let i = -4; i < 5; i++)
    rod(
      meter,
      [0.263 * sin(i * 0.286), 0.263 * cos(i * 0.286), 0.056],
      [0.334 * sin(i * 0.286), 0.334 * cos(i * 0.286), 0.056],
      0.012,
      i === 0 ? luminous(0x38d6bc) : iron(),
    );
  const pointer = at(0, 2.51, -1.716, 0, r.live);
  rod(pointer, [0, 0, 0], [0, 0.289, 0], 0.016, flat(0x972413));
  disc(pointer, 0, 0, 0.024, 0.043, 0.033, brass());
  const cloths = [];
  for (const [i, [name, x, dry, water]] of laundry.entries()) {
    const a = at(x, 0, 0, 0, arm);
    rod(a, [0, 0, 0], [0, -0.394, 0], 0.012, iron());
    rod(a, [-0.415, -0.397, 0], [0.415, -0.397, 0], 0.024, oak());
    const fold = at(0, -0.425, 0, 0, a);
    const paleColor = mat('linen', [0xf4e7ce, 0x86acb8, 0xf5bb62, 0xf9e7dd, 0x99b39e][i]);
    const soaked = mat('linen', [0x867872, 0x436071, 0xa16c36, 0x968382, 0x406e66][i]);
    const surfaces = [];
    for (let j = 0; j < 7; j++) {
      const x0 = (j - 3) * 0.105;
      surfaces.push(box(fold, 0.122, 0.952, 0.032, paleColor, x0, -0.952, 0.033 * cos(j * PI), 0.65));
      box(fold, 0.116, 0.047, 0.041, mat('plaid', 0x83322a), x0, -0.869, 0.036 * cos(j * PI), 0.336);
    }
    const ringed = ring(a, 0, -0.375, 0.074, 0.094, 0.018, brass());
    const waterdrop = mesh(a, new T.SphereGeometry(0.046, 8, 7), luminous(0x6ba5b7, 0.37));
    cloths.push({ a, fold, surfaces, paleColor, soaked, ringed, waterdrop });
    const xx = (i - 2) * 1.611;
    const isWet = () => Boolean((r.s.balance ^ 5) & (1 << i));
    tube(g, [x, 0.028, -2.316], [xx, 0.028, 0.32], 0.024);
    lever(
      r,
      xx,
      0.32,
      () => (isWet() ? 'Wring out ' : 'Soak ') + name.toLowerCase(),
      isWet,
      () => {
        r.s.balance ^= 1 << i;
        if (!deflection(r.s.balance ^ 5)) {
          r.mark('linen', [
            [
              'A note falls from the robe',
              'Borrowed one load of towels to wrap the master plates. Charge it to F.',
            ],
            ['You', 'The ink smells of mint. Someone has washed this note and written it again.'],
          ]);
        } else {
          sfx.splash(0.33);
          r.save();
        }
      },
      { name: dry + ' + ' + water, condition: () => !r.s.linen },
    );
  }
  r.animate((dt, t) => {
    const net = deflection(r.s.balance ^ 5);
    arm.rotation.z = T.MathUtils.damp(arm.rotation.z, -net * 0.0137, 7, dt);
    pointer.rotation.z = arm.rotation.z * 5;
    for (const [i, { a, fold, surfaces, paleColor, soaked, waterdrop }] of cloths.entries()) {
      const wet = (r.s.balance ^ 5) & (1 << i);
      a.rotation.z = -arm.rotation.z;
      fold.scale.y = wet ? 1.093 : 0.862;
      for (const m of surfaces) m.material = wet ? soaked : paleColor;
      waterdrop.visible = !!wet;
      const phase = (t * 1.4 + i * 0.17) % 1;
      waterdrop.position.set(0.127, -1.46 - phase * phase * 0.519, 0.066);
    }
  });
  for (const s of [-1, 1]) {
    const bench = at(s * 4.822, 0, -3.793, 0, g);
    for (let i = 0; i < 3; i++) {
      const z = (i - 1) * 1.24;
      cyl(bench, 0.551, 0.438, 0.618, mat('cedar', 0x8d5a3c), 0, 0.021, z, 16);
      for (const h of [0.115, 0.49, 0.63]) ring(bench, 0, h, z, 0.452 + h * 0.15, 0.021, iron(), true);
      cyl(bench, 0.52, 0.52, 0.018, flat(0x46888e, { roughness: 0.137 }), 0, 0.634, z, 16);
    }
    r.block(s * 4.822, -3.793, 1.027, 3.579, 0.652);
  }
  easel(
    r,
    -2.628,
    2.017,
    'Wash day',
    [
      [
        'Wash day',
        'The brass beam releases the Weigh House at level. One notch from the middle counts once. Three notches count three times.',
      ],
      [
        'A docket',
        'Each tag gives the dry weight and the weight of the water the cloth can hold. Dark cloth is wet.',
      ],
    ],
    0.367,
  );
  const cabinet1 = cabinet(g, 3.823, 4.492, 2.068, 0.781, 0.813, 0, PI);
  sprig(cabinet1, 'kettle', -0.573, 0.781, 0, 0.337);
  r.block(3.823, 4.492, 2.068, 0.813, 0.781);
  r.action(3.764, 0.706, 4.014, 'Check the linen book', () =>
    r.say([
      [
        'Laundry book',
        'Under guests, nothing. Under staff, nothing. Under people who must absolutely be somewhere, one wet scarf.',
      ],
    ]),
  );
}

export function weighHouse(r) {
  const g = r.fixed;
  const middle = 1.707,
    high = 2.814,
    x = 2.273,
    d = 1.938;
  const a = platform(r, x, -1.772, 2.169, d, 0.076, middle, 'I');
  const b = platform(r, x, 1.772, 2.169, d, middle, high, 'II');
  const under = a.y;
  const indicator = [];
  for (const [i, slot] of [a, b].entries()) {
    const z = i ? 1.772 : -1.772;
    for (const end of [-1, 1]) {
      rod(slot.a, [0.956, -0.064, 0.898 * end], [0.956, 4.31, 0.898 * end], 0.014, iron());
      wheel(g, x + 0.95, 3.821, z + 0.898 * end, 0.224);
      box(g, 1.141, 0.124, 0.122, trim(), x + 1.389, 3.999, z + 0.898 * end);
    }
    const u = i ? -1.578 : -3.219;
    post(g, u, -1.899, 0, 2.547, 0.073, iron());
    r.block(u, -1.899, 0.167, 0.144, 2.348);
    indicator.push(scaleDial(r, u, 2.264, -1.851, 7, i ? 'II' : 'I', 0, 0.54));
  }
  box(g, 3.462, 0.117, 0.223, oak(), -2.354, 2.667, -1.829);
  const logo = at(5.722, 0, -1.779, -PI / 2, g);
  wheel(logo, 0, 1.806, 0.12, 0.914);
  for (const u of [-0.623, 0.628]) {
    tube(logo, [u, 0.08, 0.061], [u, 3.906, 0.061], 0.064);
    disc(logo, u, 1.273, 0.118, 0.142, 0.147, brass());
  }
  r.light(4.17, 3.681, 1.936, 0xffbd75, 5.77, 4.82);
  // A covered running board between the cars. Its short opening is visible
  // end-on, long before the player has to choose a load.
  box(g, 2.173, middle, 1.606, mat('siding', 0x216365), x, 0, 0);
  box(g, 2.177, 0.083, 1.609, brass(), x, middle - 0.083, 0);
  r.block(x, 0, 2.176, 1.606, middle);
  box(g, 2.401, 0.098, 0.472, trim(), x, middle + 0.205, 0);
  for (let i = -7; i <= 7; i++) {
    const u = x + i * 0.154;
    rod(g, [u, middle + 0.27, 0], [u, 4.08, 0], 0.022, iron());
  }
  for (const y of [middle + 0.256, 3.166, 3.72]) box(g, 2.397, 0.063, 0.136, brass(), x, y, 0);
  r.block(x, 0, 2.402, 0.469, 4.182, middle + 0.205);
  box(g, 1.992, high, 2.407, mat('deck', 0x855336), 4.355, 0, 1.772);
  box(g, 2.013, 0.162, 2.439, oak(), 4.355, high - 0.168, 1.772);
  r.block(4.355, 1.772, 1.992, 2.407, high);
  for (const y of [0.152, high - 0.221]) box(g, 1.997, 0.06, 2.411, brass(), 4.355, y, 1.772);
  lantern(g, 5.063, high, 2.323, 0.927);
  const dial = scaleDial(r, -4.887, 1.237, 2.269, 5, 'PAW', PI / 2, 0.546);
  post(g, -4.927, 2.269, 0, 0.716, 0.133, iron());
  r.block(-4.927, 2.269, 0.283, 1.042, 1.803);
  cyl(g, 0.828, 0.841, 0.076, trim(), -3.706, 0, 2.269, 28);
  cyl(g, 0.751, 0.824, 0.036, brass(), -3.706, 0.076, 2.269, 28);
  ring(g, -3.706, 0.114, 2.269, 0.529, 0.017, iron(), true);
  r.block(-3.706, 2.269, 1.288, 1.288, 0.112);
  const weighing = () => r.p.onGround && hypot(r.px + 3.706, r.pz - 2.269) < 0.695;
  r.action(-3.706, 0.312, 2.269, 'Read the scales', () =>
    r.toast(weighing() ? 'Paw weight · ' + load(r) : 'An empty scale · 0'),
  );
  easel(
    r,
    -2.271,
    -3.485,
    'Freight',
    [
      [
        'Freight regulations',
        'Each lift weighs one empty. It will rise when its counterweight exactly matches the lift and its passengers.',
      ],
      [
        'Loader’s note',
        'Seven pounds of shot, shared between the lifts. Each lever moves one sack. The big one keeps splitting.',
      ],
      ['In green ink', 'If one more guest gets stuck halfway through the grille I am putting in a door.'],
    ],
    -0.582,
  );
  const bags = [];
  for (const [i, w] of [1, 2, 4].entries()) {
    const u = -3.846 + i * 1.46;
    const left = () => !!(r.s.tareBar & w);
    lever(
      r,
      u,
      -0.93,
      () => w + ' to lift ' + (left() ? 'II' : 'I'),
      left,
      () => {
        if (a.y > under + 0.009 || b.y > middle + 0.009) {
          a.set(under);
          b.set(middle);
        }
        r.s.tareBar ^= w;
        r.save();
      },
      { name: String(w), condition: () => !r.s.tare },
    );
    post(g, u, -1.764, 0, 2.793, 0.087, iron());
    r.block(u, -1.764, 0.211, 0.211, 2.778);
    const bag = at(u, 1.015, -1.551, 0, r.live);
    const size = 0.133 + 0.041 * w;
    const cloth = mat('linen', 0xbd9351);
    cyl(bag, size * 0.478, size, size * 1.471, cloth, 0, 0, 0, 14);
    cyl(bag, size * 0.326, size * 0.119, size * 0.47, cloth, 0, size * 1.47, 0, 14);
    ring(bag, 0, size * 1.497, 0, size * 0.259, 0.013, iron(), true);
    textPlate(bag, 0, size * 0.554, size * 0.85, String(w), 0.244, 0.127);
    bags.push({ bag, left });
    for (let j = 0; j < 2; j++)
      textPlate(g, u, j === 0 ? 2.138 : 0.473, -1.627, j === 0 ? 'I' : 'II', 0.344, 0.211);
  }
  let raisedA = false,
    raisedB = false;
  lever(
    r,
    4.727,
    1.473,
    'Open the weigh gate',
    () => r.s.tare,
    () => {
      if (!raisedA || !raisedB) return r.toast('The safety catches are on', 'Both lifts must be up.');
      r.mark('tare', [
        ['A freight docket', 'Passenger weight, one. Plate weight, four. Paid one way.'],
        [
          'Vale, through the pipe',
          'Somebody rode down as freight. I weigh every single consignment myself. I should have seen her.',
        ],
        ['You', 'You weighed her perfectly.'],
      ]);
    },
    { y: high, yaw: -PI / 2, name: 'Gate', condition: () => !r.s.tare },
  );
  r.animate((dt, t, reset) => {
    if (reset) {
      a.set(under);
      b.set(middle);
      raisedA = raisedB = false;
    }
    const mass = load(r) + 1;
    const shot = r.s.tareBar;
    const onA = !reset && a.on(0.157),
      onB = !reset && b.on(0.157);
    if (onA && mass === shot) raisedA = true;
    if (onB && raisedA && mass === 7 - shot) raisedB = true;
    if (!reset && r.p.onGround && r.p.pos.y < 0.168 && !a.on(-0.05)) raisedA = raisedB = false;
    a.step(raisedA ? middle : under, dt);
    b.step(raisedB ? high : middle, dt);
    dial(weighing() ? load(r) : 0, weighing(), dt);
    indicator[0](shot, raisedA, dt);
    indicator[1](7 - shot, raisedB, dt);
    for (const { bag, left } of bags)
      bag.position.y = T.MathUtils.damp(bag.position.y, left() ? 1.547 : 0.752, 8, dt);
  });
}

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
  pale,
  luminous,
  ring,
  disc,
  wheel,
  tube,
  post,
  tablet,
  textPlate,
  contact,
  sprig,
  vase,
  lantern,
  rug,
  character,
  scroll,
  cabinet,
  rack,
  easel,
} from './annex-art.js';
import { counter, lever, liftArt } from './annex-rooms.js';
import { clack, chime } from './sound.js';
import { registers, pair, mismatched, socket } from './annex-machines.js';
const { sin, PI, abs } = Math;

// Flared speaking trumpet, aged brass on the outside and dark lacquer in
// the throat. The rim faces local +Z.
export function trumpet(g, x, y, z, size = 1, yaw = 0) {
  const mount = at(x, y, z, yaw, g);
  mount.scale.setScalar(size);
  const body = at(0, 0, 0, 0, mount);
  body.rotation.x = PI / 2;
  turned(
    body,
    0,
    0,
    0,
    [
      [0.061, 0],
      [0.081, 0.121],
      [0.118, 0.224],
      [0.199, 0.316],
      [0.317, 0.378],
      [0.402, 0.401],
    ],
    brass(),
    24,
  );
  turned(
    body,
    0,
    0,
    0,
    [
      [0.402, 0.401],
      [0.311, 0.38],
      [0.182, 0.322],
      [0.112, 0.226],
      [0.063, 0.118],
      [0.056, 0],
    ],
    flat(0x5d301f, { roughness: 0.367, metalness: 0.234 }),
    24,
  );
  disc(mount, 0, 0, 0.112, 0.087, 0.017, iron());
  ring(mount, 0, 0, 0.411, 0.402, 0.019, brass());
  ring(mount, 0, 0, 0.367, 0.303, 0.006, copper());
  return mount;
}
const rowX = (i) => (i - 2.5) * 1.605;
const sourceZ = 1.911,
  reachZ = 4.404;
const signalColors = [0xee754c, 0xf5cc62, 0x76bdb3, 0xc188b6, 0x99ce8b, 0x64a0df];
const lineName = (i) => 'ABCDEF'[i];
function patchBank(r) {
  const a = r.fixed;
  const xs = registers.map((_, i) => rowX(i));
  const badges = [];
  for (const z of [sourceZ, reachZ]) {
    const lead = z === sourceZ;
    for (const [i, x] of xs.entries()) {
      const body = at(x, 0, z, PI, a);
      const live = at(x, 0, z, PI, r.live);
      const tag = lead ? lineName(i) : registers[i][0];
      const wire = flat(signalColors[i], { roughness: 0.49 });
      cyl(body, 0.214, 0.288, 0.107, trim(), 0, 0, 0, 12);
      post(body, 0, 0, 0.08, 0.437, 0.137, brass());
      box(body, 0.691, 0.412, 0.286, oak(), 0, 0.389, 0);
      box(body, 0.724, 0.038, 0.309, brass(), 0, 0.811, 0);
      for (const y of [0.413, 0.628]) box(body, 0.678, 0.034, 0.347, iron(), 0, y, 0);
      textPlate(body, 0, 0.523, 0.176, tag, 0.633, 0.185);
      for (const d of [-1, 1]) {
        tube(body, [d * 0.179, 0.735, -0.13], [d * 0.179, 1.177, -0.13], 0.036);
        disc(body, d * 0.179, 0.998, 0.036, 0.133, 0.135, brass());
        ring(body, d * 0.179, 0.998, 0.117, 0.122, 0.019, lead ? wire : brass());
      }
      const points = lead ? socket(i) : registers[i];
      const lights = [];
      for (let k = 0; k < 2; k++) {
        const x = 0.179 * (2 * k - 1),
          count = points[k + 1];
        const plate = at(x, 0.997, 0.137, 0, live);
        const shade = lead ? luminous(k ? 0x6ccfe4 : 0xeab256, 0.91) : pale();
        disc(plate, 0, 0, 0, 0.099, 0.034, iron());
        if (count === 0) ring(plate, 0, 0, 0.026, 0.053, 0.009, shade);
        else
          for (let j = 0; j < count; j++)
            box(plate, 0.026, 0.111, 0.036, shade, (j - (count - 1) * 0.5) * 0.051, -0.055, 0.027);
        if (lead) lights.push(plate);
      }
      if (lead) {
        box(body, 0.657, 0.147, 0.043, wire, 0, 1.168, -0.05);
        const lamp = disc(live, 0, 0.746, 0.172, 0.068, 0.059, iron());
        badges.push({ lamp, lights });
      } else {
        tube(body, [0, 0.026, 0], [0, 0.026, -1.321], 0.069);
        tube(body, [0, 0.034, -1.321], [0, 2.869, -1.321], 0.074);
        const span = 2.76 + 0.12 * (i % 3);
        wheel(body, 0, 1.731, -1.218, 0.31);
        tube(body, [0, span, -1.321], [0, span, -1.676], 0.076);
        textPlate(body, 0, 0.528, -0.19, tag, 0.633, 0.185, PI);
        disc(body, 0, 0.733, 0.189, 0.088, 0.041, iron());
      }
      contact(body, 0, 0, 0, 1.137, 0.763);
      r.block(x, z, 0.549, 0.374, 0.817);
    }
  }
  const cords = new Map();
  function stretch(cable, begin, end) {
    const x = xs[begin],
      u = xs[end],
      z = sourceZ + 0.167,
      v = reachZ - 0.176;
    const low = 0.041 + begin * 0.017;
    const guide = new T.CatmullRomCurve3([
      new T.Vector3(x, 0.724, z),
      new T.Vector3(x, 0.291, z + 0.178),
      new T.Vector3(x + (u - x) * 0.121, low, z + 0.441),
      new T.Vector3((x + u) * 0.5, low, (z + v) / 2),
      new T.Vector3(u + (x - u) * 0.128, low, v - 0.47),
      new T.Vector3(u, 0.372, v - 0.185),
      new T.Vector3(u, 0.733, v),
    ]);
    cable.geometry?.dispose();
    cable.geometry = new T.TubeGeometry(guide, 26, 0.031, 7, false);
    cable.userData.socket = end;
  }
  const colors = signalColors.map((c) => luminous(c, 0.382));
  return (hand) => {
    for (const [i, { lights, lamp }] of badges.entries()) {
      for (let j = 0; j < 2; j++) lights[j].visible = !!(r.s.horn & (1 << j));
      const plug = r.s.wires[i] - 1;
      lamp.material = hand === i ? luminous(0x96fff6, 0.946) : plug >= 0 ? colors[i] : iron();
      let cable = cords.get(i);
      if (plug >= 0) {
        if (!cable) {
          cable = mesh(r.live, new T.BufferGeometry(), colors[i]);
          cable.castShadow = false;
          cords.set(i, cable);
        }
        if (plug !== cable.userData.socket) stretch(cable, i, plug);
      }
      if (cable) cable.visible = plug >= 0;
    }
  };
}
const faults = [
  'The press just sent a question to the boathouse. They sent back a splinter.',
  'Somebody just asked a launch to bring clean sheets.',
  'The people on the quay are taking dictation. This seems unwise.',
  'All my collars have come out folded like letters.',
  'A woman in the laundry says there is a boat in her wash water.',
  'The desk appears to have received a politely worded request for more desk.',
];
export function switchboard(r) {
  const show = patchBank(r);
  const g = r.fixed;
  let hand = -1;
  const x = 0,
    z = -1.87;
  const horn = at(x, 0, z, PI, g);
  cyl(horn, 0.167, 0.283, 0.157, trim(), 0, 0, 0, 12);
  post(horn, 0, 0, 0.109, 0.658, 0.16, copper());
  trumpet(horn, 0, 0.767, 0, 0.942);
  disc(horn, 0, 0.764, 0, 0.105, 0.133, brass());
  textPlate(horn, 0, 0.373, 0.158, 'Line test', 0.718, 0.19);
  tube(horn, [0, 0.089, 0], [0, 0.089, -0.632], 0.067);
  tube(horn, [0, 0.041, -0.632], [0, 0.041, -2.687], 0.032);
  for (const side of [-1, 1]) {
    tube(g, [0, 0.041, 0.813], [4.369 * side, 0.041, 0.813], 0.028);
    for (let i = 0; i < 3; i++) {
      const u = side * (0.5 + i) * 1.605;
      tube(g, [u, 0.041, 0.813], [u, 0.041, 1.898], 0.026);
    }
  }
  contact(horn, 0, 0, 0, 0.914, 1.21);
  r.block(x, z, 0.512, 0.532, 0.925);
  function ping() {
    const flag = r.p.form === 'cat' ? 1 : 2;
    if (r.s.horn & flag)
      return r.toast(flag === 1 ? 'The bass reeds' : 'The treble reeds', 'They sound the same as before.');
    r.s.horn |= flag;
    r.save();
    r.toast(
      flag === 1 ? 'Six bass reeds' : 'Six treble reeds',
      flag === 1 ? 'The left dials have settled.' : 'The right dials have settled.',
    );
    chime(flag === 1 ? 0 : 2);
  }
  r.call(x, 0.5, z, ping, { radius: 1.651, lip: 0.456 });
  r.action(
    x,
    0.651,
    z,
    'Inspect the speaking trumpet',
    () =>
      r.say([
        [
          'A little ivory card',
          'Call into this horn. Low voices move the left dials. High voices move the right dials. A ring means no echo.',
        ],
        ['Written underneath', 'F to call. Please spare the night staff your opinions about dinner.'],
      ]),
    { radius: 1.376, lip: 0.448 },
  );
  const explain = () => {
    r.say([
      [
        'Exchange',
        'The brass tags came off our six leads in the wash. Each line belongs to a jack with a matching pair of echoes.',
      ],
      [
        'In pencil',
        'Take a lead, then plug it into a jack. Taking another lead will put the first back. Test when ready.',
      ],
    ]);
  };
  const assembled = () => r.s.wires.every(Boolean);
  const test = () => {
    if (!assembled()) return explain();
    const second = mismatched(r.s.wires);
    if (second !== -1)
      return r.say([
        ['Vale, down the line', faults[r.s.wires[second] - 1]],
        ['Vale', 'I’ve switched back to local. Please see to the connections.'],
      ]);
    hand = -1;
    r.mark('relay', [
      ['A woman', 'Is anybody up there?'],
      ['Brine, on a second line', 'I am.'],
      ['A woman', 'Is anybody up there?'],
      ['Brine', 'Oh, you hateful thing. Last time she answered me.'],
    ]);
  };
  lever(
    r,
    -2.43,
    -1.619,
    () => (assembled() ? 'Test all six lines' : 'Read the duty card'),
    () => r.s.relay,
    test,
    { yaw: PI, name: 'Exchange', condition: () => !r.s.relay, red: true },
  );
  for (let i = 0; i < registers.length; i++) {
    const name = registers[i][0];
    r.action(
      rowX(i),
      0.671,
      sourceZ,
      () => (r.s.relay ? null : (hand === i ? 'Put down ' : 'Pick up ') + lineName(i)),
      () => {
        hand = hand === i ? -1 : i;
        clack(0.628);
        if (hand >= 0) {
          const [, low, high] = socket(hand);
          r.toast(
            'Holding lead ' + lineName(hand),
            'Low · ' + (r.s.horn & 1 ? low : '?') + '      High · ' + (r.s.horn & 2 ? high : '?'),
          );
        }
      },
      { radius: 0.993, lip: 0.352 },
    );
    r.action(
      rowX(i),
      0.661,
      reachZ,
      () => {
        if (r.s.relay) return null;
        if (hand >= 0) return 'Plug ' + lineName(hand) + ' into ' + name;
        const j = r.s.wires.indexOf(i + 1);
        return j < 0 ? 'Read the ' + name + ' jack' : 'Unplug ' + lineName(j) + ' from ' + name;
      },
      () => {
        const j = r.s.wires.indexOf(i + 1);
        if (hand < 0 && j < 0) {
          const [, low, high] = registers[i];
          return r.toast(name, 'Low · ' + low + '      High · ' + high);
        }
        if (hand < 0) r.s.wires[j] = 0;
        else r.s.wires = pair(r.s.wires, hand, i + 1);
        hand = -1;
        clack(0.875);
        r.save();
      },
      { radius: 1.111, lip: 0.383 },
    );
  }
  r.animate((dt, t, reset) => {
    if (reset || abs(r.px) > 5.63 || abs(r.pz) > 5.63) hand = -1;
    show(hand, t);
  });
  for (const side of [-1, 1]) {
    const stand = cabinet(g, 3.562 * side, -4.675, 2.746, 0.761, 0.85);
    sprig(stand, 'book', -0.798, 0.762, -0.04, 0.126);
    lantern(stand, 0.851, 0.761, 0);
    scroll(stand, 0, 0.766, 0.031, 0.096, 0.591);
    r.block(3.562 * side, -4.675, 2.744, 0.851, 0.761);
  }
  easel(
    r,
    2.288,
    -1.667,
    'Night tariff',
    [
      [
        'Night tariff',
        'Local calls, free. Interoffice calls, free. Questions beginning “Are you asleep”, two pennies.',
      ],
      ['Note from Brine', 'I heard knocking behind the drawers on the west wall. There’s a red glow underneath.'],
    ],
    -0.73,
  );
}

function cylinderRoom(r) {
  const offset = 1.181;
  const x = 0.413 + offset,
    z = -0.934,
    y = 1.482;
  const g = r.fixed;
  counter(r, x, z, 5.191, 0.568, 1.974);
  const frame = at(x, 0, z, 0, g);
  const wax = at(x, y, z, 0, r.live);
  rod(wax, [-2.485, 0, 0], [2.485, 0, 0], 0.814, flat(0x87422d, { roughness: 0.348 }));
  for (let i = -14; i <= 14; i++) {
    const u = i * 0.148;
    const groove = ring(wax, u, 0, 0, 0.811, 0.0093, i % 4 ? trim() : copper());
    groove.rotation.y = PI / 2;
  }
  for (const side of [-1, 1]) {
    const u = 2.32 * side;
    rod(wax, [u - 0.127, 0, 0], [u + 0.127, 0, 0], 0.845, brass());
    const rim = wheel(wax, u + side * 0.189, 0, 0, 0.716, iron());
    rim.rotation.y = PI / 2;
    post(frame, 2.566 * side, 0, 0.583, 0.938, 0.18, iron());
    rod(frame, [u, 1.488, 0], [2.71 * side, 1.488, 0], 0.092, brass());
    box(frame, 0.149, 0.483, 1.721, oak(), u, 0.576, 0.051);
  }
  r.block(x, z, 4.91, 1.592, 2.272, 0.553);
  r.block(x, z - 0.747, 5.032, 0.188, 2.413, 0.571);
  for (let i = 0; i < 3; i++)
    rod(wax, [-1.763, 0.816, i * 0.021], [1.387, 0.816, i * 0.021], 0.014, i === 1 ? brass() : iron());
  for (const u of [-1.239, 0.897]) {
    post(frame, u, -0.813, 0.59, 2.104, 0.053, brass());
    rod(frame, [u, 2.673, -0.819], [u, 2.673, -0.092], 0.037, copper());
  }
  rod(frame, [-1.239, 2.673, -0.113], [1.243, 2.673, -0.113], 0.058, brass());
  const needle = at(x, 2.678, z - 0.112, 0, r.live);
  rod(needle, [0, 0, 0], [0, 0, 0.398], 0.065, brass());
  rod(needle, [0, 0, 0.398], [0, -0.476, 0.398], 0.017, iron());
  disc(needle, 0, -0.153, 0.412, 0.149, 0.082, copper());
  trumpet(needle, 0, -0.167, 0.443, 0.706);
  const g0 = at(x, y, z, 0, r.live);
  const toothed = wheel(g0, 2.616, 0, 0, 0.614, brass());
  toothed.rotation.y = PI / 2;
  r.animate((dt, t, reset) => {
    if (!r.s.brake && !reset) wax.rotation.x = (wax.rotation.x + dt * 1.716) % (2 * PI);
    g0.rotation.x = -wax.rotation.x;
    needle.rotation.x = T.MathUtils.damp(needle.rotation.x, r.s.stylus ? -0.811 : 0, 6.4, dt);
    needle.position.x = x + (r.s.stylus ? 0.868 : 0.831 * sin(wax.rotation.x));
  });
  // An inspection ledge above the motor, with a small access slot behind
  // the dust guard. The brake can be reached only under the guard.
  const ledge = -3.548 + offset,
    v = -1.412,
    bottom = 0.864,
    top = 1.906;
  const stage = at(ledge, 0, v, 0, g);
  box(stage, 2.342, bottom, 4.971, mat('siding', 0x3c6566), 0, 0, 0);
  for (const h of [0.044, bottom - 0.083]) box(stage, 2.366, 0.075, 4.99, oak(), 0, h, 0);
  r.block(ledge, v, 2.342, 4.971, bottom);
  for (const d of [-1, 1]) {
    box(stage, 0.112, 0.038, 4.982, brass(), d * 1.079, bottom - 0.036, 0);
    box(stage, 0.077, 0.862, 0.52, trim(), d * 1.133, bottom, -0.146);
    r.block(ledge + d * 1.133, v - 0.146, 0.077, 0.52, bottom + 0.862, bottom);
  }
  box(stage, 2.303, 0.706, 0.432, mat('deck', 0x68402c), 0, bottom + 0.186, -0.146);
  box(stage, 2.347, 0.033, 0.443, brass(), 0, bottom + 0.184, -0.146);
  r.block(ledge, v - 0.146, 2.292, 0.424, bottom + 0.884, bottom + 0.186);
  textPlate(stage, 0, bottom + 0.54, 0.086, 'Brake', 0.78, 0.278);
  textPlate(stage, -1.196, 0.46, 0.955, 'Service', 1.106, 0.224, -PI / 2);
  for (let i = 0; i < 3; i++) box(stage, 0.073, 0.073, 0.896, brass(), -1.179, 0.182 + i * 0.189, -1.738);
  r.light(ledge - 1.759, 2.35, -0.235, 0xffb978, 11.81, 6.992);
  const stop = at(ledge + 0.73, bottom, v - 0.136, 0, r.live);
  rod(stop, [0, 0, 0], [0, 0.122, 0], 0.037, brass());
  rod(stop, [-0.096, 0.114, 0], [0.096, 0.114, 0], 0.031, flat(0xbe4021));
  r.animate((dt) => (stop.rotation.z = T.MathUtils.damp(stop.rotation.z, r.s.brake ? 0.764 : 0, 8, dt)));
  r.action(
    ledge + 0.626,
    bottom + 0.079,
    v - 0.146,
    () => (r.p.form === 'rat' && !r.s.brake ? 'Brake the drum' : null),
    () =>
      r.mark('brake', [['The drum', 'The whir of the drive belt stops. The needle is still touching the wax.']]),
    { radius: 0.936, above: 0.112, below: 0.156 },
  );
  box(g, 4.452, top, 1.947, mat('oak', 0x83503e), offset - 0.162, 0, -2.923);
  r.block(offset - 0.162, -2.923, 4.452, 1.947, top);
  for (const h of [0.08, top - 0.147]) box(g, 4.486, 0.105, 1.952, trim(), offset - 0.162, h, -2.923);
  box(g, 4.495, 0.053, 1.966, brass(), offset - 0.162, top - 0.051, -2.923);
  lever(
    r,
    offset + 0.585,
    -2.337,
    () => (r.s.brake ? 'Lift the needle' : 'Try the needle'),
    () => r.s.stylus,
    () => {
      if (!r.s.brake) return r.toast('The drum is spinning', 'The brake is still off.');
      r.mark('stylus', [
        ['A soft click', 'The faint hiss from the horn dies away.'],
        ['Brine', 'Hello?'],
        ['Through the pipe', '…'],
        ['Brine', 'I don’t understand. She said “Oh, good.” I heard her.'],
      ]);
    },
    { y: top, name: 'Needle', yaw: PI, red: true, condition: () => !r.s.stylus },
  );
  tablet(frame, 0, 0.316, 1.025, 'Emergency line', 2.211);
  r.action(x, 0.457, z + 1.272, 'Read the cutting date', () =>
    r.say([
      ['A narrow strip of copper', 'Cut by Fen for the new speaking tubes, in her eleventh week.'],
      ['An inscription', 'Wind the spring, lower the needle and pull out the safety brake. Reverse for silence.'],
    ]),
  );
}
const grooves = (s) => (s.spool ? s.spool.toString(2).slice(1) : '');
const response = (code) =>
  code
    .split('')
    .map((bit) => (bit === '1' ? 'a squeak' : 'a meow'))
    .join(', then ');
function answer(r) {
  const code = grooves(r.s);
  if (!r.s.stylus)
    return r.say([
      ['Three scratches', 'Is anybody up there?'],
      ['Three scratches', 'Is anybody up there?'],
      ['Brine', 'It’s never even a fraction of a second late.'],
    ]);
  if (!r.s.live && !code)
    return r.say([
      ['Brine', 'If we called into the trumpet, could we ask her how it sounded at the other end?'],
      ['You', 'There’s two of us.'],
      ['Brine', 'There are three of you if you count properly.'],
    ]);
  if (r.s.live)
    return r.say(
      r.s.safe ? [['The pipe', 'Silence. Wonderful silence.']] : [['Fen', 'Still here. Still wearing my scarf.']],
    );
  r.mark('live', [
    ['You', 'What did you just hear?'],
    ['A long pause', 'Someone turns a page.'],
    ['A voice', 'I heard ' + response(code) + '. Was that supposed to mean something?'],
    ['Brine', 'Fen!'],
    ['Fen', 'Oh, good.'],
    ['Brine', 'You see? Exactly like that.'],
    [
      'Fen',
      'The water’s up to the bottom shelf. I can float the paper on the table but I can’t keep it level by myself.',
    ],
    ['You', 'Was that your voice on the cylinder?'],
    ['Fen', 'Yes. I recorded it when I was eleven weeks old.'],
    ['Fen', 'I’ve been listening to her all night.'],
    ['Brine', 'I’ll find Vale. Meet us at Despatch, through the east arch.'],
  ]);
}
export function recordRoom(r) {
  cylinderRoom(r);
  const g = r.fixed;
  const x = 0.349,
    z = 3.714;
  const mount = at(x, 0, z, PI, g);
  box(mount, 2.284, 0.523, 0.817, trim(), 0, 0, 0);
  box(mount, 2.322, 0.079, 0.889, oak(), 0, 0.517, 0);
  for (let i = -5; i < 6; i++) box(mount, 0.08, 0.306, 0.042, brass(), i * 0.18, 0.141, 0.414);
  post(mount, 0, 0, 0.593, 0.529, 0.178, copper());
  trumpet(mount, 0, 1.098, 0, 1.127);
  tube(mount, [0, 0.184, 0], [0, 0.184, -1.992], 0.112);
  r.block(x, z, 2.322, 0.889, 0.603);
  r.block(x, z, 0.541, 0.397, 1.476, 0.597);
  r.light(x, 1.605, z - 0.765, 0xffc875, 6.97, 5.032);
  const a = at(x, 0, z, PI, r.live);
  const indicators = [];
  for (let i = 0; i < 3; i++) {
    const u = (i - 1) * 0.413;
    disc(mount, u, 0.295, 0.461, 0.098, 0.024, iron());
    indicators.push(disc(a, u, 0.298, 0.473, 0.072, 0.016, iron()));
  }
  r.animate(() => {
    const code = grooves(r.s);
    for (let i = 0; i < 3; i++)
      indicators[i].material = i < code.length ? luminous(code[i] === '1' ? 0x55e6e7 : 0xf6ac64, 0.896) : iron();
  });
  r.call(
    x,
    0.58,
    z - 0.469,
    () => {
      if (r.s.live) return;
      if (!r.s.stylus) return r.toast('Three scratches', '“Is anybody up there?”');
      const next = (r.s.spool || 1) * 2 + (r.p.form === 'rat' ? 1 : 0);
      r.s.spool = next > 15 ? 8 + (next & 7) : next;
      r.save();
      if (next >= 8) answer(r);
      else r.toast('A sound down the wire', response(grooves(r.s)));
    },
    { radius: 1.662, lip: 0.683 },
  );
  r.action(
    x,
    0.566,
    z - 0.482,
    () =>
      !r.s.stylus
        ? 'Listen to the line'
        : !r.s.live && grooves(r.s)
          ? 'Ask what came through'
          : 'Listen down the pipe',
    () => answer(r),
    { radius: 1.436, lip: 0.492 },
  );
  const brine = character(r.live, 'Brine', [2.64, 2.08, 1.553], 1.91, x + 1.673, 0.021, z - 0.873);
  r.animate((dt, t) => brine.pose(dt, t, r.px, r.pz, !r.s.live));
  r.action(
    x + 1.672,
    0.153,
    z - 0.86,
    () => (r.s.live ? null : 'Talk to Brine'),
    () =>
      r.say(
        r.s.stylus
          ? [
              [
                'Brine',
                'Let’s ask a question we could change the answer to. I want it to be very hard to get right by accident.',
              ],
            ]
          : [
              ['Brine', 'He says I want to believe she’s alive. I do. I also want to believe I can fly.'],
              ['Brine', 'I’ve been very careful about balconies.'],
            ],
      ),
  );
  rug(g, x, z - 0.718, 5.326, 2.637, 1);
  for (const side of [-1, 1]) {
    const shelf = rack(g, 3.827 * side, 5.064, 2.219, 2.499, 0.629, PI);
    r.block(3.827 * side, 5.064, 2.219, 0.628, 2.492);
    for (let i = 0; i < 17; i++) {
      const u = ((i % 5) - 2) * 0.398,
        v = 0.118 + Math.floor(i / 5) * 0.417;
      cyl(shelf, 0.11, 0.11, 0.299, i % 3 === 0 ? brass() : copper(), u, v, 0);
      cyl(shelf, 0.111, 0.111, 0.036, iron(), u, v + 0.268, 0);
    }
    lantern(g, 3.827 * side, 2.502, 5.064, 1);
  }
}
function review(r) {
  const s = r.s;
  if (!s.live)
    return r.say([
      [
        'Brine, through the pipe',
        'Vale won’t authorize another trip. He still thinks that’s a cylinder we’re hearing.',
      ],
    ]);
  if (!s.sun || !s.tare)
    return r.say([
      ['Vale', 'I put my hand on the horn when you called. You can feel the paper moving when she speaks.'],
      [
        'Vale',
        !s.sun
          ? 'There’s no light from the west wing in the lift shaft. We can’t see where to stop.'
          : 'The Weigh House gate is still shut. The freight cage is hanging in the balance.',
      ],
    ]);
  if (s.opened) return r.say([['A notice', 'The brake is automatic again. Please keep tails clear.']]);
  if (s.descent)
    return r.say([[s.bet === 2 ? 'Brine' : 'Vale', 'Take the south cage down. I’ll operate the stop here.']]);
  const bet = [
    'I said the voice was on the cylinder. I was right just far enough to do a great deal of harm.',
    'We both expected silence. So much for two independent opinions.',
    'You thought she was on the line. I had the date of the recording, a ticket count and absolutely no idea.',
    'You allowed for a recording and a caller. I should like to steal the trick of suspecting two things at once.',
  ][s.wager];
  r.say(
    [
      ['Vale', bet],
      ['You', 'Your ticket count was right.'],
      [
        'Vale',
        'A ticket admits a guest. Fen and her mother helped build the printworks. They didn’t have tickets.',
      ],
      ['Brine', 'And you?'],
      ['Vale', 'I’ve lived here all my life.'],
      ['Vale', 'Oh.'],
      ['Vale', 'I counted the guests out, and I flooded the works to spare the garden.'],
      ['Brine', 'You promised you’d come down.'],
      ['Vale', 'I will. I have just the one rule left for the lift. Someone has to mind the brake.'],
    ],
    () =>
      r.ask(
        'Brine',
        'Who should stay and run the cage?',
        [
          ['v', 'Vale stays here with the brake.'],
          ['b', 'Brine stays. Vale comes down with me.'],
        ],
        (choice) => {
          r.s.bet = choice === 'v' ? 1 : 2;
          r.mark('descent', [
            ['Vale', 'The first landing is the old reservoir. We must get the water back under the stone.'],
            ['Brine', 'See you on the other side.'],
          ]);
        },
      ),
  );
}
export function despatch(r, go) {
  const g = r.fixed;
  const desk = counter(r, 0, 0.422, 3.627, 0.604, 1.05, PI);
  tablet(desk, 0, 0.284, 0.541, 'Despatch', 1.609);
  sprig(desk, 'reading', 0.131, 0.608, 0, 0.363);
  lantern(desk, -1.529, 0.61, -0.165, 0.763);
  lantern(desk, 1.529, 0.61, -0.165, 0.763);
  const signals = [];
  for (const [i, [id, label]] of [
    ['sun', 'Roof'],
    ['tare', 'Scale'],
    ['live', 'Line'],
  ].entries()) {
    const u = (i - 1) * 1.145;
    const a = at(u, 0, 2.861, PI, g);
    post(a, 0, 0, 0, 1.981, 0.111, iron());
    r.block(u, 2.861, 0.187, 0.187, 1.938);
    disc(a, 0, 1.952, 0, 0.319, 0.16, brass());
    ring(a, 0, 1.952, 0.147, 0.27, 0.053, iron());
    textPlate(a, 0, 1.342, 0.109, label, 0.889, 0.207);
    const eye = disc(r.live, u, 1.952, 2.715, 0.242, 0.142, iron());
    signals.push({ id, eye });
  }
  const brine = character(r.live, 'Brine', [2.64, 2.08, 1.553], 1.851, 0.871, 0.609, 0.408);
  const vale = character(r.live, 'Vale', [2.41, 2.715, 3.062], 1.936, -0.811, 0.604, 0.376);
  r.animate((dt, t) => {
    for (const { id, eye } of signals)
      eye.material = r.s[id] ? luminous(0x66eacf, 1.077) : luminous(0xe3723c, 0.744);
    brine.pose(dt, t, r.px, r.pz, r.s.live && !r.s.opened && (!r.s.descent || r.s.bet === 2));
    vale.pose(dt, t, r.px, r.pz, r.s.live && !r.s.opened && (!r.s.descent || r.s.bet === 1));
  });
  r.action(
    0,
    0.786,
    0.051,
    () =>
      !r.s.live
        ? 'Listen at the desk'
        : r.s.opened
          ? 'Read a notice'
          : r.s.descent
            ? 'Talk to the operator'
            : 'Ask about the lift',
    () => review(r),
    { radius: 1.815, lip: 0.648 },
  );
  rug(g, 0, 0.457, 4.87, 3.514, 2);
  for (const s of [-1, 1]) {
    const a = at(s * 4.592, 0, 4.321, -s * PI * 0.697, g);
    sprig(a, 'bookcase', 0, 0, 0, 2.159);
    sprig(a, 'ivy', -0.343, 1.831, 0.263, 0.613);
    r.block(s * 4.592, 4.321, 1.461, 1.344, 2.227);
    vase(g, s * 3.214, 4.372, 1.582, 'fern');
    r.block(s * 3.214, 4.372, 0.469, 0.519, 0.538);
    const c = cabinet(g, s * 3.536, -4.919, 2.701, 0.869, 0.666);
    r.block(s * 3.536, -4.919, 2.701, 0.666, 0.869);
    for (let i = 0; i < 3; i++) scroll(c, -0.413 + i * 0.379, 0.877, 0.052, 0.114, 0.53);
    sprig(c, 'mug', s * 0.904, 0.864, 0, 0.131);
    lantern(c, -s * 1.147, 0.867, 0, 0.913);
    trumpet(c, 0, 1.793, -0.188, 0.481);
    post(c, 0, -0.213, 0.86, 0.902, 0.091, brass());
  }
  liftArt(g, 0, 5.614, PI, 'Waterworks');
  r.block(0, 5.543, 1.912, 0.436, 2.427);
  r.lift = [0, 5.214];
  r.action(
    0,
    0.486,
    5.161,
    () => (r.s.descent ? 'Ride to the waterworks' : 'Inspect the lift'),
    () => {
      if (!r.s.descent)
        return r.say([
          ['Brass label', 'Permission to descend from the desk at Despatch. Check all three signals.'],
        ]);
      go(1);
    },
  );
}

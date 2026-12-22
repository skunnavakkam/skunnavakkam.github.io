import {
  T,
  at,
  mesh,
  mat,
  flat,
  box,
  cyl,
  egg,
  disc,
  hoop,
  pin,
  tube,
  rod,
  above,
  plate,
  painted,
  plaque,
  brass,
  old,
  dark,
  steel,
  jade,
  bulb,
  cool,
  signal,
  walnut,
  wheel,
  shade,
  halo,
  weld,
} from './observatory-art.js';
import { anchors, tau, wrap } from './observatory-plan.js';
import { desk } from './observatory-house.js';
import { ids } from './observatory-book.js';
import { eclipse, radii } from './observatory-mechanics.js';
const { PI, sin, cos } = Math;
function smoothAngle(previous, target, dt, reset) {
  if (reset) return target;
  return previous + wrap(target - previous) * (1 - Math.exp(-dt * 7.76));
}
function dial(key, dark, accent, controls = false) {
  return painted(
    'quadrant' + key,
    768,
    768,
    (c, w, h) => {
      c.translate(w / 2, h / 2);
      c.fillStyle = dark;
      c.beginPath();
      c.arc(0, 0, 384, 0, tau);
      c.fill();
      for (const [r, color, weight] of [
        [370, accent, 2],
        [353, accent, 4],
        [288, '#fff7d6', 2],
        [267, '#8ddedf', 2],
        [162, '#ffb46b', 2],
        [76, accent, 2],
      ]) {
        c.strokeStyle = color;
        c.lineWidth = weight;
        c.beginPath();
        c.arc(0, 0, r, 0, tau);
        c.stroke();
      }
      c.fillStyle = accent;
      for (let i = 0; i < 60; i++) {
        const b = (i * tau) / 60;
        c.save();
        c.rotate(b);
        c.fillRect(i % 5 ? -0.76 : -2.6, -352, i % 5 ? 1.52 : 5.2, i % 5 ? 9.73 : 16.4);
        if (i % 5 === 0) {
          c.fillRect(-2.21, -275, 4.42, 14);
          c.fillRect(-2.21, -168, 4.42, 11);
          const color = i === 30 ? '#ffdfa0' : accent;
          c.fillStyle = color;
          c.translate(0, -311);
          c.rotate(-b);
          c.font = 'bold 36px Georgia';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(String(i === 0 ? 12 : i / 5), 0, 0);
        }
        c.restore();
      }
      for (let i = 0; i < (controls ? 1 : 2); i++) {
        c.lineWidth = i ? 4 : 9;
        c.strokeStyle = i ? '#ffcc8e' : '#090f23';
        c.beginPath();
        c.moveTo(0, 82);
        c.lineTo(0, 283);
        c.stroke();
      }
      if (controls) {
        c.strokeStyle = '#f4c06b';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(-42, -243);
        c.lineTo(0, -278);
        c.lineTo(42, -243);
        c.stroke();
      }
    },
    0.331,
    true,
  );
}
function starChart(g, x, y, z, w, h, yaw = 0) {
  const m = painted(
    'sky-chart',
    530,
    380,
    (c) => {
      c.fillStyle = '#172537';
      c.fillRect(0, 0, 530, 380);
      c.strokeStyle = '#9f784a';
      c.lineWidth = 3;
      c.strokeRect(8, 8, 514, 364);
      for (let i = 0; i < 12; i++) {
        c.strokeStyle = '#51848c';
        c.beginPath();
        c.arc(264, 187, 14 * (i + 1), 0, tau);
        c.stroke();
      }
      for (let i = 0; i < 30; i++) {
        const u = 17 + ((i * 37) % 481),
          v = 23 + ((i * 71) % 324);
        c.fillStyle = '#dbd5be';
        c.fillRect(u, v, 3, 3);
      }
      const points = [
        [73, 213],
        [199, 132],
        [260, 206],
        [374, 107],
        [443, 172],
      ];
      c.strokeStyle = '#d6bd84';
      c.lineWidth = 4;
      c.beginPath();
      for (const p of points) c.lineTo(...p);
      c.stroke();
      for (const p of points) {
        c.fillStyle = '#ffe6bf';
        c.beginPath();
        c.arc(...p, 8, 0, tau);
        c.fill();
      }
    },
    0.57,
  );
  plate(g, x, y, z, w, h, m, yaw);
}
function gearTrain(a) {
  const x = 13.305,
    z = 0;
  const g = at(x, 0, z, 0, a.fixed);
  shade(g, 0, 0.007, 0, 4.761, 4.761);
  for (const [r1, r2, y, h, tint] of [
    [1.18, 1.273, 0, 0.097, old()],
    [1.082, 1.156, 0.091, 0.339, steel()],
    [1.251, 1.086, 0.43, 0.106, old()],
    [1.322, 1.291, 0.535, 0.068, brass()],
    [1.262, 1.262, 0.603, 0.049, dark()],
  ]) {
    cyl(g, r1, r2, h, tint, 0, y, 0, 54);
  }
  above(g, 0, 0.654, 0, 2.464, 2.464, dial('passage', '#102d43', '#edd0a4'));
  for (let i = 0; i < 48; i++) {
    const arm = at(0, 0, 0, (i * tau) / 48, g);
    const tall = i % 4 === 0;
    box(arm, tall ? 0.057 : 0.023, tall ? 0.253 : 0.141, 0.078, tall ? brass() : jade(), 0, 0.162, 1.115);
    if (tall) cyl(arm, 0.022, 0.025, 0.024, old(), 0, 0.648, 1.208, 8);
  }
  cyl(g, 0.171, 0.212, 0.147, brass(), 0, 0.653, 0, 23);
  cyl(g, 0.085, 0.128, 0.243, old(), 0, 0.745, 0, 24);
  egg(g, 0, 1.045, 0, 0.118, 0.118, 0.118, bulb(), 16);
  halo(g, 0, 1.048, 0, 0.622, 0xffd598, 0.428);
  a.round(x, z, 1.258, 0.671);
  a.round(x, z, 0.22, 1.069);
  const pivots = [];
  for (let n = 0; n < 2; n++) {
    const r = radii[n],
      h = n ? 0.737 : 0.842;
    const arm = at(x, h, z, 0, a.live);
    const tone = n ? jade() : brass();
    rod(arm, [0, 0.016, 0.184], [0, 0.016, -r], n ? 0.041 : 0.027, tone, true);
    rod(arm, [0, 0, -r], [0, 1.021 - h, -r], 0.026, tone);
    egg(
      arm,
      0,
      1.046 - h,
      -r,
      n ? 0.132 : 0.083,
      n ? 0.132 : 0.083,
      n ? 0.132 : 0.083,
      n ? flat(0x4eabe1, { emissive: 0x198ad9, emissiveIntensity: 0.599 }) : signal(),
      18,
    );
    hoop(arm, 0, 1.045 - h, -r, n ? 0.134 : 0.087, 0.007, brass(), true);
    const tip = new T.ConeGeometry(0.047, 0.155, 4);
    const needle = mesh(arm, tip, tone, 0, 0.232, -r - 0.19);
    needle.rotation.x = -PI / 2;
    weld(arm);
    pivots.push(arm);
    const side = n ? 1 : -1;
    const crank = at(side * 1.375, 0, 0, (side * PI) / 2, g);
    box(crank, 0.564, 0.127, 0.288, steel(), 0, 0.447, 0);
    wheel(crank, 0, 0.586, 0.101, 0.163, 0, tone);
    disc(crank, 0, 0.583, 0.164, 0.03, 0.034, n ? cool() : signal());
    plaque(crank, n ? 'MOON' : 'FERRY', 0, 0.355, 0.055, 0.421, 0.121);
  }
  const lantern = egg(g, 0, 0.773, 1.218, 0.061, 0.061, 0.061, bulb());
  tube(g, [0, 0.642, 1.214], [0, 0.758, 1.218], 0.052, 0.049, old());
  wheel(g, 0, 0.533, 1.345, 0.129);
  const solar = halo(a.live, x, lantern.position.y, 1.277, 0.514, 0xffc04f, 0.642);
  a.lamp(x, 1.317, 0.216, 1.548, 3.292);
  a.animate((dt, t, start) => {
    for (const [i, arm] of pivots.entries())
      arm.rotation.y = smoothAngle(arm.rotation.y, (-tau * a.s.gear[i]) / 12, dt, start);
    solar.visible = eclipse(a.s.gear);
  });
}
function workshop(a) {
  const deskClock = desk(a, 12.393, -3.577, 2.181, 0.636, 0.673);
  box(deskClock, 0.855, 0.982, 0.231, walnut(), 0.082, 0.617, -0.163);
  disc(deskClock, 0.082, 1.138, 0.02, 0.395, 0.137, brass());
  const face = plate(deskClock, 0.082, 1.138, 0.091, 0.776, 0.776, dial('clock', '#243141', '#f6d89b', true));
  const hands = at(12.475, 1.138, -3.476, 0, a.live);
  box(hands, 0.023, 0.274, 0.017, brass(), 0, 0, 0);
  box(hands, 0.02, 0.112, 0.016, signal(), 0, -0.112, 0);
  a.animate((dt, t) => {
    hands.rotation.z = -t * 0.246;
  });
  face.castShadow = false;
  for (const x of [-0.781, 0.781]) {
    const reel = at(x, 0.769, 0.102, 0, deskClock);
    disc(reel, 0, 0, 0, 0.127, 0.199, steel());
    for (const z of [-1, 1]) disc(reel, 0, 0, z * 0.096, 0.145, 0.029, old());
  }
  const lamp = desk(a, 16.739, 3.687, 2.044, 0.655, 0.715, -PI / 2);
  for (const i of [-1, 0, 1]) {
    const tower = at(i * 0.553, 0.655, 0, 0, lamp);
    cyl(tower, 0.131, 0.173, 0.084, steel(), 0, 0, 0, 12);
    tube(tower, [0, 0.081, 0], [0, 0.381, 0], 0.061, 0.056, old());
    egg(tower, 0, 0.438, 0, 0.122, 0.164, 0.119, i === 0 ? bulb() : flat(0x838583));
    hoop(tower, 0, 0.422, 0, 0.128, 0.014, brass(), true);
  }
  const frame = desk(a, 16.773, -3.736, 1.943, 0.658, 0.744, -PI / 2);
  starChart(frame, 0, 1.243, 0.021, 1.396, 0.989);
  for (const s of [-1, 1]) {
    rod(frame, [s * 0.73, 0.602, -0.05], [s * 0.73, 1.79, -0.05], 0.033, old(), true);
  }
  const crate = desk(a, 9.939, 3.081, 1.571, 0.481, 0.892, PI);
  plaque(crate, 'MUSEUM', 0, 0.23, 0.403, 0.688, 0.157);
  for (const x of [-0.419, 0, 0.419]) {
    const slide = at(x, 0.461, 0.031, 0.23, crate);
    box(slide, 0.293, 0.24, 0.051, brass(), 0, 0, 0);
    box(slide, 0.232, 0.202, 0.059, dark(), 0, 0.016, 0);
    pin(slide, 0, 0.118, 0.034, 0.094, bulb());
  }
  const packed = at(9.91, 0.494, 3.073, 0, a.live);
  box(packed, 1.526, 0.373, 0.863, mat('cedar'), 0, 0, 0);
  for (const x of [-0.533, 0.533]) box(packed, 0.063, 0.423, 0.875, old(), x, -0.03, 0);
  a.animate(() => {
    packed.visible = a.s.inherit === 'museum';
  });
}
const keyline = () => flat(0xdfaf63, { emissive: 0xc27836, emissiveIntensity: 0.42 });
function cabin(a) {
  const g = a.fixed;
  for (const side of [-1, 1]) {
    const control = desk(a, side * 2.574, -9.863, 1.714, 0.629, 0.835);
    plaque(control, side < 0 ? 'CARRIAGE' : 'STARCUT', 0, 0.359, 0.409, 0.872, 0.182);
    const housing = at(0, 0.627, -0.041, 0, control);
    box(housing, 1.467, 0.066, 0.635, steel(), 0, 0, 0);
    if (side < 0) {
      for (let k = 0; k < 3; k++)
        rod(housing, [-0.642, 0.078 + 0.141 * k, 0.016], [0.642, 0.078 + 0.141 * k, 0.016], 0.014, brass());
      for (const x of [-0.687, 0.687]) {
        box(housing, 0.07, 0.485, 0.151, old(), x, 0.041, 0);
        wheel(housing, x, 0.25, 0.151, 0.162);
      }
      const mount = at(-2.574, 0.737, -9.895, 0, a.live);
      box(mount, 0.112, 0.311, 0.127, old(), 0, 0.011, 0);
      disc(mount, 0, 0.186, 0.072, 0.076, 0.051, signal());
      a.animate((dt, t) => {
        mount.position.x = -2.574 + 0.483 * sin(t * 0.585);
      });
    } else {
      const slip = at(0, 0.12, 0.001, 0, housing);
      slip.rotation.x = -0.268;
      box(slip, 1.134, 0.639, 0.079, brass(), 0, 0, 0);
      box(slip, 1.068, 0.578, 0.091, dark(), 0, 0.032, 0);
      for (let j = 0; j < 16; j++)
        pin(
          slip,
          ((j % 4) - 1.5) * 0.257,
          0.125 + Math.floor(j / 4) * 0.126,
          0.048,
          j % 3 === 0 ? 0.044 : 0.015,
          j % 2 ? cool() : bulb(),
        );
    }
  }
  for (const x of [-4.031, 4.034]) {
    const rack = at(x, 0, -10.238, (-Math.sign(x) * PI) / 2, g);
    box(rack, 3.099, 1.794, 0.366, walnut(), 0, 0, 0);
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 8; k++) {
        const u = (k - 3.5) * 0.374,
          y = j * 0.416 + 0.227;
        disc(rack, u, y, 0.291, 0.157, 0.32, steel(), 16);
        hoop(rack, u, y, 0.449, 0.152, 0.007, brass(), false, 16);
        disc(rack, u, y, 0.451, 0.058, 0.012, old(), 12);
        for (let i = 0; i < 4; i++)
          disc(rack, u + sin((i * PI) / 2) * 0.102, y + cos((i * PI) / 2) * 0.102, 0.451, 0.026, 0.006, dark(), 8);
      }
      box(rack, 3.133, 0.055, 0.698, walnut(), 0, j * 0.416, 0.111);
    }
    a.block(x, -10.238, 0.867, 3.125, 1.789);
  }
  const blind = at(0, 0, -11.68, 0, g);
  for (const s of [-1, 1]) {
    box(blind, 0.095, 0.621, 0.102, old(), s * 0.201, 0, 0);
  }
  plaque(blind, 'TIMING', 0, 0.49, 0.04, 0.501, 0.138);
}
function foley(a) {
  const [x, z] = anchors.pilot;
  const g = at(x, 0, z, Math.PI / 2, a.fixed);
  const wheelbase = at(x, 0, z, PI / 2, a.live);
  for (const [y, h, r, m] of [
    [0, 0.123, 0.768, old()],
    [0.121, 0.322, 0.664, steel()],
    [0.442, 0.077, 0.782, brass()],
    [0.518, 0.109, 0.763, dark()],
  ]) {
    cyl(g, r, r, h, m, 0, y, 0, 28);
  }
  for (let i = 0; i < 6; i++) {
    const tray = at(0, 0, 0, (i * PI) / 3, wheelbase);
    box(tray, 0.093, 0.023, 0.21, brass(), 0, 0.641, 0.572);
  }
  hoop(g, 0, 0.671, 0, 0.699, 0.026, brass(), true);
  const bell = at(0, 0.631, 0, -0.64, g);
  const start = [0, 0.029, 0],
    middle = [0, 0.451, -0.127],
    end = [0, 0.603, 0.211];
  tube(bell, start, middle, 0.054, 0.045, brass());
  tube(bell, middle, end, 0.047, 0.154, brass(), 24);
  tube(bell, end, [0, 0.729, 0.492], 0.154, 0.354, old(), 28);
  tube(bell, [0, 0.734, 0.497], [0, 0.742, 0.508], 0.333, 0.334, dark(), 28);
  const trim = hoop(bell, 0, 0.742, 0.511, 0.351, 0.022, brass(), false, 28);
  trim.rotation.x = -0.426;
  shade(g, 0, 0.009, 0, 2.948, 2.889);
  a.round(x, z, 0.741, 0.674);
  a.animate((dt, t) => {
    wheelbase.rotation.y = t * 0.206;
  });
  const items = ['horn', 'cloth', 'sea', 'gong'],
    labels = ['HORN', 'FLAG', 'TIDE', 'BELL'];
  for (const [i, k] of items.entries()) {
    const [x, z] = anchors[k],
      sign = Math.sign(z);
    const prop = desk(a, x, z + sign * 0.296, 1.765, 0.602, 0.667, sign > 0 ? PI : 0);
    plaque(prop, labels[i], 0, 0.351, 0.319, 0.723, 0.176);
    const top = at(0, 0.597, 0, 0, prop);
    const rotor = at(x, 0.663, z, sign > 0 ? PI : 0, a.live);
    const drum = at(0, 0, 0, 0, rotor);
    wheel(drum, 0, 0, 0.127, 0.117, 0, brass());
    for (let j = 0; j < 3; j++) {
      const tip = at(0, 0, 0, 0, drum);
      tip.rotation.z = (-tau * j) / 3;
      const paint = [keyline(), cool(), flat(0x6a453b)][j];
      box(tip, 0.062, 0.061, 0.056, paint, 0, 0.132, 0.081);
    }
    weld(drum);
    a.animate((dt, t, reset) => {
      drum.rotation.z = smoothAngle(drum.rotation.z, (a.s.brakes[i] * tau) / 3, dt, reset);
    });
    if (i === 0) {
      for (let j = 0; j < 3; j++) {
        const high = 0.399 + j * 0.168,
          u = (j - 1) * 0.421;
        tube(top, [u, 0, 0], [u, high, -0.228], 0.047, 0.04, old());
        tube(top, [u, high, -0.224], [u, high, 0.141], 0.041, 0.18, brass(), 16);
        disc(top, u, high, 0.143, 0.152, 0.037, dark());
      }
    } else if (i === 1) {
      for (const s of [-1, 1]) box(top, 0.08, 0.774, 0.11, old(), s * 0.652, 0, 0);
      rod(top, [-0.718, 0.738, 0], [0.718, 0.738, 0], 0.039, brass());
      for (let j = 0; j < 11; j++)
        cyl(
          top,
          0.076,
          0.069,
          0.526,
          mat('linen', j % 2 ? 0xba553d : 0xe59558),
          (j - 5) * 0.098,
          0.205,
          0.034 * sin(j),
          9,
        );
    } else if (i === 2) {
      for (let j = 0; j < 5; j++) {
        const y = 0.238 + j * 0.095;
        tube(top, [-0.64, y, 0], [0.648, y, 0], 0.061, 0.059, j % 2 ? jade() : steel());
        for (const x of [-0.581, 0.581]) tube(top, [x, y, 0], [x + 0.025, y, 0], 0.063, 0.063, brass());
      }
    } else {
      for (const s of [-1, 1]) rod(top, [s * 0.52, 0, 0], [s * 0.481, 1.07, 0], 0.047, old());
      rod(top, [-0.61, 1.038, 0], [0.611, 1.038, 0], 0.037, brass());
      disc(top, 0, 0.586, 0, 0.382, 0.062, old(), 32);
      hoop(top, 0, 0.581, 0.044, 0.345, 0.019, brass());
      egg(top, 0, 0.582, 0.034, 0.119, 0.117, 0.062, brass());
    }
  }
  const tape = at(-9.541, 0, 0, PI / 2, a.fixed);
  box(tape, 1.241, 0.611, 0.483, walnut(), 0, 0, 0);
  box(tape, 1.325, 0.063, 0.512, brass(), 0, 0.589, 0);
  plaque(tape, 'PLAYBACK', 0, 0.429, 0.273, 0.976, 0.181);
  a.block(-9.548, 0, 0.506, 1.281, 0.654);
}
function stageHardware(a) {
  const g = a.fixed;
  const mirror = at(6.931, 0, 2.817, -PI / 2, g);
  box(mirror, 0.533, 0.281, 0.478, steel(), 0, 0.016, 0);
  disc(mirror, 0, 0.148, 0.246, 0.075, 0.026, old());
  const pane = at(0, 0.278, 0.031, 0, mirror);
  pane.rotation.x = -0.722;
  box(pane, 0.428, 0.396, 0.045, brass(), 0, 0, 0);
  box(pane, 0.384, 0.341, 0.049, flat(0x6cb6ce, { metalness: 0.288, roughness: 0.168 }), 0, 0.025, 0);
  a.block(6.931, 2.817, 0.417, 0.511, 0.409);
  const [u, v] = anchors.light;
  box(g, 0.642, 0.156, 0.207, old(), u, 0.018, v);
  for (const side of [-1, 1]) {
    rod(g, [u + side * 0.231, 0.121, v], [u + side * 0.231, 0.19, v + 0.111], 0.026, brass());
  }
  const beacon = at(u, 0.134, v + 0.128, 0, a.live);
  egg(beacon, 0, 0, 0, 0.056, 0.056, 0.061, signal());
  halo(beacon, 0, 0, 0, 0.541, 0xff9f58, 0.661);
  a.animate(() => {
    beacon.visible = a.s.step < ids.morning && !!((a.props.trial ?? a.s.circuit) & 2);
  });
  for (const [id, side] of [
    ['bell', -1],
    ['curtain', 1],
  ]) {
    const [x, z] = anchors[id];
    const lever = at(x, 0, z, 0, g);
    cyl(lever, 0.144, 0.214, 0.418, dark(), 0, 0, 0, 16);
    box(lever, 0.31, 0.272, 0.27, steel(), 0, 0.418, 0);
    wheel(lever, 0, 0.553, 0.146, 0.111);
    plaque(lever, side === 1 ? 'PILOT' : 'BELL', 0, 0.271, 0.185, 0.354, 0.118);
    a.round(x, z, 0.17, 0.694);
  }
  // This fine thread runs the ACTUAL route, including its small pulleys.
  const path = [
    [0.918, 0.027, 0.549],
    [3.743, 0.032, 1.481],
    [4.929, 0.057, 3.132],
    [5.993, 0.044, 3.821],
    [6.883, 0.199, 2.739],
  ];
  for (let i = 0; i < path.length - 1; i++) {
    rod(g, path[i], path[i + 1], 0.0043, keyline());
    const [x, , z] = path[i];
    cyl(g, 0.038, 0.047, 0.057, brass(), x, 0, z, 12);
  }
  // A separate line leads right to C. The trolley touches it all the
  // way to the stop, from any of the three sight lines in this scene.
  const start = [4.929, 0.057, 3.132],
    end = [2.357, 0.057, 4.396];
  rod(g, start, end, 0.0028, keyline());
  cyl(g, 0.018, 0.027, 0.076, brass(), end[0], 0, end[2], 12);
  const boat = at(0, 0, 0, 0, a.live);
  const lip = signal(),
    metal = brass(),
    bulbs = bulb();
  egg(boat, 0, 0.037, 0, 0.039, 0.021, 0.108, steel());
  box(boat, 0.079, 0.005, 0.168, metal, 0, 0.049, 0);
  box(boat, 0.052, 0.034, 0.111, old(), 0, 0.054, -0.004);
  box(boat, 0.064, 0.006, 0.126, metal, 0, 0.088, -0.004);
  for (let j = 0; j < 4; j++) box(boat, 0.053, 0.018, 0.016, bulbs, 0, 0.064, (j - 1.5) * 0.025 - 0.004);
  for (const z of [-0.023, 0.019]) {
    cyl(boat, 0.007, 0.008, 0.023, lip, 0, 0.091, z, 9);
    cyl(boat, 0.009, 0.009, 0.005, metal, 0, 0.111, z, 9);
  }
  for (const side of [-1, 1])
    for (const k of [-1, 1]) {
      const wheel = disc(boat, side * 0.021, 0.019, k * 0.052, 0.016, 0.007, metal, 12);
      wheel.rotation.set(0, 0, PI / 2);
    }
  tube(boat, [0, 0.049, 0.073], [0, 0.117, 0.073], 0.0034, 0.0034, metal, 7);
  egg(boat, 0, 0.119, 0.073, 0.009, 0.011, 0.009, bulbs);
  halo(boat, 0, 0.113, 0.073, 0.231, 0xffb951, 0.538);
  shade(boat, 0, 0.002, 0, 0.201, 0.319);
  weld(boat);
  boat.visible = false;
  a.props.runBoat = (k) => {
    boat.visible = k !== null;
    if (k === null) return;
    const u = 0.048 + 0.886 * k;
    boat.position.set(start[0] + u * (end[0] - start[0]), 0.002, start[2] + u * (end[2] - start[2]));
    boat.rotation.y = Math.atan2(end[0] - start[0], end[2] - start[2]);
  };
  a.rest.push(() => a.props.runBoat(null));
}
export function machines(a) {
  gearTrain(a);
  workshop(a);
  cabin(a);
  foley(a);
  stageHardware(a);
}

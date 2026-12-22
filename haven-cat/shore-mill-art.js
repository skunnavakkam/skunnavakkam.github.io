// The speed recorder is drawn on the mill, at the same scale as the
// clock. During a run the pen follows the same spindle as the flyballs.
import {
  T,
  at,
  flat,
  mat,
  rod,
  box,
  cyl,
  ring,
  disc,
  egg,
  brass,
  iron,
  blue,
  red,
  cedar,
  paint,
  face,
  plaque,
  join,
  shade,
  timber,
  canvasTex,
  clamp,
} from './shore-art.js';
import { yard, green, sill, steel, wash } from './shore-mill.js';
import { bands, tags, length, tolerance, startTest } from './shore-governor.js';
const { PI, cos, sin } = Math;
export const deskX = 113.544,
  deskZ = -15.481;
const x = deskX,
  z = deskZ,
  h = yard;
export const rodX = (i) => x + (i - 2) * 0.861;
const oxford = '#264852',
  seal = '#9c4226',
  yam = '#b57837',
  pale = '#f4ddb1';
const w = 1160,
  d = 509,
  margin = 64;
const first = 131,
  dy = 208,
  barY = 268;
const span = (w - 2 * margin) / 3;
const inkY = (value) => clamp(barY + (1 - value) * dy, first + 3, 397);
function proofPaper(ctx, run, n) {
  const c = ctx;
  const line = (x, y, u, v, color = oxford, k = 3) => {
    c.lineWidth = k;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  };
  const write = (s, x, y, size, fill = oxford, max = w - 73, font = 'bold') => {
    c.font = font + ' ' + size + 'px Georgia,serif';
    c.textAlign = 'center';
    c.fillStyle = fill;
    c.fillText(s, x, y, max);
  };
  c.fillStyle = pale;
  c.fillRect(0, 0, w, d);
  c.lineWidth = 4;
  c.strokeStyle = yam;
  c.strokeRect(12, 10, w - 24, d - 20);
  c.lineWidth = 1;
  c.strokeRect(22, 19, w - 44, d - 38);
  write('T H E   S A L T   W O R K S', w / 2, 53, 24, seal);
  const end = startTest / length;
  const narrow = 2 * tolerance * dy;
  c.fillStyle = '#dfc994';
  c.fillRect(margin, first, w - margin * 2, 400 - first);
  for (let i = 0; i < 3; i++) {
    const v = margin + i * span;
    c.fillStyle = '#f9e4ba';
    c.fillRect(v + span * end, first, span * (1 - end), 400 - first);
  }
  c.fillStyle = '#9cbc8e';
  c.fillRect(margin, barY - narrow / 2, w - margin * 2, narrow);
  for (let i = 0; i < 3; i++) {
    const v = margin + i * span;
    c.fillStyle = '#35735b';
    c.fillRect(v + span * end, barY - narrow / 2, span * (1 - end), narrow);
    write(bands[i], v + span / 2, 108, 35);
    line(v, first, v, 400, '#7c6447', 3);
    c.setLineDash([7, 6]);
    line(v + span * end, first, v + span * end, 400, yam, 2);
    c.setLineDash([]);
  }
  line(w - margin, first, w - margin, 400, '#7c6447', 3);
  for (const y of [first, barY - dy * 0.419, barY, barY + dy * 0.419, 400])
    line(margin, y, w - margin, y, '#9f774f', 1.5);
  const old = run?.clock;
  if (!run) {
    write('MARK EACH WIND ON ITS LAST THIRD', w / 2, 464, 28, seal);
    return;
  }
  const { results, samples } = run;
  c.save();
  c.beginPath();
  c.rect(margin, first - 5, w - 2 * margin, 275);
  c.clip();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  for (const [color, thickness] of [
    ['#f8e0b3', 10],
    [old ? oxford : seal, 6],
  ]) {
    c.lineWidth = thickness;
    c.strokeStyle = color;
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = margin + ((w - 2 * margin) * i) / (samples.length - 1),
        v = inkY(samples[i].shaft);
      if (!i) c.moveTo(u, v);
      else c.lineTo(u, v);
    }
    c.stroke();
  }
  c.restore();
  const mark = margin + ((w - 2 * margin) * n) / (samples.length - 1);
  if (n !== samples.length - 1) {
    line(mark, first, mark, 400, oxford, 2);
    c.fillStyle = oxford;
    c.beginPath();
    c.arc(mark, inkY(samples[n].shaft), 8, 0, PI * 2);
    c.fill();
  }
  const notes = { pebbles: 'Coarse', powder: 'Powder', hunting: 'Uneven', fair: 'Table salt' };
  for (let i = 0; i < 3; i++) {
    const active = n + 1 > i * length;
    const ready = n + 1 >= (i + 1) * length;
    const name = ready ? notes[results[i].cause] : active ? 'Measuring' : '';
    write(
      name,
      margin + span * (i + 0.5),
      463,
      36,
      ready && results[i].cause !== 'fair' ? seal : oxford,
      span - 28,
      'italic bold',
    );
  }
}
function ink(a) {
  const paper = canvasTex(w, d, (c) => proofPaper(c, null));
  paper.wrapS = paper.wrapT = T.ClampToEdgeWrapping;
  const material = new T.MeshStandardMaterial({
    map: paper,
    emissive: 0xffffff,
    emissiveMap: paper,
    emissiveIntensity: 0.434,
    roughness: 0.928,
  });
  const c = paper.image.getContext('2d');
  const cx = -0.448;
  const panel = at(x + cx, h + 1.161, z - 0.111, 0, a.fixed);
  box(panel, 2.212, 1.074, 0.099, green(), 0, -0.543, 0);
  box(panel, 2.13, 0.992, 0.024, brass(), 0, -0.505, 0.057);
  for (const s of [-1, 1]) {
    const roll = at(0, s * 0.499, 0.056, 0, panel);
    disc(at(0, 0, 0.019, PI * 0.5, roll), 0, 0, 0, 0.053, 2.184, cedar(), 13);
    for (const u of [-1.077, 1.077]) {
      const end = at(u, 0, 0, PI * 0.5, roll);
      disc(end, 0, 0, 0, 0.071, 0.064, brass());
    }
  }
  face(a.live, x + cx, h + 1.149, z - 0.024, 2.029, 0.891, material);
  let result,
    count = -10;
  return (run, n, settings) => {
    if (run === result && n !== run?.samples.length - 1 && n < count + 5) return;
    if (run === result && n === count) return;
    proofPaper(c, run, n, settings);
    paper.needsUpdate = true;
    result = run;
    count = n;
  };
}
function apprentice(a) {
  const g = at(x - 1.884, h + 0.369, z, 0, a.live);
  const casework = at(0, 0, 0, 0, g);
  box(casework, 0.562, 1.11, 0.349, mat('oak', 0x875132), 0, 0, 0);
  box(casework, 0.617, 0.056, 0.419, sill(), 0, 1.081, 0);
  box(casework, 0.589, 0.064, 0.398, green(), 0, 0.038, 0);
  box(casework, 0.464, 0.44, 0.024, iron(), 0, 0.141, 0.178);
  for (const u of [-0.25, 0.25]) box(casework, 0.042, 1.07, 0.041, brass(), u, 0.041, 0.177);
  disc(casework, 0, 0.833, 0.19, 0.279, 0.084, brass(), 32);
  disc(casework, 0, 0.833, 0.246, 0.239, 0.051, iron(), 32);
  disc(casework, 0, 0.833, 0.281, 0.216, 0.051, wash(), 32);
  for (let i = 0; i < 30; i++) {
    const angled = at(0, 0.833, 0.314, 0, casework);
    angled.rotation.z = (i * PI) / 15;
    box(angled, i % 5 ? 0.008 : 0.014, i % 5 ? 0.021 : 0.033, 0.012, iron(), 0, 0.181, 0);
  }
  const image = paint(
    'pier-dial',
    384,
    144,
    (c, w, h) => {
      c.fillStyle = '#f5dfbb';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#4e928c';
      c.fillRect(0, 94, w, 50);
      c.strokeStyle = '#684637';
      c.lineWidth = 8;
      c.strokeRect(4, 4, w - 8, h - 8);
      c.beginPath();
      c.moveTo(19, 119);
      c.lineTo(364, 119);
      c.stroke();
      c.fillStyle = '#30746d';
      c.fillRect(118, 49, 147, 66);
      c.fillStyle = '#ad3925';
      c.beginPath();
      c.moveTo(83, 55);
      c.lineTo(195, 11);
      c.lineTo(295, 55);
      c.fill();
      for (let i = 0; i < 3; i++) {
        c.fillStyle = '#f0cd81';
        c.fillRect(127 + i * 49, 77, 31, 36);
      }
      c.fillStyle = '#493e27';
      c.font = 'bold 61px Georgia,serif';
      c.fillText('I', 49, 82);
      c.fillText('R', 296, 82);
    },
    0.356,
  );
  face(casework, 0, 0.928, 0.318, 0.169, 0.069, image);
  plaque(casework, 0, 0.103, 0.219, 0.421, 0.074, 'APRICOT PIER');
  join(casework);
  const hand = at(0, 0.836, 0.319, 0, g);
  box(hand, 0.011, 0.185, 0.011, red(), 0, -0.006, 0);
  disc(hand, 0, 0, 0.007, 0.022, 0.017, brass());
  const tic = at(0, 0.592, 0.221, 0, g);
  rod(tic, [0, 0.01, 0], [0, -0.328, 0], 0.009, brass());
  disc(tic, 0, -0.287, 0.021, 0.071, 0.032, brass());
  disc(tic, 0, -0.291, 0.047, 0.033, 0.019, cedar());
  join(tic);
  join(hand);
  return (t, here) => {
    g.visible = here;
    if (!here) return;
    tic.rotation.z = 0.366 * sin(t * 4.19);
    hand.rotation.z = -0.269 * t;
  };
}
function rotor(a) {
  const px = x + 0.967;
  const body = at(px, h + 0.377, z - 0.091, 0, a.fixed);
  cyl(body, 0.196, 0.219, 0.177, green(), 0, 0, 0, 16);
  for (const y of [0.036, 0.183]) {
    cyl(body, 0.187, 0.198, 0.038, brass(), 0, y, 0, 16);
  }
  const governor = at(px, h + 0.596, z - 0.091, 0, a.live);
  const top = at(0, 0, 0, 0, governor);
  cyl(top, 0.019, 0.023, 0.808, steel(), 0, 0, 0);
  cyl(top, 0.082, 0.072, 0.044, brass(), 0, 0.71, 0);
  cyl(top, 0.039, 0.044, 0.102, cedar(), 0, 0.754, 0);
  disc(top, 0, 0.731, 0, 0.037, 0.166, iron());
  join(top);
  const link = at(0, 0, 0, 0, governor);
  cyl(link, 0.065, 0.054, 0.106, brass(), 0, -0.053, 0);
  ring(link, 0, 0.038, 0, 0.068, 0.011, iron(), true);
  ring(link, 0, -0.027, 0, 0.058, 0.011, blue(), true);
  join(link);
  const arms = [];
  for (const side of [-1, 1]) {
    const p = at(0, 0.731, 0, 0, governor);
    const q = at(0, 0, 0, 0, link);
    box(p, 0.024, 0.36, 0.029, brass(), 0, -0.36, 0);
    egg(p, 0, -0.36, 0, 0.064, 0.067, 0.064, brass(), 16);
    ring(p, 0, -0.36, 0, 0.061, 0.005, iron(), true);
    box(q, 0.022, 0.36, 0.022, steel(), 0, 0, 0);
    join(p);
    arms.push([p, q, side]);
  }
  const aperture = at(0, 0, 0, 0, body);
  for (const u of [-0.282, 0.282]) {
    box(aperture, 0.044, 1.216, 0.043, steel(), u, 0, -0.189);
    cyl(aperture, 0.046, 0.056, 0.091, brass(), u, 1.183, -0.189);
  }
  box(aperture, 0.649, 0.059, 0.094, sill(), 0, 1.144, -0.189);
  plaque(aperture, 0, 1.089, -0.137, 0.51, 0.132, 'THE SPARE');
  const pedal = at(px - 0.277, h + 0.614, z + 0.095, 0, a.live);
  rod(pedal, [0, 0, 0], [0, 0.393, 0], 0.013, brass());
  egg(pedal, 0, 0.393, 0, 0.033, 0.031, 0.031, red());
  join(pedal);
  return (q, angle, ready) => {
    governor.visible = ready;
    if (!ready) return;
    const tilt = clamp(0.244 + q.balls * 0.519, 0.181, 1.334);
    link.position.y = 0.731 - 0.72 * cos(tilt);
    for (const [p, r, side] of arms) {
      p.rotation.z = side * tilt;
      r.rotation.z = -side * tilt;
    }
    governor.rotation.y = angle;
    pedal.rotation.z = -q.brake * 0.58;
  };
}
function fan(a) {
  const px = x + 1.793,
    py = h + 1.074;
  const stand = at(px, h + 0.348, z - 0.041, 0, a.fixed);
  box(stand, 0.19, 0.773, 0.191, green(), 0, 0, 0);
  disc(stand, 0, 0.723, -0.082, 0.131, 0.292, steel());
  disc(stand, 0, 0.722, 0.118, 0.083, 0.229, brass());
  ring(stand, 0, 0.722, 0.237, 0.431, 0.016, brass(), false, 35);
  ring(stand, 0, 0.722, 0.264, 0.373, 0.008, brass(), false, 35);
  for (let j = 0; j < 5; j++) {
    const p = at(0, 0.722, 0.247, 0, stand);
    p.rotation.z = j * PI * 0.4;
    box(p, 0.011, 0.399, 0.014, steel(), 0, 0.03, 0);
  }
  const rotor = at(px, py, z + 0.119, 0, a.live);
  for (let i = 0; i < 5; i++) {
    const b = at(0, 0, 0, 0, rotor);
    b.rotation.z = (i * 2 * PI) / 5;
    const m = egg(b, 0.027, 0.21, 0, 0.098, 0.18, 0.023, i % 2 ? red() : wash());
    m.rotation.z = 0.354;
    m.rotation.y = 0.176;
  }
  disc(rotor, 0, 0, 0.038, 0.081, 0.127, brass());
  join(rotor);
  return (angle) => {
    rotor.rotation.z = angle;
  };
}
function belt(g) {
  const base = at(0, 0.046, 0, 0, g);
  for (const u of [-0.151, 0.151]) {
    disc(base, u, 0.055, 0, 0.067, 0.077, iron());
    disc(base, u, 0.055, 0.051, 0.043, 0.033, brass());
  }
  const routes = [0, 1].map((i) => {
    const b = at(0, 0.052, 0.041, 0, base);
    for (const s of [-1, 1])
      rod(b, [-0.149, 0.063 * s, 0], [0.149, (i ? -0.063 : 0.063) * s, 0], 0.011, flat(0xf8e2b0));
    join(b);
    return b;
  });
  return (k) => {
    routes[0].visible = k === 0;
    routes[1].visible = k === 1;
  };
}
function lever(g) {
  const arm = at(-0.176, 0.049, 0, 0, g);
  box(arm, 0.382, 0.043, 0.054, iron(), 0.183, 0.034, 0);
  for (let j = 0; j < 3; j++) disc(arm, 0.085 + j * 0.132, 0.061, 0.023, 0.021, 0.031, brass());
  const slider = at(0.085, 0.061, 0.071, 0, arm);
  disc(slider, 0, 0, 0, 0.047, 0.07, red());
  return (k) => {
    slider.position.x = 0.085 + 0.132 * k;
  };
}
function oil(g) {
  const set = [];
  for (let i = 0; i < 3; i++) {
    const q = at((i - 1) * 0.117, 0.041, 0, 0, g);
    const m = flat([0x57767c, 0xc39138, 0x572d23][i]);
    cyl(q, 0.04, 0.052, 0.098, m, 0, 0, 0);
    cyl(q, 0.023, 0.044, 0.017, m, 0, 0.096, 0);
    cyl(q, 0.019, 0.018, 0.026, brass(), 0, 0.113, 0);
    ring(q, 0, 0.028, 0, 0.046, 0.007, brass(), true);
    join(q);
    set.push(q);
  }
  return (k) => set.forEach((q, i) => (q.position.y = i === k ? 0.089 : 0.013));
}
function spring(g) {
  box(g, 0.366, 0.024, 0.121, steel(), 0, 0.033, 0);
  const l = at(0, 0.067, 0, 0, g);
  for (let i = 0; i < 5; i++) ring(l, 0, 0.017 + i * 0.027, 0, 0.071, 0.008, brass(), true, 15);
  cyl(l, 0.099, 0.093, 0.018, red(), 0, 0.142, 0);
  join(l);
  return (k) => (l.scale.y = [1.19, 0.48, 0.877][k]);
}
export const controls = ['Belt', 'Reach', 'Oil', 'Spring', 'Fan'];
function interfaceRod(a, i) {
  const u = rodX(i),
    v = z + 0.378;
  const mount = at(u, h, v, 0, a.fixed);
  box(mount, 0.612, 0.327, 0.291, green(), 0, 0.023, 0);
  box(mount, 0.66, 0.043, 0.324, cedar(), 0, 0.321, 0);
  for (const x of [-0.271, 0.271]) box(mount, 0.034, 0.306, 0.309, brass(), x, 0.016, 0);
  plaque(mount, 0, 0.114, 0.164, 0.428, 0.101, controls[i], 0, '#653b26');
  const wheel = at(u, h + 0.363, v, 0, a.live);
  if (i === 4) {
    box(mount, 0.294, 0.131, 0.184, green(), 0, 0.339, 0);
    disc(mount, 0, 0.463, 0.073, 0.069, 0.066, red());
    plaque(mount, 0, 0.24, 0.164, 0.371, 0.102, 'RUN');
    return () => {};
  }
  const change = [belt, lever, oil, spring][i](wheel);
  const labels = tags[i].map((s) => plaque(wheel, 0, -0.116, 0.164, 0.528, 0.129, s, 0, '#ede0bc', '#274748'));
  return (value) => {
    change(value);
    for (let j = 0; j < labels.length; j++) labels[j].visible = j === value;
  };
}
function housing(a) {
  const g = at(x, h, z, 0, a.fixed);
  box(g, 4.61, 0.114, 0.749, cedar(0xb47741), 0, 0.264, -0.016);
  for (let i = 0; i < 5; i++) {
    box(g, 0.109, 0.313, 0.675, timber(), 1.089 * (i - 2), 0, -0.022);
    box(g, 0.14, 0.061, 0.661, brass(), 1.089 * (i - 2), 0, -0.022);
  }
  box(g, 4.586, 0.172, 0.085, steel(), 0, 0.087, -0.234);
  for (const u of [-2.256, -1.519, 0.636, 2.182]) {
    box(g, 0.084, 1.819, 0.097, green(), u, 0, -0.276);
    cyl(g, 0.058, 0.057, 0.096, brass(), u, 1.877, -0.276, 11);
  }
  box(g, 4.74, 0.104, 0.312, sill(), 0, 1.732, -0.208);
  box(g, 4.723, 0.062, 0.334, brass(), 0, 1.851, -0.201);
  a.lamp(x + 1.339, h + 1.167, z + 0.649, 0xffd395, 0.423, 2.248);
  a.lamp(x - 1.777, h + 1.334, z + 0.651, 0xffd395, 0.254, 1.432);
  const lamp = flat(0xffd275, { emissive: 0xffb54c, emissiveIntensity: 0.561 });
  for (const u of [-2.156, -1.723, 1.148, 1.582, 1.983]) {
    egg(g, u, 1.706, -0.165, 0.033, 0.033, 0.028, lamp);
  }
  plaque(g, -0.338, 1.793, -0.045, 2.281, 0.127, 'SPEED  RECORDER', 0, '#224438');
  shade(g, 0, 0.007, 0.041, 5.582, 1.371);
  a.block(x, z, 4.648, 1.084, h + 0.395, h);
  a.block(x, z - 0.214, 4.598, 0.331, h + 1.883, h + 0.412);
}
export function instruments(a) {
  housing(a);
  const hands = apprentice(a),
    pen = ink(a),
    model = rotor(a),
    wind = fan(a);
  const selectors = controls.map((_, i) => interfaceRod(a, i));
  let angular = 0,
    vanes = 0,
    settings = '';
  return (dt, t, run, j, power, spinning, reset) => {
    const { s } = a;
    if (reset) settings = '';
    if (settings !== s.settings.join()) {
      settings = s.settings.join();
      selectors.forEach((f, i) => f(s.settings[i]));
    }
    if (run) pen(run, j, s.settings);
    else pen(null, 0, null);
    const q = run ? run.samples[j] : { shaft: 1, brake: 0.56, balls: 1 };
    if (spinning || s.mill === 6) {
      angular += dt * q.shaft * 6.62;
      vanes += dt * power * 3.52;
    } else if (s.mill <= 4) angular += dt * 0.16;
    const r = spinning || s.mill === 6 ? q : { ...q, balls: 0.047 };
    model(r, angular, s.mill >= 4);
    wind(vanes);
    hands(t, s.mill < 6);
  };
}

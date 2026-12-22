// The family’s portable dictionary. Six wax rollers share a soundbox.
// The horn, engraved lids, rocker keys and spring all fit the same case.
import { T, flat, mat, box, cyl, at, mesh, rod, turned, placard, serif, sans, badge } from './street-craft.js';
import { arc, cushion } from './details.js';
import { sfx } from './engine.js';
import { dialog } from './hud.js';
const { PI, sin, cos } = Math;
const labels = ['YES', 'NO', 'I', 'CAN’T', 'GET OUT', 'YOU'];
function enamel(t, i) {
  return placard(144, 116, (c, w, h) => {
    c.fillStyle = i < 2 ? '#1b4944' : '#f4dec0';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b9894e';
    c.lineWidth = 3;
    c.strokeRect(4, 4, w - 8, h - 8);
    const ink = i < 2 ? '#ffe9b0' : '#622d1d';
    serif(c, t, w * 0.5, 49, 46, w * 0.86, ink);
    for (let k = 0; k <= i; k++) {
      c.beginPath();
      c.arc(72 + (k - i * 0.5) * 16, 88, 5.5, 0, 2 * PI);
      c.fillStyle = ink;
      c.fill();
    }
  });
}
export function talkingCase(g) {
  const brass = flat(0xe2a849, { metalness: 0.49, roughness: 0.398 });
  const dark = flat(0x2a211a),
    wood = mat('cedar', 0x813c23),
    band = mat('sail', 0x863522),
    cream = flat(0xf2d7a3);
  const steel = flat(0xaccac1, { metalness: 0.53, roughness: 0.352 });
  const lining = mat('linen', 0x185350);
  const w = 0.479;
  const body = at(0, 0.006, 0, 0, g);
  cushion(body, 0, 0.032, 0, w, 0.066, 0.297, wood, 0.015);
  box(body, w - 0.02, 0.006, 0.283, lining, 0, 0.064, 0);
  const lid = at(0, 0.062, -0.14, 0, body);
  lid.rotation.x = -0.273;
  cushion(lid, 0, 0.128, 0, w, 0.266, 0.025, wood, 0.014);
  box(lid, w - 0.019, 0.244, 0.013, lining, 0, 0.006, 0.009);
  const card = placard(576, 256, (ctx, w, h) => {
    ctx.fillStyle = '#edce98';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8b5e2d';
    ctx.lineWidth = 3;
    ctx.strokeRect(9, 9, w - 18, h - 18);
    sans(ctx, 'A L D E R     &     A L D E R', w / 2, 47, 26, w - 50, '#833c2c');
    serif(ctx, 'Pocket Dictionary', w * 0.5, 119, 72, w - 49, '#3c2b27', 'italic bold');
    ctx.beginPath();
    ctx.moveTo(73, 172);
    ctx.lineTo(w - 73, 172);
    ctx.stroke();
    serif(ctx, 'FOR A FRIEND     ✦     No.  6', w / 2, 206, 31, w - 90, '#833b2c');
  });
  badge(lid, -0.048, 0.184, 0.017, 0.272, 0.121, card);
  for (const x of [-0.206, 0.206]) {
    box(lid, 0.036, 0.246, 0.006, band, x, 0.006, 0.018);
    box(body, 0.053, 0.037, 0.01, brass, x, 0.031, 0.147);
    box(body, 0.026, 0.027, 0.012, band, x, 0.039, 0.153);
    rod(body, [x, 0.073, -0.129], [x, 0.142, -0.146], 0.004, steel);
    rod(body, [x, 0.073, -0.038], [x, 0.211, -0.163], 0.0027, brass);
    for (const z of [-0.107, 0.116]) cyl(body, 0.019, 0.017, 0.011, dark, x, -0.007, z, 10);
  }
  const name = (i) => (i - 2.5) * 0.063;
  const axles = [],
    levers = [],
    indicators = [];
  rod(body, [-0.214, 0.123, -0.061], [0.212, 0.123, -0.061], 0.0065, brass);
  for (let i = 0; i < 6; i++) {
    const x = name(i);
    const reel = at(x, 0.123, -0.061, 0, body);
    axles.push(reel);
    const wax = flat([0xa1622e, 0x834723, 0x7f512c][i % 3], { roughness: 0.39 });
    for (let k = -1; k <= 1; k++) {
      const spool = mesh(
        reel,
        new T.CylinderGeometry(k ? 0.038 : 0.034, k ? 0.038 : 0.034, k ? 0.004 : 0.049, 20),
        k ? brass : wax,
        0.026 * k,
        0,
        0,
      );
      spool.rotation.z = PI / 2;
    }
    for (let n = 0; n < 8; n++) {
      const ring = mesh(reel, new T.TorusGeometry(0.0341, 0.0007, 3, 16), dark, (n - 3.5) * 0.0058, 0, 0);
      ring.rotation.y = PI / 2;
    }
    box(reel, 0.012, 0.004, 0.009, cream, x * 0.011, 0.031, 0.014);
    const lever = at(x, 0.099, 0.016, 0, body);
    levers.push(lever);
    rod(lever, [0, 0, -0.02], [0, 0, 0.112], 0.006, brass);
    rod(lever, [0, 0, -0.02], [0, 0.045, -0.053], 0.0027, steel);
    const lamp = flat(0xa02f19, { emissive: 0xff8120, emissiveIntensity: 0 });
    cyl(lever, 0.008, 0.011, 0.008, lamp, 0, 0.004, 0.021, 11);
    indicators.push(lamp);
    cushion(lever, 0, 0.001, 0.084, 0.055, 0.019, 0.065, dark, 0.004);
    badge(lever, 0, 0.011, 0.086, 0.052, 0.05, enamel(labels[i], i)).rotation.x = -PI / 2;
  }
  arc(
    body,
    [
      [0.036, 0.152, -0.124],
      [0.132, 0.182, -0.093],
      [0.156, 0.191, -0.091],
      [0.157, 0.231, -0.085],
    ],
    0.009,
    brass,
  );
  const speaker = at(0.159, 0.211, -0.086, 0.41, body);
  speaker.rotation.x = 0.906;
  const metal = flat(0xffca63, { metalness: 0.528, roughness: 0.385, side: T.DoubleSide });
  turned(
    speaker,
    0,
    0,
    0,
    [
      [0.011, 0],
      [0.015, 0.028],
      [0.02, 0.044],
      [0.035, 0.067],
      [0.05, 0.078],
      [0.076, 0.087],
      [0.078, 0.092],
      [0.073, 0.092],
      [0.043, 0.082],
      [0.022, 0.06],
      [0.012, 0.028],
    ],
    metal,
    16,
  );
  cyl(speaker, 0.019, 0.014, 0.009, dark, 0, 0.032, 0, 15);
  const rim = mesh(speaker, new T.TorusGeometry(0.076, 0.0035, 6, 24), brass, 0, 0.092, 0);
  rim.rotation.x = PI / 2;
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    rod(speaker, [0.024 * cos(a), 0.058, 0.024 * sin(a)], [0.077 * cos(a), 0.091, 0.077 * sin(a)], 0.0014, band);
  }
  let last = -1,
    drive = -1,
    life = 0;
  return (t, state, dt) => {
    const beat = dialog.open && !dialog.options ? dialog.index : -1;
    const line = dialog.lines?.[beat];
    const n =
      state?.cylinder ??
      (line?.[0] === 'Your voice' ? labels.indexOf(line[1].toUpperCase().replace(/[.!]/g, '')) : -1);
    if (n >= 0 && beat !== last) {
      life = 0.531;
      drive = n;
      sfx.cylinder(n);
    }
    last = beat;
    life = Math.max(0, life - dt);
    for (let i = 0; i < 6; i++) {
      const pressed = drive === i && life > 0;
      if (pressed) axles[i].rotation.x += dt * 14;
      const pulse = pressed ? Math.min(1, life * 9, (0.57 - life) * 11) : 0;
      levers[i].rotation.x = pulse * 0.146;
      indicators[i].emissiveIntensity = pulse * 1.49;
    }
  };
}
export const operator = (r, sequence = {}) => ({
  at: 'caseMic',
  prop: 'talkingCase',
  perform() {
    return { beat: r.beat, cylinder: sequence[r.beat] };
  },
});
// Kit's later cut runs for three beats. It has a spring and soundbox of
// its own, small enough to fit inside the tobacco tin.
export function lastWord(root) {
  const brass = flat(0xf4bd69, { roughness: 0.289, metalness: 0.398 });
  const horn = mat('cedar', 0x64402c),
    iron = flat(0x2b2525),
    teal = flat(0x1a5d59);
  const frame = at(0, 0.003, 0, 0, root);
  cushion(frame, 0, 0.019, 0, 0.293, 0.039, 0.183, teal, 0.012);
  box(frame, 0.241, 0.005, 0.144, horn, 0, 0.038, 0);
  for (const k of [-1, 1]) {
    box(frame, 0.022, 0.068, 0.109, brass, k * 0.099, 0.041, -0.024);
    box(frame, 0.029, 0.023, 0.127, teal, k * 0.099, 0.039, -0.024);
    rod(frame, [k * 0.097, 0.101, -0.024], [k * 0.123, 0.101, -0.024], 0.019, teal, 14);
  }
  const reel = at(0, 0.101, -0.024, 0, frame);
  rod(reel, [-0.151, 0, 0], [0.133, 0, 0], 0.009, brass);
  rod(reel, [-0.08, 0, 0], [0.08, 0, 0], 0.051, horn, 24);
  for (let i = -7; i <= 7; i++) {
    const ring = mesh(reel, new T.TorusGeometry(0.051, 0.00075, 4, 24), iron, i * 0.009, 0, 0);
    ring.rotation.y = PI / 2;
  }
  for (const k of [-1, 1]) rod(reel, [0.073 * k, 0, 0], [0.082 * k, 0, 0], 0.054, brass, 24);
  rod(reel, [-0.151, 0, 0], [-0.151, 0.048, 0], 0.008, brass);
  rod(reel, [-0.162, 0.048, 0], [-0.185, 0.048, 0], 0.012, teal);
  const slide = at(0, 0.042, 0.033, 0, frame);
  rod(slide, [-0.121, 0, 0], [0.121, 0, 0], 0.006, brass);
  const needle = at(-0.069, 0, 0, 0, slide);
  rod(needle, [0, 0, 0], [0, 0.086, 0.028], 0.007, teal);
  rod(needle, [0, 0.063, 0.02], [0, 0.064, -0.007], 0.002, iron);
  const cone = at(0, 0.096, 0.027, 0, needle);
  cone.rotation.x = 0.892;
  turned(
    cone,
    0,
    0,
    0,
    [
      [0.007, 0],
      [0.012, 0.017],
      [0.022, 0.029],
      [0.035, 0.036],
      [0.033, 0.039],
      [0.018, 0.031],
      [0.009, 0.019],
      [0.005, 0],
    ],
    brass,
    16,
  );
  cyl(cone, 0.01, 0.01, 0.002, iron, 0, 0.015, 0);
  const printed = placard(554, 81, (c, w, h) => {
    c.fillStyle = '#ffedbb';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#814523';
    c.lineWidth = 5;
    c.strokeRect(5, 5, w - 10, h - 10);
    serif(c, 'B R I A R     •     V I I', w / 2, 43, 53, w - 41, '#4a2a17');
  });
  badge(frame, 0, 0.021, 0.095, 0.218, 0.032, printed);
  let previous = '',
    travel = 0;
  return (t, state, dt) => {
    const line = dialog.open && dialog.lines?.[dialog.index];
    const cut = line?.[0] === 'Your voice' && line[1].includes('don’t know');
    const next = cut ? dialog.index : '';
    if (next !== previous && cut) {
      sfx.cylinder(6);
      travel = 1;
    }
    previous = next;
    if (travel > 0) {
      travel = Math.max(0, travel - dt * 1.254);
      reel.rotation.x = (1 - travel) * 4 * PI;
      needle.position.x = 0.069 - 0.138 * travel;
    } else needle.position.x = Math.max(-0.069, needle.position.x - dt * 0.431);
  };
}

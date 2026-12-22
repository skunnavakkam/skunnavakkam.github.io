// A hornworm with two colour forms, and a blue belly. Scale breaks up
// a silhouette even when the animal is resting against bark.
// https://ipm.ucanr.edu/home-and-landscape/sphinx-moths/
// https://www.openspace.org/where-to-go/nature/western-fence-lizard
import { THREE as T } from './engine.js';
import { group, skin, noise, sample, tau, ink, mark, gradient, stipple } from './fieldguide-studio.js';
const { sin, cos, pow, PI, max, min, abs } = Math;

const folds = 11;
function spots(dark) {
  return (c, w, h) => {
    const random = noise(4558);
    c.fillStyle = dark ? '#24232c' : '#99be37';
    c.fillRect(0, 0, w, h);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(w * 0.5, 0);
      c.scale(s, 1);
      c.fillStyle = gradient(
        c,
        0,
        0,
        w * 0.5,
        0,
        ...(dark
          ? ['#0c181f', '#3c4533', '#29231c', '#3e3a34', '#161529']
          : ['#699f49', '#b6d634', '#689e42', '#a4cc42', '#d8dd7d']),
      );
      c.fillRect(0, 0, w * 0.5, h);
      for (const [u, line, tint] of [
        [0.007, 5, '#e4c741'],
        [0.139, 17, '#242323'],
        [0.144, 10, '#f4d354'],
        [0.259, 26, dark ? '#ffbf43' : '#d1e955'],
        [0.269, 6, '#f2eda3'],
      ]) {
        ink(c, tint, line, [u * w, 0], [u * w, h]);
      }
      for (let j = 0; j < folds; j++) {
        const y = ((j + 0.5) * h) / folds,
          x = w * 0.205,
          r = min(1, (j + 0.6) / 2, (folds - j) / 3);
        if (j > 0 && j < folds - 1) {
          ink(c, dark ? '#d6a134' : '#36512b', 11, [w * 0.114, y + 20], [w * 0.176, y + 4, w * 0.228, y - 8]);
          mark(c, '#1a1e24', x, y, 23 * r, 28 * r, -0.27);
          mark(c, '#ffdc66', x, y, 17 * r, 21 * r, -0.27);
          mark(c, dark ? '#f38b36' : '#ec6729', x, y, 12 * r, 17 * r, -0.27);
          mark(c, '#161a24', x + 2, y, 4.8 * r, 6.2 * r);
          mark(c, '#f1de95', w * 0.081, y - 3, 8 * r, 11 * r, -0.41);
        }
        ink(c, '#2f1b284a', 5, [0, y + 23], [w * 0.256, y + 38, w * 0.5, y + 24]);
        ink(c, '#1c263d45', 3, [0, y + 27], [w * 0.256, y + 42, w * 0.5, y + 28]);
      }
      for (let i = 0; i < 900; i++) {
        const x = random() * 0.47 * w;
        if (x < w * 0.127 || x > w * 0.296)
          mark(c, random() < 0.39 ? '#191a2b92' : '#fded88c9', x, h * random(), 1.2 + random() * 1.7);
      }
      c.restore();
    }
    stipple(c, w, h, 4200, 1.3);
  };
}
export function caterpillar(a, g, dark = false) {
  const skinColor = a.paint(dark ? 'pepper' : 'lime', spots(dark), 420, 644);
  const chin = dark ? 0xa55421 : 0x8a9946;
  const n = 20,
    m = folds * 7;
  const contour = [];
  for (let i = 0; i <= n; i++) contour.push([sin((i / n - 0.5) * tau), cos((i / n - 0.5) * tau)]);
  const rows = Array.from({ length: m + 1 }, (_, j) => {
    const f = j / m;
    const u = sample(
      [
        [0, 0.002],
        [0.09, 0.015],
        [0.24, 0.0167],
        [0.51, 0.018],
        [0.74, 0.0173],
        [0.93, 0.0145],
        [1, 0.006],
      ],
      f,
    )[1];
    return { f, r: u * (0.974 - 0.05 * cos(tau * f * folds) - 0.028 * cos(2 * tau * f * folds)) };
  });
  const surface = skin(n, m, () => [0, 0, 0]);
  a.mesh(g, surface, skinColor).frustumCulled = false;
  const coords = surface.attributes.position;
  const head = group(g),
    hood = group(head),
    jaw = group(head),
    tail = group(g),
    legs = [];
  const helmet = a.paint(
    dark ? 'amber' : 'ochre',
    (c, w, h) => {
      c.fillStyle = gradient(
        c,
        0,
        0,
        0,
        h,
        ...(dark ? ['#cf7831', '#ba5421', '#673023'] : ['#c9d459', '#a9b748', '#8a7b30']),
      );
      c.fillRect(0, 0, w, h);
      for (const u of [0.19, 0.56, 0.74]) {
        ink(c, dark ? '#713322' : '#6b8631', 7, [u * w, 0], [(u + 0.08) * w, h * 0.65, u * w, h]);
        ink(c, '#ffe492', 2, [u * w, 0], [(u + 0.08) * w, h * 0.65, u * w, h]);
      }
      stipple(c, w, h, 3200, 1, 538);
    },
    184,
    143,
  );
  a.ell(hood, helmet, 0, 0, 0, 0.015, 0.014, 0.016);
  a.pipe(
    hood,
    0xfaff9c,
    0.0009,
    [
      [0, 0.013, 0.001],
      [0, 0.008, 0.013],
      [0, 0.001, 0.015],
    ],
    8,
  );
  for (const s of [-1, 1]) {
    a.ell(hood, dark ? 0x6d4828 : 0x537534, s * 0.0064, 0.004, 0.0091, 0.0071, 0.0094, 0.0083);
    a.pipe(
      hood,
      0xe6bf59,
      0.0011,
      [
        [s * 0.007, 0.012, 0.004],
        [s * 0.0135, 0.008, 0.012],
        [s * 0.009, -0.006, 0.015],
      ],
      7,
    );
    for (let j = 0; j < 4; j++)
      a.ell(hood, 0x211622, s * 0.0125, -0.001 - 0.001 * j, 0.004 + 0.002 * j, 0.00121, 0.0014, 0.00115, 7);
    a.taper(jaw, 0x432720, [s * 0.006, -0.006, 0.011], [s * 0.001, -0.009, 0.019], 0.0041, 0.00154, 6);
  }
  a.batch(hood);
  a.batch(jaw);
  // The horn is at the tail, on the eighth abdominal segment.
  a.taper(tail, 0xfdac27, [0, 0.01, 0], [0, 0.028, -0.014], 0.0047, 0.0026);
  a.taper(tail, 0xff7a26, [0, 0.028, -0.014], [0, 0.037, -0.019], 0.0026, 0.00023);
  a.taper(tail, 0x48291e, [0, 0.034, -0.018], [0, 0.039, -0.02], 0.00108, 0.00008);
  a.batch(tail);
  // Pairs of stubby flesh-coloured prolegs grip beneath the abdomen.
  for (const j of [1.1, 2.9, 3.9, 4.95, 6, 8.24, 9.22, 10.1]) {
    const f = j / folds,
      leg = group(g);
    for (const s of [-1, 1]) {
      if (j < 7) {
        a.ell(leg, chin, s * 0.0094, -0.011, 0, 0.0052, 0.009, 0.0066, 8);
        a.ell(leg, dark ? 0x723e2a : 0xc1a464, s * 0.01, -0.019, 0.0005, 0.0048, 0.0027, 0.0057, 8);
      } else {
        a.taper(leg, 0x694121, [s * 0.009, -0.009, 0], [s * 0.012, -0.015, 0.003], 0.0039, 0.00296);
        a.taper(leg, 0x412122, [s * 0.012, -0.015, 0.003], [s * 0.011, -0.022, 0.007], 0.00268, 0.00031);
      }
    }
    a.batch(leg);
    legs.push({ f, leg });
  }
  return (t, { speed = 0, turn = 0, drink = 0, cry = 0, lift = 0 } = {}) => {
    const freq = t * 8.79;
    // A contraction travels towards the head. The lifted feet move
    // forwards and settle before the next set loses its footing.
    const shift = (f) => max(0, cos(freq - 7.42 * f)) ** 2 * speed;
    const high = lift * 0.025 + cry * 0.004 + drink * 0.002 * cos(t * 15);
    const x = (f) => 0.004 * sin(4.3 * f + 2.5 * t) * (0.35 + speed) + pow(f, 4) * 0.027 * turn;
    const y = (f) => 0.021 + 0.0047 * shift(f) + high * pow(f, 3.4) + 0.00088 * sin(3.2 * t - 6 * f);
    const z = (f) => -0.093 + 0.168 * f + 0.0033 * speed * sin(freq - 7.42 * f);
    let k = 0;
    for (const { f, r } of rows) {
      const cx = x(f),
        cy = y(f),
        cz = z(f),
        radius = r * (1 + 0.094 * shift(f));
      for (const [u, v] of contour) coords.setXYZ(k++, cx + u * radius, cy + v * radius, cz);
    }
    coords.needsUpdate = true;
    surface.computeVertexNormals();
    head.position.set(x(1), y(1) - 0.001, z(1) + 0.006);
    head.rotation.y = turn * 0.53 + 0.054 * sin(3.3 * t);
    head.rotation.x = drink * (0.42 + 0.16 * sin(15 * t)) - 0.27 * lift;
    head.rotation.z = 0.047 * cos(t * 5.8);
    jaw.scale.x = 1 + drink * 0.36 * sin(23 * t);
    tail.position.set(x(0.094), y(0.094), z(0.094));
    tail.rotation.x = cry * 0.17 + 0.056 * cos(t * 2.4);
    for (const { f, leg } of legs) {
      leg.position.set(x(f), y(f), z(f));
      leg.rotation.x = 0.39 * speed * sin(freq - 7.42 * f);
    }
  };
}

function scales(where) {
  return (c, w, h) => {
    const random = noise(22984);
    const head = where === 'head',
      tail = where === 'tail';
    const count = head ? 16 : 31,
      rows = head ? 14 : tail ? 49 : 32;
    c.fillStyle = '#58453b';
    c.fillRect(0, 0, w, h);
    const step = w / count,
      line = h / rows;
    for (let i = -2; i < rows + 2; i++)
      for (let j = -1; j < count + 2; j++) {
        const x = step * (j + 0.5 * (i % 2)),
          y = i * line;
        const u = abs(0.5 - x / w),
          v = y / h;
        const m = v * 5.6 + 0.75 * sin(28 * u);
        const dark =
          (cos(m * tau) > 0.24 && u > 0.02 && u < 0.199) || (cos(m * tau) < -0.1 && u > 0.211 && u < 0.258);
        const sandy = ['#ad8656', '#927955', '#a2876b', '#78674f', '#7e705a', '#be955e'];
        const black = ['#534439', '#4a4039', '#392d29', '#473831', '#563b29', '#61503a'];
        const blue = ['#15658a', '#258bbd', '#30b7d7', '#00a0d6', '#337f9f', '#0777a8'];
        const cream = ['#c8ab81', '#c4ad90', '#e8c379', '#ead99e', '#c6ad91', '#cdb887'];
        const side = u > 0.259 && u < 0.296;
        const flash = !tail && u > (head ? 0.309 : 0.295) && u < (head ? 0.489 : 0.408) && v > 0.104 && v < 0.826;
        const base = flash ? blue : u > 0.37 || side || (0.02 > u && i % 2) ? cream : dark ? black : sandy;
        const top = base[Math.floor(random() * base.length)];
        c.beginPath();
        c.moveTo(x - step * 0.77, y - line * 0.1);
        c.lineTo(x - step * 0.64, y - line * 0.57);
        c.lineTo(x - step * 0.27, y - line * 0.84);
        c.lineTo(x + step * 0.44, y - line * 0.67);
        c.lineTo(x + step * 0.74, y - line * 0.31);
        c.lineTo(x + step * 0.46, y + line * 0.38);
        c.lineTo(x + step * 0.11, y + line * 0.76);
        c.closePath();
        c.fillStyle = top;
        c.fill();
        c.strokeStyle = '#271c28ab';
        c.lineWidth = 1.1;
        c.stroke();
        ink(c, '#fff2b96e', 2, [x - step * 0.41, y - line * 0.43], [x + step * 0.13, y + line * 0.56]);
        ink(c, '#21142661', 1.67, [x + step * 0.33, y - line * 0.56], [x + step * 0.2, y + line * 0.31]);
      }
    stipple(c, w, h, 6804, 1.08);
  };
}
function muzzle(a, head, scale) {
  const bone = group(head);
  a.body(
    bone,
    scale,
    [
      [-0.03, 0, 0.009, 0.011],
      [-0.021, -0.001, 0.027, 0.023],
      [-0.009, 0.001, 0.033, 0.026],
      [0.008, 0, 0.034, 0.024],
      [0.021, 0.003, 0.03, 0.021],
      [0.037, 0.001, 0.021, 0.016],
      [0.052, -0.001, 0.009, 0.007],
      [0.054, -0.002, 0, 0],
    ],
    24,
    24,
  );
  const lids = group(head);
  for (const s of [-1, 1]) {
    a.ell(bone, 0x7c5438, s * 0.029, 0.006, 0.013, 0.0071, 0.0075, 0.011);
    a.ell(bone, 0xc09648, s * 0.0323, 0.006, 0.015, 0.0055, 0.0065, 0.0089);
    a.eye(bone, s * 0.0358, 0.0059, 0.015, 0.00538, s, 0.91);
    a.ell(lids, 0xae865f, s * 0.0352, 0.0058, 0.015, 0.006, 0.007, 0.0095);
    a.ell(bone, 0x3c2e27, s * 0.0311, -0.001, -0.009, 0.003, 0.005, 0.004);
    a.pipe(
      bone,
      0xdabc82,
      0.0029,
      [
        [s * 0.032, 0.011, 0.001],
        [s * 0.033, 0.015, 0.011],
        [s * 0.026, 0.0135, 0.028],
        [s * 0.02, 0.008, 0.036],
      ],
      10,
    );
    a.pipe(
      bone,
      0x33201c,
      0.0013,
      [
        [s * 0.032, -0.006, 0.003],
        [s * 0.0294, -0.006, 0.017],
        [s * 0.019, -0.005, 0.038],
        [s * 0.008, -0.004, 0.051],
        [0, -0.004, 0.053],
      ],
      10,
    );
    a.pipe(
      bone,
      0xf0e0be,
      0.0017,
      [
        [s * 0.032, -0.008, 0.006],
        [s * 0.029, -0.008, 0.016],
        [s * 0.019, -0.007, 0.038],
        [s * 0.007, -0.005, 0.049],
        [0, -0.005, 0.052],
      ],
      8,
    );
    a.ell(bone, 0x241b21, s * 0.013, 0.006, 0.044, 0.00188, 0.00174, 0.00276, 7);
    for (let k = 0; k < 4; k++) {
      const z = -0.003 - 0.006 * k;
      a.taper(
        bone,
        k % 2 ? 0xbca06c : 0x76533c,
        [s * 0.026, 0.01, z],
        [s * 0.035, 0.015, z - 0.013],
        0.0036,
        0.0002,
        5,
      );
    }
    a.ell(bone, 0x309dba, 0.014 * s, -0.015, -0.007, 0.012, 0.011, 0.021);
  }
  a.batch(lids);
  a.batch(bone);
  const tongue = group(head, 0, -0.004, 0.049);
  a.pipe(
    tongue,
    0xc16874,
    0.0015,
    [
      [0, 0, 0],
      [0, -0.004, 0.012],
      [0, -0.005, 0.022],
      [0.003, -0.003, 0.029],
    ],
    7,
  );
  return (t, show, turn, blink) => {
    head.rotation.y = turn + 0.049 * sin(3.3 * t);
    head.rotation.x = -0.049 - 0.216 * show + 0.024 * cos(2.3 * t);
    lids.visible = blink;
    tongue.visible = sin(t * 1.43) > 0.968;
    tongue.scale.z = 0.1 + 0.9 * sin(t * 17.9) ** 2;
  };
}
function lizardLeg(a, g, s, end) {
  const hand = group(g),
    upper = group(g),
    lower = group(g);
  const mottle = a.paint(
    'stocking',
    (c, w, h) => {
      const rand = noise(7112);
      c.fillStyle = '#76573f';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 21; j++)
        for (let i = 0; i < 17; i++) {
          const x = ((i + 0.5 * (j % 2)) * w) / 16,
            y = (j * h) / 20;
          mark(c, rand() < 0.28 ? '#ad8a55' : j % 6 < 3 ? '#352c25' : '#907e60', x, y, 6.1, 8.8);
          mark(c, '#edc9788f', x - 1.6, y + 1.2, 3, 5);
        }
    },
    144,
    228,
  );
  for (const limb of [upper, lower]) {
    // Both bones are unit segments oriented up, posed in the world below.
    const w = limb === upper ? 0.011 : 0.008;
    a.ell(limb, mottle, 0, 0.5, 0, w, 0.61, w * 0.91, 12);
    for (let j = 0; j < 4; j++) {
      const f = 0.19 + 0.18 * j;
      a.ell(limb, j % 2 ? 0xb58b47 : 0x483730, s * w * 0.63, f, 0.0014, w * 0.38, 0.069, w * 0.61, 6);
    }
    a.batch(limb);
  }
  a.ell(hand, 0x906c49, 0, 0.003, 0.003, 0.0086, 0.005, 0.011, 9);
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) / 2,
      x = u * 0.017 * s,
      z = (end < 0 ? 0.034 : 0.027) - 0.009 * abs(u);
    a.pipe(
      hand,
      0xaa8459,
      0.00194,
      [
        [x * 0.21, 0.003, 0.004],
        [x * 0.77, 0.003, z * 0.59],
        [x, 0.005, z],
      ],
      5,
      4,
    );
    a.taper(hand, 0x443735, [x, 0.005, z], [x * 1.21, 0.0005, z + 0.004], 0.00172, 0.00021, 4);
  }
  a.batch(hand);
  hand.rotation.y = s * (end > 0 ? 0.74 : 1.56);
  const axis = new T.Vector3(0, 1, 0),
    v = new T.Vector3();
  function attach(bone, from, to) {
    v.copy(to).sub(from);
    bone.position.copy(from);
    bone.scale.y = v.length();
    bone.quaternion.setFromUnitVectors(axis, v.normalize());
  }
  const shoulder = new T.Vector3(),
    bed = new T.Vector3(),
    knee = new T.Vector3();
  return (gait, speed, rise, body) => {
    const f = gait + (s * end < 0 ? PI : 0);
    const swing = sin(f) * speed;
    const z = end * 0.057;
    shoulder
      .set(s * 0.025, 0, z)
      .applyQuaternion(body.quaternion)
      .add(body.position);
    bed.set(s * 0.076, 0.003 + 0.014 * speed * max(0, cos(f)), z + 0.022 * swing + end * 0.003);
    knee.lerpVectors(shoulder, bed, 0.51);
    knee.x += s * (0.013 - rise * 0.004);
    knee.z -= end * 0.026;
    knee.y += 0.013 + 0.004 * rise;
    hand.position.copy(bed);
    attach(upper, shoulder, knee);
    attach(lower, knee, bed);
  };
}
export function lizard(a, g) {
  const trunk = group(g),
    head = group(trunk, 0, 0.002, 0.087);
  a.body(
    trunk,
    a.paint('back', scales('body'), 512, 556),
    [
      [-0.092, -0.005, 0.009, 0.009],
      [-0.064, -0.003, 0.026, 0.021],
      [-0.033, -0.002, 0.034, 0.024],
      [-0.007, 0, 0.038, 0.026],
      [0.021, 0, 0.039, 0.029],
      [0.053, 0, 0.031, 0.024],
      [0.069, 0.003, 0.024, 0.023],
      [0.077, 0.002, 0.01, 0.009],
    ],
    24,
    29,
  );
  const look = muzzle(a, head, a.paint('jowl', scales('head'), 360, 244));
  const legs = [];
  for (const side of [-1, 1]) for (const end of [-1, 1]) legs.push(lizardLeg(a, g, side, end));
  const tail = skin(15, 28, () => [0, 0, 0]);
  const vertex = tail.attributes.position;
  const tints = a.paint('rudder', scales('tail'), 344, 548);
  a.mesh(g, tail, tints).frustumCulled = false;
  const anchor = new T.Vector3();
  let pulse = 0;
  return (t, { speed = 0, turn = 0, show = 0, cry = 0 } = {}) => {
    const gait = 21.6 * t,
      walk = sin(gait) * speed,
      breath = sin(t * 4.4);
    const stretch = show * 0.5 * (1 + sin(8.47 * t));
    trunk.rotation.y = 0.14 * walk + 0.074 * turn;
    trunk.rotation.x = -0.12 - 0.194 * stretch + 0.04 * speed;
    trunk.position.set(
      -0.008 * walk,
      0.039 + 0.005 * speed * sin(2 * gait) + 0.013 * stretch + 0.00097 * breath,
      0,
    );
    trunk.scale.x = 1 + 0.023 * breath;
    pulse = t * 0.78 + 0.21 * sin(0.738 * t);
    look(t, stretch, turn * 0.66 - 0.147 * walk, cos(pulse) > 0.997 || cry > 0.81);
    for (const joint of legs) joint(gait, speed, stretch, trunk);
    anchor.set(0, -0.003, -0.067).applyQuaternion(trunk.quaternion).add(trunk.position);
    // A travelling wave follows a running lizard; a resting tail gradually
    // comes down to meet the stone, tipped a little towards the sun.
    let x = anchor.x,
      z = anchor.z;
    for (let j = 28; j >= 0; j--) {
      const f = 1 - j / 28;
      const u =
        trunk.rotation.y -
        0.58 * f +
        0.43 * speed * sin(gait - 6.31 * f) -
        turn * f * 0.43 +
        0.084 * sin(1.67 * t + 4 * f);
      const radius = 0.022 * pow(1 - f, 0.94) + 0.00048;
      const h = max(radius, anchor.y * pow(1 - f, 3));
      for (let i = 0; i <= 15; i++) {
        const theta = (i / 15 - 0.5) * tau,
          delta = radius * sin(theta);
        vertex.setXYZ(j * 16 + i, x + cos(u) * delta, h + cos(theta) * radius * 0.894, z - sin(u) * delta);
      }
      x -= sin(u) * 0.0076;
      z -= cos(u) * 0.0076;
    }
    vertex.needsUpdate = true;
    tail.computeVertexNormals();
  };
}

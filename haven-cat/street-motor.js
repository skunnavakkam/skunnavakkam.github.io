// Research notes, brown bags and a striped van at the last collection.
// A rat fits under the chassis and between the axle rods.
import { T, at, mesh, box, rod, cyl, flat, mat, placard, serif, sans, badge } from './street-craft.js';
import { cushion } from './details.js';
const { sin, cos, PI, abs } = Math;
const rubber = () => mat('rubber', 0x352f2d);
const bright = () => flat(0xc4cfcd, { metalness: 0.468, roughness: 0.352 });
const head = () => flat(0xffeaa3, { emissive: 0xffe6ac, emissiveIntensity: 0.173, roughness: 0.292 });
const tail = () => flat(0xd34026, { emissive: 0x731702, emissiveIntensity: 0.32, roughness: 0.382 });
const black = () => flat(0x192223);
const cobalt = () => flat(0x274552, { roughness: 0.364, metalness: 0.387 });
const red = () => flat(0xaf3725, { roughness: 0.516, metalness: 0.21 });
const white = () => flat(0xf6eddb, { roughness: 0.467, metalness: 0.213 });
function tyre(g, x, z, side, h, r) {
  const wheel = at(x, h, z, (PI / 2) * side, g);
  const hoop = (rad, size, m, pos = 0) => {
    const tube = mesh(wheel, new T.TorusGeometry(rad, size, 9, 23), m, 0, 0, pos);
    tube.scale.z = 1.34;
    return tube;
  };
  const turned = (rad, d, y, m) => {
    const disc = cyl(wheel, rad, rad, d, m, 0, -d * 0.5, y, 24);
    disc.rotation.x = PI * 0.5;
  };
  hoop(r * 0.749, r * 0.249, rubber());
  turned(r * 0.735, 0.162, 0, black());
  hoop(r * 0.599, r * 0.082, bright(), 0.073);
  turned(r * 0.533, 0.041, 0.089, bright());
  hoop(r * 0.396, 0.014, black(), 0.119);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    const bolt = mesh(wheel, new T.SphereGeometry(0.019, 6, 4), black(), 0.117 * cos(a), 0.117 * sin(a), 0.111);
    bolt.scale.set(1.687, 0.993, 0.631);
    bolt.rotation.z = a;
  }
  const cap = mesh(wheel, new T.SphereGeometry(r * 0.31, 13, 7), bright(), 0, 0, 0.101);
  cap.scale.z = 0.327;
}
function body(b, x, z, rot, type, livery, n) {
  const f = at(x, 0, z, rot, b.fixed),
    van = type === 'post',
    wagon = type === 'estate';
  const tyreR = van ? 0.361 : 0.327,
    half = van ? 0.963 : 0.879,
    front = van ? 2.414 : 2.211;
  const paint = flat(livery, { roughness: 0.326, metalness: 0.266 }),
    chromium = bright(),
    tint = cobalt(),
    linseed = white(),
    redTrim = red();
  const smoked = flat(0x152936, { roughness: 0.273, metalness: 0.343 });
  const bumper = flat(0x3b3b39);
  const a = abs(cos(rot)) > 0.5;
  // Hold on to mirrors and lamps past the width of the road.
  f.name = 'car';
  const block = (u, v, w, d, lo, hi) => {
    const cx = x + u * cos(rot) + v * sin(rot),
      cz = z + v * cos(rot) - u * sin(rot),
      du = a ? w / 2 : d / 2,
      dv = a ? d / 2 : w / 2;
    return b.hit(cx - du, cz - dv, cx + du, cz + dv, hi, lo);
  };
  const tread = van ? 1.513 : 1.421,
    well = tyreR + 0.042;
  const apron = van ? 0.863 : 0.817,
    top = van ? 1.012 : 0.943;
  const low = van ? 0.294 : 0.238;
  const plate = placard(248, 97, (g, w, h) => {
    g.fillStyle = '#fff0d7';
    g.fillRect(0, 0, w, h);
    serif(g, 'East Bay', 124, 18, 27, 141, '#953321', 'bold italic');
    sans(g, n, 124, 61, 55, 220, '#34394c');
  });
  box(f, 1.465, top - low - 0.021, front * 2 - 0.153, paint, 0, low, 0);
  block(0, 0, 1.474, front * 2 - 0.159, low, top);
  const side = (i) => {
    // Fender openings are cut out of the body panels and edged in chrome.
    const shape = new T.Shape();
    shape.moveTo(-front + 0.114, low);
    shape.lineTo(-tread - well, low);
    for (const s of [-1, 1]) {
      const at = s * tread;
      shape.lineTo(at - well, tyreR);
      for (let j = 0; j <= 9; j++) shape.lineTo(at - well * cos((j * PI) / 9), tyreR + well * sin((j * PI) / 9));
      shape.lineTo(at + well, low);
    }
    shape.lineTo(front - 0.082, low);
    shape.lineTo(front, low + 0.269);
    shape.lineTo(front - 0.037, apron);
    shape.lineTo(front - 0.296, top);
    shape.lineTo(-front + 0.112, top);
    shape.lineTo(-front, top - 0.083);
    shape.lineTo(-front, low + 0.183);
    shape.closePath();
    const shell = mesh(
      f,
      new T.ExtrudeGeometry(shape, {
        depth: 0.197,
        bevelEnabled: true,
        bevelSegments: 1,
        bevelThickness: 0.019,
        bevelSize: 0.019,
      }),
      paint,
      i > 0 ? half - 0.194 : -half,
      0,
      0,
    );
    shell.rotation.y = -PI / 2;
    shell.position.x = i > 0 ? half : -half + 0.194;
    for (const s of [-1, 1]) {
      const centre = s * tread;
      tyre(f, i * (half - 0.048), centre, i, tyreR, tyreR);
      block(i * (half - 0.059), centre, 0.239, 2 * tyreR, 0.006, tyreR * 2);
      block(i * (half - 0.127), centre, 0.293, well * 2, tyreR * 2, top);
      const hoop = mesh(
        f,
        new T.TorusGeometry(well, 0.023, 6, 19, PI),
        chromium,
        i * (half + 0.022),
        tyreR,
        centre,
      );
      hoop.rotation.y = PI / 2;
    }
    block(i * (half - 0.117), 0, 0.247, 2 * (tread - well), low, top);
    for (const s of [-1, 1])
      block(i * (half - 0.102), s * (front + tread + well) * 0.5, 0.188, front - tread - well, low, apron);
    box(f, 0.026, 0.052, 2 * front - 0.112, chromium, i * (half + 0.02), apron + 0.021, 0);
    box(f, 0.031, 0.041, 2 * (tread - well), bumper, i * (half + 0.019), low + 0.067, 0);
    const mirror = at(i * (half + 0.083), top + 0.14, van ? 0.977 : 0.826, 0, f);
    rod(mirror, [-i * 0.155, -0.1, 0], [i * 0.092, 0, 0], 0.029, chromium);
    cushion(mirror, 0.096 * i, 0.022, 0, 0.216, 0.145, 0.096, chromium, 0.036);
    box(mirror, 0.179, 0.116, 0.103, smoked, i * 0.096, -0.034, 0);
  };
  side(1);
  side(-1);
  b.spot(x, 0.003, z, a ? half * 3.726 : front * 2.924, a ? front * 2.924 : half * 3.726);
  for (const s of [-1, 1]) {
    const end = at(0, 0, s * front, s === 1 ? 0 : PI, f);
    cushion(end, 0, 0.381, -0.001, half * 2 + 0.069, 0.113, 0.186, chromium, 0.042);
    box(end, half * 2 - 0.084, 0.205, 0.158, bumper, 0, 0.416, -0.05);
    box(end, half * 2 - 0.091, 0.337, 0.154, paint, 0, 0.567, -0.039);
    box(end, 0.481, 0.173, 0.026, black(), 0, 0.259, 0.098);
    badge(end, 0, 0.353, 0.116, 0.428, 0.147, plate);
    if (s === 1) {
      box(end, 1.091, 0.312, 0.042, black(), 0, 0.498, 0.041);
      for (let i = 0; i < 7; i++) box(end, 1.059, 0.012, 0.039, chromium, 0, 0.521 + i * 0.045, 0.055);
    }
    for (const d of [-1, 1]) {
      const frame = at(d * (half - 0.217), 0.71, 0.052, 0, end);
      if (s === 1) {
        const p = cyl(frame, 0.159, 0.167, 0.096, chromium, 0, -0.041, 0, 19);
        p.rotation.x = PI / 2;
        const glow = cyl(frame, 0.129, 0.129, 0.093, head(), 0, -0.046, 0.031, 19);
        glow.rotation.x = PI / 2;
        box(frame, 0.147, 0.049, 0.059, tail(), 0, -0.227, 0.021);
      } else {
        cushion(frame, 0, 0, 0, 0.284, 0.173, 0.086, tail(), 0.032);
        box(frame, 0.217, 0.038, 0.027, chromium, 0, -0.063, 0.034);
      }
    }
    block(0, s * front, half * 2, 0.193, 0.287, apron);
  }
  const rear = van ? -2.317 : wagon ? -1.93 : -1.517,
    lean = van ? 0.254 : wagon ? 0.299 : 0.612;
  const roof = van ? 2.013 : wagon ? 1.542 : 1.45;
  const start = van ? 1.773 : 1.139,
    pitch = van ? 0.384 : 0.568;
  const glassWidth = (half - 0.075) * 2;
  const end = rear + lean,
    hi = start - pitch;
  const roofLen = hi - end;
  const cap = van ? linseed : paint;
  const skin = new T.Shape();
  skin.moveTo(rear, top - 0.032);
  skin.lineTo(start, top - 0.032);
  skin.lineTo(hi, roof);
  skin.lineTo(end, roof);
  skin.closePath();
  const cabin = mesh(
    f,
    new T.ExtrudeGeometry(skin, { depth: glassWidth, bevelEnabled: false }),
    tint,
    glassWidth / 2,
    0,
    0,
  );
  cabin.rotation.y = -PI / 2;
  cushion(f, 0, roof, hi - roofLen * 0.5, glassWidth + 0.057, 0.131, roofLen + 0.123, cap, 0.064);
  block(0, hi - roofLen * 0.5, glassWidth, roofLen + 0.126, top - 0.011, roof + 0.061);
  const slope = (a, c, front) => {
    const span = Math.abs(a - c);
    const lowZ = Math.min(a, c);
    for (let i = 0; i < 5; i++) {
      const y = top + (roof - top) * (front ? 1 - i * 0.2 : (i + 1) * 0.2);
      block(0, lowZ + span * (i + 0.5) * 0.2, glassWidth, span / 5, top - 0.013, y);
    }
  };
  slope(hi, start, true);
  slope(rear, end, false);
  for (const s of [-1, 1]) {
    const u = s * glassWidth * 0.5;
    rod(f, [u, top - 0.033, start], [u, roof, hi], 0.042, cap, true);
    rod(f, [u, top - 0.011, rear], [u, roof, end], 0.057, cap, true);
    box(f, 0.047, roof - top, 0.077, paint, u, top, van ? 0.491 : -0.254);
    box(f, 0.022, 0.041, start - rear - 0.084, cap, u, top + 0.012, 0.5 * (start + rear));
    if (van) {
      box(f, 0.096, 0.953, 2.636, linseed, u, top, -0.891);
      box(f, 0.069, 0.146, 4.235, redTrim, s * (half + 0.008), 0.824, 0.031);
      box(f, 0.102, 0.31, 2.589, redTrim, u, top + 0.272, -0.88);
    } else {
      box(f, 0.039, roof - top, 0.115, paint, u, top, end + 0.35);
      for (const z of [-0.771, 0.46]) box(f, 0.041, 0.041, 0.209, chromium, s * (half + 0.038), top - 0.096, z);
    }
  }
  for (const s of [-1, 1])
    rod(
      f,
      [s * 0.237, top + 0.063, start + 0.003],
      [s * 0.39 - 0.23, top + 0.082, start - 0.02],
      0.019,
      black(),
      true,
    );
  if (van) {
    const door = at(0, 0, -2.339, PI, f);
    box(door, 1.726, 1.094, 0.054, linseed, 0, 0.964, 0);
    for (const s of [-1, 1]) {
      box(door, 0.691, 0.417, 0.039, tint, 0.418 * s, 1.48, 0.031);
      box(door, 0.735, 0.086, 0.036, redTrim, 0.42 * s, 1.201, 0.032);
      box(door, 0.054, 1.116, 0.071, chromium, 0.829 * s, 0.947, 0.031);
    }
    box(door, 0.043, 1.062, 0.049, bumper, 0, 0.963, 0.039);
    box(door, 0.214, 0.047, 0.034, chromium, 0, 1.061, 0.067);
    block(0, -2.241, 1.746, 0.223, 0.964, 2.061);
    const word = placard(696, 212, (g, w, h) => {
      g.fillStyle = '#f8ecd5';
      g.fillRect(0, 0, w, h);
      for (const y of [7, 191]) {
        g.fillStyle = y < 10 ? '#af3621' : '#144b4a';
        g.fillRect(4, y, w - 8, 11);
      }
      g.fillStyle = '#154848';
      g.fillRect(74, 66, 125, 88);
      g.strokeStyle = '#fbeacd';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(67, 66);
      g.lineTo(137, 121);
      g.lineTo(210, 61);
      g.stroke();
      g.fillStyle = '#bd3423';
      for (let i = 0; i < 4; i++) g.fillRect(12 + i * 14, 72 + i * 16, 51 - i * 14, 6);
      serif(g, 'Parcel Post', 431, 82, 97, 421, '#163d40', 'italic bold');
      sans(g, 'L I N D E N    ·    E A S T   B A Y', 430, 148, 31, 403, '#9b362a');
    });
    for (const s of [-1, 1])
      badge(f, s * (glassWidth * 0.5 + 0.063), 1.481, -0.879, 2.467, 0.756, word, (s * PI) / 2);
  } else if (wagon) {
    for (const x of [-0.592, 0.592]) {
      for (const z of [-1.454, 0.384]) box(f, 0.059, 0.132, 0.054, black(), x, roof, z);
      box(f, 0.051, 0.056, 2.137, chromium, x, roof + 0.109, -0.531);
    }
  }
}
export function traffic(b) {
  body(b, -9.118, 39.131, PI, 'post', 0x2d625e, 'B 184');
  body(b, -2.928, 4.883, PI, 'estate', 0x385356, '14 PEN');
  body(b, -9.076, 5.002, 0, 'sedan', 0xaa6633, '23 DAG');
  body(b, 22.997, 28.71, -PI / 2, 'sedan', 0x9e4638, '31 MAY');
}

// The Coronation, a small post balloon of varnished silk. A canvas map
// hangs inside the basket. The current carrying it is flagged with silk.
import {
  T,
  at,
  flat,
  mat,
  rod,
  box,
  cyl,
  arc,
  ring,
  disc,
  egg,
  brass,
  cedar,
  line,
  face,
  dice,
  plaque,
  join,
  panel,
  canvasTex,
} from './shore-art.js';
import { stations, currents, wire } from './shore-currents.js';
const { PI, sin, cos, atan2, hypot } = Math;
const twine = () => flat(0x72503c);
const silk = (tone) => mat('sail', tone, { side: T.DoubleSide });
const vermilion = () => silk(0xbb402e);
const petrol = () => mat('oak', 0x26615c);
const colour = [0xdabe81, 0xed6845, 0x5495ce, 0x488772, 0xcc6387];
const wicker = (tone) => mat('deck', tone);
function bag(g) {
  const profile = [
    [0.211, 1.176],
    [0.283, 1.381],
    [0.587, 1.762],
    [0.89, 2.093],
    [1.126, 2.496],
    [1.227, 2.878],
    [1.244, 3.249],
    [1.177, 3.657],
    [1.031, 3.933],
    [0.851, 4.172],
    [0.536, 4.351],
    [0.226, 4.451],
    [0.031, 4.469],
  ];
  const bands = 16,
    mats = [vermilion(), silk(0xf5dfa4), silk(0x277b82), silk(0xd48d44)];
  for (let b = 0; b < bands; b++) {
    const point = (u, k) => {
      const [r, y] = profile[k],
        t = ((b + u) * 2 * PI) / bands;
      const v = r * (1 + 0.029 * sin(PI * u));
      return [v * sin(t), y, v * cos(t)];
    };
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < profile.length - 1; k++) {
        const s = j / 3,
          t = (j + 1) / 3;
        const m = k === 0 || k === 10 ? 2 : k === 1 || k === 9 ? 3 : k === 2 && j === 1 ? 2 : b % 2;
        panel(g, mats[m], point(s, k), point(t, k), point(t, k + 1), point(s, k + 1), 0.418, 0.491);
      }
    const seam = profile.map((_, i) => point(0, i));
    arc(g, seam, 0.008, twine(), 20);
    if (b % 2 === 1) {
      const [x, y, z] = point(0.5, 6);
      const crest = at(x * 1.017, y, z * 1.017, ((b + 0.5) * 2 * PI) / bands, g);
      box(crest, 0.265, 0.265, 0.021, petrol(), 0, -0.127, 0).rotation.z = PI * 0.25;
      box(crest, 0.168, 0.17, 0.023, cedar(), 0, -0.083, 0.012).rotation.z = PI * 0.25;
      disc(crest, 0, 0.006, 0.036, 0.046, 0.041, brass());
    }
    if (b % 2 === 0) {
      const low = [sin((b * 2 * PI) / bands) * 0.289, 0.277, cos((b * 2 * PI) / bands) * 0.289];
      const mid = point(0, 3);
      rod(g, mid, low, 0.01, twine());
      const eye = point(0, 5);
      const q = at(...eye, (b * 2 * PI) / bands, g);
      disc(q, 0, 0, 0.028, 0.041, 0.024, brass(), 8);
      const start = point(0, 6),
        end = point(2, 6);
      const bow = point(1, 5);
      arc(
        g,
        [
          [start[0] * 1.012, start[1], start[2] * 1.012],
          [bow[0] * 1.068, bow[1], bow[2] * 1.068],
          [end[0] * 1.03, end[1], end[2] * 1.03],
        ],
        0.016,
        twine(),
        12,
      );
    }
  }
  ring(g, 0, 1.194, 0, 0.217, 0.022, brass(), true);
  ring(g, 0, 4.458, 0, 0.191, 0.031, petrol(), true);
  cyl(g, 0.17, 0.246, 0.058, brass(), 0, 4.454, 0, 16);
  cyl(g, 0.031, 0.041, 0.362, sill(), 0, 4.504, 0, 8);
  egg(g, 0, 4.889, 0, 0.069, 0.079, 0.069, brass());
}
const sill = () => mat('oak', 0x9b592d);
function weave(m) {
  cyl(m, 0.301, 0.277, 0.064, mat('oak', 0x9a5a33), 0, -0.061, 0, 16);
  for (let i = 0; i < 16; i++) {
    const t = (i * PI) / 8;
    const r = at(0, 0, 0, t, m);
    box(r, 0.11, 0.125, 0.021, wicker(0xd59851), 0, 0, 0.279);
    for (let j = 0; j < 3; j++) box(r, 0.117, 0.013, 0.015, sill(), 0, 0.018 + j * 0.037, 0.287 + 0.005 * (j % 2));
    box(r, 0.017, 0.172, 0.021, twine(), 0.053, -0.017, 0.284).rotation.z = -0.197;
    if (i % 2 === 0) {
      const weight = at(0, 0.012, 0.339, 0, r);
      const canvas = mat('sail', 0xc08657);
      egg(weight, 0, 0.022, 0, 0.047, 0.072, 0.043, canvas);
      cyl(weight, 0.02, 0.032, 0.033, canvas, 0, 0.079, 0);
      ring(weight, 0, 0.089, 0, 0.021, 0.004, line(), true);
      rod(r, [0, 0.171, 0.289], [0, 0.086, 0.339], 0.004, line());
    }
  }
  for (const y of [-0.013, 0.116, 0.144]) ring(m, 0, y, 0, 0.291, 0.014, sill(), true);
  const mail = at(0, 0.126, 0.304, 0, m);
  box(mail, 0.282, 0.134, 0.055, petrol(), 0, -0.081, 0);
  plaque(mail, 0, -0.011, 0.031, 0.281, 0.094, 'GULL POST', 0, '#165452');
  ring(m, 0, 0.335, 0, 0.292, 0.014, brass(), true);
  for (const side of [-1, 1]) {
    rod(m, [side * 0.166, 0.129, 0.246], [side * 0.174, 0.336, 0.246], 0.009, brass());
  }
  const top = at(0, 0.663, 0, 0, m);
  for (const s of [-1, 1]) {
    for (const u of [-1, 1])
      rod(top, [s * 0.222, -0.43, u * 0.211], [s * 0.129, 0.211, u * 0.128], 0.009, steel());
    box(top, 0.343, 0.021, 0.027, brass(), 0, 0.128, s * 0.136);
  }
  cyl(top, 0.169, 0.066, 0.084, steel(), 0, 0.071, 0, 11);
  cyl(top, 0.107, 0.126, 0.081, brass(), 0, 0.153, 0, 13);
  for (let i = 0; i < 6; i++) ring(top, 0, 0.241 + 0.019 * i, 0, 0.103, 0.012, brass(), true, 16);
}
const steel = () => flat(0x334b4d, { metalness: 0.497, roughness: 0.51 });
function chartDrawing(c, w, h, q, kite = false) {
  const ink = '#264e53',
    sand = '#dfbb77',
    cream = '#f4dfb6',
    red = '#a33d25';
  const text = (s, x, y, size, fill = ink, max = w - 60) => {
    c.font = 'bold ' + size + 'px Georgia,serif';
    c.textAlign = 'center';
    c.fillStyle = fill;
    c.fillText(s, x, y, max);
  };
  const path = (d, color, fill, k = 4) => {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (color) {
      c.lineWidth = k;
      c.strokeStyle = color;
      c.stroke(p);
    }
  };
  const circle = (x, y, r, fill, border) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * PI);
    c.fill();
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = 4;
      c.stroke();
    }
  };
  const X = (x) => 51 + 6.8 * x,
    Z = (z) => 273 + 6.3 * z;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.fillStyle = cream;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.strokeRect(19, 19, w - 38, h - 38);
  c.fillStyle = '#98c6b7';
  c.fillRect(39, 40, 1084, 463);
  c.lineWidth = 2;
  c.strokeRect(39, 40, 1084, 463);
  const r = dice(5689);
  for (let j = 0; j < 308; j++) {
    c.fillStyle = r() < 0.31 ? '#cfdbb5' : '#77aba6';
    c.fillRect(41 + 1055 * r(), 44 + r() * 452, 5 + r() * 21, 1.762 * r() + 1);
  }
  path('M41 492V396Q119 443 231 421L344 443Q439 524 639 491L783 465H1123V502H41Z', ink, sand, 3);
  path('M98 422L95 341H120L129 417 M561 475V311H600V475 M988 466V324H1061V461', ink, sand, 3);
  for (const [x, z, u, v] of [
    [25, -16, 56, 31],
    [111, -17, 52, 45],
    [144, -17, 43, 38],
  ]) {
    c.save();
    c.translate(X(x), Z(z));
    c.scale(u * 0.02, v * 0.02);
    path('M-51 17Q-31 -61 14 -49Q68 -15 49 28Q8 74 -51 17Z', ink, sand, 3);
    c.restore();
  }
  text('G U L L   P O S T', 231, 94, 30, ink);
  text('N', 698, 89, 24, ink);
  path('M699 117V98L692 107 M699 98L706 107', ink, null, 4);
  text('Apricot Pier', 579, 420, 23, ink);
  text('Daymark', 169, 384, 23, ink);
  text('Salt Mill', 804, 254, 24, ink);
  text('Bottle Rock', 223, 238, 24, ink);
  for (const [i, s] of stations.entries()) {
    const x = X(s.x),
      y = Z(s.z);
    circle(x, y, 31, cream, ink);
    circle(x, y, 13, red, ink);
    const ty = i === 0 ? y + 81 : i === 1 ? y - 59 : i === 2 ? y + 74 : y + 66;
    text(s.name, i === 3 ? x + 41 : x, ty, 27, ink, 197);
  }
  if (kite) {
    c.save();
    c.translate(X(wire[0]), Z(wire[2]));
    path('M-11 0L-106 -56', ink, null, 3);
    path('M0 -23L24 -3L0 28L-24 -3Z', ink, '#3274a2', 4);
    path('M0 -22V28M-21 -3H21', cream, null, 3);
    c.restore();
  }
  const pos = [X(q.x), Z(q.z)];
  circle(...pos, 27, '#f3d493', ink);
  circle(...pos, 19, red);
  circle(pos[0] - 6, pos[1] - 5, 6, cream);
  text('Height', 109, 573, 31, ink);
  const by = 559;
  for (let i = 0; i <= 4; i++) {
    const x = 262 + 187 * i;
    const [name, , , shade] = currents[i];
    if (q.n === i) {
      c.fillStyle = sand;
      c.fillRect(x - 86, by - 37, 172, 74);
      c.strokeStyle = ink;
      c.lineWidth = 4;
      c.strokeRect(x - 86, by - 37, 172, 74);
    }
    circle(x - 53, by, 17, shade, ink);
    text(name, x + 19, by + 9, 29, ink, 107);
  }
}
export function chart() {
  const tex = canvasTex(1163, 682, (c, w, h) => chartDrawing(c, w, h, { x: 0, z: 0, n: 0 }));
  const c = tex.image.getContext('2d');
  let last = '';
  return {
    map: new T.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.536,
      roughness: 0.961,
    }),
    draw(q, kite = false) {
      const key = [kite, q.n, q.x.toFixed(2), q.z.toFixed(2)].join();
      if (last === key) return;
      last = key;
      chartDrawing(c, 1163, 682, q, kite);
      tex.needsUpdate = true;
    },
  };
}
export function airmail(a) {
  const root = at(0, 0, 0, 0, a.live);
  const envelope = at(0, 0, 0, 0, root);
  bag(envelope);
  weave(envelope);
  join(envelope);
  const fore = at(0, 0, 0, 0, root);
  const card = chart();
  const faceplate = at(0, 0.239, -0.251, 0, fore);
  box(faceplate, 0.293, 0.166, 0.009, sill(), 0, -0.082, 0);
  face(faceplate, 0, 0, 0.006, 0.272, 0.157, card.map);
  const wick = at(0, 1.071, 0, 0, root);
  egg(wick, 0, 0.014, 0, 0.073, 0.173, 0.078, flat(0xf2a341, { emissive: 0xf59442, emissiveIntensity: 0.836 }));
  egg(wick, 0, -0.091, 0, 0.082, 0.082, 0.081, flat(0xffd98b, { emissive: 0xfcdb76, emissiveIntensity: 0.776 }));
  join(wick);
  const flag = at(0, 4.831, 0, 0, root);
  const panels = colour.map((tone, i) => {
    const m = flat(tone, { side: T.DoubleSide });
    const ribbon = panel(flag, m, [0, -0.201, 0], [0.679, -0.244, 0], [0.679, 0.089, 0], [0, 0.104, 0]);
    const loose = at(0.674, -0.087, 0, 0, flag);
    box(loose, 0.279, 0.318, 0.018, m, 0.117, -0.156, 0);
    return [ribbon, loose];
  });
  const compass = at(0.206, 0.243, 0.187, 0, root);
  rod(compass, [0, -0.133, 0], [0, 0.237, 0], 0.008, brass());
  const vane = currents.map(([word], i) => {
    const sign = at(0, 0.183, 0, 0, compass);
    plaque(sign, 0, 0, 0, 0.204, 0.077, word, 0, currents[i][3], i ? '#fbefcf' : '#453921');
    plaque(sign, 0, 0, -0.012, 0.204, 0.077, word, PI, currents[i][3], i ? '#fbefcf' : '#453921');
    return sign;
  });
  return {
    root,
    card,
    flag,
    display(q, t, airborne) {
      root.position.set(q.x, q.y, q.z);
      const tilt = airborne ? 0.008 : 0.019;
      envelope.rotation.x = sin(t * 1.18) * tilt + q.vz * 0.007;
      envelope.rotation.z = cos(t * 0.783) * tilt - q.vx * 0.009;
      wick.scale.y = 0.633 + 0.288 * sin(t * 13.582) + 0.66 * (q.mode === 'rise');
      wick.visible = airborne;
      for (let i = 0; i < panels.length; i++) {
        const [r, b] = panels[i];
        r.visible = b.visible = vane[i].visible = q.n === i;
        if (b.visible) b.rotation.y = 0.386 * sin(t * 7.84);
      }
      if (hypot(q.vx, q.vz) > 1.7) flag.rotation.y = atan2(-q.vz, q.vx);
    },
  };
}

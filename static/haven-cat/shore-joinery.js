// The boatyard's roofs, lighting and bits of rigging.
import {
  T,
  at,
  flat,
  box,
  cyl,
  mesh,
  rod,
  turned,
  egg,
  brass,
  iron,
  mat,
  cedar,
  line,
  slack,
  beam,
  object,
  paint,
  haze,
  lamp,
  shade,
  clamp,
} from './shore-art.js';
const { cos, sin, PI, abs, atan2, hypot, round } = Math;
export function pennants(g, a, b, sag, num = 11, scale = 0.38) {
  slack(g, a, b, sag, 0.009, line());
  const m = [0xae3927, 0xf5d394, 0x166d72, 0xf2e4bd, 0x485880].map((color) => flat(color, { side: T.DoubleSide }));
  const w = hypot(b[0] - a[0], b[2] - a[2]);
  for (let j = 0; j < num; j++) {
    const u = (j + 0.2) / num,
      v = u + 0.574 / num,
      t = u + 0.33 / num;
    const p = (f, h) => a.map((x, i) => x + (b[i] - x) * f - (i === 1 ? h + sag * 4 * f * (1 - f) : 0));
    const point = p(t, scale * (1 + 0.1 * sin(t * 30)));
    point[2] -= 0.17 * scale;
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute([...p(u, 0), ...p(v, 0), ...point], 3));
    geom.computeVertexNormals();
    mesh(g, geom, m[(j + round(w)) % m.length]);
  }
}
export function flag(a, x, y, z, r, swatch) {
  const g = a.live;
  const m = paint(
    'flag/' + swatch,
    256,
    144,
    (c, w, h) => {
      c.fillStyle = swatch;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffdfaa';
      c.fillRect(0, h * 0.31, w, h * 0.38);
      c.fillStyle = swatch;
      c.beginPath();
      c.arc(0.46 * w, h * 0.497, h * 0.232, 0, 2 * PI);
      c.fill();
      c.fillStyle = '#fff2cf';
      c.beginPath();
      c.arc(0.46 * w, h * 0.497, h * 0.164, 0, 2 * PI);
      c.fill();
    },
    0.07,
    { side: T.DoubleSide },
  );
  const geo = new T.PlaneGeometry(r, r * 0.56, 13, 2);
  const f = mesh(g, geo, m, x, y - r * 0.28, z);
  const pos = geo.attributes.position;
  f.rotation.y = 0.14;
  a.on((dt, t) => {
    if (dt && abs(a.x - x) > 58) return;
    for (let i = 0; i < pos.count; i++) {
      const u = (i % 14) / 13;
      const h = (1 - Math.floor(i / 14)) * 0.28;
      const s = x + u * 7.9 - t * 3.94;
      pos.setXYZ(
        i,
        r * (0.884 * u + 0.041 * u * sin(s * 0.371)),
        r * (h - u * 0.087 + u * 0.038 * cos(s + 0.79 * h)),
        r * u * (0.14 * sin(s + 1.21 * h) + 0.054 * cos(0.55 * s + t * 0.914)),
      );
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
}
export function roof(g, x, y, z, w, d, rise, tint = 0xa44732, trim = 0xeddbba, along = false) {
  const a = at(x, y, z, along ? PI / 2 : 0, g);
  if (along) [w, d] = [d, w];
  const run = hypot(rise, d * 0.5);
  const body = mat('shingle', tint);
  const eave = mat('stucco', trim);
  for (const sign of [-1, 1]) {
    const slope = at(0, 0, sign * d * 0.5, -(sign - 1) * PI * 0.5, a);
    slope.rotation.order = 'YXZ';
    slope.rotation.x = atan2(2 * rise, d);
    box(slope, w, 0.106, run, body, 0, 0, -run * 0.5, 1.53);
    box(slope, w, 0.133, 0.1, eave, 0, -0.045, -0.017);
    for (const side of [-1, 1]) box(slope, 0.088, 0.175, run + 0.048, eave, side * w * 0.5, -0.054, -run * 0.5);
  }
  beam(a, [-w * 0.5 - 0.084, rise + 0.088, 0], [w * 0.5 + 0.084, rise + 0.088, 0], 0.193, 0.19, body);
}
export function post(g, x, y, z, h, m = iron(), r = 0.076) {
  const p = at(x, y, z, 0, g);
  cyl(p, r, r * 1.22, h, m, 0, 0, 0);
  cyl(p, r * 1.31, r * 1.82, 0.219, m, 0, 0, 0);
  for (const k of [0.31, h - 0.096, h - 0.25]) cyl(p, r * 1.252, r * 1.34, 0.048, brass(), 0, k, 0);
  return p;
}
export function beamwork(g, x, y, z, w, d, h, m = cedar(), r = 0.076) {
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) {
      const u = x + dx * w * 0.5,
        v = z + dz * d * 0.5;
      post(g, u, y, v, h, m, r);
      beam(g, [u, y + h - 0.58, v], [u - 0.622 * dx, y + h, v], r * 1.26, r * 1.25, m);
      beam(g, [u, y + h - 0.58, v], [u, y + h, v - 0.592 * dz], r * 1.26, r * 1.25, m);
    }
  for (const sign of [-1, 1]) {
    box(g, w + 0.3, 0.185, 0.151, m, x, y + h - 0.171, z + sign * d * 0.5);
    box(g, 0.157, 0.161, d + 0.18, m, x + sign * w * 0.5, y + h - 0.176, z);
  }
}
export function lamps(a, x, y, z, h = 2.44) {
  const g = a.fixed;
  const p = post(g, x, y, z, h, iron(), 0.061);
  const e = lamp(0xffd591, 0.137);
  turned(
    p,
    0,
    h - 0.038,
    0,
    [
      [0.079, 0],
      [0.175, 0.052],
      [0.147, 0.09],
      [0.17, 0.38],
      [0.216, 0.416],
      [0.081, 0.49],
      [0.041, 0.545],
    ],
    iron(),
    8,
  );
  cyl(p, 0.174, 0.158, 0.283, e, 0, h + 0.055, 0, 8);
  for (let i = 0; i < 4; i++)
    rod(
      p,
      [0.126 * sin(i * 1.57), h + 0.054, 0.126 * cos(i * 1.57)],
      [0.182 * sin(i * 1.57), h + 0.382, 0.182 * cos(i * 1.57)],
      0.012,
      iron(),
    );
  cyl(p, 0.227, 0.16, 0.042, brass(), 0, h + 0.385, 0, 8);
  const glow = haze(a.live, x, y + h + 0.15, z, 1.07);
  const lampLight = a.lamp(x, y + h - 0.008, z, 0xffbd6b, 0, 6.85);
  a.on(() => {
    const warm = a.hour > 3 ? 0 : clamp((a.hour - 0.98) * 1.2);
    lampLight.intensity = 5.3 * warm;
    glow.visible = warm > 0.1;
    glow.material.opacity = 0.371 * warm;
    e.emissiveIntensity = 0.14 + 1.3 * warm;
  });
  a.pillar(x, z, 0.092, y + h + 0.49, y);
}
export function bulbs(g, a, b, sag, n = 14) {
  const cord = iron(),
    glass = lamp(0xffe6b5, 0.43);
  slack(g, a, b, sag, 0.012, cord);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const [x, y, z] = a.map((x, k) => x + (b[k] - x) * t - (k === 1 ? 4 * sag * t * (1 - t) : 0));
    cyl(g, 0.022, 0.023, 0.064, cord, x, y - 0.058, z, 6);
    egg(g, x, y - 0.086, z, 0.045, 0.056, 0.045, glass, 6);
  }
}
export function bench(a, x, y, z, yaw = 0) {
  const g = at(x, y, z, yaw, a.fixed);
  const m = cedar(0xc58557),
    metal = iron();
  for (let i = 0; i < 4; i++) box(g, 1.53, 0.042, 0.108, m, 0, 0.379, (i - 1.5) * 0.123);
  for (let i = 0; i < 3; i++) {
    const plank = at(0, 0.542 + i * 0.139, -0.208 - i * 0.024, 0, g);
    plank.rotation.x = -0.173;
    box(plank, 1.594, 0.114, 0.036, m, 0, -0.054, 0);
    for (const u of [-0.62, 0.62]) egg(plank, u, 0, 0.021, 0.013, 0.012, 0.006, brass());
  }
  for (const u of [-0.616, 0.616]) {
    rod(g, [u, 0, 0.225], [u, 0.371, 0.169], 0.032, metal);
    rod(g, [u, 0, -0.211], [u, 0.381, -0.186], 0.032, metal);
    rod(g, [u, 0.364, -0.23], [u, 0.364, 0.23], 0.029, metal, true);
    rod(g, [u, 0.337, -0.201], [u, 0.889, -0.296], 0.022, metal);
    rod(g, [u, 0.419, 0.155], [u, 0.557, 0.12], 0.024, metal);
    rod(g, [u, 0.557, 0.12], [u, 0.557, -0.23], 0.025, metal);
  }
  shade(g, 0, 0, 0, 2.08, 0.966);
  const side = abs(sin(yaw)) > 0.707,
    c = cos(yaw),
    s = sin(yaw);
  a.block(x, z, side ? 0.474 : 1.52, side ? 1.52 : 0.474, y + 0.42, y + 0.328);
  a.block(x - s * 0.225, z - c * 0.225, side ? 0.081 : 1.58, side ? 1.58 : 0.081, y + 0.878, y + 0.32);
  for (const u of [-0.613, 0.613])
    a.block(x + c * u, z - s * u, side ? 0.456 : 0.084, side ? 0.084 : 0.456, y + 0.552, y);
}
export function crate(g, x, y, z, w = 0.62, h = 0.44, d = 0.47, dir = 0, open = false) {
  const p = at(x, y, z, dir, g),
    m = cedar(0xe9b87e);
  box(p, w, 0.035, d, m, 0, 0, 0);
  if (!open) box(p, w, 0.025, d, m, 0, h - 0.025, 0);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      box(p, w, 0.293 * h, 0.024, m, 0, 0.026 + (j * (h - 0.031)) / 3, s * (d - 0.022) * 0.5);
      box(p, 0.024, h * 0.297, d, m, s * (w - 0.024) * 0.5, 0.026 + (j * (h - 0.031)) / 3, 0);
    }
    for (const u of [-1, 1])
      box(p, 0.054, h + 0.002, 0.042, cedar(0xbb9163), u * (w - 0.061) * 0.5, 0, s * (d - 0.026) * 0.5);
  }
  shade(p, 0, 0, 0, w * 1.73, d * 1.83);
  return p;
}
export function barrel(g, x, y, z, h = 0.758) {
  const r = h * 0.32;
  const shell = turned(
    g,
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.9, 0],
      [r, 0.32 * h],
      [r, 0.68 * h],
      [r * 0.882, h],
      [0, h],
    ],
    cedar(0xcb9e66),
    16,
  );
  for (const k of [0.037, 0.279, 0.703, 0.96])
    cyl(
      g,
      r * (k < 0.16 || k > 0.8 ? 0.934 : 1.013),
      r * (k < 0.16 || k > 0.8 ? 0.934 : 1.013),
      h * 0.043,
      iron(),
      x,
      y + h * k,
      z,
      16,
    );
  shade(g, x, y, z, r * 3.43, r * 3.43);
  return shell;
}
export function pot(g, x, y, z, size = 0.65, kind = 'aloe', m = mat('stucco', 0xb45433)) {
  const r = 0.143 * size,
    h = 0.312 * size;
  cyl(g, r, r * 0.713, h, m, x, y, z, 12);
  cyl(g, r * 1.14, r * 1.14, h * 0.159, m, x, y + h * 0.84, z, 12);
  cyl(g, r * 0.91, r * 0.91, 0.014, mat('mulch'), x, y + h - 0.006, z);
  if (kind === 'marigold') {
    object(g, 'leaves', x, y + h - 0.034, z, size * 0.292, 0.71 * x);
    for (let i = 0; i < 4; i++)
      object(
        g,
        kind,
        x + r * 0.54 * cos(1.576 * i),
        y + h - 0.036,
        z + r * 0.54 * sin(1.576 * i),
        size * (0.503 + 0.163 * cos(i)),
        0.72 * x + i * 1.34,
      );
  } else if (kind === 'aloe') object(g, kind, x, y + 0.026, z, size * 0.909, 0.72 * x);
  else object(g, kind, x, y + h - 0.013, z, size - h, 0.72 * x);
  shade(g, x, y, z, 3.02 * r, 3.02 * r);
}

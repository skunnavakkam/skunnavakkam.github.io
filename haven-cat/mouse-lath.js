// The hidden side of the inn. Each bay shows some of the original lath,
// plaster keys, window weights, the old knob-and-tube run and repairs.
import {
  T,
  box,
  cyl,
  mat,
  flat,
  place,
  mesh,
  wire,
  egg,
  disk,
  glow,
  shadow,
  wood,
  copper,
  metal,
  rust,
  coal,
  nail,
  ring,
  brass,
  label,
  rng,
  sin,
  cos,
  abs,
  min,
  max,
  PI,
} from './mouse-craft.js';
import { holes, length, corner } from './mouse-path.js';
import { lineY, launch, jam } from './mouse-rail.js';

const studX = [
  0.066, 0.349, 1.155, 1.98, 2.512, 3.358, 4.366, 5.235, 6.045, 6.416, 7.104, 7.902, 8.637, 9.417, 9.779, 10.287,
  11.202, 12.011, 12.687, 13.423, 14.127, 15.02, 15.891, 16.656, 17.528, 18.315, 19.457, 20.399, 21.202, 22.001,
  22.954, 23.669, 24.583, 25.456, 26.216, 26.919, 27.778, 28.707, 29.145,
];

function knotholes(a, q) {
  const n = q.id % 3;
  const inside = q.side > 0;
  const g = a.group(q.u),
    x = 0;
  const w = 0.108,
    h = 0.127,
    timber = wood(0x64412f);
  // A thin section of the house behind the opening. The heat of the wood,
  // the sky and the leaves change colour through the day.
  const wash = new T.MeshBasicMaterial({ color: 0xffce90 });
  const opening = box(g, 0.214, h, 0.022, wash, x, 0, -0.173);
  opening.castShadow = false;
  const pane = place(g, 0, 0, -0.161);
  if (inside) {
    const color = flat(0xae7554, { emissive: 0xbc7c42, emissiveIntensity: 0.54 });
    box(pane, 0.212, 0.036, 0.01, color, 0, 0, 0);
    for (let i = -4; i <= 4; i++)
      box(pane, 0.002, 0.036, 0.002, timber, i * 0.032, 0, 0.007).rotation.z = i * 0.14;
    box(pane, 0.212, 0.012, 0.003, wood(0x96604f), 0, 0.069, 0);
    for (const z of [-0.088, 0.084])
      box(pane, 0.012, 0.118, 0.01, wood(0x674536), z, 0, 0.018).rotation.z = sin(z) * 0.45;
  } else {
    for (let i = 0; i < 8; i++) {
      const leaf = egg(
        pane,
        flat(i % 2 ? 0x86b056 : 0xbcc461, { emissive: 0x66781e, emissiveIntensity: 0.43 }),
        0.087 * sin(i * 3.51),
        0.031,
        -0.003 + 0.002 * i,
        0.035,
        0.014,
        0.009,
      );
      leaf.rotation.z = sin(i * 8.31);
    }
  }
  box(g, w * 2 + 0.006, 0.022, 0.109, wood(0xd9ac74), 0, -0.017, -0.106, 0.2);
  for (const s of [-1, 1]) {
    box(g, 0.035, 0.148, 0.077, timber, s * (w + 0.012), 0, -0.124);
    box(g, 0.009, 0.129, 0.064, wood(0xa0745b), s * w, 0, -0.106);
    nail(g, s * (w + 0.008), 0.109, -0.084);
  }
  const lintel = box(g, 0.284, 0.023, 0.098, wood(0x996847), 0, h, -0.11, 0.327);
  lintel.rotation.z = 0.017 * sin(q.u * 3.16);
  const plaque = place(g, 0.006, 0.183, -0.091, sin(q.u * 1.11) * 0.231);
  plaque.rotation.z = cos(q.u * 0.78) * 0.055;
  box(plaque, 0.179, 0.055, 0.012, mat('oak', 0x5e4125), 0, -0.0275, 0, 0.21);
  label(plaque, 0, 0, 0.0065, q.name, 0.169, 0.046, '#234943', '#ffe4a5', 1);
  for (const s of [-1, 1]) nail(plaque, s * 0.076, 0.013, 0.007, 0.0031);
  const red = mat('linen', 0xc03324);
  wire(
    g,
    [
      [-0.119, 0.093, -0.078],
      [-0.114, 0.011, 0.032],
      [-0.029, 0.006, 0.079],
      [0.062, 0.002, 0.044],
      [0.105, 0.003, -0.074],
    ],
    0.0028,
    red,
  );
  ring(g, 0.02, 0.0024, brass(), 0.087, 0.095, -0.082);
  shadow(g, 0, 0.0005, -0.056, 0.36, 0.23, 0.44);
  const halo = glow(g, 0, 0.052, -0.087, 0.348, 0.461);
  const shaft = cone(g, 0.045, 0.052, -0.09, -0.074, 0.047, 0.285, 0.12);
  a.frame((dt, t, loc, dark) => {
    wash.color
      .set(inside ? 0xffd797 : 0xc8f3ef)
      .lerp(new T.Color(inside ? 0xffb564 : 0x6485b4), dark)
      .multiplyScalar(2.14 - 0.76 * dark);
    const fade = inside ? 1 : 0.99 - 0.7 * dark;
    halo.material.opacity = (0.423 + 0.02 * sin(t + n)) * fade;
    shaft.material.opacity = 0.073 * fade;
    const d = abs(loc - q.u);
    if (d < 1.05) {
      a.doorGlow.position.set(q.u, 0.088, -0.09);
      a.doorGlow.color.copy(wash.color);
      a.doorGlow.intensity = 0.184 * (1 - d / 1.05) * fade;
    }
  });
}
// A thin shaft of stray light in a dusty cavity.
export function cone(g, x, y, z, dx, dy, dz, w) {
  const tip = new T.Vector3(x, y, z),
    end = new T.Vector3(dx, dy, dz);
  const a = new T.MeshBasicMaterial({
    color: 0xffe0ae,
    transparent: true,
    opacity: 0.057,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const c = mesh(g, new T.CylinderGeometry(w * 0.557, w, tip.distanceTo(end), 18, 1, true), a);
  c.castShadow = false;
  c.position.copy(tip).lerp(end, 0.5);
  c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tip.sub(end).normalize());
  return c;
}
export function lantern(a, x, y, { length = 0.14, shade = 0xb43b2c } = {}) {
  const g = a.group(x);
  const o = place(g, 0, y + length, -0.039);
  wire(
    o,
    [
      [0, 0, 0],
      [0, -length, 0],
    ],
    0.0027,
    coal(),
  );
  const l = place(o, 0, -length, 0);
  const canopy = metal(shade);
  cyl(l, 0.015, 0.038, 0.022, canopy, 0, 0.008, 0, 18);
  cyl(l, 0.039, 0.039, 0.003, brass(), 0, 0.007, 0, 18);
  cyl(l, 0.01, 0.01, 0.021, brass(), 0, 0.024, 0);
  const lamp = egg(
    l,
    flat(0xffefbd, { emissive: 0xffb647, emissiveIntensity: 3.91 }),
    0,
    0.004,
    0,
    0.012,
    0.017,
    0.012,
  );
  lamp.castShadow = false;
  glow(l, 0, -0.002, 0, 0.209, 0.76);
  shadow(l, 0, 0.013, -0.079, 0.42, 0.39, 0.69, true);
  a.lamps.push([x, y]);
  a.frame((dt, t, u) => {
    if (abs(x - u) < 1.84) o.rotation.z = 0.039 * sin(t * 2.04 + x * 10.51);
  });
}
export function timber(a) {
  const random = rng(1561);
  const timber = wood(0x855236),
    rim = wood(0xbf8655);
  const red = mat('linen', 0xba3e29),
    green = mat('linen', 0x417676);
  const plaster = [0xc2a488, 0xae7253, 0x926b57, 0xc4b692, 0x638680, 0x79887e, 0xb9aa8d];
  const holeAt = (x, w) => holes.some((q) => abs(q.u - x) < w / 2 + 0.119);
  for (let i = -1; i < 37; i++) {
    const u = 0.402 + i * 0.827,
      g = a.group(u);
    const sub = u < corner ? 0 : u < 17 ? 1 : u < 21 ? 2 : u < 25.4 ? 3 : 4;
    // The foreground beam is split on its hidden side. Dark wedges trace
    // the cut into the floor and keep the nearest fibres in silhouette.
    box(g, 0.829, 0.112, 0.306, timber, 0, -0.121, -0.006, 0.275);
    for (let j = 0; j < 3; j++)
      box(g, 0.828, 0.022, 0.095, mat('deck', 0xe3b685), 0, -0.022, (j - 1) * 0.096, 0.319);
    box(g, 0.83, 0.009, 0.023, rim, 0, -0.015, 0.139, 0.37);
    box(g, 0.83, 0.184, 0.132, mat('cedar', 0x443028), 0, -0.266, 0.156, 0.307);
    const p = mat(sub === 4 ? 'brick' : 'stucco', plaster[(sub + Math.round(random())) % plaster.length]);
    for (let j = 0; j < 8; j++) {
      const y = j * 0.085;
      const strip = random() < 0.48;
      const color = strip ? wood([0x895436, 0x774832, 0x693a29][(random() * 3) | 0]) : p;
      const lath = (l, r) => {
        if (l > r - 0.001) return;
        const x = (l + r) / 2;
        box(g, r - l + 0.003, 0.085, 0.03, wood(0x493325), x, y, -0.143, 0.42);
        box(
          g,
          r - l,
          0.079 + random() * 0.006,
          0.013,
          color,
          x,
          y + 0.002,
          -0.125 - random() * 0.005,
          0.239 + random() * 0.368,
        );
        if (strip && r - l > 0.22) nail(g, l + 0.047, y + 0.039, -0.118);
      };
      let from = -0.4135;
      if (j <= 1)
        for (const q of holes) {
          if (abs(q.u - u) > 0.54) continue;
          const x = q.u - u;
          lath(from, min(0.4135, x - 0.107));
          from = max(from, x + 0.107);
        }
      lath(from, 0.4135);
    }
    box(g, 0.831, 0.88, 0.082, wood(0x4c3528), 0, 0.632, -0.131, 0.342);
    box(g, 0.836, 0.136, 0.31, wood(0x77432d), 0, 0.645, -0.005, 0.471);
    box(g, 0.83, 0.111, 0.052, wood(0x74553f), 0, 0.725, 0.143, 0.263);
    shadow(g, 0, 0.012, -0.101, 1.32, 0.17, 0.31, true);
    shadow(g, 0, 0.648, -0.103, 1.34, 0.31, 0.34, true);
    for (let b = 0; b < 39; b++) {
      const x = random() * 0.804 - 0.402,
        z = random() < 0.53 ? -0.063 - random() * 0.047 : 0.079 + random() * 0.062;
      const m = random();
      const o = box(
        g,
        0.005 + m * 0.021,
        0.002 + 0.004 * random(),
        0.004,
        m > 0.48 ? rim : plasterStone(),
        x,
        -0.001,
        z,
      );
      o.rotation.set(0.19, random() * PI, 0.14);
    }
    for (let j = 0; j < 4; j++)
      if (random() > 0.18) {
        const x = random() * 0.658 - 0.346,
          z = 0.102 + random() * 0.03;
        egg(g, random() < 0.5 ? flat(0xd69b54) : plasterStone(), x, 0.003, z, 0.009, 0.003, 0.003).rotation.y =
          PI * random();
      }
  }
  // Studs have gnawed paths at ground height, and the cable holes above.
  for (const [i, x] of studX.entries()) {
    const g = a.group(x),
      s = i % 2 ? 1 : -1;
    const m = mat('cedar', [0x89583e, 0x9c7854, 0x865434, 0xc18f56][i % 4]);
    const post = box(g, 0.064, 0.768, 0.062, m, 0, 0, -0.087, 0.227);
    post.rotation.z = 0.013 * sin(i * 207);
    for (const y of [0.057, 0.468, 0.575]) {
      nail(g, 0, y, -0.054);
    }
    shadow(g, 0.012, 0.32, -0.099, 0.247, 1.14, 0.74, true);
    shadow(g, 0, 0.0005, -0.057, 0.217, 0.161, 0.72);
    if (i % 3 !== 0) {
      const block = box(g, 0.069, 0.176, 0.19, wood(0x755032), 0, 0.573, -0.012, 0.29);
      block.rotation.z = 0.026 * s;
      nail(g, 0.007, 0.613, 0.081, 0.007);
    }
    if (i % 4 === 1) {
      const x0 = 0.195 * s;
      const tip = new T.Vector3(x0, 0.62, -0.068);
      const cable = wire(g, [[0, 0.372, -0.087], tip.toArray()], 0.012, rim);
      cable.scale.x = 1.292;
    }
    const next = studX[i + 1];
    if (next) {
      const w = next - x;
      for (const j of [0, 1]) {
        const h = 0.545 + 0.014 * j;
        wire(
          g,
          [
            [0, h, -0.042],
            [w * 0.2, h - 0.024, -0.083],
            [w * 0.78, h - 0.071 - 0.004 * j, -0.079],
            [w, h, -0.042],
          ],
          0.004,
          j ? green : red,
          12,
        );
      }
    }
  }
  // The ends are capped in the foreground too, so the path reads as a
  // physical space even when the camera pulls right up to a corner.
  for (const sign of [-1, 1]) {
    const g = a.group(sign === -1 ? 0 : length);
    const trim = wood(0x845335);
    box(g, 0.078, 0.762, 0.274, trim, 0.039 * sign, -0.092, -0.003, 0.3);
    for (let i = 0; i < 7; i++) {
      box(
        g,
        0.431,
        0.11,
        0.208,
        wood(i % 2 ? 0x4a3125 : 0x50362c),
        sign * 0.249,
        0.111 * i - 0.067,
        -0.014,
        0.202,
      );
      if (i % 2) nail(g, 0.043 * sign, 0.11 * i, 0.143, 0.008);
    }
    box(g, 0.052, 0.7, 0.022, rim, sign * 0.013, -0.036, 0.125, 0.366);
    box(g, 0.145, 0.021, 0.232, brass(), sign * 0.026, -0.011, 0.003);
  }
  for (const q of holes) knotholes(a, q);
  // Old hot-water riser on the inner corner, with a band of verdigris.
  for (const [x, r] of [
    [9.629, 0.044],
    [9.757, 0.022],
    [14.215, 0.024],
    [17.786, 0.021],
    [22.981, 0.027],
    [25.926, 0.037],
  ]) {
    const g = a.group(x);
    cyl(g, r, r, 0.675, copper(), 0, 0, -0.065, 18);
    for (const y of [0.029, 0.316, 0.55]) {
      cyl(g, r + 0.006, r + 0.006, 0.034, metal(y === 0.316 ? 0x649586 : 0xae7148), 0, y, -0.065, 18);
      for (const h of [0, 0.03]) cyl(g, r + 0.008, r + 0.008, 0.004, brass(), 0, y + h, -0.065, 18);
    }
    if (r > 0.025) {
      const valve = place(g, 0, 0.329, -0.003);
      ring(valve, 0.059, 0.006, red, 0, 0, 0);
      disk(valve, 0.016, 0.017, brass(), 0, 0, 0);
      for (let j = 0; j < 3; j++) box(valve, 0.116, 0.007, 0.006, red, 0, -0.004, 0).rotation.z = (j * PI) / 3;
      nail(g, 0, 0.329, 0.006, 0.007);
    }
  }
  for (const [i, x] of [
    1.38, 3.815, 5.635, 7.806, 10.263, 11.792, 14.697, 16.389, 17.822, 19.664, 22.264, 24.276, 25.774, 27.626,
    28.918,
  ].entries()) {
    lantern(a, x, i % 3 === 1 ? 0.535 : 0.417, { shade: i % 3 ? 0x2e756d : 0xc23024, length: 0.21 });
  }
}
function plasterStone() {
  return flat(0xb69e83);
}

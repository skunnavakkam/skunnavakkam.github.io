// The roof station. The screw heads, the engraving and a little folding
// telescope were made to be seen at the level of a cat's eyes.
import { THREE as T, flat, mat, solid, canvasTex, cyl, box } from './engine.js';
import { at, arc, rod, mesh, turned, cushion } from './details.js';
import { coverWithMesh } from './shapes.js';
import { shop } from './roof-work.js';
const { PI, sin, cos } = Math;
const brassColor = 0xe1a34d;
const above = 8.562;
const circle = (g, x, y, z, r, d, m) => {
  const ring = mesh(g, new T.TorusGeometry(r, d, 6, 32), m, x, y, z);
  ring.rotation.x = PI / 2;
  return ring;
};
function craft() {
  return {
    green: mat('sail', 0x439292, { side: T.DoubleSide }),
    rim: mat('sail', 0xffde99, { side: T.DoubleSide }),
    band: flat(0xb96325, { metalness: 0.51, roughness: 0.4 }),
    gild: flat(brassColor, { metalness: 0.56, roughness: 0.31 }),
    shadow: flat(0x352125),
    foot: mat('cedar', 0x8d4f25),
    ink: flat(0x184044, { roughness: 0.45, metalness: 0.24 }),
  };
}
function card(texture, base, x, y, z, w, h, rot = 0) {
  const m = mesh(base, new T.PlaneGeometry(w, h), flat(0xffffff, { map: texture }), x, y, z);
  m.rotation.order = 'YXZ';
  m.rotation.x = -PI / 2;
  m.rotation.y = rot;
}
function compass(g, x, z, r, y) {
  const tex = canvasTex(768, 768, (ctx, w, h) => {
    ctx.translate(w / 2, h / 2);
    const gold = '#f1c886';
    ctx.fillStyle = '#163537';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.font = 'bold 50px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ring = (r, w, color = gold) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, 2 * PI);
      ctx.stroke();
    };
    ring(356, 8);
    ring(344, 2);
    ring(315, 2);
    ring(226, 3);
    ring(202, 1);
    for (let i = 0; i < 120; i++) {
      ctx.rotate((2 * PI) / 120);
      ctx.fillStyle = gold;
      ctx.fillRect(-2, 320, i % 5 === 4 ? 5 : 2, i % 5 === 4 ? 21 : 10);
    }
    for (let i = 0; i < 16; i++) {
      const l = i % 4 === 0 ? 239 : i % 2 === 0 ? 192 : 123;
      ctx.fillStyle = gold;
      if (i % 4 === 0) ctx.fillText('NESW'[i / 4], 0, -274);
      for (const s of [-1, 1]) {
        ctx.fillStyle = s === 1 ? (i === 0 ? '#ff7e59' : '#64aea9') : gold;
        ctx.beginPath();
        ctx.moveTo(0, -l);
        ctx.lineTo(0, 0);
        ctx.lineTo(s * 36, -38);
        ctx.closePath();
        ctx.fill();
      }
      ctx.rotate(PI / 8);
    }
    ctx.fillStyle = '#142d2d';
    ctx.beginPath();
    ctx.arc(0, 0, 51, 0, 2 * PI);
    ctx.fill();
    ring(49, 5);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = gold;
      ctx.fillRect(-365, -365, 45, 7);
      ctx.fillRect(-365, -365, 7, 45);
      ctx.rotate(PI / 2);
    }
  });
  const { band, gild } = craft();
  box(g, r * 2 + 0.062, 0.014, r * 2 + 0.062, band, x, y, z);
  card(tex, g, x, y + 0.0145, z, 2 * r, 2 * r);
  cyl(g, 0.027, 0.035, 0.017, gild, x, y + 0.015, z, 14);
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) cyl(g, 0.011, 0.012, 0.009, gild, x + r * dx, y + 0.015, z + r * dz, 8);
}
function telescope(g, x, z, y, yaw) {
  const { gild, foot, band, shadow, ink } = craft();
  const stand = at(x, y, z, yaw, g);
  const bars = [];
  for (let n = 0; n < 3; n++) {
    const u = (2 * PI * (n + 0.5)) / 3;
    const a = [0.056 * sin(u), 0.748, 0.056 * cos(u)],
      b = [0.377 * sin(u), 0.009, 0.377 * cos(u)];
    rod(stand, a, b, 0.027, foot, true);
    for (const f of [0.04, 0.18, 0.81, 0.97]) {
      const mid = a.map((p, i) => p * (1 - f) + b[i] * f);
      rod(
        stand,
        mid,
        mid.map((p, i) => p + 0.049 * (b[i] - a[i])),
        0.034,
        f === 0.18 ? gild : band,
        true,
      );
    }
    bars.push(a.map((p, i) => p * 0.315 + b[i] * 0.685));
  }
  for (let k = 0; k < 3; k++) rod(stand, bars[k], bars[(k + 1) % 3], 0.011, gild);
  cyl(stand, 0.134, 0.14, 0.069, band, 0, 0.718, 0, 18);
  cyl(stand, 0.111, 0.117, 0.046, gild, 0, 0.783, 0, 18);
  cyl(stand, 0.091, 0.1, 0.098, ink, 0, 0.82, 0, 18);
  for (const s of [-1, 1]) {
    box(stand, 0.04, 0.241, 0.098, band, s * 0.115, 0.818, 0);
    rod(stand, [s * 0.09, 0.998, 0], [s * 0.173, 0.998, 0], 0.04, gild);
    rod(stand, [s * 0.165, 0.998, 0], [s * 0.192, 0.998, 0], 0.026, ink);
  }
  const tube = at(0, 1, 0, 0, stand);
  tube.rotation.x = 1.267;
  const barrel = (start, end, r, m, w = r) => cyl(tube, w, r, end - start, m, 0, start, 0, 24);
  barrel(-0.616, -0.564, 0.039, shadow);
  barrel(-0.564, -0.333, 0.034, gild);
  barrel(-0.458, -0.32, 0.051, band);
  barrel(-0.327, 0.349, 0.071, ink, 0.098);
  barrel(0.333, 0.521, 0.115, gild, 0.135);
  for (const [u, r] of [
    [-0.524, 0.036],
    [-0.439, 0.054],
    [-0.348, 0.071],
    [-0.31, 0.083],
    [-0.22, 0.081],
    [-0.062, 0.092],
    [0.096, 0.098],
    [0.215, 0.102],
    [0.282, 0.106],
    [0.333, 0.121],
    [0.392, 0.126],
    [0.505, 0.14],
  ]) {
    barrel(u, u + 0.02, r, gild);
    circle(tube, 0, u, 0, r, 0.004, band);
  }
  barrel(-0.62, -0.616, 0.025, ink);
  const lens = flat(0x366578, { roughness: 0.11, metalness: 0.65, emissive: 0x123241, emissiveIntensity: 0.31 });
  barrel(0.528, 0.533, 0.118, lens);
  circle(tube, 0, 0.533, 0, 0.126, 0.009, shadow);
  for (const k of [-0.235, 0.051]) rod(tube, [0.058, k, 0], [0.13, k, 0], 0.015, gild);
  cyl(tube, 0.027, 0.027, 0.425, band, 0.13, -0.301, 0);
  cyl(tube, 0.022, 0.022, 0.09, shadow, 0.13, -0.39, 0);
  cyl(tube, 0.037, 0.037, 0.057, gild, 0.13, 0.115, 0);
  solid(x - 0.236, z - 0.224, x + 0.236, z + 0.224, y + 0.96, y);
  const a = sin(yaw),
    b = cos(yaw);
  solid(
    x - a * 0.577 - 0.124,
    z - b * 0.58 - 0.118,
    x + a * 0.525 + 0.124,
    z + b * 0.53 + 0.118,
    y + 1.087,
    y + 0.812,
  );
}
function sail(g, x1, x2, z1, z2, y) {
  const { green, rim, foot, band } = craft();
  const top = y + 1.525,
    mid = (z1 + z2) / 2;
  for (const x of [x1 + 0.081, x2 - 0.081]) {
    for (const z of [z1 + 0.064, z2 - 0.064]) {
      const post = at(x, y, z, 0, g);
      turned(
        post,
        0,
        0,
        0,
        [
          [0.064, 0],
          [0.063, 0.114],
          [0.039, 0.128],
          [0.036, 1.397],
          [0.058, 1.415],
          [0.057, 1.54],
          [0, 1.56],
        ],
        foot,
      );
      for (const h of [0.072, 0.14, 1.431]) cyl(post, 0.061, 0.061, 0.018, band, 0, h, 0, 10);
      solid(x - 0.041, z - 0.041, x + 0.041, z + 0.041, top + 0.056, y);
    }
    for (const z of [z1, z2]) rod(g, [x, top - 0.037, z], [x, top + 0.415, mid], 0.035, foot, true);
  }
  for (const [z, h] of [
    [z1, 0],
    [z2, 0],
    [mid, 0.464],
  ])
    rod(g, [x1, top - 0.021 + h, z], [x2, top - 0.021 + h, z], 0.022, band);
  const cuts = [0, 0.13, 0.168, 0.85, 0.89, 1];
  const pts = [],
    idx = [];
  for (let side of [-1, 1]) {
    const v = (x, t) => [
      x1 + x,
      top + 0.465 * t - 0.055 * sin(PI * t) - 0.04 * sin((PI * x) / (x2 - x1)),
      mid + (1 - t) * side * (z2 - z1) * 0.5,
    ];
    const strip = (a, b, i, j, cloth) => {
      const pos = [v(a, i), v(b, i), v(b, j), v(a, j)].flat(),
        index = [0, 1, 2, 0, 2, 3];
      const k = pts.length / 3;
      pts.push(...pos);
      idx.push(...index.map((i) => k + i));
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute([a, i, b, i, b, j, a, j], 2));
      geo.setIndex(index);
      geo.computeVertexNormals();
      mesh(g, geo, cloth);
    };
    for (let i = 0; i < 10; i++) {
      const a = ((x2 - x1) * i) / 10,
        b = ((x2 - x1) * (i + 1)) / 10;
      for (let j = 0; j < cuts.length - 1; j++)
        strip(a, b, cuts[j], cuts[j + 1], j === 1 || j === 3 ? rim : green);
      const trim = mesh(
        g,
        new T.CircleGeometry((b - a) / 2, 10, PI, PI),
        i % 2 === 0 ? green : rim,
        x1 + (a + b) / 2,
        top - 0.018,
        mid + side * (z2 - z1) * 0.5,
      );
      trim.scale.y = 0.62;
    }
  }
  coverWithMesh(solid(x1, z1, x2, z2, top + 0.52, top - 0.082), pts, idx);
}
export function lamp(g, x, y, z, bulb) {
  const { gild, band, shadow } = craft();
  const base = at(x, y, z, 0, g);
  cyl(base, 0.093, 0.113, 0.074, band, 0, 0, 0, 8);
  cyl(base, 0.091, 0.091, 0.211, bulb, 0, 0.068, 0, 8);
  for (let i = 0; i < 4; i++)
    rod(
      base,
      [0.094 * sin((i * PI) / 2), 0.066, 0.094 * cos((i * PI) / 2)],
      [0.094 * sin((i * PI) / 2), 0.29, 0.094 * cos((i * PI) / 2)],
      0.009,
      shadow,
    );
  turned(
    base,
    0,
    0.265,
    0,
    [
      [0.093, 0],
      [0.114, 0.026],
      [0.114, 0.037],
      [0.057, 0.072],
      [0.039, 0.104],
      [0.041, 0.138],
      [0.02, 0.148],
      [0, 0.149],
    ],
    gild,
    12,
  );
  circle(base, 0, 0.451, 0, 0.046, 0.007, band).rotation.x = 0;
  solid(x - 0.095, z - 0.095, x + 0.095, z + 0.095, y + 0.396, y);
}
function cupWind(g, x, z, y) {
  const { ink, gild, band, rim } = craft();
  cyl(g, 0.024, 0.047, 1.658, ink, x, y, z, 12);
  for (const h of [0.069, 0.614, 1.23, 1.626]) cyl(g, 0.056, 0.058, 0.067, gild, x, y + h, z, 12);
  solid(x - 0.049, z - 0.049, x + 0.049, z + 0.049, y + 1.71, y);
  for (const s of [-1, 1]) {
    rod(g, [x + s * 0.285, y + 1.257, z], [x, y + 1.257, z], 0.012, band);
    rod(g, [x, y + 1.257, z + s * 0.273], [x, y + 1.257, z], 0.012, band);
  }
  const vane = at(x, y + 1.777, z, 0, new T.Group());
  cyl(vane, 0.028, 0.03, 0.208, band, 0, -0.12, 0);
  for (let i = 0; i < 3; i++) {
    const arm = at(0, 0, 0, (i * PI * 2) / 3, vane);
    rod(arm, [0, 0, 0], [0, 0, 0.263], 0.012, gild);
    const bowl = mesh(arm, new T.SphereGeometry(0.077, 10, 6, 0, PI), band, 0, 0, 0.259);
    bowl.rotation.y = PI / 2;
    const light = mesh(arm, new T.SphereGeometry(0.073, 10, 6, 0, PI), rim, 0, 0, 0.259);
    light.rotation.y = PI / 2;
    circle(arm, 0, 0, 0.259, 0.077, 0.007, gild).rotation.z = PI / 2;
  }
  return vane;
}
function bedding(g, x, z, y) {
  const { foot, band } = craft();
  const red = mat('sail', 0xb14536),
    flax = mat('sail', 0xe8bf8b);
  const b = at(x, y, z, 0, g);
  for (const dz of [-0.259, 0.259]) box(b, 1.33, 0.113, 0.064, foot, 0, 0, dz);
  for (const dx of [-0.604, 0.604]) box(b, 0.062, 0.16, 0.636, foot, dx, 0, 0);
  cushion(b, 0, 0.11, 0, 1.168, 0.19, 0.628, red, 0.058);
  for (const dx of [-0.386, -0.451]) cushion(b, dx, 0.167, 0, 0.034, 0.088, 0.636, flax, 0.012);
  cushion(b, 0.324, 0.237, 0.035, 0.378, 0.132, 0.458, flax, 0.069).rotation.y = -0.228;
  for (const z of [-0.312, 0.312]) for (const x of [-0.59, 0.59]) cyl(b, 0.018, 0.019, 0.015, band, x, 0.154, z);
  solid(x - 0.667, z - 0.314, x + 0.667, z + 0.314, y + 0.203, y);
}
function charts(g, x, z, y) {
  const { foot, band, gild, rim } = craft();
  // Brass-bound map case, coiled cables and a glass pickle jar of pegs.
  const bench = at(x, y, z, 0, g);
  box(bench, 0.581, 0.407, 0.866, foot, 0, 0.011, 0, 0.651);
  for (const dz of [-0.334, 0.334]) {
    box(bench, 0.603, 0.432, 0.034, band, 0, 0, dz);
    box(bench, 0.042, 0.058, 0.109, gild, 0.289, 0.26, dz);
  }
  box(bench, 0.614, 0.023, 0.866, foot, 0, 0.364, 0, 0.7);
  solid(x - 0.303, z - 0.438, x + 0.303, z + 0.438, y + 0.439, y);
  for (let i = 0; i < 3; i++) {
    const roll = at(-0.03 + i * 0.076, 0.49, -0.16 + 0.065 * i, i * 0.33, bench);
    rod(roll, [-0.21, 0.056, 0], [0.203, 0.056, 0], 0.049, rim);
    rod(roll, [-0.081, 0.056, 0], [-0.054, 0.056, 0], 0.052, band);
    rod(roll, [0.091, 0.056, 0], [0.113, 0.056, 0], 0.052, band);
    roll.position.y = 0.415;
  }
  for (let i = 0; i < 4; i++)
    circle(bench, -0.083, 0.442 + 0.031 * i, 0.214, 0.109 + 0.009 * cos(i), 0.018, mat('cane', 0xc79057));
  const jar = at(0.14, 0.419, 0.289, 0, bench);
  cyl(jar, 0.076, 0.071, 0.158, flat(0x559795, { roughness: 0.19 }), 0, 0, 0, 12);
  cyl(jar, 0.073, 0.08, 0.015, band, 0, 0.153, 0, 12);
  for (let i = 0; i < 6; i++)
    rod(jar, [0, 0.094, 0], [0.067 * sin(i), 0.229 + 0.049 * cos(i * 6.61), 0.067 * cos(i)], 0.012, foot);
}
export function weatherHouse(g) {
  const { pad, rail, post, iron, zinc } = shop(g);
  const y = above;
  pad(-19.488, 11.995, -14.625, 15.805, y);
  for (const x of [-19.27, -17.46, -14.8]) {
    rod(g, [x, y - 0.113, 12.006], [x, y - 0.113, 15.741], 0.048, iron, true);
    for (const z of [12.12, 15.65]) {
      const bottom = 8.477 - 0.624 * Math.abs(z - 13.75);
      post(x, z, bottom - 0.036, y - bottom - 0.108, 0.038, zinc);
      rod(g, [x, bottom, z], [x, y - 0.118, z * 0.4 + 13.75 * 0.6], 0.038, zinc);
    }
  }
  rail([-19.436, y, 12.052], [-19.436, y, 15.773], { rise: 0.5, rope: true });
  rail([-19.436, y, 15.765], [-17.724, y, 15.765], { rise: 0.463, rope: true });
  rail([-15.975, y, 15.765], [-14.658, y, 15.765], { rise: 0.487, rope: true });
  rail([-19.436, y, 12.017], [-17.032, y, 12.017], { rise: 0.505, rope: true });
  rail([-15.62, y, 12.017], [-14.663, y, 12.017], { rise: 0.505, rope: true });
  compass(g, -16.707, 13.759, 0.689, y + 0.002);
  telescope(g, -15.361, 14.998, y, 1.688);
  telescope(g, -15.361, 12.585, y, 1.688);
  sail(g, -19.427, -17.485, 12.065, 15.65, y);
  charts(g, -18.941, 12.732, y);
  bedding(g, -18.563, 15.162, y);
  const bulb = flat(0xffe6ad, { emissive: 0xffac4b, emissiveIntensity: 1.76 });
  lamp(g, -17.76, y, 15.563, bulb);
  lamp(g, -14.768, y, 12.159, bulb);
  arc(
    g,
    [
      [-19.15, y + 1.486, 12.131],
      [-18, y + 1.245, 12.152],
      [-17.616, y + 1.492, 12.131],
    ],
    0.008,
    zinc,
  );
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.4) / 6;
    const hook = at(-19.201 + 1.586 * u, y + 1.45 - 0.255 * sin(PI * u), 12.161, i * 4.29, g);
    rod(hook, [0, 0, 0], [0, -0.118, 0], 0.006, iron);
    cyl(hook, 0.055, 0.054, 0.099, bulb, 0, -0.197, 0, 8);
    cyl(hook, 0.035, 0.064, 0.035, iron, 0, -0.107, 0, 8);
  }
  const wind = cupWind(g, -14.796, 15.549, y);
  return (group, W) => {
    group.add(wind);
    // These two oil lamps belong only to the raised watch. Suppress
    // their spill as soon as we switch to a file without the stair.
    const lights = [
      [-17.76, 15.563],
      [-14.768, 12.159],
    ].map(([x, z]) => {
      const l = new T.PointLight(0xffb160, 0, 3.65, 1.65);
      l.position.set(x, y + 0.372, z);
      W.sources.push(l);
      return l;
    });
    return (dt, t, on) => {
      const night = W.night ?? 0;
      bulb.emissiveIntensity = 0.65 + night * 1.44;
      lights[0].intensity = lights[1].intensity = on ? 0.264 + 2.4 * night : 0;
      wind.rotation.y += dt * (1.83 + 0.567 * cos(t * 0.681) + 0.938 * sin(t * 0.37));
    };
  };
}

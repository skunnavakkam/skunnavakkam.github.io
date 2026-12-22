import { T, flat, mat, box, cyl, at, arc, rod, mesh } from './steps-kit.js';
import { X } from './steps-chart.js';
import { index } from './steps-state.js';
import { dialog } from './hud.js';
import { route } from './paths.js';
import { clack, answerSound } from './sound.js';
const { abs, cos, sin, min, max } = Math;

// The lanyards all have visible lengths. The slotted guide at the end of
// a track is the real catch, not a separate timing or aiming screen.
export const ropes = {
  wash: [-20.43, 35.191, 3.326, 0, -1, 1.487],
  curtain: [17.349, 26.057, 6.622, 1, 0, 2.056],
  left: [-3.166, 14.061, 9.24, -1, 0, 1.727],
  right: [3.166, 14.061, 9.24, 1, 0, 1.727],
  creek: [-3.535, 36.123, 1.524, -1, 0, 1.766],
  street: [-6.037, 34.761, 1.524, 0, -1, 1.791],
  spare: [-5.653, 32.586, 1.524, 0, 1, 1.695],
};
// Two long-door cords turn once at a floor pulley. The far end of a
// run is the beginning of the next, in the same physical space.
export const returns = {
  creek: [-5.301, 36.123, 1.524, 0, -1, 1.382],
  street: [-6.037, 32.97, 1.524, 1, 0, 1.714],
};
export const pad = [-21.471, 34.694, 3.326];
export const bridgeLatch = (side) => [side * 2.183, 1.937, 12.24];
export const clips = [
  [16.933, 26.254, 6.24],
  [20.378, 26.256, 6.24],
];
export const knotSites = [
  [-1.083, 38.411, 0.24],
  [12.246, 36.213, 3.24],
  [-12.175, 21.52, 6.24],
  [-17.447, 10.941, 9.326],
];
function wraps(g, x, y, z, r, m) {
  for (let j = 0; j < 4; j++)
    mesh(g, new T.TorusGeometry(r - 0.0064 * j, 0.0046, 5, 19), m, x, y + 0.005 * j, z).rotation.x = Math.PI / 2;
}
function cloth(b) {
  const { g, iron, brass, dark } = b;
  const s = mat('sail', 0x9b442f),
    blue = flat(0x40828e);
  // The polished strip sits at a bird’s height, well below the fanlight.
  const slate = flat(0x345360, { metalness: 0.48, roughness: 0.16, emissive: 0x1e303f, emissiveIntensity: 0.41 });
  const edge = flat(0xc98547, { metalness: 0.62, roughness: 0.23 });
  box(g, 1.053, 0.551, 0.036, edge, 18.646, 6.631, 25.586);
  box(g, 1.014, 0.511, 0.026, slate, 18.646, 6.652, 25.609);
  for (const u of [-0.456, 0.456]) {
    for (const y of [6.687, 7.117])
      cyl(g, 0.016, 0.014, 0.016, brass, 18.646 + u, y, 25.628).rotation.x = Math.PI * 0.5;
  }
  // Strips of tarpaulin wound around the veranda roller.
  rod(g, [16.161, 8.526, 25.644], [21.316, 8.526, 25.644], 0.079, s);
  for (const x of [16.164, 21.316]) {
    rod(g, [x, 8.526, 25.644], [x, 8.877, 25.664], 0.021, iron);
    rod(g, [x, 8.526, 25.644], [x, 6.381, 25.664], 0.016, brass);
  }
  const shade = at(16.232, 8.483, 25.676, 0, b.parent);
  const slats = at(16.232, 8.483, 25.695, 0, b.parent);
  const old = mat('cedar', 0x487479);
  for (let i = 0; i < 13; i++) {
    box(slats, 4.956, 0.144, 0.026, old, 2.481, -0.139 - i * 0.139, 0).rotation.x = 0.236;
  }
  for (const x of [0.161, 2.456, 4.793]) {
    box(slats, 0.042, 1.792, 0.013, dark, x, -1.797, 0.034);
  }
  for (let i = 0; i < 10; i++) {
    const x = i * 0.496 + 0.248;
    box(shade, 0.513, 1.813, 0.051, i % 2 ? s : mat('sail', 0x88482e), x, -1.809, 0);
    box(shade, 0.507, 0.064, 0.069, flat(0xddb75a), x, -1.738, 0.015);
  }
  box(shade, 5.014, 0.052, 0.066, dark, 2.501, -1.816, 0.016);
  for (const [i, [x, z, y]] of clips.entries()) {
    cyl(g, 0.063, 0.074, 0.181, iron, x, y, z, 9);
    const lever = at(x, y + 0.059, z, 0, b.parent);
    rod(lever, [0, 0, 0], [0, 0.107, 0.113], 0.016, brass);
    box(lever, 0.046, 0.047, 0.113, blue, 0, 0.085, 0.11);
    b.ticks.push((dt, t, ctx) => {
      const s = ctx.state;
      lever.rotation.x = !s.canvas && (s.curtain || s.clips & (1 << i)) ? 0.757 : 0;
    });
  }
  b.ticks.push((dt, t, ctx) => {
    const s = ctx.state;
    slats.visible = !s.canvas && s.curtain;
    shade.visible = s.canvas;
    shade.scale.x = s.curtain ? 1 : b.pull?.key === 'curtain' ? max(0.033, b.pull.progress) : 0.029;
  });
}
function marks(b) {
  const { g, brass, iron, dark } = b;
  const flax = mat('sail', 0xdeb477),
    blue = mat('sail', 0x4ba3a7);
  // Small clean splices on the fraying bands, each in a different trade.
  for (const [i, [x, z, y]] of knotSites.entries()) {
    const k = i === 3 ? 0.784 : i === 2 ? 0.472 : 0.093;
    const p = at(x, y + k, z, i * 0.896, g);
    wraps(p, 0, 0, 0, i === 1 ? 0.078 : 0.127, flax);
    rod(p, [-0.094, 0.022, 0.034], [0.093, 0.021, -0.031], 0.0121, blue);
    for (const d of [-1, 1]) {
      arc(
        p,
        [
          [0, 0.028, 0],
          [0.033 * d, 0.033, -0.041 * d],
          [0.061 * d, 0.032, 0.044 * d],
          [0.008 * d, 0.028, 0.016 * d],
        ],
        0.0072,
        blue,
        9,
      );
    }
    if (i === 0) box(g, 0.319, 0.089, 0.233, dark, x, y, z);
  }
  // The orchard bench holds a row of pegs, a set square and a coil of
  // spliced rope. Loose boards wait alongside it under a tin cover.
  const px = -12.18,
    pz = 21.52;
  b.wall(px, 6.24, pz, 1.656, 0.447, 0.763, mat('deck', 0x905332));
  box(g, 1.696, 0.047, 0.776, dark, px, 6.661, pz);
  for (const d of [-1, 1]) {
    const x = px + 0.571 * d;
    cyl(g, 0.043, 0.046, 0.178, brass, x, 6.714, pz);
    wraps(g, x, 6.727, pz, 0.083, flax);
    rod(g, [x, 6.78, pz], [px, 6.737, pz], 0.011, flax);
  }
  for (let j = 0; j < 7; j++)
    box(
      g,
      1.604,
      0.081,
      0.509,
      j % 2 ? dark : mat('deck', 0xc48b62),
      -13.414 + j * 0.013,
      6.244 + 0.082 * j,
      22.327,
    );
  b.hit(-13.387, 22.327, 1.614, 0.552, 6.241, 6.824);
  b.spot(px, 6.24, pz, 2.446, 1.297);
  b.spot(-13.421, 6.24, 22.327, 2.366, 0.783);
  for (let n = 0; n < 6; n++) {
    const x = -11.829 + (n % 3) * 0.257,
      z = 40.46 + n * 0.091;
    box(g, 0.047, 0.006, 0.093, mat('sail', 0xd59c3a), x, 0.244, z).rotation.y = 0.12 * n;
  }
  for (let j = 0; j < 4; j++) {
    const k = j % 2 ? 1 : -1;
    const x = 8.517 + 0.306 * j,
      z = 39.599 + k * 0.103;
    cyl(g, 0.041, 0.048, 0.004, flat(0x50382b), x, 2.427, z, 9);
    for (const dz of [-0.033, 0, 0.033]) cyl(g, 0.021, 0.019, 0.005, flat(0x573d31), x + 0.051, 2.428, z + dz, 9);
  }
  // A leaking coat rack in the garret. Only a high shelf reveals the
  // initials stamped behind the clothespins.
  for (let n = 0; n < 5; n++) {
    const x = 18.429 + 0.399 * n;
    const p = at(x, 15.423, -1.571, 0.067 * n, g);
    box(p, 0.274, 0.306, 0.033, n % 2 ? blue : flax, 0, -0.252, 0);
    box(p, 0.041, 0.142, 0.045, brass, -0.078, -0.037, 0.018);
    box(p, 0.184, 0.043, 0.022, flat(0xf6b743), 0, -0.195, 0.021);
  }
  // The two inside latches are easy for paws to push, but a full-grown
  // cat only fits through the gap once the bolt has cleared the threshold.
  for (const d of [-1, 1]) {
    const [x, z, y] = bridgeLatch(d);
    box(g, 0.223, 0.111, 0.142, iron, x, y, z);
    cyl(g, 0.066, 0.063, 0.035, brass, x, y + 0.111, z, 10);
    arc(
      g,
      [
        [x, y + 0.077, z],
        [x - 0.088 * d, y + 0.145, z],
        [x + 0.15 * d, y + 0.201, z],
        [x + 0.267 * d, y + 0.196, z + 0.018],
      ],
      0.012,
      blue,
      8,
    );
  }
  box(g, 0.56, 0.044, 0.472, brass, pad[0], pad[2] + 0.011, pad[1]);
  box(g, 0.492, 0.051, 0.412, mat('rubber', 0x364948), pad[0], pad[2] + 0.018, pad[1]);
  for (let i = -2; i <= 2; i++)
    box(g, 0.421, 0.014, 0.026, flat(0xe7b967), pad[0], pad[2] + 0.065, pad[1] + 0.066 * i);
  b.hit(pad[0], pad[1], 0.546, 0.438, pad[2], pad[2] + 0.069);
}
function crawl(b) {
  const { g, iron, brass } = b;
  // A lamp on the stair stringer. Warm light picks out the white snout
  // below the porch, even with all the overhead windows out of view.
  for (const [x, z, y] of [
    [9.437, 36.454, 3.24],
    [16.609, 26.643, 6.24],
    [20.556, 26.643, 6.24],
  ]) {
    box(g, 0.139, 0.047, 0.076, iron, x, y + 0.169, z);
    box(g, 0.104, 0.019, 0.069, b.light, x, y + 0.151, z + 0.008);
    b.glow(x, y + 0.138, z, 0.111, 1.736, 0xffcb89);
  }
  const insect = at(9.048, 3.255, 35.921, 0, b.parent);
  const green = flat(0x2c867a, { metalness: 0.67, roughness: 0.26, emissive: 0x164f3e, emissiveIntensity: 0.69 });
  const sphere = new T.SphereGeometry(1, 9, 7);
  mesh(insect, sphere, green, 0, 0, 0).scale.set(0.024, 0.016, 0.031);
  mesh(insect, sphere, iron, 0, 0, 0.031).scale.set(0.014, 0.011, 0.013);
  for (const d of [-1, 1]) {
    for (const z of [-0.016, 0, 0.013]) {
      rod(insect, [d * 0.013, 0, z], [d * 0.034, -0.011, z + 0.007], 0.0022, iron);
    }
    rod(insect, [d * 0.005, 0.001, 0.033], [d * 0.017, 0.015, 0.052], 0.0012, brass);
  }
  b.ticks.push((dt, t, ctx) => {
    insect.visible = ctx.state.chapter < index.view;
    insect.rotation.y = t * 0.521 + Math.sin(t * 2.14) * 0.22;
    insect.position.x = 9.048 + 0.101 * cos(t * 0.521);
    insect.position.z = 35.935 + 0.09 * sin(t * 0.521);
  });
}
function flotsam(b) {
  // The shape passing below the parapet in the first shower is caught
  // in the wreck after the second crest. A little of the gilt paint remains.
  const p = at(-0.909, 4.267, 23.836, 0, b.parent);
  const paint = mat('cedar', 0x468080);
  for (const d of [-1, 1]) {
    for (const z of [-0.246, 0.245]) box(p, 0.054, z < 0 ? 1.051 : 0.497, 0.056, paint, 0.245 * d, -0.431, z);
    box(p, 0.059, 0.088, 0.535, paint, 0.244 * d, -0.106, 0);
    box(p, 0.067, 0.069, 0.067, b.brass, 0.244 * d, 0.551, -0.249);
  }
  for (let n = -2; n <= 2; n++) {
    box(p, 0.575, 0.043, 0.107, paint, 0, -0.033, 0.113 * n);
    box(p, 0.067, 0.449, 0.043, paint, 0.083 * n, 0.013, -0.241);
  }
  box(p, 0.588, 0.091, 0.057, paint, 0, 0.414, -0.245);
  b.ticks.push((dt, t, ctx) => {
    const broken = ctx.state.broken;
    const y = (broken ? 4.083 : 3.923) + 0.036 * sin(2.271 * t);
    p.position.set(-0.933 + 0.025 * sin(t), y, broken ? 23.887 : 22.496 + 0.135 * sin(t * 0.776));
    p.rotation.set(broken ? 0.897 : 0.236, 1.06 + sin(t * 0.48) * 0.096, -0.74 + sin(t * 1.596) * 0.081);
    p.visible = ctx.state.chapter >= index.span && !ctx.state.complete;
  });
}
function pegs(b) {
  const { g, iron, brass } = b;
  const wood = mat('cedar', 0xdf9d51),
    paint = flat(0x65bab6);
  const piece = at(-18.129, 10.071, 10.808, 0, b.parent);
  for (const side of [-1, 1]) {
    const part = at(0, 0, 0, 0, piece);
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.16 + 0.023 * side;
      box(part, 0.045, 0.043, 0.219, wood, x, 0.015, 0.016);
      box(part, 0.045, 0.015, 0.033, paint, x, 0.058, -0.056);
      rod(part, [x, 0.047, 0.036], [x, 0.081, 0.073], 0.007, brass);
    }
    b.ticks.push((dt, t, ctx) => {
      const split = ctx.state.chapter > index.warrant && !ctx.state.complete;
      part.position.x = side * (split ? 0.017 : 0);
      part.visible = !split || side === -1;
    });
  }
  for (const side of [-1, 1]) {
    const o = at(
      side < 0 ? -7.053 : -2.527,
      side < 0 ? 0.24 : 1.524,
      side < 0 ? 38.112 : 36.289,
      side < 0 ? 0 : 1.57,
      g,
    );
    box(o, 0.27, 0.051, 0.17, iron, 0, 0.007, 0);
    for (const d of [-1, 1]) {
      rod(o, [0.067 * d, 0.022, 0], [0.067 * d, 0.156, 0], 0.018, brass);
      arc(
        o,
        [
          [0.067 * d, 0.093, 0],
          [0.121 * d, 0.084, -0.057],
          [0.053 * d, 0.061, -0.053],
          [0.067 * d, 0.093, 0.023],
          [0.022 * d, 0.043, 0.076],
        ],
        0.009,
        paint,
        11,
      );
    }
  }
}
function tramLine(b) {
  const { g, iron, brass, dark } = b;
  const linen = mat('sail', 0xc4a36e);
  // An old signboard in two hinged leaves at the higher, broken crossing.
  // The crank and chain can still lower it if their strap is intact.
  for (const d of [-1, 1]) {
    const x = d * 1.668,
      z = 14.06,
      y = 9.24;
    const hinge = at(x, y, z, 0, b.parent);
    const p = at(-d * 0.811, 0, 0, 0, hinge);
    for (let i = 0; i < 8; i++) box(p, 0.197, 0.083, 0.817, mat('deck', 0xa37a53), -0.705 + i * 0.202, -0.099, 0);
    for (const q of [-0.316, 0.316]) box(p, 1.647, 0.064, 0.073, iron, 0, -0.162, q);
    rod(g, [x, y + 0.014, z - 0.451], [x, y + 0.014, z + 0.451], 0.026, brass);
    for (let i = 0; i < 3; i++) box(g, 0.36, 0.042, 0.476, dark, d * 3.456, y + 0.096 * i, z + 0.646);
    b.hit(x, z, 0.181, 0.792, y, y + 0.029);
    b.ticks.push((dt, t, ctx) => {
      const drop = ctx.state.spar
        ? 1
        : Math.max(0, b.pull?.progress ?? 0) * Number(['left', 'right'].includes(b.pull?.key));
      hinge.rotation.z = d * (1 - drop) * 0.987;
      hinge.visible = drop < 0.995;
    });
  }
  // A pennant tied around the cracked red rail. The lower bank is already
  // visible through the weathered deck before the timber separates.
  const pointer = b.live(
    (o) => {
      for (let k = 0; k < 8; k++) {
        const x = -0.274 + 0.081 * k;
        rod(o, [x, 6.897, 24.523], [x, 7.212, 24.523], 0.023, k % 2 ? linen : brass, true);
      }
      arc(
        o,
        [
          [-0.201, 7.18, 24.523],
          [-0.364, 7.213, 24.559],
          [-0.371, 7.101, 24.679],
          [-0.174, 7.041, 24.616],
        ],
        0.018,
        linen,
      );
    },
    (s) => !s.broken,
  );
  b.live(
    (o) => {
      box(o, 0.486, 0.018, 0.153, dark, 0.044, 6.922, 24.532);
      rod(o, [0, 6.871, 24.532], [0, 7.189, 24.532], 0.012, brass);
    },
    (s) => !s.broken,
  );
  b.ticks.push((dt, t, ctx) => {
    const p = ctx.P.pos;
    const here = ctx.P.form === 'cat' && ctx.P.onGround && abs(p.y - 6.24) < 0.138 && abs(p.z - 23.851) < 0.844;
    const shift = here ? -0.042 * max(0, 1 - abs(p.x - X) * 0.559) : 0;
    pointer.position.y += (shift - pointer.position.y) * (1 - Math.exp(-dt * 9));
  });
}
export function equipment(b) {
  marks(b);
  tramLine(b);
  pegs(b);
  crawl(b);
  flotsam(b);
  cloth(b);
  const gears = [];
  for (const lines of [ropes, returns])
    for (const [id, [x, z, y, dx, dz, length]] of Object.entries(lines)) {
      const after = lines === returns;
      const p = at(x, y + 0.039, z, Math.atan2(dx, dz), b.parent);
      const loop = at(0, 0.045, 0, 0, p);
      const m = flat(0xe3a248),
        l = mat('sail', 0x86946a);
      box(p, 0.14, 0.061, 0.219, b.dark, 0, -0.029, 0);
      box(p, 0.128, 0.037, 0.156, b.brass, 0, -0.017, length);
      for (let k = 0; k < 4; k++) {
        box(p, 0.19, 0.009, 0.024, l, 0, -0.012, length - (k + 1) * 0.08);
      }
      const pulley = mesh(loop, new T.TorusGeometry(0.068, 0.015, 6, 19), m, 0, 0.034, 0.016);
      pulley.rotation.x = 0.385;
      cyl(p, 0.053, 0.059, 0.073, b.iron, 0, 0, 0, 9);
      const cord = box(p, 0.015, 0.015, 1, l, 0, 0.045, 0.5);
      if (returns[id]) {
        box(p, 0.032, 0.012, length, l, 0, -0.033, length * 0.5);
        if (after) {
          cyl(p, 0.102, 0.121, 0.064, b.brass, 0, 0.028, 0, 12);
          cyl(p, 0.096, 0.096, 0.059, b.iron, 0, 0.092, 0, 12);
          cyl(p, 0.112, 0.112, 0.016, b.brass, 0, 0.151, 0, 12);
        }
      }
      gears.push({ id, length, p, loop, cord, after });
    }
  b.ticks.push((dt, t, ctx) => {
    const s = ctx.state;
    for (const o of gears) {
      const { id: key, length, after } = o;
      const raised = {
        wash: s.wash,
        curtain: s.curtain,
        creek: s.screen,
        street: s.valley,
        left: s.spar,
        right: s.spar,
        spare: s.retired,
      }[key];
      const live = b.pull?.key === key;
      const turned = raised || (live && b.pull.turned);
      const progress = raised || (turned && !after) ? 1 : live && after === turned ? b.pull.progress : 0;
      const u = progress * length;
      o.loop.visible = after ? turned : !returns[key] || !turned;
      o.loop.position.z = u;
      o.cord.visible = u > 0.018;
      o.cord.position.z = u * 0.5;
      o.cord.scale.z = max(0.016, u);
      o.p.visible = !(
        ((s.spar || s.canvas) && (key === 'left' || key === 'right')) ||
        (key === 'curtain' && !s.canvas) ||
        (key === 'spare' && s.chapter < index.post) ||
        (returns[key] && s.chapter >= index.warrant && s.witness !== (key === 'creek'))
      );
    }
  });
}

function bond(group) {
  const geo = new T.BufferGeometry();
  const position = new T.BufferAttribute(new Float32Array(27), 3);
  geo.setAttribute('position', position);
  const line = new T.Line(geo, new T.LineBasicMaterial({ color: 0xffce77 }));
  line.frustumCulled = false;
  line.visible = false;
  group.add(line);
  return {
    hide: () => (line.visible = false),
    update(a, c) {
      line.visible = true;
      for (let i = 0; i < 9; i++) {
        const f = i / 8;
        position.setXYZ(
          i,
          a[0] + (c[0] - a[0]) * f,
          a[1] + (c[1] - a[1]) * f - 0.041 * sin(f * Math.PI),
          a[2] + (c[2] - a[2]) * f,
        );
      }
      position.needsUpdate = true;
    },
  };
}
export function grip(ctx, b) {
  const cord = bond(b.parent);
  function clear() {
    b.pull = null;
    cord.hide();
  }
  function start(key, done, signal = false) {
    ctx.clear();
    b.pull = { key, done, progress: 0, signal, called: false, turned: false };
    answerSound('cloth', 0, 0.37, 0.01);
  }
  function update() {
    if (!b.pull || dialog.open) return;
    const action = b.pull,
      [x, z, y, u, v, len] = (action.turned ? returns : ropes)[action.key];
    const P = ctx.P,
      p = P.pos;
    const a = p.x - X - x,
      c = p.z - z;
    const travel = u * a + v * c,
      drift = abs(a * v - c * u);
    if (
      route.points.length ||
      P.form !== 'cat' ||
      P.busy ||
      P.inWater ||
      p.y < y - 0.42 ||
      p.y > y + 0.43 ||
      drift > 0.91 ||
      travel < -0.95
    ) {
      clear();
      clack(0.16);
      return;
    }
    action.progress = min(1, max(0, (travel - 0.078) / len));
    const k = len * action.progress;
    cord.update(
      [x + u * k, y + 0.122, z + v * k],
      [p.x - X + 0.281 * sin(P.yaw), p.y + 0.259, p.z + 0.281 * cos(P.yaw)],
    );
    if (action.progress >= 0.98 && returns[action.key] && !action.turned) {
      action.turned = true;
      action.progress = 0;
      ctx.clear();
      clack(0.347);
    } else if (action.progress >= 0.98 && (!action.signal || action.called)) {
      clear();
      ctx.clear();
      clack(0.65);
      action.done();
    }
  }
  function call() {
    if (!b.pull) return false;
    if (b.pull.signal && b.pull.progress >= 0.786 && (!returns[b.pull.key] || b.pull.turned)) {
      b.pull.called = true;
      answerSound('rat', 0, 0.68, 0.076);
    }
    return true;
  }
  function action() {
    if (!b.pull) return;
    return {
      label: 'Let go of the line',
      use() {
        clear();
        clack(0.23);
      },
    };
  }
  return { start, clear, update, action, call };
}

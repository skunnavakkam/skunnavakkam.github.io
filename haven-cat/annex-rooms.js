import {
  T,
  at,
  weld,
  mesh,
  box,
  cyl,
  rod,
  mat,
  flat,
  brass,
  iron,
  oak,
  trim,
  marble,
  luminous,
  disc,
  wheel,
  tube,
  post,
  tablet,
  textPlate,
  contact,
  lantern,
  haze,
  character,
} from './annex-art.js';
import { floors, opening, cardinal } from './annex-layout.js';
import { clack } from './sound.js';

const { sin, cos, PI } = Math;
const themes = [
  // plaster, dado, wood, ground, metal, lamp
  [0xede2bf, 0x24655e, 0x684332, 'parquet', 0xc28e4f, 0xffcb84],
  [0xcacbc4, 0x375770, 0x634531, 'sandstone', 0x8c6046, 0x94d2e6],
  [0xecdcc1, 0x923e32, 0x734137, 'laminate', 0xb78b48, 0xffb564],
  [0xecd4ad, 0x96602e, 0x633621, 'deck', 0xb26c43, 0xffb764],
  [0xe7d7ae, 0x536333, 0x755433, 'sandstone', 0xae904f, 0xffda9e],
  [0xb9cbbe, 0x315651, 0x423e35, 'concrete', 0xa47547, 0x8fdccf],
  [0xefdfca, 0x65475a, 0x4f3640, 'stone', 0xb8854f, 0xeab6c6],
  [0xccd6d8, 0x27374a, 0x4d3d36, 'slate', 0x947864, 0xb9d8ff],
];
const indices = [
  [6, 4, 1, 5, 4, 0, 3, 2, 7, 1, 2, 0],
  [5, 4, 1, 7, 3, 5, 2, 1, 7, 6, 3, 2],
  [0, 4, 7, 5, 4, 3, 0, 1, 2, 6, 2, 5],
  [7, 5, 1, 5, 1, 0, 7, 3, 3, 7, 1, 5],
];
const H = 4.33,
  door = 1.16,
  spring = 1.87;
function wall(p, x, w, t) {
  box(p, w, H, 0.146, mat('stucco', t[0]), x, 0, 0, 2.36);
  box(p, w, 1.17, 0.063, mat('siding', t[1]), x, 0.018, 0.079, 1.67);
  box(p, w, 0.118, 0.087, mat('oak', t[2]), x, 0.027, 0.09);
  for (const y of [0.174, 1.089]) box(p, w, 0.033, 0.046, brass(), x, y, 0.122);
  box(p, w, 0.064, 0.091, trim(), x, 1.148, 0.114);
  box(p, w, 0.134, 0.163, trim(), x, H - 0.47, 0.115);
  box(p, w, 0.072, 0.198, mat('oak', t[2]), x, H - 0.32, 0.115);
}
function doorway(r, p, side, link, material) {
  const [a, b, gate, detail] = link;
  const [dx, dz, yaw] = cardinal[side];
  const next = a === r.id ? b : a;
  const part = (12 - door * 2) * 0.5;
  const panel = mat('stucco', material[0]);
  for (const s of [-1, 1]) {
    wall(p, (door + part / 2) * s, part, material);
    box(p, 0.126, spring + 0.052, 0.243, trim(), s * (door + 0.04), 0, 0.07);
    box(p, 0.028, spring, 0.082, brass(), s * (door + 0.076), 0, 0.187);
    box(p, 0.249, 0.188, 0.324, mat('oak', material[2]), s * (door + 0.087), 0, 0.096);
    box(p, 0.251, 0.124, 0.298, marble(), s * (door + 0.076), spring - 0.086, 0.096);
  }
  const arch = new T.Shape();
  arch.moveTo(-door, spring);
  for (let i = 0; i <= 20; i++) arch.lineTo(-door * cos((i * PI) / 20), spring + door * sin((i * PI) / 20));
  arch.lineTo(door, H);
  arch.lineTo(-door, H);
  arch.closePath();
  const geo = new T.ExtrudeGeometry(arch, { depth: 0.147, bevelEnabled: false });
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.42, uv.getY(i) * 0.42);
  mesh(p, geo, panel, 0, 0, -0.074);
  for (let j = 0; j < 2; j++) {
    const rad = door + 0.016 + j * 0.13;
    mesh(p, new T.TorusGeometry(rad, j ? 0.037 : 0.097, 7, 28, PI), j ? brass() : trim(), 0, spring, 0.092);
  }
  box(p, 0.17, 0.256, 0.261, marble(), 0, spring + door - 0.078, 0.084);
  box(p, 2 * door, 0.008, 0.292, mat('deck'), 0, 0, 0.077);
  box(p, 2 * door, 0.012, 0.024, brass(), 0, 0, 0.237);
  if (gate !== 'crawl') {
    tablet(p, -2.073, 0.842, 0.169, floors[r.level].rooms[next], 1.365);
    const socket = at(-2.073, 1.39, 0.28, 0, p);
    lantern(socket, 0, 0, 0, 0.73, material[5]);
    rod(p, [-2.073, 1.761, 0.28], [-2.073, 1.761, 0.064], 0.023, brass());
  }
  if (a === r.id) {
    const wx = dx ? 0.288 : part,
      wz = dz ? 0.288 : part;
    for (const s of [-1, 1])
      r.block(dx * 6 + s * (door + part / 2) * dz, dz * 6 + s * (door + part / 2) * dx, wx, wz, H);
    r.block(6 * dx, 6 * dz, dx ? 0.291 : 2 * door, dz ? 0.291 : 2 * door, H, 2.46);
  }
  if (!gate) return;
  if (gate === 'crawl') {
    // A loose runner under a fitted stack of drawers.
    box(p, 2.31, 2.887, 0.085, trim(), 0, 0.178, 0.013);
    for (let i = 0; i < 6; i++) {
      box(p, 2.15, 0.293, 0.076, oak(), 0, 0.219 + 0.332 * i, 0.075);
      for (const s of [-1, 1]) disc(p, s * 0.73, 0.366 + 0.332 * i, 0.138, 0.049, 0.062, brass());
    }
    for (const s of [-1, 1]) box(p, 0.84, 0.189, 0.135, trim(), s * 0.738, 0, 0.052);
    if (a === r.id) {
      r.block(6 * dx, 6 * dz, dx ? 0.34 : 2 * door, dz ? 0.34 : 2 * door, 2.49, 0.178);
      for (const s of [-1, 1])
        r.block(6 * dx + s * 0.738 * dz, 6 * dz + s * 0.738 * dx, dx ? 0.34 : 0.84, dz ? 0.34 : 0.84, 0.18);
    }
    return;
  }
  r.action(
    5.52 * dx,
    0.47,
    5.52 * dz,
    () => (r.s[gate] ? null : 'Read the latch'),
    () => {
      const line =
        gate === 'refuge'
          ? 'A little brass bolt. It’s on the other side of the door.'
          : gate === 'shortcut'
            ? 'A brass bolt. The handle is on the other side.'
            : gate === 'safelight'
              ? 'Someone has packed black felt into the crack under the door.'
              : 'The wire from this latch goes to the ' + detail + '.';
      r.say([['Ivory tag', line]]);
    },
    { radius: 0.91 },
  );
  if (a !== r.id) return;
  const frame = at(dx * 6, 0, dz * 6, yaw, r.live);
  const barrier = at(0, 0, 0, 0, frame);
  box(barrier, 2.292, 1.025, 0.106, mat('deck', 0x8c542d), 0, 0, 0);
  for (let i = -7; i <= 7; i++) cyl(barrier, 0.021, 0.021, 2.05, iron(), i * 0.15, 0.989, 0, 6);
  for (const height of [0.057, 0.86, 1.01, 2.315]) box(barrier, 2.296, 0.077, 0.117, brass(), 0, height, 0);
  for (const s of [-1, 1]) {
    box(barrier, 2.204, 0.095, 0.055, iron(), 0, 0.447, s * 0.069);
    disc(barrier, 0, 0.491, s * 0.107, 0.161, 0.033, brass());
    disc(barrier, 0, 0.491, s * 0.139, 0.099, 0.041, luminous(0xc44c21, 0.76));
  }
  weld(barrier);
  const hit = r.block(6 * dx, 6 * dz, dx ? 0.247 : 2 * door, dz ? 0.247 : 2 * door, 2.49);
  barrier.position.y = hit.bot = r.s[gate] ? 2.55 : 0;
  r.animate((dt) => {
    const was = hit.bot;
    hit.bot = barrier.position.y = T.MathUtils.damp(was, r.s[gate] ? 2.55 : 0, 4.81, dt);
    barrier.visible = hit.bot < 2.53;
    if (hit.bot > 0.445 !== was > 0.445) r.invalidate();
  });
}
function ceiling(r, theme) {
  const g = r.fixed;
  // The four lights over each lantern well admit overlapping shafts through a
  // pressed steel frame. Closed rooms get a beamed ceiling instead.
  const opening = [0, 1, 4, 5, 11].includes(r.id);
  const joist = mat('oak', theme[2]);
  for (const s of [-1, 1]) {
    box(g, 3.6, 0.191, 12, mat('stucco', theme[0]), s * 4.2, H, 0);
    box(g, 4.8, 0.191, 4.12, mat('stucco', theme[0]), 0, H, s * 3.94);
    for (let i = -1; i <= 1; i++) {
      box(g, 0.17, 0.336, 12, joist, s * (2.4 + i * 2.018), H - 0.298, 0);
      box(g, 12, 0.147, 0.174, joist, 0, H - 0.26, s * (1.88 + i * 1.73));
    }
    for (let i = -1; i <= 1; i++)
      tube(
        g,
        [-5.8, H - 0.507, 4.69 * s + i * 0.23],
        [5.8, H - 0.507, 4.69 * s + i * 0.23],
        i === 0 ? 0.074 : 0.044,
      );
  }
  const backing = opening ? luminous(theme[5], 1.16) : mat('oak', theme[2]);
  box(g, 4.8, 0.174, 3.76, backing, 0, H + 0.052, 0).castShadow = !opening;
  if (opening) for (let i = -4; i <= 4; i++) box(g, 0.035, 0.062, 3.76, iron(), i * 0.54, H + 0.023, 0);
  const lights =
    r.level === 2 && r.id === 10
      ? [
          [3.977, -4.425],
          [-2.226, 2.096],
        ]
      : [
          [-3.7, -2.8],
          [r.id === 7 ? -0.819 : 3.58, 2.86],
        ];
  for (const [x, z] of lights) {
    const wire = at(x, 0, z, 0, g);
    rod(wire, [0, H, 0], [0, 2.84, 0], 0.019, iron());
    lantern(wire, 0, 2.204, 0, 1.187, theme[5]);
    r.light(x, 2.286, z, theme[5], 13.4, 8.52);
    haze(r.live, x, 2.417, z, 1.94, theme[5], 0.196);
  }
  r.light(0, 3.48, 0, opening ? 0xffe0a5 : 0xffbc78, 15.72, 10.3);
}
export function enclosure(r) {
  const theme = themes[indices[r.level][r.id]];
  r.theme = theme;
  r.surface = ['parquet', 'laminate', 'deck'].includes(theme[3]) ? 'wood' : 'concrete';
  const floor = mat(theme[3], r.surface === 'wood' ? 0xe2c3a1 : 0xe2d5bb);
  box(r.fixed, 12, 0.134, 12, floor, 0, -0.134, 0, 2.2);
  r.block(0, 0, 12, 12, H + 0.271, H - 0.18);
  for (const [side, [dx, dz, yaw]] of cardinal.entries()) {
    const panel = at(dx * 5.927, 0, dz * 5.927, yaw, r.fixed);
    const link = opening(r.level, r.id, side);
    if (link) doorway(r, panel, side, link, theme);
    else {
      wall(panel, 0, 12, theme);
      r.block(dx * 6, dz * 6, dx ? 0.291 : 12, dz ? 0.291 : 12, H);
    }
    for (const side of [-1, 1]) {
      const postX = side * 4.185;
      box(panel, 0.224, H, 0.197, trim(), postX, 0, 0.112);
      for (const y of [0, 0.242, 3.49, 3.77]) box(panel, 0.312, 0.13, 0.23, mat('oak', theme[2]), postX, y, 0.133);
      tube(panel, [side * 5.37, 0.092, 0.19], [side * 5.37, H, 0.19], 0.056);
      const brace = box(panel, 0.156, 1.569, 0.139, oak(), postX - side * 0.557, 2.86, 0.109);
      brace.rotation.z = -side * 0.751;
    }
    for (const z of [0.676, 0.787]) box(panel, 10.569, 0.004, 0.027, brass(), 0, 0, z);
  }
  ceiling(r, theme);
}
export function counter(r, x, z, w, h, d, yaw = 0) {
  const g = at(x, 0, z, yaw, r.fixed);
  for (const side of [-1, 1]) {
    box(g, w + 0.046, 0.084, d + 0.045, trim(), 0, side > 0 ? h - 0.084 : 0.013, 0);
    box(g, w + 0.094, 0.039, d + 0.087, brass(), 0, side > 0 ? h - 0.101 : 0.087, 0);
  }
  box(g, w, h - 0.131, d, mat('oak', 0x9f7258), 0, 0.076, 0);
  for (let i = 0; i < 4; i++) {
    const px = ((i - 1.5) * w) / 4;
    box(g, w * 0.214, h - 0.321, 0.048, mat('siding', r.theme[1]), px, 0.154, d * 0.5);
  }
  contact(g, 0, 0, 0, w * 1.37, d * 1.83);
  const side = Math.abs(sin(yaw)) > 0.51;
  r.block(x, z, side ? d : w, side ? w : d, h);
  return g;
}

// A brass switch is operated from the floor, or from a platform when y > 0.
// All indicators are duplicated in the outline or handle position.
export function lever(
  r,
  x,
  z,
  label,
  lit,
  use,
  { yaw = 0, y = 0, name, condition = () => true, red = false } = {},
) {
  const g = at(x, y, z, yaw, r.fixed);
  cyl(g, 0.184, 0.241, 0.09, trim(), 0, 0, 0, 12);
  post(g, 0, 0, 0.08, 0.294, 0.09, brass());
  box(g, 0.4, 0.103, 0.34, iron(), 0, 0.352, 0);
  for (const s of [-1, 1]) rod(g, [s * 0.128, 0.437, -0.149], [s * 0.128, 0.437, 0.149], 0.019, brass());
  if (name) textPlate(g, 0, 0.334, 0.176, name, 0.56, 0.159);
  const plug = at(x, y, z, yaw, r.live);
  const stem = at(0, 0.439, 0, 0, plug);
  rod(stem, [0, 0, 0], [0, 0.183, 0], 0.026, brass());
  rod(stem, [-0.112, 0.18, 0], [0.112, 0.18, 0], 0.044, red ? flat(0xb4422a) : oak());
  const bulb = disc(plug, 0, 0.421, 0.179, 0.036, 0.033, iron());
  const indicators = [luminous(0xff8235, 0.71), luminous(0x81fff1, 1.17)];
  const refresh = (dt) => {
    const k = lit() ? 1 : 0;
    bulb.material = indicators[k];
    stem.rotation.x = T.MathUtils.damp(stem.rotation.x, k ? -0.72 : 0.72, 16, dt);
  };
  refresh(1);
  r.animate(refresh);
  r.block(x, z, 0.283, 0.278, y + 0.424, y);
  contact(g, 0, 0, 0, 0.625, 0.625);
  r.action(
    x,
    y + 0.524,
    z,
    () => (condition() ? (typeof label === 'function' ? label() : label) : null),
    () => {
      clack(0.75);
      use();
    },
  );
  return stem;
}

export function liftArt(g, x, z, yaw, sign = 'House lift') {
  const a = at(x, 0, z, yaw, g);
  box(a, 1.799, 2.47, 0.147, mat('deck', 0x784c33), 0, 0.031, 0);
  box(a, 1.399, 1.82, 0.118, iron(), 0, 0.112, 0.096);
  box(a, 1.247, 1.757, 0.044, mat('siding', 0x31514b), 0, 0.134, 0.172);
  for (let i = -5; i <= 5; i++) {
    const b = i * 0.116;
    for (let j = 0; j < 5; j++) {
      const k = (j % 2 === 0 ? 1 : -1) * 0.052;
      rod(a, [b - k, 0.184 + j * 0.323, 0.227], [b + k, 0.507 + j * 0.323, 0.227], 0.013, brass());
      rod(a, [b + k, 0.184 + j * 0.323, 0.227], [b - k, 0.507 + j * 0.323, 0.227], 0.013, brass());
    }
  }
  for (const side of [-1, 1]) {
    post(a, side * 0.767, 0.171, 0.091, 1.913, 0.087, oak());
    disc(a, side * 0.715, 1.957, 0.211, 0.089, 0.063, brass());
  }
  box(a, 1.773, 0.12, 0.404, oak(), 0, 1.964, 0.086);
  box(a, 1.799, 0.099, 0.39, trim(), 0, 0.026, 0.124);
  tablet(a, 0, 2.245, 0.083, sign, 1.487);
  wheel(a, 0.633, 0.789, 0.247, 0.158, brass());
  return weld(a);
}

export function invitation(ctx) {
  const hatch = at(-18.92, 0.03, 29.46, -PI / 2, ctx.group);
  const ironwork = at(0, 0, 0, 0, hatch);
  ironwork.scale.set(0.793, 0.658, 0.663);
  liftArt(ironwork, 0, 0, 0, 'House lift');
  const matBoard = at(0, 0, 0.247, 0, hatch);
  box(matBoard, 1.11, 0.053, 0.326, oak(), 0, 0.038, 0);
  box(matBoard, 1.108, 0.022, 0.345, brass(), 0, 0.089, 0);
  lantern(matBoard, -0.414, 0.111, 0.067, 0.616);
  tablet(ironwork, 0, 0.749, 0.262, 'One more', 0.943, 0, 'paper');
  contact(hatch, 0, 0, 0.241, 1.45, 0.968);
  const porter = character(hatch, 'Brine', [1.81, 1.365, 0.956], 1.48, 0.098, 0.113, 0.319, 0.41);
  const glow = haze(hatch, -0.4, 0.246, 0.438, 0.98, 0xffc26d, 0.201);
  return {
    update(dt, t, active) {
      const p = ctx.P.pos;
      hatch.visible = !active && Math.hypot(p.x + 19.06, p.z - 29.46) < 19;
      if (!hatch.visible) return;
      glow.material.opacity = 0.197;
      porter.pose(dt, t, p.z - 29.46, -p.x - 18.92, !ctx.state.met || ctx.state.complete);
    },
    highlight(t) {
      glow.material.opacity = 0.31 + 0.044 * sin(2.02 * t);
    },
  };
}

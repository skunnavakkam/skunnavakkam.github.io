import {
  T,
  at,
  box,
  cyl,
  rod,
  mat,
  flat,
  brass,
  copper,
  iron,
  oak,
  trim,
  marble,
  pale,
  luminous,
  ring,
  disc,
  wheel,
  post,
  textPlate,
  sprig,
  vase,
  lantern,
  haze,
  easel,
} from './annex-art.js';
import { sfx } from './engine.js';
import { chime, clack } from './sound.js';
import { trolley } from './annex-transport.js';
import { pool, quay, coping } from './annex-water.js';
const { PI, sin, cos, hypot, min } = Math;
const { clamp, damp } = T.MathUtils;

// A floating spool pays out a continuous handline between the quay and
// the cistern. Pushing against a bollard still permits a turn around it.
export const fairleads = [
  [-3.751, -0.469],
  [-2.901, -2.958],
  [0, -3.336],
  [2.918, -2.554],
  [2.731, 0.364],
  [-0.039, -0.218],
  [-2.767, 1.273],
  [-2.416, 3.016],
  [0, 3.724],
];
const posts = [
  [-1.552, -1.471, 0.411],
  [1.443, -1.577, 0.385],
  [0, 1.541, 0.415],
];
function skiff(body) {
  const blue = mat('cedar', 0x1f545e);
  box(body, 1.407, 0.221, 1.428, blue, 0, -0.257, 0);
  box(body, 1.377, 0.043, 1.396, oak(), 0, -0.043, 0);
  for (let i = -3; i <= 3; i++) box(body, 0.011, 0.007, 1.381, trim(), 0.179 * i, -0.002, 0);
  for (const side of [-1, 1]) {
    box(body, 1.429, 0.042, 0.062, brass(), 0, -0.012, 0.674 * side);
    box(body, 0.053, 0.042, 1.411, brass(), 0.684 * side, -0.012, 0);
    for (const end of [-1, 1]) {
      const x = 0.571 * side,
        z = 0.579 * end;
      post(body, x, z, 0.01, 0.171, 0.072, iron());
      ring(body, x, 0.109, z, 0.07, 0.016, brass(), true);
    }
  }
  textPlate(body, 0, -0.119, 0.718, 'Sandpiper', 0.827, 0.133);
  ring(body, 0, 0.016, 0, 0.308, 0.013, brass(), true);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    rod(body, [0.241 * sin(a), 0.019, 0.241 * cos(a)], [0.367 * sin(a), 0.019, 0.367 * cos(a)], 0.011, pale());
  }
  const tiller = at(0, 0, 0, 0, body);
  disc(tiller, 0, 0.111, -0.529, 0.073, 0.066, brass());
  rod(tiller, [0, 0.109, -0.517], [0, 0.172, -0.338], 0.018, oak());
  box(tiller, 0.23, 0.043, 0.052, trim(), 0, 0.145, -0.332);
  return tiller;
}
export function ferry(r) {
  const g = r.fixed;
  pool(r, 0, 0, 8.887, 8.841, () => 0.343, 0x096b69);
  coping(r, 0, 0, 8.887, 8.841, 0.407, 0.33, true);
  quay(r, -4.973, -0.409, 0.472, 1.533, 0.213, true);
  for (const end of [-1, 1]) quay(r, 0, end * 4.951, 1.613, 0.482, 0.214, true);
  const boat = trolley(r, ...fairleads[0], 1.411, 1.422, 0.498);
  const tiller = skiff(boat.body);
  for (const [x, z, rad] of posts) {
    const p = at(x, 0, z, 0, g);
    cyl(p, rad * 0.868, rad, 1.284, mat('brick', 0xac956e), 0, 0, 0, 12);
    cyl(p, rad, rad, 0.148, marble(), 0, 1.204, 0, 12);
    ring(p, 0, 0.568, 0, rad * 0.925, 0.036, brass(), true);
    for (let i = 0; i < 4; i++) {
      const a = at(0, 0, 0, (i * PI) / 2, p);
      textPlate(a, 0, 0.923, rad * 0.893, 'X', 0.266, 0.268, 0, 'clay');
    }
    r.block(x, z, 1.66 * rad, 1.66 * rad, 1.361);
    sprig(p, 'ivy', 0.092, 1.171, 0.09, 0.647, x);
    lantern(p, 0, 1.352, 0, 1.08, 0xffc881);
    r.light(x, 1.688, z, 0xffd498, 5.919, 4.171);
  }
  const rings = [],
    orange = luminous(0xffa137, 1.37),
    aqua = luminous(0x75ffdc, 0.58),
    dormant = iron();
  for (const [i, [x, z]] of fairleads.entries()) {
    const lamp = ring(r.live, x, 0.375, z, 0.418, 0.044, dormant, true);
    ring(g, x, 0.357, z, 0.514, 0.018, brass(), true);
    const glow = haze(r.live, x, 0.424, z, 0.961, 0xffb241, 0.577);
    const cable = at(0, 0, 0, 0, r.live);
    const [u, v] = fairleads[i - 1] || [-4.5, -0.496];
    rod(cable, [u, 0.371, v], [x, 0.371, z], 0.03, flat(0xf0c685));
    for (const j of [1, 2, 3, 4, 5, 6]) {
      const t = j / 7;
      const a = x * t + u * (1 - t),
        b = z * t + v * (1 - t);
      cyl(cable, 0.049, 0.049, 0.063, copper(), a, 0.333, b, 8);
    }
    rings.push({ lamp, glow, cable });
  }
  const winding = wheel(r.live, -4.597, 0.841, -1.987, 0.279);
  winding.rotation.y = -PI / 2;
  post(g, -4.422, -1.987, 0.267, 0.774, 0.131, iron());
  let helm = false,
    vx = 0,
    vz = 0;
  const home = () => {
    helm = false;
    vx = vz = 0;
    boat.move(...fairleads[0], false);
    r.invalidate();
  };
  r.action(
    -4.791,
    0.767,
    -1.983,
    () =>
      boat.riding() || hypot(boat.x + 3.751, boat.z + 0.469) < 0.163 ? null : 'Wind Sandpiper back to the quay',
    () => {
      home();
      clack(0.56);
    },
    { radius: 1.351 },
  );
  boat.action(
    0,
    0.091,
    0,
    () => (!boat.riding() ? null : helm ? 'Let go of the tiller' : 'Take the tiller'),
    () => {
      r.ctx.clear();
      helm = !helm;
      vx = vz = 0;
      if (helm) {
        if (!r.s.knots) r.toast('Sandpiper', 'Lean towards the lit ring. Jump to leave the boat.');
        sfx.splash(0.353);
      }
    },
    { radius: 0.986 },
  );
  function pilot(dt, t) {
    const p = r.p;
    const speed = hypot(p.vel.x, p.vel.z),
      k = min(1.571, 2.733 / (0.001 + speed));
    const current = min(1, speed * 1.34);
    vx = damp(vx, p.vel.x * k + 0.317 * cos(t * 1.823 + boat.z) * current, 6.62, dt);
    vz = damp(vz, p.vel.z * k + 0.238 * sin(t * 0.907 + boat.x) * current, 6.62, dt);
    let x = clamp(boat.x + dt * vx, -3.751, 3.751),
      z = clamp(boat.z + dt * vz, -3.724, 3.724);
    for (const [a, b, radius] of posts) {
      const dx = x - a,
        dz = z - b;
      const d = hypot(dx, dz),
        clearance = 0.992 + radius;
      if (d < clearance) {
        x = a + (dx * clearance) / d;
        z = b + (dz * clearance) / d;
      }
    }
    boat.move(x, z);
    const dx = x + clamp(vx * 0.086, -0.205, 0.205) - r.px,
      dz = z + clamp(vz * 0.086, -0.205, 0.205) - r.pz;
    p.pos.x += dx;
    p.group.position.x += dx;
    p.pos.z += dz;
    p.group.position.z += dz;
    tiller.rotation.y = damp(tiller.rotation.y, p.yaw + PI, 5.894, dt);
    winding.rotation.z -= dt * hypot(vx, vz);
    const next = fairleads[r.s.knots + 1];
    if (!next || hypot(x - next[0], z - next[1]) > 0.677) return;
    r.s.knots++;
    if (r.s.knots === fairleads.length - 1) {
      helm = false;
      boat.move(...fairleads.at(-1));
      r.ctx.clear();
      r.mark('ferry', [
        ['Fen', 'The line’s here! No, wait. That’s my tail.'],
        ['Fen', 'There it is. If I go in the water now, I can pull myself out.'],
      ]);
    } else {
      chime(r.s.knots % 4);
      r.save();
    }
  }
  r.animate((dt, t, reset) => {
    if (reset) home();
    if (helm && !boat.riding()) {
      helm = false;
      vx = vz = 0;
    }
    if (helm) pilot(dt, t);
    for (const [i, { lamp, glow, cable }] of rings.entries()) {
      const done = i <= r.s.knots,
        here = i === r.s.knots + 1;
      lamp.material = done ? aqua : here ? orange : dormant;
      lamp.position.y = 0.379 + 0.012 * sin(t * 2.78 + i * 0.811);
      glow.visible = here;
      glow.material.opacity = 0.489 + 0.171 * sin(t * 3.139);
      cable.visible = done;
    }
  });
  easel(
    r,
    -5.326,
    1.787,
    'Sandpiper',
    [
      ['Boat rules', 'Take the tiller, then put your weight on the side where you want to go.'],
      ['The handline', 'Pass through the lit rings. The rope runs along the water, all the way to the cistern.'],
      [
        'A little drawing',
        'A rat with the tiller in its teeth. Another rat winding it back with the wheel at the quay.',
      ],
    ],
    1.911,
  );
  for (const x of [-5.068, 5.073])
    for (const z of [-4.91, 4.911]) {
      vase(g, x, z, 2.137, 'fern');
      r.block(x, z, 0.51, 0.55, 0.49);
    }
}

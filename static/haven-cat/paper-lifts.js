// The brass cars run on strips of concertina-folded card. The paw
// controller still decides when an animal jumps or steps off the side.
import { ink, cream, milk, gold, straw, wine, brick, pine, jade, ochre, holder } from './paper-cut.js';
import { X, span } from './paper-plan.js';
import { touches, covers } from './shapes.js';

const { PI, abs, min, max, sin, cos, sign } = Math;
export const elevators = {
  pier: [-23.746, -6.77, 3.152, 0],
  foundry: [-13.047, -19.927, 3.713, 1],
  hills: [17.376, -14.188, 4.165, 2],
  pictures: [-8.02, 13.813, 3.46, 3],
  clock: [4.97, -9.372, 6.42, 4],
};
export const crosswalk = [-20.125, -8.727, 3.152];
export const ballast = [-20, -8.727];
export function elevator(a, b, name) {
  const [x, z, high, code] = elevators[name];
  const pier = name === 'pier';
  const centre = holder(a.group, x, 0, z),
    lift = a.cut(),
    foot = b.turn(x, 0, z);
  const fixed = a.block(x, z, 1.293, 1.315, 0.092, 0, { moving: true });
  // The brass tongue on the book lift spans the last corrugated edge.
  // A centre crossing must never spend a substep below the top cover.
  if (name === 'hills') {
    fixed.x2 += 0.036;
    lift.block(0.666, -0.05, 0, 0.045, 0.05, 1.269, ochre);
  }
  foot.shadow(0, 0.007, 0, 2.225, 2.424);
  foot.card(0, 0, 0, 1.422, 0.037, 1.417, 0xab7b58);
  lift.block(0, -0.101, 0, 1.29, 0.096, 1.308, wine);
  lift.card(0, -0.067, 0, 1.32, 0.067, 1.329, 0xedad56);
  for (let i = -4; i <= 4; i++) lift.top(i * 0.13, 0.002, 0, 0.019, 1.287, straw);
  lift.top(0, 0.004, 0, 0.893, 0.918, pine);
  for (const k of [-1, 1]) {
    const d = lift.turn(0, 0.006, 0, k > 0 ? 0 : PI);
    d.face(
      [
        [-0.143, 0, 0.193],
        [0, 0, 0.368],
        [0.143, 0, 0.193],
      ],
      milk,
    );
    d.top(0, 0, 0.141, 0.092, 0.141, milk);
    foot.tube(k * 0.661, 0.031, -0.537, 0.043, 0.041, high + 0.634, ink, 8);
    foot.tube(k * 0.661, high + 0.634, -0.537, 0.057, 0.069, 0.093, gold, 7);
    foot.ball(k * 0.661, high + 0.751, -0.537, 0.069, milk, 7, 'lit');
    a.round(x + k * 0.661, z - 0.537, 0.046, high + 0.817);
    lift.tube(k * 0.661, -0.093, -0.537, 0.082, 0.073, 0.133, jade, 8);
    lift.block(k * 0.64, -0.036, -0.053, 0.054, 0.091, 1.121, cream);
  }
  const car = lift.bake(centre, 'Platform');
  // Print both pairs of scissors together, in their fully extended
  // position. They fold down to the thickness of the platform.
  const strips = a.cut();
  for (const s of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const span = (high - 0.071) / 3;
      const w = Math.hypot(0.931, span);
      const arm = strips.turn(
        0,
        (Math.floor(j / 2) + 0.5) * span,
        s * 0.482,
        0,
        0,
        (j % 2 ? 1 : -1) * Math.atan2(span, 0.93),
      );
      arm.block(0, -0.036, 0, w, 0.072, 0.093, j % 2 ? brick : ochre);
      arm.block(0, -0.016, 0.001 * s, w * 0.973, 0.029, 0.101, j % 2 ? cream : ink);
    }
  const arms = strips.bake(centre, 'Folding brass', false);
  arms.position.y = 0.036;
  const toe = a.cut();
  toe.label(0, 0.164, 0, 0.643, 0.181, pier ? 'PIER' : 'LIFT', gold, wine);
  const plinth = toe.bake(centre, 'Lift plate');
  plinth.position.set(0, 0, 0.682);
  let height = 0.092,
    prior = 0;
  const allowed = () => !a.story || a.story.enabled(name);
  const highNow = () => !!(a.s.lifts & (1 << code));
  const pressing = () => {
    const p = a.pos;
    return abs(p[0] - x) < 0.59 && abs(p[1] - z) < 0.596 && abs(p[2] - height) < 0.034;
  };
  function change(up) {
    a.s.lifts = up ? a.s.lifts | (1 << code) : a.s.lifts & ~(1 << code);
    a.ctx.save();
    a.sound('point', [x, z], 0.136, 0.597);
  }
  a.point(
    () => [x, z, height + 0.041],
    () => {
      if (!allowed() || !pressing() || abs((highNow() ? high : 0.092) - height) > 0.01) return null;
      return highNow() ? 'Ride down' : 'Ride the lift';
    },
    () => change(!highNow()),
    { radius: 0.877 },
  );
  a.point(
    [x, z + 0.643, 0.206],
    () => (allowed() && highNow() && height > 0.456 ? 'Lower the platform' : null),
    () => change(false),
    { radius: 0.921, lip: 0.216 },
  );
  a.point(
    [x, z - 0.526, high + 0.206],
    () => (allowed() && !highNow() && height < high - 0.71 ? 'Raise the platform' : null),
    () => change(true),
    { radius: 1.099, lip: 0.217 },
  );
  function assemble(q) {
    car.position.y = q;
    fixed.top = q;
    arms.visible = q > 0.112;
    arms.scale.y = (q - 0.071) / (high - 0.071);
  }
  a.animate((dt, t, reset) => {
    const top = highNow() ? high : 0.092;
    if (reset) {
      height = top;
      assemble(height);
      return;
    }
    if (!dt || top === height) return;
    const p = a.p;
    const rider = p.onGround && abs(p.pos.y - height) < 0.034 && covers(fixed, p.pos.x, p.pos.z);
    if (!rider && top > height && touches(fixed, p.pos.x, p.pos.z, 0.057) && p.pos.y < height + 0.084) return;
    const next =
      height + sign(top - height) * min(abs(top - height), dt * (0.333 + min(1.68, abs(top - height) * 4.137)));
    if (rider) {
      p.pos.y = next;
      p.group.position.y = next;
      p.stanceHeight = next;
    }
    if (prior < 0.26 !== next < 0.26 || prior < 0.13 !== next < 0.13) a.routes = {};
    prior = height;
    height = next;
    assemble(height);
    if (top === next) {
      a.invalidate();
      a.sound('point', [x, z], 0.101, 0.84);
      a.story?.event('lift', name, highNow());
    }
  });
}
// The loaded coach holds one end of the drawbridge. At the central
// balance a light animal frees the far leaf. Nothing can fold through
// an animal, even if the player changes form partway across.
export function crossing(a, b) {
  const [x, z, h] = crosswalk;
  const rig = b.turn(x, h, z);
  rig.card(0, -0.12, 0, 0.959, 0.12, 1.461, 0xffc775);
  a.block(x, z, 0.968, 1.462, h, h - 0.12);
  for (const k of [-1, 1]) {
    rig.block(0, -0.12, k * 0.659, 0.968, 0.172, 0.063, teal);
    rig.block(k * 0.396, -0.182, 0, 0.031, 0.067, 1.517, cream);
    for (const v of [-1, 1]) {
      rig.strut([k * 0.39, 0.005, v * 0.663], [k * 0.535, 2.116, v * 0.862], 0.018, ink);
      rig.tube(k * 0.389, 0.021, v * 0.66, 0.057, 0.052, 0.116, brick, 6);
    }
  }
  rig.top(0, 0.004, 0, 0.724, 0.721, wine);
  for (let i = -1; i <= 1; i++) rig.top(i * 0.192, 0.006, 0, 0.057, 0.621, gold);
  for (const k of [-1, 1]) {
    rig.block(0, 2.069, k * 0.872, 6.794, 0.135, 0.138, teal);
    rig.block(0, 2.19, k * 0.872, 6.794, 0.066, 0.156, gold);
    for (let i = -6; i <= 6; i++) {
      rig.strut([i * 0.497, 2.138, k * 0.88], [(i + 0.5) * 0.497, 2.54, k * 0.88], 0.033, teal, 5);
      rig.strut([(i + 0.5) * 0.497, 2.54, k * 0.88], [(i + 1) * 0.497, 2.138, k * 0.88], 0.033, teal, 5);
    }
    rig.block(0, 2.523, k * 0.876, 6.7, 0.064, 0.067, teal);
    a.block(x, z + k * 0.876, 6.814, 0.171, h + 2.581, h + 2.041);
    for (const v of [-1, 1]) {
      rig.block(v * 3.231, -0.028, k * 0.871, 0.139, 2.198, 0.148, teal);
      rig.block(v * 3.231, -0.028, k * 0.871, 0.177, 0.21, 0.177, ochre);
      a.block(x + v * 3.231, z + k * 0.871, 0.145, 0.147, h + 2.124, h);
    }
  }
  rig.label(0, 2.154, 0.956, 2.755, 0.379, 'BALANCE', cream, pine, 'bold serif');
  // The yellow section is a real wheel stop, wide enough to coast into.
  for (const k of [-1, 1]) {
    b.top(-20 + k * 0.576, 0.012, z, 0.112, 3.429, ochre);
    for (let i = -6; i <= 6; i++) b.top(-20 + k * 0.763, 0.011, z + i * 0.261, 0.217, 0.064, cream);
  }
  const leaves = [];
  for (const k of [-1, 1]) {
    const anchor = k < 0 ? -22.794 : -17.54;
    const d = abs(anchor - x) - 0.458;
    const plank = a.cut();
    plank.card(-k * d * 0.5, -0.089, 0, d, 0.089, 1.181, 0xbd6c38);
    for (let i = 1; i < 11; i++) plank.top((-k * d * i) / 11, 0.006, 0, 0.026, 1.127, cream);
    for (const i of [-1, 1]) plank.block(-k * d * 0.5, -0.045, i * 0.563, d, 0.062, 0.061, pine);
    const frame = plank.bake(a.group, k < 0 ? 'Wharf leaf' : 'Yard leaf');
    frame.position.set(anchor, h, z);
    const c = a.block(anchor - k * d * 0.5, z, d, 1.186, h, h - 0.103, { moving: true });
    c.envelope = { x1: c.x1 - 0.096, x2: c.x2 + 0.096, z1: c.z1, z2: c.z2 };
    leaves.push({ k, d, anchor, frame, c, rise: 1.36 });
  }
  const signal = a.cut();
  signal.block(0, -0.106, 0, 0.103, 0.704, 0.039, ink);
  signal.disc(0, 0.496, 0.039, 0.097, milk, 10, 'lit');
  const needle = signal.bake(a.group, 'Balance needle');
  needle.position.set(x, h + 0.048, z - 0.572);
  let crossed = false;
  const braced = () => a.rail && !a.rail.speed && span(a.rail.location, ballast) < 1.414;
  a.animate((dt, t, reset) => {
    if (reset) crossed = false;
    const p = a.pos;
    const here = span(p, crosswalk) < 0.59 && abs(p[2] - h) < 0.036;
    const enabled = a.s.bridge || (braced() && (!a.story || a.story.enabled('bridge')));
    const small = here && a.p.form === 'rat';
    if (small && enabled && !a.s.bridge && !crossed) {
      crossed = true;
      a.story?.event('balance');
    }
    needle.rotation.z = a.s.bridge ? 0 : enabled ? (small || crossed ? -1.037 : 1.037) : 0;
    for (const arm of leaves) {
      const { c, anchor, d, k } = arm;
      let open = !!(a.s.bridge || (enabled && (k < 0 ? !small : small || crossed)));
      if (touches(c, a.p.pos.x, a.p.pos.z, 0.222) && abs(p[2] - h) < 0.184 && arm.rise < 0.04) open = true;
      const target = open ? 0 : 1.364;
      arm.rise = reset ? target : arm.rise + sign(target - arm.rise) * min(abs(target - arm.rise), dt * 1.811);
      arm.frame.rotation.z = -k * arm.rise;
      const edge = anchor - k * d * cos(arm.rise);
      c.x1 = X + min(anchor, edge);
      c.x2 = X + max(anchor, edge);
      c.top = h + d * sin(arm.rise);
      c.bot = h - 0.104;
      if (arm.rise > 0.002) {
        const slope = -k * Math.tan(arm.rise);
        c.planes = [[slope, 0, h - (X + anchor) * slope]];
        c.eave = h;
      } else {
        delete c.planes;
        delete c.eave;
      }
    }
  });
  return braced;
}
const teal = 0x22615c;

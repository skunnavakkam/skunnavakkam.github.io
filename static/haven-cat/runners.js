// Tin couriers at Registration. The pressed sides carry the same lithograph
// as the delivery at Number 18. Looking closely reveals a different chassis.
import { THREE as T, flat, box, canvasTex } from './engine.js';
import { at, rod, arc, turned, mesh } from './details.js';
import { loop, sphere } from './events/stage.js';
import { tin } from './street-eyes.js';
const { PI, sin, cos } = Math;
let print;
export function runner(g, night = false) {
  const ink = flat(0x18242e, { metalness: 0.32 }),
    gold = flat(0xdda156, { metalness: 0.38, roughness: 0.35 }),
    paint = flat(night ? 0x2a7080 : 0xb33d30, { roughness: 0.34 }),
    ivory = flat(0xfff2cd);
  print ??= canvasTex(756, 362, tin);
  const coat = flat(0xfff3df, { map: print, alphaTest: 0.48, side: T.DoubleSide, roughness: 0.51 });
  const frame = at(0, 0, 0, 0, g);
  box(frame, 0.154, 0.006, 0.061, gold, 0, 0.021, 0);
  box(frame, 0.105, 0.036, 0.039, paint, 0.005, 0.028, 0);
  box(frame, 0.092, 0.002, 0.038, ink, 0.005, 0.064, 0);
  box(frame, 0.09, 0.002, 0.036, gold, 0.002, 0.066, 0);
  box(frame, 0.058, 0.004, 0.023, paint, 0.005, 0.068, 0);
  for (const x of [-0.045, 0.055]) sphere(frame, 0.0028, ivory, x, 0.067, -0.013);
  for (const z of [-0.012, 0.012]) {
    arc(
      frame,
      [
        [0.037, 0.067, z],
        [0.038, 0.079, z],
        [0.045, 0.084, z],
        [0.053, 0.08, z],
        [0.055, 0.066, z],
      ],
      0.0016,
      gold,
    );
  }
  rod(frame, [0.046, 0.084, -0.013], [0.046, 0.084, 0.013], 0.002, ink);
  const wheels = [];
  for (const k of [1, -1]) {
    mesh(frame, new T.PlaneGeometry(0.236, 0.1129), coat, 0, 0.067, k * 0.0258);
    for (const x of [-0.066, 0.066]) {
      const wheel = at(x, 0.021, k * 0.034, 0, frame);
      wheels.push(wheel);
      turned(
        wheel,
        0,
        0,
        0,
        [
          [0, -0.005],
          [0.019, -0.005],
          [0.021, -0.002],
          [0.021, 0.002],
          [0.019, 0.005],
          [0, 0.005],
        ],
        ink,
        20,
      ).rotation.x = PI / 2;
      loop(wheel, 0.016, 0.0018, gold, 0, 0, 0.0052 * k).rotation.x = 0;
      for (let j = 0; j < (night ? 4 : 3); j++) {
        const a = (j * PI) / (night ? 4 : 3),
          x = 0.016 * cos(a),
          y = 0.016 * sin(a);
        rod(wheel, [-x, -y, 0.0055 * k], [x, y, 0.0055 * k], 0.0012, ivory);
      }
      sphere(wheel, 0.006, paint, 0, 0, 0.005 * k);
      sphere(wheel, 0.0024, gold, 0, 0, 0.01 * k);
    }
  }
  for (const x of [-0.066, 0.066]) rod(frame, [x, 0.021, -0.036], [x, 0.021, 0.036], 0.0035, gold);
  const key = at(-0.025, 0.072, 0, 0, frame);
  rod(key, [0, 0, 0], [0, 0.022, 0], 0.0022, gold);
  for (const k of [-1, 1]) loop(key, 0.006, 0.0017, gold, k * 0.006, 0.024, 0.001).rotation.x = 0;
  const tag = at(0.066, 0.046, 0, 0, frame);
  box(tag, 0.019, 0.025, 0.016, paint, 0, 0, 0);
  for (const k of [-1, 1]) rod(tag, [0.006, 0.012, 0], [0.021, 0.012, k * 0.012], 0.0012, gold);
  const hooks = [];
  for (const k of [-1, 1]) hooks.push(loop(tag, 0.006, 0.0013, gold, 0.019, 0.022, k * 0.009));
  for (const h of hooks) h.rotation.x = 0;
  return (t, motion) => {
    const travel = motion?.travel || 0;
    frame.position.x = -travel;
    key.rotation.y = travel * 24 + (night ? 0.097 : 0.57);
    for (const w of wheels) w.rotation.z = travel / 0.021;
    tag.rotation.z = 0.018 * Math.sin(travel * 86);
  };
}
export function saucer(g) {
  const glaze = flat(0xfff0d2, { roughness: 0.27 }),
    rim = flat(0x138081),
    crumb = flat(0xd59155),
    copper = flat(0xd99e59, { roughness: 0.41, metalness: 0.46 }),
    ink = flat(0x492c23);
  turned(
    g,
    0,
    0,
    0,
    [
      [0, 0],
      [0.067, 0],
      [0.069, 0.004],
      [0.069, 0.012],
      [0.089, 0.019],
      [0.103, 0.031],
      [0.107, 0.04],
      [0.105, 0.043],
      [0.101, 0.043],
      [0.086, 0.026],
      [0.063, 0.016],
      [0, 0.016],
    ],
    glaze,
    32,
  );
  loop(g, 0.102, 0.0022, rim, 0, 0.042);
  loop(g, 0.097, 0.00088, rim, 0, 0.039);
  for (let i = 0; i < 12; i++) {
    let angle = (i * PI) / 6;
    const item = at(0, 0.028, 0, angle, g);
    sphere(item, 0.004, rim, 0, 0.004, 0.089);
    for (const k of [-1, 1]) sphere(item, 0.0026, rim, 0.006 * k, 0.006, 0.09);
  }
  for (const k of [-1, 1]) {
    const stamp = at(0.026 * k, 0.016, 0.004, k * 0.37, g);
    box(stamp, 0.034, 0.012, 0.032, copper, 0, 0, 0);
    if (k < 0) {
      for (const z of [-0.008, 0.008])
        for (const x of [-0.008, 0.008]) sphere(stamp, 0.0035, ink, x, 0.012, z).scale.y = 0.15;
    } else {
      box(stamp, 0.022, 0.001, 0.022, ink, 0, 0.012, 0);
      box(stamp, 0.015, 0.001, 0.015, copper, 0, 0.0125, 0);
    }
  }
  for (let i = 0; i < 11; i++) {
    const k = i * 0.91 + 0.61;
    sphere(g, 0.002 + i * 0.00051, crumb, 0.053 * cos(k), 0.02, 0.049 * sin(k), 6).scale.x = 1.37;
  }
}

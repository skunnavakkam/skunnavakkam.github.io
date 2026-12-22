// The nursery train and the clerk's last letter share one scene. Once the
// passenger gets off, the cars stand exactly over their ordinary colliders.
import { THREE as T, box, cyl, flat, camera } from './engine.js';
import { at, mesh, arc } from './details.js';
import { floor } from './inn-plan.js';
import { mergeScenery } from './batch.js';
import { makeCritter } from './critter.js';
import { chime, clack } from './sound.js';
const { PI, cos, sin, atan2 } = Math;
const tickets = new WeakMap();
export function windowSeat(r) {
  const frame = {
    eye: new T.Vector3(3.06, 3.761, 7.047),
    focus: new T.Vector3(3.47, 3.363, 8.073),
    fov: 43,
    detail: true,
  };
  if (r.p.form === 'rat') tickets.set(r.data, { r, site: r.here, frame, elapsed: 0 });
  return frame;
}
function buildCar(p, i, lamp) {
  const car = new T.Group();
  car.name = i ? 'Nursery coach' : 'Window seat';
  const m = [p.rust, p.tide, p.honey, p.ink][i];
  const long = i === 0 ? 0.34 : 0.294;
  box(car, 0.176, 0.035, long, p.red, 0, 0.037, 0);
  box(car, 0.106, 0.015, 0.394, p.iron, 0, 0.036, 0);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const x = s * 0.074,
        z = t * 0.089;
      mesh(car, new T.CylinderGeometry(0.041, 0.041, 0.026, 16), p.ink, x, 0.041, z).rotation.z = PI / 2;
      mesh(car, new T.CylinderGeometry(0.021, 0.021, 0.007, 12), p.gold, s * 0.089, 0.041, z).rotation.z = PI / 2;
    }
  if (i === 3) {
    mesh(car, new T.CylinderGeometry(0.072, 0.072, 0.23, 18), p.tide, 0, 0.146, 0.042).rotation.x = PI / 2;
    for (const z of [0.006, 0.118, 0.155])
      mesh(car, new T.CylinderGeometry(0.075, 0.075, 0.014, 18), p.gold, 0, 0.146, z).rotation.x = PI / 2;
    box(car, 0.177, 0.158, 0.099, p.rust, 0, 0.073, -0.106);
    box(car, 0.179, 0.062, 0.051, p.ink, 0, 0.154, -0.104);
    box(car, 0.206, 0.022, 0.138, p.ink, 0, 0.231, -0.1);
    cyl(car, 0.035, 0.023, 0.072, p.ink, 0, 0.211, 0.077);
    cyl(car, 0.037, 0.036, 0.014, p.gold, 0, 0.282, 0.077);
    mesh(car, new T.SphereGeometry(0.028, 14, 10), lamp, 0, 0.146, 0.167);
  } else if (i > 0) {
    box(car, 0.156, 0.12, 0.25, m, 0, 0.072, 0);
    for (const side of [-1, 1])
      for (const z of [-0.081, 0, 0.081]) {
        box(car, 0.013, 0.067, 0.062, p.gold, side * 0.077, 0.112, z);
        box(car, 0.012, 0.056, 0.051, lamp, side * 0.079, 0.118, z);
      }
    box(car, 0.184, 0.025, 0.285, p.walnut, 0, 0.192, 0);
  } else {
    // An open observation car with a low brass sill.
    box(car, 0.188, 0.012, long, p.bed, 0, 0.072, 0);
    const string = flat(0x378bb8);
    arc(
      car,
      [
        [0.051, 0.09, 0.111],
        [0.092, 0.132, 0.13],
        [0.111, 0.119, 0.067],
        [0.108, 0.103, 0],
        [0.114, 0.094, -0.078],
      ],
      0.003,
      string,
    );
    const ticket = at(0.109, 0.092, -0.096, -0.074, car);
    ticket.rotation.z = 1.39;
    box(ticket, 0.046, 0.004, 0.091, p.cream, 0, 0, 0);
    for (const z of [-0.033, 0.033]) box(ticket, 0.043, 0.006, 0.005, p.blue, 0, 0, z);
    for (const s of [-1, 1]) {
      box(car, 0.018, 0.044, long, m, 0.088 * s, 0.084, 0);
      for (const z of [-0.153, 0.153]) box(car, 0.014, 0.072, 0.014, p.gold, 0.09 * s, 0.125, z);
      box(car, 0.018, 0.009, long, p.gold, 0.09 * s, 0.128, 0);
      box(car, 0.018, 0.011, long, p.gold, 0.09 * s, 0.194, 0);
    }
  }
  mergeScenery(car);
  return car;
}
export function carriageLine(p, hit) {
  // Distance along the ellipse keeps the buffers together on tight bends.
  const track = new T.CatmullRomCurve3(
    Array.from({ length: 96 }, (_, i) => {
      const t = 4.065 + (i * PI) / 48;
      return new T.Vector3(1.522 * cos(t), 0.031, 0.813 * sin(t));
    }),
    true,
  );
  const length = track.getLength();
  function locate(i, u) {
    const fraction = (u + (i * 0.389) / length) % 1;
    const pos = track.getPointAt(fraction),
      dir = track.getTangentAt(fraction);
    return [pos, atan2(dir.x, dir.z)];
  }
  for (let i = 0; i < 4; i++) {
    const [pt, yaw] = locate(i, 0);
    hit(
      pt.x,
      pt.z,
      0.192 * Math.abs(cos(yaw)) + 0.312 * Math.abs(sin(yaw)),
      0.192 * Math.abs(sin(yaw)) + 0.312 * Math.abs(cos(yaw)),
      [0.166, 0.247, 0.247, 0.323][i],
    );
  }
  return (root, W) => {
    const rail = at(4.174, floor + 0.009, 8.823, -0.161, root);
    const lamp = flat(0xffd87f, { emissive: 0xffbd65, emissiveIntensity: 0 });
    const cars = Array.from({ length: 4 }, (_, i) => buildCar(p, i, lamp));
    rail.add(...cars);
    let rider,
      active = false;
    function position(u) {
      for (const [i, c] of cars.entries()) {
        const [pt, k] = locate(i, u);
        c.position.copy(pt);
        c.rotation.y = k;
      }
    }
    position(0);
    const point = new T.Vector3();
    const steady = matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (dt, t, on, data) => {
      const ticket = tickets.get(data);
      const playing = !!(on && ticket?.r.ctx.active && ticket.site === ticket.r.here);
      if (!playing) {
        if (active) {
          position(0);
          rider.group.visible = false;
          lamp.emissiveIntensity = 0;
          active = false;
        }
        if (ticket) tickets.delete(data);
        return;
      }
      if (!active) {
        if (!rider) {
          rider = makeCritter('rat');
          rider.group.scale.setScalar(0.9);
          rider.group.position.set(0, 0.084, 0.034);
          cars[0].add(rider.group);
        }
        rider.group.visible = true;
        lamp.emissiveIntensity = W.lightsOn ? 1.3 : 0;
        active = true;
        chime(3, true);
      }
      const { frame } = ticket;
      const previous = ticket.elapsed;
      ticket.elapsed += dt;
      const pct = Math.min(1, Math.max(0, (ticket.elapsed - 1.3) / 15));
      const u = pct - sin(2 * PI * pct) / (2 * PI);
      position(u);
      rider.update(dt, 0, 0, false, 0, 0, false);
      if (pct === 1 && previous < 16.3) clack(0.22);
      rail.updateMatrixWorld(true);
      cars[0].getWorldPosition(point);
      const x = point.x - 4.174,
        z = point.z - 8.823;
      if (steady) {
        frame.eye.set(3.261, 4.754, 6.979);
        frame.focus.set(4.174, 3.209, 8.823);
      } else {
        const widen = T.MathUtils.smoothstep(pct, 0, 0.3) * (1 - T.MathUtils.smoothstep(pct, 0.78, 1));
        frame.eye.set(3.732 + 0.59 * x - 0.627 * widen, 3.828 + 0.726 * widen, 7.246 + 0.291 * z);
        frame.focus.set(point.x - 0.144 * x * widen, 3.286, point.z);
      }
      const width = Math.max(0.5, camera.aspect);
      const fov = steady ? 51 : 41;
      frame.fov = width >= 1.25 ? fov : Math.min(99, (360 * atan2(Math.tan((fov * PI) / 360) * 1.25, width)) / PI);
    };
  };
}

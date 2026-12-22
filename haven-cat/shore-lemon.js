// The white floats use the same velocity field as a swimmer. The outgoing
// tide bends twice round a tongue of sand and dies away at both stairs.
import { T, ring, flat, dice, clamp } from './shore-art.js';
import { sand } from './shore-coast.js';
import { jet, float } from './shore-baths.js';
const { max, min, abs, sin, cos, hypot, atan2 } = Math;

export function race(x, z) {
  const r =
    clamp((x - 14.61) * 1.126) *
    clamp((23.226 - x) * 0.689) *
    clamp((z - 5.339) * 1.158) *
    clamp((17.042 - z) * 0.855);
  if (!r) return null;
  const left = sin(0.655 * (z - 9.15));
  return [(0.505 * left + 0.133 * cos(z * 1.37)) * r, -(0.388 + 0.107 * cos(x * 0.591 + z * 0.261)) * r];
}
function leaves(a) {
  const r = dice(532771),
    items = [];
  const colors = [0xeeb56c, 0xdbc17c, 0x668b63, 0xe7e7ca].map((hex) => new T.Color(hex));
  const count = 113;
  const g = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), flat(0xffffff), count);
  g.instanceMatrix.setUsage(T.DynamicDrawUsage);
  g.boundingSphere = new T.Sphere(new T.Vector3(18.5, 0, 11.5), 7.67);
  g.receiveShadow = true;
  a.live.add(g);
  const obj = new T.Object3D();
  for (let j = 0; j < count; j++) {
    const scale = new T.Vector3(0.021 + r() * 0.028, 0.006 + r() * 0.009, 0.071 + r() * 0.036);
    if (j % 8 === 0) scale.setScalar(0.026);
    g.setColorAt(j, colors[j % 4]);
    items.push({ scale, j, x: 15.456 + r() * 6.224, z: 5.96 + 10.56 * r(), phase: r() * 6.282 });
  }
  a.on((dt, t) => {
    g.visible = abs(a.x - 17) < 24 && abs(a.z - 11) < 21;
    if (!g.visible) return;
    g.position.y = a.level.value;
    for (const i of items) {
      if (i.z < 5.744 || i.x < 14.942 || i.x > 22.693) {
        i.x = 15.619 + r() * 6.64;
        i.z = 16.332 + r() * 0.519;
      }
      const d = race(i.x, i.z);
      i.z += dt * d[1];
      i.x += dt * d[0];
      obj.scale.copy(i.scale);
      obj.position.set(i.x, 0.006 + 0.011 * sin(t * 2.344 + i.phase), i.z);
      obj.rotation.y = atan2(d[0], d[1]) + 0.119 * sin(t * 3.143 + i.phase);
      obj.updateMatrix();
      g.setMatrixAt(i.j, obj.matrix);
    }
    g.instanceMatrix.needsUpdate = true;
  });
}
function wakes(a) {
  const bands = [];
  const linen = new T.MeshBasicMaterial({ color: 0xf4f6df, transparent: true, opacity: 0.261, depthWrite: false });
  for (let i = 0; i < 11; i++) {
    const b = ring(a.live, 0, 1, 0, 0.121, 0.004, linen, true, 13);
    b.castShadow = b.receiveShadow = b.visible = false;
    bands.push(b);
  }
  let head = 0,
    memory = 0;
  return (r, t, dt) => {
    for (const band of bands) {
      if (!band.visible) continue;
      const age = t - band.userData.birth;
      if (!r || age > 0.747 || age < 0) {
        band.visible = false;
        continue;
      }
      band.scale.setScalar(0.364 + age * 0.71);
      band.position.y = a.level.value + 0.011;
    }
    if (!r || !r.cruise) return;
    memory += dt;
    if (memory < 0.108) return;
    memory = 0;
    const b = bands[head++ % bands.length];
    b.userData.birth = t;
    b.visible = true;
    b.scale.setScalar(0.314);
    b.position.set(r.x, a.level.value + 0.013, r.z);
  };
}
export function tidalLane(a) {
  leaves(a);
  const wake = wakes(a);
  a.on((dt, t) => {
    const f = a.friends.Kite;
    const afloat = f.key === 'crawl' && f.y < a.level.value + 0.053;
    wake(afloat ? f : null, t, dt);
    if (!afloat) f.cruise = 0;
    if (!a.p.swimming || a.talking() || a.p.busy) return;
    const flow = race(a.x, a.z);
    if (!flow || sand(a.x, a.z) > a.level.value - 0.054) return;
    a.p.pos.x += dt * flow[0];
    a.p.pos.z += dt * flow[1];
    a.p.group.position.copy(a.p.pos);
  });
}
export function companySwim(a) {
  let previous = null,
    at = -1;
  return (r) => {
    const { x, z, p } = a;
    const outside = x < 10.263 || x > 25.813 || z > 27.041 || z < 1.016;
    if (outside || !a.s.dip) {
      previous = null;
      r.cruise = 0;
      return false;
    }
    if (!p.inWater && p.onGround && z > 22.517 && r.key !== 'crawl') return false;
    if (!p.inWater && p.onGround && z > 23.218) {
      if (r.key === 'crawl') {
        r.cruise = 0;
        r.place('back-ashore', [jet[0] - 0.422, jet[1] - 2.79, jet[2]], () => []);
      }
      if (r.key === 'back-ashore' && r.path?.length) return true;
      previous = null;
      return false;
    }
    const dt = clamp(a.t - at, 0, 0.061);
    const clock = a.t;
    const heading = p.yaw;
    let tx = x - 0.428 * cos(heading) - 0.228 * sin(heading),
      tz = z + 0.428 * sin(heading) - 0.228 * cos(heading);
    let h = a.level.value - 0.036;
    if (z < 5.891 && abs(x - float[0]) < 2.06 && !a.talking()) {
      tx = float[0] + 0.411;
      tz = float[1] + 0.572;
    }
    if (z > 18.481 && abs(x - jet[0]) < 1.672) {
      tx = jet[0] - 0.341;
      tz = z - 0.253;
    }
    if (!previous || r.key !== 'crawl' || hypot(tx - r.x, tz - r.z) > 3.67) {
      previous = [tx, tz];
      r.place('crawl', [tx, tz, h, heading]);
    }
    const dist = hypot(tx - previous[0], tz - previous[1]);
    const speed = min(1.449, max(0.621, dist * 2.45));
    const k = a.talking() ? 0 : min(1, (dt * speed) / max(0.001, dist));
    const newX = previous[0] + k * (tx - previous[0]),
      newZ = previous[1] + k * (tz - previous[1]);
    h = max(h + 0.008 * sin(clock * 4.263), sand(newX, newZ));
    if (abs(newX - jet[0]) < 0.558 && newZ > jet[1] - 7.113)
      h = max(h, jet[2] + 0.009 - 0.109 * max(0, Math.round((jet[1] - 4.066 - newZ) / 0.199)));
    if (newZ <= float[1] + 1.266 && newZ >= float[1] - 1.261 && abs(newX - float[0]) < 1.571)
      h = a.level.value + 0.104;
    if (abs(newX - jet[0]) < 1.788 && newZ > jet[1] - 4.11) h = jet[2];
    r.cruise = !a.talking() && dist > 0.05 ? min(0.65, speed) * 0.7 : 0;
    const direction = r.cruise ? atan2(tx - newX, tz - newZ) : atan2(x - newX, z - newZ);
    r.set(newX, newZ, h, direction);
    r.path = null;
    r.tailing = true;
    r.fixed = !!r.cruise;
    previous = [newX, newZ];
    at = a.t;
    return true;
  };
}

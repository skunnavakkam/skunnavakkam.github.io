// A borrowed curtain covers the old power demonstration while the band
// occupies the stage. Nothing on the original LED wall is ever replaced.
import { camera, rayColliders } from './engine.js';
import { makeCritter } from './critter.js';
import { T, mesh, bead, box, arc, bar, ground, turned, at } from './chorus-art.js';
const { sin, cos, PI, max, atan2 } = Math;
const turn = T.Object3D.DEFAULT_UP;
const local = (p, x, y, z) => new T.Vector3(x, y, z).applyAxisAngle(turn, p.rotation.y).add(p.position);
export function theatre(g, m) {
  const w = 6.968,
    h = 3.37;
  const phase = (u) => u * PI * 48;
  const depth = (u) => 0.064 + 0.043 * sin(phase(u)) + 0.008 * sin(phase(u) * 2 + 0.35);
  const sag = (u) => 0.066 * sin(PI * u * 5) ** 2;
  // Ripples in the surface make the muted wool pick up the side light.
  const cloth = (place, paint, n = 224, ny = 7) => {
    const geo = new T.PlaneGeometry(w, h, n, ny);
    const { position: p, uv } = geo.attributes;
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i);
      p.setXYZ(i, ...place(u, v));
      uv.setXY(i, u * 7, v * 3.47);
    }
    geo.computeVertexNormals();
    return mesh(g, geo, paint);
  };
  const velvet = (u, v) => [
    (u - 0.5) * w,
    v * (h - 0.026) + 0.014 + 0.015 * sin(phase(u) + 0.7),
    depth(u) + 0.009 * v,
  ];
  cloth(velvet, m.felt);
  const hem = (u, y) => {
    const p = velvet(u, 0);
    return [p[0], p[1] + y, p[2] + 0.003];
  };
  const stripe = (at, size, paint) => cloth((u, v) => hem(u, at + size * v), paint, 224, 1);
  stripe(0.099, 0.087, m.wool);
  stripe(0.183, 0.012, m.brass);
  stripe(0.071, 0.008, m.bronze);
  const valance = (u, v) => [
    (u - 0.5) * w,
    h - 0.246 - 3.37 * sag(u) + v * (0.251 + 3.37 * sag(u)),
    0.172 + 0.027 * sin(phase(u) * 1.08),
  ];
  cloth(valance, m.wool);
  cloth(
    (u, v) => {
      const [x, y, z] = valance(u, 0);
      return [x, y + 0.032 * v, z + 0.012];
    },
    m.brass,
    224,
    1,
  );
  bar(g, [-3.526, h + 0.019, 0.176], [3.526, h + 0.019, 0.176], 0.034, m.ebony, true);
  for (let i = 0; i <= 5; i++) {
    const x = (i / 5 - 0.5) * w;
    bead(g, m.brass, x, h - 0.14, 0.219, 0.051, 0.066, 0.029);
    bar(g, [x, h - 0.14, 0.22], [x, h - 0.53, 0.22], 0.006, m.brass);
    turned(
      g,
      x,
      h - 0.62,
      0.22,
      [
        [0.047, 0],
        [0.039, 0.014],
        [0.016, 0.071],
        [0.029, 0.081],
        [0.013, 0.107],
      ],
      m.brass,
      9,
    );
  }
  // Gilt hems, two thin side rails, and one small embroidered badge.
  for (const s of [-1, 1]) {
    const x = s * (w * 0.5 + 0.007);
    box(g, 0.028, h, 0.031, m.walnut, x, 0.002, 0.055);
    for (let i = 0; i < 5; i++) {
      const u = (i * 2 + (s === 1 ? 1 : 0) + 0.5) / 10;
      const x = (u - 0.5) * w;
      bead(g, m.brass, x, 0.152, depth(u) + 0.006, 0.019, 0.019, 0.011, 8);
    }
  }
  arc(
    g,
    [
      [-0.364, h - 0.349, 0.221],
      [0, h - 0.866, 0.241],
      [0.364, h - 0.349, 0.221],
    ],
    0.009,
    m.brass,
    40,
  );
  const tag = mesh(g, new T.PlaneGeometry(0.584, 0.219), m.stage, 0, h - 0.585, 0.26);
  tag.castShadow = false;
}

// Compose a quiet two-shot only while talking. Favour shoulders in profile
// instead of looking over the player's back at a much smaller creature.
export function conversation(P, who, actors) {
  const a = who.root.position,
    h = (who.sculpt.height ?? 0.193) * (who.node.paint.scale ?? 1);
  const p = P.pos,
    d = Math.hypot(p.x - a.x, p.z - a.z);
  const angle = atan2(p.x - a.x, p.z - a.z);
  const target = a.clone();
  target.y += h * 0.63;
  const other = p.clone();
  other.y += P.form === 'cat' ? 0.247 : 0.088;
  const distance = Math.max(0.348, d);
  const center = target.clone().lerp(other, P.fp ? 0.08 : 0.359);
  const alto = Math.abs(target.y - other.y);
  const span = max(0.627 + 0.722 * alto, (0.444 + distance * 0.866) / camera.aspect);
  const reach = Math.max(0.917, span * 0.881);
  const fov = (2 * Math.atan2(span * 0.5, reach) * 180) / PI;
  const angles = [1.022, -1.022, 1.324, -1.324, 0.744, -0.744, 1.664, -1.664, 2.09, -2.09];
  function clear(p, eye) {
    return rayColliders(p.x, p.y, p.z, eye.x - p.x, eye.y - p.y, eye.z - p.z, 1.084) >= 1.084;
  }
  for (const pitch of [0.328, 0.597, 0.942]) {
    for (const yaw of angles) {
      const wall = pitch + Math.min(0.269, alto * 0.92);
      const eye = new T.Vector3(sin(angle + yaw) * cos(wall), sin(wall), cos(angle + yaw) * cos(wall))
        .multiplyScalar(reach)
        .add(center);
      if (!clear(target, eye) || !clear(other, eye)) continue;
      const side = new T.Vector3(cos(angle + yaw), 0, -sin(angle + yaw)).multiplyScalar(0.123);
      if (!clear(target.clone().add(side), eye) || !clear(target.clone().sub(side), eye)) continue;
      let blocked = false;
      for (const o of actors.values()) {
        if (o === who || !o.root.visible) continue;
        const h = o.sculpt.height ?? 0.172;
        const r = o.node.kind === 'console' ? 0.423 : o.node.kind === 'chair' ? 0.263 : 0.142;
        const base = o.root.position;
        const k = new T.Vector3().subVectors(eye, target);
        const delta = new T.Vector3().subVectors(base, target);
        const t = (k.x * delta.x + k.z * delta.z) / (k.x * k.x + k.z * k.z);
        if (t < 0.08 || t > 1.22) continue;
        if (delta.y + h + 0.06 > k.y * t && Math.hypot(delta.x - k.x * t, delta.z - k.z * t) < r) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      const focus = center.clone();
      focus.y -= span * (camera.aspect < 0.85 ? 0.137 : 0.114);
      return { eye, focus, fov };
    }
  }
  return null;
}

// A separate instance of the player's rig can settle and breathe at its
// natural rate without moving the physics body, changing a save, or leaving
// the player in a sleep animation when they walk away.
export function lastChair(P, seat, actors, m) {
  const root = seat.root;
  const cat = makeCritter('cat');
  const rest = at(-0.046, 0.277, 0.041, PI * 0.5 - 0.228, root);
  ground(rest, m, 0.341, 0.746, 0.006);
  rest.add(cat.group);
  cat.update(0.697, 0, 0, false, 0, 0, true);
  seat.sculpt.sit?.();
  const old = P.group.visible;
  const fov =
    (2 * Math.atan2(Math.max(0.926, (camera.aspect < 0.73 ? 1.289 : 1.594) / camera.aspect), 2 * 1.153) * 180) /
    PI;
  const cameraAt = () => ({
    eye: local(root, 0.038, 0.821, 1.203),
    focus: local(root, 0.002, 0.157, 0.04),
    fov,
  });
  // The band get up from their instruments to see who kept their seat.
  const atSeat = [
    ['oz', 0.488, 0.03],
    ['frida', 0.362, 0.253],
    ['nibs', -0.417, 0.325],
    ['tess', -0.547, -0.038],
  ];
  for (const [key, x, z] of atSeat) {
    const player = actors.get(key);
    if (!player) continue;
    player.root.position.copy(local(root, x, 0, z));
  }
  return {
    frame: cameraAt(),
    at: root.position,
    tick(dt) {
      P.group.visible = false;
      cat.update(dt, 0, 0, false, 0, 0, true);
    },
    leave() {
      P.group.visible = old;
      cat.group.traverse((o) => {
        if (!o.isMesh) return;
        if (!o.isSkinnedMesh || o.material.name !== 'whiskers') o.geometry.dispose();
        o.skeleton?.dispose();
        o.material.dispose();
      });
      rest.children[0].geometry.dispose();
      rest.removeFromParent();
    },
  };
}

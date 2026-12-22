import { annexFloor } from './annex-space.js';
import { THREE as T, scene, sfx, canvasTex } from './engine.js';
import { LEVEL } from './basin.js';
import { W } from './world.js';
import { spray } from './magic.js';

const prints = [];
let pawIndex = 0;
export function prepareTracks() {
  const map = canvasTex(48, 48, (g) => {
    g.fillStyle = 'white';
    for (const [x, y, r] of [
      [24, 29, 9],
      [17, 34, 6],
      [31, 34, 6],
      [9, 21, 5],
      [19, 12, 5],
      [29, 12, 5],
      [39, 21, 5],
    ]) {
      g.beginPath();
      g.arc(x, y, r, 0, 2 * Math.PI);
      g.fill();
    }
  });
  const geom = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  for (let i = 0; i < 18; i++) {
    const paw = new T.Mesh(
      geom,
      new T.MeshBasicMaterial({ map, color: 0x38231d, transparent: true, depthWrite: false }),
    );
    paw.visible = false;
    prints.push(paw);
    scene.add(paw);
  }
}
export function clean(P) {
  P.soot = P.wet = P.kick = P.smoke = P.hot = P.wake = P.drip = 0;
  P.dipped = false;
  for (const paw of prints) paw.visible = false;
  for (const b of Object.values(P.bodies)) b.mesh.material.color.setScalar(b.tint);
}
export function surfaceContact(P, dt, surface, step) {
  const { x, y, z } = P.pos;
  const body = P.bodies[P.form];
  P.hot = Math.max(0, P.hot - dt);
  P.soot = Math.max(0, P.soot - dt);
  P.wet = Math.max(0, P.wet - dt);
  const water = P.inWater;
  if (water) {
    const cat = P.form === 'cat';
    const r = cat ? 1 : 0.45;
    const enter = !P.dipped;
    P.wake -= dt;
    P.drip -= dt;
    if (enter || P.wake <= 0) {
      const side = Math.sin(13 * P.swimTime) > 0 ? 1 : -1;
      const along = (cat ? 0.186 : 0.074) * Math.min(1, P.speed * 2);
      const across = side * (cat ? 0.076 : 0.039);
      const wx = x + Math.sin(P.yaw) * along + Math.cos(P.yaw) * across;
      const wz = z + Math.cos(P.yaw) * along - Math.sin(P.yaw) * across;
      W.disturb(wx, wz, r * (enter ? 0.057 : 0.004 + 0.014 * Math.min(1, P.speed)), enter ? 0.112 : 0.063);
      if (enter || (P.speed > 0.32 && P.drip <= 0)) {
        spray(wx, (annexFloor()?.waterAt(P.pos) ?? LEVEL) + 0.009, wz, true, enter ? r : 0.36 * r);
        sfx.splash(enter ? r : 0.35 * r);
        P.drip = 0.73;
      }
      P.wake = P.speed > 0.15 ? 0.105 : 0.393;
    }
    P.wet = 4;
    P.soot = 0;
  }
  P.dipped = water;
  // Test the hot coals and flame height. The wooden rim, the underside and
  // a clean leap over a burner are safe. Don't let the animal idle in fire.
  if (W.fireOn && P.hot <= 0) {
    for (const [fx, fy, fz] of W.fires) {
      if (Math.abs(x - fx) > 0.27 || Math.abs(z - fz) > 0.708 || y < fy - 0.089 || y > fy + 0.248) continue;
      const side = Math.abs(x - fx) > 0.02 ? Math.sign(x - fx) : P.vel.x > 0 ? -1 : 1;
      P.hot = 1.3;
      P.soot = 7.5;
      P.wet = 0;
      P.kick = 0.393;
      P.kickX = side * 2.34;
      P.pounce = null;
      P.jumpQueue = P.coyote = 0;
      P.onGround = false;
      P.vy = 4.61;
      P.yaw = (side * Math.PI) / 2;
      P.call = 0.83;
      body.call();
      sfx.singe(P.form);
      spray(x, y + 0.126, z);
      break;
    }
  }
  P.smoke -= dt;
  if (P.soot > 6.04 && P.smoke <= 0) {
    spray(x, y + 0.202, z);
    P.smoke = 0.169;
  }
  const dark = T.MathUtils.smoothstep(P.soot, 0, 4.5);
  const wet = T.MathUtils.smoothstep(P.wet, 0, 3.5);
  body.mesh.material.color.setScalar(body.tint * (1 - 0.84 * dark - 0.38 * wet));
  body.mesh.material.roughness = 0.84 - 0.5 * wet;
  for (const paw of prints) {
    if (!paw.visible) continue;
    paw.material.opacity -= dt * 0.196;
    if (paw.material.opacity <= 0) paw.visible = false;
  }
  if (step && P.onGround && !water && (wet || dark)) {
    const paw = prints[pawIndex++ % prints.length],
      side = pawIndex % 2 ? 1 : -1;
    paw.position.set(x + Math.cos(P.yaw) * side * 0.047, surface + 0.003, z - Math.sin(P.yaw) * side * 0.047);
    paw.rotation.y = P.yaw;
    paw.scale.setScalar(0.097);
    paw.material.opacity = 0.57 * Math.max(wet, dark);
    paw.visible = true;
  }
}

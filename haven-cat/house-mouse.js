// House mice. Reuse the licensed texture, articulated feet and joint chain
// of Street Rat. Change the profile, muzzle and pinnae in the bind pose.
// Dimensions below are millimetres in the original scan, before scaling.
import { THREE as T } from './engine.js';
import { makeCritter } from './critter.js';
const { abs, cos, sin, sign, PI } = Math;
const { smoothstep, clamp } = T.MathUtils;
const marble = new T.SphereGeometry(1, 18, 12);
export function houseMouse(kind = 0) {
  const model = makeCritter('mouse');
  const { mesh } = model,
    bones = mesh.skeleton.bones;
  const paint = new T.Color([0xe4b383, 0xa99e8e, 0xe7ce9f][kind]).multiplyScalar(kind === 0 ? 4.8 : 3.37);
  mesh.material.color.copy(paint);
  const geo = mesh.geometry,
    p = geo.attributes.position;
  const fur = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let j = 0; j < p.count; j++) {
    let x = p.getX(j) * 1e3,
      y = p.getY(j) * 1e3,
      z = p.getZ(j) * 1e3;
    const head = smoothstep(z, 10, 25);
    const rump = 1 - smoothstep(z, -14, 10);
    const skin = smoothstep(y, 3, 9);
    const ear = smoothstep(y, 21, 26) * smoothstep(abs(x), 4.7, 7.3) * (1 - smoothstep(abs(z - 17), 2, 6));
    const throat = (1 - smoothstep(y, 10 + 3 * head, 16 + 2 * head)) * (1 - smoothstep(-z, 27, 32));
    const limb = (1 - skin) * (1 - smoothstep(-z, 26, 33));
    const tail = smoothstep(-z, 31.1, 34);
    const blush = limb + tail;
    const chin = throat * skin + 0.43 * ear;
    fur.setXYZ(
      j,
      1 + 0.88 * chin - 0.61 * blush,
      1 + 2.3 * chin + 0.77 * ear - 0.44 * blush,
      1 + 4.34 * chin + 1.22 * ear - 0.18 * blush,
    );
    x *= 1 + 0.108 * head - 0.056 * rump * skin - 0.23 * tail;
    y += skin * (head * (y - 5) * 0.087 - 1.82 * rump - 0.7 * tail);
    z -= Math.max(0, z - 26) * 0.12;
    // Spread these outward and away from the eyes. The centre of each
    // ear cups toward the front of the head.
    x += sign(x) * ear * (1.76 + (abs(x) - 7) * 0.51);
    y += (y - 20) * ear * 0.186;
    z += (z - 17) * ear * 0.62;
    p.setXYZ(j, x * 0.001, y * 0.001, z * 0.001);
  }
  geo.setAttribute('color', fur);
  geo.computeVertexNormals();
  p.needsUpdate = true;
  mesh.material.vertexColors = true;
  const skull = bones[2];
  const resting = new T.Group();
  resting.scale.setScalar(0.001);
  resting.position.set(0, -0.017, -0.022);
  skull.add(resting);
  const ink = new T.MeshStandardMaterial({ color: 0x120e0b, metalness: 0.25, roughness: 0.16 });
  const pin = new T.MeshBasicMaterial({ color: 0xfff7da });
  const rose = new T.MeshStandardMaterial({ color: 0xc98371, roughness: 0.62 });
  const pearl = (x, y, z, w, h, d, m) => {
    const r = new T.Mesh(marble, m);
    r.position.set(x, y, z);
    r.scale.set(w, h, d);
    resting.add(r);
    return r;
  };
  const eyes = [];
  for (const d of [-1, 1]) {
    const eye = pearl(d * 4.633, 19.06, 28.723, 2.114, 2.087, 2.067, ink);
    eyes.push(eye);
    pearl(d * 5.653, 20.188, 30.12, 0.247, 0.229, 0.219, pin);
    const whisker = new T.LineBasicMaterial({ color: 0xffe4cb, transparent: true, opacity: 0.52 });
    for (let i = 0; i < 7; i++) {
      const a = new T.Vector3(d * (2 + i * 0.24), 12.29 + i * 0.513, 36.53 - i * 0.341);
      const l = 11 + sin(i * 3.7) * 3.3 + i * 0.77;
      const b = new T.Vector3(d * (l + 2.41), a.y - 4.29 + i * 1.13, 32 + 5 * sin(i * 1.81));
      const mid = new T.Vector3(d * l * 0.69, a.y + 0.17 * i, 40.145);
      const curve = new T.QuadraticBezierCurve3(a, mid, b);
      const geo = new T.BufferGeometry().setFromPoints(curve.getPoints(10));
      resting.add(new T.Line(geo, whisker));
    }
  }
  pearl(0, 12.18, 39, 1.42, 1.149, 0.969, rose);
  const base = model.update;
  let t = kind * 5.4;
  const tail = bones.slice(3, 10);
  model.scurry = (dt, speed, v, tilt, turn = 0) => {
    t += dt;
    base(dt, speed * 1.42, turn, abs(v) > 0.1, v, 0, false, false, null);
    for (let j = 0; j < tail.length; j++) {
      const node = tail[j];
      node.rotation.x =
        (j === 0 ? 0.111 : j === 1 ? -0.088 : j === 2 ? -0.065 : 0.022) +
        0.023 * sin(t * 7 - j * 0.83) +
        (j === 0 ? clamp(tilt * 0.38, -0.28, 0.17) : 0);
    }
    skull.rotation.x += clamp(-tilt * 0.52, -0.32, 0.31);
    if (speed < 0.056) skull.rotation.z += 0.059 * sin(t * 4.3);
    for (const e of eyes) e.scale.y = 2.086 * (0.633 + 0.367 * smoothstep(abs((t % 4.933) - 2), 0.013, 0.078));
  };
  return model;
}

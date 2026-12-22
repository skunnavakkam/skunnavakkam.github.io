// The keeper winds the light with the key to the linen lift. The lower
// band is the cam that moves the mirror above it. Neither needs power.
import { THREE as T, box, cyl, flat, mat, solid } from './engine.js';
import { mesh, at, rod, arc, turned, sign } from './details.js';
import { sphere, loop } from './events/stage.js';
import { floor } from './inn-plan.js';
const { PI, cos, sin } = Math;
export const tower = { x: 9.812, z: 14.793, y: 0.743 };
export function seaLight(g, p) {
  const { x, z, y } = tower;
  const a = at(x, y + floor, z, 0, g);
  const salt = mat('stucco', 0xfff5d6);
  const tar = mat('sail', 0x2c3941);
  const ochre = mat('sail', 0xc35126);
  const wet = flat(0x54868d, { roughness: 0.4, metalness: 0.18 });
  const stone = mat('stone', 0x71655d);
  const cream = flat(0xffeca9, { emissive: 0xffb868, emissiveIntensity: 0.493 });
  for (const [k, r, b, h, paint] of [
    [0, 0.862, 0.884, 0.05, p.walnut],
    [0.05, 0.837, 0.867, 0.011, p.gold],
    [0.061, 0.819, 0.832, 0.038, p.red],
    [0.099, 0.801, 0.804, 0.009, wet],
  ]) {
    const o = cyl(a, r, b, h, paint, 0, k, 0, 48);
    o.scale.z = 0.642;
  }
  solid(x - 0.793, z - 0.507, x + 0.793, z + 0.507, floor + y + 0.106, floor + y);
  // Inlaid white wake around a brass tender.
  for (let i = 0; i < 21; i++) {
    const k = i * 1.729;
    const u = sin(k) * 0.658,
      v = 0.271 * cos(k);
    arc(
      a,
      [
        [-0.052 + u, 0.109, v - 0.012],
        [u, 0.113, v],
        [u + 0.046, 0.109, v - 0.009],
      ],
      0.0026,
      salt,
      5,
    );
  }
  for (let i = 0; i < 14; i++) {
    const k = i * 7.73;
    const x = 0.03 + 0.236 * cos(k),
      z = 0.062 + 0.129 * sin(k);
    const o = mesh(
      a,
      new T.DodecahedronGeometry(0.082 + sin(i * 4.43) * 0.018),
      i % 2 ? stone : mat('stone', 0xd3b488),
      x,
      0.127,
      z,
    );
    o.rotation.set(k, sin(k), k * 3.51);
  }
  for (let i = 0; i < 2; i++) {
    const a1 = at(i ? 0.531 : -0.497, 0.101, i ? 0.074 : -0.08, i ? 0.13 : -0.56, a);
    cyl(a1, 0.063, 0.048, 0.026, i ? p.red : tar, 0, 0, 0, 9).scale.x = 1.762;
    box(a1, 0.011, 0.204, 0.01, tar, 0, 0.016, 0);
    const sail = mesh(
      a1,
      new T.BufferGeometry().setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [-0.006, 0.044, 0, -0.103, 0.032, 0, -0.006, 0.217, 0, 0.01, 0.052, 0, 0.073, 0.043, 0, 0.01, 0.172, 0],
          3,
        ),
      ),
      flat(i ? 0xffeecd : 0xfba84e, { side: T.DoubleSide }),
    );
    sail.geometry.computeVertexNormals();
    solid(
      x + (i ? 0.531 : -0.497) - 0.091,
      z + (i ? 0.074 : -0.08) - 0.048,
      x + (i ? 0.531 : -0.497) + 0.091,
      z + (i ? 0.074 : -0.08) + 0.048,
      y + floor + 0.291,
      y + floor + 0.099,
    );
  }
  const radius = (h) => 0.185 - h * 0.086;
  cyl(a, 0.241, 0.239, 0.088, p.walnut, 0, 0.108, 0, 30);
  for (const [h, w, m] of [
    [0.179, 0.027, p.gold],
    [0.206, 0.029, tar],
    [0.235, 0.037, salt],
  ])
    cyl(a, 0.216, 0.217, w, m, 0, h, 0, 30);
  for (let i = 0; i < 6; i++) {
    const h = 0.268 + 0.135 * i;
    cyl(a, radius(h + 0.136), radius(h), 0.137, i % 2 ? tar : salt, 0, h, 0, 32);
    if (i % 2 === 0)
      for (let j = 0; j < 4; j++) {
        const c = at(0, h, 0, j * PI * 0.5, a);
        const door = i === 0 && j === 2;
        box(c, door ? 0.066 : 0.049, door ? 0.129 : 0.072, 0.013, p.oak, 0, door ? 0 : 0.03, radius(h) - 0.002);
        box(
          c,
          door ? 0.053 : 0.034,
          door ? 0.122 : 0.052,
          0.012,
          door ? ochre : cream,
          0,
          door ? 0 : 0.04,
          radius(h) + 0.005,
        );
        if (!door) box(c, 0.005, 0.052, 0.012, p.iron, 0, 0.04, radius(h) + 0.008);
      }
  }
  const deck = 1.072;
  for (const [r, h, l, m] of [
    [0.149, 1.06, 0.038, tar],
    [0.165, 1.088, 0.013, ochre],
    [0.097, 1.099, 0.038, tar],
    [0.095, 1.137, 0.112, p.glass],
    [0.102, 1.242, 0.033, p.red],
  ]) {
    cyl(a, r, r, l, m, 0, h, 0, 32);
  }
  cyl(a, 0.027, 0.127, 0.091, p.canvas, 0, 1.273, 0, 20);
  cyl(a, 0.011, 0.015, 0.079, p.walnut, 0, 1.357, 0);
  sphere(a, 0.021, p.gold, 0, 1.432, 0);
  for (let i = 0; i < 12; i++) {
    const k = (i * Math.PI) / 6;
    const u = cos(k),
      v = sin(k);
    rod(a, [0.153 * u, deck, 0.153 * v], [0.153 * u, 1.174, 0.153 * v], 0.004, p.iron);
    if (!(i % 2)) rod(a, [0.092 * u, 1.137, 0.092 * v], [0.092 * u, 1.255, 0.092 * v], 0.004, tar);
  }
  for (const yy of [1.135, 1.171]) loop(a, 0.153, 0.0042, p.iron, 0, yy, 0).rotation.x = PI / 2;
  for (const [r, b, h] of [
    [0.19, 0.16, 0.52],
    [0.133, 0.52, 1.087],
    [0.134, 1.088, 1.406],
  ]) {
    solid(x - r, z - r, x + r, z + r, y + floor + h, y + floor + b);
  }
  sign(a, 'SEA  GATE', 0, 0.031, -0.564, PI, 0.386, 0.078);
  return (root, W) => {
    const head = at(x, y + floor + 1.191, z, 0, root);
    const halo = flat(0xffecbb, { emissive: 0xffc15c, emissiveIntensity: 2.47 });
    sphere(head, 0.055, halo, 0, 0, 0);
    const tin = mesh(
      head,
      new T.CylinderGeometry(0.081, 0.082, 0.102, 22, 1, true, 1.11, PI * 1.26),
      flat(0xae7729, { side: T.DoubleSide, metalness: 0.4 }),
    );
    const cone = mesh(
      head,
      new T.CylinderGeometry(0.052, 0.268, 2.72, 22, 1, true),
      new T.MeshBasicMaterial({
        color: 0xffcb71,
        transparent: true,
        opacity: 0.138,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
      0,
      0,
      1.36,
    );
    cone.rotation.x = -PI / 2;
    cone.castShadow = cone.receiveShadow = false;
    const dot = new T.PointLight(0xffbf61, 0, 2.18, 1.74);
    dot.position.set(x, y + floor + 1.182, z);
    dot.userData.inn = 'Lighthouse passage';
    W.sources.push(dot);
    return (dt, t, on, data) => {
      const lit = !!(on && data?.decisions?.lampWound);
      cone.visible = lit;
      dot.intensity = lit ? 1.113 : 0;
      halo.emissiveIntensity = lit ? 3.93 : 0.003;
      head.rotation.y = lit ? PI + sin(0.922 * t) * 1.15 : 2.8;
      cone.material.opacity = 0.047 + 0.016 * cos(t * 7);
    };
  };
}

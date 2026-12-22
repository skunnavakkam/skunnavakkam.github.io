// Repeated brass, phenolic and timber fittings are welded in local space.
// The sky remains a real hemisphere and the operator's controls stay free.
import { THREE as T, flat, mat, box, cyl, canvasTex, model } from './engine.js';
import { at, mesh, turned, rod, arc, cushion } from './details.js';
import { flatten } from './batch.js';
export { T, flat, mat, box, cyl, at, mesh, turned, rod, arc, cushion, canvasTex };
const { PI, sin, cos } = Math;
const materials = new Map();
export function pigment(key, make) {
  if (!materials.has(key)) materials.set(key, make());
  return materials.get(key);
}
export function die(color, extra = {}) {
  return pigment(color + JSON.stringify(extra), () => new T.MeshBasicMaterial({ color, ...extra }));
}
export const dark = () => flat(0x162635, { metalness: 0.126, roughness: 0.581 });
export const ink = () => mat('stucco', 0x1a3544);
export const walnut = () => mat('oak', 0x895338);
export const brass = () => flat(0xe5af61, { metalness: 0.47, roughness: 0.42 });
export const old = () => flat(0x7f4b39, { metalness: 0.324, roughness: 0.56 });
export const signal = () => flat(0xf7994a, { emissive: 0xfc701d, emissiveIntensity: 0.46 });
export const steel = () => flat(0x296574, { metalness: 0.227, roughness: 0.377 });
export const jade = () => flat(0x3b938c, { metalness: 0.193, roughness: 0.46 });
export const cream = () => mat('stucco', 0xffe4bc);
export const ruby = () => mat('wool', 0xbb3b41);
export const linen = () => mat('linen', 0xffe0ad);
export const bulb = () => flat(0xffd693, { emissive: 0xffcb86, emissiveIntensity: 2.195 });
export const cool = () => flat(0xbff3ff, { emissive: 0x65e7ff, emissiveIntensity: 1.855 });
export const rng = (initial) => {
  let n = initial;
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
};
const yAxis = new T.Vector3(0, 1, 0);

export function tube(g, a, b, r1, r2, m, sides = 14) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b),
    delta = end.clone().sub(start);
  const centre = start.add(end).multiplyScalar(0.5);
  const o = mesh(g, new T.CylinderGeometry(r2, r1, delta.length(), sides), m, ...centre.toArray());
  o.quaternion.setFromUnitVectors(yAxis, delta.normalize());
  return o;
}
export function egg(g, x, y, z, w, h, d, m, steps = 12) {
  const o = mesh(g, new T.SphereGeometry(1, steps, Math.max(6, steps >> 1)), m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function hoop(g, x, y, z, r, t, m = brass(), level = false, steps = 32) {
  const o = mesh(g, new T.TorusGeometry(r, t, 5, steps), m, x, y, z);
  if (level) o.rotation.x = PI / 2;
  return o;
}
export function disc(g, x, y, z, r, t, m = brass(), steps = 24) {
  const o = mesh(g, new T.CylinderGeometry(r, r, t, steps), m, x, y, z);
  o.rotation.x = PI / 2;
  return o;
}
export function plate(g, x, y, z, w, h, m, yaw = 0) {
  const o = mesh(g, new T.PlaneGeometry(w, h), m, x, y, z);
  o.rotation.y = yaw;
  o.castShadow = false;
  return o;
}
export function above(g, x, y, z, w, h, m, yaw = 0) {
  const o = plate(g, x, y, z, w, h, m);
  o.rotation.order = 'YXZ';
  o.rotation.set(-PI / 2, yaw, 0);
  return o;
}
export function painted(key, w, h, draw, amount = 0.48, alpha = false) {
  return pigment('Sea Gate ' + key, () => {
    const map = canvasTex(w, h, draw);
    map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
    return new T.MeshStandardMaterial({
      map,
      emissiveMap: map,
      color: 0xfefcfa,
      roughness: 0.811,
      emissive: 0xffffff,
      emissiveIntensity: amount,
      alphaTest: alpha ? 0.47 : 0,
    });
  });
}
export function plaque(g, label, x, y, z, w, h, yaw = 0, tint = 'night') {
  const bg = tint === 'cream' ? '#f5e2ba' : tint === 'red' ? '#8a3328' : '#113846';
  const fg = tint === 'cream' ? '#21323d' : '#ffebbb';
  const weight = tint === 'cream' ? 'bold' : '800';
  const m = painted(
    'plate ' + tint + label,
    Math.min(1024, Math.max(96, Math.round((97 * w) / h))),
    96,
    (ctx, W, H) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, W - 8, H - 8);
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font =
        weight + ' ' + (tint === 'cream' ? '63px Alegreya, Georgia,serif' : '51px Nunito, system-ui, sans-serif');
      ctx.fillText(label, W / 2, 49, W - 29);
    },
    0.59,
  );
  const f = at(x, y, z, yaw, g);
  box(f, w + 0.034, h + 0.032, 0.03, brass(), 0, -h * 0.5 - 0.016, 0);
  return plate(f, 0, 0, 0.016, w, h, m);
}
export function pin(g, x, y, z, r, m = brass(), steps = 5) {
  const shape = new T.Shape();
  for (let i = 0; i < steps * 2; i++) {
    const a = (PI * i) / steps,
      u = i % 2 ? r * 0.393 : r;
    if (i === 0) shape.moveTo(0, r);
    else shape.lineTo(u * sin(a), u * cos(a));
  }
  shape.closePath();
  const o = mesh(g, new T.ShapeGeometry(shape), m, x, y, z);
  o.castShadow = false;
  return o;
}
export function wheel(g, x, y, z, r, yaw = 0, tone = brass()) {
  const f = at(x, y, z, yaw, g);
  hoop(f, 0, 0, 0, r, 0.052 * r, tone);
  hoop(f, 0, 0, 0, r * 0.732, 0.025 * r, tone);
  for (let i = 0; i < 5; i++) {
    const a = i * ((2 * PI) / 5);
    rod(f, [0, 0, 0], [sin(a) * r, cos(a) * r, 0], r * 0.036, tone);
  }
  disc(f, 0, 0, 0, r * 0.217, r * 0.221, tone);
  disc(f, 0, 0, r * 0.126, r * 0.146, r * 0.13, old());
  disc(f, 0, r, r * 0.183, r * 0.089, r * 0.446, old());
  return f;
}
export function plant(g, name, x, y, z, height, yaw = 0) {
  const o = model(name, height, 'h');
  o.position.set(x, y, z);
  o.rotation.y = yaw;
  g.add(o);
  return o;
}
export function radial() {
  return pigment('softlight', () =>
    canvasTex(64, 64, (ctx, w) => {
      const c = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      for (const [r, a] of [
        [0, 1],
        [0.15, 0.616],
        [0.423, 0.187],
        [1, 0],
      ])
        c.addColorStop(r, 'rgba(255,255,255,' + a + ')');
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, w, w);
    }),
  );
}
export function halo(g, x, y, z, size, color = 0xffb267, opacity = 0.27) {
  const o = new T.Sprite(
    new T.SpriteMaterial({
      map: radial(),
      color,
      opacity,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  o.position.set(x, y, z);
  o.scale.setScalar(size);
  g.add(o);
  return o;
}
export function shade(g, x, y, z, w, d, weight = 0.625) {
  const m = pigment(
    'contact' + weight,
    () =>
      new T.MeshBasicMaterial({
        map: radial(),
        color: 0x060817,
        transparent: true,
        opacity: weight,
        depthWrite: false,
      }),
  );
  return above(g, x, y + 0.006, z, w, d, m);
}
// Decorative fixed parts are assigned to one draw per compatible
// material. Spinning controls are welded in their own pivot space.
export function weld(group) {
  group.updateWorldMatrix(true, true);
  const inverse = group.matrixWorld.clone().invert();
  const batches = new Map();
  group.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || Array.isArray(o.material)) return;
    const m = o.material;
    const custom = m.transparent || m.vertexColors || m.userData.individual;
    const key = [
      o.castShadow,
      o.receiveShadow,
      custom
        ? m.id
        : [
            m.type,
            m.map?.id,
            m.normalMap?.id,
            m.aoMap?.id,
            m.emissiveMap?.id,
            m.emissive?.getHex(),
            m.emissiveIntensity,
            m.metalness,
            m.roughness,
            m.side,
            m.alphaTest,
            m.fog,
            m.toneMapped,
            !!o.geometry.attributes.uv1,
          ].join('/'),
    ].join('_');
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push({ o, custom });
  });
  let fix = 0;
  for (const list of batches.values()) {
    const { o, custom } = list[0];
    const material = custom ? o.material : o.material.clone();
    if (!custom) {
      material.color.set(0xffffff);
      material.vertexColors = true;
    }
    const part = new T.Mesh(flatten(list).applyMatrix4(inverse), material);
    part.castShadow = o.castShadow;
    part.receiveShadow = o.receiveShadow;
    part.name = 'Built pieces ' + fix++;
    group.add(part);
  }
  const prune = (g) => {
    for (let i = g.children.length - 1; i >= 0; i--) {
      const c = g.children[i];
      if (!c.isGroup) continue;
      prune(c);
      if (!c.children.length) c.removeFromParent();
    }
  };
  prune(group);
  return group;
}

import { THREE as T, flat, mat, tex, box, cyl, prop, canvasTex } from './engine.js';
import { at, mesh, arc, rod, turned, cushion } from './details.js';
import { flatten } from './batch.js';
import { X } from './steps-chart.js';

export { T, flat, mat, tex, box, cyl, prop, canvasTex, at, mesh, arc, rod, turned, cushion };
export const tau = Math.PI * 2;
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function blur() {
  return canvasTex(128, 128, (g) => {
    const ray = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, a] of [
      [0, 1],
      [0.42, 0.84],
      [0.71, 0.44],
      [0.9, 0.105],
      [1, 0],
    ])
      ray.addColorStop(r, 'rgba(255,255,255,' + a + ')');
    g.fillStyle = ray;
    g.fillRect(0, 0, 128, 128);
  });
}
let spotMap;
export function shadow(group, x, y, z, w, d, opacity = 0.56) {
  const m = new T.MeshBasicMaterial({
    map: (spotMap ??= blur()),
    color: 0x131421,
    transparent: true,
    depthWrite: false,
    opacity,
  });
  const o = new T.Mesh(new T.PlaneGeometry(w, d), m);
  o.rotation.x = -Math.PI / 2;
  o.position.set(x, y + 0.006, z);
  group.add(o);
  return o;
}
export function panel(g, x, y, z, w, h, title, body = '', ink = '#ffe9ba', bg = '#14433d', yaw = 0) {
  const W = w > 1.7 ? 768 : 512,
    H = Math.round((h * W) / w);
  const map = canvasTex(W, H, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = c.fillStyle = ink;
    const inset = Math.min(12, H * 0.065);
    c.lineWidth = 1.7;
    c.beginPath();
    c.roundRect(inset, inset, W - 2 * inset, H - 2 * inset, inset * 0.68);
    c.stroke();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold ' + Math.min(H * (body ? 0.42 : 0.61), (W * 1.54) / title.length) + 'px Georgia, serif';
    c.fillText(title, W / 2, H * (body ? 0.369 : 0.516), W * 0.87);
    if (body) {
      c.font = '600 ' + Math.min(H * 0.184, (W * 1.64) / body.length) + 'px Verdana, sans-serif';
      c.fillText(body, W / 2, H * 0.746, W * 0.86);
    }
    c.globalAlpha = 0.08;
    for (let i = 1; i < H; i += 4) c.fillRect(0, i, W, 0.73);
  });
  const o = mesh(
    g,
    new T.PlaneGeometry(w, h),
    new T.MeshStandardMaterial({
      map,
      roughness: 0.65,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: 0.16,
    }),
    x,
    y,
    z,
  );
  o.rotation.y = yaw;
  o.castShadow = false;
  return o;
}
// The town has a great many short repeated rails and steps. Bake the fixed
// pieces in local space, turning the paint into vertex colours. Only repeated
// high-detail plants keep their original meshes and instance transforms.
function compile(g, out) {
  const paints = new Map(),
    draws = new Map(),
    copies = new Map();
  const add = (m, k, v) => {
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(v);
  };
  g.updateMatrixWorld(true);
  const a = new T.Vector3();
  function collect(o) {
    if (!o.isMesh) return;
    const m = o.material;
    if (Array.isArray(m)) return;
    const custom = !!(m.transparent || m.isShaderMaterial || m.emissiveMap || m.vertexColors);
    const stamp = custom
      ? 'p' + m.id
      : [
          m.type,
          m.map?.id,
          m.normalMap?.id,
          m.side,
          m.alphaTest,
          m.roughness,
          m.metalness,
          m.emissive?.getHex(),
          m.emissiveIntensity,
        ].join('/');
    if (!paints.has(stamp)) {
      const k = custom ? m : m.clone();
      if (!custom) {
        k.color.set(0xffffff);
        k.vertexColors = true;
      }
      paints.set(stamp, k);
    }
    const geo = o.geometry;
    a.setFromMatrixPosition(o.matrixWorld);
    const plant = geo.attributes.position.count > 128 && !custom;
    const cell = plant ? 18 : 38;
    const zone =
      plant || geo.attributes.position.count > 1600
        ? Math.floor(a.x / cell) + '/' + Math.floor(a.z / cell)
        : 'all';
    const key = [stamp, o.castShadow, o.receiveShadow, zone].join('#');
    const d = { o, custom, k: paints.get(stamp), key };
    if (plant) add(copies, key + '/' + geo.id, d);
    else add(draws, key, d);
  }
  g.traverse(collect);
  const show = (o, base) => {
    o.castShadow = base.castShadow;
    o.receiveShadow = base.receiveShadow;
    o.matrixAutoUpdate = false;
    out.add(o);
  };
  for (const list of copies.values()) {
    const { k, o, key } = list[0];
    if (list.length < 2) {
      add(draws, key, list[0]);
      continue;
    }
    const m = k.clone();
    m.vertexColors = false;
    const many = new T.InstancedMesh(o.geometry, m, list.length);
    list.forEach(({ o }, i) => {
      many.setMatrixAt(i, o.matrixWorld);
      many.setColorAt(i, o.material.color);
      o.removeFromParent();
    });
    show(many, o);
  }
  for (const list of draws.values()) {
    const { k, o } = list[0];
    show(new T.Mesh(flatten(list), k), o);
  }
  const extra = [];
  g.traverse((o) => {
    if (o.isMesh) extra.push(o);
  });
  for (const o of extra) {
    o.matrixWorld.decompose(o.position, o.quaternion, o.scale);
    out.add(o);
  }
  g.clear();
}
export function kit(parent) {
  const g = new T.Group();
  const iron = flat(0x283737, { metalness: 0.35, roughness: 0.47 });
  const brass = flat(0xf0ad56, { metalness: 0.55, roughness: 0.32 });
  const dark = mat('cedar', 0x643e2e, { rough: 0.56 });
  const light = flat(0xffe6a9, { emissive: 0xffbd69, emissiveIntensity: 2 });
  const tiles = mat('concrete', 0xc5c9c1, { rough: 0.46 });
  const rock = mat('stone', 0xafa994, { rough: 0.58 });
  const list = [],
    lamps = [],
    rules = [],
    covers = [],
    ticks = [],
    nodes = new Map();
  const cast = shadow(g, 0, 0, 0, 1, 1);
  cast.removeFromParent();
  function spot(x, y, z, w, d = w, yaw = 0, parent = g) {
    const o = new T.Mesh(new T.PlaneGeometry(w, d), cast.material);
    o.rotation.order = 'YXZ';
    o.rotation.set(-Math.PI / 2, yaw, 0);
    o.position.set(x, y + 0.006, z);
    parent.add(o);
    return o;
  }
  function hit(x, z, w, d, y, top, props = {}) {
    const c = { x1: X + x - w / 2, x2: X + x + w / 2, z1: z - d / 2, z2: z + d / 2, top, bot: y, ...props };
    list.push(c);
    return c;
  }
  function round(x, z, r, y, top, props) {
    return Object.assign(hit(x, z, r * 2, r * 2, y, top, props), { cx: X + x, cz: z, outer: r });
  }
  function wall(x, y, z, w, h, d, m, opts = {}, tile = 2) {
    const piece = box(g, w, h, d, m, x, y, z, tile);
    if (opts.cast === false) piece.castShadow = false;
    if (opts.dry) covers.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, y + h]);
    return hit(x, z, w, d, y, y + h, opts);
  }
  function put(key, x, y, z, size, yaw = 0, opts = {}) {
    return prop(g, key, x, z, { size, y, yaw, fit: 'h', ...opts, collide: false });
  }
  function glow(x, y, z, energy = 3.1, radius = 5.23, color = 0xffbe76) {
    lamps.push({
      position: new T.Vector3(x + X, y, z),
      power: energy,
      radius,
      color: new T.Color(color),
      score: 0,
    });
  }
  function cover(a, k, b, n, h) {
    covers.push([a, k, b, n, h]);
  }
  // Keep the footprint indexed even while the bridge is down or the door
  // is open. No new collider allocation when a volunteer changes a latch.
  function live(fn, visible, name = '') {
    const n = list.length;
    const o = new T.Group();
    parent.add(o);
    fn(o);
    const parts = list.slice(n).map((c) => ({ c, top: c.top, bot: c.bot }));
    rules.push({ o, parts, visible, active: null, name });
    if (name) nodes.set(name, o);
    return o;
  }
  function sync(state) {
    let changed = false;
    for (const r of rules) {
      const show = !!r.visible(state);
      if (r.active === show) continue;
      r.o.visible = r.active = show;
      for (const { c, top, bot } of r.parts) {
        c.top = show ? top : -31;
        c.bot = show ? bot : -32;
      }
      changed = true;
    }
    return changed;
  }
  return {
    g,
    parent,
    iron,
    brass,
    dark,
    light,
    tiles,
    rock,
    list,
    lamps,
    covers,
    ticks,
    nodes,
    hit,
    round,
    wall,
    spot,
    put,
    glow,
    cover,
    live,
    sync,
    build() {
      compile(g, parent);
    },
  };
}

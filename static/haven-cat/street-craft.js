// Construction drawings in local metres. North is -Z. Draw the rail
// from the same measurements as its collision volume and map footprint.
import { THREE as T, flat, box, mat, cyl, canvasTex, prop } from './engine.js';
import { mesh, at, rod, turned } from './details.js';
import { blockX } from './street-chart.js';
import { flatten } from './batch.js';
import { seatContact } from './scenery-contact.js';
import { coverWithMesh } from './shapes.js';

export { T, flat, box, cyl, mat, mesh, at, rod, turned, canvasTex };
export const tau = Math.PI * 2;
export function seed(k) {
  return () => {
    k = (Math.imul(k, 1664525) + 1013904223) >>> 0;
    return k / 4294967296;
  };
}
export function kit(group) {
  const fixed = new T.Group();
  const solids = [],
    lights = [],
    moving = [],
    jobs = [],
    anchors = [],
    staticLayers = [];
  const wood = mat('cedar', 0x836247),
    iron = flat(0x273637, { metalness: 0.32, roughness: 0.5 }),
    gold = flat(0xe2a13e, { metalness: 0.55, roughness: 0.42 }),
    paper = flat(0xffefca);
  const put = (name, x, y, z, size, yaw = 0, opts = {}) =>
    prop(fixed, name, x, z, { fit: 'h', size, y, yaw, ...opts, collide: false });
  const hit = (x1, z1, x2, z2, top, bot = 0) => {
    const c = {
      x1: blockX + Math.min(x1, x2),
      x2: blockX + Math.max(x1, x2),
      z1: Math.min(z1, z2),
      z2: Math.max(z1, z2),
      bot,
      top,
    };
    solids.push(c);
    return c;
  };
  const wall = (x1, z1, x2, z2, y, h, m, tile = 2) => {
    box(fixed, Math.abs(x1 - x2), h, Math.abs(z1 - z2), m, (x1 + x2) / 2, y, (z1 + z2) / 2, tile);
    return hit(x1, z1, x2, z2, h + y, y);
  };
  const round = (x, z, r, y, h) => {
    const c = hit(x - r, z - r, x + r, z + r, y + h, y);
    return Object.assign(c, { outer: r, cx: blockX + x, cz: z });
  };
  const ramp = (x1, z1, x2, z2, low, high, alongX = false, thick = 0.072) => {
    const a = alongX ? high : low,
      b = alongX ? low : high;
    const c = hit(x1, z1, x2, z2, Math.max(low, high) + 0.007, Math.min(low, high) - thick);
    coverWithMesh(
      c,
      [x1 + blockX, low, z1, x2 + blockX, a, z1, x2 + blockX, high, z2, x1 + blockX, b, z2],
      [0, 1, 2, 2, 3, 0],
    );
    c.underside = thick;
    return c;
  };
  const light = (x, y, z, color, intensity, distance = 7, inside = false) => {
    const l = {
      position: new T.Vector3(x + blockX, y, z),
      color: new T.Color(color),
      intensity,
      distance,
      inside,
      power: intensity,
      score: 0,
    };
    lights.push(l);
    return l;
  };
  // A contact shadow for wheels, planters and the lower edge of walls.
  const shadow = flat(0x25180e, {
    transparent: true,
    depthWrite: false,
    opacity: 0.59,
    roughness: 1,
    map: canvasTex(128, 128, (g) => {
      const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [r, a] of [
        [0, 1],
        [0.46, 0.76],
        [0.68, 0.48],
        [0.9, 0.12],
        [1, 0],
      ])
        grad.addColorStop(r, 'rgba(255,255,255,' + a + ')');
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
    }),
  });
  const spot = (x, y, z, w, d) => {
    const dark = mesh(fixed, new T.PlaneGeometry(w, d), shadow, x, y + 0.005, z);
    dark.rotation.x = -Math.PI / 2;
    dark.castShadow = dark.receiveShadow = false;
    return dark;
  };
  const pot = (x, y, z, sz = 0.45, f = 'marigold', turn = 0) => {
    const r = 0.392 * sz;
    const g = at(x, y, z, turn, fixed);
    turned(
      g,
      0,
      0,
      0,
      [
        [r * 0.56, 0],
        [r * 0.63, 0.07 * sz],
        [r * 0.71, 0.45 * sz],
        [r * 0.77, 0.451 * sz],
        [r * 0.79, 0.504 * sz],
        [r * 0.685, 0.534 * sz],
        [r * 0.59, 0.487 * sz],
        [r * 0.55, 0.382 * sz],
        [0, 0.38 * sz],
      ],
      mat('stucco', 0xca6842),
      18,
    );
    cyl(g, r * 0.616, r * 0.54, sz * 0.058, mat('mulch'), 0, sz * 0.382, 0, 16);
    put(f, x, y + sz * 0.401, z, sz, turn);
    spot(x, y, z, sz, sz);
    const pot = round(x, z, r * 0.756, y, 0.535 * sz);
    pot.rayTop = y + sz * 1.29;
    return pot;
  };
  const seat = (type, x, y, z, h, rot = 0, options = {}) => {
    const o = put(type, x, y, z, h, rot, options);
    seatContact(o, h, hit);
    const w = ['sofa3', 'settee'].includes(type) ? 2.55 : 1.36;
    spot(
      x,
      y,
      z,
      h * (1.31 + Math.abs(Math.cos(rot)) * (w - 1.31)),
      h * (1.31 + Math.abs(Math.sin(rot)) * (w - 1.31)),
    );
    return o;
  };
  const place = (model, x, y, z, h, angle = 0, opts = {}) => {
    const { margin = 0, ...prop } = opts;
    const m = put(model, x, y, z, h, angle, prop);
    m.updateMatrixWorld(true);
    const a = new T.Box3().setFromObject(m, true);
    const extra = -Math.min(Math.max(-margin, -0.197), 0.427 * Math.min(a.max.x - a.min.x, a.max.z - a.min.z));
    hit(a.min.x - extra, a.min.z - extra, a.max.x + extra, a.max.z + extra, a.max.y, a.min.y);
    return m;
  };
  const twirl = (x, y, z, h, l = 0.34, angle = 0, f = 'ivy') =>
    put(f, x, y, z, h, angle, { fit: l > h ? 'w' : 'h' });
  const build = () => {
    const layers = assemble(fixed);
    for (const l of layers) group.add(l.item);
    staticLayers.push(...layers);
  };
  return {
    group,
    fixed,
    solids,
    lights,
    moving,
    jobs,
    anchors,
    staticLayers,
    put,
    seat,
    place,
    hit,
    wall,
    round,
    ramp,
    spot,
    light,
    pot,
    twirl,
    build,
    wood,
    iron,
    gold,
    paper,
  };
}

// A long block has thousands of mullions, roof tiles and sign letters.
// Group by material and neighbourhood. Repeated plants keep one set of vertices.
function assemble(g) {
  const cache = new Map(),
    batches = new Map(),
    shared = new Map(),
    res = [];
  const bounds = new T.Box3(),
    p = new T.Vector3();
  g.updateMatrixWorld(true);
  const add = (m, x, t, range) => {
    m.castShadow = x.castShadow;
    m.receiveShadow = x.receiveShadow;
    m.matrixAutoUpdate = false;
    m.frustumCulled = true;
    if (!t.boundingBox) t.computeBoundingBox();
    res.push({ item: m, range, bounds: t.boundingBox.clone() });
  };
  const list = (map, k) => {
    if (!map.has(k)) map.set(k, []);
    return map.get(k);
  };
  const material = (o) => {
    const m = o.material;
    const custom = m.userData.live || m.transparent || m.emissiveMap;
    const id = custom
      ? 'm' + m.id
      : [
          m.type,
          m.map?.id,
          m.normalMap?.id,
          m.side,
          m.alphaTest,
          m.emissive?.getHex(),
          m.emissiveIntensity,
          m.metalness,
          m.roughness,
          m.depthWrite,
        ].join('_');
    if (!cache.has(id)) {
      const q = custom ? m : m.clone();
      if (!custom) q.color.set(0xffffff);
      cache.set(id, q);
    }
    return { m: cache.get(id), custom: !!custom };
  };
  function read(o, near = 0) {
    if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !Array.isArray(o.material)) {
      const { m, custom } = material(o);
      const geo = o.geometry;
      if (!geo.boundingBox) geo.computeBoundingBox();
      bounds.copy(geo.boundingBox).applyMatrix4(o.matrixWorld);
      bounds.getCenter(p);
      const d = bounds.min.distanceTo(bounds.max);
      const range = near || o.userData.range || (d < 0.218 ? 12 : d < 0.581 ? 21 : d < 1.456 ? 35 : 0);
      const cell = range > 0 ? 15 : 32;
      const key = [
        m.id,
        Number(o.castShadow),
        Number(o.receiveShadow),
        Math.floor(p.x / cell),
        Math.floor(p.z / cell),
        range,
      ].join('/');
      list(shared, key + ':' + geo.id).push({ o, m, custom, range, key });
    } else {
      if (o.isGroup && o.name)
        near =
          o.name === 'car'
            ? 62
            : [
                  'roses',
                  'ivy',
                  'marigold',
                  'fern',
                  'houseplant',
                  'hazel',
                  'pot',
                  'vase',
                  'coffee',
                  'bookcase',
                  'desk',
                ].includes(o.name)
              ? 21
              : ['leaves', 'blossom', 'fan'].includes(o.name)
                ? 76
                : 28;
      for (const child of o.children) read(child, near);
    }
  }
  read(g);
  for (const arr of shared.values()) {
    const { o, m, range, custom, key } = arr[0];
    if (arr.length > 1 && o.geometry.attributes.position.count > 92 && !custom) {
      const inst = new T.InstancedMesh(o.geometry, m, arr.length);
      for (const [i, { o }] of arr.entries()) {
        inst.setMatrixAt(i, o.matrixWorld);
        inst.setColorAt(i, o.material.color);
      }
      add(inst, o, inst, range);
    } else list(batches, key).push(...arr);
  }
  const colors = new Map();
  for (const arr of batches.values()) {
    const { o, m, range, custom } = arr[0];
    if (arr.length === 1 && !custom && o.geometry.attributes.position.count > 1350) {
      const q = new T.Mesh(o.geometry, o.material);
      q.matrix.copy(o.matrixWorld);
      add(q, o, o.geometry, range);
      res.at(-1).bounds.applyMatrix4(q.matrix);
      continue;
    }
    if (!custom && !colors.has(m)) {
      const q = m.clone();
      q.vertexColors = true;
      colors.set(m, q);
    }
    const geom = flatten(arr);
    const obj = new T.Mesh(geom, custom ? m : colors.get(m));
    add(obj, o, geom, range);
  }
  return res;
}
export function badge(g, x, y, z, w, h, material, yaw = 0) {
  const m = mesh(g, new T.PlaneGeometry(w, h), material, x, y, z);
  m.rotation.y = yaw;
  m.castShadow = false;
  return m;
}
export function placard(w, h, draw, fabric = null) {
  const p = canvasTex(
    w,
    h,
    (g) => {
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      draw(g, w, h);
      g.restore();
    },
    fabric,
  );
  return flat(0xffffff, { map: p, roughness: 0.74 });
}
export function serif(g, t, x, y, size, width, c, style = 'bold') {
  g.font = style + ' ' + size + 'px Alegreya,Georgia,serif';
  g.fillStyle = c;
  g.fillText(t, x, y, width);
}
export function sans(g, t, x, y, size, width, c) {
  g.font = '900 ' + size + 'px Nunito,sans-serif';
  g.fillStyle = c;
  g.fillText(t, x, y, width);
}

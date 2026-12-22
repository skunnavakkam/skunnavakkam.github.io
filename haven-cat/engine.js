import { storage } from './play-mode.js';
// Shared engine bits: renderer, asset loading, PBR material and mesh helpers, colliders, sound.
import { roundHit, pitchedHit, clothHit } from './shapes.js';
import { MODELS, TEXTURES, modelPacks, texturePacks, asset } from './assets.js';
import { unzipSync } from './vendor/unzip.js';
import * as THREE from 'three';
import { MeshoptDecoder } from './vendor/meshopt_decoder.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

export { THREE };

export const local =
  typeof __HAVEN_PACKED__ === 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
export const canvas = document.getElementById('view');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.35, 1720 / innerWidth));
renderer.debug.checkShaderErrors = local;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.62;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(57, 16 / 9, 0.018, 220);

let atEyeLevel = false;
export function setLens(eye, force = false) {
  if (eye === atEyeLevel && !force) return;
  atEyeLevel = eye;
  const portrait = 1 - THREE.MathUtils.smoothstep(camera.aspect, 0.5, 1.11);
  const wide = THREE.MathUtils.smoothstep(camera.aspect, 1.26, 1.95);
  camera.fov = eye ? 74 + 12 * portrait - 8 * wide : 57 + 15 * portrait;
  camera.near = eye ? 0.009 : 0.018;
  camera.updateProjectionMatrix();
}
export function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  setLens(atEyeLevel, true);
}
addEventListener('resize', resize);
resize();

// ---------- assets ----------
export const IMG = {};
export const GLB = {};

export async function loadAssets(report) {
  let textures = 0, models = 0;
  const progress = () => report?.(textures, TEXTURES.length, models, MODELS.length);
  progress();
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const img = (key, bytes) =>
    new Promise((resolve, reject) => {
      const im = new Image();
      const path = bytes ? URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })) : asset('t/' + key + '.jpg');
      im.onload = () => {
        if (bytes) URL.revokeObjectURL(path);
        IMG[key] = im;
        textures++;
        progress();
        resolve();
      };
      im.onerror = () => {
        if (bytes) URL.revokeObjectURL(path);
        reject(new Error('texture ' + key));
      };
      im.src = path;
    });
  async function model(key, data) {
    const buffer = data.byteLength === data.buffer.byteLength ? data.buffer : data.slice().buffer;
    GLB[key] = await loader.parseAsync(buffer, '');
    models++;
    progress();
  }
  async function pack(name, keys, mesh) {
    try {
      const response = await fetch(asset('scene/' + name + '.zip'));
      if (!response.ok) throw Error('HTTP ' + response.status);
      const entries = unzipSync(new Uint8Array(await response.arrayBuffer()));
      await Promise.all(keys.map((key) => {
        const bytes = entries[mesh ? 'm/' + key + '.glb' : 't/' + key + '.jpg'];
        if (!bytes?.length) throw Error('Missing ' + key);
        return mesh ? model(key, bytes) : img(key, bytes);
      }));
    } catch (cause) {
      throw new Error((mesh ? 'model ' : 'texture ') + name, { cause });
    }
  }
  await Promise.all([
    img('terrace_d'),
    ...Object.entries(modelPacks).map(([name, keys]) => pack(name, keys, true)),
    ...Object.entries(texturePacks).map(([name, keys]) => pack(name, keys, false)),
  ]);
}

// ---------- textures & materials ----------
const texCache = {};
const maxAniso = renderer.capabilities.getMaxAnisotropy();
function finishTex(t, srgb = true) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = Math.min(8, maxAniso);
  t.needsUpdate = true;
  return t;
}
export function tex(key, srgb = true, rot = false) {
  const k = key + (rot ? 'r' : '');
  if (!texCache[k]) {
    const t = finishTex(new THREE.Texture(IMG[key]), srgb);
    if (rot) {
      t.rotation = Math.PI / 2;
      t.center.set(0.5, 0.5);
    }
    texCache[k] = t;
  }
  return texCache[k];
}
// Paint onto a canvas (optionally over a photo texture) and use it as a colour map.
export function canvasTex(w, h, draw, base) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (base) g.drawImage(IMG[base + '_d'], 0, 0, w, h);
  draw(g, w, h);
  return finishTex(new THREE.CanvasTexture(c));
}
const matCache = {};
// Photo-textured PBR material. extra.rot turns the texture a quarter turn (horizontal boards).
export function mat(name, color = 0xffffff, extra = {}) {
  const key = name + color + JSON.stringify(extra);
  if (matCache[key]) return matCache[key];
  const { rot, rough = 0.92, ...rest } = extra;
  return (matCache[key] = new THREE.MeshStandardMaterial({
    map: tex(name + '_d', true, rot),
    normalMap: IMG[name + '_n'] ? tex(name + '_n', false, rot) : null,
    color,
    roughness: rough,
    metalness: 0,
    ...rest,
  }));
}
export function flat(color, extra = {}) {
  const key =
    'flat' + color + JSON.stringify({ ...extra, map: extra.map?.uuid, emissiveMap: extra.emissiveMap?.uuid });
  return (
    matCache[key] ||
    (matCache[key] = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra }))
  );
}
const lit = (m) => {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

// ---------- geometry helpers ----------
// Box whose UVs are in metres/tile so textures keep a constant scale.
export function boxGeo(w, h, d, tile = 2) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ];
  for (let f = 0; f < 6; f++)
    for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, (uv.getX(k) * dims[f][0]) / tile, (uv.getY(k) * dims[f][1]) / tile);
    }
  return g;
}
// y is the bottom of the box.
export function box(parent, w, h, d, material, x, y, z, tile) {
  const m = lit(new THREE.Mesh(boxGeo(w, h, d, tile), material));
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  return m;
}
export function cyl(parent, r1, r2, h, material, x, y, z, seg = 10) {
  const m = lit(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), material));
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  return m;
}
// Horizontal textured rectangle. down=true faces the floor (ceilings).
export const floors = [];
export function slab(parent, x1, z1, x2, z2, y, material, tile = 2, down = false) {
  if (!down && y < 0.085) floors.push({ x1, z1, x2, z2, y });
  const w = x2 - x1,
    d = z2 - z1;
  const g = new THREE.PlaneGeometry(w, d);
  const uv = g.attributes.uv;
  for (let i = 0; i < 4; i++) uv.setXY(i, (uv.getX(i) * w + x1) / tile, (uv.getY(i) * d - z1) / tile);
  const m = new THREE.Mesh(g, material);
  m.rotation.x = down ? Math.PI / 2 : -Math.PI / 2;
  m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
// Vertical quad from (x1,z1) to (x2,z2) between y0 and y1; faces to the left of the direction of travel (map view).
export function quad(parent, x1, z1, x2, z2, y0, y1, material, tile = 2, uvFit = false) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([x1, y0, z1, x2, y0, z2, x2, y1, z2, x1, y1, z1], 3),
  );
  const u0 = uvFit ? 0 : (x1 + z1) / tile,
    u1 = uvFit ? 1 : u0 + len / tile,
    v0 = uvFit ? 0 : y0 / tile,
    v1 = uvFit ? 1 : y1 / tile;
  g.setAttribute('uv', new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v1], 2));
  g.setIndex([0, 2, 1, 0, 3, 2]);
  g.computeVertexNormals();
  const m = lit(new THREE.Mesh(g, material));
  parent.add(m);
  return m;
}

// ---------- models ----------
function standardize(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const conv = (m) => {
      const l = new THREE.MeshStandardMaterial({
        color: m.color,
        map: m.map,
        emissive: m.emissive ?? 0,
        emissiveIntensity: m.emissiveIntensity ?? 1,
        transparent: false,
        alphaTest: m.map && (m.transparent || m.alphaTest) ? 0.5 : 0,
        side: m.side,
        roughness: 0.82,
        metalness: 0,
      });
      l.name = m.name;
      // The flat palette colours on these props are very dark once gamma-correct; lift them.
      if (!m.map) l.color.multiplyScalar(1.38).addScalar(0.01);
      if (l.name === 'Flower_quad_5') l.color.setRGB(4.6, 3.6, 3.8);
      if (l.alphaTest) {
        l.alphaTest = 0.37;
        l.side = THREE.DoubleSide;
        l.shadowSide = THREE.DoubleSide;
      }
      return l;
    };
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
    lit(o);
  });
}
const _b = new THREE.Box3(),
  _v = new THREE.Vector3();
const templates = new Map();
// Clone a model, scale so its `fit` dimension ('h' height or 'w' widest footprint side) equals `size`, base on y=0.
export function model(name, size, fit = 'h') {
  if (!templates.has(name)) {
    const object = GLB[name].scene;
    standardize(object);
    object.updateMatrixWorld(true);
    templates.set(name, { object, bounds: new THREE.Box3().setFromObject(object) });
  }
  const { object, bounds } = templates.get(name);
  const inner = name === 'koi' ? object : object.clone(true);
  _b.copy(bounds).getSize(_v);
  const s = size / (fit === 'h' ? _v.y : Math.max(_v.x, _v.z));
  const holder = new THREE.Group();
  inner.scale.multiplyScalar(s);
  _b.getCenter(_v);
  inner.position.x -= _v.x * s;
  inner.position.z -= _v.z * s;
  inner.position.y -= _b.min.y * s;
  holder.add(inner);
  holder.userData.inner = inner;
  holder.name = name;
  return holder;
}

// ---------- colliders ----------
// Axis-aligned boxes: {x1,x2,z1,z2,top,bot}. You can stand on `top`, and walk beneath if you fit under `bot`.
export const colliders = [];
export function solid(x1, z1, x2, z2, top, bot = 0) {
  const c = { x1: Math.min(x1, x2), x2: Math.max(x1, x2), z1: Math.min(z1, z2), z2: Math.max(z1, z2), top, bot };
  colliders.push(c);
  return c;
}
// Arbitrary wall segments (the slanted Telegraph fence).
export const segs = [];
export const seg = (x1, z1, x2, z2) => segs.push({ x1, z1, x2, z2 });
// Distance along a ray to the first collider (for keeping the camera out of walls).
export function rayColliders(ox, oy, oz, dx, dy, dz, max) {
  let best = max;
  const ix = 1 / (dx || 1e-9),
    iy = 1 / (dy || 1e-9),
    iz = 1 / (dz || 1e-9);
  for (const c of colliders) {
    // Open iron bars can hold a paw but should not push the camera into a turn.
    if (c.grate) continue;
    let t0 = 0,
      t1 = best,
      a,
      b;
    a = (c.x1 - ox) * ix;
    b = (c.x2 - ox) * ix;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, b);
    if (t0 > t1) continue;
    a = (c.z1 - oz) * iz;
    b = (c.z2 - oz) * iz;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, b);
    if (t0 > t1) continue;
    a = (c.bot - oy) * iy;
    // Dense foliage can obscure the lens even though only its pot can support a paw.
    b = ((c.rayTop && (ox < c.x1 || ox > c.x2 || oz < c.z1 || oz > c.z2) ? c.rayTop : c.top) - oy) * iy;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, b);
    if (t0 > t1) continue;
    if (c.outer) t0 = roundHit(c, ox, oz, dx, dz, t0, t1);
    if (c.cloth) t0 = clothHit(c, ox, oy, oz, dx, dy, dz, t0, t1);
    if (c.planes) t0 = pitchedHit(c, ox, oy, oz, dx, dy, dz, t0, t1);
    if (t0 < best) best = t0;
  }
  // The angled Telegraph boundary is a segment, not a box.
  for (const s of segs) {
    const ex = s.x2 - s.x1,
      ez = s.z2 - s.z1,
      det = dx * ez - dz * ex;
    if (Math.abs(det) < 1e-6) continue;
    const x = s.x1 - ox,
      z = s.z1 - oz,
      t = (x * ez - z * ex) / det,
      u = (x * dz - z * dx) / det;
    if (t > 0 && t < best && u >= 0 && u <= 1 && oy + t * dy < 1.52) best = t;
  }
  if (dy < 0) {
    const t = (0.049 - oy) / dy;
    if (t > 0 && t < best) best = t;
  }
  return best;
}

// Place a model with an AABB collider. rot is in quarter turns; paint recolours named materials.
export function prop(parent, name, x, z, o = {}) {
  const m = model(name, o.size ?? 1, o.fit ?? 'h');
  m.position.set(x, o.y ?? 0, z);
  m.rotation.y = ((o.rot ?? 0) * Math.PI) / 2 + (o.yaw ?? 0);
  if (o.paint || o.tint)
    m.traverse((n) => {
      if (!n.isMesh) return;
      const fix = (q) => {
        const c = q.clone();
        if (o.paint && o.paint[q.name] !== undefined) c.color.set(o.paint[q.name]);
        if (o.tint) c.color.multiply(new THREE.Color(o.tint));
        return c;
      };
      n.material = Array.isArray(n.material) ? n.material.map(fix) : fix(n.material);
    });
  parent.add(m);
  if (o.collide !== false) {
    m.updateMatrixWorld(true);
    _b.setFromObject(m);
    const p = Math.max(o.pad ?? 0, -Math.min(_b.max.x - _b.min.x, _b.max.z - _b.min.z) * 0.48);
    solid(_b.min.x - p, _b.min.z - p, _b.max.x + p, _b.max.z + p, o.top ?? _b.max.y, o.bot ?? o.y ?? 0);
  }
  return m;
}

export { audio, sfx } from './sound.js';

const fidelity = ['Auto', 'High', 'Low'];
let setting = 0;
try {
  setting = Math.max(0, fidelity.indexOf(storage.getItem('haven.render')));
} catch {}
export const quality = () => fidelity[setting];
let autoScale = 1;
function resolution() {
  const high = setting === 1;
  const ceiling = high ? 2260 : setting === 2 ? 988 : 1620;
  const cap = Math.min(devicePixelRatio || 1, high ? 1.69 : 1.39, ceiling / Math.max(innerWidth, innerHeight));
  renderer.setPixelRatio(cap * (setting === 0 ? autoScale : 1));
}
export function setQuality() {
  setting = (setting + 1) % 3;
  try {
    storage.setItem('haven.render', quality());
  } catch {}
  autoScale = 1;
  resolution();
  resize();
}
let total = 0,
  frames = 0;
export function adaptQuality(dt) {
  if (setting !== 0 || document.hidden) return;
  total += dt;
  frames++;
  if (total < 2.5) return;
  const fps = frames / total;
  const next = fps < 28 ? Math.max(0.62, autoScale - 0.115) : fps > 49 ? Math.min(1, autoScale + 0.06) : autoScale;
  frames = total = 0;
  if (next !== autoScale) {
    autoScale = next;
    resolution();
  }
}
resolution();
addEventListener('resize', resolution);

// Collapse the fixed scenery into spatially grouped buffers. Props share
// geometry and materials, so a row of chairs takes a single instanced draw.
import { pianoKeys } from './instruments.js';
import { THREE as T, scene, camera, quality } from './engine.js';

const bins = [],
  batches = [];
let sun;
// Allocate one GPU-ready array per attribute, including for GLBs with
// interleaved, normalized vertex data. No intermediate geometry per plank.
export function flatten(list) {
  let vertices = 0,
    indices = 0;
  for (const { o } of list) {
    const { attributes, index } = o.geometry;
    vertices += attributes.position.count;
    indices += index?.count || attributes.position.count;
  }
  const merged = new T.BufferGeometry();
  const field = (name, size) => {
    const attribute = new T.BufferAttribute(new Float32Array(size * vertices), size);
    merged.setAttribute(name, attribute);
    return attribute;
  };
  const pos = field('position', 3),
    norm = field('normal', 3),
    uv = field('uv', 2);
  const uv1 = list[0].o.geometry.attributes.uv1 ? field('uv1', 2) : null;
  const tint = list[0].custom ? null : field('color', 3);
  const faces = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  const v = new T.Vector3(),
    normalMatrix = new T.Matrix3();
  let at = 0,
    f = 0;
  for (const { o } of list) {
    const { attributes: a, index } = o.geometry;
    const m = o.matrixWorld,
      color = o.material.color;
    const n = a.position.count;
    normalMatrix.getNormalMatrix(m);
    for (let j = 0; j < n; j++) {
      const k = at + j;
      v.fromBufferAttribute(a.position, j).applyMatrix4(m);
      pos.setXYZ(k, v.x, v.y, v.z);
      if (a.normal) {
        v.fromBufferAttribute(a.normal, j).applyNormalMatrix(normalMatrix);
        norm.setXYZ(k, v.x, v.y, v.z);
      }
      if (a.uv) uv.setXY(k, a.uv.getX(j), a.uv.getY(j));
      if (uv1) uv1.setXY(k, a.uv1.getX(j), a.uv1.getY(j));
      if (tint) tint.setXYZ(k, color.r, color.g, color.b);
    }
    if (index) for (let j = 0; j < index.count; j++) faces[f++] = index.getX(j) + at;
    else for (let j = 0; j < n; j++) faces[f++] = at + j;
    at += n;
    o.removeFromParent();
  }
  merged.setIndex(new T.BufferAttribute(faces, 1));
  return merged;
}

export function batchCampus(world) {
  const moving = new Set([
    world.hatch.door,
    world.innSash.panel,
    ...world.badges,
    ...pianoKeys.map((k) => k.pivot),
    world.igniter,
    world.valve,
    world.wallScreen,
    world.koi,
    world.pool,
    ...world.lanternCols,
    ...world.globes,
  ]);
  const materials = new Map(),
    instances = new Map(),
    chunks = new Map();
  const kept = new Set(world.winMats);
  const bounds = new T.Box3(),
    pos = new T.Vector3();
  function groupFor(groups, key, make) {
    if (!groups.has(key)) groups.set(key, make());
    return groups.get(key);
  }
  // Bound visibility by the *whole* plant or prop so a chair never loses its
  // legs before the seat. Keep the taller trees visible against the skyline.
  const ranges = {
    hazel: 26,
    roses: 22,
    ivy: 20,
    marigold: 16,
    caladium: 20,
    leaves: 22,
    fern: 20,
    aloe: 16,
    pot: 17,
    fan: 44,
    blossom: 54,
    tea: 12,
    lounge: 16,
    settee: 18,
    pillows: 15,
    kettle: 14,
    reading: 15,
    clock: 16,
    vase: 16,
    gardenbox: 19,
    bistro: 21,
    bookcase: 21,
    mug: 13,
    desk: 18,
    light: 15,
    dining: 20,
    chair: 21,
    sofa3: 18,
    armchair: 17,
    coffee: 19,
    picnic: 27,
  };
  function collect(o, range = 0) {
    if (o.isGroup && ranges[o.name]) range = ranges[o.name];
    if (moving.has(o)) return;
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material)) {
      for (const child of o.children) collect(child, range);
      return;
    }
    const m = o.material;
    if (!m.isMeshStandardMaterial && !m.isMeshBasicMaterial) return;
    const custom = kept.has(m) || m.transparent || m.userData.live;
    const key = custom
      ? 'id' + m.id
      : [
          m.type,
          m.map?.id,
          m.normalMap?.id,
          m.emissive?.getHex(),
          m.emissiveIntensity,
          m.side,
          m.shadowSide,
          m.alphaTest,
          m.roughness,
          m.metalness,
          m.aoMap?.id,
          !!o.geometry.attributes.uv1,
        ].join('/');
    const mat = groupFor(materials, key, () => {
      if (custom) return m;
      const q = m.clone();
      q.color.set(0xffffff);
      return q;
    });
    bounds
      .copy(o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox))
      .applyMatrix4(o.matrixWorld);
    bounds.getCenter(pos);
    const diameter = bounds.max.distanceTo(bounds.min);
    if (!range) range = diameter < 0.46 ? 14 : diameter < 1.78 ? 21 : diameter < 3.31 ? 32 : 0;
    const small = range !== 0;
    const tile = range && range <= 26 ? 9 : 18;
    const cell = [Math.floor(pos.x / tile), Math.floor(pos.z / tile), range].join(',');
    const shared = [mat.id, Number(o.castShadow), Number(o.receiveShadow), cell].join('_');
    const entry = { o, mat, custom, small, shared, range };
    const k = shared + ':' + o.geometry.id;
    groupFor(instances, k, () => []).push(entry);
  }
  // Capture only objects created during world construction, before adding actors.
  scene.updateMatrixWorld(true);
  for (const root of scene.children) collect(root);
  function finish(mesh, a) {
    mesh.castShadow = a.o.castShadow;
    mesh.receiveShadow = a.o.receiveShadow;
    mesh.matrixAutoUpdate = false;
    if (a.small) {
      const target = mesh.isInstancedMesh ? mesh : mesh.geometry;
      if (!target.boundingBox) target.computeBoundingBox();
      const box = target.boundingBox.clone().applyMatrix4(mesh.matrix);
      bins.push({ mesh, range: a.range, box });
    }
    scene.add(mesh);
    mesh.updateMatrixWorld(true);
    mesh.matrixWorldAutoUpdate = false;
  }
  for (const list of instances.values()) {
    const a = list[0];
    if (list.length > 1 && a.o.geometry.attributes.position.count > 80 && !a.custom) {
      const batch = new T.InstancedMesh(a.o.geometry, a.mat, list.length);
      list.forEach(({ o }, i) => {
        batch.setMatrixAt(i, o.matrixWorld);
        batch.setColorAt(i, o.material.color);
        o.removeFromParent();
      });
      finish(batch, a);
    } else {
      const bin = groupFor(chunks, a.shared, () => []);
      for (const entry of list) bin.push(entry);
    }
  }
  // Small rigid pieces of the same material can share one draw across
  // several tiles. Keep live materials, glass and foliage on their own path.
  sun = scene.children.find((o) => o.isDirectionalLight && o.castShadow);
  const pages = new Map();
  const tinted = new Map();
  for (const list of chunks.values()) {
    const a = list[0];
    // Keep fine geometry in local coordinates and preserve mirrored winding.
    if (
      list.length === 1 &&
      (a.custom ||
        a.mat.alphaTest ||
        a.o.children.length ||
        !a.o.visible ||
        a.o.material.vertexColors ||
        a.o.morphTargetInfluences ||
        a.o.geometry.attributes.position.count > 128 ||
        a.o.matrixWorld.determinant() <= 0)
    ) {
      const o = a.o;
      o.matrix.copy(o.matrixWorld);
      o.matrixAutoUpdate = false;
      o.removeFromParent();
      finish(o, a);
      continue;
    }
    const mat = a.custom
      ? a.mat
      : groupFor(tinted, a.mat, () => {
          const m = a.mat.clone();
          m.vertexColors = true;
          return m;
        });
    const key = [mat.id, a.o.castShadow, a.o.receiveShadow].join('/');
    const page = groupFor(pages, key, () => ({ mat, lists: [] }));
    page.lists.push(list);
  }
  for (const { mat, lists } of pages.values()) {
    const a = lists[0][0];
    // Updating the index buffer is worthwhile only for common materials.
    if (lists.length < 6 || a.custom || mat.alphaTest) {
      for (const list of lists) finish(new T.Mesh(flatten(list), mat), list[0]);
    } else {
      finish(drawTiles(lists, mat, a.o.castShadow), { ...a, small: false });
    }
  }
  // Dispose empty transform groups without touching the dynamic objects.
  function clean(o) {
    if (moving.has(o)) return;
    for (let i = o.children.length - 1; i >= 0; i--) clean(o.children[i]);
    if (o.isGroup && !o.children.length) o.removeFromParent();
  }
  clean(scene);
}

// Keep the same tile bounds and visibility distances, including for
// off-screen casters. Only the list of triangle indices needs to change.
function drawTiles(page, material, casts) {
  const geometry = flatten(page.flat());
  const mesh = new T.Mesh(geometry, material);
  const position = geometry.attributes.position;
  const point = new T.Vector3();
  const faces = geometry.index.array.slice();
  geometry.index.setUsage(T.DynamicDrawUsage);
  let vertex = 0,
    index = 0;
  const tiles = page.map((list) => {
    const start = index,
      box = new T.Box3();
    for (const { o } of list) {
      const n = o.geometry.attributes.position.count;
      index += o.geometry.index?.count ?? n;
      const end = vertex + n;
      while (vertex < end) box.expandByPoint(point.fromBufferAttribute(position, vertex++));
    }
    return { box, range: list[0].range, indices: faces.subarray(start, index), pass: -1 };
  });
  const batch = { mesh, tiles, casts, shadows: 0, start: 0, count: 0 };
  mesh.onBeforeShadow = () => geometry.setDrawRange(0, batch.shadows);
  mesh.onAfterShadow = () => geometry.setDrawRange(batch.start, batch.count);
  batches.push(batch);
  return mesh;
}

const SHADOW = 1,
  COLOUR = 2;
const passes = [SHADOW, SHADOW | COLOUR, COLOUR];
function selectTiles(batch, eye, k, shade) {
  const { mesh, tiles, casts } = batch;
  let changed = false;
  for (const tile of tiles) {
    const { box, range } = tile;
    const distance = range ? box.distanceToPoint(eye) : 0;
    let pass = 0;
    if (!range || distance < range * k) {
      if (frustum.intersectsBox(box)) pass = COLOUR;
      if (casts && (pass || distance < 8.6) && shade?.intersectsBox(box)) pass |= SHADOW;
    }
    if (tile.pass === pass) continue;
    tile.pass = pass;
    changed = true;
  }
  if (!changed) return;
  // One index buffer, two overlapping spans. Tiles seen by both the
  // sun and the camera sit in the middle and are uploaded only once.
  const { geometry } = mesh;
  const { index } = geometry;
  let end = 0;
  for (const pass of passes) {
    for (const tile of tiles) {
      if (tile.pass !== pass) continue;
      index.array.set(tile.indices, end);
      end += tile.indices.length;
    }
    if (pass === SHADOW) batch.start = end;
    if (pass === (SHADOW | COLOUR)) batch.shadows = end;
  }
  batch.count = end - batch.start;
  mesh.visible = end > 0;
  mesh.castShadow = batch.shadows > 0;
  geometry.setDrawRange(batch.start, batch.count);
  if (end) {
    index.clearUpdateRanges();
    index.addUpdateRange(0, end);
    index.needsUpdate = true;
  }
}

const clip = new T.Matrix4(),
  frustum = new T.Frustum();
export function cullDetails(eye, view = camera) {
  const k = quality() === 'Low' ? 0.715 : 1;
  view.updateMatrixWorld();
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse));
  for (const { mesh, range, box } of bins) {
    const distance = box.distanceToPoint(eye);
    // Preserve nearby off-camera objects for their shadows.
    mesh.visible = distance < range * k && (distance < 8.6 || frustum.intersectsBox(box));
  }
  // Use this frame’s light transform, even on first render and sunrise.
  if (sun) {
    if (!sun.shadow.map) sun.shadow.camera.updateProjectionMatrix();
    sun.updateMatrixWorld();
    sun.target.updateMatrixWorld();
    sun.shadow.updateMatrices(sun);
  }
  const shade = sun?.shadow.getFrustum();
  for (const batch of batches) selectTiles(batch, eye, k, shade);
}
// A newly opened section can belong to one save and be absent in another.
// Merge only its own rigid parts. Keep the visibility switch on its parent.
export function mergeScenery(root) {
  const byMat = new Map();
  root.updateMatrixWorld(true);
  root.traverse((m) => {
    if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || Array.isArray(m.material) || m.visible === false)
      return;
    const batch = byMat.get(m.material) ?? [];
    batch.push({ o: m, custom: true });
    byMat.set(m.material, batch);
  });
  for (const [material, list] of byMat) {
    const mesh = new T.Mesh(flatten(list), material);
    mesh.castShadow = !material.transparent;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    root.add(mesh);
  }
}

// Shared mesh workshop for the little animals, plants and notebook.
// Coordinates are metres. Local +Z is the animal’s nose and +Y its back.
import { THREE as T, canvasTex } from './engine.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
const { sin, cos, PI, abs, min, max, floor } = Math;
export const tau = PI * 2;
import { unit } from './fieldguide-habitat.js';
export { unit, smooth, mix } from './fieldguide-habitat.js';
export function noise(seed) {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  if (parent) parent.add(g);
  return g;
}
// Sample a smooth cross-section authored at a few landmarks.
export function sample(path, u) {
  const t = unit(u) * (path.length - 1),
    k = floor(t),
    a = t - k;
  const q = (i) => path[min(path.length - 1, max(0, k + i))];
  const left = q(-1),
    here = q(0),
    next = q(1),
    right = q(2);
  return here.map((b, i) => {
    const v = left[i],
      c = next[i],
      d = right[i];
    return b + 0.5 * a * (c - v + a * (2 * v - 5 * b + 4 * c - d + a * (3 * (b - c) + d - v)));
  });
}
export function skin(nx, ny, fn) {
  const g = new T.PlaneGeometry(1, 1, nx, ny);
  const p = g.attributes.position;
  for (let j = 0, i = 0; j <= ny; j++) for (let k = 0; k <= nx; k++, i++) p.setXYZ(i, ...fn(k / nx, j / ny));
  g.computeVertexNormals();
  return g;
}
export function workshop() {
  const owned = new Set();
  const paints = new Map();
  const own = (m) => {
    owned.add(m);
    return m;
  };
  const basic = own(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.83, side: T.DoubleSide }));
  function paint(key, painter, w = 384, h = 256, detail = {}) {
    if (!paints.has(key)) {
      const map = own(canvasTex(w, h, painter));
      map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
      const ink = own(
        new T.MeshStandardMaterial({
          map,
          emissiveMap: map,
          emissive: 0xffefdd,
          emissiveIntensity: 0.11,
          side: T.DoubleSide,
          roughness: 0.83,
          ...detail,
        }),
      );
      paints.set(key, ink);
    }
    return paints.get(key);
  }
  function material(key, props) {
    if (!paints.has(key)) paints.set(key, own(new T.MeshStandardMaterial(props)));
    return paints.get(key);
  }
  function mesh(parent, geo, color, x = 0, y = 0, z = 0) {
    if (typeof color === 'number') {
      const ink = new T.Color(color);
      const v = new Float32Array(geo.attributes.position.count * 3);
      for (let i = 0; i < v.length; i += 3) ink.toArray(v, i);
      geo.setAttribute('color', new T.BufferAttribute(v, 3));
      color = basic;
    }
    const obj = new T.Mesh(own(geo), color);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function ell(parent, ink, x, y, z, a, b = a, c = a, n = 12) {
    return mesh(parent, new T.SphereGeometry(1, n, max(5, Math.round(n * 0.62))).scale(a, b, c), ink, x, y, z);
  }
  function pipe(parent, ink, r, points, n = 8, sides = 5) {
    return mesh(
      parent,
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), n, r, sides, false),
      ink,
    );
  }
  function taper(parent, ink, a, b, r, s = 0.0005, n = 7) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      v = B.clone().sub(A);
    const out = mesh(parent, new T.CylinderGeometry(s, r, v.length(), n), ink);
    out.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    out.position.lerpVectors(A, B, 0.5);
    return out;
  }
  // [distance along spine, vertical centre, half-width, half-height].
  function body(parent, ink, path, nx = 20, ny = 20) {
    const cross = Array.from({ length: ny + 1 }, (_, i) => sample(path, i / ny));
    const geometry = skin(nx, ny, (u, v) => {
      const [z, y, w, h] = cross[Math.round(v * ny)];
      const a = (u - 0.5) * tau;
      return [max(0.00005, w) * sin(a), y + max(0.00005, h) * cos(a), z];
    });
    const normals = geometry.attributes.normal,
      temp = new T.Vector3();
    for (let j = 0; j <= ny; j++) {
      const a = j * (nx + 1),
        b = a + nx;
      temp.fromBufferAttribute(normals, a).add(new T.Vector3().fromBufferAttribute(normals, b)).normalize();
      normals.setXYZ(a, temp.x, temp.y, temp.z);
      normals.setXYZ(b, temp.x, temp.y, temp.z);
    }
    return mesh(parent, geometry, ink);
  }
  // Consolidate only parts that have no more joints. All geometry here is
  // ours, never borrowed from a rig or a shared piece of the main campus.
  function batch(root) {
    root.updateWorldMatrix(true, true);
    const local = root.matrixWorld.clone().invert();
    const byMaterial = new Map();
    root.traverse((part) => {
      if (!part.isMesh) return;
      const m = part.material;
      if (!byMaterial.has(m)) byMaterial.set(m, []);
      byMaterial.get(m).push(part);
    });
    for (const [material, bin] of byMaterial) {
      if (bin.length < 2) continue;
      const pieces = bin.map((part) => {
        const geo = part.geometry;
        const posed = geo.clone();
        if (!posed.index) posed.setIndex(Array.from({ length: posed.attributes.position.count }, (_, i) => i));
        posed.applyMatrix4(new T.Matrix4().multiplyMatrices(local, part.matrixWorld));
        part.removeFromParent();
        owned.delete(geo);
        geo.dispose();
        return posed;
      });
      const joined = mergeGeometries(pieces);
      mesh(root, joined, material);
      for (const piece of pieces) piece.dispose();
    }
    // Bending each leaf and petal is useful during construction. Once
    // merged, remove the empty transform nodes left behind by batching.
    const empty = [];
    root.traverse((e) => {
      if (e !== root && e.isGroup) empty.push(e);
    });
    for (let i = empty.length - 1; i >= 0; i--) if (!empty[i].children.length) empty[i].removeFromParent();
    return root;
  }
  const gloss = material('pupil', { color: 0x1a1318, roughness: 0.18, metalness: 0.14 });
  const reflection = material('glint', { color: 0xfffcf1, emissive: 0xffefd7, emissiveIntensity: 0.56 });
  function eye(g, x, y, z, r, side, scale = 1) {
    ell(g, gloss, x, y, z, r * 0.79, r, r * scale, 13);
    ell(g, reflection, x + side * r * 0.63, y + r * 0.38, z + r * 0.26, r * 0.173, r * 0.214, r * 0.15, 7);
  }
  let halo, shade;
  function shadow(parent, r, d = r, opacity = 0.53) {
    shade ??= own(
      canvasTex(64, 64, (c) => {
        const grad = c.createRadialGradient(32, 32, 2, 32, 32, 32);
        grad.addColorStop(0, '#281d11f4');
        grad.addColorStop(0.56, '#23120e7a');
        grad.addColorStop(1, '#2d241400');
        c.fillStyle = grad;
        c.fillRect(0, 0, 64, 64);
      }),
    );
    const m = own(new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false, opacity }));
    return mesh(parent, new T.PlaneGeometry(r, d).rotateX(-PI / 2), m, 0, 0.003, 0);
  }
  function glimmer(parent) {
    halo ??= own(
      canvasTex(96, 96, (c) => {
        const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
        for (const [stop, tint] of [
          [0, '#ffe7a9ea'],
          [0.21, '#ffd878a2'],
          [0.55, '#ffb84e3a'],
          [1, '#ffb15a00'],
        ])
          g.addColorStop(stop, tint);
        c.fillStyle = g;
        c.fillRect(0, 0, 96, 96);
      }),
    );
    const s = new T.Sprite(
      own(new T.SpriteMaterial({ map: halo, depthWrite: false, transparent: true, blending: T.AdditiveBlending })),
    );
    s.visible = false;
    parent.add(s);
    return s;
  }
  function dispose() {
    for (const part of owned) part.dispose();
    owned.clear();
    paints.clear();
  }
  return { mesh, ell, pipe, taper, body, batch, paint, material, eye, shadow, glimmer, own, dispose };
}

// Shapes painted in texture space. Keep highlights fine enough to read
// from the player’s shoulder, including when a wing is seen from below.
export function mark(c, fill, x, y, a, b = a, tilt = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, abs(a), abs(b), tilt, 0, tau);
  c.fill();
}
export function ink(c, color, width, from, ...path) {
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(...from);
  for (const segment of path) {
    if (segment.length === 2) c.lineTo(...segment);
    else if (segment.length === 4) c.quadraticCurveTo(...segment);
    else c.bezierCurveTo(...segment);
  }
  c.stroke();
}
export function gradient(c, x, y, a, b, ...stops) {
  const g = c.createLinearGradient(x, y, a, b);
  for (const [i, col] of stops.entries()) g.addColorStop(i / (stops.length - 1), col);
  return g;
}
export function stipple(c, w, h, n = 6500, size = 1.8, seed = 235) {
  const rand = noise(seed);
  for (let i = 0; i < n; i++) {
    c.fillStyle = rand() > 0.5 ? '#ffefd139' : '#1c132636';
    c.fillRect(rand() * w, rand() * h, size, size * 1.3);
  }
}

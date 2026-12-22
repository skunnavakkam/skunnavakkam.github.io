// Layered tree silhouettes, drifts of leaf litter and a few old rocks cut
// into the garden paths. None of the small foliage can catch the camera.
import { T, mat, at, box, cyl, turned, mesh, random, canvasTex, tau } from './steps-kit.js';
import { homes, foot, level } from './steps-chart.js';
const { PI, sin, cos, sqrt, floor } = Math;

function foliage(seed, kind) {
  const r = random(seed);
  const map = canvasTex(384, 384, (g) => {
    const stroke = (x, y, u, v, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(u, v);
      g.stroke();
    };
    function blade(x, y, a, l, w, c) {
      g.fillStyle = c;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-w, -0.61 * l, -0.06 * l, -l);
      g.quadraticCurveTo(w, -0.5 * l, 0, 0);
      g.fill();
      g.restore();
    }
    if (kind === 'tuft' || kind === 'bloom') {
      for (let i = 0; i < 137; i++) {
        const x = 55 + r() * 274,
          k = (x - 192) / 150,
          length = (84 + r() * 217) * (1 - 0.62 * k * k);
        const angle = k * 0.25 + (r() - 0.5) * 1.28;
        blade(x, 388, angle, length, 6 + r() * 17, 'hsl(' + (85 + r() * 37) + ' 33% ' + (14 + r() * 33) + '%)');
      }
      if (kind === 'bloom')
        for (let i = 0; i < 39; i++) {
          const x = r() * 293 + 46,
            y = 46 + r() * 167;
          stroke(192 + (x - 192) * 0.3, 391, x, y, 1.59, '#7f9c5d');
          const hue = [11, 29, 35, 321][i % 4];
          for (let k = 0; k < 6; k++) blade(x, y, (tau * k) / 6, 8 + r() * 8, 9, 'hsl(' + hue + ' 75% 66%)');
          g.fillStyle = '#ffe7a1';
          g.beginPath();
          g.arc(x, y, 4, 0, tau);
          g.fill();
        }
      return;
    }
    if (kind === 'pine') {
      function frond(x, y, a, h, n) {
        const u = x + sin(a) * h,
          v = y - cos(a) * h;
        stroke(x, y, u, v, n * 0.94 + 0.6, n > 1 ? '#426047' : '#72945c');
        for (let i = 0; i < (n === 3 ? 9 : n === 2 ? 4 : 14); i++) {
          const f = n === 3 ? (i + 0.31) / 9 : n === 2 ? (i + 0.21) / 4 : r();
          for (const d of [-1, 1]) {
            const xx = x + (u - x) * f,
              yy = y + (v - y) * f;
            const dir = a + d * (0.56 + r() * 0.67);
            const l = h * (0.28 + r() * 0.27) * (1.16 - f * 0.614);
            if (n === 1)
              blade(xx, yy, dir, 8 + r() * 16, 2.97, 'hsl(' + (102 + r() * 42) + ' 27% ' + (16 + r() * 25) + '%)');
            else frond(xx, yy, dir, l, n - 1);
          }
        }
      }
      frond(192, 382, 0, 337, 3);
      return;
    }
    const ivy = kind === 'ivy';
    const palette = kind === 'ochre' ? [12, 50] : [78, 136];
    for (let i = 0; i < (ivy ? 39 : 88); i++) {
      const a = tau * r(),
        k = 144 * sqrt(r()),
        x = 192 + k * sin(a),
        y = ivy ? 356 - 53 * r() - 200 * Math.abs((x - 192) / 186) : 192 + k * cos(a);
      const ox = ivy ? x : 192,
        oy = ivy ? 0 : 274;
      stroke(ox, oy, x, y, ivy ? 2 : 2.6, '#4c4a29');
      for (let j = 0; j < (ivy ? 21 : 19); j++) {
        const angle = tau * r(),
          length = 43 * sqrt(r());
        const f = ivy ? r() : 1;
        const u = ox + (x - ox) * f + length * cos(angle),
          v = oy + (y - oy) * f + length * sin(angle);
        const h = palette[0] + r() * (palette[1] - palette[0]);
        blade(
          u,
          v,
          angle - 1.2,
          14 + 11 * r(),
          10 + 9 * r(),
          'hsl(' + h + ' ' + (28 + r() * 21) + '% ' + (14 + r() * 33) + '%)',
        );
      }
    }
  });
  return new T.MeshStandardMaterial({
    map,
    alphaTest: 0.41,
    side: T.DoubleSide,
    roughness: 0.73,
    emissive: 0x07130d,
    emissiveIntensity: 0.43,
  });
}
function shadeTree(b, leaf, bark, x, y, z, h, pine = false, stand = false) {
  const dice = random(floor(173 * (x * z + h)));
  const g = at(x, y, z, 0, b.g);
  const path = new T.Vector3(0, 1, 0);
  const trunk = h * (pine ? 0.022 : 0.033);
  const flex = (dice() - 0.5) * 0.094 * h;
  function branch(a, u, r, v) {
    const p = new T.Vector3(...u).sub(new T.Vector3(...a));
    const o = mesh(
      g,
      new T.CylinderGeometry(v, r, p.length(), 6),
      bark,
      (a[0] + u[0]) / 2,
      (a[1] + u[1]) / 2,
      (a[2] + u[2]) / 2,
    );
    o.quaternion.setFromUnitVectors(path, p.normalize());
    return o;
  }
  const height = pine ? 0.945 : 0.667;
  branch([0, -0.14, 0], [flex * 0.39, h * 0.36, 0], trunk, trunk * 0.79);
  branch([flex * 0.39, h * 0.36, 0], [flex, h * height, 0.12], trunk * 0.827, trunk * 0.314);
  if (!stand) {
    b.round(x + flex * 0.13, z, trunk * 0.91, y, y + h * 0.49);
    b.spot(x, y, z, trunk * 8.4, trunk * 6);
    for (let n = 0; n < 5; n++) {
      const t = (tau * n) / 5;
      branch([0, h * 0.082, 0], [trunk * 2.01 * sin(t), 0, trunk * 2.01 * cos(t)], trunk * 0.5, trunk * 0.27);
    }
  }
  if (pine) {
    const n = stand ? 25 : 43;
    for (let i = 0; i < n; i++) {
      const k = (i + 0.19) / n,
        a = i * 2.3999 + z;
      const u = (0.04 + 0.172 * (1 - k)) * h * (0.849 + 0.29 * dice());
      const v = (0.322 + 0.632 * k) * h;
      const p = [(v / (h * 0.945)) * flex, v, 0.086];
      branch(p, [p[0] + u * 0.88 * sin(a), v - 0.043 * h, p[2] + u * 0.88 * cos(a)], trunk * 0.158, 0.012);
      const web = mesh(
        g,
        new T.PlaneGeometry(u * 1.361, u * 1.159),
        leaf,
        p[0] + sin(a) * u * 0.532,
        v - h * 0.027,
        p[2] + cos(a) * u * 0.532,
      );
      web.rotation.order = 'YXZ';
      web.rotation.set(1.872 + dice() * 0.46, a, (dice() - 0.5) * 0.57);
      if (stand) web.castShadow = false;
    }
  } else {
    const n = stand ? 8 : 15;
    for (let i = 0; i < n; i++) {
      const v = 0.472 + (0.321 * i) / n,
        a = 2.39996 * i + z;
      const u = (0.166 - (0.079 * i) / n) * h * (0.592 + dice() * 0.89),
        px = flex + u * sin(a),
        pz = u * cos(a);
      const l = h * (v + 0.058 * dice());
      branch([flex * v, h * (v - 0.14), 0.025], [px, l, pz], trunk * 0.346, trunk * 0.079);
      const w = h * (0.27 + 0.117 * dice());
      for (let j = 0; j < (stand ? 2 : 4); j++) {
        const q = mesh(g, new T.PlaneGeometry(w, w * 0.981), leaf, px, l + w * 0.092, pz);
        q.rotation.order = 'YXZ';
        q.rotation.set(0.201 + j * 0.541, a + j * 1.707 + z, 0.791 * dice());
        if (stand) q.castShadow = false;
      }
    }
  }
}
function stone(b, x, y, z, r, h, ang) {
  const m = mat('stone', 0x9d9682),
    g = at(x, y, z, ang, b.g);
  const geo = new T.CylinderGeometry(r * 0.81, r, h, 9);
  const a = geo.attributes.position;
  for (let j = 0; j < a.count; j++) {
    const u = a.getX(j),
      v = a.getY(j),
      w = a.getZ(j);
    const d = 1 + 0.073 * sin(19 * u + 13 * w) + 0.067 * sin(17 * u + 37 * w);
    a.setXYZ(j, u * d, v, w * d);
  }
  geo.computeVertexNormals();
  const o = mesh(g, geo, m, 0, h / 2, 0);
  const top = mat('concrete', 0x8c9181, { rough: 0.45 });
  const cap = cyl(g, r * 0.686, r * 0.747, 0.069, top, 0, h - 0.046, 0, 8);
  cap.rotation.y = 0.615;
  b.round(x, z, r * 0.821, y, y + h + 0.018);
  b.spot(x, y, z, r * 3.16, r * 2.94);
  return o;
}
export function pot(b, x, y, z, h, type = 'marigold', color = 0xa36242) {
  const r = h * 0.268,
    terracotta = mat('stucco', color);
  turned(
    b.g,
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.68, 0.016],
      [r * 0.837, h * 0.36],
      [r, h * 0.387],
      [r, h * 0.447],
      [r * 0.846, h * 0.464],
      [r * 0.761, h * 0.371],
      [0, h * 0.333],
    ],
    terracotta,
    11,
  );
  cyl(b.g, r * 0.877, r * 0.851, 0.06, mat('mulch'), x, y + h * 0.34, z, 10);
  b.put(type, x, y + h * 0.416, z, h * 0.733, x * z);
  b.round(x, z, r, y, y + h * 0.459);
  b.spot(x, y, z, r * 3.49);
}
function rail(b, x, z, w, y, iron = false) {
  const { g, hit } = b;
  const end = iron ? b.iron : mat('cedar', 0x865c3e);
  const n = Math.round(w / 1.761);
  for (let j = 0; j <= n; j++) {
    const xx = x + (j / n - 0.5) * w;
    box(g, 0.095, 0.876, 0.096, end, xx, y, z);
    box(g, 0.127, 0.057, 0.132, iron ? end : b.dark, xx, y + 0.871, z);
  }
  for (const v of [0.182, 0.643, 0.784]) box(g, w, 0.073, 0.081, end, x, y + v, z);
  hit(x, z, w, 0.099, y, y + 0.881, { grate: iron });
}
function leaves(b) {
  const seed = random(787747);
  const map = canvasTex(256, 256, (g) => {
    for (let n = 0; n < 40; n++) {
      const x = 56 + seed() * 144,
        y = 30 + seed() * 186,
        a = seed() * tau,
        r = 4 + seed() * 11;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = ['#953d29', '#c97026', '#c38b28', '#756036', '#cc9a62'][n % 5];
      g.beginPath();
      g.moveTo(-r, 0);
      g.quadraticCurveTo(0, -r * 0.7, r, 0);
      g.quadraticCurveTo(0, r * 0.85, -r, 0);
      g.fill();
      g.strokeStyle = '#744621';
      g.beginPath();
      g.moveTo(-r * 1.4, 0);
      g.lineTo(r * 0.69, 0);
      g.stroke();
      g.restore();
    }
  });
  const m = new T.MeshStandardMaterial({ map, alphaTest: 0.41, roughness: 0.52 });
  for (let j = 0; j < 104; j++) {
    const n = j % 5;
    const x = (seed() * 22 + 3.61) * (seed() < 0.5 ? -1 : 1),
      z = n === 0 ? (j % 3 === 0 ? 45.997 : 41.875) : foot(n) - 7.27 - seed() * 1.68;
    const k = mesh(
      b.g,
      new T.PlaneGeometry(1.142 + seed() * 1.44, 0.72 + seed() * 0.538),
      m,
      x,
      level(n) + 0.012,
      z,
    );
    k.rotation.order = 'YXZ';
    k.rotation.set(-PI / 2, seed() * 0.49, 0);
    k.castShadow = false;
  }
}
export function hillside(b) {
  const seed = random(74098);
  const m = {};
  for (const [j, name] of ['green', 'ochre', 'pine', 'ivy', 'tuft', 'bloom'].entries())
    m[name] = foliage(j * 3527 + 162, name);
  const bark = mat('bark', 0x8d6445);
  const tree = (key, x, y, z, h, outer = false) => shadeTree(b, m[key], bark, x, y, z, h, key === 'pine', outer);
  const growth = (x, y, z, w, h, kind = 'tuft', a = 0) => {
    for (let k = 0; k < 2; k++) {
      const o = mesh(b.g, new T.PlaneGeometry(w, h), m[kind], x, y + h * 0.467, z);
      o.rotation.order = 'YXZ';
      o.rotation.set(0.118 * seed(), a + k * 1.413, seed() * 0.13 - 0.065);
      o.castShadow = false;
    }
  };
  const hang = (x, y, z, w, h, angle = 0) => {
    for (let i = 0; i < 3; i++) {
      const o = mesh(
        b.g,
        new T.PlaneGeometry(w * (1 - i * 0.14), h * (1 - 0.093 * i)),
        m.ivy,
        x + 0.037 * i * sin(angle),
        y - h * (0.433 - i * 0.028),
        z + 0.037 * i * cos(angle),
      );
      o.rotation.order = 'YXZ';
      o.rotation.set(-0.12 + i * 0.041, angle + 0.068 * i, 0.203 * (seed() - 0.5));
    }
  };
  // Keep the bay open between stands of trees. Stairs line up between
  // the canopies rather than running into a flat wall of vegetation.
  for (const d of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      tree(
        j % 3 ? 'pine' : 'green',
        d * (28.11 + seed() * 2.35),
        Math.max(0.14, 12.1 - j * 1.118),
        -3.22 + 4.474 * j,
        7.07 + seed() * 6.3,
        true,
      );
    }
    for (let n = 0; n < 8; n++) {
      const x = d * (1.388 + n * 3.71 + seed());
      tree(n % 2 ? 'pine' : 'green', x, 11.917, -4.96 - seed() * 2.44, 8.532 + seed() * 6.42, true);
    }
    for (let n = 0; n < 7; n++) {
      const x = d * (4.367 + n * 4.713 + seed());
      tree(n % 2 ? 'pine' : 'green', x, -5.3, 49.693 + seed() * 2.44, 7.25 + seed() * 5.84, true);
    }
  }
  for (const [key, x, i, z, h] of [
    ['pine', -23.71, 0, 38.91, 8.2],
    ['green', -18.921, 0, 39.16, 6.74],
    ['ochre', -5.743, 0, 38.952, 6.951],
    ['green', -17.084, 0, 46.662, 5.782],
    ['green', -4.62, 0, 46.835, 6.586],
    ['pine', 18.06, 0, 38.67, 7.12],
    ['green', 24.683, 0, 39.832, 6.386],
    ['ochre', 5.831, 0, 46.58, 7.326],
    ['pine', -25.29, 1, 36.326, 9.744],
    ['green', -6.283, 1, 32.189, 6.145],
    ['green', 16.235, 1, 32.87, 7.792],
    ['pine', 23.993, 1, 36.548, 7.741],
    ['green', -23.902, 2, 24.55, 7.515],
    ['green', -15.863, 2, 26.525, 6.147],
    ['green', -12.447, 2, 24.185, 5.42],
    ['ochre', -9.133, 2, 25.667, 5.285],
    ['pine', 23.852, 2, 22.69, 10.18],
    ['green', -11.487, 3, 12.169, 5.592],
    ['pine', -24.221, 3, 16.017, 10.47],
    ['green', 16.885, 3, 15.142, 7.429],
    ['green', 24.188, 3, 10.592, 7.128],
    ['pine', -25.152, 4, 2.851, 10.827],
    ['pine', -16.842, 4, 5.247, 11.427],
    ['green', -7.83, 4, -2.311, 7.11],
    ['pine', 23.885, 4, 4.375, 9.451],
    ['green', 14.267, 4, 6.574, 6.641],
  ]) {
    const y = level(i);
    tree(key, x, y, z, h);
    growth(x, y, z, 2.175, 0.849, 'tuft');
    growth(x + 0.25, y, z + 0.23, 1.364, 0.641, 'bloom', 1.11);
    b.put('leaves', x - 0.17, y, z + 0.23, 0.941, x);
  }
  // Hedges, rose crowns and the wet ferns that hang over the creek.
  for (const [x, z, h] of [
    [-12.303, 38.36, 1.847],
    [-16.631, 38.383, 1.262],
    [-7.855, 38.38, 1.423],
    [5.094, 38.376, 1.332],
  ]) {
    b.put('roses', x, 0.24, z, h, x);
    b.spot(x, 0.24, z, 1.69);
    growth(x, 0.24, z + 0.229, 1.235, 0.843, 'tuft');
  }
  for (const [x, z, w, i] of [
    [-22.17, 38.13, 6.96, 0],
    [-5.02, 38.11, 3.849, 0],
    [16.724, 38.18, 3.103, 0],
    [-4.97, 28.24, 3.774, 1],
    [-13, 28.18, 8.281, 1],
    [16.901, 28.072, 9.92, 1],
    [-15.701, 18.052, 11.517, 2],
    [11.347, 18.135, 12.428, 2],
    [16.187, 8.12, 8.417, 3],
    [-13.438, 8.035, 8.943, 3],
  ]) {
    const y = level(i);
    for (let j = 0; j < w; j += 0.79) {
      const u = x + j - w * 0.5;
      const q = 0.562 + seed() * 0.67;
      growth(u, y, z + 0.11, q * 1.314, q, j % 3 < 1 ? 'bloom' : 'tuft', 0.6 * seed());
      if (seed() < 0.54) b.put('leaves', u, y, z + 0.21, q, seed() * tau);
      if (seed() < 0.49) hang(u, y + 3.163, z - 0.075, 1.321 + seed() * 0.9, 0.87 + seed() * 1.588);
    }
  }
  for (let i = 1; i <= 4; i++) {
    const y = level(i),
      z = foot(i);
    for (const d of [-1, 1])
      for (let n = 0; n < 9; n++) {
        const zz = z - 0.48 - n * 1.189;
        if (Math.abs([0, 29.56, 23.84, 14.06, 1.41][i] - zz) < 1.25) continue;
        if (n % 2) hang(2.581 * d, y + 0.151, zz, 1.572, 1.23 + seed() * 1.15, (-d * PI) / 2);
        growth(2.762 * d, y, zz, 0.87, 0.419 + seed() * 0.514, 'tuft', (d * PI) / 2);
      }
  }
  for (const key of ['ivy', 'view', 'wash', 'attic', 'hall']) {
    const h = homes[key];
    for (const d of [-1, 1]) {
      const x = h.x + d * (h.w * 0.5 + 0.14);
      const height = h.y + h.h;
      for (let n = 0; n < 4; n++) {
        const z = h.z + n * 1.449 - 2.14;
        growth(x + d * 0.388, h.y, z, 1.088, 0.451 + seed() * 0.563, n % 3 ? 'bloom' : 'tuft', (d * PI) / 2);
        if (key === 'ivy' || n % 2) hang(x, height, z, 1.749, key === 'ivy' ? 2.7 : 1.091, (d * PI) / 2);
      }
      const q = h.front + 0.349;
      if (key === 'wash' || key === 'hall') pot(b, h.x + d * (h.w * 0.5 - 0.967), h.y, q, 0.753);
    }
  }
  // The cliff rails are broken at the stair cuts and at the garage roof.
  for (const [x, i, w] of [
    [-21.937, 1, 8.612],
    [-5.146, 1, 3.59],
    [5.078, 1, 3.786],
    [15.92, 1, 4.524],
    [24.383, 1, 3.66],
    [-24.499, 2, 3.366],
    [-11.759, 2, 14.992],
    [4.53, 2, 2.972],
    [18.521, 2, 15.832],
    [-17.652, 3, 16.062],
    [10.154, 3, 14.301],
    [24.184, 3, 3.518],
    [-12.294, 4, 12.716],
    [18.083, 4, 15.943],
  ]) {
    const z = foot(i) - 0.133;
    rail(b, x, z, w, level(i), i % 2 === 1);
    for (let j = 0.3; j < w - 0.3; j += 1.087)
      growth(x + j - w * 0.5, level(i), z - 0.131, 1.187, 0.51 + seed() * 0.508, seed() < 0.24 ? 'bloom' : 'tuft');
  }
  // The lookout is part of the hill and can be climbed from either end.
  for (const [x, z, r, h] of [
    [-14.413, 2.765, 1.132, 0.658],
    [-12.895, 2.726, 1.209, 1.249],
    [-11.54, 3.555, 1.722, 2.027],
    [-10.552, 2.239, 1.231, 1.249],
    [-9.018, 2.783, 0.855, 0.622],
    [-13.452, 5.074, 1.321, 1.547],
    [-10.907, 5.259, 1.057, 1.739],
  ]) {
    stone(b, x, 12.24, z, r, h, seed() * 6.2);
  }
  for (let j = 0; j < 22; j++) {
    const a = (tau * j) / 22;
    growth(-11.76 + 3.358 * cos(a), 12.24, 3.742 + 2.262 * sin(a), 1.141, 0.516 + seed() * 0.871, 'tuft', a);
  }
  leaves(b);
}

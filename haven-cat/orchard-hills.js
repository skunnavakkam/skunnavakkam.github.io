import { coverWithMesh } from './shapes.js';
import { WIDTH, DEPTH, STEP, clamp, ease, meadow, roll, WATER } from './orchard-land.js';
import { T, mat, flat, metal, box, link, instanced, group, mesh, join, own, canvasTex } from './orchard-craft.js';
const { sin, cos, PI, min, max, abs } = Math;
const tau = PI * 2;

const warm = new T.Color(0xffb16c);
const green = new T.Color(0x499547);
const umber = new T.Color(0x856434);
const straw = new T.Color(0xe6d86e);
const earth = new T.Color(0xffdfaf);

export function moss(a) {
  const { land, group: root, left, top, id } = a;
  const { w, h, ground, path, heights } = land;
  const xyz = [],
    uv = [],
    indices = [],
    colors = [],
    densities = [];
  const t = new T.Color(),
    dye = new T.Color(),
    rand = roll(100 + id);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i * STEP,
        z = j * STEP;
      const n = i + w * j;
      // The render vertices and the moving-foot triangles share an exact seam.
      xyz.push(x, heights[n], z);
      uv.push(x * 0.481, z * 0.481);
      const foot = land.paths[n],
        b = meadow(x, z);
      const d = ease(0.64, 1.45, foot + 0.253 * sin(x * 2.7 + z * 4.63) + 0.28 * (rand() - 0.5));
      const bank = id === 1 ? ease(5.94, 5.31, heights[n]) : 0;
      const mix = clamp(b * 1.057 - 0.086 + 0.08 * rand());
      const den = 1 - 0.27 * bank - 0.16 * (1 - b) + rand() * 0.082;
      densities.push([d, mix, bank, den, rand()]);
      colors.push(0, 0, 0);
      if (i + 1 < w && j + 1 < h) indices.push(n, n + w, n + 1, n + 1, n + w, n + w + 1);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const m = mat('grass', 0xffffff, { vertexColors: true });
  const field = mesh(root, geo, m);
  field.castShadow = false;
  let palette;
  a.tintGround = (season) => {
    const mode = season.turf;
    if (palette === mode) return;
    palette = mode;
    const [shadow, sun, pathColor] = [
      [0x74a04d, 0xe6db71, 0xffe5ac],
      [0x599377, 0xbec875, 0xeccdad],
      [0x5fbc78, 0xbbe260, 0xf9df9f],
      [0x83b556, 0xe7dd77, 0xffde92],
      [0x948743, 0xffcf75, 0xffca8c],
    ][mode];
    green.set(shadow);
    straw.set(sun);
    earth.set(pathColor);
    const att = geo.attributes.color;
    for (let i = 0; i < att.count; i++) {
      const [d, mix, bank, den, r] = densities[i];
      t.copy(green).lerp(straw, mix);
      dye
        .copy(earth)
        .lerp(warm, r * 0.23)
        .multiplyScalar(1.38);
      t.lerp(dye, 1 - d)
        .lerp(umber, bank)
        .multiplyScalar(den);
      att.setXYZ(i, t.r, t.g, t.b);
    }
    att.needsUpdate = true;
  };
  // Partition the collision field. A slope query only visits the few small
  // faces by the player's feet, and distant faces miss the camera broad phase.
  const pts = xyz.slice();
  for (let i = 0; i < pts.length; i += 3) {
    pts[i] += left;
    pts[i + 2] += top;
  }
  for (let j = 0; j < h - 1; j += 10)
    for (let i = 0; i < w - 1; i += 10) {
      const r = min(w - 1, i + 10),
        b = min(h - 1, j + 10);
      const ids = [];
      let high = 0;
      for (let v = j; v <= b; v++)
        for (let u = i; u <= r; u++) {
          const n = v * w + u;
          high = max(high, heights[n]);
          if (u < r && v < b) ids.push(n, n + w, n + 1, n + 1, n + w, n + w + 1);
        }
      const c = {
        x1: left + i * STEP - 0.001,
        x2: left + r * STEP + 0.001,
        z1: top + j * STEP - 0.001,
        z2: top + b * STEP + 0.001,
        bot: -1,
        top: high + 0.007,
        underside: 15,
        land: true,
      };
      a.solids.push(coverWithMesh(c, pts, ids));
    }
  const grit = [];
  for (let i = 0; i < 16000; i++) {
    const x = rand() * WIDTH,
      z = rand() * DEPTH;
    if (path(x, z) > 1.74) continue;
    if (id === 0 && abs(x - 12) < 1.58 && z > 29) continue;
    grit.push([x, ground(x, z) + 0.002, z, 0.01 + 0.038 * rand() ** 2]);
  }
  const stone = flat(0xffffff);
  instanced(
    root,
    new T.IcosahedronGeometry(1, 0),
    stone,
    grit.length,
    (i, o, c) => {
      const [x, y, z, r] = grit[i];
      o.position.set(x, y, z);
      o.rotation.y = tau * rand();
      o.scale.set(r * 1.4, r * 0.472, r * 0.93);
      c.set([0x9c835b, 0x7d6644, 0xa88a60, 0xccac7a, 0x6f573c][i % 5]);
    },
    false,
  );
}

// Distant silhouettes are real geometry. From the west lip you see the bay
// between the ochre folds of land and the far pylons of the bridge.
export function vista(a) {
  const { id, land, group: root } = a;
  const g = group(root);
  const rand = roll(970);
  const x0 = WIDTH / 2,
    z0 = DEPTH / 2;
  function point(i, dr) {
    const angle = i * tau;
    const co = cos(angle),
      si = sin(angle);
    const radius = min(x0 / max(0.001, abs(si)), z0 / max(0.001, abs(co)));
    const x = x0 + si * (radius + dr),
      z = z0 + co * (radius + dr);
    const ground = land.ground(x, z);
    const ridge =
      sin(2 * angle + 0.41) * 4.14 +
      cos(6 * angle - 1.2) * 2.08 +
      1.57 * cos(10 * angle + 0.4) +
      0.536 * sin(angle * 24);
    const strength = ease(-0.65, 0.37, si - co);
    const horizon = 2 + strength * (8.58 + ridge) + 4.36 * sin(angle - 1.8);
    let y = ground;
    if (dr > 0.01) {
      y -= dr * (0.28 + 0.18 * cos(6 * angle));
      y += min(dr, 9) * sin(angle * 5 + dr * 0.123) * 0.21;
      if (strength < 0.5) y -= dr * 1.45 * (0.5 - strength);
      y = y * (1 - ease(17, 54, dr)) + horizon * ease(17, 54, dr);
      if (strength < 0.41 && dr < 75)
        y -= max(0, 1 - strength * 2.9) * 22 * ease(3, 20, dr) * (1 - ease(57, 78, dr));
      y += (0.39 * sin(x * 0.47 + z * 0.317) + 0.74 * cos(x * 0.31 - z * 0.14)) * min(1, dr / 4);
      if (dr > 60) y += ease(60, 91, dr) * (3.9 + sin(angle * 7));
    }
    return [x, y, z];
  }
  const positions = [],
    colors = [],
    indices = [],
    uv = [],
    c = new T.Color();
  const width = 161,
    steps = [0, 0.64, 2.13, 4.29, 6.2, 8.84, 13, 18, 24, 32, 41, 53, 69, 85];
  for (let j = 0; j < steps.length; j++)
    for (let i = 0; i < width; i++) {
      const k = i + width * j;
      const [x, y, z] = point(i / (width - 1), steps[j]);
      positions.push(x, y, z);
      uv.push(x * 0.081, z * 0.081);
      const hue = meadow(0.36 * x, 0.43 * z);
      c.set(y < 1 ? 0xd9c083 : j <= 2 ? 0x7e8c38 : 0xa39d4a);
      c.lerp(lichen, ease(3, 14, j) * 0.74)
        .lerp(umber, 0.17 * hue)
        .multiplyScalar(0.69 + 0.37 * hue + 0.093 * rand());
      colors.push(c.r * 3.2, c.g * 3.9, c.b * 5.7);
      if (j + 1 < steps.length && i + 1 < width)
        indices.push(k, k + width, k + 1, k + 1, k + width, k + 1 + width);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const turf = mat('grass', 0xffffff, {
    vertexColors: true,
    side: T.DoubleSide,
    emissive: 0x3c4521,
    emissiveIntensity: 0.33,
  });
  const slope = mesh(g, geo, turf);
  slope.castShadow = false;
  const trees = [];
  for (let i = 0; i < 485; i++) {
    const d = rand(),
      dr = 2.67 + rand() ** 1.35 * 44;
    const [x, y, z] = point(d, dr);
    if (y < -7.5) continue;
    const height = 1.92 + rand() ** 2 * (dr < 12 ? 5.29 : 8.11);
    trees.push([x, y - 0.62, z, height, PI + tau * d]);
  }
  distantTrees(a, g, trees, rand);
  // Far buildings cluster on the waterline, beyond the grove.
  const bay = group(g, x0, -10.36, z0, -0.83 + id * 0.093);
  box(bay, 124, 0.42, 70, flat(0x488c9e, { roughness: 0.31 }), 0, -0.21, 51);
  for (let k = 0; k < 64; k++) {
    const d = rand() * 76 - 38,
      h = 1.28 + rand() ** 3 * 12.84;
    const m = flat(k % 3 === 0 ? 0x9caaa5 : k % 3 === 1 ? 0xc8bda9 : 0x809b9e);
    box(bay, 0.63 + rand() * 1.87, h, 2, m, d, h / 2, 79 + rand() * 5);
  }
  for (let k = 0; k < 80; k++)
    box(bay, 0.3 + rand() * 2.8, 0.002, 0.046, flat(0x9cc9c1), rand() * 60 - 30, 0.005, rand() * 25 + 48);
  const bridge = group(bay, 0, 0, 64, 0.043);
  const strut = metal(0xbb735c);
  for (const x of [-12, 12]) {
    for (const z of [-0.49, 0.49]) {
      box(bridge, 0.41, 10.73, 0.36, strut, x, 5.2, z);
      for (let k = 0; k < 3; k++) box(bridge, 0.26, 0.24, 1.09, strut, x, 6.88 + k * 1.47, z * 0.13);
    }
  }
  box(bridge, 53, 0.32, 1.28, metal(0x757b7b), 0, 4.54, 0);
  const wire = (x) => 4.99 + 5.12 * (x / 12) ** 2;
  for (let x = -24; x < 24; x += 1.5) {
    const y = wire(x < -12 ? x + 24 : x > 12 ? x - 24 : x);
    const b = x + 1.5;
    link(bridge, [x, y, 0], [b, wire(b < -12 ? b + 24 : b > 12 ? b - 24 : b), 0], 0.058, strut);
    link(bridge, [x, 4.63, 0], [x, y, 0], 0.03, strut);
  }
  join(bay);
  bay.traverse((o) => {
    o.castShadow = false;
    o.receiveShadow = false;
  });
}
const lichen = new T.Color(0x4e765f);

function grassMap(flowers) {
  return canvasTex(256, 256, (p) => {
    const next = roll(flowers ? 739 : 983);
    const blade = (x, y, h, bend, w, tint) => {
      const grad = p.createLinearGradient(x, y, x + bend, y - h);
      grad.addColorStop(0, '#7d7c54');
      grad.addColorStop(0.74, tint);
      grad.addColorStop(1, '#f2f4a1');
      p.fillStyle = grad;
      p.beginPath();
      p.moveTo(x - w, y);
      p.quadraticCurveTo(x + bend * 0.32 - w * 0.8, y - h * 0.864, x + bend, y - h);
      p.quadraticCurveTo(x + bend * 0.49 + w, y - h * 0.72, x + w * 0.78, y);
      p.fill();
    };
    for (let j = 0; j < 51; j++) {
      const x = 48 + next() * 160;
      blade(
        x,
        257,
        34 + next() * (flowers ? 94 : 176),
        (x - 128) * 0.57 + next() * 50 - 25,
        2 + next() * 4,
        ['#babc6a', '#9fac60', '#798846', '#b6c769'][j % 4],
      );
    }
    if (!flowers) return;
    for (let j = 0; j < 7; j++) {
      const y = 26 + next() * 117,
        x = 32 + next() * 186;
      p.lineWidth = 3.94;
      p.strokeStyle = '#789245';
      p.beginPath();
      p.moveTo((x - 128) * 0.6 + 128, 255);
      p.quadraticCurveTo(x + 18, y + 80, x, y);
      p.stroke();
      blade(x + 6, y + 94, 31, -27, 8, '#a6b34e');
      blade(x + 10, y + 103, 25, 31, 8, '#609242');
      p.save();
      p.translate(x, y);
      p.rotate(j * 1.38);
      p.scale(0.94, 0.63 + next() * 0.44);
      for (let q = 0; q < 5; q++) {
        p.rotate(tau / 5);
        p.fillStyle = q > 2 ? '#ffe7ba' : '#fffad6';
        p.beginPath();
        p.ellipse(0, 9, 6, 11, 0, 0, tau);
        p.fill();
      }
      p.fillStyle = '#ef9d35';
      p.beginPath();
      p.arc(0, 0, 6, 0, tau);
      p.fill();
      p.restore();
    }
  });
}
export function breezy(a, map, strength, alpha = 0.42) {
  const m = own(new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 1, alphaTest: alpha }));
  m.onBeforeCompile = (shader) => {
    shader.uniforms.windClock = a.windClock;
    shader.vertexShader =
      'uniform float windClock;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     #ifdef USE_INSTANCING
      float sss=sin(windClock*1.89+instanceMatrix[3].x*.81+instanceMatrix[3].z*.333);
      transformed.x+=${strength.toFixed(4)} * (sss+.35*sin(windClock*2.32+instanceMatrix[3].x*3.21)) * uv.y;
     #endif
   `,
      );
  };
  m.customProgramCacheKey = () => 'orchard-leaf-' + strength;
  return m;
}
export function meadowGrass(a) {
  const {
    group: root,
    id,
    land: { ground, path },
  } = a;
  const rand = roll(9119 + id);
  const blades = [],
    blooms = [];
  const isNear = (x, z) => a.clearings.some(([u, v, w, d = w]) => abs(u - x) < w && abs(v - z) < d);
  for (let k = 0; k < 17900; k++) {
    const x = rand() * WIDTH,
      z = rand() * DEPTH;
    if (path(x, z) < 1.05 + rand() * 0.43 || isNear(x, z)) continue;
    const y = ground(x, z);
    if (id === 1 && y < WATER - 0.03) continue;
    const lush = meadow(x * 0.71, z * 0.77);
    if (lush < 0.15 + rand() * 0.42) continue;
    const flower = meadow(x - 3, z + 5) > 0.73 || (id === 2 && lush > 0.57 && rand() > 0.63);
    const air = 0.066 + rand() * 0.124 + lush * 0.059;
    const size = flower ? air * 1.5 : air;
    const row = [x, y - 0.022, z, size, tau * rand(), 0.71 + rand() * 0.51];
    const list = flower ? blooms : blades;
    list.push(row);
    if (k % 3 === 0) list.push([...row.slice(0, 4), row[4] + PI / 2, row[5]]);
  }
  const grow = (rows, flowers) => {
    const geo = new T.PlaneGeometry(1, 1);
    geo.translate(0, 0.494, 0);
    const m = breezy(a, grassMap(flowers), flowers ? 0.091 : 0.113);
    m.emissiveMap = m.map;
    m.emissive.set(0x93a655);
    m.emissiveIntensity = 0.15;
    const o = instanced(
      root,
      geo,
      m,
      rows.length,
      (i, obj, c) => {
        const [x, y, z, r, yaw, v] = rows[i];
        obj.position.set(x, y, z);
        obj.rotation.set(0.1 + rand() * 0.27, yaw, 0.35 * (rand() - 0.5), 'YXZ');
        obj.scale.set(1.51 * r, r, r);
        if (flowers)
          c.set([0xffcc51, 0xffc3d1, 0xffa368, 0xfffbd9, 0xffca7d, 0xd0c0fc][(Math.round(x + z) + (i % 3)) % 6]);
        else c.set([0x90bb74, 0xc3db7b, 0x91b54b, 0xa2bc82][i % 4]);
        c.multiplyScalar(v);
      },
      false,
    );
    return o;
  };
  const old = grow(blades, false),
    flowers = grow(blooms, true);
  a.grassSeason = (season) => {
    old.material.color.set([0xdac484, 0xbabca5, 0xefffd7, 0xf4efc0, 0xffcc94][season.turf]);
    flowers.visible = season.turf !== 1;
    flowers.material.color.set(season.turf === 4 ? 0xd4a662 : 0xffffff);
  };
}

function distantTrees(a, g, trees, next) {
  const map = canvasTex(384, 384, (p) => {
    const random = roll(687);
    p.fillStyle = '#5e533b';
    p.strokeStyle = '#51402e';
    p.lineJoin = 'round';
    p.beginPath();
    p.moveTo(168, 375);
    p.lineTo(178, 177);
    p.lineTo(202, 184);
    p.lineTo(219, 372);
    p.fill();
    const foliage = [];
    for (let i = 0; i < 17; i++) {
      const x = 56 + random() * 276;
      const y = 61 + ((x - 190) / 127) ** 2 * 42 + 79 * random();
      p.lineWidth = 7 + random() * 6;
      p.beginPath();
      p.moveTo(190, 309);
      p.lineTo(182 + random() * 32, 246);
      p.lineTo(x * 0.5 + 98, y + 54);
      p.lineTo(x, y);
      p.stroke();
      foliage.push([x, y, 32 + random() * 46]);
    }
    const dot = (x, y, r, color) => {
      p.fillStyle = color;
      p.beginPath();
      p.ellipse(x, y, r * 1.148, r, 0, 0, tau);
      p.fill();
    };
    for (let i = 0; i < 17; i++) {
      const [x, y, r] = foliage[i];
      dot(x, y, r * 0.75, '#22382b');
      for (let k = 0; k < 373; k++) {
        const a = random() * tau,
          d = r * Math.sqrt(random());
        const x1 = x + sin(a) * d,
          y1 = y + cos(a) * d;
        if (x1 < 9 || x1 > 375 || y1 < 9) continue;
        const light = clamp((y - y1) / (2.6 * r) + random() * 0.31 + 0.36);
        const c = ['#172c26', '#273e33', '#324939', '#445d3b', '#516e42', '#65804d', '#83985c'][
          Math.round(light * 6)
        ];
        dot(x1, y1, 1.3 + 5.7 * random(), c);
      }
    }
    for (let i = 0; i < 780; i++) {
      const x = 156 * random() + 109,
        y = 321 + 59 * random();
      dot(x, y, 2 + random() * 8, y > 337 ? '#3b543d' : '#56673e');
    }
  });
  const geo = new T.PlaneGeometry(1, 1);
  geo.translate(0, 0.415, 0);
  const m = own(new T.MeshBasicMaterial({ map, alphaTest: 0.427, side: T.DoubleSide }));
  instanced(
    g,
    geo,
    m,
    trees.length,
    (i, o, c) => {
      const [x, y, z, h, yaw] = trees[i];
      o.position.set(x, y, z);
      o.rotation.set(0, yaw, 0.08 * (next() - 0.5), 'YXZ');
      o.scale.set(h * (0.86 + next() * 0.664) * (i % 2 ? 1 : -1), h * 1.17, h * 0.88);
      c.set([0xffedab, 0x99c9b6, 0xc4e6d3, 0xcedfbd][i % 4]).multiplyScalar(1.23 + next() * 0.613);
    },
    false,
  );
  a.shadeRidge = (season) => m.color.set(season.sun === 3 ? 0x565875 : season.sun === 2 ? 0xebcaa8 : 0xffffff);
}

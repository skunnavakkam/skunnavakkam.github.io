// Distant Berkeley. Draw the ridgelines into a wraparound sky layer once.
// Nearer blocks use real geometry, so crossing a roof changes the view.
import { THREE as T, scene, canvasTex } from './engine.js';
const { sin, cos, PI } = Math;
function generator(n) {
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) | 0;
    return (n >>> 0) / 4294967296;
  };
}

export function eastBay() {
  const rng = generator(2091951);
  const texture = canvasTex(4096, 256, (g, w, h) => {
    const skyline = h - 13;
    const dot = (x, y, r, yScale = 1) => {
      g.beginPath();
      g.ellipse(x, y, r, r * yScale, 0, 0, 2 * PI);
      g.fill();
    };
    const poly = (ink, ...pts) => {
      g.fillStyle = ink;
      g.beginPath();
      pts.forEach(([x, y]) => g.lineTo(x, y));
      g.closePath();
      g.fill();
    };
    const elevation = (x, k) => {
      const a = (x / w - 0.5) * 2 * PI;
      const near = Math.max(0, 0.39 + 0.59 * cos(a + 0.23) - 0.115 * sin(3 * a + 0.41));
      const noise =
        9 * sin(9 * a + k) +
        3.5 * sin(16 * a + 2 * k) +
        1.4 * sin(36 * a) +
        0.8 * cos(71 * a + k) +
        0.35 * sin(168 * a - k);
      const height = near * (94 - 13 * k + noise * 1.08) + 18 + 4 * cos(5 * a + k) + noise * 0.74 - 4 * k;
      return skyline - Math.max(7, height);
    };
    // Aerial perspective. Distant blue ridges, dry pasture and wooded
    // ravines. Each level hides the foot of the ridge behind it.
    for (let k = 0; k < 4; k++) {
      const y = (x) => elevation(x, k);
      const fill = g.createLinearGradient(0, 48, 0, skyline);
      fill.addColorStop(0, ['#6f8ea3', '#697f8b', '#6e8276', '#577166'][k]);
      fill.addColorStop(1, ['#c4c8c1', '#b3bbba', '#a7ac9d', '#79947f'][k]);
      g.beginPath();
      g.moveTo(0, h);
      for (let i = 0; i <= w; i += 2) g.lineTo(i, y(i));
      g.lineTo(w, h);
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      if (k === 0) continue;
      for (let i = 0; i < 260; i++) {
        const x = rng() * w,
          width = 11 + rng() * 34;
        if (x < 550 || x > w - 600) continue;
        poly(
          rng() > 0.53 ? '#c0a26934' : '#364c5017',
          [x, y(x)],
          [x + width * 0.54, y(x + width * 0.54)],
          [x - width * 0.65, y(x) + 74],
          [x - width * 1.76, y(x) + 95],
        );
      }
      for (let i = 0; i < 3420; i++) {
        const x = rng() * w,
          t = y(x) + 2 + rng() * 44;
        g.fillStyle = rng() > 0.5 ? '#294c4740' : '#485a4238';
        dot(x, t, 0.33 + rng() * 1.73, 0.87 + rng() * 0.7);
        if (k === 3 && rng() < 0.22 && t < skyline - 6) {
          g.fillStyle = rng() > 0.5 ? '#edddc3' : '#c3b394';
          g.fillRect(x, t, 2 + rng() * 4, 1.39);
          g.fillStyle = '#68493e';
          g.fillRect(x - 0.3, t - 1, 3.2, 0.87);
        }
      }
    }
    // The Bay through a gap between buildings to the west.
    for (const x of [0, w]) {
      const d = g.createLinearGradient(0, skyline - 18, 0, skyline + 9);
      d.addColorStop(0, '#9db6bd');
      d.addColorStop(1, '#4b7887');
      g.fillStyle = d;
      g.fillRect(x - 514, skyline - 10, 1028, 31);
      for (let i = 0; i < 92; i++) {
        g.fillStyle = '#f9deb770';
        g.fillRect(x - 490 + rng() * 980, skyline - 9 + rng() * 7, 2 + rng() * 11, 0.79);
      }
    }
    const west = 3911;
    for (let i = 0; i < 49; i++) {
      const x = west + rng() * 76,
        b = 1 + rng() * 4.4,
        height = 6 + rng() * 14;
      g.fillStyle = '#738698';
      g.fillRect(x, skyline - 9 - height, b, height);
    }
    poly('#8096a8', [west + 29, skyline - 9], [west + 33, skyline - 40], [west + 36, skyline - 9]);
    for (let x = 0; x < w;) {
      const y = skyline - 2 - rng() * 10;
      const b = 4 + rng() * 12;
      g.fillStyle = rng() > 0.64 ? '#828581' : '#6c7879';
      g.fillRect(x, y, b, h - y);
      if (x > 800 && x < 3130) {
        poly('#825343', [x - 1, y], [x + b * 0.43, y - 3], [x + b + 1, y]);
        g.fillStyle = '#b4a28b';
        g.fillRect(x, y, b, 3.85);
      }
      x += b;
    }
    // The clock tower, just east of the northward view along Telegraph.
    const x = w * 0.269;
    g.fillStyle = '#dad4b4';
    g.fillRect(x - 3.9, skyline - 63, 7.8, 64);
    g.fillStyle = '#90969a';
    g.fillRect(x - 3.9, skyline - 62, 2.3, 62);
    g.fillStyle = '#d5cbb5';
    g.fillRect(x - 4.85, skyline - 64, 9.7, 1.8);
    poly('#536f81', [x - 4.7, skyline - 64], [x, skyline - 79], [x + 4.7, skyline - 64]);
    g.fillStyle = '#304052';
    for (let i = -1; i <= 1; i++) g.fillRect(x + i * 2 - 0.25, skyline - 60, 1.14, 6.3);
    dot(x + 0.7, skyline - 48, 2.6);
    g.fillStyle = '#fff1c8';
    dot(x + 0.7, skyline - 48, 2);
    for (let i = 0; i < 1390; i++) {
      const x = rng() * w,
        y = skyline + 3 - rng() * 10;
      g.fillStyle = rng() < 0.5 ? '#354f4c' : '#3b5850';
      dot(x, y, 1 + rng() * 3, 0.9);
      if (rng() < 0.064) dot(x, y - 3, 1.3, 4);
    }
  });
  texture.wrapT = T.ClampToEdgeWrapping;
  return texture;
}
// Weatherboard houses, apartments and scattered rooftop machinery. Use one
// instanced draw per material for the blocks beyond the campus boundary.
export function neighbourhood(target = scene, drawBlocks = null) {
  const random = generator(415953),
    pick = (list) => list[Math.floor(random() * list.length)];
  function facade(style) {
    return canvasTex(768, 512, (c, w, h) => {
      c.fillStyle = style ? '#e4d9c8' : '#fff8e6';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += style ? 8 : 12) {
        c.fillStyle = style ? '#48332a32' : '#3c352f1a';
        c.fillRect(0, y, w, 1.4);
        if (style) for (let x = y % 16 ? 7 : 0; x < w; x += 18) c.fillRect(x, y, 1, 8);
      }
      for (let y = 0; y < h; y += 128) {
        c.fillStyle = '#3a292a5c';
        c.fillRect(0, y, w, 3);
        c.fillStyle = '#fdfae9';
        c.fillRect(0, y + 2, w, 6);
        const cols = style ? 7 : 6;
        for (let i = 0; i < cols; i++) {
          const x = ((i + 0.5) * w) / cols;
          const width = style ? 51 : i % 3 === 1 ? 74 : 48;
          c.fillStyle = '#372a27aa';
          c.fillRect(x - width * 0.5 - 7, y + 23, width + 14, 88);
          c.fillStyle = style ? '#eee5d5' : '#fffde9';
          c.fillRect(x - width * 0.5 - 5, y + 23, width + 10, 84);
          c.fillStyle = pick(['#485063', '#343e51', '#786a58', '#2d3541']);
          c.fillRect(x - width * 0.5, y + 28, width, 72);
          c.fillStyle = '#98c3d448';
          c.fillRect(x - width * 0.5, y + 28, width, 31);
          if (random() < 0.64) {
            c.fillStyle = pick(['#e4dbbf', '#a79c85', '#d3bd91']);
            c.fillRect(x - width * 0.5, y + 28, width, random() * 59);
          }
          c.fillStyle = '#fff2d4';
          c.fillRect(x - width * 0.5, y + 60, width, 3);
          for (let j = 1; j < (style ? 2 : 3); j++)
            c.fillRect(x - width * 0.5 + (width * j) / (style ? 2 : 3), y + 28, 3, 72);
          c.fillStyle = '#342f32';
          c.fillRect(x - width * 0.5 - 8, y + 105, width + 16, 4);
        }
      }
      c.fillStyle = '#523b37';
      c.fillRect(0, 0, w, 12);
      c.fillStyle = '#f2e3c9';
      c.fillRect(0, 5, w, 4);
    });
  }
  // Fine leaf clusters on irregular crossed silhouettes keep the crowns
  // readable from the gym windows, even on the light graphics setting.
  function leaves() {
    return canvasTex(512, 640, (c) => {
      const twig = (x, y, len, a, n) => {
        const u = x + len * Math.sin(a),
          v = y - len * Math.cos(a);
        c.strokeStyle = n > 3 ? '#8c7767' : '#625941';
        c.lineWidth = 0.65 + n * n * 0.51;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo((x + u) * 0.5 + len * 0.088, (y + v) * 0.5, u, v);
        c.stroke();
        if (n > 0) {
          const l = 0.59 + random() * 0.13;
          twig(u, v, len * l, a * 0.6 + 0.22 + random() * 0.75, n - 1);
          twig(u, v, len * (1.24 - l), a * 0.5 - 0.24 - random() * 0.59, n - 1);
          if (n === 2 || n === 4 || n === 5) twig(u, v, len * 0.68, a * 0.41 - 0.21 + random() * 0.42, n - 1);
        } else
          for (let i = 0; i < 7; i++) {
            const cx = u + (random() - 0.5) * 49,
              cy = v + (random() - 0.5) * 45;
            if (cx > 489 || cx < 23 || cy < 20) continue;
            c.fillStyle = pick(['#374735', '#58663d', '#485944', '#70805b', '#88945a']);
            c.beginPath();
            c.ellipse(cx, cy, 9 + random() * 9, 9 + random() * 9, random() * 4, 0, 2 * PI);
            c.fill();
            for (let k = 0; k < 10; k++) {
              c.fillStyle = pick(['#263c36', '#9eab65', '#57734b', '#829150']);
              c.beginPath();
              c.ellipse(
                cx + random() * 34 - 17,
                cy + random() * 32 - 18,
                2 + random() * 2,
                4 + random() * 3,
                random() * 4,
                0,
                2 * PI,
              );
              c.fill();
            }
          }
      };
      twig(263, 642, 207, -0.066, 6);
      twig(248, 535, 128, -0.74, 5);
      twig(251, 562, 144, 0.82, 5);
    });
  }
  const p = new T.Object3D(),
    shade = new T.Color();
  const draw = (geo, opts = {}) => {
    const list = [];
    const put = (x, y, z, w, h, d, tint, yaw = 0, roll = 0) => {
      p.position.set(x, y, z);
      p.scale.set(w, h, d);
      p.rotation.set(0, yaw, roll, 'YXZ');
      p.updateMatrix();
      list.push([p.matrix.clone(), tint]);
    };
    render.push(() => {
      if (!list.length) return;
      const inst = new T.InstancedMesh(geo, new T.MeshLambertMaterial(opts), list.length);
      list.forEach(([m, tint], i) => {
        inst.setMatrixAt(i, m);
        inst.setColorAt(i, shade.set(tint));
      });
      inst.matrixAutoUpdate = false;
      inst.name = 'Stuart Street';
      target.add(inst);
    });
    return put;
  };
  const render = [];
  const cube = new T.BoxGeometry(1, 1, 1);
  const block = draw(cube);
  const siding = [0, 1].map((i) => draw(cube, { map: facade(i) }));
  const crowns = draw(new T.PlaneGeometry(1, 1), { map: leaves(), alphaTest: 0.45, side: T.DoubleSide });
  const hip = draw(new T.ConeGeometry(0.707, 1, 4, 1, false, PI / 4));
  const tones = [0xeae6d7, 0xe6d9bf, 0xf4d598, 0xdaaa87, 0xb7654d, 0xb5c1bd, 0xf2f0e6, 0x989d8e, 0xb8c5cd];
  function house(x, z, w, d, floors, tilt = 0) {
    const y = floors * 2.72;
    const style = floors > 3 || random() < 0.22 ? 1 : 0;
    siding[style](x, y * 0.5 - 0.09, z, w, y + 0.14, d, pick(tones), tilt);
    const top = style ? 0x5e5b59 : pick([0x8f5845, 0x69554e, 0x4f4945, 0x635454]);
    block(x, y + 0.135, z, w + 0.84, 0.298, d + 0.86, top, tilt);
    const flat = style || random() < 0.25;
    if (!flat) {
      const h = 1.4 + 1.57 * random();
      hip(x, y + h * 0.5 + 0.272, z, w + 0.85, h, d + 0.88, top, tilt);
      block(x + w * 0.27, y + 1.08, z, 0.562, 2.79, 0.759, 0x8a5241);
    } else {
      for (let j = 0; j < 4; j++) {
        const dx = (random() - 0.5) * w * 0.72,
          dz = (random() - 0.5) * d * 0.56;
        block(x + dx, y + 0.69, z + dz, 1.1 + random(), 0.9, 1.01 + random(), 0xbebeb0);
        block(x + dx, y + 1.174, z + dz, 0.853, 0.11, 0.72, 0x534846);
      }
    }
  }
  const tree = (x, z, h, sw = 1) => {
    const a = 0.227 + random() * 1.1;
    const w = sw * h * (0.631 + random() * 0.31);
    const c = pick([0xb9e5d8, 0xe6fa89, 0x8dcadf, 0xe8db79, 0xa2c8b3]);
    crowns(x, h * 0.5 - 0.04, z, w, h, 1, c, a);
    crowns(x, h * 0.483 - 0.04, z, w * 0.966, h * 0.97, 1, c, a + PI * 0.478);
  };
  const tire = draw(new T.CylinderGeometry(0.5, 0.5, 1, 10));
  const asphalt = 0x4e5151;
  if (drawBlocks) {
    drawBlocks({ house, tree, car, block, random, pick });
    for (const build of render) build();
    return;
  }
  // West of Cantor, north of Eigenspace, then along Stuart and Telegraph.
  for (let z = -46; z <= 89; z += 14.8) {
    house(-54, z, 12 + random() * 6, 12.4, 2 + Math.floor(random() * 3));
    if (z < -6 || (z > 7 && z < 23) || z > 52) house(-35, z, 12.4, 10, 2 + Math.floor(random() * 2));
    tree(-44, z + 3.66, 8 + random() * 9);
  }
  for (let x = -33; x < 56; x += 14) {
    if (x > -22 && x < 24) house(x, -35, 12.9, 14.2, 3 + Math.floor(random() * 3));
    if (x < -9 || x > 10) house(x, 72, 12.9, 14.2, 2 + Math.floor(random() * 2));
    tree(x - 5, -25, 9.6 + 9 * random());
    tree(x + 3, 64.3, 9 + 6 * random());
  }
  for (let z = -40; z <= 49; z += 16) {
    const x = 67 - 0.27 * (z - 7);
    if (!(z > 17 && z < 31)) house(x, z, 13.33, 14.96, 2 + Math.floor(random() * 3), -0.2637);
    tree(x - 9.43, z, 10 + random() * 9);
  }
  for (let i = 0; i < 30; i++) {
    const z = -27 + random() * 77;
    tree(-28.7 - random() * 4.42, z, 5 + random() * 9, 0.6 + random() * 0.55);
    if (i % 2 === 0) tree(35.9 - 0.27 * (z - 7), z, 7 + random() * 7.7, 0.68 + random() * 0.58);
    if (i % 2 === 1) tree(-52 + random() * 76, 49.63, 5 + random() * 8.5);
  }
  for (const [x, z, h, w] of [
    [-37, 10, 21, 0.69],
    [-38, 18, 18, 0.57],
    [-28, 41, 16, 0.65],
    [-9, -26, 18, 0.65],
    [15, 67, 17, 0.63],
    [24, -14, 14, 0.57],
    [23, -5, 10, 0.61],
    [41, -12, 18, 0.63],
    [2, -20, 15, 0.56],
  ])
    tree(x, z, h, w);
  // Painted curbs, utility poles and the broken centre line of the avenue.
  const ochre = 0xeab455;
  for (let k = -12; k < 17; k++) {
    const z = k * 5,
      x = 46.5 - 0.27 * (z - 7);
    if (z > 47 && z < 67) continue;
    block(x, 0.012, z, 0.121, 0.009, 3.6, ochre, -0.2637);
    block(x - 0.246, 0.012, z, 0.121, 0.009, 3.6, ochre, -0.2637);
  }
  for (let i = -16; i < 18; i++)
    if (i * 5 < 24 || i * 5 > 43) block(i * 5, 0.012, 56.25, 2.11, 0.009, 0.102, ochre);
  for (let i = -4; i <= 4; i++) {
    block(25 + i * 1.27, 0.014, 56.35, 0.531, 0.014, 9.2, 0xf5e8cc);
  }

  function car(x, z, a) {
    const color = pick([0x374956, 0xe6ddbd, 0x912f27, 0x294f4b, 0xe9e6dc, 0x404145, 0x44617e, 0x978d77, 0x292631]);
    const taxi = random() > 0.78;
    const part = (X, Y, Z, w, h, d, color) =>
      block(x + cos(a) * X + sin(a) * Z, Y, z + cos(a) * Z - sin(a) * X, w, h, d, color, a);
    part(0, 0.016, 0, 1.9, 0.032, 4.09, asphalt);
    part(0, 0.61, 0, 1.887, 0.701, 4.26, color);
    part(0, 0.68, 0, 1.917, 0.051, 4.29, 0xc0c2b9);
    part(0, 1.18, -0.134, 1.68, 0.52, taxi ? 2.65 : 2.234, 0x233446);
    part(0, 1.45, -0.134, 1.7, 0.102, taxi ? 2.722 : 2.268, color);
    for (const s of [-1, 1]) {
      part(s * 0.839, 1.18, 0, 0.049, 0.49, 0.074, color);
      part(s * 0.67, 0.833, 2.139, 0.421, 0.158, 0.057, 0xe6e4bd);
      part(s * 0.67, 0.833, -2.139, 0.36, 0.152, 0.057, 0xae3924);
      for (const d of [-1, 1]) {
        const u = 0.9 * s,
          v = 1.347 * d;
        tire(
          x + cos(a) * u + sin(a) * v,
          0.334,
          z + cos(a) * v - sin(a) * u,
          0.673,
          0.181,
          0.673,
          0x1f1d1d,
          a,
          PI * 0.5,
        );
      }
    }
  }
  for (const z of [-30, -19, -11, 4.2, 11.94, 24.77, 30.03, 39.6, 42.2]) {
    const right = z === 4.2 || z === -30 || z === 42.2 || z === 11.94;
    car(46.5 - 0.27 * (z - 7) + (right ? 6.32 : -6.32), z, right ? PI - 0.2637 : -0.2637);
  }
  for (const x of [-48, -27, -21, -14.3, -3.2, 8, 15.3]) {
    car(x, x < 0 ? 51.98 : 60.62, x < 0 ? -PI / 2 : PI / 2);
  }
  for (const x of [-31, -5, 18]) {
    block(x, 4.74, 49.74, 0.144, 9.5, 0.169, 0x654936);
    block(x, 9.072, 49.74, 1.54, 0.122, 0.102, 0x7e6753);
  }
  for (const x of [-31, -5]) {
    const len = x === -31 ? 26 : 23;
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6,
        y = 9.1 - 1.143 * 4 * t * (1 - t);
      block(x + t * len, y, 49.736, len / 6 + 0.093, 0.024, 0.024, 0x2d3438, 0, (4.572 * (2 * t - 1)) / len);
    }
  }
  for (const build of render) build();
}

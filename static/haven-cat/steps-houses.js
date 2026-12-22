// Shingle houses along the public path. Dimensions here also drive the
// painted survey. The wash house, both refuges and the observatory have
// continuous interiors. The resident cottages have a full porch and crawl.
import { homes } from './steps-chart.js';
import { T, box, flat, mat, at, mesh, panel, cyl, turned, rod, canvasTex, random, arc } from './steps-kit.js';
import { pitchRoof } from './shapes.js';
const { hypot, atan2, PI } = Math;

function panes(dice) {
  const map = canvasTex(384, 384, (c, w, h) => {
    const glow = c.createLinearGradient(0, 0, 0, h);
    glow.addColorStop(0, '#a07f48');
    glow.addColorStop(0.26, '#ffdf90');
    glow.addColorStop(1, '#b97736');
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 65; j++) {
      const x = dice() * w;
      c.fillStyle = 'rgba(128,41,7,.06)';
      c.fillRect(x, 0, 1 + dice() * 11, h);
    }
    for (let j = 0; j < 370; j++) {
      const x = dice() * w,
        y = dice() * h;
      c.fillStyle = 'rgba(255,255,246,.29)';
      c.fillRect(x, y, 0.85 + dice(), dice() * 27 + 1);
    }
  });
  return new T.MeshStandardMaterial({
    map,
    roughness: 0.23,
    emissiveMap: map,
    emissive: 0xffebbb,
    emissiveIntensity: 0.72,
  });
}
function windowFrame(b, x, y, z, w, h, mullion, yaw, glass) {
  const p = at(x, y, z, yaw, b.g);
  const outside = !glass;
  const opaque = mat('stucco', 0xf8e6b9);
  if (glass) box(p, w, h, 0.03, glass, 0, 0, 0);
  const d = outside ? 0.034 : 0.079;
  for (const k of [-1, 1]) {
    box(p, 0.074, h + 0.151, d + 0.032, mullion, k * (w / 2 + 0.023), -0.074, 0.01);
    box(p, w + 0.17, 0.074, d + 0.042, mullion, 0, k < 0 ? -0.073 : h, 0.01);
    box(p, 0.03, h + 0.032, d + 0.086, opaque, k * (w / 2 - 0.017), -0.016, 0.01);
  }
  for (let i = 0; i < 3; i++)
    box(p, 0.034, i === 1 ? h : h * 0.292, d, mullion, (i - 1) * w * 0.25, i === 1 ? 0 : h * 0.708, 0.022);
  box(p, w, 0.045, d, mullion, 0, h * 0.682, 0.023);
  box(p, w + 0.21, 0.093, 0.185, mullion, 0, -0.121, 0.045);
  box(p, w + 0.223, 0.018, 0.208, opaque, 0, -0.045, 0.048);
}
function triangle(g, x, y, z, w, h, m) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute([-w / 2, 0, 0, w / 2, 0, 0, 0, h, 0], 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, w * 0.41, 0, w * 0.205, h * 0.467], 2));
  geo.computeVertexNormals();
  return mesh(g, geo, m, x, y, z);
}
function gable(b, h, k, materials) {
  const { g, hit, iron, brass } = b;
  const { x, y, z, w, d, back, front } = h;
  const { base, edge, slate, glass, sky } = materials;
  const top = y + h.h,
    rise = k,
    pitch = atan2(rise, w * 0.5),
    len = hypot(rise, w * 0.5),
    v = top + rise;
  const extra = 0.399,
    over = 0.41;
  b.cover(h.a - extra, back - over, h.b + extra, front + over, v);
  if (h.key !== 'attic' && !sky) {
    pitchRoof(hit(x, z, w + extra * 2, d + 2 * over, top - 0.184, v + 0.13), top - 0.195, false);
  } else {
    for (let i = -1; i <= 1; i += 2) {
      for (let n = 0; n < 12; n++) {
        const t = (n + 0.5) / 12;
        const a = (w * 0.5 + extra) * i * t;
        const yy = v - (rise + 0.212) * t;
        hit(x + a, z, (w * 0.5 + extra) / 12 + 0.006, d + over * 2, yy - 0.199, yy + 0.134);
      }
    }
  }
  for (const s of [-1, 1]) {
    const xx = x + s * (w * 0.5 + extra) * 0.5;
    const plate = box(g, len + 0.535, 0.146, d + over * 2, slate, xx, v - (rise + 0.267) * 0.5 - 0.072, z, 1.288);
    plate.rotation.z = -s * pitch;
    if (sky) plate.castShadow = false;
    const z1 = z + (d * 0.5 + over) * s;
    const frontPanel = triangle(g, x, top, z + d * 0.5 * s, w, rise, base);
    if (s < 0) frontPanel.rotation.y = PI;
    if (h.key === 'attic' || sky) hit(x, z + d * 0.5 * s, w, 0.123, top, v);
    const eave = top - 0.28;
    box(g, 0.14, 0.156, d + over * 2 + 0.102, edge, x + (w * 0.5 + extra - 0.014) * s, eave, z);
    box(g, 0.12, 0.09, d + over * 2 + 0.146, iron, x + (w * 0.5 + extra + 0.092) * s, eave - 0.064, z);
    for (const f of [-1, 1]) {
      const roofX = x + f * (w * 0.5 + extra + 0.009);
      const beam = (depth, radius, m, offset) =>
        rod(g, [x, v + offset, z1 + depth], [roofX, eave + 0.061 + offset, z1 + depth], radius, m, true);
      beam(0.046, 0.101, edge, -0.034);
      beam(0.097, 0.026, brass, 0.043);
      rod(g, [x + f * w * 0.273, top - 0.098, z1 - 0.064], [x, v - 0.172, z1 - 0.064], 0.067, edge, true);
    }
    box(g, w + 0.028, 0.136, 0.131, edge, x, top - 0.055, z + d * s * 0.5);
    if (!sky) {
      for (let m = -2; m <= 2; m++) {
        const u = x + m * w * 0.181;
        const h = rise * (1 - Math.abs(m) * 0.36);
        box(g, 0.098, h, 0.089, edge, u, top, z + d * s * 0.5);
      }
      if (s > 0) {
        const rw = 0.99;
        windowFrame(b, x, top + 0.271, front + 0.021, rw, 0.72, edge, 0, glass);
        for (const t of [-1, 1]) box(g, 0.134, 0.294, 0.68, edge, x + t * w * 0.374, top - 0.247, front + 0.181);
      }
    }
  }
  box(g, 0.149, 0.136, d + over * 2 + 0.126, edge, x, v - 0.044, z);
  if (!sky) {
    const u = h.b - 0.86,
      k = back + 0.913;
    box(g, 0.63, 1.82, 0.763, mat('brick', 0xb28666), u, top + 0.08, k);
    box(g, 0.749, 0.113, 0.868, edge, u, top + 1.863, k);
    box(g, 0.712, 0.138, 0.842, mat('concrete', 0xb6957b), u, top + 1.938, k);
    cyl(g, 0.124, 0.129, 0.306, mat('brick', 0xe5a563), u, top + 2.032, k, 9);
  }
}
function posts(b, h, y, depth, edge, front, wood) {
  const { wall, g, tiles, iron, brass } = b;
  const z = front + depth - 0.112;
  for (const d of [-1, 1]) {
    const x = h.x + d * (h.w * 0.5 - 0.323);
    wall(x, y, z, 0.374, 0.716, 0.374, b.rock);
    box(g, 0.445, 0.115, 0.445, tiles, x, y + 0.696, z);
    const post = cyl(g, 0.118, 0.191, 1.487, edge, x, y + 0.793, z, 4);
    post.rotation.y = PI * 0.25;
    b.hit(x, z, 0.245, 0.245, y + 0.81, y + 2.28);
    box(g, 0.311, 0.151, 0.334, edge, x, y + 2.206, z);
    rod(g, [x, y + 1.752, z], [x - 0.59 * d, y + 2.375, z], 0.058, edge, true);
    rod(g, [x, y + 1.831, z], [x, y + 2.322, z - 0.478], 0.047, edge, true);
    box(g, 0.137, 0.168, 0.148, brass, x, y + 1.119, z + 0.127);
    box(g, 0.146, 0.196, 0.138, b.light, x, y + 1.27, z + 0.125);
    box(g, 0.229, 0.065, 0.199, iron, x, y + 1.466, z + 0.126);
    b.glow(x - d * 0.23, y + 1.303, z + 0.22, 2.18, 3.89);
  }
  box(g, h.w + 0.271, 0.156, 0.182, edge, h.x, y + 2.25, z);
  const canopy = box(g, h.w + 0.53, 0.136, depth + 0.369, wood, h.x, y + 2.441, front + depth * 0.518);
  canopy.rotation.x = 0.174;
  b.cover(h.a - 0.211, front, h.b + 0.211, z + 0.289, y + 2.53);
  b.hit(h.x, front + depth * 0.5, h.w + 0.48, depth + 0.386, y + 2.243, y + 2.786);
  for (let i = 0; i < 9; i++) {
    const u = h.x + ((i - 4) * (h.w + 0.221)) / 8;
    box(g, 0.085, 0.132, depth + 0.36, edge, u, y + 2.355, front + depth * 0.509).rotation.x = 0.174;
  }
}
function veranda(b, h, paint, lit, edge, planks) {
  const { wall, g } = b;
  const x = h.x,
    y = h.y,
    z = h.front;
  const deck = h.key === 'ivy' ? 0.317 : 0.382,
    depth = h.key === 'ivy' ? 1.218 : 1.278;
  const trim = mat('stucco', 0xf1e3ba);
  // Enough headroom underneath for a rat and a litter, even where
  // the cats have to go around by the two pairs of front steps.
  wall(x, y + deck - 0.082, z + depth * 0.5, h.w + 0.11, 0.082, depth, planks, { path: true, dry: true });
  for (const d of [-1, 1]) {
    const u = x + d * (h.w * 0.5 - 0.919);
    wall(u, y, z + depth * 0.5, 0.097, deck - 0.039, depth, edge, { grate: true });
    box(g, h.w * 0.5 - 0.98, 0.132, 0.08, edge, x + (h.w * 0.25 + 0.51) * d, y + deck - 0.137, z + depth);
    box(g, h.w * 0.5 - 0.98, 0.074, 0.078, edge, x + (h.w * 0.25 + 0.51) * d, y + deck + 0.811, z + depth - 0.048);
    const n = Math.floor((h.w * 0.5 - 0.98) / 0.197);
    for (let i = 0; i < n; i++) {
      box(g, 0.037, 0.883, 0.037, trim, x + d * (1.092 + i * 0.197), y + deck, z + depth - 0.052);
    }
    b.hit(x + (h.w * 0.25 + 0.51) * d, z + depth - 0.048, h.w * 0.5 - 0.98, 0.09, y + deck, y + deck + 0.884);
    b.hit(u, z + depth, 0.46, 0.14, y, y + deck);
    b.spot(u, y, z + depth * 0.93, 2.29, 1.01);
  }
  for (let i = 0; i < 3; i++) {
    const zz = z + depth + 0.137 + 0.241 * i;
    wall(x, y, zz, 1.912, ((3 - i) * deck) / 3, 0.25, planks, { path: true });
  }
  posts(b, h, y + deck, depth, edge, z, paint);
  const door = mat('cedar', h.key === 'view' ? 0x506467 : 0x843429);
  box(g, 1.342, 2.126, 0.169, edge, x, y + deck, z + 0.026);
  box(g, 1.136, 2.046, 0.11, door, x, y + deck, z + 0.082);
  for (const t of [-1, 1]) {
    box(g, 0.421, 0.744, 0.094, paint, x + 0.262 * t, y + deck + 0.112, z + 0.106);
    box(g, 0.415, 0.784, 0.091, lit, x + 0.254 * t, y + deck + 1.07, z + 0.106);
  }
  cyl(g, 0.052, 0.041, 0.106, b.brass, x + 0.47, y + deck + 0.884, z + 0.169).rotation.x = PI / 2;
  panel(g, x, y + deck + 1.001, z + 0.181, 0.415, 0.171, h.key === 'ivy' ? 'N° 22' : 'N° 41');
  for (const d of [-1, 1]) {
    const p = x + d * h.w * 0.29;
    windowFrame(b, p, y + deck + 0.716, z + 0.064, h.w * 0.22, 1.214, edge, 0, lit);
    for (let i = 0; i < 2; i++) {
      const k = at(p + (i ? 1 : -1) * h.w * 0.144, y + deck + 0.585, z + 0.121, 0, g);
      box(k, 0.286, 1.4, 0.065, door, 0, 0, 0);
      for (let n = 0; n < 11; n++) box(k, 0.27, 0.048, 0.037, edge, 0, 0.093 + n * 0.118, 0.041);
    }
  }
  for (const t of [-1, 1])
    for (const v of [-1, 1])
      windowFrame(
        b,
        x + t * (h.w * 0.5 + 0.024),
        y + 0.994,
        h.z + v * h.d * 0.237,
        h.d * 0.224,
        1.23,
        edge,
        t * PI * 0.5,
        lit,
      );
}
function mainDoor(b, h, y, edge, ajar, glass) {
  const { x, front: z } = h;

  if (h.key === 'wash') {
    b.live(
      (o) => {
        const pine = mat('cedar', 0x568780, { rough: 0.46 });
        box(o, 1.613, 2.216, 0.105, pine, x, y, z);
        box(o, 1.341, 0.926, 0.022, mat('deck', 0x416766), x, y + 0.199, z + 0.062);
        box(o, 1.29, 0.773, 0.03, glass, x, y + 1.322, z + 0.05);
        for (const d of [-1, 0, 1]) box(o, 0.061, 0.781, 0.072, pine, x + d * 0.348, y + 1.322, z + 0.044);
        box(o, 1.671, 0.089, 0.104, b.dark, x, y + 0.25, z + 0.142);
        box(o, 0.092, 0.163, 0.064, b.brass, x + 0.613, y + 0.206, z + 0.218);
        b.hit(x, z, 1.631, 0.137, y, y + 2.24, { door: true });
      },
      (s) => !s.wash,
      'wash',
    );
  }
  if (ajar)
    for (const d of [-1, 1]) {
      const door = at(x + d * 0.766, y, z - 0.112, d * PI * 0.5, b.g);
      box(door, 0.705, 2.164, 0.093, edge, 0.383 * d, 0, 0);
      box(door, 0.533, 1.016, 0.022, glass, 0.387 * d, 0.951, -0.052);
      box(door, 0.533, 0.599, 0.031, b.dark, 0.387 * d, 0.128, -0.058);
      b.hit(x + d * 0.769, z - 0.461, 0.097, 0.805, y, y + 2.177);
    }
  for (const d of [-1, 1]) box(b.g, 0.15, 2.297, 0.281, edge, x + d * 0.844, y, z);
  box(b.g, 1.84, 0.166, 0.27, edge, x, y + 2.178, z);
  const title = h.title.toUpperCase();
  panel(b.g, x, y + 2.397, z + 0.119, 2.156, 0.31, title, '', '#f5e4b9', '#184b45');
}
function openHome(b, h, pa, edge, sill, lamp, crystal, sky, doorY) {
  const { g, wall, rock, iron } = b;
  const { x, w, a, b: v, back, front, z, d, y } = h;
  const ht = y + h.h,
    material = sky ? iron : pa;
  const floor = doorY - y;
  wall(
    x,
    y - 0.043,
    z,
    w + 0.15,
    floor + 0.043,
    d + 0.163,
    mat(sky ? 'stone' : 'deck', sky ? 0xc6c6a9 : 0xbd8966),
    { path: true },
  );
  function border(u, k, len, alongX, lo, hi, m = material, thickness = 0.16) {
    const piece = wall(u, lo, k, alongX ? len : thickness, hi - lo, alongX ? thickness : len, m);
    return piece;
  }
  function lightWall(u, k, len, alongX, sign, hasPost = true) {
    const s = sky ? 0.369 : 0.829,
      e = sky ? 2.634 : 2.195;
    border(u, k, len, alongX, y, y + s, material);
    border(u, k, len, alongX, y + s, y + e, crystal, 0.038);
    border(u, k, len, alongX, y + e, ht, material);
    const widths = sky ? 2 : 1;
    for (let i = 0; i < widths; i++) {
      const offs = ((i + 0.5) / widths - 0.5) * len;
      windowFrame(
        b,
        u + (alongX ? offs : 0),
        y + s,
        k + (alongX ? 0 : offs),
        len / widths - 0.098,
        e - s,
        edge,
        alongX ? (sign < 0 ? PI : 0) : (sign * PI) / 2,
      );
    }
    if (hasPost)
      for (const q of [-1, 1]) {
        const cx = u + (alongX ? len * 0.5 * q : 0),
          cz = k + (alongX ? 0 : len * 0.5 * q);
        box(g, 0.184, h.h, 0.186, edge, cx, y, cz);
      }
  }

  for (const sign of [-1, 1]) {
    const u = x + sign * (w * 0.25 + 0.405),
      span = w * 0.5 - 0.81;
    const sz = span * 0.75;
    lightWall(u, front, sz, true, 1);
    for (const d of [-1, 1]) border(u + d * (span + sz) * 0.25, front, (span - sz) * 0.5, true, y, ht);
    if (h.key === 'wash' && sign === 1) {
      // At the corner by the tubs a return chute continues under the floor.
      const L = back + 1.01;
      border(v, (back + L - 0.232) / 2, L - 0.232 - back, false, y, ht);
      border(v, L, 0.464, false, doorY + 0.188, ht);
      border(v, (L + 0.232 + front) / 2, front - L - 0.232, false, y, ht);
      box(g, 0.224, 0.045, 0.594, edge, v, y + 0.291, L);
      for (const d of [-1, 1]) box(g, 0.212, 0.284, 0.044, edge, v, y, L + d * 0.243);
    } else {
      const side = u < x ? a : v,
        n = (d - 0.135) / 2;
      for (const t of [-1, 1]) {
        const ctr = z + (t * n) / 2;
        lightWall(side, ctr, sky ? n : n * 0.68, false, sign);
        if (!sky) for (const j of [-1, 1]) border(side, ctr + j * n * 0.42, n * 0.16, false, y, ht);
      }
    }
  }
  if (sky) {
    for (const d of [-1, 1]) lightWall(x + d * w * 0.249, back, w * 0.502, true, -1);
  } else {
    border(x, back, w, true, y, ht);
    for (let j = -2; j <= 2; j++) box(g, 0.131, h.h, 0.128, edge, x + j * w * 0.242, y, back + 0.068);
  }
  border(x, front, 1.62, true, doorY + 2.197, ht);
  mainDoor(b, h, doorY, edge, h.key === 'hall', lamp);
  for (const d of [-1, 1]) {
    const yy = doorY + 0.086;
    box(g, 0.261, h.h, 0.287, edge, x + d * (w * 0.5 - 0.057), y, front);
    box(g, 0.275, 0.378, 0.276, rock, x + d * (w * 0.5 - 0.057), yy, front + 0.037);
    b.glow(x + d * w * 0.221, doorY + 1.61, z + 0.11, 4.36, 6.1);
  }
  // Deep rolled lintels and ceiling beams cast thin bands of shelter.
  const wood = mat('cedar', 0x8b5736);
  if (!sky && h.key !== 'attic') {
    box(g, w, 0.063, d, sill, x, ht - 0.051, z);
    for (const q of [-1, 0, 1]) box(g, w, 0.148, 0.163, wood, x, ht - 0.168, z + d * 0.32 * q);
  }
  if (!sky)
    for (let j = -1; j <= 1; j += 2) {
      const u = x + j * w * 0.22,
        yy = doorY + 2.291;
      rod(g, [u, yy, z], [u, ht, z], 0.011, iron);
      turned(
        g,
        u,
        yy,
        z,
        [
          [0, 0],
          [0.205, 0],
          [0.186, 0.092],
          [0.099, 0.122],
          [0.078, 0.201],
          [0, 0.212],
        ],
        iron,
      );
      cyl(g, 0.104, 0.127, 0.136, b.light, u, yy - 0.073, z, 11);
    }
  b.glow(x, doorY + 1.886, front + 0.28, 3.6, 5.42);
}
export function houses(b) {
  const dice = random(690581);
  const amber = panes(dice);
  const lightglass = new T.MeshStandardMaterial({
    color: 0xb6d9d9,
    roughness: 0.232,
    metalness: 0.2,
    transparent: true,
    depthWrite: false,
    opacity: 0.19,
  });
  const roofGlass = lightglass.clone();
  roofGlass.opacity = 0.38;
  for (const h of Object.values(homes)) {
    const { x, y, z, back, front, w, d } = h;
    const sky = h.key === 'glass',
      residence = h.key === 'ivy' || h.key === 'view';
    const base = mat('siding', h.paint, { rough: 0.67 }),
      edge = flat(h.trim, { roughness: 0.615 });
    const attic = h.key === 'attic';
    const shingle = mat('shingle', attic ? 0x463756 : 0x635448, { rough: 0.39 });
    const shelter = h.key === 'hall' || h.key === 'wash';
    const deck = y + (residence ? (h.key === 'ivy' ? 0.317 : 0.382) : 0.086);
    if (residence) {
      b.wall(x, y, z, w, h.h, d, base);
      veranda(b, h, base, amber, edge, mat('cedar', 0xb47a50, { rough: 0.479, rot: true }));
    } else {
      openHome(b, h, base, edge, mat('siding', 0xd0ba8e), amber, lightglass, sky, deck);
      if (shelter) posts(b, h, deck, 1.071, edge, front, shingle);
    }
    box(b.g, h.w + 0.216, 0.104, 0.235, edge, x, y + h.h - 0.159, front);
    for (const s of [-1, 1]) {
      const u = x + s * (w * 0.5 - 0.125);
      cyl(b.g, 0.054, 0.054, h.h - 0.17, b.iron, u, y + 0.078, back - 0.099);
      arc(
        b.g,
        [
          [u, y + 0.206, back - 0.099],
          [u, y + 0.116, back - 0.127],
          [u, y + 0.089, back - 0.302],
        ],
        0.056,
        b.iron,
        6,
      );
      for (const t of [-1, 1])
        box(b.g, 0.211, h.h, 0.213, edge, x + s * (w * 0.5 - 0.024), y, z + t * (d * 0.5 - 0.038));
    }
    gable(b, h, attic ? 2.67 : sky ? 1.549 : 1.946, {
      base,
      edge,
      slate: sky ? roofGlass : shingle,
      glass: amber,
      sky,
    });
    b.spot(x, y, z, w * 1.382, d * 1.54);
  }
}

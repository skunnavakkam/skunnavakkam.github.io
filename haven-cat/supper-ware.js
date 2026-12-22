import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
// The little kitchen shares the house's wood and cloth. Food gets its
// own small set of painted surfaces. No image or asset requests at runtime.
import { THREE as T, flat, mat, canvasTex, box } from './engine.js';
import { at, turned, mesh, cushion, rod } from './details.js';
const { sin, cos, PI } = Math;
export const tau = 2 * PI;

export function kitchenWare() {
  const owned = [];
  const take = (m) => {
    owned.push(m);
    return m;
  };
  let seed = 9876654;
  function dice() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed * 2 ** -32;
  }
  // Speckling has to survive the deliberately soft mipmap at cat height.
  const paint = (color, roughness, method) =>
    take(
      new T.MeshStandardMaterial({
        color,
        roughness,
        map: take(
          canvasTex(192, 192, (pen, w, h) => {
            pen.fillStyle = '#fff';
            pen.fillRect(0, 0, w, h);
            method(pen, w, h);
          }),
        ),
      }),
    );
  function grain(pen, w, h) {
    for (let i = 0; i < 1250; i++) {
      const x = dice() * w,
        y = dice() * h;
      const r = 0.32 + 3.6 * dice() ** 5;
      pen.fillStyle = 'rgba(112,47,20,' + (0.06 + dice() * 0.28) + ')';
      pen.beginPath();
      pen.ellipse(x, y, r * 0.92, r * 0.67, dice() * PI, 0, tau);
      pen.fill();
    }
  }
  function toast(pen, w, h) {
    grain(pen, w, h);
    const wash = pen.createRadialGradient(w * 0.42, h * 0.38, 16, w * 0.5, h * 0.5, w * 0.62);
    wash.addColorStop(0, 'rgba(255,250,204,.53)');
    wash.addColorStop(0.74, 'rgba(244,168,87,.13)');
    wash.addColorStop(1, 'rgba(142,60,12,.76)');
    pen.fillStyle = wash;
    pen.fillRect(0, 0, w, h);
    for (let i = 0; i < 51; i++) {
      const x = dice() * w,
        y = dice() * h;
      pen.fillStyle = 'rgba(77,21,0,.15)';
      pen.beginPath();
      pen.ellipse(x, y, 3.3, 1.4, dice(), 0, tau);
      pen.fill();
    }
  }
  const honey = (pen, w, h) => {
    const z = pen.createLinearGradient(0, 0, 117, 137);
    z.addColorStop(0, '#ac5b38');
    z.addColorStop(0.44, '#fffcba');
    z.addColorStop(1, '#fff4ee');
    pen.fillStyle = z;
    pen.fillRect(0, 0, w, h);
    grain(pen, w, h);
  };
  const check = (pen, w, h) => {
    for (let i = 0; i < 8; i++) {
      pen.fillStyle = 'rgba(141,32,16,.55)';
      pen.fillRect(i * 24, 0, 11, h);
      pen.fillRect(0, i * 24, w, 11);
      pen.fillStyle = 'rgba(107,38,25,.55)';
      pen.fillRect(i * 24 + 6, 0, 1, h);
      pen.fillRect(0, i * 24 + 6, w, 1);
    }
    grain(pen, w, h);
  };
  const glaze = (color) => flat(color, { roughness: 0.284, metalness: 0.054 });
  const metal = (color) => flat(color, { roughness: 0.303, metalness: 0.584 });
  function mist(rgb, alpha) {
    return take(
      canvasTex(96, 96, (pen) => {
        const wash = pen.createRadialGradient(48, 48, 1, 48, 48, 48);
        for (const [n, a] of [
          [0, alpha],
          [0.48, alpha * 0.7],
          [0.78, alpha * 0.24],
          [1, 0],
        ])
          wash.addColorStop(n, 'rgba(' + rgb + ',' + a + ')');
        pen.fillStyle = wash;
        pen.fillRect(0, 0, 96, 96);
      }),
    );
  }
  const m = {
    shadow: take(new T.MeshBasicMaterial({ map: mist('22,12,7', 0.716), transparent: true, depthWrite: false })),
    halo: take(
      new T.SpriteMaterial({
        map: mist('255,211,124', 0.41),
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    ),
    haze: take(new T.SpriteMaterial({ map: mist('255,247,219', 0.175), transparent: true, depthWrite: false })),
    gingham: paint(0xffdfac, 0.86, check),
    oak: mat('oak', 0xb2723c),
    dark: mat('woodtable', 0x743e24),
    grain: mat('woodtable', 0xf5ad60),
    cloth: mat('sail', 0xfff3d3),
    flannel: mat('plaid', 0x426d9b),
    berry: mat('plaid', 0xdd5031),
    foil: metal(0xf7ce71),
    copper: metal(0xc07547),
    silver: metal(0xd1e6ed),
    iron: metal(0x3f3836),
    umber: flat(0x65260f),
    cream: glaze(0xfff1cf),
    teal: glaze(0x146561),
    ink: glaze(0x203945),
    lilac: glaze(0x9672a9),
    red: glaze(0xc13925),
    blue: glaze(0x317699),
    gold: glaze(0xffc451),
    milk: glaze(0xffefbe),
    bright: flat(0xffe5a9, { emissive: 0xffa832, emissiveIntensity: 0.67 }),
    herb: glaze(0x538529),
    mint: flat(0x82be48),
    vein: flat(0xb4db57),
    skin: paint(0xd73326, 0.38, grain),
    pear: paint(0xc6cc46, 0.53, grain),
    jam: glaze(0xaa1734),
    syrup: glaze(0xe79016),
    wine: glaze(0x762345),
    flour: flat(0xfff6ce),
    oat: paint(0xf2c874, 0.74, toast),
    toast: paint(0xe88834, 0.63, toast),
    bark: paint(0xac4817, 0.78, grain),
    cheese: paint(0xffc443, 0.45, honey),
    heel: paint(0xb8571a, 0.67, honey),
    fruit: paint(0xffedba, 0.41, grain),
    crust: paint(0xe89c42, 0.82, grain),
    char: paint(0x4c2417, 0.82, grain),
  };
  return {
    m,
    dispose() {
      for (const item of owned) item.dispose();
    },
  };
}
export function shade(g, m, w, d = w, y = 0.003, x = 0, z = 0) {
  const obj = new T.Mesh(new T.PlaneGeometry(w, d), m.shadow);
  obj.rotation.x = -PI / 2;
  obj.position.set(x, y, z);
  g.add(obj);
  return obj;
}
export function rounded(...args) {
  const obj = cushion(...args);
  obj.userData.borrowed = true;
  return obj;
}
export function bar(...args) {
  const obj = rod(...args);
  obj.userData.borrowed = true;
  return obj;
}
export function orb(g, material, x, y, z, w, h = w, d = w, n = 12) {
  const b = mesh(g, new T.SphereGeometry(1, n, 8), material, x, y, z);
  b.scale.set(w, h, d);
  return b;
}
export function ring(g, material, x, y, z, r, b = 0.004, n = 24) {
  const o = mesh(g, new T.TorusGeometry(r, b, 6, n), material, x, y, z);
  o.rotation.x = PI / 2;
  return o;
}
export function wedge(g, material, x, y, z, r, inner, h, angle, width) {
  const shape = new T.Shape(),
    s = sin,
    c = cos;
  const coords = (r, a) => [s(a) * r, -c(a) * r];
  shape.moveTo(...coords(r, angle - width * 0.5));
  for (let i = 1; i <= 8; i++) shape.lineTo(...coords(r, angle + width * (i / 8 - 0.5)));
  for (let i = 8; i >= 0; i--) shape.lineTo(...coords(inner, angle + width * (i / 8 - 0.5)));
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: h,
    bevelSegments: 1,
    steps: 1,
    bevelThickness: 0.002,
    bevelSize: 0.0017,
  });
  geo.rotateX(-PI / 2);
  for (let i = 0; i < geo.attributes.uv.count; i++) {
    const a = geo.attributes.uv;
    a.setXY(i, 0.5 + a.getX(i) * 1.9, 0.5 + a.getY(i) * 1.9);
  }
  return mesh(g, geo, material, x, y, z);
}
export function napkin(g, m, w = 0.621, d = 0.433, fabric = m.gingham) {
  shade(g, m, w * 1.25, d * 1.45);
  const cloth = box(g, w, 0.006, d, fabric, 0, 0.001, 0, 0.61);
  cloth.rotation.y = 0.054;
  for (const a of [-1, 1])
    for (let i = -2; i <= 2; i++) {
      const z = d * i * 0.17,
        x = a * w * 0.49 + z * 0.05;
      bar(g, [x, 0.005, z - 0.05 * x], [x + a * 0.022, 0.003, z - 0.048 * x + 0.005 * sin(i)], 0.0022, m.cloth);
    }
}
export function plate(g, m, r = 0.194, x = 0, y = 0, z = 0, color = m.cream) {
  const obj = at(x, y, z, 0, g);
  shade(obj, m, r * 2.61, r * 2.43, 0.003);
  turned(
    obj,
    0,
    0,
    0,
    [
      [0, 0.007],
      [r * 0.59, 0.005],
      [r * 0.82, 0.012],
      [r, 0.034],
      [r, 0.043],
      [r * 0.97, 0.044],
      [r * 0.811, 0.033],
      [r * 0.752, 0.022],
      [0, 0.022],
    ],
    color,
    28,
  );
  ring(obj, m.foil, 0, 0.044, 0, r * 0.974, 0.0031);
  ring(obj, color === m.teal ? m.cream : m.teal, 0, 0.034, 0, r * 0.824, 0.0029);
  return at(0, 0.022, 0, 0, obj);
}
export function leaf(g, m, x, y, z, sz = 1, turn = 0, skin = m.herb) {
  const h = at(x, y, z, turn, g);
  h.scale.setScalar(sz);
  const geo = new T.SphereGeometry(1, 9, 6);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const dx = p.getX(i),
      dz = p.getZ(i);
    p.setXYZ(
      i,
      dx * 0.026 * (1 - 0.24 * dz),
      0.0031 * p.getY(i) + 0.026 * dz - 0.014 * Math.abs(dx) + 0.008 * dz * dz,
      dz * 0.058,
    );
  }
  geo.computeVertexNormals();
  mesh(h, geo, skin);
  bar(h, [0, -0.018, -0.058], [0, 0.036, 0.058], 0.0017, m.vein);
  return h;
}
export function apple(g, m, x = 0, y = 0, z = 0, scale = 1, pear = false) {
  const h = at(x, y, z, 0, g);
  h.scale.setScalar(scale);
  const arc = pear
    ? [
        [0, 0.005],
        [0.039, 0.001],
        [0.063, 0.033],
        [0.058, 0.069],
        [0.032, 0.117],
        [0.027, 0.15],
        [0.012, 0.156],
        [0, 0.15],
      ]
    : [
        [0, 0.004],
        [0.034, 0.002],
        [0.058, 0.031],
        [0.068, 0.068],
        [0.063, 0.093],
        [0.048, 0.112],
        [0.027, 0.117],
        [0.011, 0.108],
        [0, 0.103],
      ];
  turned(h, 0, 0, 0, arc, pear ? m.pear : m.skin, 18);
  const top = pear ? 0.148 : 0.106;
  bar(h, [0, top - 0.004, 0], [-0.014, top + 0.046, 0.008], 0.004, m.dark);
  leaf(h, m, 0.017, top + 0.048, 0.001, 0.893, 1.98);
  return h;
}
export function spoon(g, m, x, y, z, scale = 1, yaw = 0.45, wood = false) {
  const a = at(x, y, z, yaw, g),
    skin = wood ? m.grain : m.silver;
  a.scale.setScalar(scale);
  orb(a, skin, 0, 0, 0.069, 0.042, 0.013, 0.061);
  rounded(a, 0, 0.012, -0.053, 0.018, 0.011, 0.179, skin, 0.006);
  rounded(a, 0, 0.016, -0.143, 0.035, 0.014, 0.065, wood ? m.dark : m.teal, 0.007);
  return a;
}
export function scatter(g, m, d = 0.18, y = 0.014, count = 7, seed = 0, crumb = m.oat) {
  for (let i = 0; i < count; i++) {
    const a = i * 1.637 + seed,
      sz = 0.003 + 0.0022 * (1 + sin(i * 1.9));
    rounded(g, d * sin(a), y, d * 0.79 * cos(a), sz * 1.75, sz, sz * 1.46, crumb, 0.002).rotation.y = i;
  }
}
export function handles(g, m, n, len = 0.232, h = 0.048, first = 1) {
  return Array.from({ length: n }, (_, i) => {
    const a = at(0, h, 0, (i * tau) / n, g);
    bar(a, [0, 0, 0.109], [0, 0, len], 0.007, m.silver);
    const grip = rounded(a, 0, 0, len, 0.105, 0.037, 0.051, m.dark, 0.012);
    for (let j = 0; j < first + i; j++)
      bar(
        a,
        [(j - (first + i - 1) / 2) * 0.014, 0.019, len - 0.01],
        [(j - (first + i - 1) / 2) * 0.014, 0.019, len + 0.01],
        0.002,
        m.cream,
      );
    return grip;
  });
}
export function smoke(g, m, x = 0, y = 0.169, z = 0, r = 0.11) {
  const steam = Array.from({ length: 5 }, () => {
    const s = new T.Sprite(m.haze);
    g.add(s);
    return s;
  });
  return (t, amount = 1) => {
    for (let j = 0; j < steam.length; j++) {
      const w = steam[j],
        u = (t * 0.79 + j * 0.2) % 1,
        f = sin(PI * u);
      w.visible = amount > 0.04;
      w.position.set(
        x + sin(j * 83) * r * 0.67 + cos(t * 3 + u * 1.34) * 0.029,
        y + u * r * 2.5,
        z + 0.048 * sin(j * 11 + t),
      );
      w.scale.setScalar(r * (0.42 + u * 1.37) * f * amount);
    }
  };
}
// Furniture is reused across turns. Bake its stationary trim once per
// scene so handles, spots and crumbs don't each keep a separate draw call.
export function enamel(root, loose = []) {
  const batches = new Map();
  const moving = new Set(loose);
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const collect = (node) => {
    if (moving.has(node) || node.isSkinnedMesh || node.isSprite) return;
    if (node.isMesh && !node.children.length && node.geometry.attributes.uv) {
      const id = node.material.id * 2 + Number(Boolean(node.geometry.index));
      if (!batches.has(id)) batches.set(id, []);
      batches.get(id).push(node);
    }
    for (const child of node.children) collect(child);
  };
  collect(root);
  for (const list of batches.values()) {
    if (list.length < 3) continue;
    const copies = list.map((node) => {
      const geo = node.userData.borrowed ? node.geometry.clone() : node.geometry;
      geo.applyMatrix4(node.matrixWorld.clone().premultiply(inv));
      node.removeFromParent();
      return geo;
    });
    const batch = mesh(root, mergeGeometries(copies), list[0].material);
    batch.castShadow = list[0].castShadow;
    batch.receiveShadow = list[0].receiveShadow;
    for (const item of copies) item.dispose();
  }
}

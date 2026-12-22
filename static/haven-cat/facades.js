// Architectural details that distinguish the Telegraph frontage of the inn
// and the red-trimmed bays and dormers of Bayes House. Local +Z faces out.
import { THREE as T, scene, box, cyl, flat, mat, solid, canvasTex } from './engine.js';
import { at, mesh, rod, plant, flowers } from './details.js';
import { pitchRoof } from './shapes.js';
const { PI, cos, sin } = Math;

function panes(g, glass, m, n, x, y, z, w, h) {
  box(g, w + 0.22, h + 0.21, 0.11, m, x, y - 0.098, z);
  const step = w / n;
  for (let i = 0; i < n; i++) {
    mesh(g, new T.PlaneGeometry(step - 0.067, h), glass, x + (i - (n - 1) * 0.5) * step, y + h / 2, z + 0.058);
  }
  box(g, w + 0.32, 0.086, 0.26, m, x, y - 0.13, z + 0.03);
  box(g, w + 0.36, 0.099, 0.254, m, x, y + h + 0.034, z + 0.037);
}

function bay(g, glass, frame, x, y, z, w, h, base) {
  const projection = w * 0.134,
    angledWidth = w * 0.241;
  const angle = Math.asin(projection / angledWidth),
    side = angledWidth * cos(angle),
    front = w - 2 * side;
  const centre = at(x, y, z + projection, 0, g);
  const windows = (holder, d, n) => {
    if (base) box(holder, d + 0.093, y + 0.066, 0.106, base, 0, -y, -0.093, 1);
    panes(holder, glass, frame, n, 0, 0, 0, d, h);
  };
  windows(centre, front, 2);
  for (const s of [-1, 1]) {
    const wing = at(x + s * (front + side) * 0.5, y, z + projection * 0.5, s * angle, g);
    windows(wing, angledWidth, 1);
  }
  box(g, w + 0.36, 0.107, projection + 0.32, frame, x, y + h + 0.134, z + projection * 0.49);
  box(g, w + 0.286, 0.103, projection + 0.327, frame, x, y - 0.168, z + projection * 0.49);
}

export function innFront(W) {
  const frame = flat(0x844f49),
    fascia = flat(0x98635b),
    plaster = mat('stucco', 0xfff1da),
    glass = W.aumann.glass;
  const g = at(19.7, 0, 6, PI / 2);
  const bar = (x1, y1, x2, y2, z, r = 0.08) => rod(g, [x1, y1, z], [x2, y2, z], r, frame, true);
  const brace = (x, y, w, h, z) => {
    for (const s of [-1, 1]) bar(x - s * w * 0.5, y, x + s * w * 0.5, y + h, z, 0.077);
  };
  const clover = flat(0x7e2b32, {
    map: canvasTex(64, 64, (ctx) => {
      ctx.fillStyle = '#fff';
      for (const [x, y] of [
        [32, 17],
        [47, 32],
        [32, 47],
        [17, 32],
      ]) {
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, 2 * PI);
        ctx.fill();
      }
    }),
    alphaTest: 0.36,
  });
  function rosette(x, z) {
    mesh(g, new T.PlaneGeometry(0.426, 0.426), clover, x, 3.478, z);
  }
  // The two attic fronts have different timber patterns and window shapes.
  for (const [c, half, isLeft] of [
    [-6, 3.8, true],
    [4.95, 3.35, false],
  ]) {
    const apex = 8.92,
      edge = half + 0.45;
    box(g, 2 * half, 3.25, 0.397, plaster, c, 2.935, 0.375, 1.84);
    const attic = new T.Shape();
    attic.moveTo(-edge, 0);
    attic.lineTo(edge, 0);
    attic.lineTo(0, 2.7);
    attic.closePath();
    mesh(g, new T.ShapeGeometry(attic), plaster, c, 6.22, 0.579);
    box(g, 2 * half + 0.164, 0.208, 0.662, frame, c, 2.824, 0.426);
    box(g, 2 * half + 0.131, 0.151, 0.218, frame, c, 3.892, 0.615);
    box(g, 2 * half + 0.222, 0.156, 0.217, frame, c, 6.032, 0.633);
    for (let n = 0; n < 16; n++) box(g, 0.136, 0.154, 0.564, frame, c + half * (n / 7.5 - 1), 2.702, 0.423);
    for (const s of [-1, 1]) {
      for (const [z, r] of [
        [0.658, 0.176],
        [0.889, 0.104],
      ]) {
        bar(c + s * (edge + 0.096), 6.136, c, apex + 0.028, z, r);
      }
      bar(c + s * half, 2.957, c + s * half, 6.251, 0.624, 0.122);
      brace(c + s * (half - 0.512), 4.016, 0.899, 2.066, 0.616);
      box(g, 0.189, 0.278, 0.611, fascia, c + half * s, 5.88, 0.638);
    }
    box(g, 0.11, 0.482, 0.167, fascia, c, 8.716, 0.891);
    if (isLeft) {
      for (let j = -1; j <= 1; j++)
        bar(c + j * 1.076, 6.108, c + j * 1.076, apex - 0.758 * Math.abs(j), 0.633, 0.081);
      bar(c - 2.711, 7.019, c + 2.711, 7.019, 0.633);
      box(g, 5.168, 2.231, 0.214, frame, c, 3.857, 0.664);
      panes(g, glass, frame, 4, c, 4.213, 0.771, 4.376, 1.489);
      for (let j = 0; j <= 4; j++) bar(c + (j - 2) * 1.214, 3, c + (j - 2) * 1.214, 3.9, 0.626, 0.089);
      for (let j = 0; j < 4; j++) rosette(c + (j - 1.5) * 1.214, 0.593);
      for (const s of [-1, 1]) brace(c + 3.109 * s, 3.02, 1.156, 0.847, 0.639);
      mesh(g, new T.PlaneGeometry(4.922, 0.474), flat(0xffffff, { map: W.T.sign }), c, 3.987, 0.957);
    } else {
      for (let j = -2; j <= 2; j++) {
        const a = c + j * 0.844,
          b = c + j * 1.136;
        bar(a, 6.027, b, apex - 0.844 * Math.abs(j), 0.632, 0.105);
      }
      bay(g, W.aumann.darkGlass, frame, c, 4.163, 0.727, 4.608, 1.605);
      for (let j = 0; j < 7; j++) brace(c + (j - 3) * 0.945, 3.052, 0.941, 0.804, 0.618);
    }
  }
  // Recessed wall over the entrance and a row of quatrefoils along the sill.
  box(g, 3.81, 3.197, 0.182, plaster, -0.3, 2.921, 0.282, 1.84);
  panes(g, glass, frame, 2, -0.3, 4.235, 0.414, 1.837, 1.373);
  for (const y of [2.906, 3.887, 5.896]) box(g, 3.86, 0.151, 0.198, frame, -0.3, y, 0.433);
  for (let j = -2; j <= 2; j++) rosette(-0.3 + j * 0.708, 0.403);
  for (const s of [-1, 1]) {
    box(g, 0.144, 2.284, 0.188, frame, -0.3 + s * 1.451, 3.791, 0.468);
    const x = 1.149 * s;
    box(g, 0.225, 2.554, 0.296, frame, x, 0.02, 0.267);
    box(g, 0.324, 0.374, 0.388, plaster, x, 0.015, 0.265);
    box(g, 0.379, 0.173, 0.392, fascia, x, 2.465, 0.263);
    const brass = flat(0x986e4b, { metalness: 0.32, roughness: 0.44 });
    rod(g, [x, 1.903, 0.395], [x, 1.903, 0.683], 0.023, brass);
    cyl(g, 0.104, 0.047, 0.112, brass, x, 1.936, 0.659, 8);
    cyl(
      g,
      0.087,
      0.071,
      0.23,
      W.garden.lamp(flat(0xffefbc, { emissive: 0xffc373, emissiveIntensity: 1.45 })),
      x,
      1.714,
      0.659,
      8,
    );
    cyl(g, 0.083, 0.033, 0.051, brass, x, 1.666, 0.659, 8);
  }
  box(g, 2.692, 0.123, 0.6, frame, 0, 2.62, 0.322);
  for (const [depth, y] of [
    [0.759, 0.114],
    [1.121, 0.059],
  ]) {
    box(g, 2.724, y, depth, mat('concrete', 0xe2d5c1), 0, 0, depth / 2, 1.04);
    solid(19.86, 4.638, 19.7 + depth, 7.362, y);
  }
}

function archedSash(g, x, glass, trim) {
  const y = 4.976,
    r = 0.603;
  panes(g, glass, trim, 1, x, 3.856, 0.208, 2 * r, 1.118);
  mesh(g, new T.CircleGeometry(r, 24, 0, PI), glass, x, y, 0.273);
  mesh(g, new T.RingGeometry(r, r + 0.113, 24, 1, 0, PI), trim, x, y, 0.284);
  for (let j = 1; j < 6; j++) {
    const a = (j * PI) / 6;
    rod(g, [x, y, 0.294], [x + cos(a) * r, y + sin(a) * r, 0.294], 0.014, trim, true);
  }
  box(g, 1.329, 0.08, 0.077, trim, x, y - 0.031, 0.31);
}
function dormer(g, x, w, glass, trim, siding, slate) {
  const h = 1.139;
  const d = at(x, 7.046, -0.911, 0, g);
  box(d, w, h, 2.1, siding, 0, 0, -1.05, 1.08);
  panes(d, glass, trim, w > 2 ? 2 : 1, 0, 0.107, 0.049, w - 0.352, 0.911);
  box(d, w + 0.381, 0.079, 2.47, trim, 0, h + 0.016, -0.95);
  const roof = cyl(d, 0.041, 1.82, 0.769, slate, 0, h + 0.095, -0.931, 4);
  roof.rotation.y = PI * 0.25;
  roof.scale.x = (w + 0.62) / 2.575;
  const outward = g.position.z > 30 ? 1 : -1;
  const cx = 6 + x * outward,
    cz = g.position.z - 1.842 * outward;
  const half = (w + 0.62) * 0.5;
  solid(cx - w * 0.5, cz - 1.054, cx + w * 0.5, cz + 1.054, 8.24, 7.046);
  pitchRoof(solid(cx - half, cz - 1.287, cx + half, cz + 1.287, 9.049, 8.19), 8.28, true, half);
}

export function bayesTrim(W, siding, slate, stone) {
  const trim = flat(0x863a2c),
    under = flat(0xc88853),
    glass = W.bayes.darkGlass;
  for (const s of [-1, 1]) {
    const g = at(6, 0, s > 0 ? 39.4 : 26.2, s > 0 ? 0 : PI);
    const bayX = s > 0 ? 3.08 : -3.08;
    archedSash(g, -bayX, W.bayes.glass, trim);
    // Projecting windows on both stories. The north side faces the deck.
    bay(g, glass, trim, bayX, 3.834, 0.49, 3.425, 1.59);
    box(g, 3.37, 2.62, 0.323, siding, bayX, 3.242, 0.228, 1.341);
    box(g, 3.56, 0.194, 0.397, trim, bayX, 5.685, 0.279);
    for (const x of [-4.018, 0, 4.018]) dormer(g, x, x === 0 ? 2.739 : 1.537, glass, trim, siding, slate);
    box(g, 16.31, 0.125, 0.55, trim, 0, 6.478, 0.21);
    box(g, 16.28, 0.073, 0.46, under, 0, 6.383, 0.163);
    for (let i = -27; i <= 27; i++) box(g, 0.071, 0.108, 0.103, under, i * 0.29, 6.266, 0.241);
    if (s === 1) {
      bay(g, glass, trim, bayX, 0.98, 0.283, 2.787, 1.397, stone);
      box(g, 2.731, 0.818, 0.341, stone, bayX, 0.012, 0.29);
      box(g, 2.83, 0.422, 0.535, siding, bayX, 2.595, 0.231, 1.363);
      box(g, 3.004, 0.103, 0.739, siding, bayX, 2.966, 0.289).rotation.x = 0.525;
      solid(7.715, 39.435, 10.469, 40.073, 3.025);
      for (const x of [1.361, 4.71, 12.411]) {
        plant('roses', x, 39.968, 1.147, 0.013, x + 1.7, 0xffefd6);
        flowers(x + 0.164, 40.093, 0.438);
      }
    }
  }
  // The small roof and narrow brackets over the courtyard door.
  const entry = at(3, 0, 26.2, PI);
  box(entry, 2.569, 0.099, 1.173, slate, 0, 2.806, 0.683, 0.88).rotation.x = 0.236;
  box(entry, 2.568, 0.129, 0.142, trim, 0, 2.637, 1.226);
  for (const s of [-1, 1]) {
    rod(entry, [s * 1.086, 2.176, 0.148], [s * 1.086, 2.731, 1.037], 0.067, trim, true);
    box(entry, 0.139, 0.116, 1.095, trim, s * 1.086, 2.68, 0.65);
    for (const [x, z] of [
      [3 + s * 1.627, 25.616],
      [3 + s * 2.424, 25.791],
    ]) {
      plant('roses', x, z, 0.844, 0.013, x * 0.811);
      flowers(x + 0.235, z - 0.103, 0.49);
    }
  }
  // Sunroom trim, dentils and the stone chimney cap.
  for (const [w, h, y] of [
    [1.614, 0.187, 9.288],
    [1.48, 0.067, 9.488],
  ])
    box(scene, w, h, w - 0.311, trim, 13.95, y, 38.6);
  box(scene, 6.216, 0.119, 0.374, trim, -4.067, 3.07, 38.731);
  for (let i = 0; i < 21; i++) box(scene, 0.086, 0.1, 0.179, under, -6.722 + i * 0.255, 2.941, 38.722);
}

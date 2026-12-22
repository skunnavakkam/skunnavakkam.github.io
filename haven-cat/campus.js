// Architectural details adapted from Lighthaven's photo gallery, campus map
// and the public views of stereoscopic.io's two partial scans.
import { furniture } from './scenery-contact.js';
import { THREE as T, scene, mat, flat, box, cyl, quad, prop, solid } from './engine.js';
import { at, mesh, rod, turned, plant, flowers, planter, shade, stool, wicker, umbrella } from './details.js';
import { coverWithMesh } from './shapes.js';
const { sin, cos, PI, hypot } = Math;
const DS = T.DoubleSide;

function gazebo(W, lattice) {
  const X = -3.38,
    Z = 15.43,
    g = at(X, 0, Z);
  const trim = flat(0xfff9e9),
    edge = flat(0xdbd4c3),
    teak = mat('deck', 0xbda381);
  const blue = mat('sail', 0x176063, { side: DS }),
    brass = flat(0xd8a453, { metalness: 0.35 });
  const ring = (r, y, i) => [r * sin((i * PI) / 4 + PI / 8), y, r * cos((i * PI) / 4 + PI / 8)];
  const between = (i, y = 0, r = 1.61, t = 0.5) => {
    const a = ring(r, y, i),
      b = ring(r, y, i + 1);
    return [a[0] * (1 - t) + b[0] * t, y, a[2] * (1 - t) + b[2] * t];
  };
  cyl(g, 1.79, 1.8, 0.124, teak, 0, 0, 0, 8).rotation.y = PI / 8;
  cyl(g, 1.813, 1.827, 0.059, edge, 0, 0.058, 0, 8).rotation.y = PI / 8;
  for (let i = 0; i < 8; i++) {
    const [x, , z] = ring(1.61, 0, i);
    const column = at(x, 0.123, z, (i * PI) / 4 + PI / 8, g);
    box(column, 0.12, 2.31, 0.12, trim, 0, 0, 0);
    for (const [y, w, h] of [
      [0, 0.2, 0.07],
      [0.06, 0.16, 0.69],
      [0.716, 0.184, 0.065],
      [0.787, 0.149, 0.044],
      [1.87, 0.164, 0.08],
      [2.09, 0.197, 0.23],
    ]) {
      box(column, w, h, w, trim, 0, y, 0);
    }
    solid(X + x - 0.071, Z + z - 0.071, X + x + 0.071, Z + z + 0.071, 2.5);
    const a = ring(1.61, 0, i),
      b = ring(1.61, 0, i + 1);
    quad(g, a[0], a[2], b[0], b[2], 2.08, 2.391, lattice, 0.43);
    for (const h of [2.066, 2.426]) rod(g, between(i, h, 1.61, 0), between(i, h, 1.61, 1), 0.038, trim, true);
    // Scalloped eaves and decorative curved braces.
    for (let k = 0; k < 9; k++) {
      const p = between(i, 2.38, 1.997, (k + 0.5) / 9);
      const scallop = cyl(g, 0.088, 0.088, 0.032, trim, p[0], p[1], p[2], 10);
      scallop.rotation.order = 'YXZ';
      scallop.rotation.y = ((i + 1) * PI) / 4;
      scallop.rotation.x = PI / 2;
    }
    if (i !== 2 && i !== 3 && i !== 4) {
      for (const h of [0.197, 0.908]) rod(g, between(i, h, 1.62, 0), between(i, h, 1.62, 1), 0.048, trim, true);
      for (let k = 1; k <= 7; k++)
        rod(g, between(i, 0.216, 1.62, k / 8), between(i, 0.878, 1.62, k / 8), 0.022, trim, true);
      const d = hypot(b[0] - a[0], b[2] - a[2]);
      for (let k = 0; k < d; k += 0.159) {
        const [px, , pz] = between(i, 0, 1.62, k / d);
        solid(X + px - 0.057, Z + pz - 0.057, X + px + 0.057, Z + pz + 0.057, 0.95, 0.13);
      }
    }
    if (i % 2 || i === 2) {
      // Two flat folds on each side of a tied, tapering fabric curtain.
      for (const f of [0, 1]) {
        const points = [],
          uv = [],
          idx = [];
        for (let row = 0; row < 3; row++)
          for (let n = 0; n <= 6; n++) {
            const w = [0.23, 0.09, 0.39][row];
            const u = (0.047 + (w * n) / 6) * (f === 1 ? -1 : 1) + f;
            points.push(...between(i, [0.15, 1.02, 2.09][row], 1.655 + (n % 2) * 0.045, u));
            uv.push(n / 6, row);
            const k = row * 7 + n;
            if (row < 2 && n < 6) idx.push(k, k + 1, k + 8, k, k + 8, k + 7);
          }
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        mesh(g, geo, blue);
        const p = between(i, 1.02, 1.68, f ? 0.91 : 0.09);
        cyl(g, 0.073, 0.073, 0.059, brass, p[0], 0.99, p[2]);
      }
    }
  }
  const roof = new T.CylinderGeometry(0.03, 2.013, 1.021, 8, 1, true, PI / 8);
  // Use the same eight slices as the shingled roof, closing the tiny
  // hole beneath the finial so the rat can perch on the peak.
  const vertices = [X, 3.484, Z],
    deck = [X, 0.118, Z],
    slices = [];
  for (let i = 0; i < 8; i++) {
    const [x, y, z] = ring(2.013, 2.4495, i);
    vertices.push(X + x, y, Z + z);
    const [u, , v] = ring(1.79, 0, i);
    deck.push(X + u, 0.118, Z + v);
    slices.push(0, i + 1, ((i + 1) % 8) + 1);
  }
  coverWithMesh(solid(X - 2.02, Z - 2.02, X + 2.02, Z + 2.02, 3.507, 2.407), vertices, slices);
  // Follow the octagonal edge of the platform as well. Mesh contact
  // adds 6 mm above its triangles, placing the walking surface at 0.124.
  const platform = solid(X - 1.66, Z - 1.66, X + 1.66, Z + 1.66, 0.124);
  coverWithMesh(platform, deck, slices);
  platform.underside = 0.124;
  const uv = roof.attributes.uv;
  for (let n = 0; n < uv.count; n++) uv.setXY(n, uv.getX(n) * 6, uv.getY(n) * 1.12);
  mesh(g, roof, mat('slate', 0xc19975, { side: DS }), 0, 2.96, 0);
  for (let i = 0; i < 8; i++) {
    rod(g, [0, 3.48, 0], ring(2.025, 2.458, i), 0.021, flat(0x714829));
    rod(g, ring(2.023, 2.431, i), ring(2.023, 2.431, i + 1), 0.05, trim, true);
    rod(g, [0, 3.38, 0], ring(1.83, 2.44, i), 0.043, teak, true);
  }
  turned(
    g,
    0,
    3.38,
    0,
    [
      [0.13, 0],
      [0.122, 0.085],
      [0.055, 0.136],
      [0.063, 0.19],
      [0.029, 0.26],
      [0.0, 0.337],
    ],
    brass,
  );
  rod(g, [0, 3.38, 0], [0, 2.23, 0], 0.008, brass);
  mesh(
    g,
    new T.SphereGeometry(0.15, 12, 8),
    W.garden.lamp(flat(0xfff4dc, { emissive: 0xffd283, emissiveIntensity: 0.83 })),
    0,
    2.135,
    0,
  );
  wicker(X, Z + 1.01, PI, 1.61, 0.124, 0x53978c);
  stool(X - 0.41, Z + 0.19, 0.124);
  plant('ivy', X - 1.25, Z - 0.36, 0.84, 1.62, PI / 2);
  plant('ivy', X + 1.33, Z - 0.49, 0.833, 1.648, PI / 2);
  plant('ivy', X + 0.663, Z - 1.524, 0.65, 1.82, PI);
  W.spots.gazebo = [X, Z - 1.6];
}

function stairHouse(W, lattice) {
  const white = flat(0xfffbf2),
    shadow = flat(0xd4c9b3),
    rail = flat(0xf6efdf);
  const platform = (x1, z1, x2, z2, h) => {
    box(scene, x2 - x1, 0.148, z2 - z1, white, (x1 + x2) / 2, h - 0.148, (z1 + z2) / 2);
    solid(x1, z1, x2, z2, h, h - 0.148).stair = true;
  };
  const leg = (x, z, h) => {
    box(scene, 0.128, h, 0.128, white, x, 0, z);
    box(scene, 0.185, 0.137, 0.185, shadow, x, 0, z);
    solid(x - 0.069, z - 0.069, x + 0.069, z + 0.069, h);
  };
  const screen = (x1, z1, x2, z2, y) => {
    quad(scene, x1, z1, x2, z2, y + 0.1, y + 0.878, lattice, 0.65);
    for (const v of [0.083, 0.914]) rod(scene, [x1, y + v, z1], [x2, y + v, z2], 0.042, rail, true);
    for (const [x, z] of [
      [x1, z1],
      [x2, z2],
    ]) {
      box(scene, 0.121, 0.964, 0.121, white, x, y, z);
      box(scene, 0.148, 0.055, 0.148, white, x, y + 0.962, z);
    }
    solid(x1 - 0.018, z1 - 0.018, x2 + 0.018, z2 + 0.018, y + 0.961, y + 0.009);
  };
  const flight = (x, z, y, dir) => {
    const dz = 0.282 * dir;
    for (let i = 0; i < 8; i++) {
      const h = y + 0.184 * (i + 1),
        p = z + dz * (i + 0.5);
      box(scene, 1.049, 0.061, 0.303, mat('deck', 0xf9efdb), x, h - 0.061, p);
      box(scene, 1.035, 0.148, 0.041, white, x, h - 0.185, p - dz * 0.365);
      solid(x - 0.528, p - 0.145, x + 0.528, p + 0.145, h, h - 0.169).stair = true;
    }
    for (const s of [-1, 1]) {
      const X = x + s * 0.534;
      // Keep the passage below each flight open while blocking the balusters.
      for (let i = 0; i < 8; i++)
        solid(
          X - 0.042,
          z + dz * i,
          X + 0.042,
          z + dz * (i + 1),
          y + 0.94 + i * 0.184,
          Math.max(0, y + i * 0.184 - 0.041),
        );
      rod(scene, [X, y - 0.016, z], [X, y + 1.455, z + 8 * dz], 0.083, white, true);
      rod(scene, [X, y + 0.855, z], [X, y + 2.336, z + 8 * dz], 0.038, white, true);
      rod(scene, [X, y + 0.237, z], [X, y + 1.705, z + 8 * dz], 0.031, white, true);
      for (let i = 0; i <= 16; i++) {
        const v = i * 0.5;
        rod(
          scene,
          [X, y + v * 0.184 + 0.033, z + dz * v],
          [X, y + v * 0.184 + 0.857, z + dz * v],
          i % 8 === 0 ? 0.047 : 0.018,
          white,
          true,
        );
      }
    }
  };
  // East façade facing the octagonal gazebo. Twin landings join at a switchback.
  platform(-7.96, 10.07, -6.74, 17.46, 2.944);
  platform(-6.74, 10.07, -6.12, 11.42, 2.944);
  platform(-6.74, 16.05, -6.12, 17.46, 2.944);
  platform(-7.21, 13.15, -4.937, 14.31, 1.472);
  for (const z of [10.19, 13.46, 17.28]) leg(-6.84, z, 2.795);
  for (const z of [13.22, 14.23]) leg(-5.02, z, 1.35);
  flight(-5.51, 10.894, 0, 1);
  flight(-6.63, 13.794, 1.472, 1);
  screen(-7.96, 10.1, -6.17, 10.1, 2.944);
  screen(-6.17, 10.1, -6.17, 11.405, 2.944);
  screen(-6.17, 11.405, -6.74, 11.405, 2.944);
  screen(-6.74, 11.405, -6.74, 13.02, 2.944);
  screen(-7.96, 17.4, -6.15, 17.4, 2.944);
  screen(-6.15, 16.078, -6.15, 17.4, 2.944);
  screen(-4.986, 13.163, -4.986, 14.305, 1.472);
  screen(-6.03, 14.31, -5.02, 14.31, 1.472);
  for (const z of [10.55, 16.65]) {
    const win = flat(0x233746, { roughness: 0.41 });
    box(scene, 0.06, 2.2, 1.16, white, -7.87, 2.944, z);
    box(scene, 0.071, 1.89, 0.91, win, -7.84, 3.1, z);
    box(scene, 0.122, 0.073, 1.21, white, -7.84, 5.132, z);
    box(scene, 0.079, 0.033, 1, white, -7.795, 4.65, z);
  }
  // The sloping lower roof covers the old boarding house eaves.
  const mansard = mat('slate', 0x87786a, { side: DS });
  const eave = box(scene, 1.16, 0.087, 8.36, mansard, -7.96, 5.8, 13.75, 1);
  eave.rotation.z = -0.97;
  for (const z of [9.71, 17.78]) {
    const e = box(scene, 13.04, 0.083, 1.266, mansard, -14.31, 5.82, z, 1);
    e.rotation.x = z > 13 ? 0.987 : -0.987;
  }
  box(scene, 12.6, 0.174, 0.402, white, -14.3, 5.37, 17.93);
  box(scene, 0.35, 0.156, 8.41, white, -7.612, 5.37, 13.75);
  for (let i = 0; i < 13; i++) box(scene, 0.543, 0.124, 0.118, white, -7.843, 5.255, 9.994 + i * 0.625);
  plant('ivy', -6.1, 10.62, 0.87, 3.09, PI / 2);
  plant('ivy', -6.14, 16.78, 1.18, 2.77, PI / 2);
  plant('ivy', -4.914, 13.68, 0.63, 1.75, PI / 2);
  furniture('bench', -5.95, 14.84, { size: 1.45, fit: 'w', yaw: PI / 2, paint: { Wood: 0xce872d } });
  planter(-6.69, 16.89, 1.17, 'pot');
  W.spots.landing = [-6.8, 2.944, 16.74];
}

export function courtyard(W, lattice, lights) {
  gazebo(W, lattice);
  stairHouse(W, lattice);
  // Sails hang from the inn, upper balcony, and a mast in the north lawn.
  const pole = [-7.75, 4.73, 10.39],
    eave = [-0.55, 4.34, 17.2],
    top = [-7.66, 4.845, 17.21],
    hook = [-0.14, 4.56, 9.86];
  shade(pole, top, hook, 0xffcc64);
  shade([-7.64, 4.38, 17.66], eave, [-0.19, 4.17, 11.03], 0xffebcd);
  shade([-0.41, 4.22, 1.75], [-7.88, 3.89, 5.6], [-0.24, 4.63, 8.1], 0xffe1a0);
  lights([pole, [-0.29, 3.33, 14.65], top], 0.47);
  lights(
    [
      [-0.09, 3.41, 7.1],
      [-7.74, 4.16, 15.86],
      [-0.32, 3.422, 18.83],
    ],
    0.43,
  );
  lights(
    [
      [-7.78, 3.42, 8.91],
      [-1.94, 3.74, 12.44],
      [-7.54, 3.66, 17.29],
    ],
    0.424,
  );
  lights(
    [
      [-0.12, 3.452, 5.28],
      [-8.01, 3.86, 12.91],
    ],
    0.315,
  );
  planter(-4.51, 14.11, 0.78, 'pot', 0, 1);
  planter(-1.75, 14.29, 1.42, 'caladium');
  flowers(-1.5, 13.87, 0.48);
  planter(-4.68, 13.8, 0.54, 'roses', 0, 3);
  planter(-7.48, 10.51, 1.64, 'caladium', 0, 1);
  // The woven seating and little hourglass tables on the turf.
  wicker(-0.817, 11.86, -1.423, 1.73, 0, 0x9ecfba);
  stool(-1.83, 11.58);
  prop(scene, 'mug', -1.86, 11.583, { size: 0.095, y: 0.39, collide: false });
  prop(scene, 'aloe', -1.67, 11.47, { size: 0.185, y: 0.39, collide: false });
  wicker(-6.94, 7.12, 1.75, 1.76, 0, 0xe69f41);
  umbrella(-7.3, 8.17, 1.425, 2.67);
  stool(-6.067, 7.29);
  planter(-6.94, 8.91, 0.83, 'pot', 0, 1);
  planter(-7.48, 9.1, 1.65, 'hazel', 0, 0);
  const urnM = mat('stucco', 0xfff6df);
  for (const [x, z] of [
    [-4.804, 13.49],
    [-1.968, 13.58],
  ]) {
    turned(
      scene,
      x,
      0,
      z,
      [
        [0.185, 0],
        [0.164, 0.098],
        [0.099, 0.168],
        [0.069, 0.26],
        [0.188, 0.36],
        [0.23, 0.524],
        [0.25, 0.54],
        [0.27, 0.595],
        [0.248, 0.61],
      ],
      urnM,
      16,
    );
    plant('leaves', x, z, 0.28, 0.54, x * 0.721, 0xb5c574);
    plant('marigold', x, z, 0.36, 0.52, z);
    solid(x - 0.155, z - 0.155, x + 0.155, z + 0.155, 0.59);
  }
  // Small garden beyond the staircase, with the brick walk towards Rat Park.
  for (const [x, z, h] of [
    [-7.13, 4.58, 4.51],
    [-1.1, 3.58, 2.21],
    [-8.04, 8.4, 2.934],
    [-6.68, 17.63, 2.2],
  ]) {
    plant('hazel', x, z, h, 0, x, 0xbcd38b, 1.048);
    solid(x - 0.13, z - 0.13, x + 0.13, z + 0.13, h * 0.53);
  }
  for (const [x, z] of [
    [-7.67, 5.47],
    [-2, 4.68],
    [-0.95, 4.63],
    [-7.04, 5.91],
    [-7.27, 9.19],
    [-1.11, 16.02],
  ]) {
    plant('roses', x, z, 1.28, 0, x + 0.26);
    flowers(x + 0.32, z + 0.28, 0.61);
  }
  for (let i = 0; i < 11; i++)
    plant('ivy', -0.32, -0.62 + i * 1.711, 0.47 + (i % 3) * 0.228, 2.14 - (i % 3) * 0.228, -PI / 2);
  for (const [x, z, yaw] of [
    [10.61, 24.92, PI],
    [13.05, 24.92, PI],
    [6.43, 21.94, PI / 2],
  ])
    wicker(x, z, yaw, 1.815);
  stool(11.8, 23.19);
  umbrella(7.6, 21.2);
  plant('aloe', 11.8, 23.21, 0.216, 0.386);
}

export function gardens() {
  const palm = (x, z, h) => {
    plant('fan', x, z, h, 0, x * 1.36, undefined, 1.41);
    solid(x - 0.235, z - 0.235, x + 0.235, z + 0.235, h);
  };
  for (const [x, z, h] of [
    [27.5, -1, 7.5],
    [25.4, 19.5, 6.6],
    [-12.942, 1.431, 4.6],
    [20.6, 43.2, 5.2],
  ])
    palm(x, z, h);
  for (const [x, z, h] of [
    [22, 3.2, 2.2],
    [22.6, 8.6, 2.6],
    [28.4, 4.2, 1.9],
    [23, 15.6, 2.3],
  ]) {
    cyl(scene, 0.081, 0.147, h - 0.75, mat('bark'), x, 0, z);
    for (let i = 0; i < 3; i++)
      plant('leaves', x, z, 0.63 + i * 0.18, h - 0.864 + i * 0.056, i * 1.74, 0x93b26e, 2.04);
    plant('fern', x, z, 0.741, 0.013, x * 1.82, 0xabb16a, 1.44);
    solid(x - 0.096, z - 0.096, x + 0.096, z + 0.096, h * 0.761);
  }
  for (const [x, z, h] of [
    [23.37, 16.72, 8.54],
    [29.2, 15.55, 8.72],
    [23, -3.87, 8.5],
    [17.81, 23.33, 6.94],
    [-7.22, 1.47, 5.5],
  ]) {
    plant('blossom', x, z, h, -0.125, x * 1.85);
    solid(x - 0.21, z - 0.21, x + 0.21, z + 0.21, h * 0.66);
  }
  for (const [x, z] of [
    [36, 30],
    [39.5, 14],
    [43, -2],
    [-30, 53],
    [-8, 53],
    [12, 53],
    [-40, 30],
    [-34, 12],
    [30, -12],
    [-28, -30],
    [50, 40],
    [60, 8],
    [-22.87, 6.609],
    [-24, 2],
    [-23.5, 52],
    [-27.2, 21],
    [-8, -22],
    [-6.3, -4.14],
  ]) {
    plant('blossom', x, z, 8 + ((Math.abs(x) * 7) % 4), -0.15, x, 0x67af48);
  }
  for (const [x, z] of [
    [21.24, 9.82],
    [28.6, 20],
    [16.7, 20.4],
    [-13, -4.4],
    [-9.73, -3.96],
    [-15.15, 26.7],
    [-8.9, 32.04],
    [-14.1, 32.52],
  ]) {
    plant('hazel', x, z, 2.34, -0.14, z);
    plant('leaves', x - 0.4, z + 0.58, 0.66, 0, z, 0xb1c388);
    flowers(x + 0.33, z + 0.57, 0.39);
  }
  for (const [x, z, h] of [
    [20.83, -1.036, 1.27],
    [20.68, 2.23, 0.817],
    [20.97, 12.463, 0.918],
    [22.762, 13.373, 1.311],
    [22.667, 0.98, 0.928],
    [27.9, 1.104, 0.962],
    [27.181, 12.721, 0.921],
  ]) {
    plant('hazel', x, z, h, 0, x + z, 0x9fc187, 1.36);
    plant('roses', x + 0.547, z + 0.214, 0.816, 0, z);
    flowers(x + 0.559, z - 0.638, 0.465);
  }
  furniture('bench', 26.9, 9.4, { size: 1.4, fit: 'w', paint: { Wood: 0x8a5a34 } });
}

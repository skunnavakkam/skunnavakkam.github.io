// Rat Park, the gardens south of Bayes and the fire tables.
import { furniture } from './scenery-contact.js';
import { coverWithMesh } from './shapes.js';
import { THREE as T, scene, mat, flat, box, cyl, prop, solid } from './engine.js';
import {
  at,
  mesh,
  rod,
  arc,
  cushion,
  turned,
  plant,
  flowers,
  planter,
  sign,
  shade,
  stool,
  wicker,
  umbrella,
} from './details.js';
const { sin, cos, PI } = Math,
  TAU = 2 * PI;
const wood = () => mat('deck', 0xf7c791);
const pale = () => mat('sail', 0xfff9ed);
const brass = () => flat(0xb4864e, { metalness: 0.4, roughness: 0.38 });
const iron = () => flat(0x342c2a, { roughness: 0.47, metalness: 0.28 });

function hangingChair(x, z, yaw, tone, black = false) {
  const g = at(x, 0, z, yaw),
    frame = iron(),
    reed = flat(black ? 0x3d3330 : 0xd8b789);
  const ring = (a, r = 0.55, h = 0.067) => [r * cos(a), h, r * sin(a)];
  arc(
    g,
    Array.from({ length: 13 }, (_, i) => ring((i * PI) / 6)),
    0.026,
    frame,
    24,
  );
  arc(
    g,
    [
      [0, 0.052, -0.54],
      [0, 0.37, -0.666],
      [0, 1.31, -0.714],
      [0, 1.82, -0.56],
      [0, 2.06, -0.31],
      [0, 2.08, 0],
    ],
    0.036,
    frame,
    18,
  );
  rod(g, [0, 2.078, 0], [0, 1.846, 0], 0.014, brass());
  // Woven rattan nest with a front aperture and a suspended seat.
  const node = (lat, lon) => {
    const rad = sin(lat);
    return [0.59 * rad * sin(lon), 1.096 - 0.75 * cos(lat), -0.53 * rad * cos(lon)];
  };
  for (let i = 0; i < 23; i++) {
    const u = (i / 22) * 2 - 1;
    const chain = Array.from({ length: 10 }, (_, n) => {
      const lat = 0.024 + (n * (PI - 0.048)) / 9;
      return node(lat, (2.85 - 0.97 * sin(lat)) * u);
    });
    arc(g, chain, i === 0 || i === 22 ? 0.021 : 0.0098, reed, 10);
  }
  for (let i = 1; i <= 13; i++) {
    const lat = (i * PI) / 14;
    arc(
      g,
      Array.from({ length: 13 }, (_, n) => node(lat, (2.86 - 0.97 * sin(lat)) * (n / 6 - 1))),
      i % 4 === 0 ? 0.016 : 0.008,
      reed,
      16,
    );
  }
  const pad = mesh(g, new T.SphereGeometry(1, 16, 9), pale(), 0, 0.565, 0);
  pad.scale.set(0.498, 0.135, 0.47);
  cushion(g, 0, 0.888, -0.29, 0.771, 0.627, 0.187, pale(), 0.139).rotation.x = -0.25;
  cushion(g, 0.154, 0.808, 0.008, 0.384, 0.34, 0.15, mat('sail', tone)).rotation.set(-0.33, -0.39, 0.29);
  solid(x - 0.386, z - 0.381, x + 0.386, z + 0.381, 0.677, 0.35);
}

function borderGarden(x, z, angle, h = 0.94) {
  const a = sin(angle),
    b = cos(angle),
    span = h * 1.44;
  const g = at(x, 0, z, angle);
  prop(g, 'gardenbox', 0, 0, { size: span, fit: 'w', collide: false, tint: 0xffe2b8 });
  box(g, span * 0.92, 0.053, span * 0.3, mat('mulch'), 0, 0.45 * h, 0);
  for (let j = -1; j <= 1; j++) {
    const d = j * 0.38 * h,
      px = x + b * d,
      pz = z - a * d;
    if (j === 0) plant('fern', px, pz, 0.54 * h, 0.407 * h, x * 3);
    else flowers(px, pz, 0.613 * h, 0.431 * h);
  }
  const w = (Math.abs(b) * 0.67 + Math.abs(a) * 0.215) * h;
  const d = (Math.abs(a) * 0.67 + Math.abs(b) * 0.215) * h;
  solid(x - w, z - d, x + w, z + d, 0.503 * h);
}

export function ratPark(W) {
  const cedar = wood(),
    g = at(-12, 0, 47.25, PI);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const x = 1.75 * a,
        z = 0.927 * b;
      box(g, 0.151, 2.467, 0.151, cedar, x, 0, z);
      rod(g, [x, 1.87, z], [x - 0.552 * a, 2.398, z], 0.056, cedar, true);
      rod(g, [x, 1.92, z], [x, 2.384, z - 0.42 * b], 0.047, cedar, true);
      box(g, 0.176, 0.235, 0.176, brass(), x, 0, z);
      solid(-12 + x - 0.078, 47.25 + z - 0.078, -12 + x + 0.078, 47.25 + z + 0.078, 2.45);
      rod(g, [x * 0.889, 2.451, z * 0.674], [x * 0.832, 0.28, z * 0.649], 0.018, flat(0xfbe3b6));
    }
    box(g, 4.13, 0.173, 0.123, cedar, 0, 2.39, a * 0.928);
    box(g, 0.122, 0.168, 2.5, cedar, 1.741 * a, 2.418, 0);
  }
  for (let j = -6; j <= 6; j++) box(g, 0.11, 0.111, 2.6, cedar, j * 0.29, 2.543, 0);
  box(g, 3.2, 0.148, 1.45, cedar, 0, 0.25, 0);
  cushion(g, 0, 0.48, 0, 3.17, 0.182, 1.418, pale());
  for (let i = -1; i <= 1; i++) {
    cushion(g, i * 1.027, 0.791, -0.524, 1.01, 0.488, 0.243, pale()).rotation.x = -0.184;
    if (i !== 0)
      cushion(
        g,
        i * 1.24,
        0.746,
        -0.132,
        0.459,
        0.432,
        0.201,
        mat(i === 1 ? 'plaid' : 'sail', 0xffebc6),
      ).rotation.set(-0.31, -i * 0.47, i * 0.31);
  }
  for (let i = 0; i < 9; i++) plant('ivy', -13.726 + i * 0.438, 48.427, 1.16 + sin(i * 3.4) * 0.16, 1.21, -PI);
  for (const x of [-13.8, -10.2]) plant('ivy', x, 46.254, 0.98, 1.674, PI);
  solid(-13.6, 46.53, -10.4, 47.97, 0.569, 0.25);
  W.spots.cheese2 = [-12, 0.035, 47.275];
  for (let i = 0; i < 21; i++) {
    const x = -24 + 2.0 * i;
    if (x > -14.03 && x < -9.94) continue;
    const h = i % 2 ? 2.51 : 1.87;
    plant('hazel', x, 48.52, h, -0.27, i * 0.871, 0x9db071, 1.15).scale.z = 0.719;
    plant('roses', x + 0.412, 47.99, 1.433 + 0.39 * sin(i * 2.62), -0.112, i);
    plant('leaves', x - 0.47, 47.893, 0.48, 0, i * 4.6, 0xb7c977);
  }
  for (const [x, z, h] of [
    [-24.8, 46.4, 3.21],
    [-24.64, 34.4, 2.93],
    [-21.44, 33.18, 1.97],
    [-9.66, 47.34, 2.75],
    [-15.14, 47.8, 2.2],
  ]) {
    plant('hazel', x, z, h);
    flowers(x + 0.52, z - 0.48, 0.84);
    plant('roses', x - 0.37, z - 0.45, h * 0.62);
  }
  hangingChair(-14.47, 39.78, -2.61, 0xd6a965);
  hangingChair(-14.58, 41.35, -0.97, 0x8faea6, true);
  hangingChair(-17.42, 40.5, 1.27, 0xe8b77a);
  hangingChair(-19.86, 35.31, 0.513, 0xc39665, true);
  stool(-15.3, 40.54);
  wicker(-19.622, 46.48, PI, 2.26);
  wicker(-20.88, 44.6, 1.403, 1.26);
  stool(-19.3, 45.03);
  prop(scene, 'tea', -19.25, 45.03, { size: 0.44, fit: 'w', y: 0.386, collide: false });
  wicker(-10.3, 35.1, -0.42, 1.838);
  umbrella(-9.6, 34.82, 1.78);
  stool(-10.66, 36.19);
  furniture('bistro', -12.43, 37.18, { size: 0.94, yaw: 0.18 });
  prop(scene, 'light', -12.432, 37.19, { size: 0.273, y: 0.802, collide: false });
  borderGarden(-8.27, 47.4, 0, 1.05);
  borderGarden(-22.76, 36.08, 0, 1.1);
  borderGarden(-22.7, 44.78, 0, 1.1);
  sign(scene, 'RAT PARK', -18.452, 2.22, 32.796, 0, 2.24, 0.45);
  for (const z of [36.8, 44.2]) {
    const side = z < 40 ? -1 : 1;
    for (let i = 0; i < 2; i++) {
      box(scene, 0.197, 0.786, 0.34, iron(), -24.56 + i * 0.225, 0.31, z);
      for (let j = 0; j < 2; j++) {
        const speaker = cyl(
          scene,
          0.098,
          0.127,
          0.03,
          flat(0x121116),
          -24.45 + i * 0.225,
          0.503 + 0.34 * j,
          z,
          14,
        );
        speaker.rotation.z = -PI / 2;
      }
    }
    prop(scene, 'pot', -23.77, z + 0.335 * side, { size: 0.85, collide: false });
  }
  for (let i = 0; i < 8; i++) {
    box(scene, 0.081, 0.35, 0.078, iron(), -22.94, 0, 36.95 + i * 1.01);
    cyl(
      scene,
      0.066,
      0.065,
      0.071,
      W.garden.lamp(flat(0xffd080, { emissive: 0xffb95d, emissiveIntensity: 1.84 })),
      -22.94,
      0.35,
      36.95 + i * 1.01,
      8,
    );
  }
}

function gardenPod(x, z, round) {
  // Barrel and hexagonal booths. Both entrances face north.
  const g = at(x, 0, z, PI),
    cedar = wood(),
    stripe = mat('deck', 0xb98258);
  const zinc = mat('shingle', 0xb7b8b6),
    frame = flat(0xf3ca95),
    count = round ? 23 : 5;
  const point = (i, r = 0) => {
    if (round) {
      const a = (i / count) * PI * 1.26 - 0.13 * PI;
      return [-(1.376 + r) * cos(a), 0.736 + (1.36 + r) * sin(a)];
    }
    const outline = [
      [-0.818, 0],
      [-1.443, 1.068],
      [-0.835, 2.106],
      [0.835, 2.106],
      [1.443, 1.068],
      [0.818, 0],
    ];
    return [outline[i][0] * (1 + r * 0.73), 1.05 + (outline[i][1] - 1.05) * (1 + r * 0.87)];
  };
  for (let i = 0; i < count; i++) {
    const a = point(i),
      b = point(i + 1),
      depth = 2.928;
    const len = Math.hypot(b[1] - a[1], b[0] - a[0]);
    // The benches already enclose the bottom section. Continue the profile
    // above them with the actual slats, including the open eaves at each end.
    if (Math.min(a[1], b[1]) > 1.014) {
      const slope = (b[1] - a[1]) / (b[0] - a[0]);
      const rise = Math.min(2, Math.hypot(1, slope));
      const u = x - a[0],
        v = x - b[0],
        h = a[1] + 0.09 * rise,
        k = b[1] + 0.09 * rise;
      const l = z - depth * 0.5 - 0.047,
        r = z + depth * 0.5 + 0.047;
      const shell = solid(u, l, v, r, Math.max(h, k) + 0.01, Math.min(h, k) - 0.15 * rise);
      coverWithMesh(shell, [u, h, l, v, k, l, v, k, r, u, h, r], [0, 1, 2, 0, 2, 3]);
      shell.underside = 0.148 * rise;
    }
    const part = at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, 0, g);
    part.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    box(part, len + 0.02, 0.106, depth, i % 3 === 0 ? stripe : cedar, 0, -0.053, 0, 0.76);
    box(part, len + 0.027, 0.043, depth + 0.103, zinc, 0, 0.046, 0, 1.045);
    box(part, len + 0.031, 0.153, 0.088, frame, 0, -0.066, depth * 0.5, 0.886);
    if (round)
      for (let j = 0; j < 3; j++)
        box(part, len + 0.015, 0.025, 0.034, flat(0xc5c4bd), 0, 0.08, -1.324 + j * 1.213);
  }
  for (const s of [-1, 1]) {
    box(g, 0.637, 0.414, 2.9, cedar, s * 0.858, 0, 0);
    cushion(g, s * 0.87, 0.487, 0, 0.685, 0.161, 2.89, pale());
    cushion(g, s * 1.152, 0.791, 0, 0.178, 0.56, 2.887, pale()).rotation.z = -s * 0.208;
    cushion(g, s * 0.889, 0.741, s * 0.89, 0.216, 0.34, 0.456, mat('plaid')).rotation.z = -s * 0.216;
    for (let i = 0; i < 6; i++) box(g, 0.615, 0.049, 0.058, stripe, s * 0.863, 0.032 + i * 0.067, 1.463);
    solid(x + s * 0.841 - 0.32, z - 1.456, x + s * 0.841 + 0.32, z + 1.456, 0.569);
    solid(x + s * 1.263 - 0.13, z - 1.457, x + s * 1.263 + 0.13, z + 1.457, 1.234);
    if (round) {
      // Frame the pod without growing through the two lamp pulls.
      plant('roses', x + 1.678 * s, z - 1.42, 1.247, 0, x * s);
      flowers(x + 1.451 * s, z - 1.891, 0.47);
    }
  }
  box(g, 0.703, 0.058, 1.56, cedar, 0, 0.742, 0);
  for (const s of [-1, 1]) box(g, 0.061, 0.742, 0.064, iron(), 0, 0, s * 0.52);
  solid(x - 0.35, z - 0.775, x + 0.35, z + 0.775, 0.8, 0.733);

  for (const s of [-1, 1]) solid(x - 0.039, z + s * 0.52 - 0.04, x + 0.038, z + s * 0.52 + 0.039, 0.759);
  prop(g, 'light', 0, -0.45, { size: 0.295, y: 0.8, collide: false });
  if (round) prop(g, 'tea', 0.02, 0.2, { size: 0.55, fit: 'w', y: 0.8, collide: false });
}

export function roseGarden(W) {
  gardenPod(-3.566, 45.149, true);
  gardenPod(12.4, 45.6, false);
  W.spots.badgePod = [12.4, 0.812, 45.308];
  for (const [x, z, h] of [
    [0.4, 41.37, 0.96],
    [9.4, 42, 1.27],
    [9.429, 46.37, 0.96],
    [-0.388, 47.016, 1.204],
    [16.445, 42.538, 1.64],
    [18.437, 45.3, 1.38],
    [15.167, 46.844, 1.392],
    [-5.934, 41.51, 1.14],
  ]) {
    plant('roses', x, z, h);
    plant('fern', x + 0.34, z + 0.33, 0.442, 0, x);
    flowers(x - 0.47, z + 0.23, 0.46);
    solid(x - 0.147, z - 0.141, x + 0.16, z + 0.16, h * 0.45);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14;
    const p = cyl(
      scene,
      0.374,
      0.387,
      0.061,
      mat('stone', i % 2 ? 0xf4e1bd : 0xfaeedd),
      4 + cos(a) * 2.54,
      -0.03,
      44 + sin(a) * 2.04,
      8,
    );
    p.scale.x = 1.28;
    p.rotation.y = -a + PI / 2;
  }
  furniture('bistro', 17, 40.71, { size: 0.88, rot: 1 });
  prop(scene, 'aloe', 17, 40.71, { size: 0.225, y: 0.751, collide: false });
  borderGarden(19.422, 41.6, PI / 2, 1.02);
  for (const z of [41.5, 43.6]) {
    const x = 21.2 - (z - 41.5) * 0.27;
    const g = at(x, 0, z, -0.251);
    box(g, 0.071, 1.48, 1.922, pale(), 0, 0.1, 0);
    for (const d of [-0.97, 0.97]) cyl(g, 0.033, 0.036, 1.711, brass(), 0, 0, d);
    arc(
      g,
      [
        [0, 1.61, -0.972],
        [0, 1.88, 0],
        [0, 1.61, 0.972],
      ],
      0.038,
      brass(),
    );
    box(g, 0.058, 0.181, 1.339, pale(), 0, 1.559, 0);
    solid(x - 0.16, z - 0.96, x + 0.16, z + 0.96, 1.8);
  }
}

export function fireside(W, lights) {
  const trim = mat('deck', 0xbc8655),
    steel = flat(0x6b6f71, { roughness: 0.45, metalness: 0.38 });
  const gold = brass();
  const coalGeometry = new T.DodecahedronGeometry(0.047, 0);
  W.fires = [];
  for (const z of [29.4, 33.4]) {
    const fire = at(18.5, 0, z);
    box(fire, 0.879, 0.093, 1.658, iron(), 0, 0, 0);
    box(fire, 0.928, 0.432, 1.712, mat('concrete', 0x99897e), 0, 0.07, 0, 1.068);
    box(fire, 0.74, 0.05, 1.501, iron(), 0, 0.485, 0);
    for (const s of [-1, 1]) {
      box(fire, 0.104, 0.048, 1.714, trim, s * 0.41, 0.498, 0);
      box(fire, 0.72, 0.048, 0.134, trim, 0, 0.498, s * 0.785);
    }
    for (let n = 0; n < 60; n++) {
      const coal = mesh(
        fire,
        coalGeometry,
        flat([0x382b28, 0x5e504a, 0x443831, 0x716059][n % 4]),
        ((n % 5) - 2) * 0.13 + sin(n * 21.31) * 0.031,
        0.534,
        sin(n * 31.71) * 0.037 + (Math.floor(n / 5) - 5.5) * 0.11,
      );
      coal.scale.set(1.5, 0.866, 1);
      coal.rotation.y = n * 71.317;
    }
    solid(18.05, z - 0.85, 18.95, z + 0.85, 0.551);
    W.fires.push([18.5, 0.56, z]);
    for (const s of [-1, 1]) {
      const x = 18.5 + s * 2.12;
      const sofa = wicker(x, z, (-s * PI) / 2, 2.534, 0, 0xd9a15a);
      cushion(sofa, -0.49, 0.625, -0.021, 0.355, 0.331, 0.17, mat('sail', 0x9cbea1)).rotation.set(
        -0.28,
        -0.441,
        0.11,
      );
      prop(scene, 'light', x - s * 0.565, z + 0.89, { size: 0.365, y: 0.015, collide: false });
    }
  }
  for (const x of [16.335, 20.6]) {
    stool(x, 31.43);
    prop(scene, 'tea', x, 31.4, { size: 0.478, y: 0.387, fit: 'w', collide: false });
  }
  for (const [x, z] of [
    [15.222, 31.05],
    [22.255, 35.21],
    [22.432, 29.568],
    [14.747, 36.974],
  ]) {
    plant('hazel', x, z, 2.397, 0, x * 1.146);
    planter(x - 0.285, z - 0.62, 0.938, 'pot');
  }
  borderGarden(19.112, 26.679, 0, 1.1);
  borderGarden(22.264, 32.795, PI / 2, 1.2);
  // The blanket station, with open cubbies and folded woven throws.
  const c = at(15.535, 0, 26.747);
  for (const s of [-1, 1]) box(c, 0.062, 1.428, 0.524, trim, 0.836 * s, 0, 0);
  for (let j = 0; j < 4; j++) box(c, 1.748, 0.049, 0.52, trim, 0, 0.106 + 0.43 * j, 0);
  for (let i = 0; i < 9; i++) {
    const x = ((i % 3) - 1) * 0.538,
      y = 0.156 + Math.floor(i / 3) * 0.43;
    const tone = [0x9b4732, 0xfad189, 0x748c86, 0xd2b9ab, 0xa7c2cf][i % 5];
    for (let j = 0; j < 3; j++)
      cushion(
        c,
        x,
        y + 0.051 + j * 0.093,
        0.02,
        0.481,
        0.102,
        0.441,
        j === 1 ? mat('plaid') : mat('wool', tone),
        0.039,
      );
  }
  sign(c, 'Blanket Fort', 0, 1.684, 0, 0, 1.26, 0.281, true);
  solid(14.65, 26.48, 16.42, 27.01, 1.465);
  // Far end of the terrace. A real picnic table and its two built-in seats.
  furniture('picnic', 18.6, 37.2, { size: 0.767, rot: 1 });
  const cabinet = at(20.617, 0, 37.5, PI);
  box(cabinet, 0.882, 1.683, 0.774, flat(0xa0a9ae, { metalness: 0.34 }), 0, 0, 0);
  box(cabinet, 0.898, 0.041, 0.788, steel, 0, 1.666, 0);
  for (let i = 0; i < 7; i++) box(cabinet, 0.522, 0.026, 0.044, iron(), 0, 1.051 + i * 0.056, 0.388);
  cyl(cabinet, 0.162, 0.17, 0.034, gold, 0.117, 1.699, 0, 16);
  sign(cabinet, 'IGNITE', 0, 0.754, 0.42, 0, 0.565, 0.145, true);
  solid(20.174, 37.11, 21.061, 37.889, 1.707);
  W.igniter = cyl(
    scene,
    0.107,
    0.111,
    0.074,
    W.garden.lamp(flat(0xed4127, { emissive: 0x451510 }), 0xa83e31),
    20.5,
    1.72,
    37.5,
    16,
  );
  W.spots.badgeTable = [18.6, 0.799, 37.2];
  W.spots.igniter = [20.5, 1.737, 37.5];
  sign(scene, 'GAS', 20.814, 1.34, 27.233, -PI / 2, 0.22, 0.079, true);
  const heater = at(21.91, 0, 31.409);
  turned(
    heater,
    0,
    0,
    0,
    [
      [0.265, 0],
      [0.29, 0.055],
      [0.218, 0.124],
      [0.195, 0.73],
      [0.05, 0.831],
      [0.044, 1.762],
      [0.146, 1.886],
      [0.142, 1.942],
    ],
    steel,
    16,
  );
  cyl(heater, 0.123, 0.119, 0.256, iron(), 0, 1.905, 0, 14);
  for (let i = 0; i < 7; i++) cyl(heater, 0.148, 0.147, 0.012, steel, 0, 1.92 + i * 0.037, 0, 14);
  turned(
    heater,
    0,
    2.146,
    0,
    [
      [0.489, 0],
      [0.48, 0.041],
      [0.198, 0.197],
      [0, 0.227],
    ],
    flat(0xbfb3a4, { side: T.DoubleSide }),
    16,
  );
  solid(21.702, 31.185, 22.132, 31.65, 2.372);
  const c1 = [14.08, 3.44, 26.816],
    c2 = [22.89, 3.53, 27.12],
    c3 = [14.08, 3.56, 35.51],
    c4 = [22.216, 3.41, 35.182];
  for (const [x, y, z] of [c2, c4]) {
    cyl(scene, 0.037, 0.055, y, steel, x, 0, z);
    solid(x - 0.042, z - 0.047, x + 0.042, z + 0.047, y);
  }
  shade(c1, c2, [18.4, 3.937, 31.3], 0xf8c57a);
  shade([14.05, 3.268, 30.44], c3, c4, 0xffedc1);
  shade(c2, [21.942, 3.57, 33.614], [17.75, 3.02, 30.777], 0xffdb90);
  lights([c1, c4, c2], 0.528);
  lights([c3, [21.91, 2.391, 31.41], c1], 0.339);
  lights([c2, [14.041, 3.345, 32.228], c4], 0.346);
  lights([c4, [14.1, 3.36, 38.41], c3], 0.311);
}

// Gas flames issue from two rows along the coals. Each ring tapers and
// bends with height, so the fire has volume even when seen from above.
export function lightTables(W) {
  const geometry = new T.BufferGeometry(),
    p = [],
    jets = [],
    indices = [];
  for (let j = 0; j < 32; j++) {
    const start = p.length / 3,
      phase = 7.895 * j;
    for (let k = 0; k <= 7; k++) {
      for (let m = 0; m < 6; m++) {
        const a = (TAU * m) / 6;
        p.push(cos(a), k / 7, sin(a));
        jets.push(((j % 2) - 0.5) * 0.216 + 0.064 * sin(j * 3.722), -0.62 + (1.24 * j) / 31, phase);
        if (k !== 7) {
          const b = start + k * 6,
            l = b + m,
            r = b + ((m + 1) % 6);
          indices.push(l, l + 6, r, r, l + 6, r + 6);
        }
      }
    }
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geometry.setAttribute('jet', new T.Float32BufferAttribute(jets, 3));
  geometry.setIndex(indices);
  const clock = { value: 0 };
  const material = new T.ShaderMaterial({
    uniforms: { time: clock },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec3 jet;
      uniform float time;
      varying float height;
      void main(){
        height=position.y;
        float h=height;
        float seed=jet.z;
        float t=seed+time*(8.5+2.9*sin(seed));
        float f=sin(t-4.*h)+.71*sin(t*2.71-h*5.);
        float size=.20+.066*cos(seed+.524*time)+.044*f;
        vec2 bend=vec2(.022*f+.011*cos(seed),.025*sin(t-h*6.)) * h;
        float width=.045*(1.4-h)*(1.-pow(h,2.))*(1.+.228*f);
        vec2 at=jet.xy+bend+position.xz*width;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(at.x,h*size,at.y,1.);
      }`,
    fragmentShader: `
      varying float height;
      void main(){
        vec3 amber=mix(vec3(1.,.88,.31),vec3(1.,.179,.012),smoothstep(.124,.74,height));
        amber=mix(vec3(.22,.337,1.),amber,smoothstep(0.,.136,height));
        gl_FragColor=vec4(amber,.921*(1.-smoothstep(.34,1.,height)));
        #include <colorspace_fragment>
      }`,
  });
  const lamps = [],
    flames = [];
  for (const [x, y, z] of W.fires) {
    const light = new T.PointLight(0xff913c, 0, 7, 1.59);
    light.position.set(x, y + 0.382, z);
    lamps.push(light);
    const group = at(x, y - 0.016, z);
    group.add(new T.Mesh(geometry, material));
    for (let k = -2; k <= 2; k++) {
      const glow = new T.Sprite(
        new T.SpriteMaterial({
          color: 0xff7d24,
          map: W.T.glow,
          opacity: 0.464,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      glow.position.set(0, 0.113, k * 0.26);
      glow.scale.set(0.646, 0.671, 1);
      group.add(glow);
    }
    flames.push(group);
  }
  W.sources.push(...lamps);
  W.setFire = (lit) => {
    W.fireOn = lit;
    flames.forEach((g) => (g.visible = lit));
    if (!lit) lamps.forEach((l) => (l.intensity = 0));
  };
  W.setFire(false);
  W.tickers.push((_, t) => {
    if (!W.fireOn) return;
    clock.value = t;
    lamps.forEach(
      (l, i) =>
        (l.intensity = (3.55 + 5.95 * (W.night || 0)) * (1 + sin(t * 17 + i) * 0.078 + sin(t * 7.3) * 0.084)),
    );
  });
}

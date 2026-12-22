// Fit individual hard surfaces to the scenery before the navigation grid
// and player index are built. Local +Z faces the front of the furniture.
import { scene, prop, solid } from './engine.js';

export function localBoxes(x, y, z, yaw, scale = 1, hit = solid) {
  const c = Math.cos(yaw) * scale,
    s = Math.sin(yaw) * scale;
  return (u, v, width, depth, top, bottom = 0) => {
    const a = x + c * u + s * v,
      b = z - s * u + c * v;
    const rx = (Math.abs(c) * width + Math.abs(s) * depth) / 2;
    const rz = (Math.abs(s) * width + Math.abs(c) * depth) / 2;
    return hit(a - rx, b - rz, a + rx, b + rz, y + scale * top, y + scale * bottom);
  };
}

// Measured in fractions of the model height. A seat, its back and its
// supports are distinct so a rat can slip underneath the open chairs.
export function seatContact(model, height, hit = solid) {
  const { x, y, z } = model.position;
  const part = localBoxes(x, y, z, model.rotation.y, height, hit);
  switch (model.name) {
    case 'dining':
      part(0, 0.067, 0.42, 0.407, 0.445, 0.297);
      part(0, -0.189, 0.391, 0.111, 0.989, 0.39);
      for (const side of [-1, 1]) {
        part(side * 0.156, -0.147, 0.042, 0.048, 0.316);
        part(side * 0.166, 0.242, 0.046, 0.046, 0.316);
      }
      break;
    case 'lounge':
      part(0, 0.045, 0.108, 0.121, 0.28);
      part(0, 0.167, 0.588, 0.572, 0.49, 0.243);
      part(0, -0.286, 0.56, 0.217, 0.957, 0.486);
      break;
    case 'swivel':
      part(0, 0, 0.087, 0.089, 0.377);
      part(0, 0.01, 0.42, 0.39, 0.431, 0.355);
      part(0, -0.21, 0.398, 0.114, 0.986, 0.413);
      break;
    case 'settee':
      part(0, 0.021, 1.89, 0.715, 0.459);
      part(0, -0.256, 1.86, 0.21, 0.953, 0.449);
      break;
    case 'sofa3':
      part(0, 0.026, 2.05, 0.71, 0.493);
      part(0, -0.27, 1.967, 0.229, 0.938, 0.415);
      for (const side of [-1, 1]) part(side * 1.043, 0.026, 0.2, 0.636, 0.744, 0.348);
      break;
    case 'armchair':
      part(0, 0.018, 0.71, 0.612, 0.458);
      part(0, -0.246, 0.65, 0.164, 0.971, 0.429);
      break;
  }
}

// The park benches are scaled by width. The other dimensions are in
// fractions of model height, measured from the same local frame as prop.
export function furniture(name, x, z, options) {
  const model = prop(scene, name, x, z, { ...options, collide: false });
  const y = model.position.y,
    size = options.size;
  const part = localBoxes(x, y, z, model.rotation.y, size);
  // Narrow braces support paws without forcing the lens inside the
  // animal, or hiding an object in sight beyond a low stretcher.
  const bar = (...dimensions) => {
    part(...dimensions).grate = true;
  };
  const sides = [-1, 1];
  switch (name) {
    case 'lounge_chair':
      part(0, -0.098, 0.788, 0.694, 0.5, 0.109);
      part(0, 0.347, 0.81, 0.196, 1, 0.109);
      for (const side of sides) {
        part(side * 0.463, 0.021, 0.139, 0.848, 0.8, 0.109);
        for (const v of [-0.359, 0.402]) part(side * 0.488, v, 0.087, 0.087, 0.109);
      }
      break;
    case 'bench':
      part(0, -0.007, 0.976, 0.244, 0.221, 0.194);
      part(0, 0.143, 0.976, 0.062, 0.464, 0.221);
      for (const s of sides) {
        part(s * 0.468, 0.144, 0.053, 0.076, 0.475);
        part(s * 0.468, -0.134, 0.053, 0.044, 0.284);
        part(s * 0.467, -0.015, 0.067, 0.334, 0.312, 0.284);
      }
      break;
    case 'bistro':
      // The narrow folding chairs sit at different angles. Keep the
      // lowered slats and chair backs distinct from the square table.
      part(-0.026, 0.076, 0.806, 0.808, 0.853, 0.832);
      bar(-0.026, 0.076, 0.69, 0.023, 0.832, 0.455);
      for (const side of sides) {
        bar(-0.026 + 0.357 * side, 0.076, 0.038, 0.523, 0.832);
        bar(-0.032 + 0.215 * side, -0.546 + 0.032 * side, 0.057, 0.457, 0.436);
        bar(0.069 + 0.206 * side, 0.594 - 0.075 * side, 0.078, 0.448, 0.436);
      }
      part(-0.032, -0.477, 0.433, 0.402, 0.457, 0.403);
      bar(0.024, -0.852, 0.458, 0.127, 0.995, 0.42);
      part(0.06, 0.546, 0.432, 0.398, 0.457, 0.403);
      bar(0.174, 0.908, 0.443, 0.127, 0.995, 0.42);
      break;
    case 'station':
      part(0, 0, 1.18, 0.59, 0.623, 0.602);
      for (const s of sides) part(s * 0.531, 0, 0.022, 0.548, 0.602);
      part(0, -0.15, 0.46, 0.039, 0.995, 0.729);
      part(0, -0.149, 0.072, 0.066, 0.76, 0.623);
      break;
    case 'desk':
      part(0, 0, 1.974, 0.918, 1, 0.932);
      part(0, 0, 1.92, 0.836, 0.933, 0.577);
      for (const u of sides) for (const v of sides) part(u * 0.934, v * 0.4, 0.052, 0.056, 0.58);
      break;
    case 'coffee':
      // The diagonal braces sit lower than the edge of the slab.
      part(0, 0, 1.538, 3.074, 1, 0.73);
      for (const s of sides) {
        part(0, s * 1.415, 1.526, 0.244, 0.082);
        for (const u of sides) part(u * 0.652, s * 1.415, 0.223, 0.234, 0.887);
      }
      break;
    case 'table':
      part(0, 0, 1.72, 3.372, 1, 0.892);
      // The 11.4 cm stretcher is low enough to cross on the bell-wire route.
      bar(0, 0, 0.158, 2.5, 0.11, 0.073);
      for (const s of sides) {
        part(0, s * 1.332, 1.29, 0.214, 0.148);
        part(0, s * 1.332, 0.25, 0.27, 0.895);
      }
      break;
    case 'table_round': {
      const r = size * 0.803;
      const slab = solid(x - r, z - r, x + r, z + r, y + size, y + 0.905 * size);
      Object.assign(slab, { cx: x, cz: z, outer: r });
      part(0, 0, 0.3, 0.314, 0.93);
      part(0, 0, 1.526, 0.068, 0.16);
      part(0, 0, 0.068, 1.526, 0.16);
      break;
    }
    case 'picnic':
      part(0, -0.019, 1.67, 3.921, 1, 0.936);
      for (const s of sides) {
        const end = 1.795 * s - 0.013;
        part(s * 1.273, 0, 0.445, 4.05, 0.469, 0.402);
        part(s * 1.273, -0.013, 0.052, 3.656, 0.408, 0.25);
        part(0, end + s * 0.055, 2.996, 0.04, 0.41, 0.245);
        for (const u of sides) {
          part(u * 0.75, end, 0.4, 0.074, 0.39);
          part(u * 0.36, end, 0.55, 0.074, 0.942, 0.39);
        }
      }
      break;
  }
  return model;
}

function gym() {
  // Plate storage, horizontal safety bars and top rails. The space
  // between the four rack uprights stays open, including below the bar.
  const x = -19.917,
    z = -3.54;
  for (const side of [-1, 1]) {
    const plates = z + side * 0.699,
      rail = z + side * 0.535;
    solid(x - 0.586, plates - 0.083, x - 0.183, plates + 0.083, 0.554, 0.125);
    solid(x - 0.529, rail - 0.04, x + 0.472, rail + 0.04, 0.966, 0.863);
    solid(x - 0.43, rail - 0.05, x + 0.486, rail + 0.05, 2.323, 2.22);
    const handle = -15.138 + side * 0.421;
    solid(handle - 0.029, 0.199, handle + 0.029, 0.688, 1.123, 1.058);
  }
}

function ratPark() {
  // Rear cushion of the daybed above the crawl space.
  solid(-13.502, 47.662, -10.498, 47.896, 1.022, 0.566);
  for (const [x, z, yaw] of [
    [-14.47, 39.78, -2.61],
    [-14.58, 41.35, -0.97],
    [-17.42, 40.5, 1.27],
    [-19.86, 35.31, 0.513],
  ]) {
    const chair = localBoxes(x, 0, z, yaw);
    // Suspended basket. The opening is at the front.
    chair(0, -0.644, 0.085, 0.121, 1.797);
    chair(0, -0.38, 0.732, 0.16, 1.498, 0.658);
    for (const side of [-1, 1]) chair(side * 0.466, -0.117, 0.127, 0.332, 1.446, 0.544);
  }
  for (const z of [36.8, 44.2]) solid(-24.657, z - 0.167, -24.235, z + 0.167, 1.096, 0.3);
  for (let i = 0; i < 8; i++) {
    const z = 36.95 + i * 1.01;
    solid(-22.986, z - 0.042, -22.894, z + 0.042, 0.421);
  }
}

export function setupSceneryContact(W) {
  gym();
  ratPark();
  // Pillars flank the front steps and the gate on Telegraph.
  for (const z of [4.851, 7.149]) {
    solid(19.77, z - 0.161, 20.158, z + 0.161, 0.389);
    solid(19.82, z - 0.113, 20.11, z + 0.113, 2.594, 0.389);
  }
  for (const [x, z] of [
    [31.7, 5.2],
    [31, 7.9],
  ])
    solid(x - 0.223, z - 0.223, x + 0.223, z + 0.223, 2);
  // The diagonal privacy screens have posts beyond their centre panels.
  for (const z of [41.5, 43.6]) {
    const screen = localBoxes(21.2 - (z - 41.5) * 0.27, 0, z, -0.251);
    for (const end of [-0.97, 0.97]) screen(0, end, 0.071, 0.071, 1.71);
  }
  // The registration sign hangs above the gap under the front desk.
  const [desk, front] = W.spots.registration;
  solid(desk - 0.757, front - 0.006, desk + 0.757, front + 0.036, 0.706, 0.386);
  // Upright piano supports, leaving a passage between the pedals.
  for (const z of [11.727, 13.143]) solid(0.637, z - 0.039, 0.917, z + 0.039, 0.762, 0.032);
  // Raised cartons in front of the Bayes refrigerator.
  for (let i = 0; i < 3; i++) {
    const x = -0.836 + i * 0.364,
      z = 36.978 - (i % 2) * 0.212;
    solid(x - 0.151, z - 0.151, x + 0.151, z + 0.151, 0.172);
  }
}

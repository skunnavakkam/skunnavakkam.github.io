import { makeCritter } from './critter.js';
import { bar, ground, bead, loop, at, arc, cyl, turned, hinge } from './chorus-art.js';
const { sin, cos, PI } = Math;
const lean = (p, g) => Math.atan2(p.x - g.parent.position.x, p.z - g.parent.position.z) - g.parent.rotation.y;

function siblings(g, m, sister) {
  const rat = makeCritter('rat');
  const size = sister ? 1.48 : 1.299;
  rat.mesh.material.color.setRGB(...(sister ? [1.74, 1.43, 1.33] : [1.34, 1.33, 1.23]));
  rat.group.scale.setScalar(size);
  g.add(rat.group);
  ground(g, m, 0.196 * size, 0.373 * size, 0.004, 0, -0.009);
  rat.mesh.material.emissiveMap = rat.mesh.material.map;
  rat.mesh.material.emissive.setRGB(0.174, 0.137, 0.114);
  const wrap = at(0, 0.003, 0.005, 0, rat.mesh.skeleton.bones[1]);
  const scarf = loop(wrap, sister ? m.rose : m.tie, 0, 0, 0, 0.012, 0.0029);
  scarf.scale.set(1, 1, 0.87);
  scarf.rotation.x = 1.91;
  bead(wrap, m.brass, -0.011, 0.009, 0, 0.0038, 0.003, 0.004, 8);
  if (sister) {
    for (const r of [-1, 1]) {
      const stick = at(-0.013 + r * 0.003, 0.009, 0, r * 0.317, wrap);
      bar(stick, [0, 0, 0], [0, 0.006, -0.021], 0.001, m.maple);
      bead(stick, m.ivory, 0, 0.006, -0.022, 0.0023);
    }
  } else {
    const bow = at(0.012, 0.004, 0.001, 0.39, wrap);
    for (const r of [-1, 1]) bead(bow, m.tie, 0, 0.001, r * 0.006, 0.0035, 0.005, 0.007, 9).rotation.x = r * 0.37;
    bead(bow, m.brass, 0, 0.001, 0, 0.0038);
  }
  rat.update(size * 2.8, 0, 0, false);
  return {
    height: 0.111 * size,
    tick(dt, t, p, wave, pos, pulse) {
      const delta = lean(pos, g) - rat.group.rotation.y + sin(t * 2.07 + size * 3) * 0.066;
      rat.group.rotation.y += Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * 4));
      rat.group.position.y = wave * 0.011 + pulse * 0.0054;
      rat.update(dt, 0, 0, false);
      if (pulse > 0) rat.mesh.skeleton.bones[2].rotation.x -= pulse * 0.125;
    },
    dispose() {
      rat.mesh.skeleton.dispose();
      rat.mesh.material.dispose();
    },
  };
}

// A retired washtub player. The tail wraps around the handle when he plays.
function opossum(g, m) {
  ground(g, m, 0.413, 0.769, 0.004, 0, -0.036);
  const trunk = hinge(at(0, 0, 0, 0, g));
  const spine = hinge(at(0, 0.118, -0.029, 0, trunk));
  const back = bead(spine, m.fur, 0, 0.011, -0.03, 0.099, 0.11, 0.172, 16);
  back.rotation.x = -0.133;
  bead(spine, m.lightFur, 0, -0.03, 0.048, 0.077, 0.068, 0.124, 14);
  const head = hinge(at(0, 0.034, 0.106, 0, spine));
  bead(head, m.fur, 0, 0.011, 0.006, 0.078, 0.073, 0.068, 15);
  const face = at(0, -0.009, 0.045, 0, head);
  face.rotation.x = 0.166;
  bead(face, m.lightFur, 0, -0.003, 0.002, 0.069, 0.058, 0.063, 14);
  const nose = at(0, -0.011, 0.017, 0, face);
  nose.rotation.x = PI / 2;
  turned(
    nose,
    0,
    0,
    0,
    [
      [0.058, 0],
      [0.045, 0.04],
      [0.02, 0.092],
      [0.009, 0.099],
    ],
    m.lightFur,
    14,
  );
  bead(nose, m.pink, 0, 0.101, 0, 0.017, 0.012, 0.013);
  let side;
  for (side of [-1, 1]) {
    bead(head, m.sock, 0.059 * side, 0.063, -0.015, 0.031, 0.042, 0.012, 11).rotation.z = -0.29 * side;
    bead(head, m.pink, 0.059 * side, 0.065, -0.009, 0.022, 0.028, 0.009, 10).rotation.z = -0.29 * side;
    const patch = at(0.041 * side, 0.009, 0.042, 0.546 * side, face);
    bead(patch, m.sock, 0.001, 0.002, -0.005, 0.025, 0.021, 0.009, 10).rotation.z = 0.634 * side;
    bead(patch, m.ink, 0, 0, 0.003, 0.009, 0.0095, 0.006, 11);
    bead(patch, m.pearl, 0.003, 0.004, 0.008, 0.0023);
    for (let i = 0; i < 3; i++)
      bar(
        face,
        [side * 0.023, -0.02 + i * 0.005, 0.079],
        [side * (0.089 + i * 0.009), -0.037 + i * 0.015, 0.096],
        0.00089,
        m.tin,
      );
    for (const z of [-0.121, 0.072]) {
      bead(trunk, m.sock, side * 0.061, 0.053, z, 0.024, 0.057, 0.039);
      bead(trunk, m.pink, side * 0.061, 0.015, z + 0.028, 0.021, 0.013, 0.049);
      for (let i = -1; i <= 1; i++)
        bead(trunk, m.ivory, side * 0.061 + 0.012 * i, 0.015, z + 0.077, 0.004, 0.005, 0.009, 7);
    }
  }
  const tie = loop(spine, m.green, 0, 0.004, 0.071, 0.071, 0.012, 24);
  tie.rotation.x = 1.3;
  bead(spine, m.brass, 0.074, 0.018, 0.071, 0.014, 0.015, 0.005);
  arc(
    trunk,
    [
      [0, 0.119, -0.168],
      [-0.06, 0.042, -0.258],
      [-0.159, 0.016, -0.269],
    ],
    0.017,
    m.fur,
    12,
  );
  arc(
    trunk,
    [
      [-0.154, 0.016, -0.269],
      [-0.224, 0.018, -0.19],
      [-0.236, 0.034, -0.049],
      [-0.197, 0.066, 0.027],
      [-0.177, 0.067, 0.001],
    ],
    0.011,
    m.pink,
    16,
  );
  return {
    height: 0.268,
    tick(dt, t, p, wave, pos, pulse) {
      const delta = lean(pos, g) - trunk.rotation.y;
      trunk.rotation.y += Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * 3.3));
      spine.position.y = 0.118 + 0.00275 * sin(2.4 * t) + 0.0065 * wave;
      head.rotation.y = 0.166 * sin(2.7 * t);
      head.rotation.x = 0.016 * sin(4 * t) - 0.17 * wave + 0.176 * pulse;
    },
  };
}
function starling(g, m) {
  ground(g, m, 0.273, 0.385, 0.004, 0, -0.014);
  const bird = hinge(at(0, 0, 0, 0, g));
  const body = hinge(at(0, 0.133, 0, 0, bird));
  const head = hinge(at(0, 0.068, 0.049, 0, body));
  const throat = bead(body, m.plume, 0, 0, -0.006, 0.073, 0.076, 0.119, 18);
  throat.rotation.x = -0.69;
  bead(body, m.plume, 0, 0.024, 0.031, 0.053, 0.06, 0.062, 14).rotation.x = -0.583;
  bead(head, m.plume, 0, 0.018, 0.013, 0.058, 0.061, 0.063, 16);
  bead(head, m.plume, 0, 0.042, 0.013, 0.055, 0.039, 0.057, 14);
  const jaw = hinge(at(0, 0.004, 0.066, 0, head));
  for (const upper of [true, false]) {
    const bill = at(0, upper ? 0.012 : 0, upper ? 0.056 : 0, 0, upper ? head : jaw);
    bill.rotation.x = PI / 2 + (upper ? 0 : 0.036);
    cyl(bill, 0.003, 0.018, 0.079, upper ? m.brass : m.bronze, 0, 0, 0, 7).scale.z = 0.563;
  }
  const wings = [];
  for (const s of [-1, 1]) {
    const eye = at(0.046 * s, 0.023, 0.043, 0.826 * s, head);
    bead(eye, m.brass, 0, 0, 0, 0.011, 0.011, 0.004, 12);
    bead(eye, m.ink, 0, 0, 0.0035, 0.009, 0.009, 0.005, 12);
    bead(eye, m.pearl, 0.0036, 0.0035, 0.008, 0.0024);
    const wing = hinge(at(s * 0.058, 0.036, -0.004, 0, body));
    wings.push(wing);
    for (let j = 0; j < 6; j++) {
      const feather = at(s * (0.007 + j * 0.001), -0.012 * j, -0.016 * j, 0, wing);
      feather.rotation.x = -0.67 + j * 0.052;
      bead(feather, j % 2 ? m.plume : m.sable, 0, 0, -0.044, 0.014, 0.023, 0.075, 12);
      bead(feather, m.pearl, s * 0.013, 0.002, -0.025, 0.0025, 0.0034, 0.009, 7);
      if (j < 4) bead(feather, m.green, s * 0.012, -0.006, -0.069, 0.002, 0.004, 0.029, 8);
    }
    const x = s * 0.023;
    bar(bird, [x, 0.076, 0.015], [x, 0.038, -0.015], 0.004, m.bronze);
    bar(bird, [x, 0.038, -0.015], [x, 0.007, 0.029], 0.004, m.bronze);
    for (let u = -1; u <= 1; u++) bar(bird, [x, 0.006, 0.025], [x + u * 0.018, 0.005, 0.079], 0.0027, m.bronze);
    for (let j = 0; j < 6; j++) {
      const angle = 0.385 + j * 0.294;
      bead(
        body,
        m.ivory,
        s * (0.034 + 0.011 * sin(angle)),
        0.03 - j * 0.009,
        0.071 - 0.011 * j,
        0.002,
        0.005,
        0.0036,
        7,
      );
    }
  }
  for (let i = -2; i <= 2; i++) {
    const v = at(i * 0.014, -0.039, -0.112, -i * 0.122, body);
    bead(v, i % 2 ? m.dark : m.sable, 0, 0, 0, 0.013, 0.008, 0.086).rotation.x = -0.285;
  }
  return {
    height: 0.289,
    tick(dt, t, p, wave, pos, pulse) {
      const delta = lean(pos, g) - bird.rotation.y;
      bird.rotation.y += Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * 7));
      body.position.y = 0.133 + 0.0025 * sin(t * 3.42) + 0.016 * wave;
      head.rotation.y = 0.32 * sin(t * 2.8) + 0.11 * sin(t * 6.41);
      head.rotation.x = 0.118 * sin(t * 4.1) - 0.066 - pulse * 0.196;
      jaw.rotation.x = pulse * 0.348 + wave * 0.425;
      wings.forEach(
        (wing, i) =>
          (wing.rotation.z = (i ? 1 : -1) * (0.035 + 0.032 * sin(t * 4.1) + 0.39 * wave + 0.108 * pulse)),
      );
    },
  };
}

export const band = {
  Ozzie: (g, m) => siblings(g, m, false),
  Frida: (g, m) => siblings(g, m, true),
  Tess: starling,
  Nibs: opossum,
};

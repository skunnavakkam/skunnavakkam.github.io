// A very small printing press made out of the things on the tea table.
import { THREE as T, flat, box, cyl, canvasTex } from './engine.js';
import { mesh, rod, at, turned, arc } from './details.js';
import { sphere } from './events/stage.js';
const { sin, cos, PI } = Math;

export function apple(a, r, paint, stalk, leaf) {
  const skin = turned(
    a,
    0,
    0,
    0,
    [
      [0, 0.111],
      [0.394, 0.059],
      [0.672, 0.218],
      [0.812, 0.468],
      [0.973, 0.885],
      [1, 1.258],
      [0.943, 1.456],
      [0.757, 1.617],
      [0.455, 1.681],
      [0.203, 1.552],
      [0, 1.429],
    ].map(([x, y]) => [x * r, y * r]),
    paint,
    20,
  );
  const v = skin.geometry.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const f = 1 + 0.029 * cos(5 * Math.atan2(v.getX(i), v.getZ(i)));
    v.setXYZ(i, v.getX(i) * f, v.getY(i), v.getZ(i) * f);
  }
  skin.geometry.computeVertexNormals();
  rod(a, [0, 1.461 * r, 0], [0.228 * r, 2.055 * r, 0.003], 0.081 * r, stalk);
  const blade = sphere(a, r, leaf, -r * 0.278, r * 1.929, -0.013, 9);
  blade.scale.set(0.518, 0.117, 0.24);
  blade.rotation.z = -0.393;
  blade.rotation.x = -0.418;
}

export function pipDinner(g) {
  const base = at(-0.121, -0.011, -0.112, -0.06, g);
  apple(base, 0.057, flat(0xc73325, { roughness: 0.438 }), flat(0x49240e), flat(0x739038));
  const card = at(0.033, 0, 0.016, 0.104, g);
  box(card, 0.212, 0.001, 0.137, flat(0x407e87), 0, 0, 0);
  const map = canvasTex(512, 320, (c, w, h) => {
    c.fillStyle = '#a6dad8';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#305475';
    c.lineWidth = 3;
    c.strokeRect(18, 17, w - 36, h - 34);
    c.fillStyle = '#244c5d';
    c.font = 'bold 29px Georgia,serif';
    c.fillText('LIGHTHAVEN   /   0', 37, 67);
    c.font = 'italic 44px Georgia,serif';
    c.fillText('Thursday', 54, 148);
    c.strokeRect(42, 197, 287, 2);
    c.beginPath();
    c.ellipse(391, 203, 63, 69, 0.281, 0, PI * 2);
    c.stroke();
    c.font = '24px Georgia,serif';
    c.fillText('Witness', 46, 254);
  });
  mesh(card, new T.PlaneGeometry(0.21, 0.136), flat(0xffffff, { map }), 0, 0.0015, 0).rotation.x = -PI / 2;
  const pip = at(0.056, 0.003, 0.019, 0.357, card);
  sphere(pip, 0.008, flat(0x482510), 0, 0.001, 0).scale.set(0.905, 0.605, 1.69);
  const pencil = at(0, 0.012, 0, 0, card);
  const axis = at(0, 0, 0, 0, pencil);
  axis.rotation.z = PI / 2;
  cyl(axis, 0.006, 0.006, 0.221, flat(0xe9a122), 0, -0.111, 0, 6);
  cyl(axis, 0.0017, 0.006, 0.016, flat(0xddbc80), 0, 0.11, 0, 12);
  cyl(axis, 0.00035, 0.0019, 0.006, flat(0x1b2731), 0, 0.126, 0, 6);
  cyl(axis, 0.0065, 0.0065, 0.017, flat(0x455046), 0, -0.124, 0, 12);
  cyl(axis, 0.006, 0.006, 0.011, flat(0xdf6855), 0, -0.135, 0, 12);
  let p = 0;
  return (t, play, dt) => {
    p = play?.press ? Math.min(1, p + dt * 0.617) : 0;
    const d = 0.5 - 0.5 * cos(p * PI),
      rise = Math.exp(-((d - 0.58) ** 2) * 91);
    pencil.position.z = -0.056 + 0.122 * d;
    pencil.position.y = 0.0087 + 0.0086 * rise;
    axis.rotation.y = -d * 19;
    pip.scale.y = 1 - 0.773 * Math.min(1, Math.max(0, (d - 0.53) * 8));
  };
}
export function milkJug(g) {
  const shell = flat(0xf7e4ba, { roughness: 0.24 });
  const blue = flat(0x234b74, { roughness: 0.3 });
  const jug = at(0, 0, 0, 2.234, g);
  const vessel = turned(
    jug,
    0,
    0,
    0,
    [
      [0, 0],
      [0.073, 0],
      [0.077, 0.008],
      [0.073, 0.015],
      [0.095, 0.049],
      [0.105, 0.094],
      [0.096, 0.144],
      [0.069, 0.189],
      [0.068, 0.218],
      [0.079, 0.241],
      [0.076, 0.245],
      [0.071, 0.241],
      [0.061, 0.218],
      [0.062, 0.189],
      [0.087, 0.145],
      [0, 0.143],
    ],
    shell,
    40,
  );
  const v = vessel.geometry.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const u = Math.max(0, (v.getY(i) - 0.204) * 24);
    const spout = Math.pow(Math.max(0, v.getX(i) / 0.079), 16) * u;
    v.setXYZ(i, v.getX(i) + 0.043 * spout, v.getY(i) + 0.018 * spout, v.getZ(i));
  }
  vessel.geometry.computeVertexNormals();
  arc(
    jug,
    [
      [-0.069, 0.206, 0],
      [-0.148, 0.218, 0],
      [-0.158, 0.161, 0],
      [-0.127, 0.101, 0],
      [-0.102, 0.085, 0],
    ],
    0.012,
    shell,
    22,
  );
  for (const [y, r, w] of [
    [0.005, 0.077, 0.005],
    [0.092, 0.106, 0.014],
    [0.109, 0.104, 0.004],
    [0.21, 0.069, 0.004],
  ]) {
    cyl(jug, r, r, w, blue, 0, y, 0, 36);
  }
  cyl(jug, 0.078, 0.078, 0.005, flat(0xfff9e7, { roughness: 0.29 }), 0, 0.148, 0, 32);
  arc(
    jug,
    [
      [0.004, 0.244, 0.076],
      [0.007, 0.234, 0.075],
      [-0.006, 0.223, 0.071],
      [0.002, 0.211, 0.068],
    ],
    0.0012,
    blue,
  );
}

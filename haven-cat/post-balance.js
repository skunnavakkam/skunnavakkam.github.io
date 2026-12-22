// The counter is part of the inn. The beam pivots in a single plane.
// The two baskets hang from independent pivots and stay upright.
import { mat, box, cyl, flat } from './engine.js';
import { at, rod, turned } from './details.js';
import { loop, sphere } from './events/stage.js';
import { apple } from './inn-pip.js';
import { enamel } from './post-enamel.js';
import { none } from './post-weigh.js';
const { PI, sin, cos, exp } = Math;
function metal(color) {
  return flat(color, { metalness: 0.467, roughness: 0.364, emissive: 0x291305 });
}
const capacity = 6;
function pan(beam, k, m) {
  const x = k * 0.371;
  const peg = at(x, 0, 0, 0, beam);
  const brass = m.gold;
  const t = at(0, -0.249, 0.008, 0, peg);
  sphere(peg, 0.023, m.copper, 0, 0, -0.012);
  // Keep the chains out of the player's line of sight.
  for (const s of [-1, 1]) {
    for (const z of [-0.073, 0.073]) rod(peg, [0, 0, -0.006], [s * 0.174, -0.216, z], 0.0032, brass);
  }
  const shell = turned(
    t,
    0,
    0,
    0,
    [
      [0, 0.002],
      [0.067, 0.002],
      [0.19, 0.029],
      [0.198, 0.042],
      [0.19, 0.047],
      [0.167, 0.029],
      [0, 0.026],
    ],
    brass,
    30,
  );
  shell.scale.z = 0.51;
  const rim = loop(t, 0.195, 0.0037, m.lip, 0, 0.047, 0);
  rim.scale.y = 0.51;
  const bulbs = [];
  for (let j = 0; j < capacity; j++) {
    const root = at(((j % 3) - 1) * 0.087, 0.032 + (j > 2 ? 0.047 : 0), j > 2 ? -0.019 : 0.037, (j - 3) * 0.04, t);
    apple(root, 0.042, m.polish, m.copper, m.leaf);
    bulbs.push(root);
  }
  return (angle, n = 0, swing = 0) => {
    peg.rotation.z = -angle + swing;
    for (let i = 0; i < bulbs.length; i++) {
      const b = bulbs[i];
      b.visible = i < n;
      b.position.x = ((i % 3) - (Math.min(3, n - (i > 2 ? 3 : 0)) - 1) * 0.5) * 0.087;
    }
  };
}

export function postOffice(root) {
  const a = at(0, 0, -0.034, 0, root);
  const m = {
    body: mat('cedar', 0x6e3527),
    wood: mat('cedar', 0xae7743),
    felt: mat('linen', 0x104145),
    gold: metal(0xdca450),
    copper: metal(0xa85932),
    lip: metal(0xffe695),
    polish: flat(0xda6530, { emissive: 0x741700, roughness: 0.318 }),
    leaf: flat(0x96bc82),
    ink: flat(0x211a1b),
  };
  box(a, 1.384, 1.273, 0.203, m.body, 0, 0.031, -0.135);
  box(a, 1.306, 0.656, 0.044, m.felt, 0, 0.544, -0.024);
  for (let j = 0; j < 15; j++) {
    const angle = PI * (0.15 + j * 0.05),
      x = cos(angle),
      y = sin(angle);
    const extent = j % 2 === 0 ? 0.29 : 0.274;
    rod(a, [x * 0.146, 0.789 + y * 0.146, 0.004], [x * extent, 0.789 + y * extent, 0.005], 0.003, m.copper);
  }
  for (const x of [-0.678, 0.678]) {
    box(a, 0.049, 1.267, 0.368, m.wood, x, 0.03, -0.037);
    box(a, 0.014, 1.233, 0.012, m.gold, x, 0.048, 0.145);
    for (const y of [0.047, 0.506, 1.101, 1.282]) {
      box(a, 0.062, 0.026, 0.399, m.copper, x, y - 0.009, -0.038);
      sphere(a, 0.0127, m.lip, x, y, 0.165);
    }
  }
  for (const y of [0, 1.264]) {
    box(a, 1.394, y ? 0.048 : 0.034, 0.396, m.body, 0, y, -0.027);
    box(a, 1.42, 0.019, 0.41, m.gold, 0, y + 0.018, -0.027);
  }
  for (const [r, y] of [
    [0.18, 0.629],
    [0.087, 0.644],
    [0.047, 0.681],
  ]) {
    cyl(a, r, r * 1.057, 0.029, m.gold, 0, y, 0.042, 24).scale.z = 0.588;
  }
  turned(
    a,
    0,
    0.686,
    0.043,
    [
      [0.068, 0],
      [0.071, 0.037],
      [0.043, 0.052],
      [0.031, 0.083],
      [0.026, 0.235],
      [0.053, 0.248],
      [0.046, 0.294],
      [0, 0.312],
    ],
    m.copper,
    16,
  );
  const beam = at(0, 0.972, 0.098, 0, a);
  for (const k of [-1, 1]) {
    rod(beam, [0, 0, 0], [k * 0.377, 0, 0], 0.011, m.gold, true);
    rod(beam, [0, -0.048, 0], [k * 0.371, 0, 0], 0.006, m.gold);
  }
  rod(beam, [0, 0.029, 0], [0, 0.125, 0], 0.01, m.lip, true);
  const plumb = cyl(beam, 0.057, 0.057, 0.041, m.gold, 0, -0.02, 0.014, 24);
  plumb.rotation.x = PI / 2;
  sphere(beam, 0.028, m.copper, 0, 0, 0.049);
  const left = pan(beam, -1, m),
    right = pan(beam, 1, m);
  const labels = enamel(a);
  const empty = { current: -1, book: { row: none, count: 0 }, prove: -1 };
  let prev;
  function animate(job = empty) {
    const row = job.book.row;
    let l = 0,
      r = 0;
    for (const ch of row) {
      if (ch === '1') l++;
      if (ch === '2') r++;
    }
    const t = job.time ?? 0;
    const dx = (job.sign ?? 0) * 0.172;
    const trans = job.locked ? exp(-5.62 * t) : 0;
    const angle = dx * (1 - trans * (cos(12 * t) + 0.468 * sin(12 * t))) + trans * 0.031 * sin(t * 16);
    const swing = sin(21 * t) * trans * 0.051;
    beam.rotation.z = angle;
    left(angle, l, swing);
    right(angle, r, -swing);
  }
  function draw(job = empty) {
    labels.draw(job);
    animate(job);
  }
  root.parent.userData.post = { draw, animate };
  draw();
  return (t, job) => {
    if (prev !== job) {
      prev = job;
      draw(job || empty);
    }
  };
}

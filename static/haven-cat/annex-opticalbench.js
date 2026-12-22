import {
  T,
  at,
  box,
  cyl,
  rod,
  face,
  flat,
  brass,
  copper,
  iron,
  trim,
  pale,
  luminous,
  ring,
  disc,
  post,
  tablet,
  textPlate,
  contact,
  lantern,
  haze,
  cabinet,
  easel,
} from './annex-art.js';
import { canvasTex } from './engine.js';
import { clack } from './sound.js';
import { towers, emitters, readers, glassAt, mouth, colourRay, exposed } from './annex-printlogic.js';
const { PI, sin, cos, abs } = Math;
const grid = (u) => (u - 1.5) * 1.939;
const level = (h) => 0.657 + h * 0.697;
const hues = [0xff8868, 0x69efba, 0x83adff];
const shades = ['#ff9375', '#88fdda', '#b8cfff'];
const filters = ['Amber', 'Jade', 'Cobalt'];
const sides = [0, -PI / 2, PI, PI / 2];
function terminal(r, port, h, send) {
  const [u, v] = mouth(port),
    x = grid(u),
    z = grid(v),
    y = level(h),
    yaw = sides[port >> 2];
  const g = at(x, 0, z, yaw, r.fixed);
  post(g, 0, 0, 0, y + 0.063, 0.133, brass());
  cyl(g, 0.226, 0.321, 0.127, trim(), 0, 0, 0, 8);
  disc(g, 0, y, 0, 0.284, 0.271, iron());
  ring(g, 0, y, 0.127, 0.262, 0.038, brass());
  ring(g, 0, y, -0.136, 0.246, 0.016, brass());
  disc(g, 0, y, -0.146, 0.177, 0.035, copper());
  disc(g, 0, y, -0.166, 0.097, 0.036, brass());
  const metal = luminous(hues[h], 1.29);
  const lens = at(x, y, z, yaw, r.live);
  const shutter = disc(lens, 0, 0, 0.139, 0.208, 0.027, send ? metal : iron());
  const glow = haze(lens, 0, 0, 0.184, 0.776, hues[h], 0.393);
  for (const side of [0, PI])
    textPlate(
      g,
      0,
      y - 0.338,
      side ? 0.107 : -0.107,
      (send ? 'From ' : 'To ') + filters[h],
      0.794,
      0.179,
      side ? 0 : PI,
    );
  for (let i = 0; i <= h; i++) disc(g, (i - 0.5 * h) * 0.106, y + 0.241, 0.159, 0.041, 0.046, metal);
  contact(g, 0, 0, 0, 0.967, 1.051);
  r.block(x, z, 0.417, 0.461, y + 0.247);
  return (on) => {
    shutter.material = on ? metal : iron();
    glow.visible = on;
  };
}
function carriage(r, id) {
  const place = towers[id],
    x = grid(place % 4),
    z = grid(Math.floor(place / 4));
  const g = at(x, 0, z, 0, r.fixed),
    post0 = at(x, 0, z, 0, r.live);
  const copperTone = flat(0xa1bfca, { roughness: 0.181, metalness: 0.614 });
  cyl(g, 0.324, 0.399, 0.207, iron(), 0, 0, 0, 12);
  post(g, 0, 0, 0.054, 0.293, 0.206, copper());
  for (const h of [0.299, 0.993, 1.692, 2.387]) {
    ring(g, 0, h, 0, 0.354, 0.021, brass(), true);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) cyl(g, 0.031, 0.031, 0.069, brass(), i * 0.274, h - 0.027, j * 0.274);
  }
  for (const i of [-1, 1])
    for (const j of [-1, 1]) rod(g, [i * 0.274, 0.142, j * 0.274], [i * 0.274, 2.438, j * 0.274], 0.019, iron());
  cyl(g, 0.342, 0.361, 0.068, iron(), 0, 2.392, 0, 12);
  cyl(g, 0.086, 0.129, 0.09, brass(), 0, 2.446, 0, 12);
  for (let i = 0; i < 4; i++)
    textPlate(
      g,
      sin((i * PI) / 2) * 0.354,
      0.147,
      cos((i * PI) / 2) * 0.354,
      String(id + 1),
      0.214,
      0.145,
      (i * PI) / 2,
    );
  const blades = [];
  for (const bend of [-1, 1]) {
    const blade = at(0, 0, 0, (-bend * PI) / 4, post0);
    box(blade, 0.742, 0.454, 0.042, copperTone, 0, -0.227, 0);
    for (const y of [-0.241, 0.219]) box(blade, 0.782, 0.038, 0.061, brass(), 0, y, 0);
    for (const v of [-1, 1]) box(blade, 0.04, 0.491, 0.052, brass(), v * 0.368, -0.247, 0);
    for (const x of [-0.281, 0.24]) rod(blade, [x, -0.164, -0.025], [x + 0.098, 0.163, -0.025], 0.006, pale());
    blades.push(blade);
  }
  contact(g, 0, 0, 0, 1.261, 1.293);
  r.block(x, z, 0.588, 0.598, 2.459);
  return {
    x,
    z,
    change(glasses, reset, dt) {
      for (const [i, blade] of blades.entries()) {
        const h = (glasses[id] + 2 - i) % 3,
          target = level(h);
        const diff = target - blade.position.y;
        if (reset) blade.position.y = target;
        else if (abs(diff) > 0.015) blade.position.y = T.MathUtils.damp(blade.position.y, target, 13.363, dt);
        else blade.position.y = target;
      }
    },
  };
}
function opticalLine(r, h) {
  const color = hues[h];
  const g = at(0, level(h), 0, 0, r.live);
  const thick = new T.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.128,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const thin = new T.MeshBasicMaterial({ color });
  const tube = new T.CylinderGeometry(1, 1, 1, 6);
  const lines = [thin, thick].map((m) => {
    const pool = new T.InstancedMesh(tube, m, 33);
    pool.frustumCulled = false;
    g.add(pool);
    return pool;
  });
  const bulb = new T.MeshBasicMaterial({ color: 0xffefa4 });
  const flares = new T.InstancedMesh(new T.SphereGeometry(0.043, 8, 6), bulb, 33);
  flares.frustumCulled = false;
  g.add(flares);
  const rig = new T.Object3D();
  let route = [];
  const refresh = (path) => {
    route = [];
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1].map(grid),
        [x, z] = path[i].map(grid);
      const delta = Math.hypot(x - a, z - b);
      rig.position.set((x + a) / 2, 0, (z + b) / 2);
      rig.rotation.set(a === x ? PI / 2 : 0, 0, a === x ? 0 : PI / 2);
      for (const [j, line] of lines.entries()) {
        const rad = j ? 0.052 : 0.014;
        rig.scale.set(rad, delta, rad);
        rig.updateMatrix();
        line.setMatrixAt(i - 1, rig.matrix);
      }
      route.push({ a, b, dx: x - a, dz: z - b, delta });
    }
    for (const line of lines) {
      line.count = route.length;
      line.instanceMatrix.needsUpdate = true;
    }
    flares.count = route.length;
  };
  r.animate((dt, t) => {
    rig.scale.setScalar(1);
    rig.rotation.set(0, 0, 0);
    for (const [i, { a, b, dx, dz, delta }] of route.entries()) {
      const k = ((t * 2.434) / delta) % 1;
      rig.position.set(a + dx * k, 0, b + dz * k);
      rig.updateMatrix();
      flares.setMatrixAt(i, rig.matrix);
    }
    flares.instanceMatrix.needsUpdate = true;
  });
  return refresh;
}
function engravings(r, h) {
  const x = (h - 1) * 2.761,
    z = -5.451;
  const g = at(x, 0, z, 0, r.fixed);
  box(g, 2.632, 2.623, 0.147, trim(), 0, 0.719, 0);
  for (const side of [-1, 1]) {
    box(g, 2.557, 0.046, 0.044, brass(), 0, 2.009 + side * 1.194, 0.092);
    box(g, 0.041, 2.466, 0.044, brass(), side * 1.217, 0.804, 0.092);
  }
  const map = canvasTex(448, 448, () => {});
  const plate = new T.MeshBasicMaterial({ map });
  face(g, 0, 2.043, 0.124, 2.377, 2.377, plate);
  tablet(g, 0, 3.529, 0.122, filters[h], 1.526);
  r.block(x, z, 2.634, 0.165, 3.321, 0.689);
  const c = map.image.getContext('2d'),
    pixel = (i) => 224 + (i - 1.5) * 86;
  const ink = shades[h];
  return (glasses, ray) => {
    c.fillStyle = '#102633';
    c.fillRect(0, 0, 448, 448);
    c.lineCap = 'round';
    c.strokeStyle = '#3e6672';
    c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const u = pixel(i);
      c.beginPath();
      c.moveTo(26, u);
      c.lineTo(422, u);
      c.moveTo(u, 26);
      c.lineTo(u, 422);
      c.stroke();
    }
    for (const [i, tower] of towers.entries()) {
      const x = pixel(tower % 4),
        z = pixel(Math.floor(tower / 4)),
        m = glassAt(glasses, h, i);
      c.fillStyle = '#27465a';
      c.fillRect(x - 26, z - 26, 52, 52);
      c.strokeStyle = '#bb9864';
      c.lineWidth = 2;
      c.strokeRect(x - 26, z - 26, 52, 52);
      if (m) {
        const diag = m === 1 ? 21 : -21;
        c.lineWidth = 7;
        c.strokeStyle = '#f5e2b6';
        c.beginPath();
        c.moveTo(x - 21, z + diag);
        c.lineTo(x + 21, z - diag);
        c.stroke();
      }
      c.fillStyle = '#fbe1be';
      c.font = '18px Georgia,serif';
      c.fillText(i + 1, x - 26, z - 29);
    }
    const [sx, sz] = mouth(emitters[h]).map(pixel),
      [ex, ez] = mouth(readers[h]).map(pixel);
    c.strokeStyle = ink;
    c.lineWidth = 6;
    c.fillStyle = ink;
    c.fillRect(sx - 9, sz - 9, 18, 18);
    c.beginPath();
    c.arc(ex, ez, 12, 0, PI * 2);
    c.stroke();
    if (ray.lit) c.fill();
    c.beginPath();
    c.moveTo(sx, sz);
    for (const [x, z] of ray.path.slice(1)) c.lineTo(pixel(x), pixel(z));
    c.stroke();
    map.needsUpdate = true;
  };
}
export function archive(r) {
  const posts = towers.map((_, i) => carriage(r, i));
  const beams = emitters.map((port, h) => {
    terminal(r, port, h, true);
    return { line: opticalLine(r, h), draw: engravings(r, h), dial: terminal(r, readers[h], h, false) };
  });
  let stale = true;
  const shift = (i) => {
    r.s.glasses[i] = (r.s.glasses[i] + 1) % 3;
    stale = true;
    clack(0.812);
    if (exposed(r.s.glasses))
      r.mark('glass', [
        ['Three shutters', 'The light falls on three different plates. A stack of thin glass slides free.'],
        [
          'A note in Fen’s hand',
          'Every page of the atlas, copied in red, green and blue. If the originals are lost, try these at the kiln next door.',
        ],
        [
          'Fen',
          'The front page has a fold I couldn’t flatten. It made a little mountain in the middle of the sea.',
        ],
      ]);
    else r.save();
  };
  for (const [i, { x, z }] of posts.entries()) {
    r.action(
      x,
      0.597,
      z,
      () => (r.s.glass ? null : 'Raise stack ' + (i + 1)),
      () => shift(i),
      { radius: 0.983, lip: 0.496 },
    );
    r.action(
      x,
      2.514,
      z,
      () => (r.s.glass ? null : 'Raise stack ' + (i + 1)),
      () => shift(i),
      { radius: 0.547, lip: 0.497, above: 0.743, below: 0.457 },
    );
  }
  r.animate((dt, t, reset) => {
    if (stale || reset) {
      for (const [h, b] of beams.entries()) {
        const ray = colourRay(r.s.glasses, h);
        b.line(ray.path);
        b.draw(r.s.glasses, ray);
        b.dial(ray.lit);
      }
      stale = false;
    }
    for (const post of posts) post.change(r.s.glasses, reset, dt);
  });
  easel(
    r,
    -2.116,
    4.787,
    'Three colours',
    [
      [
        'The glass archive',
        'Each colour needs its own receiver at the same time. Raise a stack to move all three shutters up. The top one comes back at the bottom.',
      ],
      ['A hand on the north wall', 'Plans of all three beams. Light travels from the square to the circle.'],
    ],
    PI * 0.891,
  );
  for (const x of [-4.92, 4.935]) {
    const shelf = cabinet(r.fixed, x, 4.811, 1.419, 1.058, 0.725, 0, PI);
    r.block(x, 4.811, 1.409, 0.744, 1.058);
    lantern(shelf, 0.084, 1.058, 0, 1.051, 0x83d1ff);
    r.light(x, 1.571, 4.461, 0x58bfef, 6.36, 5.515);
  }
  r.light(-0.912, 2.443, 0.164, 0x64abe7, 7.379, 4.898);
}

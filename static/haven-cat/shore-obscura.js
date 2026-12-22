import {
  T,
  at,
  box,
  cyl,
  mat,
  flat,
  rod,
  ring,
  disc,
  cedar,
  brass,
  blue,
  red,
  iron,
  dice,
  face,
  plaque,
  haze,
  join,
  canvasTex,
  mesh,
} from './shore-art.js';
import { DECK as H } from './shore-coast.js';
import { view } from './shore-company.js';
import { boards, silk, holes, aligned, pin, project, outlines, screenZ, stepAperture } from './shore-aperture.js';
import { emblem } from './shore-harbor.js';
import { camera } from './engine.js';
const { PI, sin, cos, hypot, max, min, abs, atan } = Math;
const palette = ['#397f89', '#c88b39', '#c44d37'];
function lineArt(c, w, h, v) {
  const random = dice(771);
  const r = w / silk.w;
  const X = (x) => w * 0.5 + r * (x - silk.x),
    Y = (y) => h * 0.5 - r * (y - silk.y);
  const bg = c.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#173144');
  bg.addColorStop(1, '#214e58');
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  if (v) {
    // A few ink lines on the translucent cloth trace other features of the
    // scene. Like the surveyed boards they obey the pinhole projection.
    const draw = (points, fill, stroke = '#99b4a0', width = 2) => {
      c.beginPath();
      for (const [x, y, z] of points) {
        const q = project(v, { x, y, z, w: 1 });
        c.lineTo(X(q.x), Y(q.y));
      }
      c.strokeStyle = stroke;
      c.lineWidth = width;
      if (fill) {
        c.fillStyle = fill;
        c.fill();
        c.closePath();
      }
      c.stroke();
    };
    c.globalAlpha = 0.41;
    const water = project(v, { x: 137, y: 0, z: -181, w: 1 });
    const near = project(v, { x: 137, y: 0.71, z: 15, w: 1 });
    const y = Y(water.y),
      bottom = Y(near.y);
    c.fillStyle = '#457f87';
    c.fillRect(0, 0, w, y);
    c.fillStyle = '#29505b';
    c.fillRect(0, y, w, h - y);
    c.strokeStyle = '#b8c7a2';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
    for (let i = 0; i < 212; i++) {
      const u = w * random(),
        v = y - random() * (y - bottom);
      c.globalAlpha = 0.147 + 0.243 * random();
      c.fillStyle = i % 3 === 0 ? '#b0cfb4' : '#4f8b86';
      c.fillRect(u, v, 8 + 55 * random(), 1.17 + 1.4 * random());
    }
    c.globalAlpha = 0.328;
    draw(
      [
        [125.817, H, 8.71],
        [150.24, H, 8.71],
        [150.24, H, 28],
        [150.24, 1, 28],
        [150.24, 1, 8.71],
        [125.817, 1, 8.71],
      ],
      '#152831',
    );
    draw(
      [
        [130.21, H, 6.62],
        [130.606, 7.96, 6.62],
        [130.331, 8.68, 6.62],
        [131.21, 9.21, 6.62],
        [132.07, 8.68, 6.62],
        [131.812, 7.96, 6.62],
        [132.237, H, 6.62],
      ],
      '#d1c7a7',
    );
    draw(
      [
        [129.828, 7.26, 6.62],
        [132.544, 7.26, 6.62],
      ],
      null,
      '#2e4c4c',
      7,
    );
    for (const b of boards)
      draw(
        [
          [b.x, b.y, b.z],
          [b.x, 2, b.z],
        ],
        null,
        '#b2a770',
        6,
      );
    c.globalAlpha = 0.882;
    for (const [i, b] of boards.entries()) {
      const p = project(v, b),
        x = X(p.x),
        y = Y(p.y);
      c.save();
      c.translate(x, y);
      c.rotate(PI);
      c.shadowBlur = 12;
      c.shadowColor = '#cbf5d2';
      emblem(c, i, 0, 0, r * p.w);
      c.restore();
    }
  }
  c.globalAlpha = 0.466;
  for (let j = 0; j < 6; j++) {
    c.strokeStyle = '#619993';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(0, (j * h) / 5);
    c.lineTo(w, (j * h) / 5);
    c.stroke();
  }
  c.globalAlpha = 1;
  for (const [i, p] of outlines.entries()) {
    const x = X(p.x),
      y = Y(p.y);
    const d = r * p.w * 0.646;
    const k = v ? project(v, boards[i]) : null;
    const match = k && hypot(p.x - k.x, p.y - k.y) < 0.074;
    c.strokeStyle = match ? '#fff6c7' : '#dfa868';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y, d, 0, 2 * PI);
    c.stroke();
    c.beginPath();
    c.arc(x, y, d + 6, 0, 2 * PI);
    c.lineWidth = 1.3;
    c.stroke();
    if (!match) {
      c.globalAlpha = 0.624;
      c.fillStyle = '#d5b879';
      c.fillRect(x - 5, y - 0.8, 10, 1.61);
      c.fillRect(x - 0.8, y - 5, 1.62, 10);
      c.globalAlpha = 1;
    }
    for (let j = 0; j < 4; j++) {
      const u = sin((PI * j) / 2),
        v = cos((PI * j) / 2);
      c.beginPath();
      c.moveTo(x + u * d, y + v * d);
      c.lineTo(x + u * (d + 17), y + v * (d + 17));
      c.stroke();
    }
  }
  c.strokeStyle = '#b28e5d';
  c.lineWidth = 3;
  c.strokeRect(13, 13, w - 26, h - 26);
  for (let i = 0; i < 59; i++) {
    c.fillStyle = '#dcb576';
    c.fillRect((w * (i + 1)) / 60, h - 14, 1.7, i % 5 === 4 ? 13 : 6);
  }
  c.restore();
}
function projector(a) {
  const g = a.fixed;
  const lid = at(137.014, H, 29.833, 0, g);
  box(lid, 3.366, 2.685, 0.091, cedar(0x7d513b), 0, 0.443, 0);
  box(lid, 3.128, 2.411, 0.067, iron(), 0, 0.573, 0.044);
  for (const s of [-1, 1]) {
    box(lid, 3.344, 0.041, 0.134, brass(), 0, s === 1 ? 3.025 : 0.487, 0.061);
    rod(g, [137.014 + 1.404 * s, 3.41, 30.016], [137.014 + 1.404 * s, 5.581, 30.016], 0.023, brass());
  }
  const origin = at(137, 4.435, 29.994, 0, a.live);
  box(origin, 2.672, 0.338, 0.061, blue(), 0, -0.157, 0);
  for (let j = 0; j < 5; j++) disc(origin, -0.876 + j * 0.403, 0, 0.029, 0.022, 0.044, brass());
  const opening = at(0, 0, 0.028, 0, a.live);
  for (const [y, d, r, m] of [
    [0, 0.084, 0.314, cedar()],
    [0.011, 0.093, 0.243, brass()],
    [0.098, 0.138, 0.182, iron()],
    [0.162, 0.089, 0.157, brass()],
    [0.191, 0.081, 0.12, iron()],
  ]) {
    disc(opening, 0, 0, y, r, d, m, 27);
  }
  for (let j = 0; j < 8; j++)
    disc(opening, 0.213 * sin(j * PI * 0.25), 0.213 * cos(j * PI * 0.25), 0.078, 0.015, 0.02, iron());
  join(origin);
  join(opening);
  const shine = haze(a.live, 0, 0, 0, 0.911, 0xffefad, 0.372);
  const glint = disc(
    a.live,
    0,
    0,
    0,
    0.065,
    0.039,
    flat(0xffefb6, { emissive: 0xffc343, emissiveIntensity: 1.4 }),
  );
  const peephole = at(0, 0, 0, PI, a.live);
  box(peephole, 1.279, 0.867, 0.091, cedar(0x67412d), 0, -0.481, 0);
  disc(peephole, 0, 0, 0.039, 0.315, 0.108, brass());
  disc(peephole, 0, 0, 0.097, 0.209, 0.127, iron());
  disc(peephole, 0, 0, 0.171, 0.138, 0.054, flat(0x516976, { roughness: 0.329 }));
  join(peephole);
  box(g, 3.927, 2.774, 0.096, indigo(), 136.977, 3.114, 29.594);
  for (const x of [135.081, 138.831]) box(g, 0.104, 2.844, 0.114, brass(), x, 3.107, 29.51);
  for (const y of [3.152, 5.823]) box(g, 3.879, 0.105, 0.152, brass(), 136.983, y, 29.476);
  for (const x of [133.131, 141.039])
    plaque(g, x, 4.539, 29.596, 1.903, 0.66, x < 136 ? 'I R I S' : 'P H O T O', PI, '#40454f');
  const rays = boards.map((b) => {
    const m = new T.MeshBasicMaterial({
      color: b.color,
      transparent: true,
      opacity: 0.81,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    const object = mesh(a.live, new T.CylinderGeometry(0.013, 0.003, 1, 6), m);
    object.castShadow = object.receiveShadow = false;
    object.renderOrder = 3;
    return object;
  });
  const Y = new T.Vector3(0, 1, 0),
    D = new T.Vector3();
  return (v, on) => {
    const [x, y] = pin(v);
    origin.position.y = y;
    opening.position.set(x, y, 30.082);
    peephole.position.set(x, y, 29.43);
    shine.position.set(x, y, 30.391);
    glint.position.set(x, y, 30.305);
    shine.visible = glint.visible = on;
    for (const [i, b] of boards.entries()) {
      const ray = rays[i];
      ray.visible = on;
      if (!on) continue;
      const p = project(v, b);
      D.set(p.x - x, p.y - y, screenZ(v) - 30.336);
      ray.position.set(x, y, 30.336).addScaledVector(D, 0.5);
      ray.scale.y = D.length();
      ray.quaternion.setFromUnitVectors(Y, D.normalize());
    }
  };
}
const indigo = () => mat('siding', 0x355470);
function cloth(a) {
  const { x, y, w, h } = silk;
  const frame = at(x, y, 34, 0, a.live);
  const v = at(0, 0, 0, 0, frame);
  const map = canvasTex(1536, 546, (c, w, h) => lineArt(c, w, h, null));
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
  face(frame, 0, 0, 0, w, h, new T.MeshBasicMaterial({ map, side: T.DoubleSide, toneMapped: false }));
  for (const s of [-1, 1]) {
    box(v, w + 0.231, 0.061, 0.092, cedar(), 0, h * s * 0.5 - 0.03, 0);
    box(v, 0.068, h, 0.083, brass(), w * s * 0.5, -h * 0.5, 0);
    rod(v, [w * s * 0.5, h * 0.5, 0], [w * s * 0.5, h * 0.5 + 0.18, 0], 0.023, brass());
    ring(v, w * s * 0.5, h * 0.5 + 0.206, 0, 0.033, 0.013, iron(), true);
    box(a.fixed, 0.091, 0.071, 2.131, iron(), x + s * w * 0.5, y + h * 0.5 + 0.206, 34.089);
  }
  join(v);
  const c = a.block(x, 34, w, 0.061, y + h * 0.5, y - h * 0.5);
  c.envelope = { z1: 33, z2: 35.186 };
  const project = projector(a);
  const current = [0, 0, 0];
  let prev = false,
    moving = false;
  const sheet = map.image,
    ctx = sheet.getContext('2d');
  function sync(dt, t, reset) {
    const { s } = a;
    if (!reset && s.peg === prev && !moving && s.aperture.every((k, i) => k === current[i])) return;
    moving = false;
    for (let i = 0; i < 3; i++) {
      const goal = s.aperture[i],
        diff = goal - current[i];
      if (reset || abs(diff) < 0.018) current[i] = goal;
      else {
        current[i] += diff * min(1, dt * 9.71);
        moving = true;
      }
    }
    prev = s.peg;
    project(current, s.peg);
    const z = screenZ(current);
    frame.position.z = z;
    c.z1 = z - 0.039;
    c.z2 = z + 0.039;
    lineArt(ctx, sheet.width, sheet.height, s.peg ? current : null);
    map.needsUpdate = true;
  }
  a.on(sync);
  a.silk = () => {
    const z = frame.position.z,
      d = 36.631 - z;
    return view(
      [x, y + 0.002, 36.631],
      [x, y - 0.011, z],
      (360 / PI) * atan(max(2.244, 4.699 / camera.aspect) / d),
      true,
    );
  };
}
function wheel(a, x, z, dir, j) {
  const g = at(x, H + 0.039, z, dir, a.fixed);
  const m = cedar(0x895137);
  box(g, 0.496, 0.088, 0.367, iron(), 0, 0, 0);
  box(g, 0.38, 0.379, 0.219, m, 0, 0.067, 0);
  box(g, 0.405, 0.061, 0.228, brass(), 0, 0.389, 0);
  const wheel = at(x, H + 0.341, z, dir, a.live);
  const rotor = at(0, 0.012, 0.178, 0, wheel);
  ring(rotor, 0, 0, 0, 0.163, 0.022, brass());
  disc(rotor, 0, 0, 0, 0.068, 0.146, iron());
  for (let k = 0; k < 5; k++)
    rod(rotor, [0, 0, 0], [0.148 * sin(k * 0.4 * PI), 0.148 * cos(k * 0.4 * PI), 0], 0.013, brass());
  disc(rotor, 0, 0.162, 0.058, 0.031, 0.114, flat(palette[j]));
  join(rotor);
  const symbols = ['SIDE', 'LIFT', 'TRACK'];
  plaque(g, 0, 0.544, 0, 0.51, 0.162, symbols[j], 0, palette[j]);
  for (const side of [-1, 1]) rod(g, [0.184 * side, 0.411, 0], [0.184 * side, 0.593, 0], 0.012, iron());
  a.block(x, z, 0.482, 0.435, H + 0.473, H);
  a.on((dt, t, reset) => {
    const goal = (-2 * PI * a.s.aperture[j]) / holes[j];
    if (reset) rotor.rotation.z = goal;
    else
      rotor.rotation.z +=
        Math.atan2(sin(goal - rotor.rotation.z), cos(goal - rotor.rotation.z)) * min(1, dt * 11.346);
  });
  let watching = false,
    shot = null;
  function release() {
    if (a.frame === shot) a.frame = null;
    watching = false;
    shot = null;
  }
  a.onExit(release);
  a.on(() => {
    if (!watching) return;
    if (a.p.speed > 0.078 || a.p.busy || a.talking() || hypot(a.x - x, a.z - z) > 1.341) return release();
    a.frame = shot = a.silk();
  });
  a.action(
    x,
    H + 0.431,
    z,
    () => (a.s.minnow >= 2 ? '' : ['Slide the opening', 'Raise the opening', 'Move the silk'][j]),
    () => {
      a.s.aperture = stepAperture(a.s.aperture, j);
      a.save();
      if (!a.s.peg)
        return a.say([
          ['The wheel', 'The track rattles, but the light stays out. The shutters are still locked.'],
        ]);
      watching = true;
      a.frame = shot = a.silk();
    },
    { radius: 0.984, lip: 0.353 },
  );
}
function peg(a) {
  const h = H + 0.037;
  const latch = at(132.133, h, 30.576, 0, a.live);
  rod(latch, [0, 0, -0.199], [0, 0.118, -0.199], 0.012, iron());
  ring(latch, 0, 0.088, -0.133, 0.042, 0.011, red()).rotation.y = 1.517;
  box(latch, 0.033, 0.037, 0.172, brass(), 0, 0.069, -0.21);
  join(latch);
  const dark = haze(a.live, 132.173, h + 0.089, 30.449, 0.241, 0xce743b, 0.406);
  a.lamp(132.223, h + 0.088, 30.547, 0xffbb7f, 0.041, 1.561);
  const open = () =>
    a.p.form === 'rat' && a.y < h + 0.057 && abs(a.x - 132.119) < 0.464 && abs(a.z - 30.577) < 0.316;
  a.on(() => {
    latch.visible = dark.visible = !a.s.peg;
  });
  a.action(
    132.137,
    h + 0.084,
    30.524,
    () => (a.s.peg ? '' : open() ? 'Take out the peg' : 'Peer through the post slot'),
    () => {
      if (!open())
        return a.say([
          ['The slot', 'A short tunnel. Halfway through, a red loop holds the end of a shutter cord.'],
        ]);
      a.s.peg = true;
      a.save();
      a.say([
        [
          'The great camera',
          'Beyond the letter slot, a line of light strikes a white sheet.',
          () => view([133.081, 3.937, 30.223], [137.416, 4.197, 33.031], 65),
        ],
        ['You', 'The harbour’s come inside. It’s upside down.', a.silk],
      ]);
    },
    { radius: 1.18, free: true, priority: 0.16, above: 0.55 },
  );
}
export function obscura(a) {
  cloth(a);
  peg(a);
  for (const [j, [x, z, dir]] of [
    [133.931, 30.749, 0.369],
    [140.131, 30.839, -0.491],
    [141.209, 35.919, -1.072],
  ].entries())
    wheel(a, x, z, dir, j);
  const podium = at(137.127, H + 0.094, 35.737, 0, a.fixed);
  cyl(podium, 0.113, 0.214, 0.176, iron(), 0, 0, 0, 16);
  cyl(podium, 0.149, 0.131, 0.056, brass(), 0, 0.167, 0);
  cyl(podium, 0.078, 0.116, 0.036, red(), 0, 0.227, 0);
  plaque(podium, 0, 0.124, 0.177, 0.361, 0.121, 'PRINT', 0, '#853836');
  a.pillar(137.127, 35.737, 0.164, H + 0.354, H);
  a.action(
    137.127,
    H + 0.347,
    35.741,
    () => (a.s.minnow === 1 ? 'Expose a plate' : 'Study the silk'),
    () => {
      if (!a.s.peg)
        return a.say([
          [
            'The silk',
            'Three brass rings sewn into a blue rectangle. Somewhere beyond it is a squeak of hinges.',
            a.silk,
          ],
        ]);
      if (a.s.minnow !== 1 || !aligned(a.s.aperture)) {
        return a.say([
          [
            a.s.minnow !== 1 ? 'The silk' : 'The proof',
            a.s.minnow >= 2
              ? 'The three survey boards, standing on their heads.'
              : 'The painted signs on the water and the empty brass rings on the silk.',
            a.silk,
          ],
        ]);
      }
      a.s.minnow = 2;
      a.save();
      a.say([
        [
          'On the silk',
          'For a moment all three boards fit inside their frames. The plate slides into a black envelope.',
          a.silk,
        ],
        ['Minnow', 'There. It saw all three at once. Now look at what she kept in the red room.'],
      ]);
    },
    { radius: 1.301 },
  );
}

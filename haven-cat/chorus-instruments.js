import { T, tau, ground, at, round, bar, bead, loop, cyl, box, mesh, arc, turned, hinge } from './chorus-art.js';
const { sin, cos, PI } = Math;
const { damp, smoothstep, clamp } = T.MathUtils;
export const line = 0.157,
  level = 0.135,
  width = 0.56;
export const keyX = (k) => ((k - 1.5) * width) / 4;

function resonator(g, m, kind, lane) {
  const voice = kind ?? 'rose';
  const h = 0.088 + (3 - lane) * 0.023;
  const sign = lane < 2 ? -1 : 1;
  if (voice === 'reed' || voice === 'chrome') {
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.034,
        height = h + 0.083 + 0.021 * j * sign;
      const part = at(x, 0, 0, 0, g);
      turned(
        part,
        0,
        0,
        0,
        [
          [0.013, 0],
          [0.014, 0.022],
          [0.01, 0.035],
          [0.011, height - 0.023],
          [0.017, height - 0.008],
          [0.017, height],
          [0.012, height],
          [0.009, height - 0.019],
        ],
        j ? m.tin : m.brass,
        14,
      );
      cyl(part, 0.013, 0.011, 0.002, m.ink, 0, height - 0.011, 0, 12);
      loop(part, m.brass, 0, height, 0, 0.016, 0.002, 16);
      box(part, 0.014, 0.012, 0.004, m.ink, 0, 0.048 + j * 0.003, 0.009);
    }
  } else if (voice === 'glass') {
    const v = at(0, 0, 0, 0, g);
    turned(
      v,
      0,
      0,
      0,
      [
        [0.031, 0],
        [0.038, 0.012],
        [0.047, h * 0.44],
        [0.05, h * 0.71],
        [0.038, h],
        [0.032, h],
        [0.042, h * 0.69],
        [0.034, h * 0.39],
      ],
      m.enamel[lane],
      20,
    );
    loop(v, m.brass, 0, h, 0, 0.036, 0.004, 18);
    loop(v, m.ivory, 0, h * 0.5, 0, 0.048, 0.002, 18);
    cyl(v, 0.042, 0.035, 0.003, m.jade, 0, h * 0.578, 0, 17);
    const spoon = at(0.043, 0.036, 0, 0.309, v);
    spoon.rotation.z = -0.25;
    cyl(spoon, 0.004, 0.004, 0.135, m.tin, 0, 0, 0, 7);
    bead(spoon, m.tin, 0, 0.139, 0, 0.012, 0.024, 0.008);
  } else if (voice === 'heel' || voice === 'cup') {
    const d = at(0, 0.048, -0.012, 0, g);
    d.rotation.x = 0.768;
    cyl(d, 0.057, 0.054, 0.055, voice === 'heel' ? m.wine : m.copper, 0, 0, 0, 22);
    cyl(d, 0.052, 0.052, 0.008, m.ivory, 0, 0.053, 0, 22);
    for (const y of [0, 0.057]) loop(d, m.brass, 0, y, 0, 0.055, 0.003, 20);
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8;
      bar(
        d,
        [sin(a) * 0.055, 0, cos(a) * 0.055],
        [sin(a + 0.4) * 0.057, 0.058, cos(a + 0.4) * 0.057],
        0.0024,
        m.tin,
      );
    }
    bead(d, m.enamel[lane], 0, 0.061, 0, 0.023, 0.002, 0.023);
  } else if (voice === 'bow') {
    const z = -0.013;
    const harp = at(0, 0, z, 0, g);
    const top = 0.192 + lane * 0.015;
    for (const r of [-1, 1]) bar(harp, [r * 0.047, 0, 0], [r * 0.055, top, 0], 0.005, m.maple);
    arc(
      harp,
      [
        [-0.058, top, 0],
        [0, top + 0.014, 0],
        [0.058, top, 0],
      ],
      0.008,
      m.cherry,
      10,
    );
    for (let j = -2; j <= 2; j++)
      bar(harp, [j * 0.019, 0, 0], [j * 0.021, top + 0.01, 0], 0.0016, j ? m.brass : m.tin);
    bead(harp, m.enamel[lane], 0, top + 0.014, 0, 0.008);
  } else {
    const face = at(0, h * 0.51, -0.01, 0, g);
    face.rotation.x = PI / 3;
    const length = h + 0.024;
    round(face, 0, 0, 0, 0.105, 0.016, length, m.brass, 0.006);
    round(face, 0, 0.009, 0, 0.091, 0.005, length - 0.019, m.copper, 0.002);
    bar(face, [-0.044, 0.014, -0.017], [0.044, 0.014, -0.017], 0.002, m.brass);
    for (const a of [-1, 1]) cyl(face, 0.006, 0.006, 0.005, m.nickel, 0, 0.012, a * length * 0.339, 10);
  }
}
// A folding treadle. The same four-paw stance drives a different row of
// hammers in each room. The woodwork stays in the 3D scene after playing.
export function consoleCase(g, m, p) {
  const kind = p.voice ?? 'rose';
  const paint = {
    cup: m.wine,
    rose: m.jade,
    glass: m.blue,
    bow: m.ebony,
    reed: m.blue,
    chrome: m.dark,
    heel: m.wine,
  }[kind];
  ground(g, m, 1.168, 0.774, 0.002, 0, -0.04);
  for (const i of [-1, 1]) {
    for (const j of [-1, 1])
      turned(
        g,
        i * 0.314,
        0,
        j * 0.173,
        [
          [0.024, 0],
          [0.025, 0.023],
          [0.014, 0.033],
          [0.03, 0.049],
        ],
        m.ebony,
        12,
      );
  }
  round(g, 0, 0.057, -0.037, 0.738, 0.074, 0.504, m.ebony, 0.021);
  round(g, 0, 0.073, -0.042, 0.761, 0.026, 0.514, m.cherry, 0.009);
  box(g, 0.714, 0.022, 0.458, m.felt, 0, 0.084, -0.039, 0.736);
  round(g, 0, 0.136, -0.229, 0.723, 0.079, 0.118, paint, 0.019);
  round(g, 0, 0.178, -0.229, 0.717, 0.011, 0.118, m.maple, 0.004);
  for (const sign of [-1, 1]) {
    const x = sign * 0.323;
    round(g, x, 0.115, 0.015, 0.071, 0.074, 0.361, paint, 0.016);
    round(g, x, 0.154, 0.015, 0.046, 0.005, 0.338, m.brass, 0.002);
    for (const z of [-0.112, 0, 0.128]) {
      cyl(g, 0.009, 0.01, 0.006, m.bronze, x, 0.157, z, 10);
      box(g, 0.013, 0.0019, 0.002, m.ink, x, 0.163, z).rotation.y = z * 7;
    }
    round(g, sign * 0.36, 0.091, -0.221, 0.035, 0.068, 0.101, m.brass, 0.01);
    round(g, sign * 0.336, 0.082, 0.187, 0.055, 0.028, 0.051, m.brass, 0.008);
    const latch = at(sign * 0.24, 0.057, 0.217, 0, g);
    round(latch, 0, 0, 0, 0.041, 0.051, 0.009, m.brass, 0.004);
    box(latch, 0.021, 0.019, 0.009, m.bronze, 0, -0.004, 0.004);
    bead(latch, m.nickel, 0, 0.008, 0.012, 0.004);
  }
  const handle = at(0, 0.049, 0.216, 0, g);
  arc(
    handle,
    [
      [-0.078, 0.009, -0.01],
      [-0.067, 0.006, 0.036],
      [0, 0.008, 0.046],
      [0.067, 0.006, 0.036],
      [0.078, 0.009, -0.01],
    ],
    0.007,
    m.brass,
  );
  round(handle, 0, 0.007, 0.046, 0.108, 0.019, 0.018, m.ebony, 0.006);
  const badge = mesh(g, new T.PlaneGeometry(0.126, 0.047), m.stage, 0, 0.052, 0.218);
  badge.castShadow = false;
  const pawShadow = hinge(ground(g, m, 0.754, 0.251, 0.14, 0, -0.032));
  pawShadow.visible = false;
  const gears = [];
  if (p.design === 'clockwork') {
    for (const sign of [-1, 1]) {
      const rotor = hinge(at(0.325 * sign, 0.164, 0.011, 0, g));
      cyl(rotor, 0.035, 0.035, 0.009, m.bronze, 0, 0, 0, 18);
      loop(rotor, m.brass, 0, 0.011, 0, 0.025, 0.004, 18);
      for (let i = 0; i < 8; i++) {
        const arm = at(0, 0.009, 0, (i * PI) / 4, rotor);
        box(arm, 0.015, 0.009, 0.018, m.brass, 0, 0, 0.032);
      }
      bead(rotor, m.gem[sign < 0 ? 0 : 1], 0, 0.018, 0.029, 0.004);
      cyl(rotor, 0.006, 0.006, 0.011, m.ivory, 0, 0.009, 0, 8);
      gears.push(rotor);
    }
  }
  const keys = Array.from({ length: 4 }, (_, i) => {
    const x = keyX(i);
    const pad = hinge(at(x, level - 0.016, 0.002, 0, g));
    round(pad, 0, 0, 0, 0.131, 0.032, 0.334, m.ivory, 0.007);
    round(pad, 0, 0.016, 0.142, 0.12, 0.004, 0.032, m.enamel[i], 0.001);
    box(pad, 0.118, 0.006, 0.007, m.brass, 0, -0.008, 0.165);
    for (const sign of [-1, 1]) cyl(pad, 0.0047, 0.0047, 0.004, m.tin, 0.052 * sign, 0.015, -0.147, 8);
    const emblem = hinge(at(0, 0.021, 0.129, 0, pad));
    const stone = cyl(emblem, 0.015, 0.016, 0.003, m.gem[i].clone(), 0, 0, 0, [4, 24, 3, 6][i]);
    stone.userData.ownsPaint = true;
    stone.material.emissiveIntensity = 0.16;
    loop(emblem, m.brass, 0, 0.002, 0, 0.018, 0.002, 14);
    const voice = hinge(at(x, 0.184, -0.237, 0, g));
    resonator(voice, m, kind, i);
    const lever = hinge(at(x, 0.174, -0.168, 0, g));
    bar(lever, [0, 0.003, 0.042], [0, 0.095, -0.036], 0.003, m.nickel);
    bead(lever, m.enamel[i], 0, 0.093, -0.031, 0.014, 0.015, 0.012, 10);
    return { i, x, pad, lever, voice, stone, z: x, echo: 0, age: 2, held: false, press: 0, lift: 0 };
  });
  let sway = 0,
    gaze = 0,
    player,
    base;
  function announce(k, on = false) {
    if (k >= 0 && k < 4) {
      const mark = keys[k];
      mark.age = 0;
      mark.held = on;
    }
  }
  function perform(actor) {
    player = actor;
    base = g.parent;
    pawShadow.visible = !!actor;
    if (actor) {
      for (const key of keys) {
        key.age = 2;
        key.held = false;
      }
      sway = gaze = 0;
    } else for (const key of keys) key.held = false;
  }
  return {
    height: 0.337,
    keys,
    announce,
    perform,
    echo(k) {
      if (keys[k]) keys[k].echo = 1;
    },
    release(k) {
      keys[k].held = false;
    },
    tick(dt, t, params) {
      let shift = 0,
        count = 0;
      for (let i = 0; i < gears.length; i++) gears[i].rotation.y += (player ? 1.26 : 0.188) * (i ? 1 : -1) * dt;
      for (const a of keys) {
        a.age += dt;
        const time = a.held ? Math.min(0.094, a.age) : a.age;
        const drive = smoothstep(time, 0, 0.048) * (1 - smoothstep(time, 0.096, 0.204));
        a.press = drive;
        a.lift =
          0.017 * sin(PI * clamp(time / 0.051, 0, 1)) + 0.031 * sin(PI * clamp((time - 0.116) / 0.169, 0, 1));
        a.pad.position.y = level - 0.016 - 0.012 * drive;
        a.lever.rotation.x = -0.41 * drive;
        a.voice.rotation.z = sin(39 * a.age) * 0.041 * Math.exp(-11 * a.age);
        const sign = params.glow === a.i;
        a.echo = Math.max(0, a.echo - dt * 3.74);
        a.stone.material.emissiveIntensity = (sign ? 1.176 : 0.18) + drive * 2.28 + a.echo * 3.19;
        const weight = 1 - smoothstep(time, 0.111, 0.391);
        shift += (a.i - 1.5) * weight;
        count += weight;
      }
      if (!player) return;
      const actor = player.bodies[player.form];
      actor.eyeView(false);
      actor.group.visible = true;
      const v = shift / Math.max(count, 1);
      sway = damp(sway, v * 0.031, 19, dt);
      gaze = damp(gaze, -0.586 + 0.33 * v, 15, dt);
      for (const a of keys) {
        const contact = a.held ? 1 : 1 - smoothstep(a.age, 0.143, 0.285);
        const home = a.x * 0.59 + Math.sign(a.x) * 0.053;
        a.z = home + (a.x - home) * contact - sway - 0.008;
      }
      const paw = player.group;
      paw.position
        .set(sway, level + 0.004, -0.015)
        .applyAxisAngle(T.Object3D.DEFAULT_UP, base.rotation.y)
        .add(base.position);
      paw.rotation.set(0, base.rotation.y + PI / 2, 0, 'YXZ');
      actor.update(0, 0, 0, false, 0, gaze, false, 0, keys);
    },
  };
}
export function rig(at, camera, free = false) {
  const [x, y, z, yaw = 0] = at;
  const aspect = camera.aspect;
  const height = innerHeight;
  const sideways = innerWidth >= 480 && height <= 480;
  const thumb = height < 418 && !sideways;
  const targetWidth = Math.min(
    innerWidth * (sideways ? 0.476 : 0.732),
    Math.max(thumb ? 179 : 209, height * (free ? (thumb ? 0.538 : 0.655) : 0.57)),
    571,
  );
  const aim = free
    ? sideways
      ? 0.56
      : Math.min(0.602, Math.max(0.43, 1 - 181 / height))
    : aspect < 0.7
      ? 0.457
      : 0.491;
  const elevation = 0.639;
  const distance = 1.121;
  const bend = (width * height) / (2 * distance * targetWidth);
  const theta = elevation + Math.atan((0.5 - aim) * 2 * bend);
  const dot = new T.Vector3(0, level, line).applyAxisAngle(T.Object3D.DEFAULT_UP, yaw).add(new T.Vector3(x, y, z));
  const eye = new T.Vector3(0, distance * sin(elevation), distance * cos(elevation))
    .applyAxisAngle(T.Object3D.DEFAULT_UP, yaw)
    .add(dot);
  const focus = new T.Vector3(0, -sin(theta), -cos(theta)).applyAxisAngle(T.Object3D.DEFAULT_UP, yaw).add(eye);
  return { eye, focus, fov: (2 * Math.atan(bend) * 180) / PI, line: height * aim, span: targetWidth };
}

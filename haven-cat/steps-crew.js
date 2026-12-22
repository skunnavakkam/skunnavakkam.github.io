import { T, flat, mesh, box, cyl, rod, at, shadow, random, canvasTex, tau } from './steps-kit.js';
import { flatten } from './batch.js';
import { makeCritter } from './critter.js';
import { index } from './steps-state.js';
const { sin, cos, PI, abs, min, max, exp } = Math;
const shell = new T.SphereGeometry(1, 12, 8),
  oval = new T.SphereGeometry(1, 9, 6);
function shape(g, m, x, y, z, u, v, w, smooth = false) {
  const o = mesh(g, smooth ? shell : oval, m, x, y, z);
  o.scale.set(u, v, w);
  return o;
}
const bright = () => flat(0xfff0c5, { emissive: 0xffe2af, emissiveIntensity: 0.389 });
const black = () => flat(0x140e0c, { roughness: 0.189 });
const warm = () => flat(0xffbe38, { emissive: 0xffa128, emissiveIntensity: 0.189, roughness: 0.521 }).clone();
// Each moving limb stays a joint. Bake only the rigid details belonging
// to that bone, in its own coordinates, before attaching it to the rig.
function sew(g) {
  const sets = new Map();
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    const k = m.roughness < 0.61 || m.map ? m : 'fur';
    o.matrixWorld.premultiply(inv);
    if (!sets.has(k)) sets.set(k, []);
    sets.get(k).push({ o, custom: k !== 'fur' });
  });
  for (const [k, list] of sets) {
    const m = k === 'fur' ? new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }) : k;
    mesh(g, flatten(list), m);
  }
}
let grain;
function fur(color) {
  grain ??= canvasTex(256, 256, (g) => {
    const r = random(772515);
    g.fillStyle = '#efe5d8';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 6500; i++) {
      const x = r() * 256,
        y = r() * 256;
      g.beginPath();
      g.strokeStyle = r() > 0.45 ? 'rgba(63,32,18,.137)' : 'rgba(255,255,253,.38)';
      g.moveTo(x, y);
      g.lineTo(x + 1.916, y + 6.84 * r());
      g.lineWidth = 0.84;
      g.stroke();
    }
  });
  return flat(color, { map: grain, emissive: color, emissiveIntensity: 0.074, roughness: 0.873 });
}
function eyes(g, d, x, y, z, r, ring) {
  shape(g, ring, d * x, y, z, r * 1.09, r * 1.334, r * 1.61);
  shape(g, black(), d * (x + r * 0.36), y, z + 0.0013, r, r * 1.058, r * 1.17, true);
  shape(g, bright(), d * (x + r * 0.959), y + r * 0.42, z + r * 0.712, r * 0.237, r * 0.245, r * 0.278);
}
function taper(g, m, a, b, r, t, n = 7) {
  const p = new T.Vector3(...b).sub(new T.Vector3(...a));
  const o = mesh(
    g,
    new T.CylinderGeometry(t, r, p.length(), n),
    m,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
  );
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p.normalize());
  return o;
}
function brush(g, coat, white) {
  const tail = at(0, 0.116, -0.086, 0, g);
  const tufts = at(0, 0, 0, 0, tail);
  const marks = fur(0x683d2e),
    r = random(81012);
  function point(t) {
    return [sin(t * 5) * 0.009, t * 0.303 - 0.026 * sin(t * 7), -0.155 * sin(t * 2.96) - 0.016];
  }
  for (let j = 0; j < 19; j++) {
    const f = j / 19,
      i = point(f);
    const rad = 0.013 + 0.041 * sin(f * PI) ** 0.8;
    const p = point((j + 1) / 19);
    taper(tufts, coat, i, p, rad, rad * 0.917, 9);
    for (let m = 0; m < 15; m++) {
      const k = m * 2.399 + j,
        u = sin(k) * rad,
        v = cos(k) * rad,
        w = 1.09 + 0.34 * r();
      taper(
        tufts,
        m % 9 === 0 ? white : m % 4 === 1 ? marks : coat,
        [i[0] + u * 0.69, i[1], i[2] + v * 0.69],
        [p[0] + u * w, p[1] + r() * 0.036, p[2] + v * w],
        0.009,
        0.0006,
        4,
      );
    }
  }
  sew(tufts);
  return tail;
}
function mammal(g, tag, opossum, baby = false) {
  const coat = fur(opossum ? 0x726e6a : 0xb66839),
    white = fur(0xffeed8),
    dark = fur(opossum ? 0x413a39 : 0x693822);
  const nose = flat(opossum ? 0xcf8178 : 0x513334),
    ear = flat(opossum ? 0xa17b7f : 0xd88d74);
  const pivot = at(0, 0.131, -0.081, 0, g),
    frame = at(0, 0, 0, 0, pivot),
    face = at(0, 0.027, 0.244, 0, pivot);
  const newGold = flat(0xffe391);
  shape(frame, coat, 0, 0.005, 0.068, 0.082, 0.089, 0.163, true);
  shape(frame, coat, 0, 0.004, 0.166, 0.076, 0.081, 0.111, true);
  shape(frame, white, 0, -0.049, 0.124, 0.054, 0.045, 0.127, true);
  shape(frame, white, 0, -0.027, 0.216, 0.049, 0.042, 0.062, true);
  for (const d of [-1, 1]) shape(frame, coat, d * 0.043, 0.006, -0.026, 0.051, 0.066, 0.074, true);
  // An old strip from a raincoat is split along the shoulder so the animal
  // can run without it riding up over the chin.
  if (!opossum) {
    shape(frame, tag, 0, 0.013, 0.145, 0.083, 0.081, 0.092, true);
    for (const z of [0.077, 0.164]) {
      const q = mesh(frame, new T.TorusGeometry(0.078, 0.004, 5, 18), newGold, 0, 0.011, z);
      q.scale.y = 0.962;
    }
    for (const d of [-1, 1]) shape(frame, tag, d * 0.076, -0.001, 0.136, 0.008, 0.027, 0.046);
    shape(frame, tag, 0, 0.029, 0.202, 0.071, 0.062, 0.048);
  }
  sew(frame);
  const sleep = at(0, 0, 0, 0, face);
  shape(sleep, opossum ? white : coat, 0, 0.023, 0.017, 0.056, 0.054, 0.069, true);
  const muzzle = opossum ? 0.116 : 0.081;
  if (opossum) {
    taper(sleep, white, [0, 0.017, 0.053], [0, -0.009, muzzle], 0.045, 0.014, 9);
    shape(sleep, white, 0, 0.005, 0.056, 0.044, 0.039, 0.049, true);
  } else {
    shape(sleep, white, 0, 0.004, 0.056, 0.043, 0.028, 0.043, true);
    shape(sleep, coat, 0, 0.021, 0.057, 0.044, 0.029, 0.038, true);
  }
  shape(sleep, nose, 0, opossum ? -0.009 : 0.008, muzzle + 0.011, 0.012, 0.008, 0.01);
  for (const d of [-1, 1]) {
    const x = d * 0.037;
    if (opossum) {
      shape(sleep, dark, d * 0.048, 0.027, 0.034, 0.011, 0.019, 0.041).rotation.x = 0.219;
      shape(sleep, dark, x, 0.061, -0.013, 0.024, 0.026, 0.01).rotation.z = d * -0.396;
      shape(sleep, ear, x, 0.062, -0.007, 0.018, 0.02, 0.007);
    } else {
      shape(sleep, dark, x, 0.073, 0.004, 0.018, 0.032, 0.013, true).rotation.z = d * -0.272;
      shape(sleep, ear, x, 0.074, 0.011, 0.013, 0.026, 0.01).rotation.z = d * -0.237;
      taper(sleep, coat, [x, 0.096, 0.003], [x + d * 0.007, 0.123, -0.008], 0.011, 0.0007);
      shape(sleep, white, d * 0.049, 0.009, 0.041, 0.011, 0.019, 0.034).rotation.x = 0.216;
    }
    eyes(sleep, d, 0.045, 0.027, 0.051, 0.011, opossum ? dark : white);
    for (let n = -1; n <= 1; n++)
      rod(
        sleep,
        [d * 0.023, 0.001, muzzle - 0.016],
        [d * (0.069 + 0.009 * n), 0.002 + n * 0.011, muzzle + 0.011 * n],
        0.00053,
        bright(),
      );
  }
  sew(sleep);
  const tail = opossum ? at(0, 0.116, -0.116, 0, g) : brush(g, coat, white);
  if (opossum) {
    const pink = flat(0xd8a099);
    const pos = (t) => [
      0.061 * sin(t * 5),
      -0.106 * Math.sin(Math.min(1, t * 2.4) * 1.31) + 0.016 * t,
      -0.328 * t,
    ];
    for (let i = 0; i < 18; i++)
      taper(
        tail,
        i < 5 ? dark : pink,
        pos(i / 18),
        pos((i + 1) / 18),
        0.014 - 0.000624 * i,
        0.0134 - 0.000624 * i,
      );
    sew(tail);
  }
  const feet = [];
  for (const fore of [true, false])
    for (const d of [-1, 1]) {
      const leg = at(0.048 * d, -0.011, fore ? 0.174 : 0.004, 0, pivot);
      const limb = at(0, 0, 0, 0, leg);
      if (!fore) shape(limb, coat, d * 0.011, -0.015, -0.029, 0.036, 0.053, 0.052, true).rotation.x = -0.212;
      shape(limb, fore ? dark : coat, 0, -0.028, -0.013, 0.022, 0.048, 0.031).rotation.x = 0.31;
      taper(limb, dark, [0, -0.054, -0.023], [0, -0.111, 0.019], 0.018, 0.009);
      shape(limb, ear, 0, -0.112, 0.031, 0.013, 0.009, 0.028);
      for (let j = -1; j <= 1; j++)
        taper(
          limb,
          opossum ? ear : dark,
          [j * 0.006, -0.114, 0.038],
          [j * 0.009, -0.119, 0.063 - abs(j) * 0.008],
          0.0039,
          0.0022,
          5,
        );
      sew(limb);
      feet.push({ leg, d, fore });
    }
  let young;
  if (opossum && !baby) {
    young = at(0, 0.083, 0.069, 0, pivot);
    // Three joeys lie along her back. The eldest walks with the crew.
    for (let n = 0; n < 3; n++) {
      const d = n % 2 === 0 ? 1 : -1;
      const q = at(0, 0.003, (n - 1) * 0.069, d * 1.386, young);
      shape(q, coat, 0, 0, 0.006, 0.029, 0.031, 0.064);
      shape(q, white, 0, 0.016, 0.052, 0.021, 0.023, 0.029);
      shape(q, nose, 0, 0.011, 0.078, 0.006, 0.006, 0.005);
      for (const j of [-1, 1]) {
        shape(q, dark, 0.018 * j, 0.039, 0.041, 0.008, 0.012, 0.004);
        shape(q, black(), 0.018 * j, 0.018, 0.063, 0.004, 0.005, 0.005);
      }
    }
    sew(young);
  }
  let step = 0,
    move = 0;
  return (dt, t, v, gaze, active) => {
    step += ((dt * v) / (opossum ? 0.246 : 0.287)) * tau;
    move += (min(1, v * 3.9) - move) * (1 - exp(-dt * 15));
    const rest = 1 - move;
    pivot.rotation.x = (opossum ? -0.064 : -0.561) * rest + 0.032 * move * sin(step);
    pivot.position.y = 0.131 + 0.002 * sin(t * 2.28) + 0.004 * move * sin(2 * step);
    face.rotation.y = gaze * 0.627 + 0.074 * rest * sin(t * 1.923);
    face.rotation.x = -pivot.rotation.x + 0.081 * sin(t * 2.78) + 0.082 * move * cos(step) - (active ? 0.165 : 0);
    tail.rotation.y = (opossum ? 0.231 : 0.168) * sin(2.561 * t) + move * 0.117 * cos(step);
    tail.rotation.x = opossum ? -0.043 * sin(2 * t) : -0.121 + 0.182 * sin(t * 1.921) - move * 0.473;
    for (const { leg, d, fore } of feet) {
      const phase = step + (d > 0 ? PI : 0) + (fore ? 2.565 : 0);
      leg.rotation.x = move * 0.815 * sin(phase) - (fore && !opossum ? rest * 0.168 : pivot.rotation.x);
      leg.position.y = -0.011 + move * 0.015 * max(0, cos(phase));
      leg.rotation.z = fore && !opossum ? -rest * d * 0.198 : 0;
    }
  };
}
function pigeon(g, tag) {
  const grey = flat(0xacb7c9),
    ink = flat(0x273744),
    blue = flat(0x4d6b79),
    neck = flat(0x2a7470, { roughness: 0.46, metalness: 0.32 }),
    band = flat(0x703352);
  const foot = flat(0xaa5253),
    eye = flat(0xe09944),
    beak = flat(0x272432);
  const trunk = at(0, 0.123, -0.017, 0, g),
    frame = at(0, 0, 0, 0, trunk);
  shape(frame, grey, 0, 0, 0, 0.076, 0.073, 0.128, true).rotation.x = -0.136;
  shape(frame, blue, 0, 0.024, 0.067, 0.067, 0.072, 0.08, true);
  shape(frame, neck, 0, 0.072, 0.085, 0.047, 0.067, 0.054, true).rotation.x = -0.19;
  shape(frame, band, 0, 0.088, 0.092, 0.043, 0.032, 0.044);
  shape(frame, neck, 0, 0.112, 0.096, 0.039, 0.037, 0.041);
  for (let j = -3; j <= 3; j++) {
    const q = shape(frame, j % 2 ? blue : ink, j * 0.011, -0.004, -0.157, 0.017, 0.008, 0.084, true);
    q.rotation.order = 'YXZ';
    q.rotation.set(-0.146, -j * 0.063, 0.038 * j);
  }
  sew(frame);
  const head = at(0, 0.117, 0.098, 0, trunk);
  shape(head, blue, 0, 0.014, 0.012, 0.038, 0.042, 0.046, true);
  taper(head, beak, [0, 0.009, 0.049], [0, -0.0004, 0.102], 0.0112, 0.002);
  shape(head, bright(), 0, 0.016, 0.059, 0.013, 0.009, 0.017);
  for (const d of [-1, 1]) eyes(head, d, 0.032, 0.021, 0.032, 0.0068, eye);
  sew(head);
  const wings = [],
    feet = [];
  for (const d of [-1, 1]) {
    const wing = at(d * 0.061, 0.029, 0.049, 0, trunk);
    shape(wing, grey, 0.006 * d, 0, -0.043, 0.019, 0.053, 0.087, true);
    for (let j = 0; j < 7; j++) {
      const a = j / 7;
      const p = shape(
        wing,
        j > 4 ? ink : grey,
        d * (0.012 + 0.006 * a),
        -0.023 + 0.054 * a,
        -0.102 - 0.031 * a,
        0.008,
        0.014,
        0.083,
        true,
      );
      p.rotation.x = -0.014 + 0.175 * a;
    }
    for (let j = 0; j < 2; j++) {
      const p = shape(wing, ink, 0.022 * d, 0.002, -0.074 - 0.024 * j, 0.007, 0.041, 0.005);
      p.rotation.x = -0.297;
    }
    sew(wing);
    wings.push([d, wing]);
    const leg = at(0.025 * d, 0.083, 0.022, 0, g);
    taper(leg, foot, [0, 0, 0], [0, -0.076, -0.013], 0.006, 0.0046);
    for (let j = -1; j <= 1; j++)
      taper(leg, foot, [0, -0.076, -0.012], [j * 0.015, -0.079, 0.031 - abs(j) * 0.012], 0.004, 0.002);
    if (d > 0) cyl(leg, 0.009, 0.009, 0.019, tag, 0, -0.054, -0.007, 8);
    sew(leg);
    feet.push([d, leg]);
  }
  let u = 0;
  return (dt, t, speed, look, calling) => {
    const m = min(1, speed * 4);
    u += ((speed * tau) / 0.206) * dt;
    trunk.position.y = 0.121 + m * 0.008 * sin(u * 2);
    head.position.z = 0.098 + 0.025 * m * sin(u * 2);
    head.rotation.y = 0.139 * sin(4 * t) + look;
    head.rotation.z = calling ? 0.301 : 0.073 * cos(5.23 * t);
    for (const [d, wing] of wings) {
      const spread = calling ? 0.5 + 0.5 * sin(22 * t) : 0.011 * (1 + sin(t * 3.51));
      wing.rotation.set(0.041 + spread * 0.21, -d * spread * 1.216, d * spread * 0.318);
    }
    for (const [d, leg] of feet) {
      leg.rotation.x = m * 0.631 * sin(u) * d;
      leg.position.y = 0.083 + 0.011 * m * max(0, -d * cos(u));
    }
  };
}
function rig(g, name, tag, uniform) {
  const cat = name === 'anvil' || name === 'oat';
  const body = makeCritter(cat ? 'cat' : 'rat'),
    m = body.mesh.material;
  const size =
    { anvil: 1.167, oat: 0.482, dovetail: 1.298, host: 1.046, runt: 0.688, guest: 0.904 }[name] ?? 1.023;
  body.group.scale.setScalar(size);
  g.add(body.group);
  if (cat) {
    const big = name === 'anvil';
    const bones = body.mesh.skeleton.bones;
    const collar = bones.find((b) => b.name === 'neck')?.children.find((c) => c.isGroup);
    if (collar) {
      collar.visible = big;
      collar.children[0].material = tag;
      if (!big) {
        const seam = flat(0x2f8393),
          apron = flat(0xad4426);
        collar.children[3].visible = false;
        collar.children[0].scale.y = 1.53;
        const tab = at(0, -0.061, -0.002, 0, collar);
        const patch = box(tab, 0.063, 0.047, 0.008, seam, 0, -0.036, 0);
        patch.rotation.z = Math.PI * 0.25;
        for (const side of [-1, 1])
          mesh(tab, new T.TorusGeometry(0.0051, 0.00137, 4, 9), tag, side * 0.0063, -0.016, 0.006);
        uniform.apply = (s) => {
          collar.visible = s.chapter >= index.wash;
          patch.material = s.lookout ? seam : apron;
        };
      }
    }
    if (!big) bones.find((b) => b.name === 'head')?.scale.setScalar(1.225);
    const mask = m.onBeforeCompile;
    m.customProgramCacheKey = () => name + '-coat';
    m.onBeforeCompile = (s) => {
      mask(s);
      s.fragmentShader = s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      float pale = smoothstep(.13,.68,min(diffuseColor.g,diffuseColor.b));
      float grain = dot(diffuseColor.rgb,vec3(.325,.545,.13));
     ` +
          (big
            ? `
      vec3 soot = vec3(.059,.065,.068)*(.34+grain);
      diffuseColor.rgb=mix(soot,vec3(.86,.834,.78)*(.64+.55*grain),pale);
     `
            : `
      diffuseColor.rgb=mix(vec3(1.12,.692,.38)*(.326+grain*1.46),vec3(.97,.89,.746),pale);
     `),
      );
    };
  } else {
    m.color.setRGB(
      ...({
        dovetail: [3.17, 3.61, 4.24],
        host: [3.32, 2.84, 2.19],
        guest: [2.899, 1.947, 1.548],
        runt: [2.08, 1.864, 1.536],
      }[name] ?? [1.489, 1.454, 1.398]),
    );
    m.emissiveMap = m.map;
    m.emissive.setScalar(0.114);
    if (name === 'dovetail') {
      const p = at(0, 0.003, 0.001, 0, body.mesh.skeleton.bones[1]);
      const cape = shape(p, tag, 0, 0.008, -0.005, 0.015, 0.008, 0.013, true);
      cape.rotation.x = 0.23;
      const lapel = mesh(p, new T.TorusGeometry(0.0148, 0.0018, 5, 17), tag, 0, 0, 0.003);
      lapel.scale.y = 0.929;
      shape(p, bright(), 0.014, 0.004, 0.0005, 0.0026, 0.0026, 0.0026);
      const splint = body.mesh.skeleton.bones[12];
      cyl(splint, 0.0037, 0.0037, 0.006, flat(0x4499ac), 0, -0.004, 0, 8);
    } else {
      const patch = at(0, 0.009, 0.001, 0.18, body.mesh.skeleton.bones[1]);
      shape(patch, tag, 0, 0.002, -0.003, 0.0128, 0.007, 0.009, true);
      for (const d of [-1, 1]) shape(patch, flat(0x376f77), 0.006 * d, 0.007, -0.003, 0.0017, 0.0018, 0.003);
      uniform.apply = (s) => {
        patch.visible = s.chapter >= index.daylight;
      };
    }
  }
  return (dt, t, speed, gaze, calling, nap, turn) => {
    if (calling && speed < 0.041 && sin(t * 17) > 0.951) body.call();
    body.update(dt, speed / size, turn, false, 0, gaze, nap, 0);
  };
}
export const heights = {
  tansy: 0.338,
  anvil: 0.398,
  oat: 0.18,
  knox: 0.267,
  tiller: 0.216,
  dovetail: 0.128,
  host: 0.111,
  runt: 0.081,
  guest: 0.094,
  joey: 0.098,
};
export function volunteer(name, parent) {
  const tag = warm(),
    root = at(0, 0, 0, 0, parent),
    motion = at(0, 0, 0, 0, root);
  const h = heights[name] ?? 0.137;
  const w = name === 'tiller' ? 0.698 : h * 1.758;
  const shade = shadow(root, 0, 0, 0, w * 0.641, w * 1.117, 0.486);
  let pose;
  const uniform = {};
  if (name === 'tansy') pose = mammal(motion, tag, false);
  else if (name === 'tiller' || name === 'joey') {
    pose = mammal(motion, tag, true, name === 'joey');
    if (name === 'joey') motion.scale.setScalar(0.391);
  } else if (name === 'knox') pose = pigeon(motion, tag);
  else pose = rig(motion, name, tag, uniform);
  let previous = 0;
  function tick(dt, t, speed = 0, look = 0, call = false, nap = false, tilt = 0) {
    const yaw = root.rotation.y;
    const turn = max(-4, min(4, Math.atan2(sin(yaw - previous), cos(yaw - previous)) / max(0.036, dt)));
    previous = yaw;
    tag.emissiveIntensity = 0.159;
    motion.rotation.x += (tilt - motion.rotation.x) * (1 - exp(-13 * dt));
    pose(dt, t, speed, look, call, nap, turn);
  }
  return { root, motion, shade, tag, tick, name, h, clothes: uniform.apply };
}

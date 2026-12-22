// Fripouille by Guillaume Bolis and Street Rat by Sean Buckley. See credits.html.
// The cat GLB is in metres, facing +Z, with identity rotations at rest.
import { THREE as T, GLB } from './engine.js';
import { CX, CZ, INNER, LEVEL } from './basin.js';
import { tailChain } from './tail.js';
import { clone } from './vendor/SkeletonUtils.js';

const { sin, cos, PI, hypot, atan2, acos } = Math;
const { clamp, lerp, smoothstep, damp } = T.MathUtils;
const TAU = PI * 2;
const cycle = (x) => x - Math.floor(x);

// Periodic Hermite interpolation. The gallop follows the gather, launch, flight,
// reach and catch in Muybridge's Animal Locomotion, plate 719.
function sample(keys, t, k) {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  const n = keys.length,
    p = keys[(i + n - 1) % n],
    a = keys[i],
    b = keys[(i + 1) % n],
    c = keys[(i + 2) % n];
  const h = cycle(b[0] - a[0]),
    u = (t - a[0]) / h;
  const left = ((b[k] - p[k]) * h) / cycle(b[0] - p[0]);
  const right = ((c[k] - a[k]) * h) / cycle(c[0] - a[0]);
  return lerp(a[k], b[k], u * u * (3 - 2 * u)) + u * (1 - u) * ((1 - u) * left - u * right);
}

// Time, hip Z/Y, shoulder Z/Y, arch of the back, head height.
const RUN = [
  [0, -0.097, 0.201, 0.117, 0.2, 0.035, 0.229],
  [0.12, -0.104, 0.175, 0.124, 0.209, 0.022, 0.236],
  [0.255, -0.136, 0.17, 0.141, 0.231, 0.002, 0.251],
  [0.385, -0.149, 0.22, 0.149, 0.222, -0.006, 0.243],
  [0.5, -0.137, 0.236, 0.143, 0.181, 0, 0.21],
  [0.65, -0.113, 0.228, 0.125, 0.17, 0.013, 0.204],
  [0.775, -0.098, 0.216, 0.11, 0.187, 0.031, 0.217],
  [0.89, -0.091, 0.216, 0.107, 0.198, 0.04, 0.228],
];
// Paw Z, clearance and toe rotation during the recovery stroke. During
// stance the speed of each paw relative to the hips is exactly -speed.
const FORE = [
  [0, 0.278, 0, 0],
  [0.11, 0.135, 0, 0],
  [0.22, -0.008, 0, 0],
  [0.286, -0.039, 0.032, 0.64],
  [0.382, 0.003, 0.068, 1.09],
  [0.472, 0.107, 0.079, 1.16],
  [0.566, 0.171, 0.09, 1.06],
  [0.68, 0.265, 0.093, 0.715],
  [0.82, 0.339, 0.081, 0.33],
  [0.93, 0.335, 0.031, 0.045],
];
const HIND = [
  [0, 0.016, 0, 0],
  [0.11, -0.127, 0, 0],
  [0.22, -0.27, 0, 0],
  [0.32, -0.359, 0.053, 1.04],
  [0.437, -0.363, 0.115, 1.32],
  [0.565, -0.265, 0.122, 1.2],
  [0.69, -0.179, 0.081, 0.94],
  [0.81, -0.087, 0.061, 0.56],
  [0.94, 0.036, 0.031, 0.15],
];

function collar(neck) {
  const band = new T.Group();
  band.position.set(0, 0.0003, 0.042);
  band.rotation.x = -0.57;
  band.scale.set(1.057, 1.026, 1);
  neck.add(band);
  const leather = new T.MeshStandardMaterial({ color: 0x06777c, side: T.DoubleSide, roughness: 0.52 });
  const gold = new T.MeshStandardMaterial({ color: 0xffbd49, metalness: 0.48, roughness: 0.36 });
  const ring = new T.Mesh(new T.CylinderGeometry(0.053, 0.057, 0.017, 28, 1, true), leather);
  ring.rotation.x = PI / 2;
  ring.scale.z = 1.045;
  band.add(ring);
  for (const side of [-1, 1]) {
    const edge = new T.Mesh(new T.TorusGeometry(side > 0 ? 0.053 : 0.057, 0.0014, 5, 28), gold);
    edge.scale.y = 1.045;
    edge.position.z = side * 0.0084;
    band.add(edge);
  }
  const pendant = new T.Group();
  pendant.position.set(0, -0.056, 0.008);
  const tag = new T.Mesh(new T.SphereGeometry(0.012, 14, 10), gold);
  tag.position.y = -0.017;
  const loop = new T.Mesh(new T.TorusGeometry(0.005, 0.0017, 5, 10), gold);
  loop.position.y = -0.006;
  pendant.add(tag, loop);
  band.add(pendant);
  return pendant;
}

// Small local deformations of the artist's facial mesh, layered underneath
// the head bone. The eyelid rim meets along a very shallow arc in each eye.
function expressions(mesh, eye) {
  const g = (mesh.geometry = mesh.geometry.clone()),
    p = g.attributes.position;
  const morphs = Array.from(
    { length: eye ? 1 : 4 },
    () => new T.Float32BufferAttribute(new Float32Array(3 * p.count), 3),
  );
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      a = Math.abs(x),
      y = p.getY(i),
      z = p.getZ(i);
    const u = (a - 0.021) / 0.011,
      seam = 0.2986 + 0.00195 * u * u + 0.00126 * u;
    if (eye) {
      morphs[0].setXYZ(i, 0, (seam - y) * 0.976, -0.00038);
    } else {
      const r = hypot(u, (y - 0.3003) / 0.0086);
      const weight = (1 - smoothstep(r, 0.94, 1.71)) * smoothstep(z, 0.246, 0.26);
      morphs[0].setXYZ(i, 0, (seam - y) * weight, 0.00212 * weight);
      const ear = smoothstep(y, 0.316, 0.362) * smoothstep(a, 0.015, 0.036) * (1 - smoothstep(z, 0.238, 0.269));
      morphs[x < 0 ? 1 : 2].setXYZ(i, Math.sign(x) * 0.012 * ear, -0.011 * ear, -0.028 * ear);
      const jaw =
        smoothstep(z, 0.245, 0.28) * (1 - smoothstep(y, 0.249, 0.264)) * (1 - smoothstep(a, 0.017, 0.034));
      morphs[3].setXYZ(i, 0, -jaw * 0.009, -jaw * 0.002);
    }
  }
  g.morphAttributes.position = morphs;
  g.morphTargetsRelative = true;
  mesh.updateMorphTargets();
}

// Soft light reflected by the ground and a fine rim keep the coat readable
// in the shade of the sails, even when the lights are behind the animal.
function fur(material) {
  // Clip in the bind pose, leaving the real animated feet in view. Three
  // uses a separate depth material, so the whole animal still casts a shadow.
  const eyeCut = { value: 1 };
  const varyings = 'varying float restHeight; varying vec3 coatPosition; uniform float eyeCut;\n';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.eyeCut = eyeCut;
    shader.vertexShader =
      varyings +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      restHeight = position.y;`,
        )
        .replace(
          '#include <skinning_vertex>',
          `
      #include <skinning_vertex>
      coatPosition=(modelMatrix*vec4(transformed,1.)).xyz;
      // The eye camera stays level when the shoulders rise. Lead the
      // forearms back under that camera while retaining each paw's pose.
      if(eyeCut>0. && eyeCut<.2) {
        transformed.z -= eyeCut * 2.18 * smoothstep(.49,1.,position.y/eyeCut);
      }`,
        );
    shader.fragmentShader =
      varyings +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
      #include <clipping_planes_fragment>
      if(restHeight > eyeCut) discard;`,
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float edge = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);
      vec3 reflected = diffuseColor.rgb * vec3(.56,.515,.47);
      outgoingLight += max(reflected - outgoingLight, vec3(0.0)) * .72;
      outgoingLight += edge * (diffuseColor.rgb + vec3(.14,.09,.05)) * .43;
      if (coatPosition.y<${LEVEL + 0.018} && distance(coatPosition.xz,vec2(${CX}.0,${CZ}.0))<${INNER}) {
        float depth=${LEVEL}-coatPosition.y;
        outgoingLight *= mix(vec3(1.),vec3(.42,.73,.76),smoothstep(-.005,.083,depth));
        outgoingLight += (1.-smoothstep(.0,.007,abs(depth)))*vec3(.1,.16,.15);
      }
      #include <opaque_fragment>`,
    );
  };
  return eyeCut;
}

function makeCat() {
  const group = clone(GLB.fripouille.scene);
  const B = {};
  let mesh, eyes, eyeCut, whiskers;
  group.updateMatrixWorld(true);
  group.traverse((o) => {
    if (o.isBone) {
      B[o.name] = o;
      o.rest = o.getWorldPosition(new T.Vector3());
    }
    if (!o.isSkinnedMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    const m = (o.material = o.material.clone());
    if (m.name === 'SHD_frip') {
      mesh = o;
      expressions(o, false);
      m.normalScale.set(0.55, 0.55);
      m.map.anisotropy = 4;
      eyeCut = fur(m);
    } else if (m.name === 'SHD_eye') {
      eyes = o;
      expressions(o, true);
      m.roughness = 0.19;
      m.emissiveMap = m.map;
      m.emissive.setScalar(0.16);
    } else if (m.name === 'whiskers') whiskers = o;
  });
  const pendant = collar(B.neck);
  const legs = ['r', 'l'].flatMap((side, i) =>
    [true, false].map((front) => {
      const names = front ? ['Shoulder', 'Elbow', 'Wrist', 'Paw'] : ['Thigh', 'Knee', 'Hock', 'Paw'];
      const joints = names.map((s) => B[side + (front ? 'F' : 'H') + s]);
      const lengths = [],
        angles = [];
      for (let j = 1; j < 4; j++) {
        const { y, z } = joints[j].position;
        lengths.push(hypot(y, z));
        angles.push(atan2(z, -y));
      }
      return { front, side: i, joints, lengths, angles, targets: joints.map((j) => j.rest.clone()) };
    }),
  );
  // Solve the limbs in the sagittal plane. The wrist/hock folds separately
  // from the elbow/knee, allowing the toes to curl without bending the paw.
  function solve(leg, weight, curl, toe) {
    const {
      front,
      joints,
      targets,
      lengths: [a, b, c],
      angles,
    } = leg;
    const [top, elbow, ankle, paw] = targets;
    const dz = paw.z - top.z,
      dy = top.y - paw.y;
    const axis = atan2(dz, dy),
      d = hypot(dz, dy);
    const limit = acos(clamp((d * d + c * c - (a + b) ** 2) / (2 * d * c), -1, 1));
    const last = axis + clamp(curl, -limit * 0.94, limit * 0.94);
    ankle.y = paw.y + c * cos(last);
    ankle.z = paw.z - c * sin(last);
    const r = hypot(top.y - ankle.y, ankle.z - top.z);
    const bend = acos(clamp((r * r + a * a - b * b) / (2 * a * r), -1, 1));
    const upper = atan2(ankle.z - top.z, top.y - ankle.y) + (front ? -bend : bend);
    elbow.y = top.y - a * cos(upper);
    elbow.z = top.z + a * sin(upper);
    for (let i = 0; i < 4; i++) targets[i].lerp(joints[i].rest, 1 - weight);
    if (resting > 0.0001) {
      // Lower the elbows and hocks without collapsing the forearms.
      const low = front
        ? [
            [0.107, 0.119],
            [0.047, 0.057],
            [0.03, 0.127],
            [0.019, 0.206],
          ]
        : [
            [0.081, -0.116],
            [0.059, -0.053],
            [0.032, -0.121],
            [0.023, -0.059],
          ];
      for (let i = 0; i < 4; i++) {
        targets[i].y = lerp(targets[i].y, low[i][0], resting);
        targets[i].z = lerp(targets[i].z, low[i][1], resting);
      }
      toe *= 1 - resting;
    }
    for (let i = 0; i < 4; i++) {
      const j = joints[i],
        p = targets[i],
        next = targets[i + 1];
      // Use the nearest equivalent angle across the +/- pi seam.
      const delta = next ? angles[i] - atan2(next.z - p.z, p.y - next.y) : toe;
      pose(j, p.y, p.z, atan2(sin(delta), cos(delta)));
    }
  }
  // Work in body space, then convert to local transforms for the exported skeleton.
  function pose(b, y, z, angle) {
    const p = b.parent;
    if (!p.isBone) b.position.set(b.rest.x, y, z);
    else {
      const dy = y - p.py,
        dz = z - p.pz,
        s = sin(p.rx),
        c = cos(p.rx);
      b.position.y = c * dy + s * dz;
      b.position.z = c * dz - s * dy;
    }
    b.py = y;
    b.pz = z;
    b.rx = angle;
    b.rotation.x = angle - (p.isBone ? p.rx : 0);
  }

  // Orient each tail segment in body space when curled on the ground.
  const tailPose = new T.Euler(0, 0, 0, 'YXZ'),
    desired = new T.Quaternion();
  const previous = new T.Quaternion(),
    relative = new T.Quaternion();
  const wrappedTail = [
    [-0.61, -0.666],
    [-1.46, -0.638],
    [-2.36, -0.324],
    [-2.93, -0.094],
    [-3.042, 0],
    [-3.23, 0.035],
  ];
  let resting = 0;
  let phase = 0.13,
    t = 0,
    move = 0,
    turn = 0,
    flight = 0,
    sprint = 0,
    trot = 0,
    gaze = 0,
    call = 0,
    compress = 0;
  function update(
    dt,
    speed,
    angular,
    airborne,
    vertical = 0,
    look = 0,
    nap = false,
    load = 0,
    gesture = null,
    swim = false,
  ) {
    t += dt;
    resting = damp(resting, nap ? 1 : 0, nap ? 4.84 : 12.2, dt);
    const v = Math.min(speed, 4.6);
    // Take short steps when pivoting, even when very little distance is covered.
    const pivot = Math.abs(angular) * 0.055 * (1 - smoothstep(v, 0, 0.59));
    const pace = swim ? Math.min(0.795, 0.495 + v * 0.26) : Math.max(v, pivot);
    move = damp(move, smoothstep(pace, 0.012, 0.33), pace > 0.04 ? 19 : 12, dt);
    turn = damp(turn, clamp(angular / 6.6, -1, 1), 10, dt);
    // The haunches fold first. On contact the forelegs take the weight
    // and the hips settle a fraction later. The lens never inherits this.
    if (!airborne && flight > 0.66) compress = 1;
    flight = damp(flight, airborne ? 1 : 0, airborne ? 15 : 23, dt);
    compress = damp(compress, 0, 10.6, dt);
    sprint = damp(sprint, smoothstep(v, 1.84, 3.08), 17, dt);
    trot = damp(trot, smoothstep(v, 0.92, 1.54), 17, dt);
    gaze = damp(gaze, clamp(look, -1.15, 1.15) * (1 - move), 6, dt);
    call = Math.max(0, call - dt);
    const voice = Math.sin((PI * call) / 0.48);
    const blink = 1 - smoothstep(Math.abs(((t + 0.37) % 4.137) - 2.73), 0.018, 0.117);
    const earTick = (period) => Math.pow(Math.max(0, cos((t * TAU) / period)), 96);
    mesh.morphTargetInfluences[0] = eyes.morphTargetInfluences[0] = Math.max(
      blink,
      smoothstep(resting, 0.44, 0.91),
    );
    mesh.morphTargetInfluences[1] = Math.min(1, Math.max(0, 0.72 * earTick(3.416) + turn * 0.16 + voice * 0.31));
    mesh.morphTargetInfluences[2] = Math.max(0, 0.83 * earTick(5.117) - turn * 0.16 + voice * 0.31);
    mesh.morphTargetInfluences[3] = voice;
    // Distance drives the paws, the footfalls and the weight transfer. A short
    // step and a full walk have different reaches, but neither is a slow trot.
    const reachScale = lerp(0.294, 0.472, smoothstep(pace, 0.16, 0.68));
    const walkStride = lerp(reachScale, 0.698, trot);
    const stride = lerp(walkStride, 1.3, sprint);
    const previousPhase = phase;
    const cadence = Math.min(2.85, pace / stride);
    phase = cycle(phase + dt * cadence * (1 - flight * 0.85));
    const wave = phase * TAU,
      slow = 1 - sprint,
      down = smoothstep(-vertical, -3.96, 3.4);
    const hipsRise = -cos(2 * wave - 1.49) * (0.0034 + 0.0042 * trot);
    const shoulderRise = lerp(-hipsRise * 0.95, hipsRise, trot);
    const weight = gesture ? 1 : Math.max(move, flight, compress, load);
    const rearPress = gesture ? Math.max(gesture[0].press, gesture[1].press) : 0;
    const forePress = gesture ? Math.max(gesture[2].press, gesture[3].press) : 0;
    const sleepPose = [0, -0.107, 0.104, 0.119, 0.112, 0.013, 0.106];
    const gait = (rest, walk, k, jump) =>
      lerp(lerp(lerp(rest, lerp(walk, sample(RUN, phase, k), sprint), move), jump, flight), sleepPose[k], resting);
    const hy =
      gait(0.2404, 0.229 + hipsRise, 2, 0.202 + 0.066 * down) -
      compress * 0.047 -
      load * 0.085 -
      rearPress * 0.032;
    const hz = gait(-0.1225, -0.12, 1, -0.14 + 0.019 * down) + load * 0.024;
    const sy =
      gait(0.2417, 0.225 + shoulderRise, 4, 0.298 - 0.103 * down) -
      compress * 0.062 -
      load * 0.047 -
      forePress * 0.041;
    const sz = gait(0.1255, 0.126, 3, 0.135);
    const arch = gait(0, 0.003, 5, 0.012 * sin(PI * down)) + 0.014 * load;
    const mid = -atan2(sy - hy, sz - hz);
    const flex = arch * 6.3;
    pose(B.hips, hy + 0.0018 * sin(t * 3.1), hz, mid - flex);
    pose(B.back, lerp(hy, sy, 0.35) - 0.018 + arch, lerp(hz, sz, 0.35), mid - flex * 0.18);
    pose(B.chest, lerp(hy, sy, 0.695) - 0.02 + arch * 0.76, lerp(hz, sz, 0.7), mid + flex * 0.77);
    B.hips.rotation.y = sin(wave - 1.18) * 0.048 * move * slow - turn * 0.057;
    B.hips.rotation.z = sin(wave) * 0.021 * move - turn * 0.052;
    B.back.rotation.y = -B.hips.rotation.y * 1.1;
    B.chest.rotation.y = turn * 0.085 - B.hips.rotation.y * 0.55;

    const headY =
      gait(0.2812, 0.267 + shoulderRise * 0.24, 6, 0.334 - 0.111 * down) -
      compress * 0.038 -
      load * 0.036 -
      forePress * 0.039 -
      rearPress * 0.013 +
      (swim ? 0.053 : 0);
    const headZ = sz + lerp(lerp(0.064, 0.079, move), 0.082, resting);
    pose(B.neck, sy + 0.0026 * sin(t * 3.1), sz, 0.55 - atan2(headY - sy, headZ - sz));
    pose(
      B.head,
      headY + 0.002 * sin(t * 3.1),
      headZ,
      0.067 * move +
        flight * (down - 0.42) * 0.49 -
        0.034 * cos(t * 1.35) -
        voice * 0.22 +
        0.442 * resting +
        (gesture ? 0.148 + forePress * 0.127 : 0),
    );
    const glance =
      (gaze + (1 - move) * (0.152 * sin(t * 0.95) + 0.079 * sin(t * 2.35))) * (1 - resting) +
      turn * 0.32 +
      0.154 * resting;
    B.neck.rotation.y = glance * 0.34;
    B.head.rotation.y = glance * 0.66;
    B.head.rotation.z = (1 - move) * 0.052 * sin(t * 1.76) + turn * 0.058;
    // At a gallop the tag swings beneath the chin as the shoulders pass it.
    pendant.rotation.set(
      0.44 - 0.33 * move + sin(wave * 2 - 0.56) * 0.2 * move,
      0,
      sin(wave) * 0.34 * move - 0.49 * turn,
    );

    for (const leg of legs) {
      const { side, front, targets, joints } = leg;
      const offset = front ? 0.248 + 0.252 * trot : 0;
      const u = cycle(phase - side * 0.5 - offset);
      const stance = lerp(front ? 0.606 : 0.599, 0.365, trot);
      const swing = Math.max(0, (u - stance) / (1 - stance));
      const lift = sin(PI * swing) ** 1.32;
      const reach = (stance * 0.5 - u + swing * swing * (3 - 2 * swing)) * walkStride;
      const track = front ? FORE : HIND,
        r = cycle(phase - (front ? 0.482 : 0) - side * 0.079);
      const rz = r < 0.22 ? track[0][1] - r * 1.3 : sample(track, r, 1);
      const ry = r < 0.22 ? 0 : Math.max(0, sample(track, r, 2));
      const toe = lerp(
        lift * (0.69 + 0.26 * trot) * (1 - 0.52 * swing),
        r < 0.22 ? 0 : sample(track, r, 3),
        sprint,
      );
      const z = lerp((front ? 0.134 : -0.149) + reach, rz, sprint);
      const y = lerp(lift * (0.032 + 0.029 * trot) * (1.22 - 0.44 * swing), ry, sprint);
      const [top, , , paw] = targets;
      // Keep the trailing legs extended through the top of the arc. The
      // hocks only draw forward after the wrists have started reaching down.
      const fold = sin(PI * down);
      const reachOut = smoothstep(down, 0.39, 0.93);
      const gather = smoothstep(down, 0.405, 0.98);
      // A moving leap opens into a longer silhouette than a vertical hop.
      const long = smoothstep(v, 0.4, 1.96);
      const lead = (side ? 1 : -1) * 0.01 * long;
      const jz = front
        ? 0.251 + (0.065 + 0.036 * long) * fold - 0.069 * reachOut + lead
        : -0.27 - 0.066 * long + (0.153 + 0.05 * long) * gather - lead;
      const jy = front
        ? 0.155 - 0.154 * reachOut - 0.027 * fold - lead * fold
        : 0.032 + (0.023 + 0.028 * long) * fold + 0.018 * gather + lead * fold;
      const legFlight = front ? flight : flight * flight;
      paw.z = lerp(lerp(z, front ? 0.153 : -0.111, load), jz, legFlight);
      paw.y = joints[3].rest.y + lerp(y * (1 - load), jy, legFlight);
      // The performer stands lengthwise. Each input owns a separate limb,
      // so a chord plants two paws without moving either off its key.
      if (swim) {
        const paddle = wave + side * PI + (front ? 0 : PI * 0.72);
        paw.z = (front ? 0.16 : -0.15) + sin(paddle) * 0.098;
        paw.y = joints[3].rest.y + 0.052 + 0.046 * cos(paddle);
      }
      if (gesture) {
        const mark = gesture[front ? 2 + side : 1 - side];
        paw.z = mark.z;
        paw.y = joints[3].rest.y + mark.lift - 0.012 * mark.press;
      }
      const anchor = front ? sz : hz;
      top.z = anchor + (paw.z - anchor) * (front ? 0.203 : 0.135);
      top.y = front ? sy - move * (0.013 + 0.012 * sprint) + 0.006 * lift * slow : hy - 0.027;
      // The scapula glides on the rib cage while the hock and wrist flex.
      const curl = front ? -0.58 * lift * slow - toe * sprint * 0.47 : 0.45 + y * 4.0;
      const airborneCurl = front ? -0.24 * (1 - reachOut) : 0.29 + 0.51 * gather;
      const airborneToe = front ? 0.37 * (1 - reachOut) : 1.39 - 1.03 * gather;
      solve(leg, weight, lerp(curl, airborneCurl, flight), lerp(toe, airborneToe, flight) * weight);
    }

    // Counterbalance the turn with a delayed wave down the six tail joints.
    const stream = swim ? 0.93 : Math.max(sprint, flight, load * 0.65);
    let prev = B.hips.rx;
    previous.copy(B.hips.quaternion);
    const rest = [0.345, 0.662, 0.823, 0.778, 0.542, 0.47];
    for (let i = 0; i < 6; i++) {
      const b = B['tail' + (i + 1)],
        lag = i * 0.52;
      const alert = 0.4 + 0.18 * sin(t * 0.78 - lag * 0.26) + 0.46 * sin(i * 0.78) - 0.055 * i;
      // Carry the tail off to one side, with the tip following the base.
      const up = lerp(alert, -0.23 - 0.38 * sin(i * 0.77) + 0.078 * sin(t * 1.69 - lag), move);
      const angle =
        rest[i] +
        lerp(lerp(up, -0.09 - 0.055 * i + 0.16 * sin(wave - lag * 0.6), stream), -0.487 + 0.055 * i, resting);
      b.rotation.set(angle - prev, 0, 0);
      b.rotation.y =
        (0.119 * sin(t * 1.41 - lag) + 0.068 * cos(t * 2.04 - 0.3 * i) + 0.095 * move) * (1 - 0.7 * stream) +
        0.12 * turn;
      if (resting > 0.001) {
        const [yaw, pitch] = wrappedTail[i];
        desired.setFromEuler(tailPose.set(rest[i] + pitch, yaw + i * 0.009 * sin(t * 2.4), 0));
        relative.copy(previous).invert().multiply(desired);
        b.quaternion.slerp(relative, resting);
        previous.copy(desired);
      }
      prev = angle;
    }
    return phase < previousPhase || (previousPhase < 0.5 && phase >= 0.5);
  }
  update(0, 0, 0, false);
  function eyeView(inside, showFeet) {
    pendant.parent.visible = eyes.visible = whiskers.visible = !inside;
    eyeCut.value = inside ? (showFeet ? 0.113 : -1) : 1;
  }
  return {
    group,
    mesh,
    update,
    eyeView,
    feet: legs.map((l) => l.joints[3]),
    tail: tailChain(
      Array.from({ length: 6 }, (_, i) => B['tail' + (i + 1)]),
      -0.021,
      -0.041,
    ),
    height: 0.363,
    length: 0.69,
    call() {
      call = 0.48;
    },
  };
}

function makeRat(mouse = false) {
  const source = GLB.rat.scene.getObjectByProperty('isMesh', true);
  const geometry = source.geometry.clone();
  const coords = geometry.attributes.position;
  // The rat's legs are very short. Keep the feet separate from the belly.
  const joints = [
    [0, 0.014, -0.014],
    [0, 0.014, 0.007],
    [0, 0.017, 0.022],
  ];
  // Start at the tail root, clear of the thighs. The sloping line follows
  // the centre of the tail on the source mesh before skinning.
  for (let i = 0; i < 7; i++) joints.push([0, 0.013 * Math.exp(-i * 0.413), -0.035 - i * 0.01]);
  for (const z of [-0.014, 0.017]) for (const x of [-0.009, 0.009]) joints.push([x, 0.009, z]);
  const bones = joints.map((p) => {
    const bone = new T.Bone();
    bone.position.set(...p);
    return bone;
  });
  for (let i = 1; i < bones.length; i++) {
    const parent = i <= 2 || (i > 3 && i < 10) ? i - 1 : i >= 12 ? 1 : 0;
    bones[i].position.sub(new T.Vector3(...joints[parent]));
    bones[parent].add(bones[i]);
  }
  const indices = new Uint8Array(coords.count * 4),
    weights = new Float32Array(coords.count * 4);
  for (let i = 0; i < coords.count; i++) {
    const x = coords.getX(i),
      y = coords.getY(i),
      z = coords.getZ(i);
    let a = 0,
      b = 1,
      w = smoothstep(z, -0.016, 0.014);
    if (z > 0.014) {
      a = 1;
      b = 2;
      w = smoothstep(z, 0.014, 0.027);
    }
    if (z < -0.031) {
      const k = clamp((-0.035 - z) / 0.01, 0, 6);
      a = 3 + Math.floor(k);
      b = Math.min(9, a + 1);
      w = k % 1;
      if (z > -0.035) {
        a = 0;
        b = 3;
        w = smoothstep(-z, 0.031, 0.035);
      }
    }
    const limb =
      (1 - smoothstep(y, 0.0035, 0.011)) *
      smoothstep(Math.abs(x), 0.003, 0.007) *
      smoothstep(z, -0.028, -0.021) *
      (1 - smoothstep(z, 0.02, 0.027));
    indices.set([a, b, (z < 0.002 ? 10 : 12) + (x > 0 ? 1 : 0)], i * 4);
    weights.set([(1 - w) * (1 - limb), w * (1 - limb), limb], i * 4);
  }
  geometry.setAttribute('skinIndex', new T.Uint8BufferAttribute(indices, 4));
  geometry.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
  const mesh = new T.SkinnedMesh(geometry, source.material.clone());
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.material.color.setScalar(1.48);
  const eyeCut = fur(mesh.material);
  mesh.add(bones[0]);
  mesh.bind(new T.Skeleton(bones));
  mesh.scale.setScalar(mouse ? 1.64 : 2.84);
  const group = new T.Group();
  group.add(mesh);
  let phase = 0,
    t = 0,
    turn = 0;
  function update(dt, v, angular, air, vertical, look, nap, load, gesture, swim = false) {
    if (swim) v = 0.521 + 0.15 * v;
    t += dt;
    turn = damp(turn, clamp(angular / 8, -1, 1), 8, dt);
    const move = smoothstep(v, 0, 0.48);
    phase = (phase + dt * Math.min(8.5, v / 0.24) * TAU) % TAU;
    bones[0].position.y = 0.014 + (0.0004 + 0.0014 * move) * Math.abs(sin(phase));
    bones[0].rotation.y = sin(phase) * 0.058 * move - turn * 0.096;
    bones[1].rotation.y = -bones[0].rotation.y * 1.45;
    bones[2].rotation.set(
      air || swim ? -0.27 : sin(t * 7.8) * 0.05,
      sin(t * 2.8) * 0.17 * (1 - move) + turn * 0.41,
      0,
    );
    for (let i = 3; i < 10; i++)
      bones[i].rotation.set(0, (0.05 + move * 0.08) * sin(t * 4 - i * 0.7) + turn * 0.16, 0);
    for (let i = 10; i < 14; i++)
      bones[i].rotation.x = air
        ? i < 12
          ? 0.74
          : -0.63
        : sin(phase + (i === 10 || i === 13 ? 0 : PI)) * 0.86 * move;
  }
  function eyeView(inside, showFeet) {
    eyeCut.value = inside ? (showFeet ? 0.005 : -1) : 1;
  }
  return {
    group,
    mesh,
    update,
    eyeView,
    tail: tailChain(bones.slice(3, 10), -0.00081, -0.012),
    height: 0.096,
    length: 0.42,
    call() {},
  };
}

export const makeCritter = (kind) => (kind === 'cat' ? makeCat() : makeRat(kind === 'mouse'));

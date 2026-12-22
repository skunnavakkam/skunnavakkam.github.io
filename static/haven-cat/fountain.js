// Bayes garden fountain. Dimensions match the cross section in basin.js.
import { THREE as T, mat, solid, flat, cyl } from './engine.js';
import { turned, at, mesh } from './details.js';
import { CX, CZ, BED, LEVEL, INNER, LIP, ringVolumes } from './basin.js';
import { waves } from './ripples.js';
import { makeKoi } from './koi.js';
import { fallenLeaves } from './leaves.js';

const { sin, cos, PI, hypot } = Math;
function disc(parent, r, y, material) {
  return mesh(parent, new T.CircleGeometry(r, 80).rotateX(-PI / 2), material, 0, y, 0);
}
function carvedStone(ft) {
  const stone = mat('stone', 0xfff4dd, { rough: 0.664 });
  const coping = mat('sandstone', 0xd8c1a3, { rough: 0.57 });
  const dark = mat('stone', 0x7c9694, { rough: 0.49 });
  turned(
    ft,
    0,
    0,
    0,
    [
      [1.567, 0],
      [1.66, 0.055],
      [1.644, 0.118],
      [1.562, 0.142],
      [1.528, 0.338],
      [1.594, 0.409],
      [1.584, 0.447],
      [1.569, 0.456],
    ],
    stone,
    64,
  );
  const lip = new T.RingGeometry(INNER, 1.57, 64);
  const uv = lip.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 2 * uv.getX(i), 2 * uv.getY(i));
  mesh(ft, lip.rotateX(-PI / 2), coping, 0, LIP, 0);
  turned(
    ft,
    0,
    0,
    0,
    [
      [INNER, 0.456],
      [INNER - 0.009, 0.433],
      [INNER, 0.412],
      [INNER, 0.053],
      [1.212, 0.04],
    ],
    dark,
    64,
  );
  cyl(ft, INNER + 0.015, INNER + 0.02, BED, mat('stone', 0x87ae9a), 0, 0, 0, 64);
  turned(
    ft,
    0,
    0,
    0,
    [
      [0.358, BED],
      [0.365, 0.121],
      [0.321, 0.281],
      [0.358, 0.387],
      [0.241, 0.502],
      [0.14, 0.58],
      [0.154, 0.783],
      [0.231, 0.865],
      [0.237, 0.956],
      [0.51, 1.149],
      [0.58, 1.157],
      [0.598, 1.224],
      [0.572, 1.276],
      [0.524, 1.243],
      [0.474, 1.176],
      [0.136, 1.137],
      [0.089, 1.403],
      [0.243, 1.62],
      [0.317, 1.684],
      [0.306, 1.75],
      [0.27, 1.749],
      [0.224, 1.698],
      [0, 1.686],
    ],
    stone,
    48,
  );
  // The upper bowls really contain water too. Each stream begins just
  // beneath the waterline and lands in the next bowl down.
  const fill = flat(0x467e7e, { roughness: 0.135, metalness: 0.14 });
  disc(ft, 0.522, 1.234, fill);
  disc(ft, 0.257, 1.726, fill);
  const pebble = new T.IcosahedronGeometry(1, 1);
  const glazes = [0x697978, 0x9ba490, 0x968875, 0x666b5b, 0x8f9686].map((c) => flat(c, { roughness: 0.48 }));
  for (let i = 0; i < 135; i++) {
    const a = i * 2.39996;
    const r = i % 3 ? 1.157 + 0.052 * sin(6 * i) : 0.417 + 0.094 * sin(1.6 * i);
    const m = mesh(ft, pebble, glazes[i % 5], r * cos(a), BED + 0.005, r * sin(a));
    m.scale.set(0.039 + 0.019 * cos(2 * i), 0.02 + 0.011 * sin(i), 0.062 + 0.036 * sin(1.42 * i));
    m.rotation.y = a + 0.34 * sin(i * 0.4);
  }
}
function fallingWater(pool) {
  const uniforms = { clock: { value: 0 }, night: { value: 0 } };
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 N,V;
      varying float u;
      uniform float clock;
      void main(){
        u=uv.x;
        float s=u*73.-clock*18.;
        vec3 p=position+normal*(.00073*sin(s)+.00068*cos(1.74*s+uv.y*6.28318));
        p.x+=.0007*sin(43.*u-clock*16.);
        vec4 v=modelViewMatrix*vec4(p,1.);
        V=-v.xyz;N=normalMatrix*normal;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: `
      varying vec3 N,V;
      varying float u;
      uniform float clock,night;
      void main(){
        vec3 n=normalize(N),v=normalize(V);
        float edge=1.-max(dot(n,v),0.);
        float glint=pow(max(.0,dot(n,normalize(vec3(.67,.36,.65)))),5.);
        float dash=pow(max(0.,sin(83.*u-22.*clock+2.*sin(37.*u-10.*clock)+n.x*3.)),5.);
        vec3 tint=vec3(.31,.565,.655)+vec3(.79,.78,.75)*(glint+.6*dash+.67*edge);
        gl_FragColor=vec4(tint*(1.-night*.71),clamp(.105+.59*edge+.54*glint+.36*dash,.09,.93));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  // Constant horizontal velocity, downward acceleration. Build each
  // stream once and let the material carry the highlights down the arc.
  for (const [r, y, d, end, lift, width] of [
    [0.204, 1.716, 0.232, 1.226, 0.649, 0.0077],
    [0.405, 1.228, 0.536, LEVEL - 0.02, 0.709, 0.0096],
  ]) {
    const path = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      path.push(new T.Vector3(0, y + lift * u - (lift + y - end) * u * u, r + d * u));
    }
    const geo = new T.TubeGeometry(new T.CatmullRomCurve3(path), 56, width, 8);
    const { position, normal, uv } = geo.attributes;
    // Same volume per second throughout the stream. The slower water at
    // the crest is wider, and the falling jet narrows as it accelerates.
    const delta = new T.Vector3(),
      normalAt = new T.Vector3();
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i);
      const speed = hypot(d, lift - 2 * (lift + y - end) * u);
      const k = Math.sqrt(hypot(d, lift) / speed);
      delta
        .fromBufferAttribute(position, i)
        .addScaledVector(normalAt.fromBufferAttribute(normal, i), width * (k - 1));
      position.setXYZ(i, delta.x, delta.y, delta.z);
    }
    for (let n = 0; n < 8; n++) {
      const m = new T.Mesh(geo, material);
      m.rotation.y = (n * PI) / 4;
      m.renderOrder = 3;
      pool.add(m);
    }
  }
  const count = 144;
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 5, 4),
    new T.MeshBasicMaterial({
      color: 0xb5dbe5,
      depthWrite: false,
      transparent: true,
      opacity: 0.55,
    }),
    count,
  );
  drops.frustumCulled = false;
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage);
  drops.renderOrder = 3;
  pool.add(drops);
  const bead = new T.Object3D();
  return (t, dark) => {
    uniforms.clock.value = t;
    uniforms.night.value = dark;
    drops.material.opacity = 0.58 - 0.24 * dark;
    for (let i = 0; i < count; i++) {
      const a = (i * PI) / 4;
      const u = (t * (4.146 + sin(i * 1.497)) + 0.618 * i) % 1;
      const r = 0.942 + u * 0.064 * sin(i * 0.882);
      const spread = cos(6.931 * i) * 0.077 * u;
      bead.position.set(
        r * sin(a) + spread * cos(a),
        LEVEL + (0.172 + 0.121 * cos(i * 0.472)) * u * (1 - u),
        r * cos(a) - spread * sin(a),
      );
      bead.scale.setScalar(0.0012 + 0.0047 * (1 - u));
      bead.scale.y *= 1.12 + Math.abs(0.5 - u);
      bead.updateMatrix();
      drops.setMatrixAt(i, bead.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
  };
}
function lilies(pool) {
  const pads = [];
  for (let j = 0; j < 7; j++) {
    const a = j * 0.35 + 0.085,
      r = 1.071 + 0.067 * sin(j * 2.12);
    const pad = at(r * cos(a), LEVEL, r * sin(a), a, pool);
    pads.push(pad);
    const disk = new T.CircleGeometry(0.095 + 0.021 * sin(j + 1), 22, 0.34, 5.95);
    mesh(pad, disk.rotateX(-PI / 2), flat(j % 2 ? 0x54793d : 0x617f39, { side: T.DoubleSide }));
    if (j % 3 || j === 6) continue;
    for (let n = 0; n < 14; n++) {
      const theta = n * 2.41,
        d = n < 7 ? 0.037 : 0.024;
      const p = mesh(
        pad,
        new T.SphereGeometry(1, 7, 5),
        flat(n < 7 ? 0xe8a1a2 : 0xffe7da),
        d * cos(theta),
        n < 7 ? 0.019 : 0.028,
        d * sin(theta),
      );
      p.rotation.order = 'YXZ';
      p.rotation.set(n < 7 ? -0.383 : -0.835, PI / 2 - theta, 0);
      p.scale.set(0.016, 0.008, 0.035);
    }
    mesh(pad, new T.SphereGeometry(0.016, 10, 6), flat(0xefbc59), 0, 0.038, 0);
  }
  return pads;
}
export function fountain(W) {
  const ft = at(CX, 0, CZ);
  carvedStone(ft);
  ringVolumes(solid);
  const pool = (W.pool = at(0, 0, 0, 0, ft));
  const wave = waves();
  const water = new T.Mesh(new T.RingGeometry(0.295, INNER + 0.003, 128, 48).rotateX(-PI / 2), wave.water);
  water.onBeforeRender = wave.refract;
  water.position.y = LEVEL;
  water.renderOrder = 2;
  pool.add(water);
  const light = disc(pool, INNER, BED + 0.0015, wave.caustics);
  light.castShadow = false;
  const jets = fallingWater(pool);
  const pads = lilies(pool);
  const swim = makeKoi(W, pool, wave);
  W.leaves = fallenLeaves(pool, wave);
  W.disturb = (x, z, f, w) => wave.displace(x - CX, z - CZ, f, w);
  let initial = true,
    dark = -1;
  W.updatePond = (dt, t, P) => {
    const far = hypot(P.pos.x - CX, P.pos.z - CZ) > 14;
    if (!initial && far && Math.abs(dark - W.night) < 0.04) return;
    initial = false;
    dark = W.night;
    swim(dt, t, P);
    wave.update(dt, t, W.night);
    jets(t, W.night);
    for (const pad of pads) {
      const { x, z } = pad.position;
      pad.position.y = LEVEL + 0.005 + wave.at(x, z);
      pad.rotation.x = 0.009 * sin(2 * t + x) + 4 * (wave.at(x, z - 0.049) - wave.at(x, z + 0.049));
      pad.rotation.z = 4 * (wave.at(x + 0.049, z) - wave.at(x - 0.049, z));
    }
  };
}

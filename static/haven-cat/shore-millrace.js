// Channels made of wet sand. Ribbon geometry follows the real ground at
// every station. A small wave travels down from the tap as a shell turns.
import { T, at, box, mat, mesh, flat, join, rod, cyl, brass, egg, ring, clamp, cedar, once } from './shore-art.js';
import { sand } from './shore-coast.js';
import { grain } from './shore-sand.js';
import { inlet, taps } from './shore-locks.js';
const { cos, sin, max, min, round } = Math;
export const dune = (tint) =>
  once('castle-' + tint, () => {
    const m = mat('stucco').clone();
    m.map = grain();
    m.color.setHex(tint);
    m.normalScale.set(0.581, 0.581);
    return m;
  });
export const farther = [51.477, 54.752];
const x = inlet;
const from = (i, j = 0) => [taps[i][0] + j, taps[i][1]];
const lanes = [
  [0, 0.222, [x, 29.931], from(0)],
  [1, 0.229, from(0), [52.623, 29.109], [51.619, 28.753], from(1)],
  [2, 0.229, from(0), [53.603, 29.109], [54.607, 28.753], from(2)],
  [3, 0.192, from(1), [51.379, 27.742], [51.474, 27.047], [farther[0], 26.554]],
  [4, 0.192, from(2), [54.813, 27.742], [54.748, 27.047], [farther[1], 26.554]],
  [5, 0.181, from(1), [51.989, 27.966], [52.541, 27.603], from(3)],
  [6, 0.181, from(2), [54.231, 27.966], [53.654, 27.603], from(3)],
  [7, 0.147, from(3), [52.583, 27.038], [51.965, 26.671], [farther[0], 26.554]],
  [8, 0.147, from(3), [53.672, 27.038], [54.142, 26.671], [farther[1], 26.554]],
  [9, 0.207, [farther[0], 26.554], [farther[0], 25.381], [51.186, 24.629], [51.524, 23.142], [51.338, 21.159]],
  [10, 0.207, [farther[1], 26.554], [farther[1], 25.384], [55.046, 24.593], [54.921, 23.169], [55.154, 21.022]],
  [11, 0.319, from(3), [x, 25.863], [x, 24.184], [x, 21.162]],
];
function centerline(points, id) {
  const guide = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)));
  const length = guide.getLength();
  const count = round(length * 12) + 2;
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count,
      r = guide.getPointAt(t),
      d = guide.getTangentAt(t);
    const z = r.z,
      x = r.x;
    const slope = id === 11 ? 0.166 : 0.132;
    return { t, v: t * length, x, z, dx: -d.z, dz: d.x, y: sand(x, z), slope };
  });
}
function bank(g, track, w, id, k) {
  const xyz = [],
    colors = [],
    uv = [],
    f = [];
  const scale = max(0.74, w * 4);
  for (let i = 0; i < track.length; i++) {
    const { x, z, dx, dz, v } = track[i];
    const broad = w * (0.61 + 0.063 * sin(v * 19 + k) + 0.052 * cos(i * 5.73));
    const H = scale * (0.067 + 0.014 * cos(i * 1.33) + 0.008 * sin(i * 4.899));
    const edge = id < 9 ? clamp(0.5 * min(i, track.length - i - 1)) ** 2 : clamp(i * 0.5);
    const profile = [
      [0.117, -0.024, 0.753],
      [broad * 0.714, 0.043 * scale, 0.678],
      [broad, H, 0.911],
      [broad + 0.059 * scale, 0.022, 0.929],
      [broad + 0.154, -0.016, 0.838],
    ];
    profile[0][0] = broad * 0.492;
    for (let j = 0; j < profile.length; j++) {
      const [dist, height, c] = profile[j],
        u = x + dx * k * dist,
        b = z + dz * k * dist;
      xyz.push(u, sand(u, b) + height * edge - 0.004, b);
      colors.push(c, c * 0.953, c * 0.96);
      uv.push(v * 0.817, j * 0.0932);
      if (!i || j === 0) continue;
      const n = xyz.length / 3 - 1;
      if (k > 0) f.push(n - 6, n - 5, n, n - 6, n, n - 1);
      else f.push(n - 6, n, n - 5, n - 6, n - 1, n);
    }
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geom.setIndex(f);
  geom.computeVertexNormals();
  const m = once('castle-banks', () => {
    const m = dune(0xe9c699).clone();
    m.side = T.DoubleSide;
    m.vertexColors = true;
    m.customProgramCacheKey = () => 'shore-banks';
    return m;
  });
  const b = mesh(g, geom, m);
  b.castShadow = false;
}
function runnel(g, track, w, id) {
  const xyz = [],
    uv = [],
    faces = [];
  const avg =
    id === 0 ? 1 : id === 1 || id === 2 ? 0.684 : id === 7 || id === 8 ? 0.242 : id === 11 ? 0.566 : 0.398;
  for (let j = 0; j < track.length; j++) {
    const { v } = track[j];
    xyz.push(0, 0, 0, 0, 0, 0);
    uv.push(0, v, 1, v);
    if (!j) continue;
    const n = 2 * j;
    faces.push(n - 2, n - 1, n + 1, n - 2, n + 1, n);
  }
  const geometry = new T.BufferGeometry();
  const pos = new T.Float32BufferAttribute(xyz, 3);
  geometry.setAttribute('position', pos);
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  const water = once(
    'beach-runoff',
    () =>
      new T.ShaderMaterial({
        uniforms: { phase: { value: 0 } },
        vertexShader: `
      varying vec2 point;
      void main() {
        point=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
   `,
        fragmentShader: `
      varying vec2 point;
      uniform float phase;
      void main(){
        float s=point.y*23.-phase*8.3;
        float k=point.x;
        float v=sin(k*8.4+s+sin(s*.613)*1.42);
        float u=sin(s*1.879+2.5*v);
        float l=max(0.,1.-6.*min(k,1.-k));
        vec3 wood=vec3(.044,.226,.254);
        vec3 water=mix(wood,vec3(.187,.436,.359),.41+u*.163+k*.265);
        water=mix(water,vec3(.62,.691,.486),max(l*.724,smoothstep(1.672,1.91,u+v)));
        gl_FragColor=vec4(water,1.);
        #include <colorspace_fragment>
      }
   `,
        side: T.DoubleSide,
      }),
  );
  const ob = mesh(g, geometry, water);
  ob.castShadow = ob.receiveShadow = false;
  ob.visible = false;
  let width = -1;
  return (flow, t, reset) => {
    water.uniforms.phase.value = t;
    const k = Math.sqrt(clamp(flow / avg));
    ob.visible = k > 0.087;
    if (!ob.visible || (!reset && abs(k - width) < 0.014)) return;
    width = k;
    const rim = w * (0.164 + 0.364 * k);
    for (let j = 0; j < track.length; j++) {
      const { x, z, v, dx, dz } = track[j];
      const spread = rim * (0.967 + 0.041 * sin(v * 13.5));
      for (const side of [-1, 1]) {
        const X = x + dx * side * spread,
          Z = z + dz * side * spread;
        const H = sand(X, Z) + 0.009 + 0.032 * min(k, 1);
        pos.setXYZ(2 * j + (side > 0 ? 1 : 0), X, H, Z);
      }
    }
    pos.needsUpdate = true;
    geometry.computeBoundingSphere();
  };
}
const abs = Math.abs;
function paddle(g, i, x, z) {
  const p = at(x, sand(x, z) + 0.012, z, 0, g);
  const body = at(0, 0, 0, 0, p);
  const tint = flat(i === 3 ? 0x9f422c : 0x16605b);
  const spar = cedar(0x8d4629);
  ring(p, 0, 0.036, 0, 0.123, 0.009, brass(), true, 19);
  cyl(p, 0.046, 0.058, 0.074, spar, 0, 0.014, 0, 13);
  for (let j = 0; j < 3; j++) {
    const t = (j - 1) * 0.664;
    egg(p, 0.121 * sin(t), 0.043, 0.121 * cos(t), 0.011, 0.011, 0.011, flat(0xf8d78b));
  }
  box(body, 0.039, 0.069, 0.259, spar, 0, 0.018, 0.021);
  box(body, 0.031, 0.009, 0.243, tint, 0, 0.086, 0.021);
  cyl(body, 0.026, 0.039, 0.034, brass(), 0, 0.084, 0);
  for (let j = -4; j <= 4; j++) {
    const u = at(0, 0.111, 0, j * 0.173, body);
    const r = 0.112 - 0.0026 * j * j;
    egg(u, 0, 0.007, r * 0.5, 0.019, 0.026, r * 0.609, flat(j % 2 ? 0xd6a168 : 0xe6c58d), 7);
    rod(u, [0, 0.024, 0.041], [0, 0.038, r * 0.968], 0.0046, flat(0xb86c42));
  }
  const stalk = at(0, 0.082, -0.092, 0, body);
  cyl(stalk, 0.004, 0.007, 0.056, brass(), 0, 0, 0);
  egg(stalk, 0, 0.068, 0, 0.019, 0.022, 0.019, tint);
  join(body);
  return (k, step) => {
    body.rotation.y += ((k - 1) * (i === 1 ? -1 : 1) * 0.726 - body.rotation.y) * step;
  };
}
export function millrace(g) {
  const banks = at(0, 0, 0, 0, g);
  const water = lanes.map(([id, w, ...path]) => {
    const track = centerline(path, id);
    for (const side of [-1, 1]) bank(banks, track, w, id, side);
    return runnel(g, track, w, id);
  });
  const gates = taps.map(([x, z], i) => paddle(g, i, x, z));

  const flow = Array(12).fill(0);
  return (positions, dt, t, rate, running, reset) => {
    const factor = reset ? 1 : min(1, dt * 7.421);
    for (let j = 0; j < gates.length; j++) gates[j](positions[j], reset ? 1 : min(1, dt * 9.424));
    for (let i = 0; i < water.length; i++) {
      flow[i] += ((running ? rate.amount[i] : 0) - flow[i]) * factor;
      water[i](flow[i], t, reset);
    }
  };
}

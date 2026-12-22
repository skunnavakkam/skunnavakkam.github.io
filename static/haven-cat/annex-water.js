// Underground cisterns use the ordinary swimming and coat physics. A pair
// of receding wakes travels from the animal's entry point across the tiled
// floor. The level is shared by hydraulically connected rooms.
import {
  T,
  at,
  mesh,
  box,
  cyl,
  mat,
  brass,
  copper,
  iron,
  oak,
  trim,
  marble,
  luminous,
  disc,
  wheel,
  textPlate,
  contact,
} from './annex-art.js';
import { sfx } from './engine.js';
import { steps } from './annex-transport.js';
const { PI, abs } = Math;
export const waterline = (s) => [0.298, 0.864, 1.462][s.tide];
export const tideName = (s) => ['Ebb', 'Half tide', 'Flood'][s.tide];

const vertexShader = `
varying vec3 shore;
varying vec2 uvPool;
void main(){
  shore=(modelMatrix*vec4(position,1.)).xyz;
  uvPool=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(shore,1.);
}`;
const fragmentShader = `
uniform vec3 deep;
uniform float time;
uniform vec3 wakeA;
uniform vec3 wakeB;
varying vec3 shore;
varying vec2 uvPool;
float wake(vec3 p){
  float d=length(shore.xz-p.xy);
  float l=d-p.z*1.5;
  return sin(27.*l)*exp(-8.*l*l-2.4*d)*.31;
}
void main(){
  vec2 p=shore.xz;
  vec2 u=vec2(p.x*.84+p.y*.54,p.y*.84-p.x*.54);
  vec2 r=vec2(sin(u.x*7.13+time*.98),cos(u.y*9.51-time*.86));
  vec2 q=u+r*.073;
  float wave=sin(q.x*19.55+time*1.87)+cos(q.y*17.13-time*1.89)+r.x*.67;
  float dark=sin(q.x*3.14+u.y*4.38+time*.957)+cos(u.x*5.53-u.y*3.14+time*.641);
  float ring=wake(wakeA)+wake(wakeB);
  float l=clamp(.54+.15*dark+.071*wave,0.,1.);
  vec3 eye=normalize(cameraPosition-shore);
  float fresnel=pow(1.-clamp(eye.y,0.,1.),3.);
  vec3 base=deep*(.61+.64*l)+vec3(.13,.3,.3)*fresnel;
  float shimmer=smoothstep(1.94,2.531,wave+dark*.43+ring*12.);
  float edge=min(min(uvPool.x,1.-uvPool.x),min(uvPool.y,1.-uvPool.y));
  float lace=1.-smoothstep(.004,.036,edge+wave*.004);
  vec3 result=base+vec3(.18,.28,.27)*(shimmer+lace*.65)+vec3(max(0.,ring));
  gl_FragColor=vec4(result,.668+.142*fresnel+.073*lace);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function pool(r, x, z, w, d, getHeight = () => 0.337, color = 0x086872) {
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: {
      deep: { value: new T.Color(color) },
      time: { value: 0 },
      wakeA: { value: new T.Vector3(0, 0, 3) },
      wakeB: { value: new T.Vector3(0, 0, 3) },
    },
  });
  const plane = mesh(
    r.live,
    new T.PlaneGeometry(w + 0.021, d + 0.021).rotateX(-PI / 2),
    material,
    x,
    getHeight(r.s),
    z,
  );
  plane.castShadow = plane.receiveShadow = false;
  plane.renderOrder = 6;
  const lines = {
    x1: r.x + x - w / 2,
    x2: r.x + x + w / 2,
    z1: r.z + z - d / 2,
    z2: r.z + z + d / 2,
    height: plane.position.y,
    plane,
    tint(value) {
      material.uniforms.deep.value.setHex(value);
    },
  };
  r.pools.push(lines);
  const bed = at(x, 0, z, 0, r.fixed);
  box(bed, w, 0.024, d, mat('sandstone', 0x598b86), 0, -0.016, 0, 0.745);
  for (let i = 1; i < w / 0.527; i++) box(bed, 0.013, 0.006, d, marble(), -w / 2 + 0.527 * i, 0.011, 0);
  for (let i = 1; i < d / 0.527; i++) box(bed, w, 0.006, 0.013, marble(), 0, 0.011, -d / 2 + 0.527 * i);
  const { time, wakeA, wakeB } = material.uniforms;
  let delay = 0,
    current = false;
  r.animate((dt, t, reset) => {
    const y = getHeight(r.s);
    plane.position.y = lines.height = reset ? y : steps(lines.height, y, 0.625, dt);
    plane.visible = lines.height > 0.038;
    time.value = t;
    wakeA.value.z += dt;
    wakeB.value.z += dt;
    if (abs(r.px - x) > w * 0.5 || abs(r.pz - z) > d * 0.5 || !r.p.inWater) {
      delay = 0;
      return;
    }
    delay -= dt;
    if (delay <= 0) {
      (current ? wakeA : wakeB).value.set(r.p.pos.x, r.p.pos.z, 0);
      current = !current;
      delay = r.p.speed > 0.16 ? 0.25 : 0.839;
    }
  });
  return lines;
}
export function quay(r, x, z, w, d, top = 0.446, wood = false) {
  const g = at(x, 0, z, 0, r.fixed);
  box(g, w, top - 0.051, d, wood ? mat('cedar', 0xad7b42) : mat('brick', 0x689492), 0, 0, 0, 0.824);
  box(g, w + 0.022, 0.071, d + 0.022, wood ? oak() : marble(), 0, top - 0.073, 0, 1.127);
  if (w > d) for (const end of [-1, 1]) box(g, w, 0.036, 0.028, brass(), 0, top - 0.114, (d / 2 + 0.012) * end);
  else for (const end of [-1, 1]) box(g, 0.028, 0.036, d, brass(), (w / 2 + 0.012) * end, top - 0.114, 0);
  r.block(x, z, w + 0.004, d + 0.004, top);
  contact(g, 0, 0, 0, w + 0.633, d + 0.717);
  return g;
}
export function coping(r, x, z, w, d, h = 0.455, edge = 0.457, wood = false) {
  for (const side of [-1, 1]) {
    quay(r, x, z + (side * (d + edge)) / 2, w + 2 * edge, edge, h, wood);
    quay(r, x + (side * (w + edge)) / 2, z, edge, d, h, wood);
  }
}
// Short broad ledges at graded heights make getting out possible in
// either form at any level. The lowest is just above the ebb mark.
export function stepsIn(r, x, z, sx, sz, w, n, bottom = 0.393, top = 1.621, wood = false) {
  for (let i = 0; i < n; i++) {
    const u = x + sx * i,
      v = z + sz * i;
    quay(r, u, v, abs(sx) || w, abs(sz) || w, bottom + ((top - bottom) * i) / (n - 1), wood);
  }
}
export function tideWheel(r, x, z, yaw = 0, y = 0) {
  const a = at(x, y, z, yaw, r.fixed),
    b = at(x, y, z, yaw, r.live);
  box(a, 0.469, 1.103, 0.232, trim(), 0, 0, 0);
  cyl(a, 0.284, 0.382, 0.098, iron(), 0, 0, 0);
  const arm = wheel(b, 0, 0.574, 0.213, 0.362, copper());
  for (let i = 0; i < 3; i++) {
    const v = 1.097 + i * 0.236;
    box(a, 0.508, 0.237, 0.169, brass(), 0, v - 0.123, 0);
    textPlate(a, 0, v, 0.102, ['Ebb', 'Half', 'Flood'][i], 0.457, 0.195);
  }
  const lamp = disc(b, 0.28, 1.1, 0.153, 0.057, 0.051, luminous(0x75ffe7));
  r.block(x, z, 0.494, 0.364, y + 1.681, y);
  r.action(
    x,
    y + 0.573,
    z,
    () => tideName(r.s) + ' · Turn the sluice',
    () => {
      r.s.tide = (r.s.tide + 1) % 3;
      sfx.splash(0.538);
      r.save();
      r.toast(tideName(r.s));
    },
    { radius: 1.126, lip: 0.427 },
  );
  r.animate((dt) => {
    const t = r.s.tide;
    arm.rotation.z = T.MathUtils.damp(arm.rotation.z, t * 2.334, 4.11, dt);
    lamp.position.y = T.MathUtils.damp(lamp.position.y, 1.097 + t * 0.236, 5.726, dt);
  });
}

import { annexFloor } from './annex-space.js';
// Campus clock. The same light rig stays in the scene throughout the story,
// so crossing a doorway or switching on the strings needs no shader rebuild.
import { THREE as T, renderer, scene, camera, tex } from './engine.js';
import { eastBay } from './east-bay.js';
import { inInn, roomName } from './inn-plan.js';
import { inGarret } from './garret.js';
import { W, buildings } from './world.js';
const { lerp, smoothstep } = T.MathUtils;

const frames = [
  // elevation, azimuth, direct, sky, sun colour, sky colour, horizon, dusk, night
  [40, 3.4, 3.48, 1.76, 0xffe9bb, 0xc9e1ff, 0xffedce, 0.07, 0],
  [26, 3.51, 3.8, 1.28, 0xffc688, 0xc7ccef, 0xffce99, 0.46, 0.12],
  [9, 4.15, 2.12, 1.01, 0xff9d60, 0xb0bdee, 0xeaa7a0, 0.98, 0.31],
  [38, 2.65, 1.02, 0.92, 0x94aaff, 0x748aca, 0x3c457a, 1, 1],
  [22, 1.25, 3.55, 1.47, 0xffcca0, 0xc9d9ff, 0xffd7be, 0.45, 0.06],
  [37, 1.49, 3.56, 1.83, 0xffebc6, 0xbadaff, 0xffeed0, 0.036, 0],
];
// Link morning back to afternoon for the longer campaign.
frames.push(frames[0]);
const fill = new T.HemisphereLight(0xc9e1ff, 0xb1a181, 1);
const sun = new T.DirectionalLight();
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 112 });
sun.shadow.bias = -0.00018;
sun.shadow.normalBias = 0.012;
sun.shadow.radius = 1.4;
scene.add(fill, sun, sun.target);
scene.fog = new T.FogExp2(0xffecd4, 0.017);
const lamps = Array.from({ length: 3 }, () => {
  const light = new T.PointLight(0xffca82, 0, 13, 1.65);
  scene.add(light);
  return light;
});
const points = [];
for (let i = 0; i < 850; i++) {
  const a = i * 2.39996,
    h = i / 850,
    r = Math.sqrt(1 - h * h);
  points.push(100 * r * Math.cos(a), 100 * h, 100 * r * Math.sin(a));
}
const stars = new T.Points(
  new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(points, 3)),
  new T.PointsMaterial({
    size: 1.6,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  }),
);
scene.add(stars);
const direction = new T.Vector3(),
  tint = new T.Color();
let sky;
export function setDaylight(k) {
  if (!sky) {
    sky = new T.Mesh(
      new T.SphereGeometry(128, 48, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: {
          dayMap: { value: tex('day_d') },
          duskMap: { value: tex('evening_d') },
          dusk: { value: 0 },
          night: { value: 0 },
          horizon: { value: eastBay() },
          lightDir: { value: direction },
        },
        vertexShader: `
        varying vec3 ray;
        void main() {
          ray = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
        fragmentShader: `
        uniform sampler2D dayMap, duskMap, horizon;
        uniform vec3 lightDir;
        uniform float night, dusk;
        varying vec3 ray;
        void main(){
          vec3 v = normalize(ray);
          vec2 uv = vec2(atan(v.z, v.x) / 6.283185 + .5, asin(v.y) / 3.14159 + .5);
          uv.y = max(.502, uv.y);
          vec3 d = texture2D(dayMap, vec2(uv.x + .19, uv.y)).rgb;
          vec3 e = texture2D(duskMap, vec2(uv.x + .19, uv.y)).rgb;
          vec3 atmosphere = mix(d * vec3(1.14, 1.63, 2.18), e * vec3(2.,1.36,1.45), dusk);
          atmosphere = mix(atmosphere, vec3(.018,.024,.074) + .042*d, pow(night, 2.8));
          float s = max(0., dot(v, lightDir));
          atmosphere += mix(vec3(1., .74, .39), vec3(.35,.5,1.), night)
                     * (pow(s, 16.) * .28 + pow(s, 170.) * .9 + smoothstep(.9994,.99965,s) * 2.);
          if(v.y < .36){
            vec4 land=texture2D(horizon,vec2(uv.x,.05078+asin(v.y)*2.54648));
            vec3 hills=mix(land.rgb*vec3(1.06,1.09,1.18),land.rgb*vec3(.13,.18,.32),night);
            hills=mix(hills,atmosphere,.225+.12*dusk);
            atmosphere=mix(atmosphere,hills,land.a*smoothstep(-.033,.019,v.y));
          }
          gl_FragColor = vec4(atmosphere, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      }),
    );
    sky.renderOrder = 100;
    scene.add(sky);
  }
  const i = Math.min(frames.length - 2, Math.floor(k)),
    f = k - i;
  const A = frames[i],
    B = frames[i + 1],
    mix = (n) => lerp(A[n], B[n], f);
  const elev = (mix(0) * Math.PI) / 180,
    az = mix(1);
  direction.set(Math.cos(elev) * Math.sin(az), Math.sin(elev), Math.cos(elev) * Math.cos(az));
  const night = mix(8);
  sun.color.set(A[4]).lerp(tint.set(B[4]), f);
  sun.intensity = mix(2);
  fill.color.set(A[5]).lerp(tint.set(B[5]), f);
  fill.groundColor.set(0xc5ac90).lerp(tint.set(0x585782), night);
  fill.intensity = mix(3);
  scene.fog.color.set(A[6]).lerp(tint.set(B[6]), f);
  stars.material.opacity = smoothstep(night, 0.45, 1);
  stars.visible = night > 0.45;
  renderer.toneMappingExposure = 1.0 + 0.21 * night;
  sky.material.uniforms.dusk.value = mix(7);
  sky.material.uniforms.night.value = night;
  W.setNight(night);
}

export function positionLights(dt, p, eye = camera.position) {
  sun.target.position.set(Math.round(p.x / 3) * 3, 0, Math.round(p.z / 3) * 3);
  sun.position.copy(sun.target.position).addScaledVector(direction, 52);
  sky.position.copy(eye);
  stars.position.copy(eye);
  if (annexFloor()) return annexFloor().light(dt, p, { lamps, sun, fill });
  // Fade out the least important light before moving it between fixtures.
  const sources = W.sources;
  // Don't let a nearby ceiling light illuminate the garden through a wall.
  // Keep independent battery lights, firelight and Lumen on their own terms.
  const room = buildings.find((b) => b.enter && p.y < 3 && b.contains(p.x, p.z));
  const loft = inGarret(p.x, p.y, p.z);
  const inn = inInn(p.x, p.y, p.z) && p.z >= -2.677;
  const hotelRoom = inn ? roomName(p.x, p.z) : null;
  for (const l of sources) {
    const local = l.userData.inn
      ? l.userData.inn === hotelRoom
      : !inn && !!l.userData.garret === loft && (!l.userData.room || l.userData.room === room);
    l.score = local ? l.intensity / (1 + l.position.distanceToSquared(p)) : 0;
  }
  sources.sort((a, b) => b.score - a.score);
  for (const lamp of lamps) {
    const source = lamp.userData.source;
    if (source && !source.intensity) {
      // An open circuit cuts spill on the same frame as the visible bulb.
      lamp.intensity = 0;
      lamp.userData.source = null;
    } else if (source && (!source.score || sources.indexOf(source) >= lamps.length)) {
      lamp.intensity *= Math.exp(-dt * 11);
      if (lamp.intensity < 0.15) lamp.userData.source = null;
    }
    if (!lamp.userData.source) {
      const next = sources.find((s) => s.score > 0 && !lamps.some((q) => q.userData.source === s));
      lamp.intensity = 0;
      if (!next) continue;
      lamp.userData.source = next;
      lamp.position.copy(next.position);
      lamp.distance = next.distance;
      lamp.color.copy(next.color);
    }
    const active = lamp.userData.source;
    if (active.score && sources.indexOf(active) < lamps.length) {
      lamp.intensity = lerp(lamp.intensity, active.intensity, 1 - Math.exp(-dt * 10));
    }
  }
}

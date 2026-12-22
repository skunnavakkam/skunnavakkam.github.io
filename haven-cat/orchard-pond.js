import { T, tex, own, group, mesh, flat, link, oval, instanced, join } from './orchard-craft.js';
import { WATER, roll } from './orchard-land.js';
const { PI, sin, cos, hypot } = Math;
const tau = PI * 2;

// A small wind ripple, a reflected patch of the same sky as the hill,
// and rings that stay where the animal was when it broke the surface.
export function pondWater(a) {
  const uniforms = {
    sky: { value: tex('day_d') },
    sunset: { value: tex('evening_d') },
    clock: a.windClock,
    cool: { value: 0 },
    dusk: { value: 0 },
    rings: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, -8, 0)) },
  };
  const m = own(
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `varying vec3 surface;
   void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      surface=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
   }`,
      fragmentShader: `varying vec3 surface;
    uniform float clock,cool,dusk;
    uniform vec4 rings[8];
    uniform sampler2D sky,sunset;
    void main(){
      vec2 p=surface.xz;
      vec2 drift=.046*vec2(cos(.8*p.x+2.59*p.y+clock),sin(2.21*p.y-.57*p.x+clock*.57));
      drift+=.032*vec2(cos(6.8*p.x+1.23*p.y+clock*2.2),sin(4.93*p.y-4.1*p.x-clock*1.31));
      drift+=.014*vec2(cos(17.2*p.x+8.4*p.y-clock*2.3),sin(16.73*p.y-1.2*p.x+clock*1.91));
      for(int i=0;i<8;i++){
        float age=clock-rings[i].z;
        vec2 delta=p-rings[i].xy;
        float d=length(delta);
        float w=d-age*(.818+rings[i].w*.126);
        float strength=rings[i].w*.18*exp(-61.*w*w-1.3*max(age,0.));
        drift+=strength*sin(w*32.)*delta/(.001+d);
      }
      vec3 normal=normalize(vec3(drift.x,1.,drift.y));
      vec3 view=normalize(cameraPosition-surface);
      float fresnel=pow(1.-clamp(dot(view,normal),0.,1.),2.9);
      vec3 v=normalize(reflect(-view,normal));
      vec2 uv=vec2(atan(v.z,v.x)/6.283185+.69,max(.507,asin(clamp(v.y,-1.,1.))/3.14159+.5));
      vec3 day=texture2D(sky,uv).rgb*vec3(1.17,1.51,1.92);
      vec3 evening=texture2D(sunset,uv).rgb*vec3(1.92,1.35,1.42);
      vec3 reflected=mix(day,evening,dusk);
      float gleam=pow(max(0.,dot(v,normalize(vec3(.38,.44,-.75)))),128.);
      vec3 depth=vec3(.018,.161,.154);
      vec3 color=mix(depth,reflected,.13+.67*fresnel);
      color+=vec3(1.,.78,.48)*gleam*2.47;
      color+=dot(drift,drift)*vec3(.69,.8,.75);
      color=mix(color,color*vec3(.126,.26,.45),cool);
      gl_FragColor=vec4(color,.842+.142*fresnel);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  );
  const geo = new T.CircleGeometry(8.18, 56);
  geo.rotateX(-PI / 2);
  const water = mesh(a.group, geo, m, 28, WATER, 26);
  water.scale.x = 1.14;
  water.castShadow = false;
  water.renderOrder = 3;
  const next = roll(731);
  const roots = group(a.group),
    pads = [];
  for (let i = 0; i < 106; i++) {
    const angle = i * 2.39996;
    const x = 28 + 6.38 * sin(angle),
      z = 26 + 5.79 * cos(angle);
    const y = a.land.ground(x, z);
    if (y > WATER + 0.14 || y < WATER - 0.56 || Math.abs(z - 26) < 1.83) continue;
    if (next() > 0.8) pads.push([x, z]);
    for (let j = 0; j < 8; j++) {
      const u = x + next() * 0.5 - 0.28,
        v = z + next() * 0.5 - 0.25;
      const h = 0.34 + next() * 0.39;
      const dir = next() * 0.35 - 0.172;
      link(
        roots,
        [u, WATER - 0.476, v],
        [u + dir, WATER + h, v + dir * 0.73],
        0.017,
        flat(j % 2 ? 0x85a451 : 0x617939),
        0.006,
        5,
      );
      if (j % 3 === 0)
        oval(roots, u + dir * 0.949, WATER + h - 0.053, v + 0.718 * dir, 0.025, 0.114, 0.026, flat(0x71472e), 6);
    }
  }
  join(roots);
  const p = [];
  for (const [x, z] of pads)
    for (let i = 0; i < 11; i++)
      p.push([x + next() * 1.19 - 0.57, z + next() * 1.27 - 0.64, 0.071 + next() * 0.093]);
  const leafGeo = new T.CircleGeometry(1, 11, 0.34, 5.68);
  leafGeo.rotateX(-PI / 2);
  const lilies = instanced(
    a.group,
    leafGeo,
    flat(0x6a8832, { side: T.DoubleSide }),
    p.length,
    (i, o, c) => {
      const [x, z, r] = p[i];
      o.position.set(x, WATER + 0.009 + (i % 5) * 0.002, z);
      o.rotation.y = next() * tau;
      o.scale.set(r, r, 0.84 * r);
      c.multiplyScalar(0.69 + next() * 0.39);
    },
    false,
  );
  let n = 0,
    last = 0;
  a.ticks.push((dt, t, q) => {
    const sky = a.season?.sun ?? 5;
    uniforms.cool.value = sky === 3 ? 1 : 0;
    uniforms.dusk.value = sky === 1 ? 0.47 : sky === 2 ? 0.986 : 0.035;
    lilies.position.y = 0.0036 * sin(2.16 * t);
    last -= dt;
    if (last < 0 && a.ctx.P.inWater) {
      const speed = hypot(a.ctx.P.vel.x, a.ctx.P.vel.z);
      last = speed > 0.17 ? 0.139 : 0.49;
      uniforms.rings.value[n++ % 8].set(q.x, q.z, t, 0.411 + speed * 0.63);
    }
  });
}

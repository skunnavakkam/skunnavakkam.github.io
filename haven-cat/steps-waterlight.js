import { T, random, tau } from './steps-kit.js';
import { X, foot, level } from './steps-chart.js';
// Pool the amber light just around each actual bulb. A single draw keeps
// the little lanterns in their housings even on a phone.
function halos(b) {
  const positions = [],
    size = [];
  const bulb = (x, y, z, d) => {
    positions.push(x, y, z);
    size.push(d);
  };
  for (const l of b.lamps) if (l.power > 9) bulb(l.position.x - X, l.position.y + 0.042, l.position.z, 1.29);
  for (const d of [-1, 1]) {
    bulb(-12.129 + d * 1.831, 2.508, 46.31, 1.054);
    bulb(-12.3 + d * 3.661, 2.496, 38.063, 0.91);
    bulb(2.2 * d, 13.99, 1.41 + 0.966 * d, 0.669);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('bulb', new T.Float32BufferAttribute(size, 1));
  const m = new T.ShaderMaterial({
    vertexShader: `
   attribute float bulb;
   varying float glow;
   void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     float z=-p.z;
     p.xyz-=normalize(p.xyz)*min(.247,z*.19);
     gl_Position=projectionMatrix*p;
     gl_PointSize=clamp(761.*bulb/z,2.,184.);
     glow=smoothstep(0.,.9,z)*exp(-.0012*z*z);
   }
  `,
    fragmentShader: `
   varying float glow;
   void main(){
     float d=length(gl_PointCoord-.5)*2.;
     float r=max(0.,1.-d);
     gl_FragColor=vec4(vec3(1.,.65,.29),glow*(r*r*.31+r*r*r*r*r*.41));
   }`,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  b.parent.add(new T.Points(geo, m));
}
// An off-centre reflection in a thin film of water. Only the nearest lamp
// is reflected. The geometry stays put as the camera and ripples move.
export function slicks(b) {
  halos(b);
  const dice = random(872941);
  const pos = [],
    uv = [],
    sources = [],
    indices = [];
  const puddle = (x, y, z, w, d) => {
    let nearest = b.lamps[0],
      best = 1e9;
    for (const l of b.lamps) {
      const distance = (l.position.x - X - x) ** 2 + (l.position.z - z) ** 2 + (l.position.y - y) ** 2;
      if (l.position.y > y && distance < best) {
        best = distance;
        nearest = l;
      }
    }
    const origin = pos.length / 3,
      h = y + 0.017;
    const vertex = (a, k) => {
      pos.push(x + w * a, h, z + d * k);
      uv.push(a, k);
      sources.push(...nearest.position.toArray(), Math.min(1, 18 / best));
    };
    vertex(0, 0);
    for (let i = 0; i < 29; i++) {
      const t = (i * tau) / 29;
      const r = 0.816 + 0.134 * Math.sin(t * 3.11) + 0.13 * dice();
      vertex(Math.sin(t) * r, Math.cos(t) * r);
      indices.push(origin, origin + i + 1, origin + 1 + ((i + 1) % 29));
    }
  };
  for (let i = 0; i < 28; i++) {
    const x = -25.2 + 50.37 * dice(),
      z = i % 2 ? 42.866 + dice() * 2.091 : 39.292 + dice() * 2.04;
    puddle(x, i % 2 ? 0.143 : 0.24, z, 0.487 + dice() * 0.908, 0.137 + dice() * 0.323);
  }
  for (let i = 1; i <= 4; i++)
    for (let k = 0; k < 6; k++) {
      const d = k % 2 ? -1 : 1;
      puddle(
        d * (4.092 + dice() * 13.97),
        level(i),
        foot(i) - 7.433 - dice() * 1.143,
        0.533 + dice() * 0.481,
        0.131 + dice() * 0.282,
      );
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('bulb', new T.Float32BufferAttribute(sources, 4));
  geo.setIndex(indices);
  const t = { value: 0 };
  const m = new T.ShaderMaterial({
    uniforms: { t },
    vertexShader: `
    attribute vec4 bulb;
    varying vec2 r;varying vec3 world;varying vec4 lamp;
    void main(){
      r=uv;lamp=bulb;world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader: `
    uniform float t;varying vec2 r;varying vec3 world;varying vec4 lamp;
    void main(){
      vec3 line=cameraPosition-world;
      vec2 p=world.xz + .04*sin(world.zx*43.617+t*2.67);
      vec3 N=normalize(vec3(.044*cos(67.829*p.x+t*2.151),1.,.029*sin(117.36*p.y+t)));
      vec3 R=reflect(-normalize(line),N);
      vec3 L=normalize(lamp.xyz-world);
      float f=pow(max(0.,dot(R,L)),90.)*lamp.w;
      float rim=1.-smoothstep(.523,.96,length(r));
      vec3 sky=vec3(.184,.238,.308)*(1.-R.y*.62);
      gl_FragColor=vec4(sky+vec3(1.6,.916,.342)*f,rim*exp(-.005*dot(line,line))*(.46+.53*f));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    transparent: true,
    depthWrite: false,
  });
  b.parent.add(new T.Mesh(geo, m));
  b.ticks.push((dt, time) => {
    t.value = time;
  });
}

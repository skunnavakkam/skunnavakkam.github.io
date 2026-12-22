// A shallow, circular pool. Solve for the surface displacement on a small
// grid, then give the same heights to the surface, caustics and lily pads.
// Pausing, switching tabs or looking away never builds up simulation debt.
import { THREE as T, tex, quality } from './engine.js';
import { INNER, CX, CZ } from './basin.js';

const count = 120,
  span = 2.61,
  cell = span / count,
  centre = (count - 1) / 2;
const { min, max, hypot, round, sin, cos, PI } = Math;
export function waves() {
  let height = new Float32Array(count * count),
    prev = height.slice(),
    debt = 0,
    elapsed = 0;
  const mask = new Float32Array(height.length);
  const packed = new Uint8ClampedArray(height.length * 4);
  const field = new T.DataTexture(new Uint8Array(packed.buffer), count, count);
  field.magFilter = field.minFilter = T.LinearFilter;
  for (let i = 0; i < height.length; i++) {
    const d = hypot((i % count) - centre, Math.floor(i / count) - centre) * cell;
    // Bleed off energy in the last few cells before the stone walls.
    mask[i] = max(0, min(1, (d - 0.306) / 0.049, (INNER + 0.012 - d) / 0.062));
  }
  function displace(x, z, force, width = 0.05) {
    const u = x / cell + centre,
      v = z / cell + centre,
      r = width / cell;
    for (let j = max(1, Math.floor(v - r)); j <= min(count - 2, v + r); j++) {
      for (let i = max(1, Math.floor(u - r)); i <= min(count - 2, u + r); i++) {
        const k = i + j * count,
          a = 1 - ((i - u) ** 2 + (j - v) ** 2) / (r * r);
        if (a <= 0) continue;
        // Local impulse, with a small displaced crown around the impact.
        prev[k] += force * mask[k] * a * a * (1.52 * a - 0.95);
      }
    }
  }
  const jets = Array.from({ length: 8 }, (_, i) => [
    sin((i * PI) / 4) * 0.941,
    cos((i * PI) / 4) * 0.941,
    i * 0.742,
  ]);
  function step() {
    elapsed += 1 / 60;
    for (const jet of jets) {
      jet[2] -= 1 / 60;
      if (jet[2] <= 0) {
        jet[2] = 0.054 + Math.random() * 0.079;
        displace(
          jet[0] + 0.018 * cos(18 * elapsed),
          jet[1] + 0.018 * sin(23 * elapsed),
          0.019 + Math.random() * 0.015,
          0.079,
        );
      }
    }
    for (let k = count + 1; k < height.length - count - 1; k++) {
      if (!mask[k]) continue;
      const h = height[k];
      const lap = height[k + 1] + height[k - 1] + height[k - count] + height[k + count] - h * 4;
      const next = h + (h - prev[k]) * 0.965 + 0.326 * lap;
      prev[k] = max(-0.036, min(0.036, next * mask[k]));
    }
    const temp = height;
    height = prev;
    prev = temp;
  }
  function update(dt) {
    debt += min(dt, 0.107);
    if (debt < 1 / 60) return;
    while (debt >= 1 / 60) {
      debt -= 1 / 60;
      step();
    }
    for (let k = 0; k < height.length; k++) {
      const h = height[k],
        i = k * 4;
      packed[i] = 128 + 3200 * h;
      packed[i + 1] = 128 + (height[k - 1] - height[k + 1]) * 3150;
      packed[i + 2] = 128 + (height[k - count] - height[k + count]) * 3150;
      packed[i + 3] = Math.abs(h - prev[k]) * 12000;
    }
    field.needsUpdate = true;
  }
  function at(x, z) {
    return height[round(x / cell + centre) + round(z / cell + centre) * count] || 0;
  }
  const uniforms = {
    wave: { value: field },
    clock: { value: 0 },
    night: { value: 0 },
    sky: { value: tex('day_d') },
  };
  const normal = `
    uniform sampler2D wave;
    uniform float clock,night;
    varying vec3 vWorld;
    varying vec2 vPos;
    vec2 uvAt(vec2 p){return p/2.61+.5;}
    vec2 wind(vec2 p){
      return vec2(.0105*sin(26.6*p.x+6.3*p.y+clock*3.2)+.016*sin(15.5*p.y+32.6*p.x-clock*1.9),
        .012*cos(29.*p.y+clock*2.4)+.014*sin(14.*p.x-23.*p.y+clock*3.71));
    }`;
  // Refract the already-rendered basin and submerged animals. Only copy
  // colour on frames where the nearby surface is actually on screen.
  const screen = (uniforms.screen = { value: null }),
    resolution = (uniforms.resolution = { value: new T.Vector2() });
  function refract(renderer, scene, camera) {
    if (quality() === 'Low' || hypot(camera.position.x - CX, camera.position.z - CZ) > 5.4) {
      resolution.value.set(0, 0);
      return;
    }
    const { x: w, y: h } = renderer.getDrawingBufferSize(resolution.value);
    if (!w || !h) return;
    if (screen.value?.image.width !== w || screen.value.image.height !== h) {
      screen.value?.dispose();
      screen.value = new T.FramebufferTexture(w, h);
      screen.value.magFilter = screen.value.minFilter = T.LinearFilter;
    }
    renderer.copyFramebufferToTexture(screen.value);
  }
  const water = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader:
      normal +
      `
      void main(){
        vPos=position.xz;
        vec3 p=position;
        p.y+=(texture2D(wave,uvAt(vPos)).r-128./255.)*.079688;
        vWorld=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
      }`,
    fragmentShader:
      normal +
      `
      uniform sampler2D sky,screen;
      uniform vec2 resolution;
      void main(){
        vec4 f=texture2D(wave,uvAt(vPos));
        vec2 slope=(f.gb-128./255.)*1.85+wind(vPos);
        vec3 N=normalize(vec3(slope.x,1.,slope.y));
        vec3 V=normalize(cameraPosition-vWorld);
        float facing=clamp(dot(V,N),0.,1.);
        vec3 R=reflect(-V,N);
        vec2 uv=vec2(atan(R.z,R.x)/6.283185+.69,asin(clamp(R.y,-1.,1.))/3.14159+.5);
        vec3 reflected=texture2D(sky,uv).rgb;
        float light=1.-night*.84;
        float fountain=1.-smoothstep(.46,.6,length(vPos+R.xz*.82/max(.003,R.y)));
        reflected=mix(reflected*vec3(.72,.84,.95),vec3(.085,.065,.044),fountain)*light;
        float fresnel=.041+.88*pow(1.-facing,3.52);
        vec3 waterTint=mix(vec3(.035,.248,.245),vec3(.008,.061,.103),night);
        float glitter=pow(max(dot(R,normalize(vec3(-.32,.78,-.71))),0.),172.);
        float eddy=smoothstep(.029,.41,f.a);
        // A little aerated water persists just under the nearest spout.
        float a=floor(atan(vPos.y,vPos.x)*1.27324+.5)*.785398;
        vec2 local=vPos-vec2(cos(a),sin(a))*.941;
        float d=length(local+.011*vec2(sin(clock*10.),cos(clock*12.)));
        float fizz=(1.-smoothstep(.007,.082,d))*(.36+.14*sin(337.*d-clock*31.));
        float foam=.31*eddy*eddy+fizz;
        vec3 color=mix(waterTint,reflected,.27+.63*fresnel);
        color+=light*(vec3(1.44,1.37,1.2)*glitter+.65*foam);
        float alpha=clamp(.235+.69*fresnel+glitter*.72+foam,.16,.92);
        if(!gl_FrontFacing){color=waterTint*.78;alpha=.24;}
        gl_FragColor=vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        if(resolution.x>0.){
          vec2 at=gl_FragCoord.xy/resolution;
          float fade=1.-smoothstep(1.17,1.25,length(vPos));
          vec2 offset=vec2(dot(viewMatrix[0].xy,vec2(1.,0.))*slope.x+viewMatrix[2].x*slope.y,viewMatrix[0].y*slope.x+viewMatrix[2].y*slope.y);
          vec2 delta=clamp(offset*.029,-.011,.011)*fade*resolution.y/resolution;
          vec3 bed=texture2D(screen,clamp(at+delta,.001,.999)).rgb;
          gl_FragColor=vec4(mix(bed*vec3(.826,.97,1.),gl_FragColor.rgb,alpha),1.);
        }
      }`,
  });
  const caustics = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    vertexShader:
      normal +
      `
      void main(){
        vPos=position.xz;
        vWorld=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
      }`,
    fragmentShader:
      normal +
      `
      vec2 waveAt(vec2 at){return (texture2D(wave,uvAt(at)).gb-128./255.)+wind(at);}
      void main(){
        vec2 p=vPos+vec2(.045,-.1),s=waveAt(p);
        vec2 q=p-s*.337;
        float focus=(waveAt(q+vec2(.029,0.)).x-waveAt(q-vec2(.029,0.)).x+
                      waveAt(q+vec2(0.,.029)).y-waveAt(q-vec2(0.,.029)).y);
        float k=smoothstep(.018,.139,focus);
        gl_FragColor=vec4(.46,.94,.84,.182*k*(1.-.85*night));
        #include <colorspace_fragment>
      }`,
  });
  return {
    water,
    caustics,
    displace,
    at,
    refract,
    update(dt, t, dark) {
      update(dt);
      uniforms.clock.value = t;
      uniforms.night.value = dark;
    },
  };
}

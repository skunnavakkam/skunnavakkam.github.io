import { T, dice, clamp, mesh, once } from './shore-art.js';
import { quality } from './engine.js';
import { flatten } from './batch.js';
import { EAST, LENGTH, NORTH, SOUTH, sand } from './shore-coast.js';
const { min, max, sin, cos, hypot } = Math;
function wash() {
  let active = null;
  let buffer = null;
  function start(ctx, out) {
    // The long swell and the shorter wash have independent envelopes. They
    // share the game's ambience and master controls, including tab visibility.
    const r = dice(104729);
    if (!buffer) {
      buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * 8.1), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = r() * 2 - 1;
    }
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(out);
    const waves = [];
    for (const [tone, pitch, gain, period, side] of [
      [310, 0.741, 0.134, 0.096, -0.27],
      [630, 1.08, 0.071, 0.163, 0.47],
      [2900, 0.946, 0.018, 0.139, -0.5],
    ]) {
      const low = ctx.createBiquadFilter(),
        high = ctx.createBiquadFilter(),
        amp = ctx.createGain(),
        pan = ctx.createStereoPanner(),
        source = ctx.createBufferSource(),
        lfo = ctx.createOscillator(),
        depth = ctx.createGain();
      low.type = 'lowpass';
      low.frequency.value = tone;
      high.type = 'highpass';
      high.frequency.value = tone * 0.234;
      low.Q.value = high.Q.value = 0.32;
      amp.gain.value = gain;
      depth.gain.value = 0.648 * gain;
      lfo.frequency.value = period;
      lfo.connect(depth).connect(amp.gain);
      lfo.start();
      source.buffer = buffer;
      source.loop = true;
      source.playbackRate.value = pitch;
      source.connect(low).connect(high).connect(amp).connect(pan).connect(master);
      source.start(0, r() * 6);
      waves.push({ lfo, source, pan: pan.pan, side });
    }
    active = { master, waves, ctx };
  }
  return {
    mix(ctx, out, p, yaw, fade) {
      if (!active) start(ctx, out);
      const x = p.x - EAST,
        z = p.z;
      const close = clamp((43 - z) / 23, 0.21, 1);
      const interior = x > 119 && x < 145 && z > 29 && z < 37.5;
      active.master.gain.setTargetAtTime(fade * close * (interior ? 0.36 : 1), ctx.currentTime, 0.263);
      for (const a of active.waves) a.pan.setTargetAtTime(a.side + 0.246 * sin(yaw), ctx.currentTime, 0.3);
    },
    hush() {
      if (!active) return;
      const { master, waves, ctx } = active;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(0, t, 0.064);
      for (const { source, lfo } of waves) {
        source.stop(t + 0.372);
        lfo.stop(t + 0.372);
      }
      waves[0].source.onended = () => master.disconnect();
      active = null;
    },
  };
}
function texture(data, w, h, repeat = false) {
  const tex = new T.DataTexture(data, w, h, T.RGBAFormat);
  tex.minFilter = tex.magFilter = T.LinearFilter;
  if (repeat) {
    tex.generateMipmaps = true;
    tex.minFilter = T.LinearMipmapLinearFilter;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}
function displacement() {
  return once('displacement', () => {
    const n = 256,
      r = dice(77),
      data = new Uint8Array(n * n * 4);
    const wave = [];
    for (let i = 0; i < 40; i++)
      wave.push([Math.round(r() * 18 - 9), Math.round(r() * 17 + 3), r() * 6.28, r() * 0.018 + 0.012]);
    // Each wave repeats on the same integer 256-pixel lattice. Compute the
    // 256 phases once per wave, then sum in the original order at each texel.
    const table = wave.map(([u, v, t, s]) => {
      const a = new Float64Array(n),
        b = new Float64Array(n),
        h = new Float64Array(n);
      for (let j = 0; j < n; j++) {
        const g = (j * Math.PI * 2) / n + t;
        h[j] = sin(g) * s;
        a[j] = (cos(g) * s * u) / 5;
        b[j] = (cos(g) * s * v) / 14;
      }
      return { u, v, a, b, h };
    });
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const p = (x + y * n) * 4;
        let a = 0.5,
          b = 0.5,
          h = 0.5;
        for (const w of table) {
          const j = (w.u * x + w.v * y) & (n - 1);
          h += w.h[j];
          a += w.a[j];
          b += w.b[j];
        }
        data[p] = 255 * clamp(a);
        data[p + 1] = 255 * clamp(b);
        data[p + 2] = 255 * clamp(h);
        data[p + 3] = 255 * r();
      }
    return texture(data, n, n, true);
  });
}
function underwater(a) {
  const w = 960,
    h = (SOUTH - NORTH + 2) * 6,
    pixels = new Uint8Array(w * h * 4);
  // Soft interruptions to the waves around stones, and a dark pool under
  // each wharf. Changing the tide reveals these same sandbanks on foot.
  for (let i = 0; i < h; i++)
    for (let j = 0; j < w; j++) {
      const k = (i * w + j) * 4;
      pixels[k] = Math.round(255 * clamp(sand(j / 6 - 2, i / 6 + NORTH - 1) / 3));
      pixels[k + 2] = 255;
      pixels[k + 3] = 255;
    }
  for (const c of a.solids) {
    if (!['rock', 'post', 'deck', 'quay'].includes(c.map)) continue;
    const x1 = (c.x1 - EAST + 2) * 6,
      z1 = (c.z1 - NORTH + 1) * 6,
      x2 = (c.x2 - EAST + 2) * 6,
      z2 = (c.z2 - NORTH + 1) * 6;
    const hard = c.map === 'rock' || c.map === 'post';
    const height = Math.round(255 * clamp(c.top / 3));
    for (let i = max(0, Math.floor(z1) - 6); i <= min(h - 1, z2 + 6); i++)
      for (let j = max(0, Math.floor(x1) - 6); j <= min(w - 1, x2 + 6); j++) {
        const d = c.outer
          ? max(0, hypot(j - (x1 + x2) * 0.5, i - (z1 + z2) * 0.5) - c.outer * 6)
          : hypot(max(x1 - j, 0, j - x2), max(z1 - i, 0, i - z2));
        const k = (i * w + j) * 4;
        if (hard) pixels[k + 1] = max(pixels[k + 1], height * clamp(1 - d * 0.347));
        pixels[k + 2] = min(pixels[k + 2], 255 * (1 - (hard ? 0.44 : 0.731) * clamp(1 - d * 0.176)));
      }
  }
  return texture(pixels, w, h);
}
// Only the outlines visible on moving water are reflected. Build a second,
// unlit, one-draw shore, so a long bay never renders the campus twice.
function reflected(a, water, m) {
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(),
    list = [];
  const bounds = new T.Box3(),
    size = new T.Vector3(),
    s = new T.Matrix4(),
    center = new T.Vector3();
  const cube = new T.BoxGeometry(1, 1, 1),
    stone = new T.IcosahedronGeometry(0.55, 0);
  const local = new T.Matrix4();
  const limit = a.left;
  a.fixed.updateWorldMatrix(true, true);
  a.fixed.traverse((o) => {
    if (!o.isMesh || o.material?.transparent || !o.material?.color || o.userData.loose) return;
    const geom = o.geometry;
    if (!geom.boundingBox) geom.computeBoundingBox();
    bounds.copy(geom.boundingBox).applyMatrix4(o.matrixWorld);
    bounds.getSize(size);
    if (bounds.max.y < 0.27 || max(size.x, size.z, size.y) < 0.48 || size.x > 106) return;
    if (size.x * size.z + size.y * (size.z + size.x) < 0.323) return;
    s.copy(o.matrixWorld);
    let use = geom;
    // The 384-pixel mirror only needs broad shapes. Keep the orientation of
    // pilings and braces, and the outline of rocks, but skip thin curved trim.
    if (geom.type === 'TorusGeometry' || geom.type === 'TubeGeometry') return;
    if (
      geom.type === 'CylinderGeometry' ||
      geom.type === 'LatheGeometry' ||
      geom.type === 'SphereGeometry' ||
      geom.type === 'IcosahedronGeometry'
    ) {
      geom.boundingBox.getCenter(center);
      geom.boundingBox.getSize(size);
      if (max(size.x, size.y, size.z) < 0.09) return;
      use = geom.type === 'CylinderGeometry' || geom.type === 'LatheGeometry' ? cube : stone;
      local.makeScale(size.x * 0.943, size.y, size.z * 0.943);
      local.setPosition(center);
      s.multiply(local);
    } else if (geom.attributes.position.count > 480) {
      bounds.getCenter(center);
      s.makeScale(size.x * 0.81, size.y * 0.916, size.z * 0.81);
      s.setPosition(center);
      use = cube;
    }
    const color = o.material.color.clone().multiplyScalar(o.userData.borrowed ? 0.113 : 0.64);
    if (o.material.map && color.r + color.g + color.b > 2.61) color.multiplyScalar(0.43);
    // The coastal scenery lives in local coordinates until attached.
    if (s.elements[12] < limit * 0.5) s.elements[12] += limit;
    list.push({ o: { geometry: use, material: { color }, matrixWorld: s.clone(), removeFromParent() {} } });
  });
  const buffer = new T.WebGLRenderTarget(384, 224, { depthBuffer: true });
  const geo = flatten(list);
  list.length = 0;
  for (const name of ['normal', 'uv', 'uv1']) geo.deleteAttribute(name);
  const mirrored = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true }));
  cube.dispose();
  stone.dispose();
  world.add(mirrored);
  const up = new T.Vector3(),
    direction = new T.Vector3(),
    color = new T.Color();
  m.uniforms.ghost.value = buffer.texture;
  let busy = false;
  water.onBeforeRender = (renderer, scene, camera) => {
    if (busy || renderer.getRenderTarget() || camera.position.y < a.level.value + 0.019) {
      m.uniforms.found.value = 0;
      return;
    }
    const simple = quality() === 'Low';
    const w = simple ? 192 : 384;
    if (buffer.width !== w) buffer.setSize(w, (w * 7) / 12);
    busy = true;
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(color);
    cam.copy(camera, false);
    cam.position.y = 2 * a.level.value - camera.position.y;
    camera.getWorldDirection(direction);
    direction.y *= -1;
    up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    up.y *= -1;
    cam.up.copy(up);
    cam.lookAt(direction.add(cam.position));
    cam.updateMatrixWorld();
    m.uniforms.found.value = 1;
    try {
      renderer.setRenderTarget(buffer);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(world, cam);
    } finally {
      renderer.setRenderTarget(null);
      renderer.setClearColor(color, alpha);
      busy = false;
    }
  };
}
// Small strokes alternate left and right. Keep the splash points in world
// space so their wavelets can cross after the swimmer turns around.
function strokes(a) {
  const rings = Array.from({ length: 8 }, () => new T.Vector4(0, 0, -2, 0));
  const pool = new T.Vector3();
  let index = 0,
    afloat = false,
    next = 0;
  a.on((dt, t, reset) => {
    if (reset) {
      for (const r of rings) r.z = -2;
      next = pool.z = -1;
      afloat = false;
    }
    const { p } = a;
    if (p.swimming && (!afloat || t >= next)) {
      const size = p.form === 'cat' ? 1 : 0.481;
      const side = (index % 2 ? 1 : -1) * 0.071 * size;
      const along = 0.152 * size * min(1, p.speed * 2);
      const x = a.x + cos(p.yaw) * side + sin(p.yaw) * along;
      const z = a.z - sin(p.yaw) * side + cos(p.yaw) * along;
      const push = afloat ? 0.243 + min(0.777, p.speed) : 1.51;
      rings[index++ % rings.length].set(x, z, t, push * size);
      pool.set(x, z, t + 0.964);
      next = t + (p.speed > 0.146 ? 0.123 : 0.447);
    }
    afloat = p.swimming;
  });
  return { rings: { value: rings }, pool: { value: pool } };
}
export function surf(a) {
  const sound = wash();
  a.mix = sound.mix;
  a.hush = sound.hush;
  const m = new T.ShaderMaterial({
    uniforms: {
      ...strokes(a),
      height: { value: underwater(a) },
      waves: { value: displacement() },
      now: { value: 0 },
      level: a.level,
      sky: { value: new T.Color() },
      sun: { value: new T.Vector3() },
      tint: { value: new T.Color() },
      sundown: { value: 0 },
      ghost: { value: null },
      found: { value: 0 },
    },
    side: T.DoubleSide,
    vertexShader: `
    varying vec3 point;
    varying vec4 clip;
    uniform float now,level;
    void main(){
     vec3 p=position;
     p.y=level+.012*sin(p.x*1.28+p.z*.66+now*1.53)+.009*sin(p.z*2.4-p.x*.45-now*2.6);
     point=(modelMatrix*vec4(p,1.)).xyz;
     clip=projectionMatrix*viewMatrix*vec4(point,1.);
     gl_Position=clip;
    }`,
    fragmentShader: `
   uniform sampler2D height, waves, ghost;
   uniform float now,level,sundown,found;
   uniform vec3 sky,sun,tint,pool;
   uniform vec4 rings[8];
   varying vec3 point;
   varying vec4 clip;
   void main(){
    vec2 p=point.xz-vec2(1200.,0.);
    vec2 u=(p+vec2(2.,${1 - NORTH}.))/vec2(160.,${SOUTH - NORTH + 2}.);
    vec3 coast=texture2D(height,u).rgb;
    vec3 a=texture2D(waves,p*.133+now*vec2(.016,-.037)).rgb;
    vec3 b=texture2D(waves,p.yx*.079+now*vec2(-.014,.023)).rgb;
    vec4 d=texture2D(waves,p*.417+a.rg*.033-now*vec2(.037,.116));
    vec3 view=cameraPosition-point;
    float range=length(view);
    view/=max(.0001,range);
    float surface=level+.052*(a.b+b.b-1.)+.021*sin(p.y*7.08-now*1.7);
    float depth=surface-3.*coast.r;
    float deep=smoothstep(.0,1.35,depth+.13);
    vec2 slope=(a.rg-.5)*vec2(.32,.39)+(b.gr-.5)*.193+(d.rg-.5)*.127;
    float foam=0.;
    vec2 local=p-pool.xy;
    if(now<pool.z && dot(local,local)<4.0){
       for(int i=0;i<8;i++){
          vec4 stroke=rings[i];
          float age=now-stroke.z;
          if(age<0.||age>.946)continue;
          vec2 spread=p-stroke.xy;
          float dist=length(spread);
          float rim=(dist-.429*age-.027*stroke.w)/(.028+.044*age);
          float strength=(1.-smoothstep(.03,1.37,abs(rim)))*(1.-age)*stroke.w;
          slope+=spread/max(.008,dist)*strength*rim*.621;
          foam=max(foam,strength*(.086+d.a*.263));
       }
    }
    vec3 eye=reflect(-view,normalize(vec3(slope.x,1.,slope.y)));
    float fres=pow(1.-clamp(abs(view.y),0.,1.),3.);
    vec3 dark=mix(vec3(.033,.245,.254),vec3(.017,.115,.162),deep);
    vec3 c=dark*mix(1.,.448,sundown);
    c+=vec3(.135,.158,.131)*(a.b*.51+b.b*.5-.27);
    c+=vec3(.15,.09,.07)*pow(1.-deep,4.);
    vec3 horizon=mix(sky*vec3(.49,.585,.683),vec3(.107,.287,.488),smoothstep(.01,.65,eye.y));
    horizon*=.79+.31*a.b;
    vec2 uv=clip.xy/clip.w*vec2(-.5,.5)+vec2(.5);
    vec2 shift=slope*vec2(.213,.452)*clamp(9./range,.25,1.);
    vec4 obj=texture2D(ghost,clamp(uv+shift,.001,.999));
    horizon=mix(horizon,obj.rgb+vec3(.018,.04,.046),found*obj.a*.93);
    c=mix(c,horizon,.244+.489*fres);
    c*=.14+.86*coast.b;
    float glare=max(0.,dot(eye,sun));
    c+=coast.b*tint*(.34*pow(glare,27.)+2.81*pow(glare,640.));
    float breakwater=smoothstep(.17,.73,coast.g)*smoothstep(.54,1.38,a.b+d.b*.85);
    float line=(1.-smoothstep(.011,.107,abs(depth-.051)))*smoothstep(.56,1.,a.b+d.b);
    float curl=sin(depth*29.+p.x*.34-now*1.6+3.*b.b);
    line+=smoothstep(.74,1.,curl)*.326*(1.-smoothstep(.02,.452,depth))*smoothstep(.22,.88,d.b);
    c=mix(c,vec3(.89,.961,.94)*coast.b,clamp(max(foam,max(line,breakwater)),0.,.91));
    float fog=1.-exp(-.000236*range*range);
    gl_FragColor=vec4(mix(c,sky,fog),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  });
  // Keep the ripples fine along the beach. Only the far horizon needs
  // to reach the edges of the scenery.
  const plane = new T.PlaneGeometry(2, 2, 148, 94).rotateX(-Math.PI * 0.5);
  plane.deleteAttribute('normal');
  plane.deleteAttribute('uv');
  const coords = plane.attributes.position;
  const edge = (v, l, r) =>
    Math.sign(v) * ((Math.min(Math.abs(v), 0.75) * l) / 0.75 + Math.max(0, Math.abs(v) - 0.75) * (r - l) * 4);
  for (let i = 0; i < coords.count; i++) {
    coords.setXYZ(i, edge(coords.getX(i), 94, 235), 0, edge(coords.getZ(i), 56, 181));
  }
  const water = mesh(a.live, plane, m, LENGTH / 2, 0, (SOUTH + NORTH) / 2);
  water.castShadow = water.receiveShadow = false;
  water.frustumCulled = false;
  reflected(a, water, m);
  a.wave = (t, sun, fog, light) => {
    m.uniforms.now.value = t;
    m.uniforms.sky.value.copy(fog.color);
    m.uniforms.sun.value.copy(sun.position).sub(sun.target.position).normalize();
    m.uniforms.tint.value.copy(sun.color);
    m.uniforms.sundown.value = light > 3 ? 0 : clamp((light - 0.44) / 1.61);
  };
}

import { outlook } from './steps-bay.js';
import { camera, renderer, scene, quality } from './engine.js';
import { setDaylight } from './daylight.js';
import { X, foot, bank, glen } from './steps-chart.js';
import { T, tex, mesh, random } from './steps-kit.js';
import { ledge, waterline } from './steps-stone.js';
const { PI, sin, cos, abs, atan2, hypot, min, max, floor, round, exp } = Math;

// Reflections of light broken up by gusts on the water. The same material
// runs off the ledge and down the face of the falls in continuous metres.
function flow(b) {
  const moving = new T.Group();
  b.parent.add(moving);
  const spray = { value: 0 };
  const surface = (fall) =>
    new T.ShaderMaterial({
      uniforms: { clock: spray, drop: { value: Number(fall) }, fog: { value: new T.Color(0x8b9cad) } },
      side: T.DoubleSide,
      vertexShader: `
     varying vec2 water; varying float mist;
     void main(){
       water=position.xy;
       vec4 p=modelViewMatrix*vec4(position,1.);
       mist=1.-exp(-.00086*dot(p.xyz,p.xyz));
       gl_Position=projectionMatrix*p;
     }`,
      fragmentShader: `
     varying vec2 water; varying float mist;
     uniform float clock,drop; uniform vec3 fog;
     float streak(vec2 p){
       return sin(p.x*.8+p.y*4.43)*.13+sin(p.x*7.3+p.y*1.07)*.17+sin(p.x*.47-p.y*18.3)*.11+
          sin(5.6*p.x-10.9*p.y)*.27+cos(24.3*p.y+sin(p.x*12.31))*.12;
     }
     void main(){
       vec2 v=water*vec2(1.+drop*6.,1.-drop*.71);
       v.y+=clock*(.89+drop*1.67);
       float n=streak(v+vec2(sin(v.y*.86+v.x*2.21+clock)*.086,cos(v.x*11.3+v.y*2.+clock)*.032));
       float m=streak(v*vec2(1.91,1.53)-vec2(0.,clock*.77));
       float froth=smoothstep(.44,.65,n*.71+m*.36);
       vec3 c=mix(vec3(.015,.074,.082),vec3(.068,.186,.201),.55+.75*n);
       c+=vec3(.23,.33,.39)*(.27*drop+froth+.074*m);
       gl_FragColor=vec4(mix(c,fog,mist),1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`,
    });
  const river = surface(false),
    falls = surface(true);
  for (let i = 1; i <= 4; i++) {
    const z = foot(i),
      h = waterline(z - 0.3),
      k = i === 4 ? -4 : z - 10;
    const pool = mesh(moving, new T.PlaneGeometry(glen * 2 + 0.04, z - k + 0.045), river, 0, h, (z + k) / 2);
    pool.rotation.x = -PI / 2;
    pool.castShadow = pool.receiveShadow = false;
    if (i > 1) {
      const q = mesh(moving, new T.PlaneGeometry(glen * 2 + 0.036, 3.048), falls, 0, h - 1.5, z + 0.137);
      q.rotation.x = -0.062;
      q.castShadow = q.receiveShadow = false;
    }
  }
  return (dt, t, high) => {
    spray.value = t;
    moving.position.y = high ? 0.18 : 0;
  };
}
const clear = (x, z, y, k, r) =>
  !k.some(([a, u, c, w, h]) => y < h && x + r > a && x - r < c && z + r > u && z - r < w);
export function stream(b) {
  const update = flow(b);
  const wet = (p) => {
    const x = p.x - X;
    if (abs(x) > glen + 0.005 || p.z <= -4 || p.z >= 37.917) return null;
    return waterline(p.z, b.high);
  };
  function clamber(P, heading) {
    const p = P.pos,
      k = bank(p.z);
    if (!k) return null;
    const ladder = ledge(k),
      x = X + ladder.x,
      z = ladder.z;
    const d = hypot(p.x - x, p.z - z);
    if (d > 0.992 || (x - p.x) * sin(heading) + (z - p.z) * cos(heading) < -0.02) return null;
    return { x, z, rise: ladder.start - p.y, heading: atan2(x - p.x, z - p.z) };
  }
  return { waterAt: wet, clamber, update };
}

// Render a steel-blue cloud ceiling in place of the clear campus sky while
// on the hill. The dusk panorama is shared with the campus.
function weather(b) {
  const tint = { value: 0 },
    clock = { value: 0 };
  const cover = new T.Mesh(
    new T.SphereGeometry(87, 42, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { bay: { value: outlook() }, image: { value: tex('evening_d') }, wind: clock, breaks: tint },
      vertexShader: `
    varying vec3 sky;
    void main(){sky=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
      fragmentShader: `
    varying vec3 sky;uniform float wind,breaks;uniform sampler2D image, bay;
    void main(){
      vec3 v=normalize(sky);
      vec2 uv=vec2(atan(v.z,v.x)/6.283185+.5+wind*.0018,asin(max(.01,v.y))/3.1415926+.52);
      vec3 a=texture2D(image,uv*vec2(1.,.91)+vec2(0.,.09)).rgb;
      vec3 c=texture2D(image,uv*vec2(-1.,.86)+vec2(.48-wind*.0013,.136)).rgb;
      float edge=smoothstep(.002,.36,v.y);
      vec3 storm=mix(vec3(.239,.306,.382),vec3(.044,.100,.175)+(a+c)*vec3(.23,.30,.39),edge);
      vec3 dawn=mix(vec3(.72,.52,.41),vec3(.15,.25,.41)+a*1.3,smoothstep(0.,.61,v.y));
      float y=clamp(.406+asin(v.y)*2.27,.001,.999);
      vec4 land=texture2D(bay,vec2(atan(v.z,v.x)/6.283185+.045,y));
      vec3 air=mix(storm,dawn,breaks);
      gl_FragColor=vec4(mix(air,mix(land.rgb*1.12,air,.19),land.a),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
    }),
  );
  b.parent.add(cover);
  cover.renderOrder = 65;
  return (t, sun) => {
    cover.position.set(camera.position.x - X, camera.position.y, camera.position.z);
    clock.value = t;
    tint.value = sun;
  };
}
// A relief map stops rain at the first hard roof, leaf or tread. It also
// supplies the impact height to a second, much shorter-lived set of rings.
function relief(b) {
  const N = 428,
    K = 8,
    A = 27,
    B = 5,
    W = 442;
  const top = new Float32Array(W * N);
  function put(a, k, v, q, h) {
    if (h <= 0) return;
    const i = max(0, Math.ceil((a + A) * K)),
      j = min(W - 1, floor((v + A) * K));
    for (let n = max(0, Math.ceil((k + B) * K)); n <= min(N - 1, floor((q + B) * K)); n++)
      for (let m = n * W + i; m <= n * W + j; m++) if (top[m] < h) top[m] = h;
  }
  function rebuild() {
    top.fill(0);
    for (const c of b.list) if (!c.grate && !c.edge && !c.outer) put(c.x1 - X, c.z1, c.x2 - X, c.z2, c.top);
    for (const info of b.covers) put(...info);
  }
  const height = (x, z) => top[round((z + B) * K) * W + round((x + A) * K)] || 0;
  return { rebuild, height };
}
function shower(b, raster) {
  const dice = random(872126);
  const N = 2160,
    m = 10;
  const drops = new Float32Array(N * 6),
    colors = new Float32Array(N * 6);
  const seeds = [];
  for (let i = 0; i < N; i++) {
    const length = 0.101 + 0.13 * dice();
    seeds.push({ x: dice() * 21, z: dice() * 21, y: dice() * 13, s: 5.92 + dice() * 3.67, length });
    const c = 0.486 + dice() * 0.38;
    for (let k = 0; k < 3; k++) {
      colors[6 * i + k] = c * 0.88;
      colors[6 * i + k + 3] = 0.018;
    }
  }
  const geom = new T.BufferGeometry();
  const pos = new T.BufferAttribute(drops, 3).setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position', pos);
  geom.setAttribute('color', new T.BufferAttribute(colors, 3));
  const streaks = new T.LineSegments(
    geom,
    new T.LineBasicMaterial({
      color: 0xdeeafb,
      vertexColors: true,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  streaks.frustumCulled = false;
  b.parent.add(streaks);
  const rings = new T.InstancedMesh(
    new T.RingGeometry(0.942, 1, m).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: 0xb4d8ee, transparent: true, opacity: 0.215, depthWrite: false }),
    183,
  );
  rings.instanceMatrix.setUsage(T.DynamicDrawUsage);
  rings.frustumCulled = false;
  b.parent.add(rings);
  const ring = new T.Matrix4();
  const wrap = (u, k) => u - k * floor(u / k);
  return function rain(t, p, intensity) {
    streaks.visible = rings.visible = intensity > 0.001;
    if (!streaks.visible) return;
    const cheap = quality() === 'Low';
    const n = floor(N * intensity * (cheap ? 0.53 : 1));
    const cx = p.x - X,
      cz = p.z,
      sky = p.y - 5;
    const blow = 1.46 + intensity * 0.57 + 0.66 * sin(t * 0.747);
    let write = 0,
      count = 0;
    for (let i = 0; i < n; i++) {
      const v = seeds[i],
        u = v.y - t * v.s;
      const y = sky + wrap(u - sky, 13);
      const x = cx - 10.5 + wrap(v.x + t * 1.711 - 0.78 * cos(t * 0.747) - cx + 10.5, 21);
      const z = cz - 10.5 + wrap(v.z + t * 0.593 - cz + 10.5, 21);
      const floor = raster.height(x, z);
      if (y < floor || y > p.y + 7.8) {
        if (count < 183 && floor > 0 && !cheap && y > floor - 1.82 && y < floor) {
          const size = 0.013 + (floor - y) * 0.034;
          rings.setMatrixAt(count++, ring.makeScale(size, 1, size).setPosition(x, floor + 0.012, z));
        }
        continue;
      }
      const k = v.length / v.s;
      drops[write++] = x;
      drops[write++] = y;
      drops[write++] = z;
      drops[write++] = x - blow * k;
      drops[write++] = y + v.length;
      drops[write++] = z - 0.6 * k;
    }
    pos.needsUpdate = true;
    geom.setDrawRange(0, write / 3);
    rings.instanceMatrix.needsUpdate = true;
    rings.count = count;
  };
}
function under(b, p) {
  return !clear(p.x - X, p.z, p.y + 0.15, b.covers, 0);
}
function sound(b) {
  let source = null,
    air = null,
    filter = null,
    bus = null;
  function mix(ctx, ambient, p, yaw, fade) {
    if (!air) {
      const dice = random(521664);
      const buffer = ctx.createBuffer(2, ctx.sampleRate * 6, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        let damp = 0,
          wind = 0;
        for (let i = 0; i < data.length; i++) {
          const n = 2 * dice() - 1;
          damp = damp * 0.898 + n * 0.102;
          wind = wind * 0.992 + n * 0.008;
          data[i] = 0.095 * n + 0.44 * damp + 3.15 * wind;
        }
        for (let j = 0; j < 270; j++) {
          const k = floor(dice() * data.length),
            speed = 0.18 + dice() * 0.369,
            peak = 0.018 + 0.14 * dice();
          for (let i = 0; i < 769; i++)
            data[(i + k) % data.length] += peak * sin(i * speed + 0.000085 * i * i) * exp(-i * 0.008);
        }
      }
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      air = ctx.createGain();
      air.gain.value = 0;
      filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 0.48;
      source.connect(filter).connect(air).connect(ambient);
      source.start();
      bus = ctx;
    }
    const inRoom = under(b, p);
    filter.frequency.setTargetAtTime(inRoom ? 1458 : 7780, ctx.currentTime, 0.19);
    const swell = 0.82 + 0.079 * sin(ctx.currentTime * 0.75) + 0.091 * sin(ctx.currentTime * 1.468);
    air.gain.setTargetAtTime(fade * (inRoom ? 0.072 : 0.127) * b.intensity * swell, ctx.currentTime, 0.26);
  }
  function stop() {
    if (!air) return;
    air.gain.setTargetAtTime(0, bus.currentTime, 0.069);
    source.stop(bus.currentTime + 0.448);
    source = air = filter = bus = null;
  }
  return { mix, stop };
}
export function storm(b, ctx) {
  const sky = weather(b),
    raster = relief(b),
    rain = shower(b, raster),
    audio = sound(b);
  const restored = new T.Color(0xf8cba6),
    twilight = new T.Color(0x8695a4),
    blue = new T.Color(0xb1cff1);
  let t = 0,
    sunbreak = 0,
    pool,
    savedFog;
  b.intensity = 0.64;
  const runoff = stream(b);
  return {
    ...runoff,
    mix: audio.mix,
    enter() {
      savedFog = scene.fog.density;
      t = 0;
      sunbreak = ctx.state.complete ? 1 : 0;
      raster.rebuild();
    },
    replot: raster.rebuild,
    update(dt, time) {
      t = time;
      sunbreak += (Number(ctx.state.complete) - sunbreak) * (1 - exp(-dt * 0.46));
      b.high = !!ctx.state.broken && !ctx.state.complete;
      b.intensity = (b.high ? 1 : 0.633) * (1 - sunbreak);
      runoff.update(dt, t, b.high);
      rain(t, ctx.P.pos, b.intensity);
    },
    light(dt, p, { lamps, sun, fill }) {
      sky(t, sunbreak);
      scene.fog.density = 0.025 + 0.007 * b.intensity - 0.008 * sunbreak;
      scene.fog.color.copy(twilight).lerp(restored, sunbreak * 0.74);
      renderer.toneMappingExposure = 1.092;
      const h = round(p.y * 0.5) * 2;
      sun.target.position.y = h;
      sun.position.set(sun.target.position.x - 27, h + 36, sun.target.position.z + 26);
      sun.color.copy(blue).lerp(restored, sunbreak);
      sun.intensity = 1.139 + sunbreak * 1.69;
      fill.color.set(0xa5c5eb);
      fill.groundColor.set(0x8b7e86);
      fill.intensity = 1.487 + sunbreak * 0.414;
      const sources = b.lamps;
      pool = lamps;
      for (const s of sources) {
        const d2 = s.position.distanceToSquared(p);
        s.score = d2 <= s.radius * s.radius ? s.power / (0.95 + d2) : 0;
      }
      sources.sort((a, k) => k.score - a.score);
      for (const o of lamps) {
        const prev = o.userData.source,
          k = sources.indexOf(prev);
        if (k < 0 || !prev.score || k >= lamps.length) {
          o.intensity *= exp(-dt * 16);
          if (k < 0 || o.intensity < 0.043) {
            const next = sources.find((s) => s.score > 0 && !lamps.some((l) => l.userData.source === s));
            o.userData.source = next ?? null;
            o.intensity = 0;
            if (!next) continue;
            o.position.copy(next.position);
            o.color.copy(next.color);
            o.distance = next.radius;
          } else continue;
        }
        o.intensity += (o.userData.source.power - o.intensity) * (1 - exp(-dt * 9));
      }
    },
    exit() {
      if (pool)
        for (const o of pool) {
          o.userData.source = null;
          o.intensity = 0;
        }
      audio.stop();
      scene.fog.density = savedFog;
      setDaylight(ctx.phase);
    },
  };
}

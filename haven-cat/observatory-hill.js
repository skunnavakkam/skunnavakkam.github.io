import {
  T,
  dark,
  steel,
  brass,
  old,
  box,
  mat,
  flat,
  cyl,
  at,
  mesh,
  hoop,
  above,
  pin,
  plaque,
  egg,
  cool,
  bulb,
  jade,
  signal,
  rod,
  tube,
  halo,
  rng,
  shade,
  plant,
  die,
  wheel,
  weld,
  arc,
  canvasTex,
} from './observatory-art.js';
import { tau, hook } from './observatory-plan.js';
const { sin, cos, PI, sqrt, pow } = Math;

function crate(g) {
  const leather = mat('rubber', 0x683e2a),
    corners = brass();
  for (const x of [-1, 1]) {
    box(g, 0.073, 0.05, 0.29, old(), x * 0.273, 0, 0);
    for (const z of [-1, 1])
      for (const y of [0.04, 0.288]) box(g, 0.068, 0.074, 0.061, corners, x * 0.301, y, z * 0.164);
  }
  box(g, 0.65, 0.285, 0.363, leather, 0, 0.054, 0);
  for (const y of [0.088, 0.285]) box(g, 0.653, 0.016, 0.366, old(), 0, y, 0);
  for (const x of [-0.22, 0.22]) {
    box(g, 0.035, 0.284, 0.369, dark(), x, 0.059, 0);
    box(g, 0.057, 0.074, 0.021, corners, x, 0.218, 0.188);
    discRivet(g, x, 0.246, 0.201);
  }
  plaque(g, 'SEA GATE', 0, 0.184, 0.193, 0.306, 0.082);
  const lid = at(0, 0.333, -0.169, 0, g);
  lid.rotation.x = 0.052;
  box(lid, 0.65, 0.366, 0.055, leather, 0, 0, 0);
  box(lid, 0.574, 0.306, 0.022, steel(), 0, 0.028, 0.026);
  for (const y of [0.033, 0.317]) box(lid, 0.57, 0.006, 0.023, corners, 0, y, 0.028);
  for (const x of [-1, 1]) {
    rod(lid, [x * 0.302, 0.192, 0.043], [x * 0.302, 0.006, 0.264], 0.005, corners);
    rod(lid, [x * 0.078, 0.366, 0], [x * 0.078, 0.408, 0], 0.009, corners);
  }
  rod(lid, [-0.078, 0.408, 0], [0.078, 0.408, 0], 0.018, dark());
  for (let j = 0; j < 9; j++) {
    const x = j * 0.058 - 0.227;
    pin(lid, x, 0.19 + 0.096 * sin(j * 5.13), 0.045, j % 3 === 0 ? 0.021 : 0.011, cool());
  }
  const b = at(0, 0.344, 0.012, 0, g);
  cyl(b, 0.097, 0.123, 0.035, steel(), 0, 0, 0, 22);
  for (const side of [-1, 1]) tube(b, [side * 0.069, 0.034, 0], [side * 0.061, 0.153, 0], 0.012, 0.008, brass());
  const hand = at(0, 0.157, 0, 0, b);
  egg(hand, 0, 0, 0, 0.066, 0.066, 0.066, dark(), 18);
  hoop(hand, 0, 0, 0, 0.086, 0.005, corners);
  hoop(hand, 0, 0, 0, 0.094, 0.003, corners, true);
  for (let j = 0; j < 22; j++) {
    const y = (j / 21 - 0.5) * 0.111,
      r = sqrt(0.066 ** 2 - y * y);
    egg(hand, cos(j * 2.4) * r, y, sin(j * 2.4) * r, 0.006, 0.006, 0.006, bulb(), 6);
  }
  hand.rotation.z = -0.24;
  shade(g, 0, 0.003, 0, 1.19, 0.68);
  return hand;
}
function discRivet(g, x, y, z) {
  egg(g, x, y, z, 0.009, 0.009, 0.003, old(), 8);
}
export function invitation(ctx) {
  const g = at(hook[0], 0.031, hook[1] + 0.204, -0.014, ctx.group);
  const hand = crate(g);
  hand.removeFromParent();
  weld(g);
  hand.position.y += 0.344;
  hand.position.z += 0.012;
  g.add(weld(hand));
  const glow = halo(g, 0, 0.543, 0.041, 0.34, 0xffd099, 0.327);
  return {
    update(t) {
      if (Math.abs(ctx.P.pos.x - hook[0]) > 16) return;
      hand.rotation.y = t * 0.211;
      glow.material.opacity = 0.154 + 0.035 * sin(t * 1.351);
    },
    highlight(t) {
      glow.material.opacity = 0.445 + 0.055 * sin(t * 2.63);
    },
  };
}
function skyDome(a) {
  const random = rng(8829);
  function skyColor(isDay) {
    const tex = canvasTex(1024, 384, (c, w, h) => {
      const k = c.createLinearGradient(0, 0, 0, h);
      for (const [y, day, night] of [
        [0, '#6ea3bd', '#0d182e'],
        [0.242, '#97c1cc', '#152a50'],
        [0.399, '#edccaa', '#324c74'],
        [0.49, '#ffd096', '#805967'],
        [0.52, '#cc8974', '#c57259'],
        [0.62, '#bd8585', '#382d57'],
        [1, '#a8878f', '#282844'],
      ])
        k.addColorStop(y, isDay ? day : night);
      c.fillStyle = k;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 122; i++) {
        const x = random() * w,
          y = h * (0.329 + random() * 0.159),
          spread = random() * 69 + 9;
        const fog = c.createRadialGradient(0, 0, 0, 0, 0, spread);
        fog.addColorStop(0, isDay ? '#fffcea44' : '#f8845d1d');
        fog.addColorStop(1, '#ffa66500');
        for (const n of [-1, 0, 1]) {
          c.save();
          c.translate(x + n * w, y);
          c.scale(1, 0.048 + random() * 0.121);
          c.fillStyle = fog;
          c.fillRect(-spread, -spread, 2 * spread, 2 * spread);
          c.restore();
        }
      }
    });
    return new T.MeshBasicMaterial({ map: tex, fog: false, side: T.BackSide, toneMapped: false });
  }
  const day = skyColor(true),
    night = skyColor(false);
  const dome = mesh(a.live, new T.SphereGeometry(96, 64, 40), night);
  dome.castShadow = false;
  dome.receiveShadow = false;
  const stars = at(0, 0, 0, 0, a.live);
  const vertices = [],
    colors = [];
  for (let i = 0; i < 2330; i++) {
    const h = random(),
      a = tau * random(),
      r = 79 * sqrt(1 - h * h);
    vertices.push(sin(a) * r, h * 79, cos(a) * r);
    const c = new T.Color([0xbbe1ff, 0xffeddd, 0xf6e4b7, 0xd3f0ff][i % 4]).multiplyScalar(
      (0.24 + pow(random(), 4) * 1.25) * Math.min(1, h * 4),
    );
    colors.push(c.r, c.g, c.b);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const band = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 1.6,
      sizeAttenuation: false,
      fog: false,
      transparent: true,
      vertexColors: true,
      depthWrite: false,
      opacity: 0.861,
    }),
  );
  stars.add(band);
  const moon = at(-31, 15, -59, 0, stars);
  moon.rotation.y = 0.484;
  const pale = die(0xffe0a7, { fog: false });
  egg(moon, 0, 0, 0, 1.873, 1.873, 1.873, pale, 34).castShadow = false;
  halo(moon, 0, 0, 0, 15, 0xfbe8bc, 0.267);
  a.animate(() => {
    stars.visible = a.night;
    dome.material = a.night ? night : day;
  });
}
// The firs along the drop are too far away to warrant individual
// branches. Three crossed silhouettes per tree keep their fine broken
// edges even when the animal is looking up from the terrace.
function firs(a) {
  const random = rng(442818);
  const wood = [];
  for (let n = 0; n < 3; n++) {
    const map = canvasTex(576, 1024, (c, w, h) => {
      c.fillStyle = '#fff';
      c.strokeStyle = '#fff';
      c.lineCap = 'round';
      c.lineJoin = 'round';
      function arm(x, y, u, v, thickness) {
        c.lineWidth = thickness;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(u, v);
        c.stroke();
      }
      const axis = (t) => w * 0.48 + 0.023 * w * sin(2.76 * t + n) + 0.009 * w * sin(7.42 * t + n);
      for (let i = 1; i <= 42; i++) {
        const t = i / 42;
        arm(axis(t - 1 / 42), (t - 1 / 42) * h + 8, axis(t), t * h + 8, 1.24 + t * 18);
      }
      for (let i = 0; i < 151; i++) {
        const y = 0.042 + random() * 0.789,
          lean = random() * 0.224 - 0.118;
        const side = i % 2 ? -1 : 1,
          x = axis(y),
          span = (0.032 + 0.437 * Math.pow(y, 0.898)) * (0.422 + random() * 0.578) * w;
        let last = [x, y * h];
        for (let j = 1; j <= 14; j++) {
          const t = j / 14;
          const branch = [x + side * t * span, y * h + span * (t * (lean + 0.429) - 0.438 * t * t)];
          arm(...last, ...branch, Math.max(1, span * 0.046 * (1.035 - t)));
          last = branch;
          for (let k = 0; k < 3; k++) {
            const size = (4 + random() * 33) * (1.25 - t * 0.625) * Math.min(1, y * 4.72);
            const q = side * (random() * 1.496 - 0.234);
            const [u, v] = branch;
            const tip = [u + size * q, v - size];
            arm(u, v, ...tip, 1.995);
            for (let b = 0; b < 5; b++) {
              const p = b / 5;
              const sx = u + p * (tip[0] - u),
                sy = v + p * (tip[1] - v);
              arm(sx, sy, sx + random() * 25 - 12, sy - 6 - random() * 14, 1.5 + random() * 2.84);
            }
          }
        }
      }
    });
    map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
    const material = new T.MeshBasicMaterial({
      map,
      side: T.DoubleSide,
      alphaTest: 0.346,
      color: 0x102b2c,
      toneMapped: false,
    });
    material.userData.individual = true;
    wood.push(material);
  }
  let last;
  a.animate(() => {
    if (last === a.night) return;
    last = a.night;
    for (const [j, c] of wood.entries())
      c.color.set(a.night ? [0x17323c, 0x182e3b, 0x193134][j] : [0x454b49, 0x43463f, 0x354442][j]);
  });
  for (const side of [-1, 1])
    for (let i = 0; i < 42; i++) {
      const x = side * (25.47 + random() * 6.371),
        z = -22 + random() * 44;
      if (side === -1 && z < -7.13) continue;
      const h = 3.419 + random() ** 1.728 * 10.659;
      const rot = random() * 3.14,
        mat = wood[i % wood.length];
      const w = h * (0.469 + random() * 0.162);
      for (let j = 0; j < 3; j++) {
        const plane = mesh(a.fixed, new T.PlaneGeometry(w, h), mat, x, h * 0.5 - 1.034, z);
        plane.rotation.y = rot + (j * PI) / 3;
        plane.castShadow = plane.receiveShadow = false;
      }
    }
}
function town(a) {
  const g = a.fixed,
    random = rng(271822);
  // Ridge on one side, terraces of bay lights and the old bridge on the other.
  const hill = new T.MeshBasicMaterial(),
    hill2 = new T.MeshBasicMaterial();
  hill.userData.individual = hill2.userData.individual = true;
  let last;
  a.animate(() => {
    if (last === a.night) return;
    last = a.night;
    hill.color.set(a.night ? 0x17293f : 0x776778);
    hill2.color.set(a.night ? 0x1e3040 : 0x806f7e);
  });
  box(g, 101, 0.283, 109, die(0x2c4760), 0, -7.2, 0);
  for (let i = 0; i < 52; i++) {
    const b = (tau * i) / 52,
      r = 47 + random() * 12;
    const x = r * sin(b),
      z = r * cos(b),
      high = Math.max(0, 0.342 + 0.722 * sin(b + 0.6));
    const shape = egg(
      g,
      x,
      -10.75,
      z,
      8 + random() * 12,
      8.4 + random() * 3 + high * 14,
      10 + random() * 11,
      i % 2 ? hill : hill2,
      14,
    );
    shape.castShadow = false;
  }
  for (let i = 0; i < 243; i++) {
    const b = tau * random(),
      r =
        16 + Math.min(24 / Math.max(0.1, Math.abs(sin(b))), 21 / Math.max(0.1, Math.abs(cos(b)))) + random() * 17;
    if (b > 0.01 && b < 2.01) continue;
    const x = r * sin(b),
      z = r * cos(b),
      h = random() * 5.381 + 2.118,
      w = 0.788 + random() * 1.488;
    box(g, w, h, w, hill, x, -6.81, z).castShadow = false;
    for (let k = 0; k < 7; k++) {
      const u = ((k % 3) - 1) * w * 0.264,
        v = h - 7.243 - Math.floor(k / 3) * 0.443;
      if (random() < 0.55)
        box(g, 0.156, 0.166, 0.146, k % 3 === 0 ? bulb() : signal(), x + u, v, z - w * 0.509).castShadow = false;
      if (random() < 0.53)
        box(g, 0.113, 0.152, 0.138, k % 3 === 2 ? cool() : bulb(), x + w * 0.509, v, z + u).castShadow = false;
    }
  }
  const bridge = at(-25, -2.95, -32, -0.37, g);
  box(bridge, 39.7, 0.275, 0.54, old(), 0, 0, 0);
  for (const x of [-9.38, 9.38]) {
    for (const z of [-0.355, 0.355]) box(bridge, 0.389, 7.8, 0.296, old(), x, -2.883, z);
    for (const y of [1, 2.832, 4.33]) box(bridge, 0.398, 0.234, 1.02, old(), x, y, 0);
    egg(bridge, x, 4.981, 0, 0.099, 0.131, 0.109, signal());
  }
  for (const s of [-1, 1]) {
    const path = [];
    for (let k = 0; k <= 42; k++) {
      const x = k * 0.4581,
        y = x < 9.38 ? 0.584 + 4.208 * (x / 9.38) ** 2 : 0.26 + 4.449 * ((x - 19.38) / 10) ** 2;
      path.push([x * s, y, 0.342]);
      if (k % 2 === 0) rod(bridge, [x * s, 0, 0.342], [x * s, y, 0.342], 0.016, old());
      if (k % 3 === 0) egg(bridge, x * s, 0.463, 0.402, 0.041, 0.04, 0.04, bulb(), 6);
    }
    arc(bridge, path, 0.047, old(), 38);
  }
  firs(a);
}
function road(a) {
  const g = a.fixed;
  box(g, 48.71, 0.883, 42.31, mat('grass', 0x78855e), 0, -0.891, 0, 1.7);
  box(g, 48.29, 0.087, 5.03, mat('asphalt', 0xd9cbba), 0, -0.087, 18.529, 3.11);
  for (const [x, z, w, d] of [
    [0, -17.658, 47.944, 5.999],
    [0, 14.673, 47.92, 3.302],
    [0, 0, 47.91, 3.232],
    [0, -13.563, 4.811, 6.78],
    [0, 11, 5.675, 10.9],
    ...[-1, 1].flatMap((t) => [
      [t * 21.145, 0, 4.043, 39.91],
      [t * 14.226, 0, 3.811, 34.788],
      [t * 9.689, 13.047, 8.699, 1.927],
    ]),
  ])
    box(g, w, 0.065, d, mat('concrete', 0xd4bfa2), x, -0.0683 + 0.00023 * (d % 4), z, 2.441);
  for (const i of [-1, 1]) {
    const rim = at(0, 0, i * 20.921, 0, g);
    box(rim, 48.284, 0.442, 0.386, mat('stone', 0xc6c2c2), 0, -0.132, 0, 1.632);
    box(rim, 48.321, 0.081, 0.446, mat('sandstone'), 0, 0.302, 0);
    for (const y of [0.836, 0.423]) box(rim, 48.413, 0.065, 0.086, steel(), 0, y, 0);
    for (let j = -12; j <= 12; j++) {
      cyl(rim, 0.048, 0.058, 0.51, steel(), j * 1.988, 0.381, 0);
      if (j % 4 === 0) egg(rim, j * 1.988, 0.933, 0, 0.072, 0.078, 0.072, brass());
    }
    a.block(0, i * 20.936, 48.725, 0.365, 4.991);
    box(g, 0.47, 0.722, 42.303, mat('stone'), 24.145 * i, -0.112, 0);
    box(g, 0.518, 0.119, 42.343, mat('sandstone'), 24.145 * i, 0.581, 0);
    a.block(24.16 * i, 0, 0.469, 42.769, 4.991);
  }
}
function lamppost(a, x, z, h = 2.23) {
  const g = at(x, 0, z, 0, a.fixed);
  cyl(g, 0.106, 0.164, 0.432, steel(), 0, 0, 0);
  cyl(g, 0.044, 0.062, h - 0.21, dark(), 0, 0.342, 0);
  for (const y of [0.421, h - 0.301, h - 0.118]) cyl(g, 0.085, 0.089, 0.045, brass(), 0, y, 0, 12);
  cyl(g, 0.089, 0.142, 0.265, brass(), 0, h - 0.134, 0);
  egg(g, 0, h + 0.241, 0, 0.179, 0.236, 0.179, bulb(), 12);
  cyl(g, 0.039, 0.203, 0.119, dark(), 0, h + 0.34, 0);
  halo(g, 0, h + 0.217, 0, 1.168, 0xffb460, 0.49);
  halo(g, 0, h + 0.157, 0, 3.281, 0xffb048, 0.154);
  a.round(x, z, 0.111, h + 0.574);
  a.lamp(x, h + 0.115, z, 5.392, 6.631);
  shade(g, 0, 0, 0, 0.744, 0.744);
}
function van(a) {
  const g = at(-8.11, 0, 17.773, 0, a.fixed);
  const orange = flat(0xb34d2f, { roughness: 0.43 }),
    paint = flat(0xe8d8b8),
    glass = flat(0x1b3347, { metalness: 0.42, roughness: 0.242 });
  const rubber = mat('rubber', 0x221f21);
  shade(g, 0, 0.015, 0, 7.643, 3.711, 0.897);
  box(g, 4.318, 0.611, 1.723, orange, 0, 0.434, 0);
  box(g, 2.687, 1.107, 1.719, paint, 0.817, 0.881, 0);
  box(g, 4.294, 0.101, 1.764, paint, 0, 0.773, 0);
  box(g, 3.884, 0.11, 1.767, paint, 0.194, 1.934, 0);
  box(g, 4.267, 0.141, 1.767, dark(), 0, 0.313, 0);
  for (const side of [-1, 1]) {
    const z = side * 0.87;
    for (const x of [-1.291, 1.348]) {
      const wheel = at(x, 0.371, z, 0, g);
      tube(wheel, [0, 0, -0.074], [0, 0, 0.083], 0.363, 0.367, rubber, 20);
      tube(wheel, [0, 0, -0.085], [0, 0, 0.087], 0.219, 0.219, paint, 20);
      egg(wheel, 0, 0, 0.089 * side, 0.153, 0.153, 0.055, steel());
    }
    box(g, 1.387, 0.94, 0.062, glass, -1.124, 0.991, z * 0.94);
    for (const x of [-0.553, -1.53]) box(g, 0.062, 0.99, 0.054, paint, x, 0.964, z * 0.967);
    box(g, 1.651, 0.141, 0.076, paint, -1.291, 0.889, z * 0.974);
    plaque(g, 'SEA  GATE', 0.803, 1.434, z * 1.007, 1.631, 0.386, side < 0 ? PI : 0);
    egg(g, -2.171, 0.748, 0.589 * side, 0.043, 0.112, 0.112, bulb());
    box(g, 0.069, 0.232, 0.083, signal(), 2.179, 0.593, 0.713 * side);
  }
  const wind = box(g, 0.1, 1.077, 1.703, glass, -1.948, 0.938, 0);
  wind.rotation.z = -0.366;
  for (const z of [-0.85, 0, 0.85]) rod(g, [-2.139, 0.985, z], [-1.745, 1.992, z], 0.034, paint, true);
  box(g, 0.155, 0.139, 1.721, old(), -2.219, 0.397, 0);
  box(g, 0.041, 1.325, 0.99, dark(), 2.176, 0.478, 0);
  for (const s of [-1, 1]) {
    const door = at(2.169, 0, 0.506 * s, s * 1.682, g);
    box(door, 0.051, 1.498, 0.528, paint, 0, 0.472, -0.264 * s);
    box(door, 0.065, 0.428, 0.375, glass, 0, 1.286, -0.263 * s);
  }
  box(g, 0.387, 0.08, 1.254, steel(), 2.295, 0.367, 0);
  const sw = crate(at(2.236, 0.458, 0, PI / 2, g));
  sw.rotation.y = 0.707;
  a.block(-8.12, 17.764, 4.471, 1.821, 2.07);
  a.lamp(-5.253, 1.417, 17.778, 2.712, 3.87);
}
function wash(a) {
  const g = at(-14.421, 0, 10.642, 0, a.fixed);
  cyl(g, 3.502, 3.512, 0.041, mat('sandstone', 0xc3a781), 0, -0.042, 0, 42);
  cyl(g, 2.395, 2.464, 0.099, steel(), 0, 0, 0, 58);
  const pool = flat(0x0d5a69, { roughness: 0.18, metalness: 0.211, emissive: 0x0e4657, emissiveIntensity: 0.469 });
  cyl(g, 2.276, 2.271, 0.012, pool, 0, 0.098, 0, 60);
  for (const y of [0.065, 0.116]) hoop(g, 0, y, 0, 2.371, 0.036, brass(), true, 60);
  for (let i = 0; i < 16; i++) {
    const p = at(0, 0, 0, (i * PI) / 8, g);
    const hue = i % 4 === 0 ? cool() : jade();
    pin(p, 0, 0.115, -1.8, 0.114, hue).rotation.x = -PI / 2;
    box(p, 0.041, 0.008, 0.381, hue, 0, 0.117, -1.504);
  }
  for (const s of [-1, 1]) {
    const pier = at(0, 0, 2.397 * s, 0, g);
    cyl(pier, 0.288, 0.333, 0.289, steel(), 0, 0, 0, 12);
    cyl(pier, 0.299, 0.294, 0.045, brass(), 0, 0.289, 0, 12);
    egg(pier, 0, 0.34, 0, 0.12, 0.075, 0.121, cool());
    halo(pier, 0, 0.371, 0, 0.438, 0x6fefda, 0.231);
    a.round(-14.421, 10.642 + 2.397 * s, 0.31, 0.429);
  }
  a.round(-14.421, 10.642, 2.445, 0.108);
  const poolShimmer = above(
    a.live,
    -14.421,
    0.118,
    10.642,
    4.474,
    4.474,
    new T.MeshBasicMaterial({
      map: canvasTex(512, 512, (c) => {
        const r = rng(121);
        for (let i = 0; i < 270; i++) {
          const x = r() * 500 - 250,
            y = r() * 500 - 250;
          if (x * x + y * y > 239 ** 2) continue;
          c.fillStyle = ['#9ad6ff68', '#fff4c293', '#7ab4c583'][i % 3];
          c.fillRect(x + 256, y + 256, 1 + r() * 8, 0.8 + r() * 1.8);
        }
      }),
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  );
  a.animate((dt, t) => {
    poolShimmer.rotation.y = 0.047 * sin(t * 0.439);
    poolShimmer.material.opacity = 0.63 + 0.147 * sin(t * 1.28);
  });
}
function bronzeDial(a) {
  const g = at(15.672, 0, 10.773, 0, a.fixed);
  cyl(g, 0.62, 0.76, 0.162, old(), 0, 0, 0, 18);
  cyl(g, 0.284, 0.37, 0.339, steel(), 0, 0.133, 0, 18);
  cyl(g, 0.705, 0.357, 0.109, brass(), 0, 0.414, 0, 24);
  cyl(g, 0.702, 0.701, 0.041, old(), 0, 0.501, 0, 36);
  for (let i = -6; i <= 6; i++) {
    const tick = at(0, 0, 0, (i * PI) / 12, g);
    box(tick, 0.013, 0.009, i % 3 === 0 ? 0.151 : 0.084, brass(), 0, 0.547, -0.611);
  }
  for (let i = -4; i <= 3; i++)
    rod(g, [0, 0.559, i * 0.083], [0, 0.56 - (i - 3) * 0.06, i * 0.083], 0.041, brass(), true);
  hoop(g, 0, 0.567, 0, 0.676, 0.009, brass(), true);
  a.round(15.672, 10.773, 0.697, 0.556);
}
function wallSeat(a) {
  const g = at(0, 0, -17.65, 0, a.fixed);
  for (const x of [-3.359, 4.051]) {
    const b = at(x, 0, 0, 0, g);
    box(b, 1.441, 0.096, 0.476, mat('cedar'), 0, 0.374, 0);
    for (const k of [-0.501, 0.501]) box(b, 0.121, 0.411, 0.334, mat('sandstone'), k, 0, 0);
    for (const k of [-2, -1, 0, 1, 2]) box(b, 0.032, 0.012, 0.427, old(), k * 0.311, 0.473, 0);
    shade(b, 0, 0.005, 0, 2.414, 0.913);
    a.block(x, -17.65, 1.424, 0.453, 0.482);
  }
  const signal = at(4.051, 0.493, -0.06, 0, g);
  wheel(signal, 0, 0.147, 0, 0.146);
  plaque(g, 'SEA WALL', -3.364, 0.279, 0.228, 0.664, 0.142);
  a.lamp(0, 2.055, -17.744, 2.051, 5.21, 0xaac5fc);
}
function whispers(a) {
  const g = at(-14.545, 0, -12.947, 0, a.fixed);
  cyl(g, 4.977, 4.998, 0.137, mat('brick', 0xae7f5e), 0, -0.138, 0, 50);
  for (let i = 0; i < 20; i++) {
    const slice = at(0, 0, 0, (PI * i) / 10, g);
    const r = 4.452;
    if (i % 5 === 0) continue;
    box(slice, 1.414, 0.296, 0.431, mat('stone'), 0, 0, r);
    box(slice, 1.431, 0.082, 0.463, mat('sandstone'), 0, 0.294, r);
    const x = -14.545 + r * sin((PI * i) / 10),
      z = -12.947 + r * cos((PI * i) / 10);
    a.round(x, z, 0.444, 0.373);
  }
  for (const s of [-1, 1]) {
    const base = at(s * 1.893, 0, 0, (-s * PI) / 2, g);
    cyl(base, 0.201, 0.316, 0.514, steel(), 0, 0, 0, 16);
    tube(base, [0, 0.643, -0.257], [0, 0.644, 0.071], 0.119, 0.284, old(), 24);
    discMouth(base);
    // A little hand rides the aperture. Each notch is distinct, even
    // when the controls or music bus are muted.
    const scale = at(0, 0.644, 0.091, 0, base);
    const pointer = at(0, 0, 0, 0, a.live);
    for (let j = 0; j < 5; j++) {
      const t = (j - 2) * 0.758;
      egg(scale, sin(t) * 0.249, cos(t) * 0.249, 0.013, 0.015, 0.015, 0.015, j === 0 ? jade() : brass(), 6);
    }
    const pivot = at(-14.545 + s * 1.893, 0.644, -12.947, (-s * PI) / 2, a.live);
    pivot.add(pointer);
    pointer.position.set(0, 0, 0.103);
    rod(pointer, [0, 0, 0], [0, 0.222, 0], 0.012, brass());
    discMouthTip(pointer);
    a.animate(() => {
      pointer.rotation.z = (2 - a.s.turns[Number(s > 0)]) * 0.758;
    });
    a.round(-14.545 + s * 1.893, -12.947, 0.27, 0.89);
  }
  const board = at(-14.545, 0, -12.947, 0, a.live);
  for (let k = -1; k <= 1; k++) {
    const f = at(k * 0.642, 0, 0, 0, board);
    cyl(f, 0.137, 0.194, 0.101, brass(), 0, 0, 0, 24);
    cyl(f, 0.107, 0.112, 0.014, dark(), 0, 0.102, 0, 22);
    const ball = egg(f, 0, 0.149, 0, 0.065, 0.066, 0.065, cool());
    a.animate((dt, t) => {
      ball.position.y = 0.187 + 0.023 * sin(t * 1.413 + k);
    });
  }
  function discMouthTip(g) {
    egg(g, 0, 0, 0, 0.041, 0.041, 0.019, brass());
    egg(g, 0, 0.217, 0, 0.021, 0.028, 0.015, bulb());
    weld(g);
  }
  function discMouth(g) {
    tube(g, [0, 0.644, 0.072], [0, 0.644, 0.078], 0.27, 0.269, dark(), 24);
    hoop(g, 0, 0.644, 0.082, 0.278, 0.024, brass());
    for (const r of [0.195, 0.116]) hoop(g, 0, 0.644, 0.083, r, 0.011, brass());
  }
}
function planting(a) {
  const g = a.fixed;
  for (const [x, z, h] of [
    [-10.822, 6.949, 1.215],
    [-8.815, 11.626, 1.081],
    [8.931, 10.467, 1.451],
    [19.071, 11.863, 1.821],
    [-7.814, -11.692, 1.411],
    [8.818, -8.565, 1.54],
  ]) {
    cyl(g, 0.285, 0.179, 0.478, jade(), x, 0, z, 12);
    cyl(g, 0.307, 0.307, 0.06, old(), x, 0.41, z, 14);
    plant(g, 'fern', x, 0.315, z, h, x);
    shade(g, x, 0.007, z, 1.331, 1.331);
    a.round(x, z, 0.274, 0.447);
  }
  for (const [x, z, h] of [
    [-20.851, 13.527, 4.389],
    [11.871, 12.337, 3.249],
    [21.063, -9.256, 4.845],
    [-21.504, -7.667, 4.51],
  ]) {
    const bark = mat('bark', 0xa07863);
    tube(g, [x, 0, z], [x - 0.168, h * 0.745, z], 0.241, 0.129, bark);
    const tree = plant(g, 'hazel', x - 0.156, h * 0.341, z, h * 0.789, x * 0.362);
    tree.scale.x = 1.256;
    tree.scale.z = 1.201;
    for (let j = 0; j < 4; j++) {
      const u = x + cos(j * 2.383) * 0.771,
        v = z + sin(j * 2.383) * 0.771;
      tube(
        g,
        [x - 0.079, h * 0.442, z],
        [0.66 * u + 0.34 * x, h * 0.697, 0.66 * v + 0.34 * z],
        0.095,
        0.028,
        bark,
      );
      plant(
        g,
        'leaves',
        x + 0.195 * cos(j * 1.571),
        0,
        z + 0.184 * sin(j * 1.571),
        0.29 + 0.078 * (j % 3),
        x + 2.09 * j,
      );
    }
    a.round(x, z, 0.208, h * 0.712);
    shade(g, x, 0.008, z, h * 1.29, h * 1.07);
  }
}
export function hillside(a) {
  skyDome(a);
  town(a);
  road(a);
  van(a);
  wash(a);
  bronzeDial(a);
  wallSeat(a);
  whispers(a);
  planting(a);
  for (const [x, z] of [
    [-4.299, 15.145],
    [4.299, 15.145],
    [18.145, 14.249],
    [-18.413, 14.331],
    [-6.465, -16.993],
    [6.503, -16.841],
    [19.361, -5.736],
    [-19.384, -5.777],
  ])
    lamppost(a, x, z);
}

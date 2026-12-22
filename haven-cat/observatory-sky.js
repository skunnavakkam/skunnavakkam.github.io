import { T, at, mesh, halo, rng, die, canvasTex } from './observatory-art.js';
import { tau } from './observatory-plan.js';
const { sin, cos, sqrt, max, min, PI } = Math;
// The operator's corner marks, the skyline and the needle share a
// real projection surface. The tangent plane is tilted into the roof.
const roof = 7.385,
  base = 3.098,
  tilt = 0.632;
const facing = new T.Vector3(0, sin(tilt), -cos(tilt));
const right = new T.Vector3(1, 0, 0);
const high = new T.Vector3().crossVectors(right, facing);
function vault(x, y, r = roof) {
  const ray = facing
    .clone()
    .addScaledVector(right, x * 0.091)
    .addScaledVector(high, y * 0.091)
    .setLength(r);
  ray.y += base;
  return ray;
}
// This is made once on the hill. A little pinhole projector scatters
// two banks of dust with a twisting dark lane through the middle.
function paintedSky(random) {
  const w = 2048,
    h = 512;
  return canvasTex(w, h, (c) => {
    const wash = c.createLinearGradient(0, 0, 0, h);
    for (const [u, col] of [
      [0, '#122453'],
      [0.32, '#141d43'],
      [0.7, '#192a56'],
      [0.91, '#4b527b'],
      [1, '#cf8058'],
    ])
      wash.addColorStop(u, col);
    c.fillStyle = wash;
    c.fillRect(0, 0, w, h);
    function dab(x, y, r, color, alpha) {
      const spot = c.createRadialGradient(0, 0, 0, 0, 0, r);
      spot.addColorStop(0, color);
      spot.addColorStop(0.36, color + '69');
      spot.addColorStop(1, color + '00');
      for (const b of [x, x - w, x + w]) {
        if (b + r < 0 || b - r > w) continue;
        c.save();
        c.translate(b, y);
        c.fillStyle = spot;
        c.globalAlpha = alpha;
        c.fillRect(-r, -r, 2 * r, 2 * r);
        c.restore();
      }
    }
    const mid = (x) => h * (0.458 + 0.327 * sin((x * tau) / w + 0.29) + 0.034 * cos((3 * tau * x) / w));
    for (let j = 0; j < 500; j++) {
      const x = random() * w,
        y = mid(x) + (random() - 0.5) * 92;
      const tone = ['#5267cb', '#a471ad', '#43b0bc', '#8385d2', '#a5e4cc'][j % 5];
      dab(x, y, 16 + random() ** 2 * 117, tone, 0.04 + random() * 0.072);
    }
    for (let j = 0; j < 330; j++) {
      const x = random() * w,
        r = 5 + random() ** 2 * 28;
      dab(x, mid(x) + sin(x * 0.042) * 7 + (random() - 0.5) * 13, r, '#061136', 0.318);
    }
    for (let j = 0; j < 19400; j++) {
      const x = random() * w,
        y = j % 3 === 0 ? h * random() : mid(x) + (random() + random() + random() - 1.5) * 74;
      const r = 0.28 + random() ** 4 * 1.062;
      c.globalAlpha = random() * (j % 3 === 0 ? 0.69 : 0.48);
      c.fillStyle = j % 4 === 0 ? '#f3bf84' : '#baeaff';
      c.fillRect(x, y, r, r);
    }
    c.globalAlpha = 1;
    for (let j = 0; j < 480; j++) {
      const x = random() * w,
        y = h * (0.02 + random() * 0.87),
        d = 0.29 + random() ** 4 * 1.109;
      const tone = ['#ffe3a6', '#ffffff', '#d8f4ff', '#9be1ef'][j % 4];
      if (d > 0.61) dab(x, y, d * 7, tone, 0.51);
      c.fillStyle = tone;
      c.beginPath();
      c.arc(x, y, d, 0, tau);
      c.fill();
    }
    // The width of a texel falls to zero at the zenith. Fade the
    // equirectangular paint before that point and let real stars fill it.
    const pole = c.createLinearGradient(0, 0, 0, h * 0.237);
    pole.addColorStop(0, '#122453');
    pole.addColorStop(0.223, '#122453f7');
    pole.addColorStop(1, '#12245300');
    c.fillStyle = pole;
    c.fillRect(0, 0, w, h * 0.24);
    for (let row = 0; row < 2; row++) {
      c.fillStyle = row === 0 ? '#282d50' : '#131e37';
      for (let x = 0; x < w; x++) {
        const y =
          h * (0.935 + row * 0.035 + 0.018 * cos((tau * 5 * x) / w + row) + 0.017 * sin((tau * 11 * x) / w));
        c.fillRect(x, y, 1, 51);
      }
    }
    for (let x = 0; x < w; ) {
      const y = h - 29 + random() * 21 + 12 * sin(x * 0.04);
      const width = 4 + random() * 14;
      c.fillStyle = '#121931';
      c.fillRect(x, y, width, h - y);
      for (let i = 2; i < width - 2; i += 3)
        for (let j = y + 3; j < h; j += 4) {
          if (random() > 0.54) continue;
          c.fillStyle = random() > 0.32 ? '#ffb36b' : '#b8e9ff';
          c.fillRect(x + i, j, 1.38, 1.82);
        }
      x += width;
    }
  });
}
export function ferryPaint(c, W, H, section = -1) {
  c.save();
  c.scale(W / 300, H / 174);
  if (section >= 0) {
    c.beginPath();
    c.rect(section * 149.99, 0, 150, 174);
    c.clip();
  }
  const light = '#ffd898',
    shadow = '#255573',
    rust = '#c56239',
    dark = '#112d49';
  c.lineJoin = 'round';
  c.lineCap = 'round';
  function poly(points, col, stroke, w = 3) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function stroke(a, b, width, col) {
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke();
  }
  for (const x of [66, 226]) stroke([x, 76], [x, 113], 3, light);
  for (const x of [107, 167]) {
    c.fillStyle = rust;
    c.fillRect(x, 48, 25, 52);
    c.fillStyle = light;
    c.fillRect(x - 2, 45, 29, 6);
  }
  stroke([138, 84], [138, 14], 4, light);
  poly(
    [
      [137, 17],
      [88, 18],
      [107, 27],
      [88, 39],
      [137, 34],
    ],
    rust,
    light,
    1.8,
  );
  poly(
    [
      [72, 122],
      [82, 78],
      [222, 79],
      [236, 122],
    ],
    light,
    dark,
  );
  c.fillStyle = shadow;
  for (let n = 0; n < 9; n++) c.fillRect(87 + n * 15.4, 88, 10, 16);
  stroke([73, 77], [231, 77], 5, light);
  poly(
    [
      [19, 102],
      [89, 111],
      [203, 111],
      [280, 95],
      [244, 146],
      [71, 147],
    ],
    shadow,
    light,
    4,
  );
  stroke([66, 135], [247, 135], 7, rust);
  for (let n = 0; n < 9; n++) {
    c.beginPath();
    c.arc(80 + n * 18, 122, 3.1, 0, tau);
    c.fillStyle = light;
    c.fill();
  }
  stroke([50, 154], [268, 154], 3, light);
  stroke([96, 162], [210, 162], 2, light);
  c.restore();
}
// In the operator's eye the joins are straight. At a seat they bend.
function layer(root, w, h, material, r, x = 0, y = 0, n = 16) {
  const geo = new T.PlaneGeometry(w, h, n, n);
  const source = geo.attributes.position.array.slice();
  const o = mesh(root, geo, material);
  o.frustumCulled = false;
  o.castShadow = o.receiveShadow = false;
  o.slide = (u, v, k = 1) => {
    const pos = geo.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const ray = vault(u + source[3 * j] * k, v + source[3 * j + 1] * k, r);
      pos.setXYZ(j, ray.x, ray.y, ray.z);
    }
    pos.needsUpdate = true;
  };
  o.slide(x, y);
  return o;
}
function clearFilm(map, tint = 0xffffff) {
  const m = new T.MeshBasicMaterial({
    map,
    color: tint,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
    fog: false,
  });
  if (map) map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
  return m;
}
function luminousPoint(g, position, size, color, tint = 0.4) {
  const p = at(...position.toArray(), 0, g);
  const dot = mesh(p, new T.SphereGeometry(size, 8, 6), die(color, { fog: false, toneMapped: false }));
  dot.castShadow = dot.receiveShadow = false;
  halo(p, 0, 0, 0, size * 12, color, tint);
  return p;
}
function dome(a) {
  const baseGroup = at(0, 0, 0, 0, a.live),
    random = rng(32871);
  const sky = paintedSky(random);
  const vaultMat = new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false, toneMapped: false });
  const screen = mesh(
    baseGroup,
    new T.SphereGeometry(7.454, 90, 38, 0, tau, 0, PI / 2 + 0.019),
    vaultMat,
    0,
    base,
    0,
  );
  screen.castShadow = screen.receiveShadow = false;
  const stars = [],
    colors = [];
  for (let i = 0; i < 617; i++) {
    const h = random() * 0.992,
      b = random() * tau,
      r = roof * sqrt(1 - h * h);
    stars.push(r * sin(b), base + h * roof, r * cos(b));
    const c = new T.Color([0xffcf8a, 0xcdf9ff, 0xbccfff, 0xeceaff][i % 4]).multiplyScalar(
      0.491 + random() * 0.763,
    );
    colors.push(c.r, c.g, c.b);
  }
  const cloud = new T.BufferGeometry();
  cloud.setAttribute('position', new T.Float32BufferAttribute(stars, 3));
  cloud.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const specks = new T.Points(
    cloud,
    new T.PointsMaterial({
      size: 1.8,
      sizeAttenuation: false,
      transparent: true,
      vertexColors: true,
      depthWrite: false,
      fog: false,
    }),
  );
  baseGroup.add(specks);
  const flares = [];
  for (let i = 0; i < 39; i++) {
    const b = random() * tau,
      h = 0.095 + random() * 0.843,
      r = roof * sqrt(1 - h * h);
    const p = new T.Vector3(r * sin(b), base + roof * h, r * cos(b));
    flares.push(luminousPoint(baseGroup, p, 0.008 + random() * 0.0114, i % 3 === 1 ? 0xffdc96 : 0xaceeff));
  }
  a.animate((dt, t) => {
    const powered = (a.props.trial ?? a.s.circuit) & 1;
    const night = a.device?.dark;
    const level = night ? 1 : !powered ? 0.011 : a.s.step > 2 ? 0.961 : 0.54;
    const incoming = night && a.device?.mask ? 0.391 : level;
    vaultMat.color.setScalar(incoming);
    baseGroup.rotation.y += dt * (night ? 0.00206 : 0.000811);
    specks.material.opacity = 0.857 * incoming;
    for (const [i, f] of flares.entries())
      f.scale.setScalar(incoming * (0.878 + 0.112 * sin(t * 0.947 + i * 7.36)));
  });
}
function crossing(a) {
  const root = at(0, 0, 0, 0, a.live);
  function vessel(side) {
    const map = canvasTex(512, 320, (c, w, h) => ferryPaint(c, w, h, side));
    const o = layer(root, 3.812, 2.302, clearFilm(map), 7.135, 0, 0, 5);
    o.renderOrder = 12;
    return o;
  }
  const ship = vessel(-1),
    left = vessel(0),
    rightHalf = vessel(1);
  const pilot = luminousPoint(root, vault(0, 0, 7.082), 0.052, 0xffb85c, 0.692);
  const stripe = layer(
    root,
    17.102,
    10.4,
    clearFilm(
      canvasTex(1180, 720, (c, w) => {
        const wire = (x0, y0, x1, y1, col = '#dfa660', r = 1.32) => {
          c.strokeStyle = col;
          c.lineWidth = r;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.stroke();
        };
        const stream = rng(2341);
        for (let j = 0; j < 360; j++) {
          const x = stream() * w,
            y = 490 + stream() * 222;
          wire(x, y, x + 3 + stream() * 31, y, '#baceff7b', 0.38 + 1.63 * stream());
        }
        for (const x of [287, 893]) {
          for (const side of [-1, 1]) wire(x + side * 12, 122, x + side * 12, 511, '#ffb876', 4.13);
          for (let j = 0; j < 6; j++) wire(x - 17, 150 + j * 52, x + 17, 150 + j * 52, '#d88549', 5);
        }
        wire(0, 309, w, 309, '#ffdda0', 6);
        wire(0, 322, w, 322, '#cf7043', 2);
        for (let j = 0; j <= 128; j++) {
          const x = (w * j) / 128,
            r = (x - w / 2) / 302;
          const height = 249 - 126 * (Math.abs(r) < 1 ? r * r : (2 - Math.abs(r)) ** 2);
          c.fillStyle = '#fff3b1';
          c.fillRect(x - 1.5, height - 1.5, 3, 3);
          if (j % 2 === 0) wire(x, height, x, 309, '#efac65', 0.99);
        }
      }),
    ),
    7.279,
  );
  stripe.renderOrder = 8;
  function hide() {
    root.visible = false;
  }
  function focus([u, v]) {
    root.visible = true;
    stripe.visible = ship.visible = pilot.visible = false;
    left.visible = rightHalf.visible = true;
    const x = (u + 0.215 * v) * 1.673,
      y = (v - 0.14 * u) * 1.66;
    left.slide(x, y, 1.932);
    rightHalf.slide(-x, -y, 1.932);
  }
  function show(t, { tail = 0, arrived = true } = {}) {
    root.visible = true;
    left.visible = rightHalf.visible = false;
    ship.visible = t < 0.994;
    stripe.visible = true;
    stripe.material.opacity = 0.91;
    ship.material.opacity = min(1, max(0, (1 - t) * 15));
    const u = -7 + 15 * t,
      v = -0.989 + sin(t * 12) * 0.089;
    ship.slide(u, v, 1.027 - 0.336 * t);
    pilot.visible = tail > 0 || t < 0.91;
    if (tail > 0) {
      const x = arrived ? 6 - 12 * tail : 6 - 7 * tail;
      const y = -2.3 + (arrived ? 6.671 * tail : 0.956 * tail) + 1.361 * sin(PI * tail);
      pilot.position.copy(vault(x, y, 7.082));
    } else pilot.position.copy(vault(u + 1.241 - 0.511 * t, v + 0.387, 7.082));
  }
  hide();
  return { hide, focus, show };
}
export function projector(a) {
  dome(a);
  const picture = crossing(a);
  a.rest.push(picture.hide);
  a.props.picture = picture;
  a.props.operatorView = () => a.sight([0, 0, base], [0, -cos(tilt) * 6, base + sin(tilt) * 6], 60.27, 79.79);
}

// The teaching rig can project through the loose floor mirror. The
// carriage and pegs are identical, the viewpoint and optics are not.
export function teachingRig(a) {
  const root = at(0, 0, 0, 0, a.live),
    mirror = at(-14.421, 0.128, 10.642, 0, a.live);
  const map = canvasTex(1080, 688, () => {});
  const film = clearFilm(map);
  const sheet = layer(root, 17.65, 11.226, film, 7.128, 0, 0, 18);
  sheet.renderOrder = 11;
  const glass = mesh(mirror, new T.PlaneGeometry(3.54, 2.251), film);
  glass.rotation.x = -PI / 2;
  const needle = layer(
    root,
    0.82,
    0.82,
    clearFilm(
      canvasTex(128, 128, (c) => {
        c.strokeStyle = '#744323';
        c.lineWidth = 11;
        c.beginPath();
        c.arc(64, 64, 41, 0, tau);
        c.stroke();
        c.strokeStyle = '#ffe69d';
        c.lineWidth = 6;
        c.stroke();
        c.fillStyle = '#ffffff';
        c.fillRect(59, 4, 10, 33);
        c.fillRect(59, 91, 10, 33);
        c.fillRect(4, 59, 33, 10);
        c.fillRect(91, 59, 33, 10);
      }),
    ),
    7.063,
    0,
    0,
    3,
  );
  needle.renderOrder = 14;
  const bolt = luminousPoint(root, vault(0, 0, 7.061), 0.051, 0xffb965, 0.81);
  const steel = luminousPoint(mirror, new T.Vector3(), 0.022, 0xffc662, 0.853);
  const c = map.image.getContext('2d');
  const px = (x) => 540 + x * 61.1926,
    py = (y) => 344 - y * 61.283;
  function pin([x, y], r, color, label = '') {
    const u = px(x),
      v = py(y);
    c.fillStyle = color;
    c.beginPath();
    c.arc(u, v, r, 0, tau);
    c.fill();
    if (label) {
      c.font = 'bold 33px Georgia,serif';
      c.textAlign = 'center';
      c.strokeStyle = '#0d2440';
      c.lineWidth = 5;
      c.strokeText(label, u, v - r - 7);
      c.fillText(label, u, v - r - 7);
    }
  }
  function line([x, y], [u, v], color, width = 3) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(px(x), py(y));
    c.lineTo(px(u), py(v));
    c.stroke();
  }
  function fresh() {
    c.clearRect(0, 0, 1080, 688);
    for (let y = -5; y <= 5; y++)
      for (let x = -8; x <= 8; x++) pin([x, y], x === 0 || y === 0 ? 3.246 : 2.175, '#a6d8e79b');
  }
  function ticks(n) {
    for (let i = 0; i < n; i++) {
      const x = px(-7.71 + i * 0.29),
        y = py(-4.632);
      c.strokeStyle = '#e6ac5a';
      c.lineWidth = 3.47;
      c.beginPath();
      c.arc(x, y, 6, 0, tau);
      c.stroke();
    }
  }
  function plate(points, path, performance = false) {
    if (performance) c.clearRect(0, 0, 1080, 688);
    else fresh();
    const route = path.map((n) => points[n]);
    for (let i = 1; i < route.length; i++) line(route[i - 1], route[i], '#ffde90', 4.31);
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i];
      const warm = path.includes(i);
      if (performance && !warm) continue;
      if (performance) {
        const glow = c.createRadialGradient(px(x), py(y), 0, px(x), py(y), 65);
        glow.addColorStop(0, '#ffd8886b');
        glow.addColorStop(1, '#ffd88800');
        c.fillStyle = glow;
        c.fillRect(px(x) - 65, py(y) - 65, 130, 130);
      }
      pin([x, y], warm ? 12 : 8, warm ? '#ffc26d' : '#9dedff');
      pin([x, y], 4, '#fff9e6');
      c.fillStyle = warm ? '#ffcf7d' : '#9fe5ff';
      c.fillRect(px(x) - 1.5, py(y) - 18, 3, 36);
      c.fillRect(px(x) - 18, py(y) - 1.5, 36, 3);
    }
    map.needsUpdate = true;
  }
  function path(track, revealed = false, mark = null) {
    fresh();
    const { before, end, beats } = track;
    ticks(beats);
    line(before[0], before[1], '#a1c9e5b1', 3);
    line(before[1], before[2], '#bde3ee', 3.813);
    for (const [i, p] of before.entries()) pin(p, 5 + 2 * i, ['#7faac6', '#9bcbd7', '#e3fff3'][i], String(i + 1));
    if (mark) {
      const [x, y] = mark;
      const cx = px(x),
        cy = py(y);
      c.lineWidth = 4;
      c.strokeStyle = '#fee39a';
      c.beginPath();
      c.arc(cx, cy, 17.5, 0, tau);
      c.stroke();
      c.strokeStyle = '#fff9e9';
      c.beginPath();
      c.moveTo(cx - 13, cy);
      c.lineTo(cx + 13, cy);
      c.moveTo(cx, cy - 13);
      c.lineTo(cx, cy + 13);
      c.stroke();
    }
    if (revealed) {
      let p = before[2];
      for (let i = 1; i <= beats; i++) {
        const q = track.curve(i);
        line(p, q, '#ffa068cd');
        pin(q, 7, '#ffbd72');
        p = q;
      }
      pin(end, 10, '#ffce73');
    }
    map.needsUpdate = true;
  }
  // Moth's plate can be illuminated in its old position, over the
  // pool, in a suitcase or on a pupil's little contact printer.
  const front = new Map();
  function mount(key, parent, w, h, x, y, z) {
    const holder = at(x, y, z, 0, parent);
    const felt = new T.MeshBasicMaterial({ color: 0x101f36, toneMapped: false });
    mesh(holder, new T.PlaneGeometry(w, h), felt);
    const image = mesh(holder, new T.PlaneGeometry(w * 0.973, h * 0.969), film, 0, 0, 0.0029);
    image.renderOrder = 5;
    const ember = luminousPoint(holder, new T.Vector3(), w * 0.0113, 0xffd590, 0.739);
    holder.visible = false;
    front.set(key, { holder, ember, w, h });
  }
  function begin(place = false) {
    root.visible = !place;
    mirror.visible = place === true;
    needle.visible = bolt.visible = steel.visible = false;
    for (const [key, f] of front) {
      f.holder.visible = place === key;
      f.ember.visible = false;
    }
  }
  function aim([x, y]) {
    needle.visible = true;
    needle.slide(x, y);
  }
  function dot(point) {
    const lit = !!point;
    bolt.visible = steel.visible = lit;
    for (const { holder, ember, w, h } of front.values()) {
      if (!holder.visible) continue;
      ember.visible = lit;
      if (lit) ember.position.set((point[0] * w * 0.973) / 17.65, (point[1] * h * 0.969) / 11.226, 0.0039);
    }
    if (!lit) return;
    bolt.position.copy(vault(...point, 7.059));
    steel.position.set(point[0] * 0.2, 0.026, -point[1] * 0.2);
  }
  function close() {
    root.visible = mirror.visible = false;
    for (const f of front.values()) f.holder.visible = false;
  }
  close();
  a.rest.push(close);
  return { path, plate, begin, aim, dot, close, mount };
}

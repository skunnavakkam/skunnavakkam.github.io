import { THREE, scene, canvasTex, flat } from './engine.js';
import { W } from './world.js';
const { lerp } = THREE.MathUtils;

// ---------- particles ----------
let puffTex, starTex;
const parts = [];
export function makeFxTextures() {
  puffTex = canvasTex(64, 64, (g) => {
    g.clearRect(0, 0, 64, 64);
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.6, 'rgba(255,255,255,.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  });
  starTex = canvasTex(32, 32, (g) => {
    g.clearRect(0, 0, 32, 32);
    g.fillStyle = '#fff';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        r = i % 2 ? 4 : 15;
      g.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r);
    }
    g.fill();
  });
}
function spawn(map, color, x, y, z, v, o) {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map,
      color,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
    }),
  );
  s.position.set(x, y, z);
  s.scale.setScalar(0.001);
  s.userData = { v, life: 0, ...o };
  scene.add(s);
  parts.push(s);
}
export function poof(x, y, z, k = 1) {
  for (let i = 0; i < 15; i++) {
    const a = Math.random() * 6.283,
      e = Math.random() * 1.2 - 0.2,
      sp = (0.5 + Math.random() * 0.68) * k;
    spawn(
      puffTex,
      i % 3 ? 0xfff3d3 : 0xa8edee,
      x,
      y,
      z,
      new THREE.Vector3(
        Math.cos(a) * Math.cos(e) * sp,
        Math.sin(e) * sp + 0.18 * k,
        Math.sin(a) * Math.cos(e) * sp,
      ),
      { max: 0.44 + Math.random() * 0.31, s0: 0.079 * k, s1: (0.333 + Math.random() * 0.167) * k, drag: 3 },
    );
  }
  for (let i = 0; i < 21; i++) {
    const a = Math.random() * 6.283,
      sp = (0.372 + Math.random() * 0.884) * k;
    spawn(
      starTex,
      i % 2 ? 0xffd76a : 0x78ffeb,
      x,
      y,
      z,
      new THREE.Vector3(Math.cos(a) * sp, (0.31 + Math.random() * 1.143) * k, Math.sin(a) * sp),
      { max: 0.7, s0: 0.12 * k, s1: 0.02, drag: 1.5, g: 3 * k, add: true },
    );
  }
}
export function sparkle(x, y, z, color = 0xffd76a) {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.283;
    spawn(starTex, color, x, y, z, new THREE.Vector3(Math.cos(a) * 0.9, 1.3, Math.sin(a) * 0.9), {
      max: 0.6,
      s0: 0.12,
      s1: 0.02,
      drag: 2,
      g: 3,
      add: true,
    });
  }
}
export function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const s = parts[i],
      u = s.userData;
    u.life += dt;
    const k = u.life / u.max;
    if (k >= 1) {
      scene.remove(s);
      s.material.dispose();
      parts.splice(i, 1);
      continue;
    }
    u.v.multiplyScalar(Math.max(0, 1 - u.drag * dt));
    if (u.g) u.v.y -= u.g * dt;
    s.position.addScaledVector(u.v, dt);
    const sc = lerp(u.s0, u.s1, Math.sqrt(k));
    s.scale.set(sc, sc, 1);
    s.material.opacity = (1 - k * k) * (s.material.map === puffTex ? 0.748 : 1);
    if (s.material.map === starTex) s.material.rotation += dt * (1.7 + u.max);
  }
}

// A night moth with paired eyespots, threadlike antennae and scalloped wings.
export function nightMoth(parent, pearl = false) {
  const g = new THREE.Group();
  const wing = canvasTex(256, 256, (c) => {
    const gold = c.createLinearGradient(0, 0, 256, 181);
    gold.addColorStop(0, pearl ? '#70b0a5' : '#f69435');
    gold.addColorStop(0.53, pearl ? '#fffbe1' : '#fff8b3');
    gold.addColorStop(1, pearl ? '#bcdedb' : '#ffc158');
    c.fillStyle = gold;
    c.strokeStyle = pearl ? '#39615f' : '#ce651b';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(3, 109);
    c.bezierCurveTo(73, 40, 184, 3, 248, 17);
    c.bezierCurveTo(247, 96, 217, 118, 141, 121);
    c.bezierCurveTo(216, 173, 170, 196, 144, 206);
    c.quadraticCurveTo(121, 209, 139, 248);
    c.bezierCurveTo(81, 231, 49, 159, 1, 131);
    c.closePath();
    c.fill();
    c.stroke();
    for (const [x, y, r] of [
      [170, 72, 25],
      [101, 162, 18],
    ]) {
      c.fillStyle = '#6b402c';
      c.beginPath();
      c.arc(x, y, r, 0, 2 * Math.PI);
      c.fill();
      c.fillStyle = '#fff8d4';
      c.beginPath();
      c.arc(x, y, r * 0.66, 0, 2 * Math.PI);
      c.fill();
      c.fillStyle = '#289a8e';
      c.beginPath();
      c.arc(x - 2, y, r * 0.427, 0, 2 * Math.PI);
      c.fill();
    }
  });
  const material = flat(0xffedab, {
    map: wing,
    alphaTest: 0.34,
    side: THREE.DoubleSide,
    emissiveMap: wing,
    emissive: pearl ? 0xcaffef : 0xffcb69,
    emissiveIntensity: pearl ? 0.44 : 0.976,
  });
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.012, 0.09, 3, 7),
    flat(0x854726, { emissive: 0x964e26 }),
  );
  g.add(body);
  g.userData.wings = [];
  for (const s of [-1, 1]) {
    const side = new THREE.Group(),
      shape = new THREE.Mesh(new THREE.PlaneGeometry(0.174, 0.183), material);
    shape.position.x = 0.087;
    side.scale.x = s;
    side.add(shape);
    g.add(side);
    g.userData.wings.push(side);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.001, 0.068, 4), flat(0x995730));
    antenna.rotation.z = -s * 0.61;
    antenna.position.set(s * 0.019, 0.063, 0);
    g.add(antenna);
  }
  parent.add(g);
  return g;
}

export function makeLumen(parent = scene) {
  const g = nightMoth(parent);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: W.T.glow,
      color: 0xffc755,
      opacity: 0.7,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  glow.scale.set(0.657, 0.657, 1);
  g.add(glow);
  const point = new THREE.PointLight(0xffcd63, 1.17, 4.39, 1.64);
  g.add(point);
  let trail = 0;
  return {
    group: g,
    update(dt, t, place, player) {
      const x = place[0] + Math.sin(t * 1.29) * 0.132,
        y = place[1] + Math.sin(t * 2.01) * 0.091,
        z = place[2] + Math.cos(t * 0.93) * 0.105;
      g.position.set(x, y, z);
      g.userData.wings.forEach((w) => (w.rotation.y = -0.471 + Math.sin(t * 21.72) * 0.745));
      g.rotation.y = Math.atan2(player.x - x, player.z - z);
      g.rotation.z = 0.128 * Math.sin(t * 1.89);
      if ((trail -= dt) <= 0 && player.distanceToSquared(g.position) < 72) {
        trail = 0.152;
        spawn(
          starTex,
          0xffd456,
          x,
          y,
          z,
          new THREE.Vector3((Math.random() - 0.5) * 0.37, -0.295, (Math.random() - 0.5) * 0.33),
          { max: 0.91, s0: 0.045, s1: 0.001, drag: 1.021, add: true },
        );
      }
    },
  };
}

// Small effects with weight and drag. Smoke rises, water falls back down.
export function spray(x, y, z, water = false, size = 1) {
  const n = water ? 14 : 6;
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = water ? size * (0.38 + Math.random() * 0.6) : 0.18;
    spawn(
      puffTex,
      water ? 0xb9e6ef : 0x564b45,
      x,
      y,
      z,
      new THREE.Vector3(
        Math.cos(angle) * r,
        water ? Math.sqrt(size) * (0.84 + Math.random() * 1.14) : 0.3 + Math.random() * 0.23,
        Math.sin(angle) * r,
      ),
      {
        max: water ? 0.41 : 0.91,
        s0: water ? 0.056 * size : 0.05,
        s1: water ? 0.014 * size : 0.234,
        drag: water ? 0.89 : 0.5,
        g: water ? 11 : -0.3,
      },
    );
  }
}

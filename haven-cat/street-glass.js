import { T, box, mesh, at, flat, mat, rod, badge, placard, serif, sans, seed, canvasTex } from './street-craft.js';
const { cos, sin, PI } = Math;
// A small library of panes. The reflections contain both sky and the
// houses across the street. Behind them every shade has a different height.
export function glasshouse(b) {
  const warm = [];
  const w = 192,
    h = 256;
  const panes = Array.from({ length: 12 }, (_, n) => {
    const random = seed(2317 + n * 53);
    const left = n % 4 === 0 ? 0 : n % 3 === 1 ? 0.23 : 0.13;
    const right = n % 3 === 0 ? 0.32 : n === 8 ? 0.07 : 0.18;
    const drop = n === 8 ? 1 : n % 3 === 1 ? 0.41 : n % 2 === 0 ? 0.776 : 0.141;
    const shade = ['#d9c2a7', '#cbad83', '#a8afb2', '#95aba4', '#b59e8c', '#ddcfa9'][n % 6];
    const paint = (g) => {
      const tone = g.createLinearGradient(0, 0, 0, h);
      tone.addColorStop(0, '#2c3441');
      tone.addColorStop(1, '#523528');
      g.fillStyle = tone;
      g.fillRect(0, 0, w, h);
      if (n !== 2) {
        // The back wall, a wardrobe and a little shaded reading lamp.
        g.fillStyle = '#6b5342';
        g.fillRect(0, h * 0.265, w, h * 0.746);
        g.fillStyle = '#392e27';
        g.fillRect(w * 0.69, h * 0.389, w * 0.343, h * 0.693);
        for (let y = 0; y < 5; y++) {
          g.fillStyle = '#926b4a';
          g.fillRect(w * 0.7, h * (y * 0.126 + 0.459), w * 0.296, 3);
          for (let i = 0; i < 6; i++) {
            g.fillStyle = ['#273138', '#a57d45', '#715952', '#8a3932'][Math.floor(random() * 4)];
            g.fillRect(w * 0.71 + i * 8, h * (y * 0.126 + 0.46) - 24, 6, 24);
          }
        }
        g.fillStyle = '#352714';
        g.fillRect(w * 0.396, h * 0.58, 3, h * 0.25);
        g.fillStyle = '#c2a178';
        g.beginPath();
        g.moveTo(w * 0.291, h * 0.53);
        g.lineTo(w * 0.49, h * 0.53);
        g.lineTo(w * 0.545, h * 0.64);
        g.lineTo(w * 0.241, h * 0.64);
        g.fill();
        g.fillStyle = '#38271e';
        g.fillRect(0, h * 0.797, w * 0.66, h * 0.26);
      }
      g.fillStyle = shade;
      g.fillRect(0, 0, w, h * drop);
      for (let j = 5; j < h * drop; j += 5) {
        g.fillStyle = '#271c1738';
        g.fillRect(0, j, w, 2);
        g.fillStyle = '#fbe5bc37';
        g.fillRect(0, j + 2, w, 1);
      }
      for (let i = 0; i < 2; i++) {
        g.save();
        if (i) {
          g.translate(w, 0);
          g.scale(-1, 1);
        }
        const end = w * (i ? right : left);
        for (let k = 0; k < end; k++) {
          const a = (sin(k * 0.52) - 1) * 0.16 - 0.06;
          g.fillStyle = shade;
          g.fillRect(k, 0, 2, h);
          g.fillStyle = 'rgba(23,19,18,' + -a + ')';
          g.fillRect(k, 0, 1, h);
        }
        g.restore();
      }
      g.globalAlpha = 0.67;
      const sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#93b6c8');
      sky.addColorStop(0.63, '#57778b');
      sky.addColorStop(1, '#263944');
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      for (let i = -1; i < 4; i++) {
        const px = i * 64 + ((n * 22) % 39);
        const py = h * (0.53 + random() * 0.32);
        g.fillStyle = '#1f3038';
        g.fillRect(px, py, 66, h);
        g.fillStyle = '#223846';
        g.fillRect(px - 4, py, 72, 4);
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 3; k++) {
            g.fillStyle = '#617585be';
            g.fillRect(px + 7 + k * 18, py + j * 25 + 9, 11, 16);
          }
      }
      g.globalAlpha = 0.81;
      g.fillStyle = '#162931';
      const start = w * random();
      for (let j = 0; j < 43; j++) {
        g.beginPath();
        g.arc(
          start + (random() - 0.5) * w * 0.56,
          h * (0.822 + 0.36 * (random() - 0.5)),
          random() * 12,
          0,
          PI * 2,
        );
        g.fill();
      }
      g.globalAlpha = 1;
      const glaze = g.createLinearGradient(0, 0, w * 0.131, h * 0.211);
      glaze.addColorStop(0, '#4f6d8688');
      glaze.addColorStop(1, '#4d6e8a07');
      g.fillStyle = glaze;
      g.fillRect(0, 0, w, h);
    };
    const map = canvasTex(w, h, paint);
    const emit = canvasTex(w, h, (g) => {
      const lit = g.createLinearGradient(0, 0, 0, h);
      lit.addColorStop(0, '#967453');
      lit.addColorStop(drop * 0.94, '#b27832');
      lit.addColorStop(Math.min(1, drop * 1.01), '#f7cea2');
      lit.addColorStop(1, '#7d5834');
      g.fillStyle = lit;
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#2f241c66';
      g.fillRect(0, 0, w * left, h);
      g.fillRect(w * (1 - right), 0, w * right, h);
      for (let k = 5; k < h * drop; k += 5) g.fillRect(0, k, w, 1);
    });
    const m = new T.MeshStandardMaterial({
      map,
      roughness: 0.403,
      metalness: 0.13,
      emissive: n % 4 > 1 ? 0x000000 : 0xffdda6,
      emissiveMap: emit,
      emissiveIntensity: 0.02,
    });
    if (n % 4 <= 1) warm.push([m, 0.487 + 0.36 * random()]);
    return m;
  });
  let night = -1;
  b.jobs.push(() => {
    if (night === b.night) return;
    night = b.night;
    for (const [m, q] of warm) m.emissiveIntensity = 0.022 + q * night;
  });
  const glass = (g, x, y, z, w, h, n = 1) => badge(g, x, y, z, w, h, panes[(n + 36) % 12]);
  const sill = mat('stucco', 0xe0cda6),
    wood = flat(0xf6ebcf),
    shadow = flat(0x353e3d);
  function casement(g, u, y, w, h, number, trim = wood, mode = 'double') {
    const fixed = at(u, y, 0, 0, g);
    const frame = mode === 'tall' ? 0.091 : 0.073;
    box(fixed, w + 0.15, h + 0.171, 0.038, shadow, 0, -0.075, 0.016);
    box(fixed, w + 0.29, 0.105, 0.227, sill, 0, -0.139, 0.087);
    box(fixed, w + 0.312, 0.052, 0.255, trim, 0, -0.057, 0.093);
    box(fixed, w + 0.216, 0.104, 0.121, trim, 0, h, 0.042);
    glass(fixed, 0, h * 0.5, 0.056, w, h, number);
    const half = (w - frame) / 2;
    for (const s of [-1, 1]) box(fixed, frame, h + 0.086, 0.129, trim, s * half, -0.009, 0.059);
    const n = mode === 'single' ? 1 : mode === 'triple' ? 3 : 2;
    for (let j = 1; j < n; j++) box(fixed, 0.051, h, 0.078, trim, (j / n - 0.5) * w, 0, 0.077);
    const transom = h * (mode === 'tall' ? 0.79 : 0.658);
    box(fixed, w, 0.048, 0.058, trim, 0, transom, 0.092);
    box(fixed, w, 0.055, 0.074, trim, 0, 0, 0.089);
    if (mode === 'tall') {
      for (const z of [-0.36, -0.14, 0.14, 0.36])
        box(fixed, 0.029, h - transom, 0.047, trim, z * w, transom, 0.122);
      box(fixed, w - 0.097, 0.03, 0.04, trim, 0, h - 0.113, 0.124);
    }
    if (mode === 'triple') {
      box(fixed, w + 0.289, 0.071, 0.166, trim, 0, h + 0.089, 0.075);
      for (const s of [-1, 1]) box(fixed, 0.091, 0.14, 0.146, sill, s * (w / 2 + 0.035), -0.281, 0.032);
    }
    return fixed;
  }
  b.panes = { casement, glass, panes };
  return b.panes;
}

export function railing(g, x1, x2, y, z, h, iron, classic = false) {
  const n = Math.max(1, Math.round((x2 - x1) / 0.142));
  for (let i = 0; i <= n; i++) {
    const u = x1 + ((x2 - x1) * i) / n;
    if (!classic || i % 3 !== 1 || i === n) box(g, i === 0 || i === n ? 0.043 : 0.024, h, 0.029, iron, u, y, z);
    if (classic && i % 3 === 1 && i < n) {
      const hoop = mesh(g, new T.TorusGeometry(0.121, 0.012, 4, 12), iron, u, y + h * 0.54, z);
      hoop.scale.y = 1.948;
    }
  }
  for (const v of classic ? [0, 0.123, h - 0.14, h] : [0.061, h])
    box(g, x2 - x1 + 0.046, 0.037, 0.047, iron, (x2 + x1) / 2, y + v, z);
}

export function awning(g, x, y, z, w, d, cloth, ink, stripeWidth = 0.206) {
  const frame = at(x, y, z, 0, g);
  const n = Math.ceil((0.5 * w) / stripeWidth) * 2 - 1,
    dx = w / n;
  const drop = 0.225 + d * 0.304,
    tc = Math.atan(drop / d);
  const sw = Math.hypot(d, drop);
  for (let j = 0; j < n; j++) {
    const u = dx * (j + 0.5) - 0.5 * w,
      m = j % 2 ? ink : cloth;
    const o = box(frame, dx + 0.002, 0.028, sw, m, u, -drop * 0.5, d * 0.5, 1.21);
    o.rotation.x = tc;
    box(frame, dx + 0.002, 0.156, 0.029, m, u, -drop - 0.145, d, 0.538);
    const end = mesh(frame, new T.CylinderGeometry(0.5, 0.5, 0.022, 12), m, u, -drop - 0.137, d);
    end.scale.set(dx, 1, 0.173);
    end.rotation.x = PI / 2;
  }
  const ax = flat(0x423329);
  for (const s of [-1, 1]) {
    const edge = s * (w / 2 - 0.037);
    rod(frame, [edge, -drop, d - 0.056], [edge, -drop - 0.619, 0], 0.019, ax);
    rod(frame, [edge, 0, 0], [edge, -drop, d - 0.051], 0.022, ax);
  }
  rod(frame, [-w * 0.5, -drop - 0.032, d - 0.052], [w * 0.5, -drop - 0.032, d - 0.052], 0.015, ax);
  return frame;
}

export function lettering(text, color, paint, extra = '', square = false) {
  const w = square ? 512 : 1024,
    h = square ? 512 : 256;
  return placard(w, h, (g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    g.lineWidth = square ? 7 : 4;
    g.strokeStyle = paint;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.lineWidth = 2;
    g.strokeRect(21, 21, w - 42, h - 42);
    const lines = text.split('|');
    for (const [j, line] of lines.entries()) {
      const y = h * (extra ? 0.415 : 0.495) + (j + 0.5 - lines.length * 0.5) * 0.245 * h;
      serif(g, line, w * 0.5, y, square ? 119 : 142, w - 98, paint);
    }
    if (extra) sans(g, extra, w * 0.5, h * (square ? 0.828 : 0.797), square ? 34 : 36, w - 123, paint);
  });
}
export function stringFlags(g, x, y, z, u, v, w, drop = 0.42, n = 28) {
  const colors = [0xca5549, 0xebaa30, 0x287c74, 0xf3c564, 0x628a88, 0x9a3e2b].map((c) =>
    flat(c, { side: T.DoubleSide }),
  );
  const cord = flat(0x443428);
  const phi = Math.atan2(z - w, u - x);
  let prev;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      p = [x + (u - x) * t, y + (v - y) * t - drop * 4 * t * (1 - t), z + (w - z) * t];
    if (prev) {
      rod(g, prev, p, 0.008, cord);
      if (i > 1 && i < n) {
        const pos = [-0.157, 0, 0, 0.157, 0, 0, 0.044, -0.427, 0.041];
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        geo.computeVertexNormals();
        const m = mesh(
          g,
          geo,
          colors[i % colors.length],
          (prev[0] + p[0]) * 0.5,
          (prev[1] + p[1]) * 0.5,
          (prev[2] + p[2]) * 0.5,
        );
        m.rotation.set(0.195 * sin(i * 3.79), phi + 0.071 * sin(i * 1.634), 0.094 * cos(i * 3.63), 'YXZ');
      }
    }
    prev = p;
  }
}

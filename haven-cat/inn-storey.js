// Boarding rooms between Aumann's ceiling and the dormer. The laundry
// balcony meets the moving basket on the original north elevation.
import { THREE as T, box, flat, mat, cyl, solid, slab, canvasTex } from './engine.js';
import { mesh, rod, at, sign, turned, arc } from './details.js';
import { floor, ceiling, sill, partitions, divide, roomName } from './inn-plan.js';
import { furnish } from './inn-rooms.js';
const { PI, cos, sin } = Math;
const high = ceiling - floor;
function trellis(g, w, h) {
  g.fillStyle = '#ede3c6';
  g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) {
    g.fillStyle = '#ccac8242';
    g.fillRect(x, 0, 3, h);
    g.fillRect(x + 8, 0, 1, h);
    g.fillRect(x + 58, 0, 1, h);
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(x + 34, 30 + 64 * i + (x % 128 ? 3 : -2));
      g.fillStyle = '#7e99765c';
      for (let k = 0; k < 4; k++) {
        g.rotate(PI / 2);
        g.beginPath();
        g.moveTo(0, -4);
        g.bezierCurveTo(-5, -12, 2, -17, 0, -21);
        g.quadraticCurveTo(7, -11, 0, -4);
        g.fill();
      }
      g.fillStyle = '#b67d5c77';
      g.fillRect(-1, -2, 3, 3);
      g.restore();
    }
  }
}
function palette() {
  const p = {
    cream: mat('oak', 0xfff2d6),
    red: mat('cedar', 0x8a4532),
    oak: mat('cedar', 0x9a6b49),
    walnut: mat('cedar', 0x67432c),
    pine: mat('siding', 0x296553),
    sky: mat('siding', 0x55747a),
    blue: mat('siding', 0x344d55),
    moss: mat('linen', 0x6b895f),
    stripe: flat(0xfffdf6, { map: canvasTex(256, 256, trellis) }),
    plaster: mat('stucco', 0xfff2d8),
    ink: flat(0x1e3135, { metalness: 0.31 }),
    gold: flat(0xe2a962, { metalness: 0.39, roughness: 0.39 }),
    linen: mat('linen', 0xfff3db),
    canvas: mat('sail', 0xc53c24),
    iron: flat(0x4d5456, { metalness: 0.38, roughness: 0.45 }),
    light: flat(0xffdfa7, { emissive: 0xffb04e, emissiveIntensity: 1.012 }),
    glass: flat(0xaedee8, {
      roughness: 0.14,
      transparent: true,
      opacity: 0.153,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  };
  return p;
}
function shell(g, p) {
  const { stripe, plaster, blue, oak, walnut, gold, cream, red } = p;
  slab(g, 0.123, -2.357, 19.566, 15.878, floor, mat('parquet', 0xecceb4), 1.85);
  slab(g, 0.099, -2.42, 19.628, 15.944, ceiling, plaster, 2.83, true);
  const panel = (axis, c, a, b, m, y, h, d, tile = 0.959) => {
    if (b - a < 0.001) return;
    const x = axis === 'z',
      u = (b + a) * 0.5;
    return box(g, x ? b - a : d, h, x ? d : b - a, m, x ? u : c, floor + y, x ? c : u, tile);
  };
  const wainscot = (axis, c, a, b, ink = blue) => {
    panel(axis, c, a, b, ink, 0, 0.818, 0.148);
    panel(axis, c, a, b, walnut, 0.802, 0.057, 0.187);
    panel(axis, c, a, b, gold, 0.791, 0.013, 0.159);
    panel(axis, c, a, b, walnut, 0, 0.126, 0.176);
    panel(axis, c, a, b, cream, 0.128, 0.023, 0.173);
    const count = Math.max(1, Math.round((b - a) / 0.532));
    for (let i = 0; i < count; i++) {
      const u = a + 0.053 + ((b - a - 0.09) * i) / count;
      panel(axis, c, u - 0.041, u + 0.012, ink, 0.146, 0.645, 0.167);
    }
  };
  const run = (axis, c, a, b, y = 0, h = high, ink = blue, inner = false) => {
    if (b - a < 0.001) return;
    panel(axis, c, a, b, stripe, y, h, 0.119);
    if (y === 0 && h > 0.928) wainscot(axis, c, a, b, ink);
    if (y + h >= high - 0.02) {
      panel(axis, c, a, b, cream, high - 0.176, 0.18, 0.172);
      panel(axis, c, a, b, walnut, high - 0.19, 0.036, 0.205);
      panel(axis, c, a, b, gold, high - 0.148, 0.009, 0.187);
    }
    if (inner) {
      const horizontal = axis === 'z';
      solid(
        horizontal ? a : c - 0.084,
        horizontal ? c - 0.084 : a,
        horizontal ? b : c + 0.084,
        horizontal ? c + 0.084 : b,
        floor + y + h,
        floor + y,
      );
    }
  };
  for (const part of partitions) {
    const ink = part[1] === 6.41 ? p.pine : part[1] === 10.54 ? red : blue;
    divide(
      part,
      (axis, c, a, b) => run(axis, c, a, b, 0, high, ink, true),
      (axis, c, u, w, name, rat) => {
        const left = u - w / 2,
          right = u + w / 2,
          h = rat ? 0.164 : 2.173;
        run(axis, c, left, right, h, high - h, ink, true);
        if (rat) {
          panel(axis, c, left, right, ink, h, 0.818 - h, 0.148);
          for (const edge of [left, right]) panel(axis, c, edge - 0.006, edge + 0.006, walnut, 0, h, 0.151);
          panel(axis, c, left, right, walnut, h, 0.014, 0.162);
          panel(axis, c, left, right, walnut, 0.802, 0.057, 0.187);
          return;
        }
        for (const v of [left, right]) {
          panel(axis, c, v - 0.038, v + 0.038, walnut, 0, h + 0.088, 0.218);
          panel(axis, c, v - 0.049, v + 0.049, oak, 0, 0.284, 0.226);
          panel(axis, c, v - 0.012, v + 0.012, gold, 0.284, h - 0.284, 0.222);
          const across = axis === 'z';
          solid(
            across ? v - 0.038 : c - 0.101,
            across ? c - 0.101 : v - 0.038,
            across ? v + 0.038 : c + 0.101,
            across ? c + 0.101 : v + 0.038,
            floor + h,
            floor,
          );
        }
        panel(axis, c, left - 0.107, right + 0.107, walnut, h, 0.108, 0.219);
        panel(axis, c, left - 0.123, right + 0.123, oak, h + 0.089, 0.028, 0.232);
        if (name) {
          const d = axis === 'x' ? (c < 10 ? 1 : -1) : c < 5 ? 1 : -1;
          const label = name.length === 1 ? 'Room  ' + name : name;
          sign(
            g,
            label,
            axis === 'x' ? c + d * 0.071 : u,
            floor + h + 0.316,
            axis === 'z' ? c + d * 0.073 : u,
            axis === 'x' ? (d * PI) / 2 : d > 0 ? 0 : PI,
            0.989,
            0.253,
          );
        }
      },
    );
  }
  // Recessed upper windows. The exterior skins have outside normals. The
  // player sees the actual garden and exterior when looking from inside.
  function lights(axis, c, a, b, count, s, leftEdge = false) {
    let start = a;
    const low = sill.deck - floor,
      top = sill.head - floor;
    for (let j = 0; j < count; j++) {
      const t = a + ((j + 0.5) * (b - a)) / count,
        half = 0.624;
      const left = t - half,
        right = t + half;
      const gate = leftEdge && Math.abs(t - sill.x) < 0.03;
      run(axis, c, start, left);
      run(axis, c, left, right, 0, low);
      run(axis, c, left, right, top, high - top);
      for (let x of [left, right]) {
        panel(axis, c, x - 0.063, x + 0.063, cream, low, top - low, 0.186);
        panel(axis, c + s * 0.081, x - 0.025, x + 0.025, walnut, low, top - low, 0.073);
      }
      panel(axis, c, left - 0.091, right + 0.091, walnut, low - 0.061, 0.062, 0.298);
      panel(axis, c, left - 0.067, right + 0.067, cream, top - 0.048, 0.106, 0.212);
      const bottom = gate ? top - 0.427 : low;
      panel(axis, c, left, right, cream, top - 0.421, 0.061, 0.128);
      panel(axis, c, left, right, p.glass, bottom, top - bottom, 0.015);
      panel(axis, c, t - 0.024, t + 0.024, cream, bottom, top - bottom, 0.087);
      if (!gate) panel(axis, c, left, right, cream, low + 0.624, 0.054, 0.092);
      if (!gate && axis === 'z') {
        const rodZ = c + s * 0.166;
        rod(g, [left - 0.168, floor + top + 0.119, rodZ], [right + 0.168, floor + top + 0.119, rodZ], 0.019, gold);
        for (const k of [-1, 1])
          for (let fold = 0; fold < 4; fold++) {
            const u = t + k * (half - 0.063 + fold * 0.056);
            panel(
              axis,
              rodZ + 0.022 * (fold % 2),
              u - 0.037,
              u + 0.037,
              p.linen,
              low - 0.362,
              top - low + 0.47,
              0.043,
              0.81,
            );
          }
      }
      start = right;
    }
    run(axis, c, start, b);
  }
  lights('z', -2.31, 0, 19.7, 7, 1, true);
  lights('x', 0.187, -2.5, 16, 7, 1);
  lights('z', 15.808, 0.14, 1.81, 0, -1);
  run('z', 15.808, 1.81, 8.4);
  lights('z', 15.808, 8.4, 19.7, 4, -1);
  // The two projecting bays are glazed on the street side. An inward jamb
  // and a deep return keep the trim aligned with the facade below.
  run('x', 19.48, -2.36, 15.86);
  box(g, 1.064, high, 1.101, mat('brick', 0xbc7456), 4, floor, 4, 1);
  solid(3.464, 3.449, 4.536, 4.551, ceiling, floor);
  for (let y of [0, 0.205, 2.53]) box(g, 1.158, 0.133, 1.197, walnut, 4, floor + y, 4);
}
function steps(g, p) {
  const x = sill.x,
    y = sill.deck;
  const wood = p.oak;
  const create = (a, b, k) => {
    const v = y - ((y - floor) * k) / 6;
    box(g, 1.197, 0.062, b - a, wood, x, v - 0.062, (a + b) * 0.5, 1.4);
    solid(x - 0.599, a, x + 0.599, b, v, k ? floor : v - 0.064);
    if (k) box(g, 1.169, v - floor - 0.06, b - a - 0.034, p.blue, x, floor, (a + b) * 0.5, 0.851);
    box(g, 1.202, 0.011, 0.019, p.gold, x, v - 0.011, b - 0.01);
  };
  create(-3.158, -2.064, 0);
  for (let i = 1; i < 6; i++) create(-2.064 + 0.274 * (i - 1), -2.064 + 0.274 * i, i);
  for (let s of [-1, 1]) {
    const u = x + s * 0.616;
    box(g, 0.047, 0.586, 0.481, p.red, u, y, -2.895);
    box(g, 0.061, 0.045, 0.52, p.oak, u, y + 0.568, -2.894);
    solid(u - 0.022, -3.141, u + 0.022, -2.65, y + 0.611, y - 0.041);
    for (let j = 0; j <= 5; j++) {
      const v = -2.193 + j * 0.27,
        h = y - ((y - floor) * j) / 6;
      cyl(g, 0.027, 0.027, h - floor + 0.528, p.walnut, u, floor, v);
      cyl(g, 0.041, 0.041, 0.062, p.gold, u, h + 0.468, v);
    }
    rod(g, [u, y + 0.517, -2.237], [u, floor + 0.61, -0.792], 0.034, wood);
    solid(u - 0.03, -2.265, u + 0.03, -0.79, y + 0.52, floor);
  }
  sign(g, 'Guest rooms', x, 5.626, -2.679, PI, 1.129, 0.291);
}
function fittings(g, p) {
  const lamps = [
    [3.46, 0.7],
    [9.916, 0.429],
    [16.13, 0.42],
    [2.347, 5.08],
    [8.106, 4.927],
    [14.724, 5.058],
    [17.76, 4.982],
    [4.293, 8.064],
    [3.497, 13.336],
    [9.941, 9.124],
    [9.946, 13.074],
    [15.397, 8.736],
    [15.498, 12.374],
  ];
  for (const [x, z] of lamps) {
    const a = at(x, ceiling, z, 0, g);
    cyl(a, 0.023, 0.02, 0.418, p.ink, 0, -0.418, 0);
    cyl(a, 0.099, 0.115, 0.061, p.gold, 0, -0.051, 0);
    cyl(a, 0.13, 0.063, 0.131, p.walnut, 0, -0.535, 0);
    turned(
      a,
      0,
      -0.624,
      0,
      [
        [0, 0],
        [0.154, 0.011],
        [0.261, 0.05],
        [0.296, 0.079],
        [0.274, 0.146],
        [0.136, 0.187],
        [0.095, 0.173],
        [0, 0.15],
      ],
      p.light,
      21,
    );
    for (const y of [-0.535, -0.561]) cyl(a, 0.297, 0.297, 0.008, p.gold, 0, y, 0, 22);
  }
  return lamps;
}
export function inn(g) {
  const p = palette();
  shell(g, p);
  steps(g, p);
  const lamps = fittings(g, p);
  const extras = furnish(g, p);
  return (root, W) => {
    const pool = lamps.map(([x, z]) => {
      const lamp = new T.PointLight(0xffdaac, 0, 5.915, 1.6);
      lamp.userData.inn = roomName(x, z);
      lamp.position.set(x, ceiling - 0.722, z);
      W.sources.push(lamp);
      return lamp;
    });
    const tick = extras?.(root, W);
    return (dt, t, on, data) => {
      for (const source of pool) source.intensity = on && W.lightsOn ? 9.534 : 0;
      tick?.(dt, t, on, data);
    };
  };
}

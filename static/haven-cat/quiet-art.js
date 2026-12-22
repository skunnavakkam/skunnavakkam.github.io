// Matchsticks, bent wire, sewing reels and a hotel bell. Every sewn device
// has a shape as well as a colour; the same four appear on Button’s flags.
import { THREE as T, mat, flat, canvasTex, box, cyl } from './engine.js';
import { at, mesh, rod as rodSegment, turned } from './details.js';
import { shadow } from './events/stage.js';
import { deskEvidence } from './quiet-desk.js';
import { makeCritter } from './critter.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { names, team } from './quiet-kit.js';

const { PI, sin, cos, abs } = Math;
const colors = { m: 0x3567bf, g: 0xbe3326, l: 0x168473, s: 0xe9941e };
const silk = { m: '#214d96', g: '#b7301e', l: '#136c62', s: '#c56610' };
const size = { Rook: 1.45, Cress: 1.36, Picket: 1.24, Button: 1.11 };
const coats = {
  Rook: [1.69, 1.58, 1.76],
  Cress: [3.42, 3.13, 2.74],
  Picket: [3.15, 1.85, 1.24],
  Button: [1.88, 2.02, 2.49],
};

function embroidery(c, code) {
  c.lineWidth = 9;
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = '#ffdc84';
  c.fillStyle = '#fff2c5';
  c.beginPath();
  if (code === 'm') {
    c.moveTo(13, -68);
    c.bezierCurveTo(-17, -52, -28, 35, 65, 22);
    c.bezierCurveTo(34, 105, -88, 61, -66, -20);
    c.bezierCurveTo(-60, -47, -29, -77, 13, -68);
  } else if (code === 'g') {
    c.moveTo(-60, 63);
    c.lineTo(-60, -63);
    c.lineTo(-39, -63);
    c.lineTo(-39, -40);
    c.lineTo(-13, -40);
    c.lineTo(-13, -63);
    c.lineTo(13, -63);
    c.lineTo(13, -40);
    c.lineTo(39, -40);
    c.lineTo(39, -63);
    c.lineTo(60, -63);
    c.lineTo(60, 63);
    c.lineTo(19, 63);
    c.lineTo(19, 23);
    c.bezierCurveTo(16, -2, -16, -2, -19, 23);
    c.lineTo(-19, 63);
  } else if (code === 'l') {
    c.moveTo(-43, 46);
    c.bezierCurveTo(-86, -52, 4, -41, 63, -77);
    c.bezierCurveTo(69, 18, 36, 75, -43, 46);
    c.moveTo(-41, 44);
    c.lineTo(34, -43);
    c.lineTo(-46, 14);
  } else {
    for (let j = 0; j < 10; j++) {
      const r = j % 2 ? 30 : 76;
      c.lineTo(sin((j * PI) / 5) * r, -cos((j * PI) / 5) * r);
    }
  }
  c.closePath();
  c.fill('evenodd');
  if (code === 'm') {
    c.beginPath();
    c.moveTo(34, -48);
    c.lineTo(39, -32);
    c.lineTo(54, -27);
    c.lineTo(39, -22);
    c.lineTo(34, -6);
    c.lineTo(29, -22);
    c.lineTo(14, -27);
    c.lineTo(29, -32);
    c.fill();
  }
  if (code === 'l') {
    c.beginPath();
    c.moveTo(-62, 69);
    c.lineTo(-23, 22);
    c.stroke();
  }
}
function pennant(code) {
  return canvasTex(
    384,
    288,
    (c, w, h) => {
      c.fillStyle = silk[code] + 'ed';
      c.fillRect(0, 0, w, h);
      c.lineWidth = 8;
      c.strokeStyle = '#f7ca76';
      c.strokeRect(9, 10, w - 18, h - 20);
      c.lineWidth = 2;
      c.strokeRect(19, 20, w - 38, h - 40);
      c.setLineDash([5, 5]);
      c.strokeStyle = '#ffeec0';
      c.strokeRect(27, 28, w - 54, h - 56);
      c.setLineDash([]);
      c.translate(w / 2, h / 2);
      c.fillStyle = '#facc7d';
      for (const side of [-1, 1]) {
        for (const x of [108, 129]) {
          c.beginPath();
          c.moveTo(x * side, -9);
          c.lineTo((x + 5) * side, 0);
          c.lineTo(x * side, 9);
          c.lineTo((x - 5) * side, 0);
          c.fill();
        }
      }
      c.save();
      c.scale(1.13, 1.13);
      embroidery(c, code);
      c.restore();
    },
    'sail',
  );
}
function sheet() {
  const geometry = new T.PlaneGeometry(0.314, 0.234, 16, 3);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 0.314 + 0.5,
      v = p.getY(i) / 0.234;
    p.setXYZ(
      i,
      0.314 * u,
      0.234 * v - 0.035 * u - 0.025 * sin(u * PI),
      0.037 * u * sin(9 * u + v * 0.8) + 0.004 * sin(u * 14),
    );
  }
  geometry.computeVertexNormals();
  return geometry;
}
function surface(nx, ny, sample) {
  const geometry = new T.PlaneGeometry(1, 1, nx, ny);
  const p = geometry.attributes.position;
  for (let y = 0, i = 0; y <= ny; y++) for (let x = 0; x <= nx; x++, i++) p.setXYZ(i, ...sample(x / nx, y / ny));
  geometry.computeVertexNormals();
  return geometry;
}
function ring(g, x, y, z, r, w, metal) {
  const m = mesh(g, new T.TorusGeometry(r, w, 6, 18), metal, x, y, z);
  m.rotation.x = PI / 2;
  return m;
}
// Batch identical static materials inside a single prop. No scene-wide
// geometry or shared campus material is changed or released here.
function bind(g) {
  const bins = new Map();
  g.traverse((m) => {
    if (!m.isMesh) return;
    m.updateWorldMatrix(true, false);
    if (!bins.has(m.material)) bins.set(m.material, []);
    bins.get(m.material).push(m);
  });
  const inverse = g.matrixWorld.clone().invert();
  for (const [material, parts] of bins) {
    if (parts.length < 2) continue;
    const shapes = parts.map((m) => {
      const geo = m.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, m.matrixWorld));
      m.removeFromParent();
      return geo.index ? geo.toNonIndexed() : geo;
    });
    mesh(g, mergeGeometries(shapes), material);
  }
}

export function costumeShop(parent) {
  const pool = new Map(),
    owned = new Set(),
    maps = {};
  function keep(thing) {
    owned.add(thing);
    return thing;
  }
  const brass = flat(0xe6ae62, { roughness: 0.34, metalness: 0.43, emissive: 0x713609, emissiveIntensity: 0.23 });
  const edge = flat(0xffdf9f, { roughness: 0.38, metalness: 0.22, emissive: 0xa95d1a, emissiveIntensity: 0.26 });
  const bronze = flat(0x79482d, { roughness: 0.46, metalness: 0.26 });
  const maple = mat('oak', 0xeac091);
  const dark = mat('oak', 0x6f4134);
  const linen = mat('sail', 0xffecbb);
  function fabric(code) {
    if (!maps[code]) {
      const map = keep(pennant(code));
      maps[code] = keep(
        new T.MeshStandardMaterial({
          map,
          roughness: 0.9,
          side: T.DoubleSide,
          emissiveMap: map,
          emissive: 0xffebdc,
          emissiveIntensity: 0.34,
        }),
      );
    }
    return maps[code];
  }
  function cloth(code) {
    return mat('sail', colors[code], { emissive: colors[code], emissiveIntensity: 0.24, side: T.DoubleSide });
  }
  function glow() {
    const map = keep(
      canvasTex(128, 128, (c) => {
        const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        for (const [stop, color] of [
          [0, '#ffefc3'],
          [0.22, '#ffcf7184'],
          [0.62, '#ffa84328'],
          [1, '#ff760000'],
        ])
          grad.addColorStop(stop, color);
        c.fillStyle = grad;
        c.fillRect(0, 0, 128, 128);
      }),
    );
    return new T.Sprite(
      keep(
        new T.SpriteMaterial({
          map,
          transparent: true,
          toneMapped: false,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      ),
    );
  }
  let glint;
  function highlight(model, t) {
    if (!glint) glint = glow();
    if (glint.parent !== model.root) model.root.add(glint);
    glint.visible = true;
    const [x, y, z, w] = model.touch;
    glint.position.set(x, y, z);
    glint.scale.set(w, w, 1);
    glint.material.opacity = 0.76 + 0.12 * sin(t * 2.4);
    model.trim.emissiveIntensity = 0.52 + 0.08 * cos(t * 2);
  }
  function collar(neck, code, trim) {
    // Tailored round the rig’s shoulder joint in source-model metres.
    const g = at(0, 0, 0, 0, neck);
    const map = keep(
      canvasTex(
        512,
        128,
        (c, w, h) => {
          c.fillStyle = silk[code] + 'ed';
          c.fillRect(0, 0, w, h);
          for (const y of [6, 114]) {
            c.fillStyle = '#fbd58d';
            c.fillRect(0, y, w, 7);
            c.fillStyle = '#a16647';
            c.fillRect(0, y + 6, w, 2);
          }
          c.strokeStyle = '#fff3ce';
          c.lineWidth = 2;
          c.setLineDash([5, 3]);
          for (const y of [19, 108]) {
            c.beginPath();
            c.moveTo(0, y);
            c.lineTo(512, y);
            c.stroke();
          }
          for (let x = 0; x < w; x += 32)
            for (let y = 39; y < 100; y += 46) {
              c.save();
              c.translate(x + (y === 39 ? 0 : 16), y);
              c.rotate(PI / 4);
              c.fillStyle = '#ffd787b9';
              c.fillRect(-2, -2, 5, 5);
              c.restore();
            }
        },
        'sail',
      ),
    );
    const textile = keep(
      new T.MeshStandardMaterial({
        map,
        side: T.DoubleSide,
        emissiveMap: map,
        emissive: 0xffdbb9,
        emissiveIntensity: 0.28,
        roughness: 0.9,
      }),
    );
    mesh(
      g,
      surface(24, 9, (u, v) => {
        const a = u * 2 * PI,
          p = sin(a),
          q = cos(a),
          fold = sin(v * PI) * 0.0011;
        return [
          (0.01255 + 0.0016 * v + fold) * p,
          0.002 + (0.014 + 0.0022 * v + fold) * q,
          0.005 - 0.009 * v + 0.0022 * q - 0.003 * v * abs(p),
        ];
      }),
      textile,
    );
    for (const dir of [-1, 1]) {
      const strip = mesh(
        g,
        surface(9, 6, (v, u) => [
          dir * (0.004 + v * 0.011 + sin(v * PI) * 0.0028),
          0.016 + 0.003 * sin(v * PI) - u * 0.008,
          0.001 - v * 0.022 + 0.006 * abs(2 * u - 1) * v,
        ]),
        textile,
      );
      strip.rotation.z = dir * 0.05;
      const button = at(dir * 0.0141, 0.003, -0.001, dir * 0.12, g);
      button.rotation.z = dir * -0.5 * PI;
      cyl(button, 0.0031, 0.0035, 0.0013, trim, 0, 0, 0, 10);
      ring(button, 0, 0.0013, 0, 0.0024, 0.00036, bronze);
    }
    const pin = cyl(g, 0.004, 0.004, 0.0026, trim, 0, 0.0177, 0.0006, 12);
    pin.rotation.z = 0.16;
    ring(g, 0, 0.0205, 0.0006, 0.0024, 0.00044, bronze);
    bind(g);
  }
  // Attached to the brass clasp on the shoulder bone. The free end
  // falls beside the tail when still and streams out on the run.
  function streamer(body) {
    const gold = keep(
      canvasTex(
        256,
        1024,
        (c, w, h) => {
          const weave = c.createLinearGradient(0, 0, w, 0);
          for (const [offset, color] of [
            [0, '#ba5815'],
            [0.09, '#f09521'],
            [0.36, '#ffce48'],
            [0.64, '#ffba17'],
            [0.93, '#ed881a'],
            [1, '#a8490f'],
          ])
            weave.addColorStop(offset, color);
          c.fillStyle = weave;
          c.globalAlpha = 0.91;
          c.fillRect(0, 0, w, h);
          c.globalAlpha = 1;
          for (const edge of [12, w - 12]) {
            c.fillStyle = '#923510';
            c.fillRect(edge - 9, 0, 18, h);
            c.fillStyle = '#ffeb94';
            c.fillRect(edge - 6, 0, 12, h);
          }
          c.fillStyle = '#fff6b9';
          for (let y = 0; y < h; y += 17) for (const x of [30, 222]) c.fillRect(x, y, 4, 10);
          for (const y of [220, 440, 665, 835]) {
            c.save();
            c.translate(128, y);
            c.scale(0.75, 0.75);
            c.fillStyle = '#893317';
            c.beginPath();
            c.arc(0, 0, 88, 0, PI * 2);
            c.fill();
            embroidery(c, 's');
            c.restore();
          }
        },
        'sail',
      ),
    );
    const satin = keep(
      new T.MeshStandardMaterial({
        map: gold,
        side: T.DoubleSide,
        roughness: 0.54,
        emissive: 0xffd888,
        emissiveMap: gold,
        emissiveIntensity: 0.52,
      }),
    );
    const geo = keep(new T.PlaneGeometry(1, 1, 8, 26));
    const silk = mesh(body.mesh.skeleton.bones[1], geo, satin);
    silk.name = 'Picket’s gold ribbon';
    silk.frustumCulled = false;
    const vertex = geo.attributes.position;
    vertex.setUsage(T.DynamicDrawUsage);
    let loose = 1,
      wind = 0,
      bend = 0;
    return (a, t, dt) => {
      loose = T.MathUtils.damp(loose, a.tucked ? 0 : 1, 16, dt);
      wind = T.MathUtils.damp(wind, Math.min(1, a.speed), 7, dt);
      bend = T.MathUtils.damp(bend, T.MathUtils.clamp(a.spin, -5, 5) * 0.018, 8, dt);
      for (let j = 0, i = 0; j <= 26; j++) {
        const u = j / 26,
          wave = u * 9 - t * (4 + wind * 6);
        const tail = u * loose;
        const mid = 0.008 * sin(u * PI) + tail * (0.013 + 0.006 * sin(wave) + u * bend * 0.36);
        const pitch = 0.3 * sin(wave + 0.7) + 0.31;
        const y =
          0.022 + u * (0.013 - 0.024 * loose) + sin(u * PI) * 0.008 + tail * (0.007 * sin(wave) + 0.012 * wind);
        for (let k = -4; k <= 4; k++, i++) {
          const side = k * 0.00236 * (0.37 + 0.63 * Math.min(1, u * 5));
          const notch = (1 - abs(k / 4)) * Math.pow(u, 8) * 0.012;
          vertex.setXYZ(
            i,
            mid + side * cos(pitch),
            y + side * sin(pitch),
            -0.003 - u * (0.024 + 0.077 * loose) + notch,
          );
        }
      }
      vertex.needsUpdate = true;
      geo.computeVertexNormals();
    };
  }
  function dispatch(body, item) {
    if (item === 'ribbon') return streamer(body);
    const pen = item === 'pen';
    const hook = at(0, 0, 0, 0, body.mesh.skeleton.bones[1]);
    hook.name = pen ? 'Rook’s red pen' : 'Picket’s letter';
    // The objects below are dimensioned in millimetres on the source rig.
    const token = at(0, 0, 0, 0, hook);
    token.scale.setScalar(0.001);
    const enamel = flat(0xeb291c, { emissive: 0xac1608, emissiveIntensity: 0.39, roughness: 0.28 });
    if (pen) {
      const barrel = at(0, 0, 0, 0, token);
      barrel.rotation.x = -PI / 2;
      turned(
        barrel,
        0,
        0,
        0,
        [
          [0.1, -11],
          [2.3, -10],
          [2.4, 12],
          [2.2, 15],
          [1.6, 24],
          [1.17, 28],
          [0.1, 28],
        ],
        enamel,
      );
      for (const y of [-10.2, 3.6, 5.4, 26.1])
        cyl(barrel, y > 20 ? 1.46 : 2.46, y > 20 ? 1.54 : 2.46, 0.88, edge, 0, y, 0, 12);
      rodSegment(barrel, [0, -9, 2.3], [0, 2.1, 3.2], 0.49, brass);
      cyl(barrel, 0.1, 1.4, 4, brass, 0, 27, 0, 8);
    } else {
      box(token, 32, 1.45, 21, linen, 0, 0, 0, 0.03);
      for (const dir of [-1, 1]) {
        rodSegment(token, [15.7 * dir, 1.55, 10.1], [0, 1.73, -1.43], 0.27, bronze);
        rodSegment(token, [15.7 * dir, 1.55, -10.1], [4.9 * dir, 1.62, 1.99], 0.21, bronze);
      }
      cyl(token, 3.53, 3.88, 1.04, enamel, 0, 1.62, -1.47, 14);
      ring(token, 0, 2.71, -1.47, 2, 0.33, edge);
      // Bent brass clip over the flap, anchored directly to the collar.
      rodSegment(token, [0, -7, 10], [0, 2.1, 11.4], 0.68, brass);
      rodSegment(token, [0, 2.1, 11.4], [0, 2.1, 6.44], 0.65, edge);
      cyl(token, 1.29, 1.29, 0.72, brass, 0, 1.68, 6.44, 10);
    }
    bind(token);
    let cover = 0;
    return (actor, t, dt) => {
      cover = T.MathUtils.damp(cover, actor.tucked ? 1 : 0, 18, dt);
      hook.visible = cover < 0.84;
      hook.rotation.x = (pen ? -0.09 : -0.24) + cover * 0.41 + sin(t * 7) * actor.speed * 0.017;
      hook.rotation.y = pen ? -0.24 : 0.12;
      hook.rotation.z = pen ? -0.54 : 0.05;
      hook.position.set(
        (pen ? 0.013 : 0) * (1 - cover),
        (pen ? 0.019 : 0.024) - cover * 0.02,
        -0.012 + cover * 0.012,
      );
    };
  }
  function rod(g, h, trim) {
    cyl(g, 0.008, 0.01, h, maple, 0, 0, 0);
    cyl(g, 0.011, 0.011, 0.041, brass, 0, h - 0.04, 0);
    const bead = mesh(g, new T.SphereGeometry(0.018, 10, 7), trim, 0, h + 0.003, 0);
    bead.scale.y = 1.28;
  }
  function reel(g, code, r = 0.064) {
    for (const y of [0, 0.091]) cyl(g, r, r, 0.013, maple, 0, y, 0, 18);
    cyl(g, r * 0.78, r * 0.78, 0.082, cloth(code), 0, 0.012, 0, 18);
    for (let j = 0; j < 7; j++) {
      const winding = ring(g, 0, 0.019 + 0.011 * j, 0, r * 0.77, 0.0027, j % 3 === 0 ? edge : cloth(code));
      winding.rotation.x += 0.07 * sin(j * 9);
    }
    cyl(g, r * 0.32, r * 0.32, 0.003, bronze, 0, 0.104, 0, 14);
  }
  function brassBell(g, code, trim) {
    turned(
      g,
      0,
      0,
      0,
      [
        [0.001, 0],
        [0.125, 0],
        [0.13, 0.008],
        [0.127, 0.022],
        [0.113, 0.026],
        [0.11, 0.039],
        [0.001, 0.04],
      ],
      dark,
      24,
    );
    ring(g, 0, 0.023, 0, 0.122, 0.0045, trim);
    turned(
      g,
      0,
      0,
      0,
      [
        [0.012, 0.047],
        [0.107, 0.047],
        [0.111, 0.055],
        [0.105, 0.064],
        [0.097, 0.068],
        [0.092, 0.093],
        [0.079, 0.117],
        [0.057, 0.134],
        [0.029, 0.142],
        [0.012, 0.142],
      ],
      brass,
      28,
    );
    ring(g, 0, 0.062, 0, 0.106, 0.004, edge);
    ring(g, 0, 0.137, 0, 0.045, 0.0035, trim);
    cyl(g, 0.01, 0.01, 0.029, bronze, 0, 0.142, 0, 12);
    cyl(g, 0.032, 0.021, 0.009, trim, 0, 0.166, 0, 18);
    cyl(g, 0.029, 0.032, 0.005, edge, 0, 0.175, 0, 18);
    for (const side of [-1, 1]) {
      const tie = box(g, 0.039, 0.003, 0.123, cloth(code), side * 0.063, 0.002, 0.115, 0.1);
      tie.rotation.y = side * 0.31;
    }
  }
  function ledger(g, code, trim) {
    for (let i = 0; i < 2; i++) {
      const book = at(0.009 * i, 0.049 * i, 0.007 * i, i ? 0.14 : -0.08, g);
      for (const y of [0, 0.042]) box(book, 0.296, 0.007, 0.218, i ? cloth(code) : dark, 0, y, 0, 0.35);
      box(book, 0.278, 0.036, 0.205, linen, -0.004, 0.007, 0, 0.27);
      box(book, 0.016, 0.045, 0.216, i ? cloth(code) : dark, -0.142, 0.003, 0, 0.25);
      for (const z of [-0.073, 0.073]) box(book, 0.02, 0.05, 0.009, brass, -0.144, 0.001, z);
    }
    const cover = mesh(g, new T.PlaneGeometry(0.227, 0.169), fabric(code), 0.012, 0.099, 0.008);
    cover.rotation.set(-PI / 2, 0.14, 0, 'YXZ');
    const pencil = at(0.066, 0.118, 0.006, -0.46, g);
    cyl(pencil, 0.011, 0.011, 0.194, trim, 0, -0.097, 0, 6);
    cyl(pencil, 0.001, 0.011, 0.029, maple, 0, 0.097, 0, 6);
    cyl(pencil, 0.011, 0.011, 0.021, bronze, 0, -0.099, 0, 6);
    pencil.rotation.x = PI / 2;
  }
  function stationery(g, code, trim, rolled) {
    const a = at(0, 0.005, 0, -0.17, g);
    if (rolled) {
      // Two lengths of silk bound with wire. The loose end bears the
      // same stitched crest as the corresponding signal and wristband.
      for (const x of [-0.045, 0.045]) {
        const tube = cyl(a, 0.044, 0.044, 0.177, cloth(code), x, 0, 0, 16);
        tube.rotation.x = PI / 2;
        tube.position.y = 0.044;
        const centre = cyl(a, 0.022, 0.022, 0.18, linen, x, 0, 0, 12);
        centre.rotation.x = PI / 2;
        centre.position.y = 0.044;
        const core = cyl(a, 0.014, 0.014, 0.181, dark, x, 0, 0, 12);
        core.rotation.x = PI / 2;
        core.position.y = 0.044;
        for (const z of [-0.067, 0.067]) ring(a, x, 0.044, z, 0.044, 0.0028, edge).rotation.x = 0;
      }
      const tab = mesh(
        a,
        surface(12, 7, (u, v) => [
          -0.09 + 0.137 * u,
          0.091 - 0.023 * Math.pow(1 - u, 9) - 0.004 * sin(2 * PI * v),
          0.054 - 0.107 * v,
        ]),
        fabric(code),
      );
      tab.rotation.y = 0.15;
    } else {
      for (const yaw of [0.27, 0.08]) box(a, 0.227, 0.009, 0.158, linen, 0, 0.009 * yaw, 0, 0.22).rotation.y = yaw;
      const top = mesh(a, new T.PlaneGeometry(0.194, 0.139), fabric(code), 0, 0.012, 0);
      top.rotation.x = -PI / 2;
    }
    const knob = at(rolled ? 0.055 : 0.077, rolled ? 0.085 : 0.016, 0.026, 0, a);
    cyl(knob, 0.035, 0.035, 0.018, trim, 0, 0, 0, 16);
    turned(
      knob,
      0,
      0,
      0,
      [
        [0.026, 0.016],
        [0.018, 0.024],
        [0.012, 0.043],
        [0.014, 0.055],
        [0.024, 0.071],
        [0.022, 0.088],
        [0.001, 0.097],
      ],
      dark,
    );
    ring(knob, 0, 0.025, 0, 0.016, 0.004, brass);
  }
  function build(def) {
    const root = at(0, 0, 0, 0, parent),
      g = at(0, 0, 0, 0, root),
      code = def.crest;
    const trim = keep(edge.clone()),
      object = { root, trim, touch: [0, 0.112, 0.051, 0.27] };
    let shade = 0.38;
    switch (def.kind) {
      case 'rat': {
        const body = makeCritter('rat');
        const name = def.name;
        body.mesh.material.color.setRGB(...coats[name]);
        body.mesh.material.emissiveMap = body.mesh.material.map;
        body.mesh.material.emissive.setScalar(0.102);
        keep(body.mesh.material);
        keep(body.mesh.skeleton);
        g.add(body.group);
        body.group.scale.setScalar(size[name]);
        collar(body.mesh.skeleton.bones[1], team[name], trim);
        object.body = body;
        if (def.cargo) {
          object.carry = dispatch(body, def.cargo);
        }
        const staff = at(-0.043, 0.068, -0.044, -0.04, root);
        rod(staff, 0.295, trim);
        const silk = mesh(staff, sheet(), fabric(code), 0.006, 0.169, 0);
        staff.scale.setScalar(0.68);
        staff.visible = false;
        Object.assign(object, { staff, silk, touch: [0, 0.111, 0.044, 0.191] });
        shade = 0.276 * size[name];
        break;
      }
      case 'flag': {
        reel(g, code, 0.071);
        rod(g, 0.428, trim);
        object.silk = mesh(root, sheet(), fabric(code), 0.007, 0.283, 0);
        object.touch = [0, 0.428, 0.009, 0.235];
        shade = 0.22;
        break;
      }
      case 'bell':
        brassBell(g, code, trim);
        object.touch = [0, 0.157, 0.027, 0.293];
        break;
      case 'book':
        ledger(g, code, trim);
        object.touch = [0.068, 0.127, 0.037, 0.315];
        break;
      case 'spool':
        reel(g, code, 0.09);
        rod(g, 0.157, trim);
        object.touch = [0, 0.156, 0.019, 0.22];
        break;
      case 'ribbon':
        stationery(g, code, trim, true);
        object.touch = [0.051, 0.165, 0.04, 0.209];
        break;
      case 'carving':
        deskEvidence(g, keep, trim);
        object.touch = [-0.04, 0.052, 0.015, 0.16];
        shade = 0.24;
        break;
      case 'seal':
        stationery(g, code, trim, false);
        object.touch = [0.072, 0.105, 0.05, 0.209];
        break;
      default:
        throw new Error('Unknown field object');
    }
    if (!object.body) bind(g);
    const shadeMesh = shadow(root, object.body ? shade * 0.49 : shade, shade);
    shadeMesh.position.y = 0.003;
    keep(shadeMesh.material);
    root.traverse((m) => {
      if (m.isMesh) keep(m.geometry);
    });
    root.name = def.name || names[code] + ' ' + def.kind;
    return object;
  }
  function cast(defs) {
    if (glint) glint.visible = false;
    for (const m of pool.values()) {
      m.root.visible = false;
      m.trim.emissiveIntensity = 0.26;
    }
    const used = new Map();
    return defs.map((def) => {
      const key = def.cargo ? def.name + ' with ' + def.cargo : (def.name ?? def.kind + def.crest);
      const n = used.get(key) ?? 0;
      used.set(key, n + 1);
      const id = key + n;
      if (!pool.has(id)) pool.set(id, build(def));
      const model = pool.get(id);
      model.root.visible = true;
      return model;
    });
  }
  function pose(model, actor, t, dt, raised) {
    const { def, pos, yaw, speed, spin, heat, signal, alarm, y } = actor;
    const { root, silk, body, trim, staff } = model;
    root.position.set(pos[0], y + 0.001, pos[1]);
    root.rotation.y = yaw;
    root.scale.setScalar(def.scale ?? 1);
    trim.emissiveIntensity = 0.26;
    if (glint) glint.visible = false;
    if (body) {
      body.update(dt, speed / size[def.name], spin, false);
      if (model.carry) {
        model.carry(actor, t, dt);
        model.touch = def.cargo === 'ribbon' ? [0.026, 0.115, -0.219, 0.21] : [0, 0.14, -0.036, 0.18];
      }
      if (def.bellPost && actor.interest && !actor.sees && speed < 0.04) {
        // Cock his head at the cry, then nose around at the source.
        body.mesh.skeleton.bones[2].rotation.x += actor.heard > 0 ? -0.29 : 0.21 + 0.083 * sin(t * 10.9);
      }
      const relay = actor.stop && def.role === 'escort';
      const f =
        signal ||
        (actor.tucked ? 'g' : null) ||
        (relay ? def.crest : null) ||
        (def.role === 'watch' && heat > 0.06 ? (alarm ? 'g' : def.crest) : null);
      staff.visible = !!f;
      if (f) {
        silk.material = fabric(f);
        const height = signal ? 1.23 : alarm ? 0.81 : relay ? 0.69 : 0.49 + heat * 0.24;
        staff.scale.setScalar(T.MathUtils.damp(staff.scale.x, height, 10, dt));
        staff.rotation.x = signal ? 0.04 : alarm ? 0.12 : -0.36 + 0.22 * heat;
        staff.rotation.z = signal ? 0.2 : 0.11;
        if (signal) staff.rotation.y = 0.18 * sin(t * 3);
        else staff.rotation.y = -0.33;
        if (actor.tapTime != null && actor.tapTime < 0.4) {
          // Two small dips of the shaft in time with the wooden taps.
          const beat = Math.min(actor.tapTime, abs(actor.tapTime - 0.185));
          const dip = Math.max(0, 1 - beat / 0.096);
          staff.rotation.x += dip * 0.36;
          body.mesh.skeleton.bones[2].rotation.x += dip * 0.18;
        }
      }
    }
    if (silk) {
      if (!body) {
        const lift = def.signal
          ? raised.endsWith(def.crest)
            ? 0.314
            : raised.includes(def.crest)
              ? 0.276
              : 0.182
          : def.celebrate
            ? 0.308
            : 0.283;
        if (def.celebrate) {
          actor.raising = (actor.raising ?? 0) + dt;
          if (actor.raising <= def.wait) silk.position.y = 0.174;
          else silk.position.y = T.MathUtils.damp(silk.position.y, lift, 4.32, dt);
        } else silk.position.y = T.MathUtils.damp(silk.position.y, lift, 11, dt);
      }
      silk.rotation.y = 0.085 * sin(t * 2.29 + pos[1]) + 0.03 * sin(t * 3.8 + pos[0]);
      silk.rotation.z = 0.032 * sin(t * 1.74 + pos[1]);
    }
  }
  // Copy the animated shoulder pose into our own group. Removing an
  // exercise never mutates either player rig or the permanent cat collar.
  const scarves = new Map();
  let catNeck;
  function wear(code, p) {
    for (const item of scarves.values()) item.visible = false;
    if (!code || p.fp || p.busy > 0 || !p.bodies) return;
    const cat = p.form === 'cat',
      key = code + p.form;
    if (!scarves.has(key)) {
      const g = at(0, 0, 0, 0, parent);
      g.matrixAutoUpdate = false;
      if (cat) {
        const sash = at(0, 0.0003, 0.022, 0, g);
        sash.rotation.x = -0.57;
        mesh(
          sash,
          surface(24, 7, (u, v) => {
            const a = u * 2 * PI;
            const r = 0.066 + 0.007 * v + 0.0015 * sin(v * PI);
            return [r * sin(a), r * cos(a), 0.016 - 0.032 * v];
          }),
          cloth(code),
        );
        for (const z of [-0.013, 0.013]) {
          const rim = ring(sash, 0, 0, z, z < 0 ? 0.074 : 0.068, 0.00171, edge);
          rim.rotation.x = 0;
        }
        const bow = mesh(
          sash,
          surface(9, 4, (u, v) => [
            0.046 + 0.041 * u + 0.007 * sin(v * PI),
            0.046 - 0.039 * v + 0.026 * u + sin(u * PI) * 0.009,
            -0.006 - 0.076 * u,
          ]),
          fabric(code),
        );
        bow.rotation.z = 0.12;
      } else collar(g, code, edge);
      g.traverse((o) => {
        if (o.isMesh) keep(o.geometry);
      });
      scarves.set(key, g);
    }
    catNeck ??= p.bodies.cat.group.getObjectByName('neck');
    const bone = cat ? catNeck : p.bodies.rat.mesh.skeleton.bones[1];
    if (!bone) return;
    const object = scarves.get(key);
    bone.updateWorldMatrix(true, false);
    parent.updateWorldMatrix(true, false);
    object.matrix.copy(parent.matrixWorld).invert().multiply(bone.matrixWorld);
    object.matrixWorldNeedsUpdate = true;
    object.visible = true;
  }
  function dispose() {
    for (const g of scarves.values()) g.removeFromParent();
    scarves.clear();
    glint?.removeFromParent();
    for (const m of pool.values()) m.root.removeFromParent();
    for (const asset of owned) asset.dispose();
    owned.clear();
    pool.clear();
  }
  return { cast, pose, wear, highlight, dispose };
}

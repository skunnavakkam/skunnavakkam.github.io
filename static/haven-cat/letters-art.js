// Small things at nose height. Every moving part reads the same position as
// the corresponding experiment. All postal scenery lives in the thread group.
import { THREE as T, mat, flat, canvasTex, box, cyl } from './engine.js';
import { at, mesh, rod as sharedRod, arc, cushion as sharedCushion, turned } from './details.js';
import { makeCritter } from './critter.js';
import { places } from './letters-places.js';

const { PI, sin, cos } = Math;
const smooth = (x, y, dt) => x + (y - x) * (dt ? 1 - Math.exp(-13 * dt) : 1);
const palette = {
  cream: 0xffedc4,
  crimson: 0x99232a,
  green: 0x176459,
  red: 0xdb3932,
  blue: 0x4387bf,
  gold: 0xffb535,
  brown: 0x774326,
  ink: 0x1e3136,
  white: 0xfff9e9,
  violet: 0x7b4e97,
  rose: 0xe47972,
};
const brass = flat(0xe8ae4b, { metalness: 0.43, roughness: 0.37 });
const bronze = flat(0x965427, { metalness: 0.42, roughness: 0.48 });
const iron = flat(0x384246, { metalness: 0.28, roughness: 0.4 });
const dark = flat(0x15272a);
const enamel = (tone = 'green') => flat(palette[tone] || palette.green, { roughness: 0.34, metalness: 0.13 });
const cream = flat(palette.cream);
const wood = () => mat('cedar', 0xb98864);
const teak = () => mat('woodtable', 0xcda570);
const sheet = (tone = 'cream') => mat('linen', palette[tone] || palette.cream);
const rings = (g, x, y, z, r, thick, material = brass) =>
  mesh(g, new T.TorusGeometry(r, thick, 6, 24), material, x, y, z);
const ball = (g, x, y, z, r, material) => mesh(g, new T.SphereGeometry(r, 12, 8), material, x, y, z);
const button = (g, x, y, z, r, h, material) =>
  (cyl(g, r, r, h, material, x, y - h / 2, z, 20).rotation.x = PI / 2);

// These two helpers intentionally share geometry with the rest of campus.
const shared = (m) => {
  m.userData.stationeryShared = true;
  return m;
};
const rod = (...args) => shared(sharedRod(...args));
const cushion = (...args) => shared(sharedCushion(...args));

function stampTile(g, w, h) {
  g.fillStyle = '#164b42';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#edca77';
  g.fillStyle = '#fff0be';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const d of [7, 15]) {
    g.lineWidth = d === 7 ? 4 : 1.6;
    g.strokeRect(d, d, w - 2 * d, h - 2 * d);
  }
  g.font = 'bold 51px Georgia,serif';
  g.fillText('NIGHT  POST', w / 2, 61);
  // A crescent, a rat carrying a letter and four little stars.
  g.translate(w / 2, h * 0.65);
  g.fillStyle = '#f7d782';
  const disc = (x, y, r) => {
    g.beginPath();
    g.arc(x, y, r, 0, 2 * PI);
    g.fill();
  };
  disc(0, 0, 66);
  g.fillStyle = '#164b42';
  disc(21, -21, 66);
  g.strokeStyle = '#ffe9ab';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(-6, 8);
  g.bezierCurveTo(-47, 4, -36, -35, -5, -41);
  g.stroke();
  g.fillStyle = g.strokeStyle;
  g.beginPath();
  g.moveTo(-18, 24);
  g.bezierCurveTo(-9, -23, 21, -19, 50, 16);
  g.lineTo(32, 27);
  g.fill();
  disc(20, -3, 11);
  g.fillStyle = '#164b42';
  disc(32, 9, 3);
  g.fillStyle = '#eea564';
  g.fillRect(45, 16, 27, 16);
  g.strokeStyle = '#562c21';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(45, 16);
  g.lineTo(58, 25);
  g.lineTo(72, 16);
  g.stroke();
  g.fillStyle = '#ffeab1';
  for (const side of [-1, 1])
    for (const k of [0, 1]) {
      g.save();
      g.translate(side * (130 + 43 * k), 12 - 29 * k);
      g.rotate(PI / 4);
      g.fillRect(-7, -7, 14, 14);
      g.restore();
    }
}

function dates(g, w, h) {
  g.fillStyle = '#ffe8ac';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#213c3c';
  g.textAlign = 'center';
  g.translate(w / 2, h / 2);
  g.font = 'bold 60px Georgia,serif';
  for (const day of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']) {
    g.fillText(day, 0, -153);
    g.fillRect(-3, -125, 6, 36);
    g.rotate(PI / 3);
  }
}

function letter(g, x = 0, y = 0.018, z = 0, width = 0.296, yaw = 0.1, tone = 'cream') {
  const root = at(x, y, z, yaw, g);
  root.scale.setScalar(width / 0.3);
  box(root, 0.3, 0.012, 0.185, sheet(tone), 0, 0, 0, 0.425);
  for (const d of [-1, 1]) {
    rod(root, [0.144 * d, 0.012, -0.086], [0, 0.014, 0.009], 0.0024, bronze);
    rod(root, [0.145 * d, 0.013, 0.085], [0.047 * d, 0.013, -0.019], 0.0016, bronze);
  }
  cyl(root, 0.025, 0.022, 0.008, enamel(tone === 'red' ? 'gold' : 'red'), 0, 0.012, 0.006, 12);
  rings(root, 0, 0.021, 0.006, 0.016, 0.0026, brass).rotation.x = PI / 2;
  return root;
}

function postBox(g, print) {
  cushion(g, 0, 0.272, 0, 0.576, 0.548, 0.29, enamel('crimson'), 0.038);
  box(g, 0.592, 0.024, 0.3, brass, 0, 0.024, 0);
  box(g, 0.6, 0.034, 0.304, dark, 0, 0.537, 0);
  cushion(g, 0, 0.598, 0, 0.653, 0.068, 0.373, enamel('crimson'), 0.03);
  box(g, 0.608, 0.013, 0.329, brass, 0, 0.559, 0);
  box(g, 0.443, 0.075, 0.022, dark, 0, 0.424, 0.151);
  box(g, 0.478, 0.014, 0.082, brass, 0, 0.488, 0.175).rotation.x = 0.18;
  for (const d of [-1, 1]) {
    box(g, 0.014, 0.303, 0.011, bronze, 0.254 * d, 0.073, 0.151);
    button(g, 0.25 * d, 0.087, 0.163, 0.013, 0.011, brass);
    button(g, 0.25 * d, 0.362, 0.163, 0.013, 0.011, brass);
  }
  print(g, 'postmark', stampTile, 512, 288, 0.466, 0.262, 0, 0.22, 0.149);
  letter(g, 0.033, 0.444, 0.224, 0.293, -0.14, 'red').rotation.x = 0.39;
  box(g, 0.018, 0.31, 0.021, brass, -0.31, 0.406, -0.031);
  box(g, 0.108, 0.098, 0.023, enamel('red'), -0.361, 0.626, -0.024);
  button(g, -0.311, 0.42, -0.009, 0.028, 0.024, bronze);
  return { height: 0.427 };
}

function datingPress(g, print) {
  cushion(g, 0, 0.035, 0, 0.56, 0.07, 0.434, teak(), 0.012);
  for (const d of [-1, 1]) {
    box(g, 0.052, 0.452, 0.133, enamel('green'), d * 0.167, 0.07, -0.073);
    box(g, 0.064, 0.028, 0.149, brass, d * 0.167, 0.129, -0.073);
  }
  box(g, 0.436, 0.082, 0.209, enamel('green'), 0, 0.459, -0.057);
  cyl(g, 0.024, 0.024, 0.194, brass, 0, 0.287, 0.051);
  box(g, 0.242, 0.041, 0.15, bronze, 0, 0.25, 0.052);
  const wheel = at(0, 0.405, 0.082, 0, g);
  button(wheel, 0, 0, 0, 0.166, 0.05, brass);
  print(wheel, 'days', dates, 512, 512, 0.312, 0.312, 0, 0, 0.026, true);
  button(wheel, 0, 0, 0.035, 0.029, 0.033, bronze);
  mesh(g, new T.ConeGeometry(0.028, 0.053, 4), enamel('red'), 0, 0.579, 0.119).rotation.z = PI;
  rod(g, [0.18, 0.471, -0.058], [0.32, 0.62, 0.032], 0.018, brass);
  ball(g, 0.322, 0.623, 0.032, 0.038, enamel('red'));
  const drawer = at(0, 0.066, 0.003, 0, g);
  box(drawer, 0.399, 0.08, 0.339, wood(), 0, 0, 0);
  box(drawer, 0.413, 0.014, 0.345, brass, 0, 0.081, 0);
  button(drawer, 0, 0.041, 0.177, 0.022, 0.021, brass);
  letter(drawer, 0, 0.098, 0.004, 0.237, -0.081);
  return {
    height: 0.39,
    tick({ dial, open }, dt) {
      wheel.rotation.z = smooth(wheel.rotation.z, (dial * PI) / 3, dt);
      drawer.position.z = smooth(drawer.position.z, open ? 0.22 : 0.01, dt);
    },
  };
}

function cup(g, tone) {
  const cup = at(0, 0, 0, 0, g);
  turned(
    cup,
    0,
    0,
    0,
    [
      [0, 0],
      [0.078, 0],
      [0.1, 0.075],
      [0.11, 0.163],
      [0.106, 0.17],
      [0.098, 0.164],
      [0.09, 0.05],
      [0.07, 0.034],
      [0, 0.034],
    ],
    enamel(tone),
    24,
  );
  rings(cup, 0, 0.163, 0, 0.106, 0.005).rotation.x = PI / 2;
  rings(cup, 0.11, 0.087, 0, 0.048, 0.013, enamel(tone));
  rings(cup, 0, 0.034, 0, 0.086, 0.0034).rotation.x = PI / 2;
  ball(cup, 0, 0.166, 0, 0.093, mat('plaid', 0xeccfba)).scale.y = 0.505;
  return {
    height: 0.164,
    tick({ open }, dt) {
      cup.rotation.z = smooth(cup.rotation.z, open ? -1.65 : 0, dt);
      cup.position.y = smooth(cup.position.y, open ? 0.149 : 0, dt);
    },
  };
}

function sortingTray(g) {
  box(g, 0.544, 0.066, 0.282, wood(), 0, 0, 0);
  box(g, 0.577, 0.021, 0.309, brass, 0, 0.061, 0);
  box(g, 0.542, 0.05, 0.282, teak(), 0, 0.082, 0);
  const cards = ['red', 'cream', 'blue'].map((tone, i) => letter(g, 0.167 * (i - 1), 0.135, 0, 0.158, 0, tone));
  for (const [i, k] of ['red', 'white', 'blue'].entries()) {
    const [x, , z] = places[k],
      [ox, , oz, a] = places.crib;
    const dx = x - ox,
      dz = z - oz;
    const local = new T.Vector3(dx * cos(a) - dz * sin(a), 0.007, dx * sin(a) + dz * cos(a));
    rod(g, [(i - 1) * 0.155, 0.046, 0.14], local.toArray(), 0.0056, enamel(['red', 'cream', 'blue'][i]));
  }
  return {
    height: 0.17,
    tick({ dial, open }, dt) {
      cards.forEach((card, i) => {
        const selected = (dial && open < 3 ? 3 - open : open) === i + 1;
        card.position.z = smooth(card.position.z, selected ? 0.218 : 0, dt);
      });
    },
  };
}

function motor(g, kind) {
  const fan = kind === 'fan',
    height = fan ? 0.309 : 0.203;
  cushion(g, 0, 0.032, 0, fan ? 0.414 : 0.322, 0.064, 0.257, enamel('green'), 0.018);
  box(g, 0.074, height, 0.071, bronze, 0, 0.039, -0.09);
  const wheel = at(0, height, 0, 0, g);
  if (fan) {
    for (let i = 0; i < 4; i++) {
      const angle = (i * PI) / 2;
      cushion(
        wheel,
        0.102 * sin(angle),
        0.102 * cos(angle),
        0,
        0.096,
        0.161,
        0.018,
        enamel('blue'),
        0.009,
      ).rotation.set(0.34, 0, -angle);
    }
    for (const r of [0.091, 0.149, 0.208]) rings(g, 0, height, 0.044, r, 0.007, iron);
    rings(g, 0, height, 0, 0.211, 0.017, brass);
    for (let i = 0; i < 4; i++)
      rod(
        g,
        [0, height, 0.044],
        [0.208 * cos((i * PI) / 2), height + 0.208 * sin((i * PI) / 2), 0.044],
        0.006,
        iron,
      );
    button(g, 0, height, 0.05, 0.041, 0.068, brass);
    button(g, 0, height, 0.093, 0.021, 0.012, enamel('red'));
  } else {
    button(g, 0, height, -0.05, 0.134, 0.087, dark);
    rings(g, 0, height, 0.021, 0.131, 0.015, brass);
    if (kind === 'grille') {
      for (let i = -2; i <= 2; i++)
        rod(g, [-0.121, height + 0.043 * i, 0.022], [0.121, height + 0.043 * i, 0.022], 0.009, iron);
      box(wheel, 0.202, 0.242, 0.014, sheet(), 0, -0.119, 0.053);
    } else {
      button(wheel, 0, 0, 0.029, 0.114, 0.021, enamel(kind === 'piston' ? 'red' : 'green'));
      box(wheel, 0.02, 0.088, 0.019, brass, 0, 0.013, 0.046);
      button(wheel, 0, 0, 0.057, 0.029, 0.03, brass);
    }
  }
  return {
    height,
    tick({ dial, open }, dt) {
      if (fan) wheel.rotation.z += (dial === 1 ? 1 : dial === 2 ? -1 : 0) * dt * 11;
      else if (kind === 'grille') wheel.visible = !!open;
      else if (kind === 'piston') wheel.rotation.z = smooth(wheel.rotation.z, ((dial || 0) * PI) / 2, dt);
      else wheel.rotation.y = smooth(wheel.rotation.y, open ? 1.37 : 0, dt);
    },
  };
}

function vane(g) {
  box(g, 0.444, 0.047, 0.327, wood(), 0, 0, 0);
  box(g, 0.366, 0.009, 0.24, dark, 0, 0.048, 0);
  cyl(g, 0.012, 0.012, 0.33, brass, -0.127, 0.044, -0.105);
  const ribbon = at(-0.127, 0.351, -0.105, 0, g);
  box(ribbon, 0.037, 0.204, 0.01, sheet('blue'), 0, -0.199, 0);
  const shutter = at(0, 0.062, -0.116, 0, g);
  box(shutter, 0.36, 0.017, 0.233, enamel('gold'), 0, 0, 0.115);
  return {
    height: 0.226,
    tick({ dial, open }, dt, t) {
      shutter.rotation.x = smooth(shutter.rotation.x, open ? -1.23 : 0, dt);
      ribbon.rotation.z = smooth(
        ribbon.rotation.z,
        dial ? (dial === 1 ? 1 : -1) * (1.24 + 0.22 * sin(t * 8)) : 0,
        dt,
      );
    },
  };
}
const residents = {
  marzipan: [1.56, [1.59, 1.35, 1.39], 'red'],
  comma: [1.28, [1.97, 1.78, 1.68], 'violet'],
  pica: [1.19, [2.32, 1.364, 0.82], 'gold'],
  clove: [1.4, [2, 2.03, 1.98], 'green'],
  mallow: [1.47, [2.58, 2.46, 2.24], 'blue'],
  flint: [1.086, [0.348, 0.581, 0.785], 'red'],
};

function resident(g, kind, fixed = false) {
  const [scale, color, sash] = residents[kind];
  const cat = kind === 'flint';
  const r = makeCritter(cat ? 'cat' : 'rat');
  r.group.scale.setScalar(scale);
  r.mesh.material.color.setRGB(...color);
  // Keep the artist's whiskers, shading and markings. Household members
  // share a rig, but their coats and the colors of their pouches differ.
  if (!cat) {
    const fur = r.mesh.material,
      base = fur.onBeforeCompile;
    fur.customProgramCacheKey = () => 'post-rat-v1';
    fur.onBeforeCompile = (shader) => {
      base(shader);
      shader.uniforms.postCoat = {
        value: new T.Vector3(
          ...{
            marzipan: [0.97, 0.78, 0.74],
            comma: [0.58, 0.64, 0.78],
            pica: [1.21, 0.53, 0.25],
            clove: [1.14, 1.04, 0.91],
            mallow: [1.63, 1.48, 1.21],
          }[kind],
        ),
      };
      shader.fragmentShader =
        'uniform vec3 postCoat;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          '#include <map_fragment>\nfloat fiber=dot(diffuseColor.rgb,vec3(.32,.57,.11));' +
            'vec3 fawn=postCoat*sqrt(max(fiber,0.))*1.58;' +
            'diffuseColor.rgb=mix(diffuseColor.rgb,fawn,.92*smoothstep(.009,.08,fiber));',
        );
    };
  }
  const ownMaterials = new Set(),
    skeletons = new Set();
  r.group.traverse((m) => {
    if (!m.isMesh) return;
    if (m.material.color.getHex() === 0x06777c) m.material.color.setHex(0x932c34);
    ownMaterials.add(m.material);
    if (m.isSkinnedMesh) {
      skeletons.add(m.skeleton);
      if (m.material.name === 'whiskers') m.userData.stationeryShared = true;
    }
  });
  if (!cat) {
    const shoulder = r.mesh.skeleton.bones[1];
    const bag = at(0.012, 0.004, -0.007, 0.105, shoulder);
    bag.rotation.z = -0.09;
    cushion(bag, 0, 0, 0, 0.0065, 0.013, 0.016, enamel(sash), 0.001);
    box(bag, 0.001, 0.002, 0.015, brass, 0.003, 0.0009, 0);
    box(shoulder, 0.021, 0.0021, 0.004, enamel(sash), 0.0005, 0.0115, -0.005).rotation.z = -0.225;
    if (kind === 'mallow') {
      const paw = r.mesh.skeleton.bones[12];
      cyl(paw, 0.0045, 0.004, 0.0063, cream, 0, -0.005, 0.0001);
    }
  }
  g.add(r.group);
  let angle = g.rotation.y;
  return {
    height: r.height * scale * 0.72,
    actor: true,
    tick(entry, dt, t, p) {
      const dx = p.x - g.position.x,
        dz = p.z - g.position.z;
      const close = dx * dx + dz * dz < 8.9;
      const aim = fixed ? 0 : close ? Math.atan2(dx, dz) : entry.point[3];
      const turn = Math.atan2(sin(aim - angle), cos(aim - angle));
      const spin = dt ? Math.max(-2.6, Math.min(2.6, turn * 5)) : 0;
      angle += spin * dt;
      g.rotation.y = angle;
      r.update(dt, 0, spin, false);
    },
    dispose() {
      for (const skeleton of skeletons) skeleton.dispose();
      for (const material of ownMaterials) material.dispose();
    },
  };
}

function build(g, entry, print) {
  const { kind, tone } = entry;
  if (residents[kind]) return resident(g, kind);
  switch (kind) {
    case 'post':
      return postBox(g, print);
    case 'letter': {
      const deck = entry.where === 'slip';
      if (deck) box(g, 0.343, 0.042, 0.245, sheet(), 0, 0, 0);
      else letter(g, -0.02, 0, 0, 0.291, -0.094);
      letter(g, 0, deck ? 0.044 : 0.023, 0, 0.327, 0.139, tone);
      return { height: 0.055 };
    }
    case 'press':
      return datingPress(g, print);
    case 'scales':
      return scales(g);
    case 'wringer':
      return wringer(g);
    case 'plate':
      return plate(g, tone, print);
    case 'seat':
      return seatCard(g, entry.symbol, print);
    case 'spool':
      return spool(g, tone, print, entry.start);
    case 'signal':
      return signal(g, tone);
    case 'horn':
      return horn(g, tone, print);
    case 'charter':
      return charter(g);
    case 'sluice':
      return spool(g, tone, print);
    case 'tanks':
      return gauges(g);
    case 'hoist':
      return hoist(g);
    case 'discs':
      return discs(g);
    case 'damper':
      return damper(g, tone);
    case 'wire':
      return wire(g, entry);
    case 'handle':
      return handle(g, tone);
    case 'boat':
      return ferry(g);
    case 'bell':
      return bell(g);
    case 'visor':
      return visor(g);
    case 'screen':
      return screen(g, tone);
    case 'litter':
      return litter(g, entry);
    case 'box':
      return stopBox(g, tone, print, entry.dial);
    case 'tray':
      return sortingTray(g);
    case 'cup':
      return cup(g, tone);
    case 'vane':
      return vane(g);
    case 'fan':
    case 'grille':
    case 'hatch':
    case 'piston':
      return motor(g, kind);
    default:
      throw Error('Missing postal prop ' + kind);
  }
}

export function makeOfficeArt(ctx) {
  const signs = new Map(),
    pool = new Map();
  let actors = [];
  function print(g, key, painter, w, h, sx, sy, x, y, z, round = false) {
    if (!signs.has(key)) {
      const map = canvasTex(w, h, painter);
      signs.set(key, new T.MeshStandardMaterial({ map, roughness: 0.625 }));
    }
    const geo = round ? new T.CircleGeometry(sx / 2, 32) : new T.PlaneGeometry(sx, sy);
    return mesh(g, geo, signs.get(key), x, y, z);
  }
  const haloMap = canvasTex(64, 64, (g) => {
    const c = g.createRadialGradient(32, 32, 0, 32, 32, 31);
    c.addColorStop(0, 'rgba(255,221,155,.68)');
    c.addColorStop(0.43, 'rgba(255,179,92,.32)');
    c.addColorStop(1, 'rgba(249,173,91,0)');
    g.fillStyle = c;
    g.fillRect(0, 0, 64, 64);
  });
  const contactMap = canvasTex(72, 72, (g) => {
    const c = g.createRadialGradient(36, 36, 0, 36, 36, 36);
    c.addColorStop(0, 'rgba(13,9,7,.68)');
    c.addColorStop(0.38, 'rgba(18,11,8,.51)');
    c.addColorStop(0.72, 'rgba(18,11,8,.18)');
    c.addColorStop(1, 'rgba(17,10,8,0)');
    g.fillStyle = c;
    g.fillRect(0, 0, 72, 72);
  });
  const contact = new T.MeshBasicMaterial({
    map: contactMap,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  function foot(g, kind, actor) {
    if (kind === 'post') return;
    const [w, d] =
      kind === 'flint'
        ? [0.46, 0.84]
        : actor
          ? [0.235, 0.431]
          : kind === 'cup'
            ? [0.451, 0.369]
            : kind === 'press'
              ? [0.924, 0.73]
              : ['tray', 'fan'].includes(kind)
                ? [0.813, 0.6]
                : [0.57, 0.41];
    const pad = mesh(g, new T.PlaneGeometry(w, d), contact, 0, 0.001, 0);
    pad.rotation.x = -PI / 2;
    pad.castShadow = pad.receiveShadow = false;
  }
  const halo = new T.Sprite(
    new T.SpriteMaterial({ map: haloMap, blending: T.AdditiveBlending, depthWrite: false }),
  );
  halo.visible = false;
  ctx.group.add(halo);
  const cleanup = ({ g, dispose }) => {
    dispose?.();
    g.traverse((m) => {
      if (m.geometry && !m.userData.stationeryShared) m.geometry.dispose();
    });
    g.removeFromParent();
  };
  function paint(entries) {
    const needed = new Set();
    actors = [];
    const props = [...entries];
    if (ctx.active && ctx.state.begun && !entries.some((e) => e.kind === 'marzipan'))
      props.push({ kind: 'marzipan', where: 'clerk', point: places.clerk });
    for (const entry of props) {
      const key = entry.where + '_' + entry.kind + '_' + (entry.tone || entry.symbol || '');
      needed.add(key);
      if (!pool.has(key)) {
        const g = at(...entry.point, ctx.group);
        g.name = 'Dead Letters · ' + entry.where;
        const instance = { g, ...build(g, entry, print) };
        foot(g, entry.kind, instance.actor);
        pool.set(key, instance);
        instance.tick?.(entry, 0, 0, ctx.P.pos);
      }
      const model = pool.get(key);
      model.entry = entry;
      entry.height = model.height;
      actors.push(model);
    }
    for (const [key, model] of pool)
      if (!needed.has(key)) {
        cleanup(model);
        pool.delete(key);
      }
    halo.visible = false;
  }
  function update(dt, t) {
    halo.visible = false;
    const p = ctx.P.pos;
    for (const { g, entry, tick, actor } of actors) {
      const d2 = (p.x - g.position.x) ** 2 + (p.z - g.position.z) ** 2;
      g.visible = d2 < (actor ? 17 : 22) ** 2;
      if (g.visible && tick) tick(entry, dt, t, p);
    }
  }
  function highlight({ point, height }, t) {
    const [x, y, z] = point,
      p = ctx.P.pos;
    const dx = p.x - x,
      dz = p.z - z,
      offset = 0.176 / Math.max(0.6, Math.hypot(dx, dz));
    halo.position.set(x + dx * offset, y + height + 0.014, z + dz * offset);
    halo.scale.setScalar(0.34 + 0.027 * sin(t * 3.71));
    halo.material.opacity = 0.412 + 0.049 * cos(t * 3.71);
    halo.visible = true;
  }
  function reset() {
    halo.visible = false;
    actors = [];
    for (const model of pool.values()) cleanup(model);
    pool.clear();
  }
  function dispose() {
    reset();
    for (const material of signs.values()) {
      material.map.dispose();
      material.dispose();
    }
    signs.clear();
    halo.removeFromParent();
    halo.material.dispose();
    haloMap.dispose();
    contact.dispose();
    contactMap.dispose();
  }
  return { paint, reset, update, highlight, dispose };
}
function scales(g) {
  cushion(g, 0, 0.032, 0, 0.45, 0.064, 0.278, wood(), 0.011);
  cyl(g, 0.075, 0.115, 0.077, brass, 0, 0.062, 0);
  turned(
    g,
    0,
    0.111,
    0,
    [
      [0.064, 0],
      [0.054, 0.07],
      [0.034, 0.08],
      [0.029, 0.357],
      [0.042, 0.373],
      [0.042, 0.404],
      [0.036, 0.433],
    ],
    enamel('green'),
  );
  const beam = at(0, 0.479, 0, 0, g);
  box(beam, 0.708, 0.034, 0.034, brass, 0, -0.017, 0.019);
  button(g, 0, 0.48, 0.064, 0.036, 0.035, brass);
  const pans = [-1, 1].map((s) => {
    const pan = at(0.322 * s, 0, 0.018, 0, beam);
    ball(beam, 0.322 * s, 0, 0.018, 0.032, bronze);
    for (const d of [-1, 1]) rod(pan, [0, 0, 0], [0.121 * d, -0.264, 0.003], 0.0038, brass);
    turned(
      pan,
      0,
      -0.291,
      0,
      [
        [0, 0],
        [0.125, 0.02],
        [0.136, 0.04],
        [0.124, 0.039],
        [0, 0.011],
      ],
      brass,
      20,
    );
    return pan;
  });
  const purses = [-1, 1].map((d, i) => {
    const purse = at(d * 0.046, -0.266, 0, 0.316 * d, pans[0]);
    turned(
      purse,
      0,
      0,
      0,
      [
        [0, 0],
        [0.047, 0],
        [0.051, 0.059],
        [0.024, 0.084],
        [0.039, 0.123],
        [0, 0.123],
      ],
      sheet(i ? 'violet' : 'blue'),
      8,
    );
    cyl(purse, 0.026, 0.026, 0.011, brass, 0, 0.08, 0);
    button(purse, 0, 0.049, 0.045, 0.018, 0.014, enamel('red'));
    return purse;
  });
  const metal = [0, 1, 2].map((n) => {
    const x = [-0.052, 0.048, 0][n],
      z = [0.023, 0.023, -0.044][n],
      r = n === 2 ? 0.044 : 0.032;
    return turned(
      pans[1],
      x,
      -0.27,
      z,
      [
        [0, 0],
        [r, 0],
        [r, 0.042],
        [r * 0.47, 0.05],
        [r * 0.47, 0.07],
        [r * 0.7, 0.071],
        [r * 0.7, 0.089],
        [0, 0.089],
      ],
      n === 2 ? bronze : brass,
      10,
    );
  });
  return {
    height: 0.35,
    tick({ dial, open, nuts, block }, dt) {
      beam.rotation.z = smooth(beam.rotation.z, Math.max(-0.241, Math.min(0.241, dial * 0.108)), dt);
      pans.forEach((p) => (p.rotation.z = -beam.rotation.z));
      purses.forEach((p, i) => (p.visible = !!(open & (1 << i))));
      metal.forEach((p, i) => (p.visible = i === 2 ? !!block : i < nuts));
    },
  };
}

function wringer(g) {
  cushion(g, 0, 0.035, 0, 0.522, 0.07, 0.364, teak(), 0.019);
  for (const d of [-1, 1]) {
    box(g, 0.046, 0.248, 0.12, enamel('green'), d * 0.197, 0.069, 0);
    button(g, 0.197 * d, 0.171, 0.06, 0.014, 0.021, brass);
  }
  const rollers = [0.136, 0.259].map((y) => cyl(g, 0.062, 0.062, 0.37, sheet(), 0, y - 0.185, 0, 16));
  rollers.forEach((m) => (m.rotation.z = PI / 2));
  const axle = at(0.23, 0.244, 0, 0, g);
  rod(axle, [0, 0, 0], [0, 0.092, 0.03], 0.015, brass);
  rod(axle, [0, 0.092, 0.03], [0.084, 0.092, 0.03], 0.019, bronze);
  const cloths = ['blue', 'violet'].map((tone, i) =>
    box(g, 0.133, 0.012, 0.239, sheet(tone), i * 0.16 - 0.08, 0.168, 0.139),
  );
  return {
    height: 0.239,
    tick({ dial }, dt) {
      axle.rotation.x = smooth(axle.rotation.x, dial * 4, dt);
      cloths.forEach((m, i) => {
        m.visible = !(dial & (1 << i));
        m.rotation.x = 0.218;
      });
    },
  };
}

const sigils = {
  Sun: '#ad5b1d',
  Bell: '#8a3241',
  Key: '#216a59',
  Moon: '#40528a',
  Leaf: '#336b32',
  Cup: '#644478',
};
function card(symbol) {
  return (g, w, h) => {
    g.fillStyle = '#fff0c9';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = g.fillStyle = sigils[symbol];
    g.lineWidth = 7;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.lineWidth = 3;
    g.strokeRect(21, 21, w - 42, h - 42);
    g.textAlign = 'center';
    g.font = 'bold 59px Georgia,serif';
    g.fillText(symbol, w / 2, 261);
    g.translate(w / 2, 111);
    const disk = (x, y, r, fill = true) => {
      g.beginPath();
      g.arc(x, y, r, 0, 2 * PI);
      if (fill) g.fill();
      else g.stroke();
    };
    g.lineWidth = 12;
    switch (symbol) {
      case 'Sun':
        disk(0, 0, 39);
        for (let i = 0; i < 12; i++) {
          g.rotate(PI / 6);
          g.fillRect(-4, 46, 8, 27);
        }
        break;
      case 'Bell':
        disk(0, 50, 16);
        disk(0, -59, 13);
        g.beginPath();
        g.moveTo(-67, 47);
        g.bezierCurveTo(-17, 20, -69, -64, 0, -56);
        g.bezierCurveTo(69, -64, 17, 20, 67, 47);
        g.closePath();
        g.fill();
        break;
      case 'Key':
        g.rotate(PI / 4);
        disk(0, -38, 27, false);
        g.fillRect(-7, -15, 14, 82);
        g.fillRect(5, 23, 18, 12);
        g.fillRect(5, 52, 29, 15);
        break;
      case 'Moon':
        disk(0, 0, 63);
        g.fillStyle = '#fff0c9';
        disk(23, -19, 57);
        break;
      case 'Leaf':
        g.rotate(0.64);
        g.beginPath();
        g.moveTo(0, -79);
        g.quadraticCurveTo(83, 12, 0, 54);
        g.quadraticCurveTo(-83, 12, 0, -79);
        g.fill();
        g.fillRect(-5, 41, 10, 43);
        g.fillStyle = '#fff0c9';
        g.fillRect(-3, -40, 6, 89);
        break;
      case 'Cup':
        disk(48, -12, 29, false);
        g.fillRect(-75, 44, 144, 11);
        g.beginPath();
        g.arc(-8, -21, 58, 0, PI);
        g.fill();
        g.fillRect(-66, -48, 116, 28);
    }
  };
}

function seatCard(g, symbol, print) {
  const tent = at(0, 0.013, 0, 0, g);
  for (const a of [0, PI]) {
    const face = at(0, 0.093, 0, a, tent);
    box(face, 0.235, 0.198, 0.01, sheet(), 0, -0.099, 0.041).rotation.x = -0.37;
    print(face, symbol, card(symbol), 352, 296, 0.226, 0.19, 0, 0.093 - 0.093, 0.047).rotation.x = -0.37;
  }
  return {
    height: 0.149,
    tick({ open }, dt) {
      tent.rotation.z = smooth(tent.rotation.z, open ? 0.276 : 0, dt);
      tent.position.y = smooth(tent.position.y, open ? 0.152 : 0.012, dt);
    },
  };
}

function clockFace(g, w, h) {
  g.fillStyle = '#ffedbd';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1d493e';
  g.font = 'bold 39px Georgia,serif';
  g.textAlign = 'center';
  g.translate(w / 2, h / 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    g.fillText(i || 12, Math.round(211 * sin(a)), Math.round(-211 * cos(a)) + 13);
  }
}

function plate(g, tone, print) {
  cushion(g, 0, 0.034, 0, 0.505, 0.068, 0.423, teak(), 0.014);
  const face = at(0, 0.206, 0, 0, g);
  face.rotation.x = -0.909;
  button(face, 0, 0, 0, 0.285, 0.064, enamel(tone));
  rings(face, 0, 0, 0.039, 0.26, 0.019, brass);
  print(face, 'clock', clockFace, 512, 512, 0.51, 0.51, 0, 0, 0.036, true);
  button(face, 0, 0, 0.042, 0.034, 0.025, bronze);
  const dots = Array.from({ length: 12 }, (_, i) =>
    mesh(
      face,
      new T.CylinderGeometry(0.017, 0.017, 0.012, 10),
      dark,
      0.143 * sin((i * PI) / 6),
      0.044,
      0.143 * cos((i * PI) / 6),
    ),
  );
  return {
    height: 0.272,
    tick({ marks, overlay, open }) {
      dots.forEach((dot, n) => {
        dot.position.set(0.144 * sin((n * PI) / 6), 0.144 * cos((n * PI) / 6), 0.052);
        dot.rotation.x = PI / 2;
        dot.visible = marks.includes(n);
        dot.material =
          overlay && overlay[0].includes(n)
            ? enamel('red')
            : overlay && overlay[1].includes(n)
              ? enamel('blue')
              : enamel(tone || 'ink');
      });
      face.rotation.z = tone && open ? 0.041 : 0;
    },
  };
}

function spool(g, tone, print, first = 0) {
  cushion(g, 0, 0.031, 0, 0.421, 0.062, 0.324, wood(), 0.017);
  cyl(g, 0.136, 0.136, 0.037, brass, 0, 0.068, 0, 16);
  cyl(g, 0.121, 0.121, 0.169, bronze, 0, 0.094, 0, 16);
  for (let j = 0; j < 6; j++) rings(g, 0, 0.106 + j * 0.027, 0, 0.121, 0.009, brass).rotation.x = PI / 2;
  cyl(g, 0.142, 0.14, 0.036, brass, 0, 0.257, 0, 16);
  button(g, 0, 0.218, 0.116, 0.135, 0.054, enamel(tone));
  const diskPainter = (c, w, h) => {
    c.fillStyle = '#f2dda9';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#133932';
    c.font = 'bold 46px Georgia,serif';
    c.textAlign = 'center';
    c.translate(w / 2, h / 2);
    for (let i = 0; i < 5; i++) c.fillText(i + first, 87 * sin(i * PI * 0.4), -87 * cos(i * PI * 0.4) + 15);
  };
  print(g, 'spool' + first, diskPainter, 256, 256, 0.235, 0.235, 0, 0.218, 0.145, true);
  const hand = at(0, 0.218, 0.15, 0, g);
  box(hand, 0.015, 0.067, 0.018, enamel('red'), 0, 0, 0);
  button(hand, 0, 0, 0.013, 0.018, 0.02, brass);
  const knob = ball(g, 0, 0.341, 0, 0.04, enamel(tone));
  return {
    height: 0.26,
    tick({ dial, open }, dt) {
      hand.rotation.z = smooth(hand.rotation.z, -dial * PI * 0.4, dt);
      knob.material = open ? brass : enamel(tone);
    },
  };
}
function signal(g, tone) {
  cushion(g, 0, 0.035, 0, 0.362, 0.071, 0.314, wood(), 0.022);
  cyl(g, 0.041, 0.072, 0.372, enamel(tone), 0, 0.069, 0, 12);
  rings(g, 0, 0.31, 0.039, 0.034, 0.009, brass);
  const pennant = at(-0.093, 0.061, -0.061, 0, g);
  cyl(g, 0.011, 0.011, 0.598, brass, -0.093, 0.061, -0.061);
  ball(g, -0.093, 0.668, -0.061, 0.021, brass);
  box(pennant, 0.189, 0.121, 0.009, sheet('red'), -0.094, 0.006, 0);
  box(pennant, 0.011, 0.12, 0.012, brass, -0.009, 0.006, 0);
  const lever = at(0.113, 0.12, 0.008, 0, g);
  rod(lever, [0, 0, 0], [0, 0.15, 0], 0.01, bronze);
  ball(lever, 0, 0.162, 0, 0.032, enamel('gold'));
  const mouth = at(0, 0.407, 0, 0, g);
  mouth.rotation.x = 1.139;
  turned(
    mouth,
    0,
    0,
    0,
    [
      [0.036, 0],
      [0.041, 0.066],
      [0.075, 0.089],
      [0.073, 0.096],
      [0.064, 0.09],
      [0.027, 0.047],
      [0.027, 0],
    ],
    brass,
  );
  cyl(mouth, 0.038, 0.027, 0.027, dark, 0, 0.04, 0);
  const note = letter(g, -0.076, 0.072, 0.082, 0.157, 0.149);
  return {
    height: 0.36,
    tick({ dial, open }, dt, t) {
      pennant.position.y = smooth(pennant.position.y, dial & 1 ? 0.509 : 0.123, dt);
      pennant.rotation.y = 0.042 * sin(t * 2.4);
      lever.rotation.z = smooth(lever.rotation.z, dial & 2 ? -0.146 : -1.274, dt);
      note.visible = !!open;
    },
  };
}

function horn(g, tone, print) {
  const common = tone === 'cream';
  cushion(g, 0, 0.043, 0, 0.47, 0.086, 0.348, teak(), 0.013);
  cushion(g, 0, 0.106, 0, 0.409, 0.08, 0.306, enamel(tone), 0.018);
  const funnel = at(-0.095, 0.151, -0.045, -0.031, g);
  funnel.rotation.x = 0.757;
  turned(
    funnel,
    0,
    0,
    0,
    [
      [0.031, 0],
      [0.032, 0.137],
      [0.041, 0.193],
      [0.069, 0.222],
      [0.134, 0.274],
      [0.163, 0.288],
      [0.173, 0.301],
      [0.174, 0.316],
      [0.146, 0.312],
      [0.067, 0.239],
      [0.029, 0.218],
      [0.024, 0.141],
      [0.02, 0],
    ],
    brass,
    24,
  );
  cyl(funnel, 0.053, 0.036, 0.078, dark, 0, 0.142, 0, 16);
  const cork = cyl(funnel, 0.113, 0.057, 0.112, wood(), 0, 0.235, 0, 14);
  arc(
    g,
    [
      [-0.095, 0.124, -0.063],
      [-0.134, 0.304, -0.222],
      [0.047, 0.346, -0.199],
      [0.101, 0.194, -0.049],
    ],
    0.019,
    bronze,
  );
  button(g, 0.112, 0.21, 0.063, 0.098, 0.163, bronze);
  const dialFace = (c, w, h) => {
    c.fillStyle = '#f8dba2';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#133431';
    c.font = 'bold 47px Georgia,serif';
    c.textAlign = 'center';
    c.translate(w / 2, h / 2);
    for (let i = 0; i < 7; i++) c.fillText(i + 1, 91 * sin((i * 2 * PI) / 7), 91 * -cos((i * 2 * PI) / 7) + 17);
  };
  print(g, 'horn', dialFace, 256, 256, 0.181, 0.181, 0.112, 0.21, 0.146, true);
  const hand = at(0.112, 0.21, 0.159, 0, g);
  box(hand, 0.01, 0.055, 0.014, enamel('red'), 0, 0, 0);
  button(hand, 0, 0, 0.011, 0.014, 0.021, brass);
  return {
    height: 0.289,
    tick({ dial }, dt) {
      cork.visible = !!(common && dial);
      hand.rotation.z = smooth(hand.rotation.z, common ? 0 : (-(dial - 1) * PI * 2) / 7, dt);
    },
  };
}

function charter(g) {
  cushion(g, 0, 0.022, 0, 0.467, 0.036, 0.344, wood(), 0.012);
  box(g, 0.415, 0.017, 0.293, sheet(), 0, 0.039, 0, 0.36);
  box(g, 0.024, 0.023, 0.281, dark, -0.002, 0.04, 0);
  box(g, 0.196, 0.014, 0.044, enamel(), -0.111, 0.05, -0.106);
  for (let i = 0; i < 4; i++) box(g, 0.146 - 0.0137 * i, 0.003, 0.007, bronze, -0.115, 0.059, -0.035 + 0.034 * i);
  const seals = ['red', 'gold', 'green'].map((tone, i) =>
    cyl(g, 0.022, 0.021, 0.016, enamel(tone), 0.087, 0.057, -0.084 + 0.082 * i),
  );
  const pin = at(0.16, 0.068, 0, -0.15, g);
  rod(pin, [0, 0, -0.122], [0, 0, 0.113], 0.01, enamel('green'));
  rod(pin, [0, 0, -0.146], [0, 0, -0.118], 0.006, brass);
  return {
    height: 0.091,
    tick({ dial, open }, dt) {
      seals.forEach((m, i) => (m.visible = !!(dial & (1 << i))));
      pin.rotation.y = smooth(pin.rotation.y, open ? 0.72 : -0.15, dt);
    },
  };
}
function gauges(g) {
  box(g, 0.695, 0.043, 0.322, wood(), 0, 0.004, 0);
  box(g, 0.637, 0.404, 0.021, enamel('green'), 0, 0.046, -0.115);
  const water = flat(0x43bddb, { roughness: 0.27, metalness: 0.22 });
  const marks = [0.337, 0.277, 0.219];
  const drops = [];
  const columns = [0, 1, 2].map((i) => {
    const x = (i - 1) * 0.207;
    const col = cyl(g, 0.072, 0.063, 0.282, water, x, 0.046, 0, 16);
    cyl(g, 0.075, 0.082, 0.031, brass, x, 0.046, 0, 16);
    rings(g, x, 0.392, 0, 0.078, 0.009, brass).rotation.x = PI / 2;
    rings(g, x, marks[i], 0, 0.078, 0.007, enamel('red')).rotation.x = PI / 2;
    for (const d of [-1, 1]) box(g, 0.013, 0.328, 0.013, brass, x + d * 0.077, 0.064, 0);
    arc(
      g,
      [
        [x, 0.353, -0.122],
        [x, 0.485, -0.128],
        [x, 0.491, -0.012],
        [x, 0.467, 0],
      ],
      0.013,
      bronze,
    );
    drops.push(ball(g, x, 0.379, 0, 0.015, water));
    return col;
  });
  let elapsed = 0,
    last = 0;
  return {
    height: 0.245,
    tick({ levels, dial }, dt) {
      if (last !== dial) elapsed = 0;
      last = dial;
      elapsed += dt;
      columns.forEach((col, i) => {
        const amount = Math.min(levels[i], 5);
        col.scale.y = smooth(col.scale.y, Math.max(0.037, 0.2 * amount), dt);
        col.position.y = 0.076 + 0.141 * col.scale.y;
        drops[i].visible = elapsed < 1.18 && !!amount;
        drops[i].position.y = 0.469 - (0.383 - 0.282 * col.scale.y) * ((elapsed * 3.87 + i * 0.49) % 1) ** 2;
      });
    },
  };
}

function hoist(g) {
  box(g, 0.811, 0.04, 0.315, teak(), 0, 0.006, 0);
  box(g, 0.061, 0.462, 0.063, enamel('green'), 0, 0.04, -0.03);
  const beam = at(0, 0.491, 0, 0, g);
  box(beam, 0.765, 0.023, 0.045, brass, 0, -0.011, 0.016);
  button(beam, 0, 0, 0.044, 0.033, 0.037, bronze);
  for (let i = 0; i < 5; i++) button(beam, -0.09 - i * 0.058, 0, 0.037, 0.009, 0.012, dark);
  const marker = at(-0.09, 0.019, 0.014, 0, beam);
  box(marker, 0.027, 0.051, 0.051, enamel('red'), 0, -0.031, 0);
  const weight = at(-0.351, 0, 0.014, 0, beam);
  cyl(weight, 0.007, 0.007, 0.217, iron, 0, -0.212, 0);
  cyl(weight, 0.083, 0.083, 0.016, bronze, 0, -0.223, 0, 16);
  const discs = [0, 1, 2].map((i) => cyl(weight, 0.079, 0.079, 0.029, iron, 0, -0.203 + i * 0.034, 0, 16));
  const chair = at(0.298, 0, 0, 0, beam);
  for (const d of [-1, 1]) rod(chair, [0, 0, 0], [0.092 * d, -0.23, 0], 0.006, bronze);
  box(chair, 0.211, 0.018, 0.234, teak(), 0, -0.246, 0);
  box(chair, 0.211, 0.096, 0.017, wood(), 0, -0.222, -0.109);
  const bag = cushion(chair, 0, -0.182, 0, 0.127, 0.084, 0.152, sheet('blue'), 0.034);
  return {
    height: 0.302,
    tick({ dial, open, draw, discs: count }, dt) {
      beam.rotation.z = smooth(beam.rotation.z, Math.max(-0.258, Math.min(0.258, draw * 0.094)), dt);
      chair.rotation.z = weight.rotation.z = -beam.rotation.z;
      marker.position.x = smooth(marker.position.x, -0.09 - 0.058 * dial, dt);
      bag.visible = open === 2;
      discs.forEach((m, i) => (m.visible = i < count));
    },
  };
}

function discs(g) {
  box(g, 0.482, 0.027, 0.228, wood(), 0, 0, 0);
  const weights = [0, 1, 2].map((i) => {
    const x = (i - 1) * 0.159;
    cyl(g, 0.012, 0.012, 0.129, brass, x, 0.022, 0);
    return turned(
      g,
      x,
      0.032,
      0,
      [
        [0.018, 0],
        [0.072, 0],
        [0.072, 0.043],
        [0.064, 0.054],
        [0.018, 0.054],
        [0.018, 0],
      ],
      iron,
      16,
    );
  });
  return {
    height: 0.098,
    tick({ dial }) {
      weights.forEach((m, i) => (m.visible = i < dial));
    },
  };
}

function damper(g, tone) {
  box(g, 0.418, 0.03, 0.192, wood(), 0, 0, 0);
  box(g, 0.365, 0.019, 0.143, brass, 0, 0.033, 0);
  for (let i = 0; i < 4; i++) {
    const x = -0.147 + 0.098 * i;
    cyl(g, 0.013, 0.013, 0.024, dark, x, 0.049, 0);
  }
  rod(g, [-0.19, 0.074, 0], [0.189, 0.074, 0], 0.0038, brass);
  const clamp = at(-0.147, 0.06, 0, 0, g);
  box(clamp, 0.042, 0.086, 0.047, enamel(tone), 0, 0.001, -0.079);
  cushion(clamp, 0, 0.104, -0.01, 0.073, 0.048, 0.185, sheet(tone), 0.008);
  cyl(clamp, 0.021, 0.021, 0.072, iron, 0, 0.021, 0.001);
  return {
    height: 0.109,
    tick({ dial }, dt) {
      clamp.position.x = smooth(clamp.position.x, -0.147 + 0.098 * dial, dt);
      clamp.position.y = smooth(clamp.position.y, dial ? 0.06 : 0.104, dt);
    },
  };
}

function wire(g, entry) {
  if (entry.where === 'guitar') {
    // Two strings bend around the plaster partition rather than going
    // through the wall. The working side has an independent felt damper.
    const [x, y, z, a] = entry.point;
    const local = (point, side) => [
      (point[0] - x) * cos(a) - (point[2] - z) * sin(a),
      point[1] - y,
      (point[2] - z) * cos(a) + (point[0] - x) * sin(a) + side * 0.021,
    ];
    const line = [
      [x, y + 0.182, z],
      [-14.146, 0.118, 15.638],
      [-13.867, 0.087, 14.855],
      [-13.107, 0.118, 14.82],
    ];
    for (const d of [-1, 1])
      for (let i = 1; i < line.length; i++)
        rod(g, local(line[i - 1], d), local(line[i], d), 0.0039, d === 1 ? brass : bronze);
  }
  cushion(g, 0, 0.039, 0, 0.456, 0.078, 0.273, teak(), 0.016);
  for (const d of [-1, 1]) {
    box(g, 0.048, 0.157, 0.144, enamel('green'), d * 0.194, 0.072, 0);
    button(g, 0.194 * d, 0.158, 0.077, 0.025, 0.018, brass);
    rod(g, [-0.191, 0.184, d * 0.038], [0.191, 0.184, d * 0.038], 0.0044, brass);
  }
  const keys = ['red', 'blue', 'gold'].map((tone, i) => {
    const key = at(0.095 * (i - 1), 0.1, 0, 0, g);
    box(key, 0.077, 0.068, 0.13, enamel(tone), 0, -0.02, 0.011);
    box(key, 0.057, 0.012, 0.09, cream, 0, 0.038, 0.011);
    return key;
  });
  return {
    height: 0.19,
    tick({ dial, open }, dt) {
      keys.forEach((m, i) => {
        m.position.y = smooth(m.position.y, i < dial ? 0.093 : 0.128, dt);
        m.rotation.x = smooth(m.rotation.x, open ? -0.42 : 0, dt);
      });
    },
  };
}
function ferry(g) {
  // A trial run on the grass. Five differently colored bundles move to
  // the other bank as the cord draws the skiff to the correct landing.
  box(g, 1.143, 0.034, 0.55, wood(), 0, 0, 0);
  box(g, 0.613, 0.015, 0.525, mat('sail', 0x3986a2), 0, 0.034, 0);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i++) box(g, 0.076, 0.027, 0.517, teak(), d * (0.355 + i * 0.082), 0.034, 0);
    cyl(g, 0.019, 0.018, 0.234, enamel(d === 1 ? 'red' : 'green'), 0.433 * d, 0.039, -0.239);
    ball(g, 0.433 * d, 0.287, -0.239, 0.021, brass);
  }
  rod(g, [-0.433, 0.25, -0.239], [0.433, 0.25, -0.239], 0.0038, brass);
  const skiff = at(0, 0.053, 0, PI / 2, g);
  const hull = turned(
    skiff,
    0,
    0,
    0,
    [
      [0, 0],
      [0.069, 0.008],
      [0.104, 0.072],
      [0.11, 0.091],
      [0.102, 0.1],
      [0.093, 0.078],
      [0.063, 0.021],
      [0, 0.021],
    ],
    enamel('green'),
    22,
  );
  hull.scale.z = 2.164;
  rings(skiff, 0, 0.086, 0, 0.105, 0.009, brass).rotation.x = PI / 2;
  const lip = skiff.children[1];
  lip.scale.y = 2.137;
  box(skiff, 0.178, 0.022, 0.085, teak(), 0, 0.082, 0);
  rod(skiff, [0, 0.102, 0], [0.226, 0.195, 0], 0.008, brass);
  const items = ['cream', 'red', 'green', 'blue', 'gold'].map((tone, i) => {
    const root = at(0, 0.066, (i - 2) * 0.086, 0, g);
    const h = 0.057 + 0.016 * i;
    cushion(root, 0, h / 2, 0, 0.129, h, 0.079, sheet(tone), 0.009);
    box(root, 0.014, h + 0.004, 0.081, bronze, 0, 0, 0);
    return root;
  });
  return {
    height: 0.142,
    tick({ dial, open }, dt, t) {
      skiff.position.x = smooth(skiff.position.x, open ? 0.165 : -0.165, dt);
      skiff.rotation.x = 0.025 * sin(t * 2.12);
      items.forEach((m, i) => {
        const x = dial & (1 << i) ? 0.439 : -0.439;
        m.position.x = smooth(m.position.x, x, dt);
        m.position.y = 0.067 + 0.19 * Math.max(0, 1 - (m.position.x / 0.439) ** 2);
      });
    },
  };
}

function bell(g) {
  box(g, 0.468, 0.043, 0.251, teak(), 0, 0.001, 0);
  for (const d of [-1, 1]) {
    box(g, 0.038, 0.401, 0.084, enamel('green'), d * 0.186, 0.043, 0);
    button(g, 0.186 * d, 0.416, 0.044, 0.018, 0.021, brass);
  }
  box(g, 0.463, 0.033, 0.114, brass, 0, 0.443, 0);
  const ring = at(0, 0.412, 0, 0, g);
  turned(
    ring,
    0,
    -0.239,
    0,
    [
      [0, 0.226],
      [0.068, 0.22],
      [0.082, 0.183],
      [0.091, 0.091],
      [0.109, 0.053],
      [0.147, 0.023],
      [0.141, 0.009],
      [0.093, 0.021],
      [0.063, 0.103],
      [0.063, 0.175],
      [0, 0.193],
    ],
    brass,
    22,
  );
  rings(ring, 0, -0.214, 0, 0.137, 0.011, bronze).rotation.x = PI / 2;
  cyl(ring, 0.008, 0.009, 0.224, iron, 0, -0.231, 0);
  ball(ring, 0, -0.251, 0, 0.027, bronze);
  return {
    height: 0.299,
    tick({ dial }, dt, t) {
      ring.rotation.z = (dial ? 0.26 : 0.05) * sin(t * (dial ? 5 : 2.15));
    },
  };
}

function screen(g, tone) {
  box(g, 0.489, 0.049, 0.23, wood(), 0, 0, 0);
  for (let i = -1; i <= 1; i++) box(g, 0.014, 0.007, 0.161, brass, i * 0.156, 0.049, 0.021);
  const panel = at(0, 0.056, 0, 0, g);
  box(panel, 0.152, 0.366, 0.026, enamel(tone), 0, 0, 0);
  box(panel, 0.143, 0.016, 0.031, brass, 0, 0.326, 0);
  rings(panel, 0, 0.385, 0, 0.028, 0.008);
  return {
    height: 0.23,
    tick({ dial, lean }, dt) {
      panel.position.x = smooth(panel.position.x, 0.156 * (dial - 1), dt);
      panel.rotation.z = -lean * 0.215;
    },
  };
}

function visor(g) {
  const tones = ['red', 'gold', 'blue'];
  box(g, 0.672, 0.057, 0.173, wood(), 0, 0.002, 0);
  cushion(g, 0, 0.249, -0.024, 0.647, 0.399, 0.057, enamel('green'), 0.024);
  const bands = [0.158, 0.334].map((y) => {
    box(g, 0.588, 0.129, 0.017, brass, 0, y - 0.063, 0.01);
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.113;
      button(g, x, y, 0.027, 0.046, 0.019, dark);
      button(g, x, y, 0.039, 0.039, 0.018, j % 4 === 0 ? enamel('gold') : sheet());
    }
    return tones.map((tone, i) => {
      const mark = at(0, y, 0.069 + i * 0.028, 0, g);
      box(mark, 0.101, 0.108, 0.019, enamel(tone), 0, -0.054, 0);
      button(mark, 0, 0, 0.017, 0.012, 0.014, brass);
      return mark;
    });
  });
  return {
    height: 0.262,
    tick({ high, low }, dt) {
      bands.forEach((row, j) =>
        row.forEach((m, i) => (m.position.x = smooth(m.position.x, ((j ? high : low)[i] - 2) * 0.113, dt))),
      );
    },
  };
}

function litter(g, entry) {
  const inside = entry.where === 'nook';
  const [x, y, originZ] = entry.point;
  const [tx] = places[inside ? 'slat' : 'gap'];
  const z = inside ? originZ : 18.35,
    tz = 18.35;
  const dx = tx - x,
    dz = tz - z,
    len = Math.hypot(dx, dz);
  const base = at(0, 0.014, 0, 0, g);
  const sling = at(0, 0.019, 0, 0, base);
  const passenger = resident(sling, 'mallow', true);
  cushion(base, 0, 0.009, 0, 0.186, 0.018, 0.344, mat('plaid', 0x9bc8b6), 0.008);
  for (const d of [-1, 1]) rod(base, [d * 0.087, 0.013, -0.194], [d * 0.087, 0.013, 0.242], 0.009, wood());
  // The sling runs on the same line as the real opening between slats.
  g.rotation.y = Math.atan2(dx, dz);
  let reach = 0;
  return {
    height: 0.091,
    actor: true,
    dispose: passenger.dispose,
    tick(entry, dt, t, p) {
      const ahead = ((p.x - x) * dx + (p.z - z) * dz) / len;
      const off = Math.abs((p.x - x) * dz - (p.z - z) * dx) / len;
      const target = off < 0.75 && ahead < len + 1 ? Math.max(0, Math.min(len - 0.061, ahead - 0.381)) : 0;
      reach = smooth(reach, target, dt);
      g.position.set(x + (reach * dx) / len, y, z + (reach * dz) / len);
      const narrow = Math.max(0, 1 - Math.abs(g.position.x + 15.8) * 1.79);
      base.scale.y = 1 - narrow * 0.411;
      passenger.tick(entry, dt, t, p);
    },
  };
}
function stopBox(g, tone, print, n) {
  const paint = enamel(tone);
  box(g, 0.31, 0.036, 0.202, wood(), 0, 0, 0);
  cyl(g, 0.046, 0.058, 0.207, teak(), 0, 0.034, 0);
  cyl(g, 0.057, 0.058, 0.026, brass, 0, 0.194, 0);
  cushion(g, 0, 0.362, 0, 0.37, 0.298, 0.238, paint, 0.026);
  box(g, 0.388, 0.015, 0.247, brass, 0, 0.476, 0);
  for (const d of [-1, 1]) box(g, 0.245, 0.032, 0.269, wood(), 0.103 * d, 0.539, 0).rotation.z = -d * 0.439;
  box(g, 0.26, 0.039, 0.019, dark, 0, 0.414, 0.123);
  box(g, 0.281, 0.011, 0.048, brass, 0, 0.454, 0.132);
  button(g, 0, 0.319, 0.127, 0.083, 0.014, brass);
  print(
    g,
    'nest' + n,
    (c, w, h) => {
      c.fillStyle = '#f9e7b9';
      c.fillRect(0, 0, w, h);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#1b3e3b';
      c.font = 'bold 162px Georgia,serif';
      c.fillText(n, w / 2, h / 2);
    },
    192,
    192,
    0.139,
    0.139,
    0,
    0.319,
    0.139,
    true,
  );
  const pin = at(0.199, 0.343, 0.015, 0, g);
  button(pin, 0, 0, 0.03, 0.02, 0.022, brass);
  box(pin, 0.017, 0.18, 0.019, brass, 0, 0, 0);
  box(pin, 0.093, 0.068, 0.021, enamel('red'), 0.042, 0.123, 0);
  return {
    height: 0.382,
    tick({ open }, dt) {
      pin.rotation.z = smooth(pin.rotation.z, open ? 0 : -1.54, dt);
    },
  };
}
function handle(g, tone) {
  cushion(g, 0, 0.022, 0, 0.229, 0.041, 0.169, wood(), 0.007);
  const grip = enamel(tone);
  for (const side of [-1, 1]) {
    rod(g, [side * 0.061, 0.041, 0], [side * 0.061, 0.174, 0], 0.012, brass);
    cyl(g, 0.019, 0.022, 0.022, bronze, side * 0.061, 0.041, 0, 12);
  }
  rod(g, [-0.087, 0.161, 0], [0.087, 0.161, 0], 0.023, grip);
  button(g, 0, 0.064, 0.044, 0.027, 0.027, brass);
  return { height: 0.138 };
}

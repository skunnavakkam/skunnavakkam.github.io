// Materials and hinges for the instruments. Every fitting is small enough
// for a cat to press. A hinge remains independent when the rest is batched.
import { THREE as T, mat, flat, canvasTex, box, cyl } from './engine.js';
import { mesh, rod, cushion } from './details.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { paints } from './events/stage.js';
export { at, arc, turned, mesh } from './details.js';
export { box, cyl } from './engine.js';
export { T };
export const tau = Math.PI * 2;
export function hinge(group) {
  group.userData.hinge = true;
  return group;
}
export function bar(...args) {
  const b = rod(...args);
  b.userData.shared = true;
  return b;
}
export function round(...args) {
  const c = cushion(...args);
  c.userData.shared = true;
  return c;
}
export function loop(g, m, x, y, z, r, thick = 0.004, n = 22) {
  const tor = mesh(g, new T.TorusGeometry(r, thick, 6, n), m, x, y, z);
  tor.rotation.x = Math.PI / 2;
  return tor;
}
export function bead(g, m, x, y, z, w, h = w, d = w, n = 12) {
  const s = mesh(g, new T.SphereGeometry(1, n, 9), m, x, y, z);
  s.scale.set(w, h, d);
  return s;
}
export function ground(g, m, w, d, y = 0.002, x = 0, z = 0) {
  const o = mesh(g, new T.PlaneGeometry(w, d), m.shade, x, y, z);
  o.rotation.x = -Math.PI / 2;
  o.receiveShadow = o.castShadow = false;
  return o;
}
export function release(g) {
  g.traverse((n) => {
    if (n.geometry && !n.userData.shared && !n.isSprite) n.geometry.dispose();
    if (n.userData.ownsPaint) n.material.dispose();
  });
  g.removeFromParent();
}
export function assemble(g) {
  // Only batch within a single joint and UV layout. The geometry of
  // a borrowed house fitting still belongs to the campus.
  const groups = new Map();
  g.updateWorldMatrix(true, true);
  const local = g.matrixWorld.clone().invert();
  function index(obj) {
    if (obj !== g && obj.userData.hinge) {
      assemble(obj);
      return;
    }
    if (obj.isSkinnedMesh || obj.isSprite) return;
    if (obj.isMesh && !obj.children.length && !obj.userData.ownsPaint && !obj.material.transparent) {
      const key = obj.material.id * 2 + Number(!!obj.geometry.index);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(obj);
    }
    for (const child of obj.children) index(child);
  }
  index(g);
  for (const pieces of groups.values())
    if (pieces.length > 2) {
      const list = pieces.map((p) => {
        const geo = p.userData.shared ? p.geometry.clone() : p.geometry;
        geo.applyMatrix4(p.matrixWorld.clone().premultiply(local));
        p.removeFromParent();
        return geo;
      });
      mesh(g, mergeGeometries(list), pieces[0].material);
      for (const geo of list) geo.dispose();
    }
}
export function fittings() {
  const own = [];
  const take = (m) => {
    own.push(m);
    return m;
  };
  const soft = (rgb, alpha) =>
    take(
      canvasTex(72, 72, (p) => {
        const a = p.createRadialGradient(36, 36, 0, 36, 36, 35);
        for (const [stop, value] of [
          [0, 1],
          [0.42, 0.69],
          [0.78, 0.17],
          [1, 0],
        ])
          a.addColorStop(stop, 'rgba(' + rgb + ',' + alpha * value + ')');
        p.fillStyle = a;
        p.fillRect(0, 0, 72, 72);
      }),
    );
  const etched = (w, h, draw) => {
    const map = take(canvasTex(w, h, draw));
    const material = take(
      new T.MeshStandardMaterial({
        map,
        roughness: 0.58,
        emissive: 0xffffff,
        emissiveMap: map,
        emissiveIntensity: 0.22,
      }),
    );
    return material;
  };
  const metal = (color, value = 0.47) => flat(color, { roughness: 0.275, metalness: value });
  const coat = (color) => flat(color, { roughness: 0.296, metalness: 0.052 });
  const light = (color) => flat(color, { emissive: color, emissiveIntensity: 0.77, roughness: 0.236 });
  const stage = etched(512, 192, (p, w, h) => {
    p.fillStyle = '#17362f';
    p.fillRect(0, 0, w, h);
    p.strokeStyle = p.fillStyle = '#efcd8f';
    p.lineWidth = 3;
    p.strokeRect(5, 5, w - 10, h - 10);
    p.lineWidth = 1;
    p.strokeRect(11, 12, w - 22, h - 24);
    const y = h / 2;
    for (const sign of [-1, 1]) {
      p.save();
      p.translate(w / 2, y);
      p.scale(sign, 1);
      for (let j = 0; j < 3; j++) {
        p.fillRect(87, (j - 1) * 9, 106, 2);
        p.beginPath();
        p.arc(196 + Math.abs(j - 1) * 12, (j - 1) * 9, 4, 0, tau);
        p.fill();
      }
      p.restore();
    }
    p.save();
    p.translate(w / 2, y);
    for (let i = 0; i < 16; i++) {
      p.rotate(tau / 16);
      p.beginPath();
      p.moveTo(0, 36);
      p.lineTo(5, 49);
      p.lineTo(0, i % 2 ? 69 : 59);
      p.lineTo(-5, 49);
      p.closePath();
      p.fill();
    }
    p.beginPath();
    p.arc(0, 0, 34, 0, tau);
    p.stroke();
    for (let i = 0; i < 4; i++) {
      p.beginPath();
      p.arc((i - 1.5) * 10, [4, -5, -10, 0][i], 3.7, 0, tau);
      p.fill();
    }
    p.restore();
  });
  // A small, directional coat map in texture space. The two bands of
  // ink follow the lay of each wing instead of a flat coat of paint.
  let seed = 37491;
  const dice = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const fibres = take(
    canvasTex(192, 192, (p, w, h) => {
      p.fillStyle = '#d4cfc9';
      p.fillRect(0, 0, w, h);
      for (let i = 0; i < 5900; i++) {
        const x = dice() * w,
          y = dice() * h;
        const length = 3 + dice() * 9;
        p.strokeStyle = dice() < 0.48 ? 'rgba(48,37,31,.29)' : 'rgba(255,252,236,.81)';
        p.lineWidth = 0.27 + dice() * 1.29;
        p.beginPath();
        p.moveTo(x, y);
        p.lineTo(x + length * 0.51, y + length * (0.29 + dice() * 0.76));
        p.stroke();
      }
    }),
  );
  const fur = (color) => take(new T.MeshStandardMaterial({ map: fibres, color, roughness: 0.925, metalness: 0 }));
  const plumes = take(
    canvasTex(192, 192, (p, w, h) => {
      const wash = p.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, '#674c71');
      wash.addColorStop(0.23, '#3e4265');
      wash.addColorStop(0.67, '#1d625b');
      wash.addColorStop(1, '#1b263b');
      p.fillStyle = wash;
      p.fillRect(0, 0, w, h);
      for (let y = 2; y < 192; y += 14)
        for (let i = 0; i < 13; i++) {
          const x = 16 * i + (y % 28 === 2 ? 0 : 8) + dice();
          p.fillStyle = 'rgba(17,18,39,.38)';
          p.beginPath();
          p.ellipse(x, y, 6.3, 9.8, -0.12, 0, tau);
          p.fill();
          if (dice() < 0.24) {
            p.fillStyle = '#ead995cd';
            p.beginPath();
            p.moveTo(x - 2.4, y + 4);
            p.lineTo(x + 1, y + 10);
            p.lineTo(x + 2.4, y + 4);
            p.fill();
          }
        }
    }),
  );
  const plume = take(
    new T.MeshStandardMaterial({
      map: plumes,
      emissiveMap: plumes,
      emissive: 0x706b5f,
      roughness: 0.66,
      metalness: 0.097,
    }),
  );
  const m = {
    halo: take(
      new T.SpriteMaterial({
        map: soft('255,219,133', 0.407),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
    shade: take(new T.MeshBasicMaterial({ map: soft('21,12,9', 0.75), transparent: true, depthWrite: false })),
    ebony: mat('woodtable', 0x542e1c),
    walnut: mat('deck', 0x994621),
    cherry: mat('oak', 0xb66a2d),
    maple: mat('woodtable', 0xf8bc6c),
    brass: metal(0xffce7a, 0.41),
    bronze: metal(0xaa6432),
    tin: metal(0xb4cdd0),
    copper: metal(0xcf7447),
    nickel: metal(0x514946),
    ivory: coat(0xffedc0),
    jade: coat(0x1b6255),
    dark: coat(0x132a30),
    wine: coat(0x812b30),
    blue: coat(0x335686),
    verm: coat(0xdc5632),
    pearl: coat(0xf6fff8),
    ink: coat(0x090c10),
    sable: flat(0x31283a),
    fur: fur(0x827b78),
    lightFur: fur(0xfffaf2),
    sock: fur(0x493738),
    plume,
    pink: coat(0xe39888),
    green: flat(0x316755),
    sun: light(0xffbd4a),
    teal: light(0x56e8cf),
    cool: light(0x9bc6ff),
    wool: mat('wool', 0x693027),
    felt: mat('sail', 0x163729),
    rug: mat('plaid', 0x93543d),
    tie: mat('plaid', 0x38618b),
    rose: mat('plaid', 0xaa3131),
    enamel: paints.map((c) => coat(c)),
    gem: paints.map(light),
    stage,
  };
  return {
    m,
    dispose() {
      for (const x of own) x.dispose();
    },
  };
}

export function woodblock(g, m, w, d, color = m.walnut) {
  ground(g, m, w * 1.55, d * 1.56);
  round(g, 0, 0.029, 0, w, 0.048, d, m.ebony, 0.012);
  box(g, w + 0.003, 0.006, d + 0.003, m.brass, 0, 0.038, 0);
  round(g, 0, 0.052, 0, w * 0.961, 0.015, d * 0.961, color, 0.006);
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) cyl(g, 0.005, 0.005, 0.004, m.brass, dx * (w * 0.447), 0.058, dz * (d * 0.436), 8);
}

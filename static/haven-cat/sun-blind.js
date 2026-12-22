import { THREE as T, canvasTex, flat, mat, box, cyl } from './engine.js';
import { at, mesh, rod, turned } from './details.js';
import { places } from './sills.js';

const { PI, cos, sin } = Math;
const rodHeight = 2.47,
  dropSide = -0.6;

// The blind belongs to this window even before and after Kite's experiment.
// Mount it just inside the sill. Gathering it leaves the open sash usable.
export function sunBlind(W, player, getThread) {
  const { x, y, z, dir } = places.cane;
  const group = at(x, y, z, dir);
  group.name = 'Bayes linen blind';
  const wood = mat('oak', 0x9b6440),
    brass = flat(0xd6a153, { metalness: 0.36, roughness: 0.37 });
  const thread = flat(0xf2d7ab),
    cord = mat('linen', 0xbc5a33);
  box(group, 1.54, 0.081, 0.129, wood, 0, rodHeight - 0.024, -0.225);
  for (const side of [-1, 1]) {
    box(group, 0.059, 0.095, 0.2, wood, side * 0.722, rodHeight - 0.045, -0.302);
    box(group, 0.039, 0.064, 0.139, brass, side * 0.723, rodHeight - 0.019, -0.223);
  }
  const cloth = canvasTex(
    768,
    896,
    (c, w, h) => {
      c.fillStyle = '#ffe9bf';
      c.globalAlpha = 0.35;
      c.fillRect(0, 0, w, h);
      c.globalAlpha = 1;
      c.fillStyle = '#7b552e30';
      for (const x of [0, 12, w - 3, w - 15]) c.fillRect(x, 0, 3, h);
      c.fillStyle = '#28504d';
      for (const [d, s] of [
        [17, 5],
        [26, 14],
        [45, 3],
        [68, 3],
        [98, 5],
        [109, 2],
      ])
        c.fillRect(0, h - d - s, w, s);
      c.fillStyle = '#ac592e';
      for (let k = 0; k < 16; k++) {
        const u = 24 + k * 48;
        c.beginPath();
        c.moveTo(u - 13, h - 83);
        c.lineTo(u, h - 93);
        c.lineTo(u + 13, h - 83);
        c.lineTo(u, h - 73);
        c.closePath();
        c.fill();
        c.fillRect(u + 21, h - 86, 6, 6);
      }
      for (let f = 1; f < 7; f++) {
        const y = (f * h) / 7;
        const g = c.createLinearGradient(0, y - 20, 0, y + 21);
        g.addColorStop(0, '#fff8ef00');
        g.addColorStop(0.33, '#fffdf996');
        g.addColorStop(0.56, '#88633c49');
        g.addColorStop(1, '#77634500');
        c.fillStyle = g;
        c.fillRect(0, y - 20, w, 41);
      }
    },
    'linen',
  );
  const fabric = flat(0xfff3df, { map: cloth, side: T.DoubleSide, roughness: 1 });
  const geometry = new T.PlaneGeometry(1.393, 1, 22, 84);
  const hem = at(0, rodHeight, -0.178, 0, group);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i),
      v = 0.5 - pos.getY(i);
    const crease = -0.014 * cos(14 * PI * v) + 0.009 * sin(28 * PI * v);
    const sag = 0.011 * v * (cos(9.6 * u) + 0.38 * cos(15 * u)) * (1 - v ** 9);
    pos.setXYZ(i, u, -v - sag, crease + 0.009 * sin(u * 22 + 0.58 * v) + 0.007 * cos(8 * u));
  }
  geometry.computeVertexNormals();
  mesh(hem, geometry, fabric);
  const rail = at(0, 0, -0.177, 0, group);
  rod(rail, [-0.692, 0, 0], [0.692, 0, 0], 0.0165, wood);
  for (const u of [-0.675, 0.675]) cyl(rail, 0.022, 0.022, 0.049, brass, u, -0.0245, 0, 12).rotation.z = PI / 2;
  const pull = at(dropSide, rodHeight, -0.091, 0, group);
  const rope = cyl(pull, 0.006, 0.006, 1, thread, 0, -1, 0, 6);
  const handle = at(0, -2.095, 0, 0, pull);
  turned(
    handle,
    0,
    0,
    0,
    [
      [0, 0.047],
      [0.014, 0.045],
      [0.021, 0.032],
      [0.019, 0.014],
      [0.026, 0.006],
      [0.026, -0.007],
      [0.014, -0.013],
    ],
    brass,
    14,
  );
  mesh(handle, new T.TorusGeometry(0.054, 0.011, 7, 24), brass, 0, -0.058, 0);
  cyl(handle, 0.02, 0.015, 0.027, cord, 0, -0.138, 0);
  cyl(handle, 0.016, 0.038, 0.095, cord, 0, -0.228, 0, 13);
  cyl(handle, 0.022, 0.022, 0.011, brass, 0, -0.153, 0);
  let bottom = 1.847;
  W.tickers.push((dt, t) => {
    const p = player.pos;
    group.visible = Math.abs(p.x - x) < 19 && Math.abs(p.z - z) < 18;
    if (!group.visible) return;
    const r = getThread();
    const observing = r?.episode === 1 && (r.stage === 2 || r.stage === 3);
    const doubled = r?.decisions?.blind || r?.stage === 3;
    const passing = p.y > 0.17 && Math.abs(p.z - z) < 1.01 && Math.abs(p.x + 6.66) < 1.3;
    const target = passing || !observing ? 1.847 : doubled ? 0.843 : 1.32;
    bottom += (target - bottom) * (1 - Math.exp(-dt * (passing ? 24 : 5.1)));
    hem.scale.y = rodHeight - bottom;
    rail.position.y = bottom;
    pull.rotation.z = 0.016 * sin(t * 1.97) + 0.005 * cos(t * 3.1);
    const length = observing ? 2.02 : 0.72;
    rope.scale.y += (length - rope.scale.y) * (1 - Math.exp(-dt * 4.9));
    rope.position.y = -rope.scale.y * 0.5;
    handle.position.y = -rope.scale.y;
  });
}

export function blindView() {
  return {
    eye: new T.Vector3(-4.28, 1.02, 33.87),
    focus: new T.Vector3(-6.39, 1.18, 33.51),
    fov: innerWidth < innerHeight ? 74 : 58,
    detail: true,
  };
}

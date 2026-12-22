import {
  T,
  at,
  mesh,
  box,
  rod,
  mat,
  brass,
  copper,
  iron,
  trim,
  marble,
  ring,
  sprig,
  lantern,
  haze,
} from './annex-art.js';
const { PI, sin, cos } = Math;
function rib(g, v) {
  const a = at(0, 0, v, 0, g);
  const s = new T.Shape();
  s.moveTo(-5.842, 3.162);
  s.quadraticCurveTo(0, 4.811, 5.842, 3.162);
  s.lineTo(5.842, 3.469);
  s.quadraticCurveTo(0, 5.136, -5.842, 3.469);
  s.closePath();
  const geom = new T.ExtrudeGeometry(s, { depth: 0.211, bevelEnabled: false, curveSegments: 21 });
  const uv = geom.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.396 * uv.getX(i), 0.396 * uv.getY(i));
  mesh(a, geom, mat('sandstone', 0xc7a578), 0, 0, -0.109);
  const y = (x) => 3.175 + 0.832 * (1 - (x * x) / (5.842 * 5.842));
  for (let i = 0; i < 21; i++) {
    const x = -5.842 + (11.684 * i) / 21,
      u = x + 11.684 / 21;
    rod(a, [x, y(x), 0], [u, y(u), 0], 0.035, copper());
    if (i % 3 === 1) box(a, 0.046, 0.247, 0.234, trim(), x, y(x), 0).rotation.z = -x * 0.041;
  }
}
export function vault(r) {
  const g = r.fixed;
  for (const v of [-3.274, 0, 3.274]) {
    rib(g, v);
    if (!v) continue;
    for (const side of [-1, 1]) {
      const x = side * 5.689;
      box(g, 0.304, 3.329, 0.383, marble(), x, 0.036, v, 1.613);
      box(g, 0.314, 2.827, 0.157, mat('siding', 0x465c59), x, 0.246, v);
      for (const h of [0.076, 0.248, 2.976, 3.181]) box(g, 0.387, 0.072, 0.457, brass(), x, h, v);
      if ((v < 0 && side === 1) || (v > 0 && side === -1))
        sprig(g, 'ivy', x - 0.16 * side, 2.084, v, 0.969, side < 0 ? PI / 2 : -PI / 2);
    }
  }
  if ([1, 5, 8, 9, 11].includes(r.id)) {
    const lanterns = at(0, 3.266, 0, 0, g);
    ring(lanterns, 0, 0, 0, 0.906, 0.047, brass(), true);
    for (let i = 0; i < 8; i++) {
      const theta = PI * 0.25 * i;
      const x = 0.924 * cos(theta),
        z = 0.924 * sin(theta);
      if (i % 2 === 0) rod(lanterns, [0, 0.772, 0], [x, 0, z], 0.014, iron());
      lantern(lanterns, x, 0.012, z, 0.613, 0xffc977);
    }
    haze(r.live, 0, 3.389, 0, 3.186, 0xffb25c, 0.268);
  }
}

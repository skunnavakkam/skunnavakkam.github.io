// Two fallen leaves race on the actual surface of the fountain. Their
// silhouettes, veins and curled edges are designed for a close view.
import { THREE as T, canvasTex } from './engine.js';
import { mesh } from './details.js';
import { CX, CZ, LEVEL } from './basin.js';
const { sin, cos, PI, abs, atan2, min, max } = Math;

function leafArt(g, maple) {
  g.translate(128, 156);
  const fill = g.createLinearGradient(-62, -112, 34, 60);
  fill.addColorStop(0, maple ? '#ff783a' : '#ffe981');
  fill.addColorStop(0.5, maple ? '#e33116' : '#ffc829');
  fill.addColorStop(1, maple ? '#951912' : '#df7e09');
  g.fillStyle = fill;
  const vein = maple ? '#ffb862' : '#fff3a2';
  const edge = maple ? '#be3611' : '#d78904';
  g.beginPath();
  if (maple) {
    const half = [
      [0, -139],
      [14, -103],
      [27, -111],
      [25, -87],
      [41, -93],
      [29, -53],
      [50, -64],
      [59, -86],
      [66, -68],
      [98, -77],
      [84, -49],
      [103, -45],
      [75, -27],
      [93, -24],
      [111, -32],
      [106, -16],
      [123, -10],
      [92, 8],
      [102, 14],
      [67, 21],
      [72, 32],
      [42, 27],
      [21, 18],
      [0, 13],
    ];
    for (const [x, y] of half) g.lineTo(x, y);
    for (const [x, y] of half.reverse()) g.lineTo(-x, y);
  } else {
    g.moveTo(0, 18);
    g.bezierCurveTo(-14, 3, -93, -14, -117, -49);
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * 2.1 - 1.05;
      const r = 138 + 3 * sin(i * 2.56) + 4 * sin(i * 1.01) - max(0, 28 - abs(a) * 300);
      g.lineTo(r * sin(a), 14 - r * cos(a));
    }
    g.bezierCurveTo(93, -14, 14, 3, 0, 18);
  }
  g.closePath();
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 3;
  g.stroke();
  g.save();
  g.clip();
  g.strokeStyle = vein;
  g.lineCap = 'round';
  function line(ax, ay, bx, by, w) {
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
  }
  if (maple) {
    for (const s of [1, -1]) {
      line(0, 13, 96 * s, -75, 2.7);
      line(0, 13, s * 114, -10, 2.3);
      line(0, -38, s * 29, -82, 1.5);
      line(0, -68, s * 24, -99, 1.3);
      line(46 * s, -30, 59 * s, -76, 1.4);
      line(47 * s, -30, 88 * s, -42, 1.3);
      line(36 * s, 6, 72 * s, 25, 1.5);
      line(61 * s, 0, 102 * s, -22, 1.4);
    }
    line(0, 14, 0, -136, 3.3);
  } else {
    for (let i = -14; i <= 14; i++) {
      const a = i * 0.079;
      line(0, 19, sin(a) * 155, 18 - cos(a) * 155, i % 3 ? 0.93 : 1.72);
    }
  }
  g.restore();
  g.strokeStyle = maple ? '#a84c20' : '#f4b032';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(0, 10);
  g.quadraticCurveTo(-4, 53, 19, 80);
  g.stroke();
}
function makeLeaf(group, maple) {
  const texture = canvasTex(256, 256, (g) => leafArt(g, maple));
  texture.anisotropy = 4;
  const geo = new T.PlaneGeometry(0.17, 0.17, 12, 12).rotateX(-PI / 2);
  const v = geo.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      z = v.getZ(i);
    v.setY(i, x * x * 0.85 + z * z * 0.52 + 0.00165 * sin(x * 127 + z * 42));
  }
  geo.computeVertexNormals();
  return mesh(
    group,
    geo,
    new T.MeshStandardMaterial({
      map: texture,
      emissiveMap: texture,
      emissive: 0xffffff,
      emissiveIntensity: 0.25,
      alphaTest: 0.51,
      side: T.DoubleSide,
      roughness: 0.52,
    }),
  );
}

export const raceTime = 4.25;
export function fallenLeaves(pool, waves) {
  const leaves = [makeLeaf(pool, true), makeLeaf(pool, false)];
  for (const m of leaves) m.visible = false;
  // The pads live to the south-east. Pick the nearest unobstructed bay
  // between two jets so the race can be seen from either bank.
  let angle, wind, draw;
  function start(p, winner) {
    const a = atan2(p.z - CZ, p.x - CX);
    const bay = PI / 4;
    angle = (Math.floor(a / bay) + 0.5) * bay;
    if (angle > 0 && angle < 2.28) angle = a < 1.18 ? -bay / 2 : 3.5 * bay;
    draw = winner;
    wind = Math.random() * 2 * PI;
  }
  function update(time) {
    const u = min(1, max(0, (time - 0.5) / (raceTime - 0.5)));
    const drift = 0.035 * sin(u * 6 + wind) + 0.024 * cos(u * 12);
    for (let i = 0; i < 2; i++) {
      const leaf = leaves[i],
        side = i ? 1 : -1;
      leaf.visible = time >= 0 && time < 8;
      if (!leaf.visible) continue;
      const win = draw === (i ? 'ginkgo' : 'maple');
      const advance = 0.564 * u + (win ? 0 : -0.157 * Math.pow(u, 3));
      const bob = 0.06 * sin(PI * u) * sin(wind + u * 8.9);
      const r = 0.605 + advance + side * bob - 0.028 * max(time - raceTime, 0);
      const a = angle + side * (0.149 / r + 0.025 * sin(11 * u + wind)) + drift;
      const x = r * cos(a),
        z = r * sin(a);
      leaf.position.set(x, LEVEL + 0.005 + waves.at(x, z), z);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.set(
        (waves.at(x, z - 0.053) - waves.at(x, z + 0.053)) * 6,
        -a + side * (0.782 + 0.56 * sin(time * 1.397 + wind)),
        (waves.at(x + 0.05, z) - waves.at(x - 0.05, z)) * 6,
      );
      leaf.scale.setScalar(min(1, (time + 0.05) * 4, max(0, 8 - time)));
    }
  }
  function frame(camera) {
    const dx = cos(angle),
      dz = sin(angle);
    camera.position.set(CX + 1.372 * dx, 1.33, CZ + 1.372 * dz);
    camera.lookAt(CX + 0.934 * dx, 0.339, CZ + 0.934 * dz);
    camera.fov = (360 / PI) * Math.atan(max(0.438, 0.325 / camera.aspect));
    camera.updateProjectionMatrix();
  }
  return { start, update, frame };
}

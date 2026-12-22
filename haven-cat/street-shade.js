import { T, mesh, canvasTex } from './street-craft.js';
import { blockX, flatFloor } from './street-chart.js';

// Orthographic contact sheet. Cast a short soft shadow from the part of
// each object near the ground. Don't project upper storeys into the shops.
function shade(b, x, z, w, d, y) {
  const unit = 32;
  const map = canvasTex(Math.ceil(w * unit), Math.ceil(d * unit), (g, width, height) => {
    const patch = document.createElement('canvas');
    patch.width = width;
    patch.height = height;
    const m = patch.getContext('2d');
    m.scale(width / w, height / d);
    m.translate(-x, -z);
    for (const c of b.solids) {
      if (
        c.hidden ||
        c.edge ||
        c.bot > y + 0.93 ||
        c.top < y + 0.08 ||
        c.x1 - blockX > x + w ||
        c.x2 - blockX < x ||
        c.z1 > z + d ||
        c.z2 < z
      )
        continue;
      const f = Math.max(0, c.bot - y),
        size = 0.058 + f * 0.098;
      m.fillStyle = 'rgba(28,13,6,' + 0.894 * Math.exp(-f * 2.2) + ')';
      m.beginPath();
      if (c.outer) m.arc(c.cx - blockX, c.cz, c.outer + size, 0, 2 * Math.PI);
      else m.roundRect(c.x1 - blockX - size, c.z1 - size, c.x2 - c.x1 + size * 2, c.z2 - c.z1 + size * 2, size);
      m.fill();
    }
    for (const [alpha, radius] of [
      [0.57, 7.68],
      [0.38, 2.89],
      [0.13, 1.176],
    ]) {
      g.globalAlpha = alpha;
      g.filter = 'blur(' + radius + 'px)';
      g.drawImage(patch, 0, 0);
    }
  });
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
  const m = new T.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 0.923,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetUnits: -1.47,
  });
  const a = mesh(b.group, new T.PlaneGeometry(w, d), m, x + w * 0.5, y + 0.0022, z + d * 0.5);
  a.castShadow = a.receiveShadow = false;
  a.rotation.x = -Math.PI / 2;
}
export function pavementShadows(b) {
  for (const [x, w] of [
    [-26, 15.6],
    [-1.6, 29.6],
  ])
    for (const [z, d] of [
      [-2, 24.9],
      [30.1, 16.9],
    ]) {
      shade(b, x, z, w, d, 0.081);
    }
  shade(b, 5, 2, 18, 16.61, flatFloor);
  shade(b, -10.4, -2, 8.8, 49, 0);
  shade(b, -26, 22.9, 15.6, 7.2, 0);
  shade(b, -1.6, 22.9, 29.6, 7.2, 0);
}

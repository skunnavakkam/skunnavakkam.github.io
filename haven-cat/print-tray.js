import { THREE as T, box, cyl, mat, flat, canvasTex, floors } from './engine.js';
import { at, mesh } from './details.js';
import { releaseModel } from './field-view.js';

const ink = '#163c39',
  vellum = '#ffefc9',
  red = '#a94229',
  gold = '#dfbc6d';
function print(c, x, y, cat, scale = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(cat ? -0.11 : 0.19);
  c.scale(scale, scale);
  const dot = (u, v, w, h = w, a = 0) => {
    c.beginPath();
    c.ellipse(u, v, w, h, a, 0, Math.PI * 2);
    c.fill();
  };
  if (cat) {
    dot(0, 6, 21, 13);
    dot(-16, 13, 12, 10, 0.37);
    dot(16, 13, 12, 10, -0.37);
    dot(0, -1, 15, 14);
    for (let i = 0; i < 4; i++) {
      const k = i - 1.5;
      dot(k * 19, -30 + k * k * 6.9, 8, 12, k * 0.37);
    }
  } else {
    dot(0, 4, 14, 13);
    dot(-10, 12, 9, 10);
    dot(10, 12, 9, 10);
    dot(2, 22, 8);
    for (let i = 0; i < 5; i++) {
      const k = i - 2;
      dot(14 * k, -24 + k * k * 6, 4.5, 13, k * 0.45);
    }
  }
  c.restore();
}

function plate(c, x, y, v, fixed) {
  const empty = v === '.';
  const grad = c.createLinearGradient(x - 42, y - 79, x + 55, y + 86);
  const cat = v === 'c';
  grad.addColorStop(0, empty ? '#fef4d8' : cat ? '#eb744b' : '#318f8b');
  grad.addColorStop(1, empty ? '#deb888' : cat ? '#ac341f' : '#115363');
  c.fillStyle = '#39291e';
  c.beginPath();
  c.roundRect(x - 80, y - 79, 160, 163, 11);
  c.fill();
  c.fillStyle = grad;
  c.beginPath();
  c.roundRect(x - 79, y - 79, 158, 158, 11);
  c.fill();
  c.strokeStyle = empty ? '#805a2d88' : '#ffd98899';
  c.lineWidth = 2;
  c.strokeRect(x - 69, y - 69, 138, 138);
  if (empty) {
    c.fillStyle = '#88632d73';
    c.beginPath();
    c.arc(x, y, 5, 0, Math.PI * 2);
    c.fill();
  } else {
    c.fillStyle = cat ? '#fff4dd' : '#cfefdb';
    print(c, x, y + 3, cat, cat ? 1.22 : 1.14);
  }
  if (fixed) {
    for (const a of [-1, 1]) {
      c.fillStyle = '#613722';
      c.fillRect(x + a * 59 - 10, y + a * 68 - 6, 21, 14);
      c.fillStyle = '#ffdc72';
      c.fillRect(x + a * 59 - 9, y + a * 68 - 6, 18, 10);
      c.fillStyle = '#fff6b5';
      c.fillRect(x + a * 59 - 9, y + a * 68 - 6, 18, 2);
    }
  }
}
function margin(c, x, y, angle, total, now, full) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const bad = now > total || (now < total && full);
  const fit = now === total;
  c.strokeStyle = gold;
  c.lineWidth = 2;
  c.fillStyle = bad ? '#943321' : fit ? '#217866' : ink;
  c.beginPath();
  c.roundRect(-79, -32, 158, 64, 12);
  c.fill();
  c.stroke();
  c.fillStyle = bad ? '#fff2e9' : fit ? '#d1ffb4' : vellum;
  c.font = 'bold 51px Georgia';
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.fillText(now + ' / ' + total, 4, 2);
  c.restore();
}

// A single replaceable sheet. Redraw the tally only when the impression
// changes, and leave the selection to a separate, moving brass frame.
export function printTray(parent, p, size, cell, initial) {
  const border = cell * 0.568,
    inner = size * cell,
    side = inner + 2 * border;
  const bounds = { x1: p.x - side / 2, x2: p.x + side / 2, z1: p.z - side / 2, z2: p.z + side / 2 };
  const base = Math.max(
    0,
    ...floors
      .filter((k) => k.x1 <= bounds.x2 && k.x2 >= bounds.x1 && k.z1 <= bounds.z2 && k.z2 >= bounds.z1)
      .map((k) => k.y),
  );
  const g = at(p.x, base + 0.011, p.z, 0, parent);
  bounds.y = base + 0.019;
  floors.push(bounds);
  const wood = mat('oak', 0x9e694d),
    brass = flat(0xdeb364, { metalness: 0.44, roughness: 0.328 });
  box(g, side + 0.088, 0.015, side + 0.088, wood, 0, -0.011, 0, 1.4);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) cyl(g, 0.024, 0.027, 0.012, brass, (a * side) / 2, 0.002, (b * side) / 2, 16);
    box(g, side, 0.01, 0.011, brass, 0, 0.003, (a * side) / 2);
    box(g, 0.011, 0.01, side, brass, (a * side) / 2, 0.003, 0);
  }
  const unit = 176;
  const dim = Math.round((side / cell) * unit);
  const map = canvasTex(dim, dim, () => {});
  const material = new T.MeshStandardMaterial({
    map,
    polygonOffset: true,
    polygonOffsetUnits: -2,
    roughness: 0.806,
    emissive: 0xffffff,
    emissiveMap: map,
    emissiveIntensity: 0.195,
  });
  const sheet = mesh(g, new T.PlaneGeometry(side, side), material, 0, 0.008, 0);
  sheet.rotation.x = -Math.PI / 2;
  const ring = at(0, 0.017, 0, 0, g);
  const brassEdge = new T.MeshBasicMaterial({ color: 0xffed89 });
  for (const a of [-1, 1]) {
    const at = a * cell * 0.461;
    box(ring, cell * 0.951, 0.006, 0.023, brassEdge, 0, 0, at);
    box(ring, 0.023, 0.006, cell * 0.951, brassEdge, at, 0, 0);
  }
  const ctx = map.image.getContext('2d');
  const centre = (i) => (i - (size - 1) * 0.5) * unit;
  function draw(s, counts) {
    const c = ctx;
    c.save();
    c.fillStyle = '#0f3335';
    c.fillRect(0, 0, dim, dim);
    c.strokeStyle = gold;
    c.lineWidth = 3;
    c.strokeRect(9, 9, dim - 18, dim - 18);
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        c.fillStyle = red;
        print(c, dim / 2 + sx * (dim / 2 - 55), dim / 2 + sy * (dim / 2 - 55), true, 0.96);
      }
    c.translate(dim / 2, dim / 2);
    c.strokeRect((-size * unit) / 2, (-size * unit) / 2, size * unit, size * unit);
    for (let i = 0; i < s.length; i++)
      plate(c, centre(i % size), centre(Math.floor(i / size)), s[i], initial[i] !== '.');
    const edge = dim / 2 - 53;
    for (let i = 0; i < size; i++) {
      const row = counts[i],
        col = counts[i + size];
      margin(c, -edge, centre(i), Math.PI / 2, ...row);
      margin(c, edge, centre(i), -Math.PI / 2, ...row);
      margin(c, centre(i), -edge, 0, ...col);
      margin(c, centre(i), edge, Math.PI, ...col);
    }
    c.restore();
    map.needsUpdate = true;
  }
  function update(i, t) {
    ring.visible = i >= 0;
    if (i >= 0) {
      ring.position.x = (centre(i % size) * cell) / unit;
      ring.position.z = (centre(Math.floor(i / size)) * cell) / unit;
    }
    brassEdge.color.setRGB(1, 0.821 + 0.07 * Math.sin(t * 3.32), 0.22);
  }
  function dispose() {
    const i = floors.indexOf(bounds);
    if (i >= 0) floors.splice(i, 1);
    releaseModel(g);
    map.dispose();
    material.dispose();
    brassEdge.dispose();
  }
  return { draw, update, dispose, side };
}

import { loftSheet, surveyKey, labelLayer } from './upper-plan.js';
import { annexFloor } from './annex-space.js';
// The journal and the compass use one survey, with north toward -Z.
import { buildings } from './world.js';
import { P } from './player.js';
import { active, destination, tracked, flags, searchAreas, investigating } from './story.js';
import { blankets } from './rooms.js';
import { route } from './paths.js';
import { groundPlan } from './minimap.js';
const $ = (id) => document.getElementById(id);
const paper = $('map'),
  g = paper.getContext('2d');
const ink = '#081a25',
  cream = '#fff2cd',
  gold = '#ffda84',
  mint = '#81f3e1';
const { PI, max, min, hypot } = Math;
const clamp = (v, a, b) => min(b, max(v, a));
const baseX = 4.4,
  baseZ = 13.8;
let width,
  height,
  base,
  scale,
  zoom = 1,
  cx = baseX,
  cz = baseZ;
const X = (x) => width / 2 + (x - cx) * scale,
  Y = (z) => height / 2 + (z - cz) * scale;
let sheetNumber;
const floorSwitch = $('floorSwitch');
const sheets = ['Ground', 'Roofs', 'Loft', 'Inn rooms'];
const pointers = new Map();
const places = [
  ['Eigenspace', -14.72, -13.37, 1],
  ['Gym', -17.7, -1.8, 0],
  ['Corner room', -16.89, 5, 0, 8.9],
  ['Darwin Den', -14.38, 13.88, 1],
  ['Cantor', -20.2, 22.85, 1],
  ['Aumann Hall', 9.96, 6.46, 1],
  ['Bayes House', 6.65, 32.35, 1],
  ['Rat Park', -15.12, 40.32, 2],
  ['Rose Garden', 5.8, 46.88, 2],
  ['Terrace', 17.94, 32.26, 2],
  ['Inn Garden', 25.22, 10.57, 2],
  ['Courtyard', -5.19, 5.53, 2, 7.74],
  ['Deck', -4.51, 22.02, 0, 7],
  ['Gazebo', -3.38, 17.89, 0, 11.5],
  ['Sunroom', -4.2, 33, 0, 15.4],
  ['Fountain', 4, 41.83, 0, 17.4],
  ['Stage', -24.18, 38.35, 0, 20],
];
function line(x, y, x2, y2, color, size = 1) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x2, y2);
  g.strokeStyle = color;
  g.lineWidth = size;
  g.stroke();
}
function circle(x, y, r, color, border, w = 1) {
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  if (color) {
    g.fillStyle = color;
    g.fill();
  }
  if (border) {
    g.lineWidth = w;
    g.strokeStyle = border;
    g.stroke();
  }
}
function label(caption, x, y, font, color = cream, halo = ink) {
  g.font = font;
  if (halo) {
    g.strokeStyle = halo;
    g.lineWidth = 3.6;
    g.strokeText(caption, x, y);
  }
  g.fillStyle = color;
  g.fillText(caption, x, y);
}
function rose(x, y, r) {
  g.save();
  g.translate(x, y);
  circle(0, 0, r * 0.69, null, '#b5dec45c');
  circle(0, 0, r * 0.82, null, '#cfbd855c');
  for (let i = 0; i < 32; i++) {
    g.rotate(PI / 16);
    line(0, r * 0.69, 0, r * (i % 4 === 3 ? 0.96 : 0.795), '#ead59a87');
  }
  for (let i = 0; i < 8; i++) {
    const a = i % 2 ? 0.53 : i === 0 ? 1.07 : 0.98;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-r * 0.143, -r * 0.126);
    g.lineTo(0, -r * a);
    g.fillStyle = i === 0 ? mint : i % 2 ? '#7d968f' : '#f8d28d';
    g.fill();
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(r * 0.143, -r * 0.126);
    g.lineTo(0, -r * a);
    g.fillStyle = i === 0 ? '#419e93' : '#81775f';
    g.fill();
    g.rotate(PI / 4);
  }
  circle(0, 0, 0.095 * r, gold, ink, 1.65);
  label('N', 0, -r - 10, '900 13px Nunito', mint);
  g.restore();
}
function player(x, y, r) {
  g.save();
  g.translate(x, y);
  const angle = PI - P.yaw;
  g.rotate(angle);
  const light = g.createRadialGradient(0, 0, r * 0.41, 0, 0, r * 3.45);
  light.addColorStop(0, '#69ffe1aa');
  light.addColorStop(1, '#55ffd100');
  g.fillStyle = light;
  g.beginPath();
  g.moveTo(0, 0);
  g.arc(0, 0, r * 3.45, -PI * 0.696, -PI * 0.304);
  g.fill();
  circle(0, 0, r, ink, '#e0fff2', 1.5);
  g.beginPath();
  g.moveTo(0, -r * 1.37);
  g.lineTo(r * 0.708, r * 0.68);
  g.lineTo(0, r * 0.392);
  g.lineTo(-r * 0.708, r * 0.68);
  g.closePath();
  g.strokeStyle = ink;
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = mint;
  g.fill();
  g.restore();
}
function drawRoad(name, x, z, angle) {
  g.save();
  g.translate(X(x), Y(z));
  g.rotate(angle);
  label(name, 0, 0, 'italic 700 ' + clamp(scale * 1.28, 13, 19) + 'px Alegreya', '#aac2bd');
  g.restore();
}
function mappedLeads() {
  return investigating() ? [tracked()].filter(Boolean) : active();
}
function neighbourhoods(page) {
  const targets = mappedLeads(),
    current = tracked();
  for (const task of targets)
    for (const dest of searchAreas(task)) {
      if (page && task.level != null && task.level !== page.level) continue;
      const x = X(dest[0]),
        y = Y(dest.at(-1)),
        r = max(12, task.search * scale);
      const on = task === current;
      g.save();
      const fill = g.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, on ? '#ffca5233' : '#ffca5214');
      fill.addColorStop(1, on ? '#ffca5261' : '#ffca5230');
      g.setLineDash([6, 4]);
      circle(x, y, r, fill, on ? gold : '#ffdf8cbb', on ? 2 : 1.4);
      g.restore();
    }
  if (route.points.length) {
    g.save();
    g.beginPath();
    g.moveTo(X(P.pos.x), Y(P.pos.z));
    for (const [x, z] of route.points) g.lineTo(X(x), Y(z));
    g.lineWidth = 5;
    g.strokeStyle = '#092230b0';
    g.stroke();
    g.setLineDash([2, 7]);
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.strokeStyle = gold;
    g.stroke();
    g.restore();
  }
}
export function updatePlace(visit = annexFloor()) {
  const mapTitle = visit?.atlas?.title ?? visit?.mapTitle ?? 'Lighthaven';
  if ($('placeName').textContent !== mapTitle) $('placeName').textContent = mapTitle;
}
export function drawMap() {
  const w = paper.clientWidth,
    h = paper.clientHeight;
  if (!w || !h) return;
  const dpr = min(devicePixelRatio || 1, 2.5);
  if (paper.width !== Math.round(w * dpr) || paper.height !== Math.round(h * dpr)) {
    paper.width = Math.round(w * dpr);
    paper.height = Math.round(h * dpr);
  }
  width = w;
  height = h;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  const inset = w < 515 ? 13 : 27;
  const visit = annexFloor(),
    atlas = visit?.atlas;
  const page = atlas?.pages[sheetNumber ?? atlas.level()];
  updatePlace(visit);
  $('doorLegend').hidden = !!visit && !visit.mapDoors;
  $('tramLegend').hidden = !visit?.rail || visit.rail.driving;
  $('switchLegend').hidden = !visit?.rail;
  $('mapFit').setAttribute('aria-label', visit ? 'Show whole area' : 'Show whole campus');
  $('mapFit').title = $('mapFit').getAttribute('aria-label');
  const local = page ?? visit;
  const rooms = !local && (surveyKey(P.pos, sheetNumber) & 3) === 3;
  base = min(
    (w - inset * 2) / (local?.fitWidth ?? local?.width ?? (rooms ? 23.1 : 61)),
    (h - 22) / (local?.fitDepth ?? local?.depth ?? (rooms ? 23.2 : 72)),
  );
  scale = base * zoom;
  if (zoom === 1) {
    cx = local?.cx ?? (rooms ? 9.85 : baseX);
    cz = local?.cz ?? (rooms ? 5.65 : baseZ);
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  // Ten metre survey lines. Anchor them to the ground when panning.
  for (let x = Math.floor(cx / 10) * 10 - 120; x <= cx + 120; x += 10) line(X(x), 0, X(x), h, '#8eaeae12');
  for (let z = -100; z <= 115; z += 10) line(0, Y(z), w, Y(z), '#8eaeae12');
  g.save();
  g.shadowColor = '#020d18bb';
  g.shadowBlur = 13;
  const unlocked = local ? 0 : surveyKey(P.pos, 1);
  const upper = unlocked ? surveyKey(P.pos, sheetNumber) : 0;
  floorSwitch.hidden = !(page || unlocked);
  if (page) {
    const next = atlas.pages[(page.level + 1) % atlas.pages.length];
    floorSwitch.lastChild.textContent = page.name;
    floorSwitch.title = 'Show ' + next.name.toLowerCase() + ' map';
    floorSwitch.setAttribute('aria-label', page.name + ' map. ' + floorSwitch.title);
    floorSwitch.onclick = () => {
      sheetNumber = next.level;
      zoom = 1;
      drawMap();
    };
  } else if (unlocked) {
    const level = upper & 3;
    const next = (level + 1) % (unlocked & 32 ? 4 : unlocked & 8 ? 3 : 2);
    if (floorSwitch.lastChild.textContent !== sheets[level]) {
      floorSwitch.lastChild.textContent = sheets[level];
    }
    floorSwitch.title = 'Show ' + sheets[next].toLowerCase() + ' map';
    floorSwitch.setAttribute('aria-label', sheets[level] + ' map. ' + floorSwitch.title);
    floorSwitch.onclick = () => {
      if (level === 3 || next === 3) zoom = 1;
      sheetNumber = next;
      drawMap();
    };
  }
  if (local) g.drawImage(local.plan(), X(local.left), Y(local.top), local.width * scale, local.depth * scale);
  else g.drawImage(loftSheet(upper, groundPlan()), X(-27), Y(-22), 63 * scale, 72 * scale);
  g.restore();
  if (!local && scale > 6.8) drawRoad('Telegraph Avenue', 29.35, 21.09, 1.833);
  if (!local && scale > 4.35 && Y(50.08) < h - 6) drawRoad('Stuart Street', -6.65, 50.09, 0);
  neighbourhoods(page ?? (rooms ? { level: 3 } : undefined));
  const px = X(P.pos.x),
    py = Y(P.pos.z),
    r = clamp(scale * 1.43, 10, 15);
  const onPage = page ? page.level === atlas.level() : local || rooms === ((surveyKey(P.pos) & 3) === 3);
  const boxes = onPage ? [[px - r - 2, py - r - 3, px + r + 2, py + r + 2]] : [];
  for (const [i, [, x, , z]] of blankets.entries()) {
    if (rooms || !flags['nap' + i]) continue;
    const u = X(x),
      v = Y(z);
    if (hypot(u - px, v - py) < r + 6) continue;
    circle(u, v, 9, ink);
    circle(u - 1, v, 6, gold);
    circle(u + 1.6, v - 2, 5.5, ink);
    boxes.push([u - 8, v - 8, u + 8, v + 8]);
  }
  for (const [name, x, z, type, threshold = 0] of local?.places ?? labelLayer(upper, places)) {
    if (scale < threshold || (scale < 4.45 && type !== 1) || scale < 2.16) continue;
    const main = type === 1;
    const size = main
      ? clamp(1.61 * scale, 13, 22)
      : type === 2
        ? clamp(1.55 * scale, 13, 20)
        : clamp(1.31 * scale, 12, 17);
    const font = type === 2 ? 'italic 700 ' + size + 'px Alegreya' : '900 ' + size + 'px Nunito';
    g.font = font;
    const half = g.measureText(name).width / 2 + 3,
      u = X(x),
      v = Y(z);
    if (u + half < 0 || u - half > w || v + size < 0 || v - size > h) continue;
    for (const offset of [0, -1.42, 1.42, -2.42, 2.42]) {
      const yy = v + offset * size;
      const area = [u - half, yy - size * 0.58, u + half, yy + size * 0.58];
      if (area[0] < 4 || area[2] > w - 5 || area[1] < 2 || area[3] > h - 3) continue;
      if (boxes.some((b) => area[0] < b[2] && area[2] > b[0] && area[1] < b[3] && area[3] > b[1])) continue;
      boxes.push(area);
      label(name, u, yy, font, main ? '#fff3cf' : type === 2 ? '#cef6d5' : '#ebefe8', ink);
      break;
    }
  }
  if (onPage) player(px, py, r);
  const radius = clamp(w / 20, 17, 44);
  if (h > 251 || w >= 510) rose(w - radius - 19, radius + 34, radius);
  const length = scale < 11 ? 10 : scale < 25 ? 5 : 2;
  if (w > 465 && h > 350) {
    const x = 26,
      y = h - 20;
    line(x, y, x + length * scale, y, '#bcd8ce', 1.4);
    for (const d of [0, length * scale]) line(x + d, y - 4, x + d, y + 2, '#bcd8ce', 1.4);
    label(length + ' m', x + (length * scale) / 2, y - 12, '700 12px Nunito', '#bcd8ce');
  }
  $('mapPlus').disabled = zoom >= 5;
  $('mapMinus').disabled = zoom <= 1;
}
export function focusTask(task) {
  const dest = destination(task);
  if (task.level != null) {
    if ((annexFloor()?.atlas || task.level === 3 || sheetNumber === 3) && task.level !== sheetNumber) zoom = 1;
    sheetNumber = task.level;
  }
  if (!dest || zoom === 1) return drawMap();
  cx = dest[0];
  cz = dest.at(-1);
  drawMap();
}
export function resetMap() {
  sheetNumber = undefined;
  zoom = 1;
  drawMap();
}
function limitX(x) {
  const local = annexFloor();
  return local ? clamp(x, local.left, local.left + local.width) : clamp(x, -25, 35);
}
function limitZ(z) {
  const local = annexFloor();
  return local ? clamp(z, local.top, local.top + local.depth) : clamp(z, -21, 49);
}
function zoomAt(next, x = width / 2, y = height / 2) {
  const z = clamp(next, 1, 5);
  const k = 1 / scale - 1 / (z * base);
  cx = limitX(cx + (x - width / 2) * k);
  cz = limitZ(cz + (y - height / 2) * k);
  zoom = z;
  drawMap();
}
function pan(dx, dy) {
  cx = limitX(cx - dx / scale);
  cz = limitZ(cz - dy / scale);
  drawMap();
}
function centre() {
  sheetNumber = undefined;
  zoom = max(zoom, 2.28);
  cx = P.pos.x;
  cz = P.pos.z;
  drawMap();
}
export function buildMap(choose) {
  const watch = new ResizeObserver(drawMap);
  watch.observe(paper);
  document.fonts.ready.then(drawMap);
  $('mapFit').onclick = resetMap;
  $('mapHome').onclick = centre;
  $('mapPlus').onclick = () => zoomAt(zoom * 1.44);
  $('mapMinus').onclick = () => zoomAt(zoom / 1.44);
  paper.onkeydown = (e) => {
    const fn = {
      Equal: () => zoomAt(zoom * 1.44),
      Minus: () => zoomAt(zoom / 1.44),
      Home: centre,
      Digit0: resetMap,
      ArrowUp: () => pan(0, 44),
      ArrowDown: () => pan(0, -44),
      ArrowLeft: () => pan(44, 0),
      ArrowRight: () => pan(-44, 0),
    }[e.code];
    if (fn) {
      e.preventDefault();
      fn();
    }
  };
  const local = (e) => {
    const b = paper.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  paper.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoomAt(zoom * Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -180, 180) * 0.003), ...local(e));
    },
    { passive: false },
  );
  paper.onpointerdown = (e) => {
    if (e.button !== 0) return;
    paper.setPointerCapture(e.pointerId);
    const [x, y] = local(e);
    pointers.set(e.pointerId, { x, y, d: 0 });
    if (pointers.size > 1) for (const a of pointers.values()) a.d = 100;
  };
  paper.onpointermove = (e) => {
    const a = pointers.get(e.pointerId);
    if (!a) return;
    const [x, y] = local(e);
    if (pointers.size === 2) {
      const b = Array.from(pointers.values()).find((p) => p !== a);
      const ratio = hypot(x - b.x, y - b.y) / max(1, hypot(a.x - b.x, a.y - b.y));
      zoomAt(zoom * ratio, (b.x + x) * 0.5, (b.y + y) * 0.5);
    }
    a.d += hypot(x - a.x, y - a.y);
    if (a.d >= 4) pan((x - a.x) / pointers.size, (y - a.y) / pointers.size);
    a.x = x;
    a.y = y;
  };
  paper.onlostpointercapture = paper.onpointercancel = (e) => pointers.delete(e.pointerId);
  paper.onpointerup = (e) => {
    const a = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (!a || a.d >= 5) return;
    const [x, y] = local(e);
    const task = mappedLeads().find((t) =>
      searchAreas(t).some((d) => hypot(X(d[0]) - x, Y(d.at(-1)) - y) < max(20, scale * t.search)),
    );
    if (task) choose(task);
  };
  paper.ondblclick = (e) => zoomAt(zoom > 2.67 ? 1 : zoom * 1.85, ...local(e));
}
import { inInn, roomName } from './inn-plan.js';
import { inGarret } from './garret.js';
export function zone() {
  if (annexFloor()) return annexFloor().name();
  const { x, z, y } = P.pos;
  const b = buildings.find((b) => b.enter && b.contains(x, z));
  if (y > 0.06 && Math.abs(x - 4.026) < 0.686 && Math.abs(z + 3.861) < 0.719) return 'Laundry basket';
  if (y > 6.1 && y < 7.234 && z > -3.15 && z < 1.151 && Math.abs(x - 4.026) < 0.729) return 'Linen window';
  if (inInn(x, y, z)) return roomName(x, z);
  if (inGarret(x, y, z)) return 'Aumann · Loft';
  if (b) return y >= b.h - 0.055 ? b.name + ' · Roof' : b.name;
  if (y > 3.62 && z > 8.08 && z < 10.42 && x < -6.2 && x > -14.2) return 'Service stair';
  if (y > 4.79) return 'Above the garden';
  if (x >= -7.5 && x <= -1.5 && z > 19.5 && z < 24.5) return y < 0.24 ? 'Under the Deck' : 'Garden Deck';
  if (z >= 32.74 && x < -6.66) return 'Rat Park';
  if (z > 39.26) return 'Rose Garden';
  if (x > 13.612 && z > 26.19) return 'Terrace';
  if (x >= 19.71) return 'Inn Garden';
  if (x <= -8.09 && z < 4.27) return 'North Lawn';
  if (x < -4.96 && y > 1.19 && z > 9.94 && z < 17.59) return 'Balcony';
  if (x < -8.051 && z >= 4.27) return 'Garden Walk';
  if (Math.hypot(x + 3.38, z - 15.43) < 1.757) return 'Gazebo';
  return 'Courtyard';
}

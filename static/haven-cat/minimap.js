import { loftSheet, surveyKey } from './upper-plan.js';
import { annexFloor } from './annex-space.js';
import { colliders, segs } from './engine.js';
import { buildings } from './world.js';
import { P, cam } from './player.js';
import { route } from './paths.js';

const { PI, cos, sin } = Math;
const radar = document.getElementById('radar');
const ink = '#091d29';
const left = -27,
  top = -22,
  width = 63,
  height = 72,
  detail = 30;

function disc(g, x, y, r, color) {
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  g.fillStyle = color;
  g.fill();
}

// Draw the ground plan once, after the campus and its colliders are assembled.
// It contains no quest data. Only ordinary doors are marked as entrances.
let sheet;
export function groundPlan() {
  if (sheet) return sheet;
  sheet = document.createElement('canvas');
  sheet.width = width * detail;
  sheet.height = height * detail;
  const g = sheet.getContext('2d');
  g.scale(detail, detail);
  g.translate(-left, -top);
  g.lineJoin = 'round';
  const lot = new Path2D();
  lot.moveTo(-21, -21);
  lot.lineTo(-8.5, -21);
  lot.lineTo(-8.5, -5.6);
  for (const edge of segs) {
    lot.lineTo(edge.x1, edge.z1);
    lot.lineTo(edge.x2, edge.z2);
  }
  lot.lineTo(-25.4, 48.6);
  lot.lineTo(-25.4, 8.1);
  lot.lineTo(-21, 8.1);
  lot.closePath();
  g.save();
  g.clip(lot);
  g.fillStyle = '#477176';
  g.fill(lot);

  // Lawns, flagstones and paved walks, in world.js coordinates.
  g.fillStyle = '#24615c';
  for (const [x, z, w, d] of [
    [-25.4, 33, 18.7, 15.6],
    [-8.5, -5.5, 8.5, 21.5],
    [-14.4, -5.5, 5.9, 9.7],
    [-8.5, 16, 28.5, 10.2],
    [13.7, 26.2, 13.3, 13.2],
    [-3, 41.3, 13, 5.4],
    [19.7, -5.5, 15.3, 31.7],
  ])
    g.fillRect(x, z, w, d);
  g.fillStyle = '#477176';
  g.fillRect(8, 19, 5.6, 7.2);
  g.fillRect(19.7, 4.6, 13.3, 2.8);
  g.fillRect(24, -5.5, 2.2, 31.7);
  g.fillRect(-15.8, 17.5, 9.1, 15.5);
  for (let x = -24; x <= 16; x += 2) {
    if (x < -14 || x > -10) shrub(g, x, 48.35, 1.08);
  }
  for (const [x, z, r] of [
    [-7.13, 4.58, 1.05],
    [-1.1, 3.58, 0.67],
    [-8.04, 8.4, 0.82],
    [-6.68, 17.63, 0.64],
    [22, 3.2, 0.71],
    [22.6, 8.6, 0.86],
    [28.4, 4.2, 0.74],
    [23, 15.6, 0.8],
    [-24.8, 46.4, 1.23],
    [-24.64, 34.4, 1.16],
    [-21.44, 33.18, 0.95],
    [-9.66, 47.34, 1.19],
    [-15.14, 47.8, 0.99],
    [16.44, 42.54, 0.88],
    [18.44, 45.3, 0.71],
    [-5.93, 41.51, 0.71],
  ])
    shrub(g, x, z, r);
  g.restore();
  g.strokeStyle = '#96b7aa';
  g.lineWidth = 0.23;
  g.stroke(lot);

  structures(g);
  landmarks(g);
  return sheet;
}

function shrub(g, x, z, r) {
  disc(g, x + 0.09, z + 0.12, r, '#123e40');
  for (let i = 0; i < 5; i++) {
    const angle = (2 * i * PI) / 5 + x;
    disc(g, x + cos(angle) * r * 0.46, z + sin(angle) * r * 0.46, r * 0.53, '#36765f');
  }
  disc(g, x - 0.09, z - 0.13, r * 0.56, '#52957c');
}

function structures(g) {
  for (const b of buildings) {
    if (!b.enter) continue;
    const [x, z, end, far] = b.rects[0];
    const floor = g.createLinearGradient(x, z, end, far);
    floor.addColorStop(0, '#244859');
    floor.addColorStop(1, '#1b374a');
    g.fillStyle = floor;
    for (const [x, z, end, far] of b.rects) g.fillRect(x, z, end - x, far - z);
  }

  const walls = new Path2D();
  const backdrop = buildings.filter((b) => !b.enter).flatMap((b) => b.rects);
  for (const { x1, z1, x2, z2, top, bot } of colliders) {
    // Neighbouring buildings are backdrop outside the playable grounds.
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2;
    if (
      backdrop.some(([x0, z0, end, far]) => x >= x0 - 0.01 && x <= end + 0.01 && z >= z0 - 0.01 && z <= far + 0.01)
    )
      continue;
    const w = x2 - x1,
      d = z2 - z1;
    // Include the wall above low passages and raised sashes but leave
    // human-height doorways open. Thicken narrow partitions for small screens.
    if (top >= 2.9 && bot < 1.9 && Math.max(w, d) > 0.24 && Math.min(w, d) < 0.38) {
      const pad = (0.38 - Math.min(w, d)) / 2;
      walls.rect(x1 - pad, z1 - pad, w + 2 * pad, d + 2 * pad);
    } else if (bot < 0.15 && top > 2 && w > 0.4 && w < 0.5 && Math.abs(w - d) < 0.01) {
      shrub(g, x, z, w * 2.4);
    } else if (bot < 0.39 && top > 0.31 && w * d > 0.52 && top < 2.9) {
      // Only substantial, ground-level obstacles read at this scale.
      g.fillStyle = '#0b23309c';
      g.fillRect(x1, z1, w, d);
    }
  }
  // Directional shadow gives the thin walls enough contrast on the lawn.
  g.save();
  g.translate(0.14, 0.21);
  g.strokeStyle = '#0a192a65';
  g.lineWidth = 0.48;
  g.stroke(walls);
  g.restore();
  g.strokeStyle = '#102631';
  g.lineWidth = 0.28;
  g.stroke(walls);
  g.fillStyle = '#ecdaab';
  g.fill(walls);
  const drawn = new Set();
  for (const b of buildings)
    for (const door of b.doors) {
      if (door.rat) continue;
      const { x, z, w = 1.5 } = door;
      const key = x + ',' + z;
      if (drawn.has(key)) continue;
      drawn.add(key);
      const across = b.rects.some((r) => z === r[1] || z === r[3]);
      g.save();
      g.translate(x, z);
      if (!across) g.rotate(PI / 2);
      const threshold = g.createLinearGradient(0, -1.3, 0, 1.3);
      threshold.addColorStop(0, '#36847f00');
      threshold.addColorStop(0.34, '#36847f');
      threshold.addColorStop(0.66, '#36847f');
      threshold.addColorStop(1, '#36847f00');
      g.fillStyle = threshold;
      g.fillRect(-w / 2, -1.3, w, 2.6);
      g.fillStyle = '#acffdf';
      for (const side of [-1, 1]) g.fillRect(side * (w / 2 + 0.12) - 0.18, -0.5, 0.36, 1);
      g.restore();
    }
}

function landmarks(g) {
  // Tiered seats, stage and the south garden pergola.
  g.fillStyle = '#102f41a3';
  for (let row = 0; row < 5; row++)
    for (const side of [-1, 1]) {
      for (let col = 0; col < 4; col++)
        g.fillRect(-14.91 + side * (1.12 + col * 0.748), -17.52 + row * 1.148, 0.46, 0.44);
    }
  g.fillStyle = '#736756';
  g.fillRect(-24.61, 36.5, 1.41, 8);
  g.fillRect(-13.8, 46.28, 3.6, 1.85);
  g.fillStyle = '#b4ac86';
  for (let i = 0; i < 7; i++) g.fillRect(-13.78 + i * 0.55, 46.21, 0.25, 2);

  // Fountain, deck, stairs and the octagonal gazebo.
  for (let i = 0; i < 14; i++) {
    const a = (i * PI) / 7;
    disc(g, 4 + 2.54 * cos(a), 44 + 2.04 * sin(a), 0.31, '#88aa9e');
  }
  disc(g, 4, 44, 1.65, '#c9ceb6');
  disc(g, 4, 44, 1.4, '#28819b');
  disc(g, 4, 44, 0.45, '#a9dece');
  g.fillStyle = '#91765a';
  g.fillRect(-7.5, 19.5, 6, 5);
  g.fillStyle = '#bcaa80';
  for (let i = 0; i < 8; i++) g.fillRect(-7.5, 19.7 + i * 0.62, 6, 0.13);
  g.strokeStyle = '#e6cb98';
  g.lineWidth = 0.19;
  g.strokeRect(-7.5, 19.5, 6, 5);
  g.fillStyle = '#a3b3a2';
  for (const [x, z] of [
    [-5.51, 10.89],
    [-6.63, 13.79],
  ]) {
    for (let i = 0; i < 5; i++) g.fillRect(x - 0.5, z + i * 0.46, 1, 0.25);
  }
  g.save();
  g.translate(-3.38, 15.43);
  for (let i = 0; i < 8; i++) {
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-0.69, -1.67);
    g.lineTo(0.69, -1.67);
    g.fillStyle = i % 2 ? '#8f795e' : '#bcaa80';
    g.fill();
    g.beginPath();
    g.moveTo(-0.7, -1.67);
    g.lineTo(0.7, -1.67);
    g.stroke();
    g.rotate(PI / 4);
  }
  g.restore();
}

function walkingLine(g, scale) {
  if (!route.points.length) return;
  g.beginPath();
  g.moveTo(0, 0);
  for (const [x, z] of route.points) g.lineTo((x - P.pos.x) * scale, (z - P.pos.z) * scale);
  g.lineCap = 'round';
  g.lineWidth = 8;
  g.strokeStyle = '#0b1b27b0';
  g.stroke();
  g.setLineDash([4, 11]);
  g.lineWidth = 5;
  g.strokeStyle = '#ffe59b';
  g.stroke();
}

function compass(g, yaw) {
  g.save();
  g.rotate(yaw);
  for (let i = 0; i < 24; i++) {
    g.fillStyle = i % 6 ? '#e9d8a58c' : '#ffe6a4';
    g.fillRect(i % 6 ? -1.3 : -2.5, -177, i % 6 ? 2.6 : 5, i % 6 ? 7 : 13);
    g.rotate(PI / 12);
  }
  g.restore();
  const x = sin(yaw) * 146,
    z = -cos(yaw) * 146;
  disc(g, x, z, 22, ink);
  g.textAlign = 'center';
  g.fillStyle = '#ffe3a0';
  g.font = '900 31px Nunito, sans-serif';
  g.fillText('N', x, z + 11);
}

const arrow = new Path2D('M0 -34 L20 19 L0 11 L-20 19 Z');
const last = { time: -1 };
let shade, beam;
export function miniMap(t, force = false) {
  const { x, z } = P.pos;
  const local = annexFloor(),
    upper = local ? 0 : surveyKey(P.pos);
  if (!force) {
    if (t >= last.time && t - last.time < 1 / 30 - 1e-6) return;
    if (
      !route.points.length &&
      !last.walking &&
      local === last.local &&
      upper === last.upper &&
      local?.revision === last.revision &&
      x === last.x &&
      z === last.z &&
      P.yaw === last.heading &&
      cam.yaw === last.view &&
      P.form === last.form
    )
      return;
  }
  last.time = t;
  last.revision = local?.revision;
  last.upper = upper;
  last.local = local;
  last.x = x;
  last.z = z;
  last.heading = P.yaw;
  last.view = cam.yaw;
  last.form = P.form;
  last.walking = route.points.length > 0;
  const g = radar.getContext('2d');
  g.save();
  g.scale(radar.width / 360, radar.height / 360);
  g.translate(180, 180);
  if (!shade) {
    shade = g.createRadialGradient(0, 0, 110, 0, 0, 178);
    shade.addColorStop(0, '#08182400');
    shade.addColorStop(0.8, '#08182469');
    shade.addColorStop(1, '#081824f7');
    beam = g.createLinearGradient(0, 0, 0, -116);
    beam.addColorStop(0, '#a0ffea85');
    beam.addColorStop(1, '#a0ffea00');
  }
  g.fillStyle = ink;
  g.fillRect(-180, -180, 360, 360);
  g.save();
  g.rotate(cam.yaw);
  const scale = P.form === 'cat' ? 15 : 18;
  // Sample only the patch inside the dial, even when the map rotates.
  const radius = (181 * detail) / scale;
  g.drawImage(
    local ? local.plan() : loftSheet(upper, groundPlan()),
    (x - (local?.left ?? left)) * detail - radius,
    (z - (local?.top ?? top)) * detail - radius,
    2 * radius,
    2 * radius,
    -181,
    -181,
    362,
    362,
  );
  walkingLine(g, scale);
  g.restore();

  // Camera forward is always up. The arrow is the animal's actual heading,
  // which can differ while the player looks around.
  g.fillStyle = shade;
  g.fillRect(-180, -180, 360, 360);
  g.fillStyle = beam;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-86, -116);
  g.lineTo(86, -116);
  g.fill();
  compass(g, cam.yaw);
  g.rotate(PI - P.yaw + cam.yaw);
  g.lineJoin = 'round';
  g.strokeStyle = ink;
  g.lineWidth = 14;
  g.stroke(arrow);
  g.strokeStyle = '#fcfff1';
  g.lineWidth = 6;
  g.stroke(arrow);
  g.fillStyle = '#54f7df';
  g.fill(arrow);
  g.restore();
}

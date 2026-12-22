// A second survey sheet sits on top of the familiar campus while the
// cat is on the scaffold. Draw only routes that physically exist in this file.
import { inGarret, hatch, upstairs } from './garret.js';
import { passage } from './linen.js';
import { inInn, boarders, roomLabels, partitions, divide } from './inn-plan.js';
import { story } from './story.js';

function floor(p) {
  const { x, y, z } = p;
  if (y < 3.067 || x < -21.08 || z < -5.48 || x > 20.74 || z > 19.49) return 0;
  if (inInn(x, y, z)) return 3;
  const inPassage =
    Math.abs(x - passage.x) < passage.r && z >= passage.back - 0.19 && z <= passage.front && y < 7.31;
  const onLift = z < passage.back && Math.abs(x - passage.x) < 0.86;
  return inGarret(x, y, z) || inPassage || onLift ? 2 : 1;
}
export function surveyKey(p, selected) {
  const record = story.book?.routes.windows;
  if (!record || record.episode < 29 || (record.episode === 29 && record.stage < 6)) return 0;
  let level = selected ?? floor(p);
  if (!level || (level === 3 && !boarders(record))) return 0;
  if (level === 2 && !upstairs(record)) level = 1;
  return (
    level +
    (record.episode >= 32 ? 4 : 0) +
    (upstairs(record) ? 8 : 0) +
    (record.decisions.linen || record.episode > 38 ? 16 : 0) +
    (boarders(record) ? 32 : 0)
  );
}
export function labelLayer(key, ordinary) {
  if (!key) return ordinary;
  if ((key & 3) === 3) {
    const knows = story.book?.routes.windows.episode >= 60;
    return roomLabels.filter(([title]) => knows || title !== 'Room 0');
  }
  const loft = key & 2;
  const names = [
    [loft ? 'The loft' : key & 4 ? 'Weather deck' : 'Aumann Hall', 7.782, 6.86, 1],
    ['High school', -16.87, 13.84, 1],
    ['Service stair', -10.14, 8.27, 0, 8.2],
  ];
  if (key & 4) names.push(['High crossing', -4.51, 13.689, 2, 12]);
  if (key & 8) names.push(['Hatch', 9.516, 10.45, 0, 17]);
  if (key & 16) names.push(['Laundry basket', 4.14, -3.946, 0, 10.3]);
  return names.concat(ordinary.filter(([s]) => !['Darwin Den', 'Aumann Hall', 'Gazebo'].includes(s)));
}
let current = 0,
  chart;
export function loftSheet(key, sheet) {
  if (!key) return sheet;
  if (current === key) return chart;
  current = key;
  chart ??= document.createElement('canvas');
  chart.width = sheet.width;
  chart.height = sheet.height;
  const g = chart.getContext('2d');
  g.globalAlpha = 0.63;
  g.drawImage(sheet, 0, 0);
  g.globalAlpha = 1;
  const u = sheet.width / 63;
  g.scale(u, u);
  g.translate(27, 22);
  const amber = '#f5ce8c',
    iron = '#123244',
    ice = '#87b6b3',
    paper = '#fae8bf';
  const line = (x, z, v, w, c, d = 0.06) => {
    g.strokeStyle = c;
    g.lineWidth = d;
    g.beginPath();
    g.moveTo(x, z);
    g.lineTo(v, w);
    g.stroke();
  };
  const block = (x, z, w, h, c, stroke = null, d = 0.076) => {
    g.fillStyle = c;
    g.fillRect(x, z, w, h);
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = d;
      g.strokeRect(x, z, w, h);
    }
  };
  const disk = (x, z, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, z, r, 0, Math.PI * 2);
    g.fill();
  };
  if ((key & 3) === 3) {
    // The building plan is also the source of truth for the minimap.
    block(-27, -22, 63, 72, '#0c2339b8');
    block(0, -2.5, 19.7, 18.5, '#27505b', paper, 0.153);
    block(0.119, 3.614, 19.484, 2.791, '#163b4e');
    block(8.151, 6.374, 3.33, 9.279, '#163b4e');
    block(0.126, -2.352, 6.23, 5.899, '#305965');
    block(11.5, 10.54, 8.055, 5.314, '#305965');
    block(3.412, 3.382, 1.153, 1.221, '#9c7547', amber, 0.108);
    const span = (axis, c, a, b, color = paper, thickness = 0.116) => {
      if (axis === 'z') line(a, c, b, c, color, thickness);
      else line(c, a, c, b, color, thickness);
    };
    for (const section of partitions)
      divide(section, span, (axis, c, u, w, name, crawl) => {
        if (crawl) span(axis, c, u - w / 2, u + w / 2);
        else {
          for (const s of [-1, 1]) span(axis, c, u + s * (w / 2 - 0.082), u + s * (w / 2 + 0.09), amber, 0.245);
          span(axis, c, u - w / 2, u + w / 2, ice, 0.038);
        }
      });
    block(3.389, -4.548, 1.37, 1.441, '#4d6969', amber, 0.073);
    block(3.515, -3.146, 1.19, 2.478, '#966536', amber, 0.067);
    for (let i = 0; i < 6; i++) line(3.539, -2.092 + i * 0.271, 4.722, -2.092 + i * 0.271, amber, 0.066);
    for (let j = 0; j < 7; j++) {
      const x = (19.7 * (j + 0.5)) / 7;
      if (j !== 1) line(x - 0.61, -2.5, x + 0.61, -2.5, ice, 0.249);
      const z = -2.5 + (18.5 * (j + 0.5)) / 7;
      line(0, z - 0.61, 0, z + 0.61, ice, 0.249);
    }
    return chart;
  }
  const slope = (x, z, w, h, hip) => {
    block(x, z, w, h, '#24515d', ice, 0.131);
    const m = z + h / 2;
    for (let k = 0; k < 4; k++) {
      const u = x + (k % 2) * w;
      line(u, z + (k < 2 ? 0 : h), u + (k % 2 ? -hip : hip), m, '#6e9298', 0.088);
    }
    line(x + hip, m, x + w - hip, m, ice, 0.124);
    for (let j = 0; j < h - 0.23; j += 0.371)
      line(x + 0.07, z + 0.221 + j, x + w - 0.08, z + 0.221 + j, '#224653', 0.048);
  };
  const boards = (x, z, w, h, n, cross = false) => {
    block(x, z, w, h, '#b58853', iron, 0.137);
    block(x, z, w, h, '#bc985f', paper, 0.069);
    for (let i = 1; i < n; i++) {
      const v = i / n;
      if (cross) line(x + v * w, z, x + v * w, z + h, '#614e39', 0.051);
      else line(x, z + v * h, x + w, z + v * h, '#614e39', 0.051);
    }
  };

  slope(-20.95, 9.55, 13.3, 8.4, 1.54);
  slope(-0.45, -2.95, 20.6, 19.4, 3.2);
  for (const [z, h] of [
    [-2.75, 7.6],
    [7.75, 8.5],
  ])
    slope(11.05, z, 9.5, h, 0.1);
  block(1.36, 13.7, 7.51, 5.747, '#285265', ice);
  line(5.1, 14.14, 5.1, 19.33, ice, 0.124);
  boards(-7.811, 9.972, 0.949, 2.563, 10);
  boards(-13.923, 8.148, 7.297, 1.105, 29, true);
  boards(-13.862, 9.243, 1.19, 4.846, 19);
  boards(-19.482, 11.995, 4.859, 3.814, 8);
  boards(-14.632, 13.281, 4.074, 0.947, 10, true);
  for (const dz of [12.644, 14.765]) disk(-16.223, dz, 0.324, iron);
  if (key & 4) {
    boards(-10.616, 13.362, 1.426, 0.807, 4, true);
    boards(-9.19, 13.403, 9.622, 0.668, 37, true);
    boards(0.419, 12.527, 1.373, 2.139, 5);
    boards(5.026, 4.889, 5.154, 3.729, 10);
    disk(7.68, 6.762, 0.54, iron);
    disk(7.68, 6.762, 0.32, amber);
    block(3.48, 3.486, 1.045, 1.047, iron, amber);
  }
  if (key & 2 && key & 8) {
    block(1.274, 1.1, 9.75, 11.416, '#813d31', paper, 0.19);
    block(1.478, 1.303, 9.349, 11.016, '#996346', amber);
    for (const [d, c] of [
      [1.833, '#212f36'],
      [1.627, amber],
      [1.503, '#743534'],
      [1.223, iron],
      [0.276, paper],
    ])
      disk(5.818, 6.319, d, c);
    for (const [x, z, w, h, c] of [
      [1.694, 9.523, 1.545, 2.364, '#cf9675'],
      [1.82, 10.968, 1.3, 0.576, paper],
      [1.384, 4.128, 0.664, 1.823, iron],
      [2.265, 6.439, 0.616, 1.545, iron],
      [3.49, 3.493, 1.033, 1.036, iron],
      [10.646, 5.126, 0.203, 2.815, paper],
      [8.009, 6.183, 0.566, 0.678, iron],
      [7.748, 1.296, 1.773, 0.839, ice],
      [5.331, 1.506, 1.948, 0.558, iron],
    ])
      block(x, z, w, h, c);
  }
  if (key & 8) {
    boards(hatch.x1, hatch.z1, hatch.x2 - hatch.x1, hatch.z2 - hatch.z1, 13);
    line(9.372, 9.176, 9.372, 11.542, paper, 0.122);
    for (const s of [-1, 1]) line(9.372, 11.57, 9.372 + 0.29 * s, 11.049, paper, 0.139);
  }
  if (key & 16) {
    boards(passage.x - 0.714, -3.06, 1.428, 4.461, 9);
    block(passage.x - 0.771, -4.626, 1.542, 1.572, iron, paper, 0.11);
    block(passage.x - 0.53, -4.386, 1.06, 1.069, '#71cdd1');
  }
  return chart;
}

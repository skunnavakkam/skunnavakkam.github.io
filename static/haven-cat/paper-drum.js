// Ink is the readout of a mechanical railway. The route traced by the
// little brass car is a scale copy of the street outside. Hitting a
// plunger changes the visible strip of paper underneath it.
import { THREE as T, canvasTex } from './engine.js';
import { tau, corner, points, stops, lines, locate } from './paper-plan.js';
import { milk, cream, gold, brick, straw, wine, typeset, css } from './paper-cut.js';
import { timetable, notch, script, teeth, recovery } from './paper-program.js';

const { PI, abs, sin, min, max } = Math;
const mint = 0x81c3ab,
  paint = 0x163e44,
  pulp = 0xf3d290,
  sand = 0xffe6ac,
  ceramic = 0xc9422b;
const bronze = 0xb77236,
  enamel = 0x316464,
  leather = 0x793832;
const paper = [-16.173, -20.295, 1.288],
  w = 3.167,
  h = 1.559;
const shelf = [paper[0], -20.064, 0.417];
const marks = ['A', 'B', 'C', 'E', 'RUN'],
  digits = ['I', 'II', 'III', 'IV'];
export const pedal = (i) => [shelf[0] + (i - 2) * 0.635, shelf[1] + 0.177, shelf[2] + 0.023];
const px = (x) => 251 + 8.793 * x,
  py = (z) => 198 + 7.671 * z;
const trace = (x, z) => [
  paper[0] + w * (px(x) / 1024 - 0.5),
  paper[2] + h * (0.5 - py(z) / 504),
  paper[1] + 0.039,
];

function board(g, s, api) {
  const { power, punch, inked, head } = api;
  const tape = script(s.drums);
  const bar = (x, y, w, h, c) => {
    g.fillStyle = css(c);
    g.fillRect(x, y, w, h);
  };
  const stroke = (x, y, w, h, c, t = 2) => {
    g.strokeStyle = css(c);
    g.lineWidth = t;
    g.strokeRect(x, y, w, h);
  };
  const dot = (x, y, r, c) => {
    g.beginPath();
    g.fillStyle = css(c);
    g.arc(x, y, r, 0, tau);
    g.fill();
  };
  const word = (t, x, y, w, h, c = paint, face = 'bold sans-serif') => typeset(g, t, x, y, w, h, c, face);
  const plot = (id, color, r) => {
    const samples = lines[id].samples;
    g.beginPath();
    g.lineWidth = r;
    g.strokeStyle = css(color);
    for (const { x, z } of samples) g.lineTo(px(x), py(z));
    g.stroke();
  };
  bar(0, 0, 1024, 504, pulp);
  stroke(4, 4, 1016, 496, paint, 4);
  stroke(10, 10, 1004, 484, paint, 1.8);
  bar(16, 16, 466, 348, sand);
  bar(486, 16, 524, 348, paint);
  bar(16, 369, 994, 118, paint);
  // Map and raised brass pins.
  g.save();
  g.beginPath();
  g.rect(17, 17, 463, 343);
  g.clip();
  g.beginPath();
  g.moveTo(18, 17);
  g.lineTo(45, 17);
  g.lineTo(38, 80);
  g.lineTo(51, 100);
  g.lineTo(47, 133);
  g.lineTo(27, 223);
  g.lineTo(41, 248);
  g.lineTo(38, 303);
  g.lineTo(58, 360);
  g.lineTo(18, 360);
  g.fillStyle = css(mint);
  g.fill();
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = css(0xf2d496);
    g.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.arc(322 + 38 * k, 35, 47 + 11 * i, 0, PI);
      g.stroke();
    }
  }
  g.restore();
  word('THE AUTOMATIC', 139, 39, 205, 23, leather, 'bold serif');
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const key of Object.keys(lines)) plot(key, paint, 5.5);
  if (head >= 0) for (const key of inked[head].path) plot(key, ceramic, 6.8);
  for (const [
    id,
    {
      at: [u, v],
    },
  ] of Object.entries(stops)) {
    const x = px(u),
      y = py(v);
    dot(x, y, 7, paint);
    dot(x, y, 3, sand);
    const brief = {
      foundry: [0, 22, 'Foundry'],
      market: [-12, -20, 'Market'],
      hall: [-36, 8, 'Hall'],
      gate: [-3, 22, 'Gate'],
      depot: [-52, 9, 'Depot'],
      greek: [-37, -8, 'Greek'],
      roses: [-39, 17, 'Roses'],
    }[id];
    if (brief) word(brief[2], x + brief[0], y + brief[1], id === 'hall' ? 43 : 78, 18, paint);
  }
  for (const k of points) {
    const [u, v] = corner[k],
      x = px(u),
      y = py(v);
    dot(x, y, 15, paint);
    dot(x, y, 12, wine);
    word(k, x, y, 22, 20, milk, 'bold serif');
  }
  // Upper section of the ticket strip. Only journeys the model really
  // ran can leave ink in these windows.
  const normal = power ? gold : milk;
  word(
    power ? 'SPRING   •   ' + (s.rig === 'sail' ? 'SAIL' : 'SILK BAG') : 'NIGHT FAIR     •     CAR SEVEN',
    744,
    44,
    483,
    27,
    normal,
    'bold serif',
  );
  for (let i = 0; i < 4; i++) {
    const y = 89 + i * 58;
    const active = head === i;
    bar(495, y - 24, 503, 49, active ? gold : 0xffeab7);
    bar(497, y - 22, 53, 45, active ? ceramic : paint);
    word(digits[i], 523, y, 39, 23, milk, 'bold serif');
    const row = i < punch ? inked[i] : null;
    if (!row) {
      for (let k = 0; k < 12; k++) dot(574 + k * 36, y, 2.8, bronze);
      continue;
    }
    const dest = stops[row.corner].name.toUpperCase();
    word(dest, 641, y, 153, 24);
    word(stops[row.garden].name.toUpperCase(), 799, y, 128, 24, leather);
    const failed = power && api.failed !== -1 && api.failed <= i;
    if (failed) word('SHORT', 931, y, 105, 23, ceramic);
    else if (power) {
      for (let j = 0; j < 5; j++) {
        bar(874 + j * 24, y - 17, 20, 34, j < row.level ? (row.level >= 3 ? 0x128058 : 0xb4681e) : bronze);
        if (j >= row.level) bar(877 + j * 24, y - 14, 14, 28, pulp);
      }
    } else
      for (let k = 0; k < 4; k++) {
        const slot = row.before[k];
        const used = row.path.some((id) => lines[id].to === points[k]);
        if (!used) bar(879 + k * 28, y - 2, 18, 4, bronze);
        else dot(888 + k * 28, y, 8, tape[k][slot] === 'R' ? leather : paint);
      }
  }
  if (power) {
    const q = recovery[s.rig];
    const fare = Object.values(teeth).join('    ');
    word('F      M      H      G', 622, 301, 219, 20, sand);
    word(fare, 622, 334, 207, 24, milk);
    word('ROSES TOLL    1', 879, 301, 197, 20, sand);
    word('WIND   R +' + q.roses + '   G +' + q.greek, 879, 335, 223, 21, milk);
  } else {
    word('WEST BERKELEY   •   TEST LINE', 749, 318, 444, 21, sand, 'bold serif');
    for (let k of [-1, 1]) dot(749 + k * 223, 317, 5, normal);
  }
  // Four smooth brass rollers. Triangles at top and bottom frame the
  // next column of holes that will feed into a particular set of points.
  for (let i = 0; i < 5; i++) {
    const x = 117 + i * 197;
    if (i === 4) {
      bar(x - 86, 378, 171, 99, ceramic);
      stroke(x - 81, 384, 161, 87, sand);
      word(liveName(api), x, 425, 141, 32, milk, 'bold serif');
      continue;
    }
    const readout = tape[i];
    bar(x - 91, 378, 56, 98, wine);
    word(marks[i], x - 63, 425, 37, 37, sand, 'bold serif');
    bar(x - 36, 391, 128, 72, pulp);
    const n = readout.length;
    for (let j = 0; j < n; j++) {
      const u = x - 36 + (128 * (j + 0.5)) / n;
      const side = readout[j] === 'L';
      if (inked[head]?.before[i] === j && inked[head].path.some((id) => lines[id].to === points[i])) {
        bar(u - 63 / n, 391, 126 / n, 72, milk);
      }
      word(readout[j], u, 413, 26, 24, side ? paint : ceramic, 'bold serif');
      dot(u, 446, 7, side ? paint : ceramic);
      if (!side) dot(u, 446, 3, pulp);
    }
    for (let k = 0; k < 4; k++) {
      bar(x - 27 + 31 * k, 394, 10, 4, bronze);
      bar(x - 27 + 31 * k, 457, 10, 4, bronze);
    }
  }
}
const liveName = ({ head }) => (head >= 0 ? 'TEST' : 'RUN');
function cabinet(a, b) {
  const [x, z, y] = paper;
  const body = b.turn(x, 0, z - 0.078);
  body.shadow(0, 0.011, 0.28, 4.019, 1.694);
  body.card(0, 0.038, 0, w + 0.142, 2.189, 0.148, enamel);
  body.card(0, 0.461, 0.036, w + 0.078, 1.662, 0.069, bronze);
  body.label(0, 2.148, 0.094, 2.876, 0.151, 'WEST  BERKELEY    •    ROUTE  DRUM', gold, wine, 'bold serif');
  body.card(0, 0.181, 0.254, 3.326, 0.109, 0.494, 0xd7a366);
  body.block(0, 0.195, 0.493, 3.199, 0.047, 0.045, wine);
  for (let i = 0; i < 5; i++) {
    const [u, v] = pedal(i),
      lever = b.turn(u, 0, v);
    lever.block(0, 0.198, -0.021, 0.45, 0.109, 0.381, enamel);
    lever.card(0, 0.264, 0, 0.404, 0.039, 0.322, straw);
    lever.front(0, 0.242, 0.174, 0.396, 0.067, cream);
    lever.tube(0, 0.294, 0, 0.162, 0.141, 0.055, bronze, 12);
    lever.block(0, 0.026, 0.079, 0.343, 0.177, 0.183, leather);
    lever.block(0, 0.048, 0.141, 0.317, 0.141, 0.066, bronze);
    lever.block(0, 0.011, 0.042, 0.371, 0.036, 0.294, enamel);
    lever.label(0, 0.118, 0.177, 0.277, 0.106, marks[i], cream, i === 4 ? wine : paint);
    if (i < 4) {
      for (let k of [-1, 1]) {
        lever.block(k * 0.234, 0.277, 0, 0.037, 0.147, 0.284, bronze);
        lever.ball(k * 0.234, 0.411, 0, 0.024, cream, 7);
      }
    }
  }
  for (const k of [-1, 1]) {
    body.block(k * 1.634, 0.038, 0.043, 0.045, 2.198, 0.067, bronze);
    for (let j = 0; j < 5; j++) body.disc(k * 1.634, 0.176 + 0.476 * j, 0.094, 0.024, cream, 8);
    body.block(0, 0.354 + 0.096 * k, 0.169, 3.212, 0.034, 0.049, bronze);
    body.block(k * 1.571, 0.042, 0.274, 0.107, 0.196, 0.492, wine);
  }
  a.block(x, z - 0.063, 3.319, 0.219, 2.219);
  a.block(x, z + 0.327, 3.324, 0.514, 0.393);
  const map = canvasTex(1024, 504, () => {});
  const geometry = new T.PlaneGeometry(w, h);
  const plate = new T.Mesh(geometry, new T.MeshBasicMaterial({ map, toneMapped: false }));
  plate.position.set(x, y, z + 0.007);
  a.group.add(plate);
  function draw(s, paper) {
    board(map.image.getContext('2d'), s, paper);
    map.needsUpdate = true;
  }
  return draw;
}
function buttons(a) {
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const [u, v] = pedal(i),
      p = a.cut();
    p.tube(0, 0.347, 0, 0.159, 0.153, 0.036, bronze, 12);
    p.tube(0, 0.379, 0, 0.148, 0.123, 0.048, i === 4 ? brick : enamel, 11);
    p.tube(0, 0.424, 0, 0.124, 0.121, 0.011, i === 4 ? gold : cream, 12);
    const cap = p.bake(a.group, 'Drum ' + marks[i]);
    cap.position.set(u, 0, v);
    parts.push({ cap, t: 0 });
  }
  return parts;
}
function head(a) {
  const g = a.cut();
  g.block(0, -0.047, 0, 0.073, 0.107, 0.023, wine);
  g.block(0, -0.032, 0.023, 0.061, 0.072, 0.011, cream);
  g.front(0, 0.016, 0.035, 0.041, 0.013, brick);
  g.front(0, -0.005, 0.035, 0.041, 0.013, brick);
  g.disc(0, 0.057, 0.017, 0.019, gold, 8, 'lit');
  return g.bake(a.group, 'The test train');
}
function mark(m, row, t) {
  let here = row.total * min(1, max(0, t));
  for (const key of row.path) {
    if (here > lines[key].length) {
      here -= lines[key].length;
      continue;
    }
    const [x, z, , angle] = locate(key, here);
    m.position.set(...trace(x, z));
    m.rotation.z = angle - PI;
    return;
  }
}
function unfinished(r, report) {
  if (!report.variety)
    return 'The drum has printed a second ticket for the same corner. Somebody’s been left off.';
  if (report.issue === 'first') return 'The first tickets don’t match the receipt I gave Oriel.';
  if (report.issue === 'order') return 'By the time the band leaves the Foundry, Sather Gate will have closed.';
  if (report.issue === 'roses') return 'The two gardens have different numbers of tickets.';
  if (report.issue === 'close') return 'The last journey sails straight past the Greek.';
  if (report.stranded !== -1)
    return (
      'The drum stops on the ' +
      ['first', 'second', 'third', 'fourth'][report.stranded] +
      ' line. There’s no wind left in the spring.'
    );
  return 'The last window is below the green. We won’t have enough left to brake.';
}
export function drum(a, r, b) {
  const draw = cabinet(a, b),
    arms = buttons(a),
    token = head(a);
  const report = { inked: [], head: -1, punch: 0, power: false, failed: -1 };
  let roll = null,
    age = 0,
    recent = '';
  const live = () => r.reached('paperRun');
  const change = () => !roll && (r.is('pair') || r.is('paperRun') || r.is('judgeOrder') || r.is('testStrip'));
  const near = () => {
    const [x, z, y] = a.pos;
    return abs(x - paper[0]) < 2.103 && z > -20.473 && z < -18.75 && y < 0.584;
  };
  const view = () =>
    a.study(
      [-16.17, -17.184, 1.918],
      [-16.17, -20.141, 1.092],
      r.reached('price') ? 4.849 : 3.867,
      () => near() && r.reached('chart') && !r.after('testStrip'),
      49,
    );
  function press(i) {
    arms[i].t = 0.187;
    a.sound(i === 4 ? 'joint' : 'point', pedal(i), 0.127, 0.88 + 0.094 * i);
  }
  function turn(i) {
    const small = a.p.form === 'rat';
    r.s.drums[i] = notch(r.s, i, small, live());
    press(i);
    view();
    report.inked = [];
    report.head = -1;
    report.punch = 0;
    draw(r.s, report);
    a.ctx.save();
  }
  function launch() {
    if (roll) return;
    view();
    press(4);
    roll = timetable(a.s);
    age = 0;
    Object.assign(report, {
      inked: roll.rides,
      head: 0,
      punch: 0,
      power: r.is('testStrip'),
      failed: roll.stranded,
    });
    token.visible = true;
    draw(r.s, report);
  }
  function finish() {
    const q = roll;
    const fresh = r.id + ':' + r.s.drums.join('.') + ':' + r.s.rig;
    roll = null;
    token.visible = false;
    report.head = -1;
    report.punch = 4;
    draw(r.s, report);
    a.sound('whistle', pedal(4), 0.053, 1.474);
    if (!near() || !a.grounded) return;
    const repeat = fresh === recent;
    recent = fresh;
    if (r.is('track')) {
      r.next('track', [
        ['You', 'Four rides. Four little stops at Sather Gate. Four more at the Greek.'],
        ['You', 'No hills and no roses. How far could I send it on those same rails?'],
      ]);
    } else if (r.is('pair')) {
      const one = q.rides[0];
      if (one.corner === 'foundry' && one.garden === 'roses') {
        r.next('pair', [
          ['You', 'The model rolls round the longest way and prints the same ticket every time.'],
          [
            'Bevel, over the wire',
            'Any stop you like. One at a time, forever. I’ve got an idea. Come out to the first fork.',
          ],
        ]);
      }
    } else if (r.is('paperRun')) {
      if (q.variety) {
        r.next('paperRun', [
          ['Bevel', 'All four corners. Oriel can keep her horses.'],
          [
            'Bevel',
            'Penny has been selling tickets in the printing shop. You might want to ask what she promised.',
          ],
        ]);
      } else if (!repeat) r.speak([['You', unfinished(r, q)]]);
    } else if (r.is('judgeOrder')) {
      if (!q.issue) {
        r.next('judgeOrder', [
          [
            'You',
            'The last slip clicks into place. The band gets there before the gates close, and every ticket has a seat.',
          ],
          ['Penny', 'I’ll make a copy. You do the cutting.'],
        ]);
      } else if (!repeat) r.speak([['You', unfinished(r, q)]]);
    } else if (r.is('testStrip')) {
      if (q.ready) {
        r.next('testStrip', [
          ['You', 'Four strokes. Four green marks on the brass.'],
          ['You', 'The strip comes out of the side, warm and curled. Now to try it out on car seven.'],
        ]);
      } else if (!repeat) r.speak([['You', unfinished(r, q)]]);
    }
  }
  a.animate((dt, t, reset) => {
    if (reset) {
      roll = null;
      age = 0;
      recent = '';
      token.visible = false;
      const filled = r.is('slip') || r.is('price') || r.is('testStrip') || r.after('testStrip');
      const q = timetable(a.s);
      Object.assign(report, {
        inked: q.rides,
        head: -1,
        punch: filled ? 4 : 0,
        power: r.reached('testStrip'),
        failed: q.stranded,
      });
      for (const item of arms) item.t = 0;
      draw(r.s, report);
    }
    for (const part of arms) {
      part.t = max(0, part.t - dt);
      part.cap.position.y = -0.074 * sin((PI * part.t) / 0.187);
    }
    if (!roll) return;
    age += dt;
    const pace = live() ? 1.22 : 0.873;
    const i = Math.floor(age / pace);
    if (i >= 4) return finish();
    const frame = age / pace - i;
    const punch = i + (frame > 0.828 ? 1 : 0);
    if (report.head !== i || report.punch !== punch) {
      Object.assign(report, { head: i, punch });
      draw(r.s, report);
      if (punch > i) a.sound('point', shelf, 0.078, 1 + i * 0.178);
    }
    mark(token, roll.rides[i], frame / 0.82);
  });
  for (let i = 0; i < 4; i++) {
    const label = () =>
      r.is('pair') ? 'Throw point ' + marks[i] : (a.p.form === 'rat' ? 'Back drum ' : 'Turn drum ') + marks[i];
    r.near(change, pedal(i), label, () => turn(i), { radius: 0.935 });
  }
  r.near(() => !roll && (r.is('track') || change()), pedal(4), 'Run the model', launch, { radius: 1.07 });
  r.inspect(
    'chart',
    shelf,
    'Read the point diagram',
    [
      ['The Foundry', 'The white car sets out from the Depot. It follows the same line as the orange car.'],
      ['You', 'Four brass selectors for the points. A red paw on the end to run the little car four times.'],
    ],
    { radius: 1.541, eye: view },
  );
  return { view, report };
}

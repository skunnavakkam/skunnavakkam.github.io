import {
  T,
  at,
  box,
  cyl,
  rod,
  face,
  mat,
  brass,
  iron,
  trim,
  luminous,
  ring,
  wheel,
  tube,
  post,
  tablet,
  sprig,
  lantern,
  scroll,
  cabinet,
  easel,
} from './annex-art.js';
import { canvasTex } from './engine.js';
import { clack } from './sound.js';
import { leaks, gridTag, listenAt, remainingLeaks } from './annex-printlogic.js';
const { PI } = Math;
const atCell = (n) => (n - 2.5) * 1.167;
const countOf = (plugs) => plugs.reduce((n, v) => n + v, 0);

function inlay(ctx, s) {
  const c = ctx,
    warm = '#f4dd9e',
    cool = '#7ce5db';
  const dot = (x, y, r, color) => {
    c.beginPath();
    c.arc(x, y, r, 0, 2 * PI);
    c.fillStyle = color;
    c.fill();
  };
  const draw = (str, x, y, size, color) => {
    c.fillStyle = color;
    c.font = 'bold ' + size + 'px Alegreya,Georgia,serif';
    c.fillText(str, x, y);
  };
  c.fillStyle = '#143338';
  c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = '#c49962';
  c.lineWidth = 4;
  c.strokeRect(12, 12, 1000, 1000);
  c.strokeRect(22, 22, 980, 980);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (let j = 0; j < 6; j++) {
    const u = 162 + j * 140;
    const { row, column } = listenAt(j * 7);
    draw(String.fromCharCode(65 + j), 59, u, 51, warm);
    draw(String(j + 1), u, 61, 51, warm);
    draw(s.axes & (1 << j) ? row : '·', 966, u, 58, cool);
    draw(s.axes & (1 << (j + 6)) ? column : '·', u, 966, 58, cool);
  }
  for (let i = 0; i < 36; i++) {
    const x = 162 + 140 * (i % 6),
      y = 162 + Math.floor(i / 6) * 140;
    const on = s.plugs[i];
    c.fillStyle = on ? '#9b4637' : i % 2 === Math.floor(i / 6) % 2 ? '#20484c' : '#245457';
    c.fillRect(x - 68, y - 68, 136, 136);
    c.strokeStyle = '#ad8953';
    c.lineWidth = 2;
    c.strokeRect(x - 70, y - 70, 140, 140);
    for (const v of [-1, 1]) for (const z of [-1, 1]) dot(x + v * 62, y + z * 62, 2, '#dcbc73');
    if (on) {
      c.strokeStyle = warm;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(x, y, 51, 0, PI * 2);
      c.stroke();
    }
    if (s.echoes[i]) draw(listenAt(i).neighbours, x, y, 72, '#fff3ca');
    else draw(gridTag(i), x, y, 33, on ? warm : '#d1c29a');
  }
}
function board(r) {
  const map = canvasTex(1024, 1024, (c) => inlay(c, r.s));
  const material = new T.MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.528,
    roughness: 0.717,
  });
  const floor = face(r.live, 0, 0.033, 0, 8.534, 8.534, material);
  floor.rotation.x = -PI / 2;
  const g = at(0, 0, -4.389, 0, r.fixed);
  for (const s of [-1, 1]) {
    post(g, 1.665 * s, 0, 0, 3.821, 0.151, iron());
    rod(g, [1.641 * s, 3.414, 0], [2.322 * s, 3.823, 0], 0.051, brass());
    r.block(1.665 * s, -4.389, 0.253, 0.275, 3.81);
    lantern(g, 1.663 * s, 2.141, 0.227, 0.837);
    r.light(1.667 * s, 2.672, -4.043, 0xfbc884, 4.387, 4.831);
  }
  box(g, 3.212, 2.982, 0.079, trim(), 0, 0.789, 0);
  face(g, 0, 2.266, 0.051, 2.914, 2.914, material);
  r.block(0, -4.389, 3.227, 0.125, 3.724, 0.745);
  const cavities = [];
  for (let i = 0; i < 36; i++) {
    const x = atCell(i % 6),
      z = atCell(Math.floor(i / 6));
    const stem = at(x, 0.035, z, 0, r.live);
    cyl(stem, 0.274, 0.341, 0.039, brass(), 0, 0, 0, 10);
    cyl(stem, 0.194, 0.216, 0.028, mat('oak', 0xa04423), 0, 0.037, 0, 10);
    box(stem, 0.297, 0.015, 0.049, brass(), 0, 0.067, 0);
    cavities.push(stem);
  }
  function paint() {
    inlay(map.image.getContext('2d'), r.s);
    map.needsUpdate = true;
    for (let i = 0; i < 36; i++) cavities[i].visible = !!r.s.plugs[i];
  }
  r.animate((dt, t, reset) => {
    if (reset) paint();
  });
  return paint;
}

export function chartRoom(r) {
  const paint = board(r);
  const xLine = box(r.live, 8.394, 0.006, 0.046, luminous(0x5ef4ee), 0, 0.053, 0);
  const zLine = box(r.live, 0.046, 0.006, 8.394, luminous(0x5ef4ee), 0, 0.053, 0);
  const echo = ring(r.live, 0, 0.057, 0, 1, 0.021, luminous(0xffd785), true);
  let ripple = 0,
    local = false;
  function ping(i, x, z) {
    if (r.s.chart) return;
    const row = Math.floor(i / 6),
      col = i % 6;
    const hit = listenAt(i);
    local = r.p.form === 'rat';
    ripple = 0.852;
    if (local) {
      r.s.echoes[i] = 1;
      echo.position.set(x, 0.053, z);
      r.toast(gridTag(i) + ' · Neighbours', String(hit.neighbours) + ' in the surrounding eight.');
    } else {
      xLine.position.z = z;
      zLine.position.x = x;
      r.s.axes |= (1 << row) | (1 << (6 + col));
      r.toast(gridTag(i) + ' · Deep echo', 'Across ' + hit.row + '  ·  Down ' + hit.column);
    }
    paint();
    r.save();
  }
  r.animate((dt, t, reset) => {
    ripple = reset ? 0 : Math.max(0, ripple - dt);
    echo.visible = ripple > 0 && local;
    xLine.visible = zLine.visible = ripple > 0 && !local;
    echo.scale.setScalar((1 - ripple) * 1.838);
    xLine.scale.x = zLine.scale.z = 1 - ripple;
  });
  for (let i = 0; i < 36; i++) {
    const x = atCell(i % 6),
      z = atCell(Math.floor(i / 6));
    function label() {
      if (r.s.chart) return null;
      return (
        (r.s.plugs[i] ? 'Lift plug ' : 'Plug ') + gridTag(i) + ' · ' + countOf(r.s.plugs) + ' of ' + leaks.length
      );
    }
    r.call(x, 0.144, z, () => ping(i, x, z), { radius: 0.826 });
    r.action(
      x,
      0.144,
      z,
      label,
      () => {
        if (r.s.plugs[i]) r.s.plugs[i] = 0;
        else if (countOf(r.s.plugs) === leaks.length) return r.toast('No spare plugs.');
        else r.s.plugs[i] = 1;
        clack(0.624);
        paint();
        r.save();
      },
      { radius: 0.826 },
    );
  }
  const g = r.fixed;
  const stop = at(4.755, 0, 3.991, -PI * 0.726, g);
  box(stop, 0.641, 0.273, 0.437, trim(), 0, 0.042, 0);
  post(stop, 0, 0, 0.336, 1.274, 0.101, iron());
  wheel(stop, 0, 0.714, 0.246, 0.379);
  tablet(stop, 0, 1.349, 0.126, 'Pressure', 0.873);
  r.block(4.755, 3.991, 0.535, 0.581, 1.524);
  r.action(
    4.577,
    0.721,
    3.623,
    () => (r.s.chart ? null : 'Put the line under pressure'),
    () => {
      if (countOf(r.s.plugs) < leaks.length) return r.toast('The tap sticks.', 'There are still unused plugs.');
      const lost = remainingLeaks(r.s.plugs);
      if (lost) return r.toast('The needle falls.', lost === 1 ? 'One hiss.' : lost + ' separate hisses.');
      r.mark('chart', [
        [
          'The blind chart',
          'For the first time since the storm, the bindery holds a column of air. The presses hiss back to life.',
        ],
        ['Fen', 'Birds used to come in through the leaks.'],
        ['You', 'Birds?'],
        [
          'Fen',
          'Well. Birdsong. When I was small I thought it got here first, and they came later to collect it.',
        ],
      ]);
    },
    { lip: 0.465, radius: 1.26 },
  );
  for (const x of [-4.773, 4.749]) {
    const h = cabinet(g, x, -4.917, 1.472, 0.689, 0.91);
    r.block(x, -4.917, 1.434, 0.915, 0.707);
    for (let i = 0; i < 4; i++) scroll(h, -0.421 + i * 0.266, 0.697, 0, 0.121, 0.865);
    sprig(h, 'ivy', 0, 0.586, 0.414, 0.657);
  }
  for (const x of [-2.921, 2.921]) {
    post(g, x, 5.477, 0, 1.644, 0.196, brass());
    for (let j = 0; j < 4; j++)
      tube(g, [x, 1.546 + j * 0.172, 5.442], [x * 0.524, 1.546 + j * 0.172, 5.442], 0.066);
    for (let j = 0; j < 4; j++) tube(g, [x * 0.524, 1.546 + j * 0.172, 5.442], [x * 0.524, 3.913, 5.442], 0.064);
    r.block(x, 5.477, 0.327, 0.37, 1.654);
  }
  easel(
    r,
    2.897,
    -4.82,
    'Blind chart',
    [
      ['Air survey', 'Seven cracked pipes lie under the chart. Plug those squares, then turn the pressure wheel.'],
      [
        'Ink on the east edge',
        'Deep calls measure faults across an entire row and down a column. High calls count only immediate neighbours, including diagonals.',
      ],
      ['A brass tab', 'Stand on the chart. F to call.'],
    ],
    PI * 0.592,
  );
  easel(
    r,
    -2.992,
    4.682,
    'Soundings',
    [
      ['Air survey', 'The brass plugs hold pressure. They don’t change the sound of a crack.'],
      [
        'Map key',
        'Blue numbers count the whole line. Cream numbers count touching squares. The square under your feet is never its own neighbour.',
      ],
    ],
    0.378,
  );
  r.action(0.041, 0.619, 5.347, 'Read the mark on the south wall', () =>
    r.say([
      [
        'Two rows of little notches',
        'Brine and Fen, aged seven weeks. The same names over and over, a hair taller each time, for the next six months.',
      ],
      ['Fen’s last mark', 'Today I am old enough to measure Mum.'],
    ]),
  );
}

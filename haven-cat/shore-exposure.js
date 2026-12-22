// A clockwork boat and a travelling slit share a winding key. Taking the
// ship in small slices can make a longer boat than the one on the rails.
import {
  T,
  at,
  box,
  cyl,
  mat,
  flat,
  rod,
  ring,
  disc,
  cedar,
  brass,
  blue,
  white,
  red,
  iron,
  face,
  plaque,
  shade,
  join,
  clamp,
  canvasTex,
} from './shore-art.js';
import { DECK as H } from './shore-coast.js';
import { tug } from './shore-sail.js';
import { view } from './shore-company.js';
import { camera } from './engine.js';
import { oldFerry, paintBoat } from './shore-negatives.js';
import { timing, passing, trace, whole, turn, replica } from './shore-film.js';
const { PI, sin, cos, hypot, max, atan } = Math;
const cx = 122.676,
  z = 33.619,
  h = H + 0.463;
const track = 4.087;
function armature(g) {
  const m = cedar(0xa15b3d);
  for (const s of [-1, 1]) {
    box(g, 4.597, 0.056, 0.092, m, 0, -0.346, s * 0.416);
    for (const q of [-1, 1]) {
      box(g, 0.081, 0.413, 0.098, cedar(0x653429), s * 2.13, -0.41, q * 0.416);
      box(g, 0.059, 1.954, 0.061, iron(), q * 2.134, 0, -0.44);
    }
  }
  box(g, 4.618, 0.087, 1.189, mat('woodtable', 0xe2ac75), 0, -0.039, 0);
  box(g, 4.411, 0.091, 0.681, blue(), 0, 0.038, 0.036);
  const tank = mat('sail', 0x55c2c3, { emissive: 0x206461, emissiveIntensity: 0.37 });
  box(g, 4.26, 0.027, 0.513, tank, 0, 0.113, 0.036);
  for (const x of [-2.159, 2.159]) {
    box(g, 0.137, 0.109, 0.611, cedar(), x, 0.119, 0.05);
    rod(g, [x, 0.211, -0.144], [x, 0.462, -0.144], 0.017, brass());
    ring(g, x, 0.489, -0.146, 0.052, 0.013, brass());
    box(g, 0.095, 1.167, 0.074, cedar(), x, 0.421, -0.441);
  }
  box(g, 4.439, 1.442, 0.072, cedar(), 0, 0.474, -0.419);
  box(g, 4.37, 1.394, 0.037, iron(), 0, 0.482, -0.371);
  for (const y of [0.482, 1.103, 1.871]) box(g, 4.386, 0.046, 0.079, brass(), 0, y, -0.33);
  for (const v of [-0.21, 0.284]) {
    rod(g, [-2.171, 0.147, v], [2.171, 0.147, v], 0.017, brass());
  }
  for (let j = 0; j < 21; j++) {
    box(g, 0.012, j % 5 === 0 ? 0.062 : 0.034, 0.018, white(), (j / 20 - 0.5) * track, 0.068, 0.39);
  }
}
function scene(a) {
  const v = at(cx, h, z, 0, a.live);
  const sail = tug(v, 0, 0.146, 0.031, -PI * 0.5, 0xc15036);
  sail.scale.setScalar((track * 0.18) / 6.24);
  join(sail);
  const slit = at(0, 0, 0, 0, v);
  const lamp = flat(0xffda91, { emissive: 0xf6b046, emissiveIntensity: 0.739 });
  box(slit, 0.016, 0.971, 0.016, lamp, 0, 0.114, 0.324);
  box(slit, 0.021, 0.461, 0.013, brass(), 0, 0.116, -0.176);
  box(slit, 0.016, 0.691, 0.038, lamp, 0, 0.476, -0.284);
  cyl(slit, 0.051, 0.031, 0.071, brass(), 0, 0.105, 0.324, 13);
  disc(slit, 0, 1.14, -0.252, 0.061, 0.073, brass());
  join(slit);
  const screen = canvasTex(1320, 420, () => {});
  screen.wrapS = screen.wrapT = T.ClampToEdgeWrapping;
  face(v, 0, 1.178, -0.302, track, 1.322, new T.MeshBasicMaterial({ map: screen, toneMapped: false }));
  const c = screen.image.getContext('2d'),
    w = screen.image.width,
    ch = screen.image.height;
  const top = oldFerry();
  function expose(gears, t, showOld) {
    const { boat: b, window: k } = passing(gears, t);
    const { direction, sweep } = timing(gears);
    const width = trace(gears) * w;
    sail.position.x = (b - 0.5) * track;
    sail.rotation.y = -PI * 0.5 * direction;
    slit.position.x = (k - 0.5) * track;
    c.fillStyle = '#153a48';
    c.fillRect(0, 0, w, ch);
    c.save();
    c.globalAlpha = 0.478;
    if (showOld) c.drawImage(top, 0, 42, 1540, 252, 0, 0, w, 218);
    c.restore();
    if (showOld) paintBoat(c, w * 0.5, 131, w * 0.54, 148);
    c.fillStyle = '#b9a675';
    c.fillRect(0, 219, w, 5);
    for (let i = 0; i <= 20; i++) {
      const x = (i * w) / 20;
      c.fillStyle = '#64847e';
      c.fillRect(x, 234, 1.86, 169);
      c.fillStyle = '#dec292';
      c.fillRect(x, 221, i % 5 === 0 ? 4 : 2, i % 5 === 0 ? 21 : 12);
    }
    c.save();
    c.beginPath();
    c.rect(sweep === 1 ? 0 : w * k, 229, t * w, 192);
    c.clip();
    c.fillStyle = '#90bfb3';
    c.fillRect(0, 237, w, 180);
    c.fillStyle = '#315d66';
    c.fillRect(0, 351, w, 67);
    paintBoat(c, w * 0.5, 327, width, 148);
    c.restore();
    c.fillStyle = '#f0dfbf';
    c.font = 'italic bold 29px Georgia, serif';
    c.textAlign = 'left';
    c.fillText(showOld ? 'Iris' : 'Missing', 21, 42);
    c.fillText('Proof', 21, 279);
    screen.needsUpdate = true;
  }
  return expose;
}
function dial(a, g, j) {
  const x = [-1.738, -0.604, 0.524, 1.726][j],
    z0 = 0.521;
  const q = at(x, 0, z0, 0, g);
  cyl(q, 0.127, 0.158, 0.099, iron(), 0, 0.04, 0, 22);
  ring(q, 0, 0.138, 0, 0.131, 0.012, brass(), true);
  const symbols = ['BOAT', 'WIND', 'SLIT', 'START'];
  plaque(q, 0, -0.006, 0.094, 0.452, 0.112, symbols[j], 0, j === 3 ? '#a6492f' : '#3c4f4f');
  const arm = at(cx + x, h + 0.144, z + z0, 0, a.live);
  if (j === 3) {
    cyl(arm, 0.093, 0.108, 0.054, red(), 0, 0, 0, 21);
    cyl(arm, 0.061, 0.077, 0.021, brass(), 0, 0.053, 0, 16);
  } else {
    box(arm, 0.216, 0.024, 0.039, brass(), 0, 0.003, 0);
    cyl(arm, 0.026, 0.032, 0.059, red(), 0.092, 0.024, 0);
    if (j === 1)
      for (let i = 0; i < 5; i++) {
        const t = (PI * 2 * i) / 5;
        cyl(q, 0.008, 0.011, 0.017, white(), 0.118 * cos(t), 0.139, -0.118 * sin(t));
      }
  }
  join(arm);
  return {
    x: cx + x,
    z: z + z0,
    update(dt, gears, running) {
      const { direction, speed, sweep } = timing(gears);
      arm.rotation.y = [direction > 0 ? 0 : PI, (speed - 1) * 0.4 * PI, sweep > 0 ? 0 : PI, 0][j];
      arm.position.y = h + 0.144 - (running && j === 3 ? 0.03 : 0);
    },
  };
}
const labels = ['Reverse the ferry', 'Wind the ferry', 'Reverse the slit', 'Release both springs'];
const reversal = (title, direction) => title + (direction > 0 ? ' runs right.' : ' runs left.');
export function exposure(a) {
  const g = at(cx, h, z, 0, a.fixed);
  armature(g);
  a.block(cx, z, 4.618, 1.188, h + 0.116, H);
  a.block(cx, z - 0.427, 4.41, 0.152, h + 1.948, h);
  shade(a.fixed, cx, H + 0.041, z, 5.011, 1.674);
  const expose = scene(a);
  const controls = [0, 1, 2, 3].map((j) => dial(a, g, j));
  const eye = () =>
    view(
      [cx, h + 1.073, 36.702],
      [cx, h + 0.971, z],
      (360 / PI) * atan(max(1.456, 2.815 / camera.aspect) / 3.073),
      true,
    );
  let running = false,
    frame = null,
    previous = '',
    age = 0,
    proof = false;
  function stop() {
    if (frame && a.frame === frame) a.frame = null;
    if (running) previous = '';
    running = false;
    frame = null;
  }
  a.onExit(stop);
  a.reset(() => {
    stop();
    previous = '';
    proof = a.s.release;
  });
  function apply(j) {
    const { s } = a;
    if (s.minnow < 2 || !whole(s.panes)) {
      a.say([
        [
          'Shore Line',
          '“Move a slit from one end of the pier to the other. Take a little picture every inch of the way.”',
          eye,
        ],
        ['Demonstration', '“Compare with the complete set of glass plates on the opposite wall.”', eye],
      ]);
      return;
    }
    if (s.minnow >= 3) {
      a.say([
        [
          'Shore Line',
          'The little engine rattles in its cradle. A boat just like the one in the old photograph has come out on the paper.',
          eye,
        ],
      ]);
      return;
    }
    if (j === 3) {
      running = true;
      age = 0;
      proof = false;
      a.frame = frame = eye();
      return;
    }
    s.gears = turn(s.gears, j);
    proof = s.release = false;
    a.save();
    const m = timing(s.gears);
    const text = [
      reversal('The boat', m.direction),
      'The spring is at ' + ['one turn.', 'two turns.', 'three turns.', 'four turns.', 'five turns.'][m.speed - 1],
      reversal('The slit', m.sweep),
    ][j];
    a.toast('Shore Line', text, 1.65);
  }
  for (const [j, { x, z }] of controls.entries()) {
    a.action(
      x,
      h + 0.153,
      z,
      () => (a.s.minnow === 2 && whole(a.s.panes) ? labels[j] : 'Study the model'),
      () => apply(j),
      { radius: 0.835, free: true },
    );
  }
  const prev = a.peek;
  a.peek = () =>
    running ? { label: 'Stop the springs', use: stop } : frame ? { label: 'Step away', use: stop } : prev?.();
  a.on((dt, t, reset) => {
    const { s } = a;
    const ready = whole(s.panes);
    const stamp = [s.gears, ready, proof].join();
    if (frame && (a.p.speed > 0.147 || a.p.busy || hypot(a.x - cx, a.z - z) > 3.163)) stop();
    if (running) {
      age += dt;
      const k = clamp((age - 0.323) / 5.442);
      expose(s.gears, k, ready);
      if (k === 1) {
        running = false;
        proof = s.release = true;
        if (replica(s.gears)) {
          stop();
          s.minnow = 3;
          a.say([
            [
              'The new print',
              'Eight windows, one ordinary boat and an enormous stretch of deck between them.',
              eye,
            ],
            ['Minnow', 'The boat went the same way as the slit. It got in the way for longer.'],
            ['You', 'Like walking very slowly through a revolving door.'],
            [
              'Minnow',
              'Like Iris. She could have run from one end to the other in the time it took to take her picture.',
            ],
          ]);
        }
        a.save();
      }
    } else if (reset || stamp !== previous) expose(s.gears, proof ? 1 : 0, ready);
    for (const q of controls) q.update(dt, s.gears, running);
    previous = stamp;
  });
  a.ferryView = eye;
}

import {
  T,
  at,
  mesh,
  box,
  cyl,
  rod,
  mat,
  brass,
  copper,
  iron,
  oak,
  trim,
  pale,
  luminous,
  ring,
  disc,
  wheel,
  tube,
  post,
  textPlate,
  sprig,
  lantern,
  scroll,
  cabinet,
  rack,
  easel,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { clack } from './sound.js';
import { destination, traffic } from './annex-waterlogic.js';
import { pool, quay, coping, tideWheel } from './annex-water.js';
import { platform } from './annex-transport.js';
const { PI, sin, cos, min, abs } = Math;
const bayX = (i) => (i - 3) * 1.304;
const lockZ = -2.796;
function launch(r, id) {
  const right = id < 4;
  const g = at(0, 0.37, lockZ, right ? 0 : PI, r.live);
  const paint = mat('siding', right ? 0xb44e32 : 0x267873);
  const stripe = right ? 0xff823c : 0x6ce5dc;
  box(g, 0.86, 0.214, 0.654, paint, 0, -0.036, 0);
  box(g, 0.892, 0.038, 0.674, brass(), 0, 0.177, 0);
  // A blunt stern, pointed bow and coloured navigation lamp duplicate
  // the painted chevrons along the gunwales.
  const bow = new T.Shape();
  bow.moveTo(0.394, -0.321);
  bow.lineTo(0.636, 0);
  bow.lineTo(0.394, 0.321);
  bow.closePath();
  const end = mesh(g, new T.ExtrudeGeometry(bow, { depth: 0.214, bevelEnabled: false }), paint);
  end.rotation.x = -PI / 2;
  end.position.y = -0.036;
  box(g, 0.647, 0.157, 0.437, oak(), -0.077, 0.214, 0);
  box(g, 0.695, 0.054, 0.512, mat('deck', 0x73462e), -0.077, 0.37, 0);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) box(g, 0.134, 0.072, 0.023, iron(), -0.274 + j * 0.196, 0.265, 0.216 * s);
    for (const v of [-1, 1])
      rod(g, [-0.161, 0.091 + v * 0.069, 0.335 * s], [0.11, 0.091, 0.335 * s], 0.021, pale());
  }
  cyl(g, 0.079, 0.082, 0.126, iron(), -0.246, 0.424, 0);
  cyl(g, 0.082, 0.073, 0.044, copper(), -0.246, 0.533, 0);
  cyl(g, 0.036, 0.043, 0.121, luminous(stripe), 0.287, 0.214, 0);
  return g;
}
export function northLock(r) {
  const g = r.fixed;
  pool(r, 0, lockZ, 9.544, 2.414, () => 0.412, 0x205964);
  coping(r, 0, lockZ, 9.544, 2.414, 0.511, 0.332, true);
  for (const x of [-4.926, 4.926]) {
    post(g, x, lockZ, 0.462, 2.189, 0.18, iron());
    wheel(g, x, 2.742, lockZ, 0.364);
  }
  box(g, 10.326, 0.144, 0.205, trim(), 0, 2.624, lockZ);
  for (const side of [-1, 1])
    tube(g, [-4.96, 2.706, lockZ + side * 0.131], [4.96, 2.706, lockZ + side * 0.131], 0.039);
  box(g, 9.462, 0.211, 0.547, mat('slate', 0x254258), 0, 0.182, lockZ);
  // The raised stone cradle below the launches cannot strand a swimmer.
  quay(r, 0, lockZ, 9.394, 0.847, 0.459);
  const lifting = at(0, 0, 0, 0, r.live);
  for (const offset of [-0.327, 0.327]) {
    rod(lifting, [offset, 0, 0], [offset, 1, 0], 0.012, copper());
    ring(lifting, offset, 0.035, 0, 0.046, 0.011, iron());
  }
  for (const s of [-1, 1]) {
    const a = cabinet(g, s * 3.771, -5.215, 2.824, 0.964, 0.666);
    r.block(s * 3.771, -5.215, 2.824, 0.666, 0.965);
    sprig(a, 'ivy', s * 0.756, 0.813, 0.418, 0.715);
    lantern(a, -s * 0.911, 0.966, 0.077, 1.042);
    r.light(s * 2.839, 1.473, -4.453, 0xffbb75, 13.116, 6.62);
    for (let j = 0; j < 5; j++) scroll(a, -0.641 + 0.273 * j, 0.979, 0.033, 0.114, 0.512);
  }
  const panel = at(0, 1.776, -5.641, 0, g);
  for (const side of [-1, 1]) {
    disc(panel, side * 1.592, 0, 0, 0.617, 0.112, iron());
    wheel(panel, side * 1.592, 0, 0.113, 0.576);
    tube(panel, [side * 1.592, 0.633, 0], [side * 1.592, 2.221, 0], 0.111);
  }
  for (let j = -2; j <= 2; j++) tube(panel, [j * 0.272, -1.679, 0.057], [j * 0.272, 2.331, 0.057], 0.067);
  disc(panel, 0, 0, 0.147, 0.931, 0.112, trim());
  disc(panel, 0, 0, 0.227, 0.882, 0.083, mat('siding', 0x244a54));
  ring(panel, 0, 0, 0.292, 0.833, 0.022, brass());
  for (let i = 0; i < 5; i++)
    rod(
      panel,
      [0.461 * cos(i * PI * 0.8), 0.461 * sin(i * PI * 0.8), 0.32],
      [0.461 * cos((i + 1) * PI * 0.8), 0.461 * sin((i + 1) * PI * 0.8), 0.32],
      0.028,
      brass(),
    );
  textPlate(panel, 0, -0.606, 0.346, 'POST', 0.479, 0.156);
  const boats = Array.from({ length: 6 }, (_, i) => launch(r, i + 1));
  const crane = at(0, 0, lockZ, 0, r.live);
  box(crane, 0.363, 0.284, 0.257, brass(), 0, 2.494, 0);
  disc(crane, 0, 2.613, 0.247, 0.119, 0.099, iron());
  let state = traffic(r.s.hauls);
  let crossing = null;
  const busy = () => !!crossing;
  function spaceFor(i) {
    return destination(state.boats, i) >= 0;
  }
  function tow(i) {
    if (busy()) return;
    if (!spaceFor(i)) return r.toast('No clear berth', 'The next launch must have room to land.');
    const end = destination(state.boats, i),
      id = state.boats[i];
    const path = r.s.hauls;
    path.fill(0, state.turns);
    path[state.turns] = i + 1;
    state = traffic(path);
    crossing = { i, end, id, time: 0 };
    if (state.won)
      r.mark('lock', [
        [
          'A splinter of red paint',
          'The last letter boat noses into its berth. Something bangs loose in the sluice.',
        ],
        ['A damp cargo manifest', 'Return pump. Spare wheel. Two dozen new brass labels pointing east.'],
        ['You', 'All twenty-four arrows point the same way.'],
      ]);
    else r.save();
  }
  for (let i = 0; i < 7; i++) {
    const x = bayX(i);
    const a = at(x, 0, -1.165, 0, g);
    box(a, 0.426, 0.601, 0.249, trim(), 0, 0, 0);
    disc(a, 0, 0.53, 0.181, 0.118, 0.146, brass());
    textPlate(a, 0, 0.237, 0.179, String(i + 1), 0.229, 0.178);
    const linked = disc(r.live, x, 0.533, -0.903, 0.082, 0.045, iron());
    r.block(x, -1.165, 0.412, 0.266, 0.617);
    r.action(
      x,
      0.479,
      -1.072,
      () => {
        const n = state.boats[i];
        if (!n || r.s.lock) return null;
        return n < 4 ? 'Tow east' : 'Tow west';
      },
      () => tow(i),
      { radius: 0.949 },
    );
    r.animate(() => (linked.material = state.boats[i] ? iron() : luminous(0x9df2f3, 0.914)));
  }
  lever(
    r,
    -3.343,
    1.865,
    'Reverse the last tow',
    () => false,
    () => {
      if (busy() || !state.turns) return;
      const end = state.boats.indexOf(0);
      r.s.hauls.fill(0, state.turns - 1);
      const prev = traffic(r.s.hauls);
      const i = prev.boats.indexOf(0),
        id = state.boats[i];
      state = prev;
      crossing = { i, end, id, time: 0 };
      r.save();
    },
    { name: 'Undo', condition: () => !r.s.lock && !!state.turns },
  );
  lever(
    r,
    3.31,
    1.868,
    'Return all six launches',
    () => false,
    () => {
      r.s.hauls.fill(0);
      state = traffic(r.s.hauls);
      crossing = null;
      r.save();
    },
    { name: 'Reset', condition: () => !r.s.lock && !!state.turns, red: true },
  );
  r.animate((dt, t, reset) => {
    if (reset) {
      state = traffic(r.s.hauls);
      crossing = null;
    }
    for (let i = 0; i < 7; i++) {
      const id = state.boats[i];
      if (!id) continue;
      const b = boats[id - 1];
      b.position.set(bayX(i), 0.423 + 0.014 * sin(t * 1.247 + id), lockZ);
      b.rotation.z = 0.034 * sin(t * 1.657 + id * 0.716);
    }
    if (crossing) {
      const { i, end, id } = crossing;
      crossing.time = min(1, crossing.time + dt * 1.257);
      const w = crossing.time;
      const blend = w * w * (3 - 2 * w);
      const x = bayX(i) * (1 - blend) + bayX(end) * blend;
      const y = abs(end - i) > 1 ? 0.894 * sin(PI * w) : 0.037 * sin(PI * w);
      boats[id - 1].position.set(x, 0.423 + y, lockZ);
      crane.position.x = x;
      if (w >= 1) {
        crossing = null;
        clack(0.529);
      }
    } else crane.position.x = T.MathUtils.damp(crane.position.x, bayX(state.boats.indexOf(0)), 4, dt);
    const length = crossing
      ? 1.517 - (abs(crossing.end - crossing.i) > 1 ? 0.892 : 0) * sin(crossing.time * PI)
      : 1.217;
    lifting.position.set(crane.position.x, 2.547 - length, lockZ + 0.039);
    lifting.scale.y = length;
  });
  easel(
    r,
    -1.626,
    2.417,
    'Right of way',
    [
      [
        'The lock master',
        'Red launches deliver east. Green return west. Every boat is on the wrong side of the lock.',
      ],
      [
        'A dockside order',
        'Tow one place forward into a clear berth. The crane can lift you over one oncoming boat if the berth beyond it is free.',
      ],
      [
        'In pencil',
        'The handle in front of each boat tows it. The two behind you undo the last tow or call all six back.',
      ],
    ],
    0.463,
  );
  const a = cabinet(g, 3.479, 4.739, 2.213, 0.746, 0.819, 0, PI);
  r.block(3.479, 4.739, 2.213, 0.82, 0.746);
  sprig(a, 'reading', 0.413, 0.747, 0, 0.27);
  lantern(a, -0.596, 0.748, 0, 0.737);
  r.action(3.441, 0.652, 4.318, 'Read a letter to the lock master', () =>
    r.say([
      [
        'Unsigned',
        'Please extend a job offer to my daughter. She can sew a torn sail and repair a clock. Give her real work.',
      ],
      ['Unsigned', 'I don’t think she should spend all summer bringing me cups of tea I can’t drink.'],
      ['In the margin', 'She reads these letters for me. I suppose she’s found out.'],
    ]),
  );
}

export function aqueduct(r) {
  const g = r.fixed;
  pool(r, 0, 0, 8.578, 7.432, () => 0.343, 0x376872);
  coping(r, 0, 0, 8.578, 7.432, 0.469, 0.44);
  // The four cups share a shaft. Under high pressure their stroke is
  // shorter, but the chain completes a revolution at the same speed.
  const profile = [
    [-3.518, -0.284, 0.829, 0.186],
    [-1.773, -0.512, 1.299, 0.316],
    [0, 0.052, 1.791, 0.417],
    [1.781, 0.697, 2.257, 0.29],
  ];
  const cups = [];
  for (const [x, z, mid, half] of profile) {
    const p = platform(r, x, z, 1.433, 1.843, mid - half, mid + half, '', true);
    const a = p.a;
    for (const side of [-1, 1]) {
      const u = x + 0.47 * side;
      rod(a, [0.478 * side, 0.019, -0.779], [0.478 * side, 4.113, -0.779], 0.014, brass());
      tube(g, [u, 3.851, -4.878], [u, 3.851, 4.846], 0.031, iron());
    }
    for (let k = -3; k <= 3; k++) box(a, 1.372, 0.032, 0.237, oak(), 0, -0.019, k * 0.248);
    const drum = wheel(r.live, x, 3.433, z - 0.823, 0.427);
    cups.push({ p, mid, half, drum });
    ring(a, 0, 0.028, 0, 0.423, 0.014, brass(), true);
  }
  rod(g, [-4.893, 3.424, -0.722], [4.784, 3.424, -0.722], 0.084, iron());
  r.animate((dt, t, reset) => {
    for (const [i, { p, mid, half, drum }] of cups.entries()) {
      const phase = t * 0.943 + i * PI * 0.881;
      const amp = [1, 0.65, 0.266][r.s.tide];
      const h = mid + half * (r.s.span ? 0 : amp * sin(phase));
      if (reset) p.set(h);
      else p.step(h, dt, 0.629);
      if (!r.s.span) drum.rotation.z = phase;
    }
  });
  const end = 2.714;
  quay(r, 3.483, 0.911, 1.501, 2.176, end, true);
  for (const v of [-1, 1]) {
    const u = v * 0.616 + 3.484;
    post(g, u, 1.789, end, 0.478, 0.063, iron());
    lantern(g, u, end + 0.478, 1.789, 0.553, 0xffbc79);
  }
  box(g, 1.331, 0.469, 0.122, trim(), 3.491, end, 1.788);
  lever(
    r,
    3.714,
    0.882,
    'Release the header',
    () => r.s.span,
    () => {
      r.mark('span', [
        ['The high tank', 'Water spills over a lip of green tile and vanishes into the pump hall below.'],
        ['Fen', 'It stopped rising! What did you do?'],
        ['You', 'I pushed a handle.'],
        ['Fen', 'Have you considered doing that a lot?'],
      ]);
    },
    { yaw: -PI / 2, y: end, name: 'Header', condition: () => !r.s.span },
  );
  quay(r, -4.865, 0, 0.279, 2.147, 0.241, true);
  quay(r, -4.326, 0, 0.346, 1.94, 0.506, true);
  tideWheel(r, -3.139, 4.736, PI);
  easel(
    r,
    -3.392,
    -4.594,
    'The high tank',
    [
      [
        'A grease-stained note',
        'The tide drive is linked to the stroke of the four cups. At flood, they travel only a quarter of the distance.',
      ],
      ['Written in pencil', 'Keep the tops clear. The cat walks on them.'],
    ],
    -0.362,
  );
  for (const side of [-1, 1]) {
    const u = 4.933 * side;
    tube(g, [u, 0, -4.912], [u, 3.47, -4.912], 0.127);
    for (const y of [1.063, 2.228]) wheel(g, u, y, -4.717, 0.33);
    const a = rack(g, side * 4.836, 4.887, 1.611, 2.169, 0.519, -side * PI * 0.691);
    r.block(side * 4.836, 4.887, 1.427, 1.265, 2.136);
    for (let j = 0; j < 5; j++) scroll(a, (j - 2) * 0.282, 0.107, 0, 0.119, 0.513);
  }
  r.light(0.124, 3.124, -0.169, 0x77dff1, 10.776, 8.91);
}

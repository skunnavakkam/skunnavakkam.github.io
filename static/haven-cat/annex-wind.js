import {
  T,
  at,
  box,
  cyl,
  rod,
  mat,
  flat,
  brass,
  copper,
  iron,
  oak,
  trim,
  marble,
  pale,
  luminous,
  ring,
  disc,
  wheel,
  fan,
  tube,
  post,
  textPlate,
  contact,
  sprig,
  lantern,
  cabinet,
  easel,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { freshTiles, tileFaces, shiftRail, steam, windPorts } from './annex-waterlogic.js';
const { sin, cos, PI, max, min, abs, hypot } = Math;

function sleeve(r, id) {
  const g = at(0, 0, 0, 0, r.live);
  const form = tileFaces[id];
  const wood = mat('siding', 0x416365);
  box(g, 1.011, 0.991, 0.157, trim(), 0, -0.49, 0);
  box(g, 0.943, 0.929, 0.168, wood, 0, -0.461, 0.022);
  for (const i of [-1, 1]) for (const j of [-1, 1]) disc(g, i * 0.418, j * 0.405, 0.133, 0.034, 0.069, brass());
  const fluid = [];
  const pipes = at(0, 0, 0.223, 0, g);
  for (let k = 0; k < 4; k++) {
    if (!(form & (1 << k))) continue;
    const theta = (k * PI) / 2;
    const branch = at(0, 0, 0, 0, pipes);
    branch.rotation.z = -theta;
    rod(branch, [0, 0, 0], [0, 0.517, 0], 0.135, copper());
    for (const v of [0.204, 0.456]) cyl(branch, 0.166, 0.166, 0.069, brass(), 0, v, 0, 12);
    fluid.push(box(branch, 0.088, 0.538, 0.032, iron(), 0, -0.011, 0.147));
  }
  disc(pipes, 0, 0, 0, 0.193, 0.241, copper());
  fluid.push(disc(pipes, 0, 0, 0.167, 0.119, 0.067, iron()));
  ring(pipes, 0, 0, 0.188, 0.127, 0.023, brass());
  return { body: g, fluid };
}
export function condenser(r) {
  const g = r.fixed;
  const z = -4.622;
  const housing = at(0, 0, z, 0, g);
  box(housing, 3.716, 3.697, 0.457, iron(), 0, 0.066, -0.209);
  for (const side of [-1, 1]) {
    box(housing, 0.117, 3.768, 0.552, brass(), side * 1.741, 0.056, -0.126);
    post(housing, side * 1.868, 0, 0, 3.831, 0.217, trim());
    box(housing, 3.711, 0.137, 0.494, oak(), 0, side > 0 ? 3.617 : 0.262, -0.126);
    const tank = at(side * 3.369, 0, 0, 0, housing);
    cyl(tank, 0.519, 0.567, 3.329, mat('slate', 0x517577), 0, 0.166, 0, 24);
    for (let j = 0; j < 8; j++)
      ring(tank, 0, 0.246 + 0.438 * j, 0, 0.552, 0.043, j === 0 || j === 7 ? brass() : copper(), true);
    cyl(tank, 0.124, 0.514, 0.331, copper(), 0, 3.457, 0, 24);
    cyl(tank, 0.127, 0.127, 0.511, brass(), 0, 3.647, 0);
    box(tank, 0.304, 1.847, 0.124, iron(), 0, 0.79, 0.472);
    box(tank, 0.061, 1.746, 0.135, luminous(side < 0 ? 0xbde6ed : 0xcc8657, 0.756), 0, 0.821, 0.501);
    textPlate(tank, 0, 2.056, 0.626, side < 0 ? 'Steam' : 'Water', 0.72, 0.247);
    contact(tank, 0, 0.014, 0, 1.936, 1.999);
    r.block(side * 3.369, z, 1.147, 1.159, 3.525);
  }
  r.block(0, z, 3.907, 0.758, 3.747);
  const side = 1.034;
  const normal = (i) => [((i % 3) - 1) * side, 2.986 - Math.floor(i / 3) * side];
  const cells = tileFaces.map((_, i) => sleeve(r, i));
  const cold = flat(0x233f40),
    hot = luminous(0x79eaf5, 1.531);
  const inletY = normal(0)[1],
    outY = normal(8)[1];
  tube(housing, [-2.973, inletY, 0.229], [-1.538, inletY, 0.229], 0.158);
  tube(housing, [1.538, outY, 0.229], [2.975, outY, 0.229], 0.153);
  rod(housing, [-2.98, inletY, 0.372], [-1.558, inletY, 0.372], 0.051, hot);
  const out = rod(r.live, [1.558, outY, z + 0.372], [2.98, outY, z + 0.372], 0.052, cold);
  let moving = -1,
    time = 0,
    from = freshTiles,
    path;
  function turn(i) {
    if (time > 0) return;
    moving = i;
    from = r.s.tiles.slice();
    time = 0.367;
    r.s.tiles = shiftRail(from, i);
    path = steam(r.s.tiles);
    if (path.won)
      r.mark('dew', [
        ['A familiar smell', 'Mint comes up with the first cloud of steam.'],
        ['Fen, through the pipe', 'Are the fans going?'],
        ['You', 'I think so.'],
        ['Fen', 'Good. Then I’m very interested in why the water here has gone up another inch.'],
      ]);
    else r.save();
  }
  const commands = ['Top', 'Middle', 'Base', 'Left', 'Centre', 'Right'];
  for (let i = 0; i < 6; i++) {
    const row = i < 3;
    const x = row ? -2.971 : (i - 4) * 1.376,
      v = row ? -2.986 + i * 1.296 : -1.411;
    lever(
      r,
      x,
      v,
      'Slide ' + commands[i].toLowerCase() + (row ? ' right' : ' down'),
      () => time > 0 && moving === i,
      () => turn(i),
      { yaw: row ? PI * 0.446 : 0, name: commands[i] + (row ? ' →' : ' ↓'), condition: () => !r.s.dew },
    );
  }
  lever(
    r,
    2.932,
    -1.072,
    'Return all rails',
    () => false,
    () => {
      r.s.tiles = freshTiles.slice();
      time = 0;
      moving = -1;
      path = steam(r.s.tiles);
      r.save();
    },
    { name: 'Return', red: true, condition: () => !r.s.dew },
  );
  r.animate((dt, t, reset) => {
    if (reset || !path) {
      path = steam(r.s.tiles);
      time = 0;
      moving = -1;
    }
    time = max(0, time - dt);
    const phase = 1 - time / 0.367;
    const blend = phase * phase * (3 - 2 * phase);
    for (const [i, id] of r.s.tiles.entries()) {
      const { body, fluid } = cells[id];
      const [x, y] = normal(i);
      let u = x,
        v = y,
        w = z + 0.066;
      if (time > 0) {
        const [x0, y0] = normal(from.indexOf(id));
        u = x0 + (x - x0) * blend;
        v = y0 + (y - y0) * blend;
        if (abs(x0 - x) > 1.7 || abs(y0 - y) > 1.7) w += 0.676 * sin(blend * PI);
      }
      body.position.set(u, v, w);
      const wet = path.wet.includes(i) && time <= 0;
      for (const m of fluid) m.material = wet ? hot : cold;
    }
    out.material = path.out && time <= 0 ? hot : cold;
  });
  easel(
    r,
    -3.083,
    2.217,
    'Cooling train',
    [
      [
        'A boiler inspector',
        'Steam enters at the top left. Collect cool water at the bottom right. Any missed section will leave the outlet too hot.',
      ],
      [
        'A dog-eared drawing',
        'Slide a row right or a column down. The piece on the end rides back to the other end.',
      ],
      [
        'In square handwriting',
        'The old slate switch is under the far tank. Turn it if the rails need setting back.',
      ],
    ],
    PI * 0.379,
  );
  for (const side of [-1, 1]) {
    const a = at(side * 4.872, 0, 3.825, -PI * 0.5 * side, g);
    box(a, 2.778, 0.792, 0.964, mat('deck', 0x5e5038), 0, 0.011, 0);
    for (let j = -2; j <= 2; j++) {
      const x = j * 0.544;
      tube(a, [x, 0.801, 0], [x, 2.021 + 0.317 * cos(j), 0], 0.105);
      cyl(a, 0.181, 0.184, 0.079, brass(), x, 2.013 + 0.317 * cos(j), 0);
      wheel(a, x, 1.116, 0.138, 0.182);
    }
    r.block(side * 4.872, 3.825, 0.986, 2.776, 0.821);
  }
  r.light(0, 1.679, -2.762, 0x8dccdf, 8.317, 6.742);
}

function porch(r, x, z, y, number) {
  const g = at(x, 0, z, 0, r.fixed);
  box(g, 2.269, 0.174, 2.054, trim(), 0, y - 0.176, 0);
  box(g, 2.292, 0.069, 2.088, oak(), 0, y - 0.071, 0);
  r.block(x, z, 2.269, 2.054, y, y - 0.174);
  for (const side of [-1, 1]) {
    post(g, side * 0.98, Math.sign(z) * 0.92, 0, y, 0.112, iron());
    r.block(x + side * 0.98, z + Math.sign(z) * 0.92, 0.177, 0.182, y);
    box(g, 0.057, 0.052, 2.014, brass(), side * 1.091, y - 0.063, 0);
  }
  textPlate(g, 0, y - 0.104, -Math.sign(z) * 1.043, number, 0.881, 0.267, z < 0 ? 0 : PI);
}
function vent(r, x, z, yaw, n, number, open) {
  const g = at(x, 0, z, yaw, r.fixed),
    a = at(x, 0, z, yaw, r.live);
  box(g, 1.961, 1.447, 0.08, iron(), 0, 2.156, 0);
  box(g, 1.786, 1.269, 0.077, luminous(0x92cef3, 1.029), 0, 2.237, 0.017);
  const slats = [];
  for (let k = 0; k < 6; k++) {
    const blade = at(0, 2.352 + 0.209 * k, 0.163, 0, a);
    box(blade, 1.749, 0.211, 0.054, mat('cedar', 0x3e655e), 0, -0.104, 0);
    box(blade, 1.696, 0.036, 0.071, brass(), 0, -0.096, 0);
    slats.push(blade);
  }
  for (const u of [-1, 1]) post(g, u * 0.943, 0.137, 1.978, 1.799, 0.113, marble());
  textPlate(g, 0, 3.722, 0.144, 'Vent ' + number, 1.018, 0.21);
  r.animate((dt) => {
    const angle = open() ? 1.428 : 0;
    for (const slat of slats) slat.rotation.x = T.MathUtils.damp(slat.rotation.x, angle, 8, dt);
  });
}
function airshaft(r, x, z, high, active) {
  const grate = at(x, 0.035, z, 0, r.fixed);
  cyl(grate, 0.697, 0.708, 0.023, iron(), 0, 0, 0, 24);
  const blade = fan(r.live, x, 0.081, z, 0.581, copper());
  blade.rotation.x = -PI / 2;
  for (let j = 1; j <= 4; j++) ring(grate, 0, 0.096, 0, 0.156 * j, 0.016, iron(), true);
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 6,
      u = 0.628 * cos(a),
      v = 0.628 * sin(a);
    rod(grate, [-u, 0.113, -v], [u, 0.113, v], 0.012, brass());
  }
  const rim = ring(r.live, x, 0.118, z, 0.687, 0.045, iron(), true);
  const streamer = at(x, 0, z, 0, r.live);
  const bits = [];
  for (let j = 0; j < 27; j++) {
    const b = box(streamer, 0.017, 0.197, 0.025, j % 3 ? luminous(0xbde5d4, 0.914) : pale(), 0, 0, 0);
    b.castShadow = false;
    bits.push(b);
  }
  r.block(x, z, 1.148, 1.148, 0.122);
  const hot = luminous(0x87e9d2, 0.693),
    off = trim();
  r.animate((dt, t, reset) => {
    const live = active();
    streamer.visible = live;
    rim.material = live ? hot : off;
    if (!live) return;
    blade.rotation.z -= dt * 3.318;
    for (const [i, b] of bits.entries()) {
      const portion = (t * (0.442 + 0.227 * (i % 3)) + i * 0.3783) % 1;
      const theta = i * 0.983 + t * 1.677 + 0.336 * portion;
      const extent = 0.295 + 0.069 * (i % 5);
      b.position.set(extent * cos(theta), 0.233 + portion * (high + 0.037), extent * sin(theta));
      b.scale.y = 0.272 + sin(portion * PI) * 0.661;
      b.rotation.z = 0.227 * cos(theta);
    }
    if (
      reset ||
      hypot(r.px - x, r.pz - z) > 0.722 ||
      r.p.form !== 'rat' ||
      r.p.busy ||
      r.p.resting ||
      r.p.pos.y > high + 0.516
    )
      return;
    const p = r.p;
    // The silks lift before the animal. Ease into a hover at the handrail
    // instead of flinging a passenger through the roof.
    p.vy = min(2.087, max(-0.431, (high + 0.302 - p.pos.y) * 5.8)) + 7.7 * dt;
    p.onGround = false;
    p.pounce = p.loadJump = null;
    p.coyote = 0;
  });
}
export function windRoom(r) {
  const y = 1.894;
  const g = r.fixed;
  const numbers = ['I', 'II', 'III', 'IV'];
  for (let i = 0; i < 4; i++) {
    const sx = i === 0 || i === 3 ? -1 : 1,
      sz = i < 2 ? -1 : 1;
    const x = sx * 3.194,
      z = sz * 3.166;
    const name = numbers[i];
    const open = () => !!(r.s.vents & (1 << i));
    const active = () => !r.s.wind && !!(windPorts(r.s.vents) & (1 << i));
    porch(r, x, z, y, name);
    vent(r, sx * 5.641, z, (-sx * PI) / 2, i, name, open);
    airshaft(r, x, sz * 1.49, y, active);
    lever(
      r,
      x + sx * 0.413,
      z,
      () => (active() ? (open() ? 'Close ' : 'Open ') + name : 'Feel the clutch'),
      open,
      () => {
        if (!active()) return r.toast('No pressure at ' + name, 'The clutch slips freely.');
        r.s.vents ^= 1 << i;
        if (r.s.vents === 15)
          r.mark('wind', [
            ['The air changes', 'A loose page that was pinned to a grille sails down the gallery.'],
            [
              'A work order',
              'If you replace a garden window, leave the little crescent at the top. When the glass is shut, the works still have to breathe.',
            ],
            ['You', 'Every window has a little crescent of putty. Someone did a lovely job of filling them in.'],
          ]);
        else r.save();
      },
      { y, yaw: (-sx * PI) / 2, name: 'Vent ' + name, condition: () => !r.s.wind },
    );
    const pressure = disc(r.live, x + sx * 0.413, y + 0.759, z, 0.084, 0.101, iron());
    pressure.rotation.y = PI / 2;
    r.animate(() => (pressure.material = active() ? luminous(0xacf8e3, 0.863) : iron()));
  }
  for (const u of [-1, 1]) {
    // All four clutches are accessible from the same narrow gallery.
    for (const vertical of [true, false]) {
      const tx = vertical ? u * 3.94 : 0,
        tz = vertical ? 0 : u * 3.821;
      const width = vertical ? 0.743 : 4.144,
        depth = vertical ? 4.302 : 0.761;
      const q = at(tx, 0, tz, 0, g);
      box(q, width, 0.114, depth, mat('deck', 0xb38052), 0, y - 0.116, 0);
      r.block(tx, tz, width, depth, y, y - 0.116);
      for (const side of [-1, 1]) {
        const x1 = side * (width / 2 - 0.068),
          z1 = side * (depth / 2 - 0.052);
        if (vertical) rod(q, [x1, y - 0.151, -depth / 2], [x1, y - 0.151, depth / 2], 0.044, copper());
        else rod(q, [-width / 2, y - 0.151, z1], [width / 2, y - 0.151, z1], 0.044, copper());
      }
    }
  }
  easel(
    r,
    -1.699,
    2.414,
    'Test papers',
    [
      [
        'Air test',
        'Feed a scrap of paper into a running fan. It ought to float all the way up to the gallery. Something very small and light will do.',
      ],
      [
        'The fitter',
        'Only a vent under pressure will turn. Look for a green lamp. To send the wind down to the lock, open all four shutters.',
      ],
    ],
    PI * 0.281,
  );
  const cabinet1 = cabinet(g, 0.622, -0.771, 2.253, 0.617, 1.011);
  r.block(0.622, -0.771, 2.253, 1.011, 0.617);
  sprig(cabinet1, 'book', -0.641, 0.618, 0, 0.133);
  sprig(cabinet1, 'reading', 0.217, 0.622, 0, 0.333);
  lantern(cabinet1, 0.814, 0.621, -0.101, 0.687);
  r.action(0.621, 0.649, -0.186, 'Unroll the duct plan', () =>
    r.say([
      [
        'In green',
        'The pilot fan always serves I. A second stream slips past all the shut vents until it meets an open one.',
      ],
      [
        'In blue',
        'The first open vent sends that stream up the next shaft. If IV is first, the second stream goes out to the lock.',
      ],
      ['In black', 'Observe this before writing another letter about my engineering.'],
    ]),
  );
}

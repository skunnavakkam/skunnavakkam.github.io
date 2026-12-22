import {
  T,
  at,
  box,
  cyl,
  rod,
  mat,
  brass,
  copper,
  iron,
  trim,
  luminous,
  ring,
  disc,
  wheel,
  post,
  tablet,
  contact,
  lantern,
  haze,
  easel,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { chime, clack } from './sound.js';
import { trolley } from './annex-transport.js';
import { courses, craneMove, abutments, bobbins, berth } from './annex-waterlogic.js';
const { PI, hypot, min } = Math;
const pitch = 1.789;
const point = (n) => [((n % 5) - 2) * pitch, (Math.floor(n / 5) - 2) * pitch];
const labels = ['north', 'east', 'south', 'west'];
const tints = [0xeaa85b, 0x56c6c8, 0xc66573];
function diagram(r, x, z, angle) {
  const g = at(x, 0, z, angle, r.fixed),
    b = at(x, 0, z, angle, r.live);
  box(g, 2.585, 2.551, 0.157, trim(), 0, 0.337, 0);
  box(g, 2.447, 2.438, 0.047, mat('slate', 0x293c45), 0, 0.403, 0.108);
  tablet(g, 0, 3.134, 0, 'Windlass', 1.236);
  for (let k = -2; k < 3; k++) {
    rod(g, [k * 0.439, 0.657, 0.164], [k * 0.439, 2.549, 0.164], 0.008, brass());
    rod(g, [-0.966, 1.61 + k * 0.439, 0.164], [0.966, 1.61 + k * 0.439, 0.164], 0.008, brass());
  }
  const marks = [];
  for (let i = 0; i < 25; i++) {
    const u = ((i % 5) - 2) * 0.439,
      v = 1.611 - (Math.floor(i / 5) - 2) * 0.439;
    if (abutments.includes(i)) {
      box(g, 0.325, 0.329, 0.042, copper(), u, v - 0.159, 0.181);
      for (const d of [-1, 1])
        rod(g, [u - 0.113, v - 0.115 * d, 0.217], [u + 0.113, v + 0.115 * d, 0.217], 0.022, iron());
    }
    if (i === berth) ring(g, u, v, 0.201, 0.181, 0.026, brass());
    const pack = bobbins.indexOf(i);
    if (pack >= 0) marks.push(disc(b, u, v, 0.212, 0.133, 0.047, luminous(tints[pack])));
  }
  const lead = ring(b, 0, 0, 0.248, 0.122, 0.037, luminous(0xfafff1, 0.936));
  return (u, v) => {
    lead.position.x = (u / pitch) * 0.439;
    lead.position.y = 1.611 - (v / pitch) * 0.439;
    for (const [i, m] of marks.entries()) m.visible = !(r.s.goods & (1 << i));
  };
}
export function windlass(r) {
  const g = r.fixed;
  const h = 0.676;
  const cart = trolley(r, ...point(berth), 1.538, 1.538, h);
  const body = cart.body;
  box(body, 1.538, 0.104, 1.538, trim(), 0, -0.103, 0);
  box(body, 1.472, 0.032, 1.472, mat('deck', 0xb48755), 0, -0.024, 0);
  box(body, 1.431, 0.497, 1.431, mat('siding', 0x386362), 0, -0.585, 0);
  contact(body, 0, -h, 0, 2.521, 2.479);
  ring(body, 0, 0.012, 0, 0.317, 0.018, brass(), true);
  const wheels = [],
    lights = [],
    controls = [];
  let ride = null;
  function setCourse(i) {
    if (ride || !cart.riding()) return;
    const result = craneMove(r.s.cart, r.s.goods, i);
    if (result.cell === r.s.cart) return r.toast('The carriage is against a stop.');
    const to = point(result.cell),
      from = point(r.s.cart);
    r.ctx.clear();
    clack(1);
    const delta = hypot(to[0] - from[0], to[1] - from[1]);
    ride = { result, from, to, duration: 0.421 + delta * 0.294, t: 0 };
  }
  function arrive(result) {
    const pack = bobbins.indexOf(result.cell),
      fresh = result.goods !== r.s.goods;
    r.s.cart = result.cell;
    r.s.goods = result.goods;
    ride = null;
    if (result.delivered) {
      return r.mark('drum', [
        ['The windlass', 'All three drums turn together. A heavy cable tightens under the floorboards.'],
        ['A voice down the shaft', 'Oh. That was you. I was hoping we’d acquired a sea monster.'],
        ['You', 'Are you all right?'],
        ['Fen', 'I’m trying to remember the second verse of a song. Please keep talking.'],
      ]);
    }
    if (fresh) {
      chime(pack);
      r.toast(['Copper bobbin', 'Green bobbin', 'Rose bobbin'][pack], 'The rope catches on the travelling hook.');
    } else clack(0.699);
    r.save();
  }
  for (const [i, [dx, dz]] of courses.entries()) {
    const u = 0.667 * dx,
      v = 0.667 * dz;
    const a = at(0, 0, 0, (-i * PI) / 2, body);
    box(a, 1.539, 0.086, 0.048, brass(), 0, -0.097, -0.751);
    box(a, 1.388, 0.057, 0.06, iron(), 0, -0.522, -0.733);
    for (const side of [-1, 1]) {
      const q = wheel(a, side * 0.428, -0.473, -0.747, 0.187);
      wheels.push(q);
      rod(a, [side * 0.171, 0.032, -0.421], [0, 0.032, -0.649], 0.033, brass());
    }
    const lamp = cyl(a, 0.062, 0.088, 0.056, iron(), 0, 0.018, -0.522, 12);
    lights.push(lamp);
    const o = cart.action(
      u,
      0.092,
      v,
      () => (ride || !cart.riding() || r.s.drum ? null : 'Ride ' + labels[i]),
      () => setCourse(i),
      { radius: 0.67, above: 0.481, below: 0.317, lip: 0.432 },
    );
    controls.push(o);
  }
  const chart = diagram(r, -3.396, -5.647, 0);
  const track = at(0, 0, 0, 0, g);
  for (let i = -2; i <= 2; i++) {
    for (const side of [-1, 1]) {
      const u = i * pitch + 0.31 * side;
      box(track, 0.046, 0.04, 8.963, iron(), u, 0.006, 0);
      box(track, 8.982, 0.048, 0.046, iron(), 0, 0.015, u);
      rod(track, [i * pitch, 3.548, -4.71], [i * pitch, 3.548, 4.71], 0.037, copper());
      rod(track, [-4.71, 3.549, i * pitch], [4.71, 3.549, i * pitch], 0.037, copper());
    }
    for (const sign of [-1, 1]) {
      for (const [x, z] of [
        [i * pitch, 4.507 * sign],
        [4.507 * sign, i * pitch],
      ]) {
        box(track, 0.246, 0.162, 0.243, trim(), x, 0.012, z);
        cyl(track, 0.073, 0.093, 0.034, brass(), x, 0.168, z, 12);
      }
    }
  }
  // The stone stops extend high enough to be seen over the trolley.
  for (const n of abutments) {
    const [x, z] = point(n);
    const plinth = at(x, 0, z, 0, g);
    box(plinth, 1.141, 1.686, 1.141, mat('brick', 0x806146), 0, 0, 0);
    for (const y of [0.074, 0.423, 1.428]) box(plinth, 1.183, 0.074, 1.183, brass(), 0, y, 0);
    box(plinth, 1.276, 0.116, 1.276, trim(), 0, 1.647, 0);
    for (const [i, [dx, dz]] of courses.entries()) {
      const face = at(-dx * 0.594, 0.962, -dz * 0.594, (-i * PI) / 2, plinth);
      for (const v of [-1, 1]) rod(face, [-0.261, -v * 0.271, 0], [0.261, v * 0.271, 0], 0.047, copper());
    }
    lantern(plinth, 0, 1.768, 0, 0.881);
    r.block(x, z, 1.23, 1.228, 1.781);
    contact(g, x, 0, z, 1.961, 1.913);
  }
  const pulleys = [];
  for (const [i, cell] of bobbins.entries()) {
    const [x, z] = point(cell);
    const marker = at(x, 0, z, 0, g);
    ring(marker, 0, 0.051, 0, 0.496, 0.034, luminous(tints[i], 0.539), true);
    const hanger = at(x, 0, z, 0, r.live);
    rod(hanger, [0, 2.15, 0], [0, 3.62, 0], 0.029, brass());
    cyl(hanger, 0.213, 0.213, 0.527, mat('linen', tints[i]), 0, 1.931, 0, 18);
    for (const y of [1.897, 2.439]) cyl(hanger, 0.283, 0.293, 0.068, brass(), 0, y, 0, 18);
    haze(hanger, 0, 2.145, 0, 1.426, tints[i], 0.331);
    pulleys.push(hanger);
  }
  const spool = at(-4.529, 1.009, -0.062, 0, g);
  ring(spool, 0, -0.956, 0, 0.353, 0.061, brass(), true);
  for (const dx of [-1, 1]) {
    const p = at(dx * 3.731, 0, 5.218, PI, g);
    rod(p, [-0.906, 0.791, 0], [0.906, 0.791, 0], 0.374, mat('deck', 0x955036));
    for (let i = -7; i <= 7; i++) ring(p, 0, 0.791, 0, 0.385, 0.036, copper()).position.x = i * 0.116;
    for (const s of [-1, 1]) post(p, 0.862 * s, 0, 0, 0.791, 0.126, iron());
    r.block(dx * 3.731, 5.218, 1.847, 0.689, 1.169);
  }
  easel(
    r,
    -4.474,
    2.113,
    'Crane book',
    [
      [
        'The windlass',
        'Bring the three hanging bobbins to the brass ring at the west end of the track. The hook catches a line only when the trolley comes to rest beneath it.',
      ],
      [
        'A grease print',
        'Climb onto the deck. Move towards an arrow and press E to travel. The carriage coasts until something stops it.',
      ],
      [
        'North wall',
        'The chart shows each stop and the position of the carriage. The jack of all trades goes free.',
      ],
    ],
    PI * 0.334,
  );
  lever(
    r,
    4.886,
    -2.236,
    'Recall the empty trolley',
    () => false,
    () => {
      if (ride || cart.riding()) return;
      r.ask(
        'Windlass',
        'Return the trolley and all three lines to their starting positions?',
        [
          ['yes', 'Reset the rails'],
          ['no', 'Leave the lines alone'],
        ],
        (choice) => {
          if (choice !== 'yes') return;
          r.s.cart = berth;
          r.s.goods = 0;
          cart.move(...point(berth), false);
          r.save();
        },
      );
    },
    { yaw: -PI / 2, name: 'Recall', condition: () => !r.s.drum && r.s.cart !== berth, red: true },
  );
  r.animate((dt, t, reset) => {
    if (reset) {
      ride = null;
      cart.move(...point(r.s.cart), false);
    }
    if (ride) {
      ride.t = min(1, ride.t + dt / ride.duration);
      const k = ride.t;
      const power = k * k * (3 - 2 * k);
      const x = ride.from[0] * (1 - power) + ride.to[0] * power;
      const z = ride.from[1] * (1 - power) + ride.to[1] * power;
      for (const w of wheels) w.rotation.z += (x - cart.x + z - cart.z) * 4.92;
      cart.move(x, z);
      if (k >= 1) arrive(ride.result);
    }
    chart(cart.x, cart.z);
    for (let i = 0; i < 4; i++) lights[i].material = ride ? iron() : luminous(0xc29359, 0.621);
    for (const [i, hanger] of pulleys.entries()) {
      const used = !!(r.s.goods & (1 << i));
      hanger.position.y = T.MathUtils.damp(hanger.position.y, used ? 1.553 : 0, 6.033, dt);
      hanger.visible = hanger.position.y < 1.549;
    }
  });
}

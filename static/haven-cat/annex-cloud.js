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
  weld,
  ring,
  disc,
  wheel,
  tube,
  post,
  tablet,
  textPlate,
  contact,
  sprig,
  vase,
  lantern,
  sideTable,
  easel,
} from './annex-art.js';
import { chime, clack } from './sound.js';
import { trolley } from './annex-transport.js';
import { dialog } from './hud.js';
import { cam } from './camera.js';
const { PI, abs, max, sin, cos } = Math;
const { clamp, damp } = T.MathUtils;
const low = 0.126,
  high = 1.924,
  berth = -3.748,
  lane = -0.973;
// Each pair samples both wind directions. Two of the shutters lie
// between the warm upper current and the cool return, at different X.
export const catchments = [
  [-2.739, 0.202],
  [-2.739, 1.874],
  [-0.101, 0.608],
  [-0.101, 1.828],
  [2.387, 0.194],
  [2.387, 1.214],
];

function basket(r, car) {
  const body = car.body;
  box(body, 1.436, 0.117, 1.243, mat('deck', 0xb4723b), 0, -0.116, 0);
  for (const s of [-1, 1]) {
    rod(body, [s * 0.659, 0.037, -0.602], [s * 0.659, 0.037, 0.612], 0.031, brass());
    rod(body, [-0.657, 0.035, s * 0.6], [0.657, 0.035, s * 0.6], 0.027, brass());
    box(body, 0.106, 0.171, 0.085, trim(), s * 0.632, 0.002, 0.398);
    rod(body, [s * 0.643, 0.084, 0.387], [s * 0.414, 0.912, 0.062], 0.011, copper());
    rod(body, [s * 0.648, 0.078, -0.516], [s * 0.417, 0.941, -0.027], 0.012, copper());
    rod(body, [s * 0.672, 0.081, 0.401], [s * 0.651, 0.081, -0.563], 0.012, copper());
  }
  ring(body, 0, 0.017, 0, 0.336, 0.015, brass(), true);
  const trim0 = at(0, 0, 0, 0, body);
  ring(trim0, 0, 0.965, 0, 0.407, 0.026, brass(), true);
  cyl(trim0, 0.299, 0.141, 0.155, iron(), 0, 0.817, 0, 16);
  const envelope = at(0, 1.342, 0, 0, trim0);
  const silk = mat('sail', 0xfbc875, { side: T.DoubleSide }),
    red = mat('sail', 0xa43a20, { side: T.DoubleSide });
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    const gore = mesh(envelope, new T.SphereGeometry(0.552, 5, 10, a, PI / 6), i % 2 ? silk : red, 0, 0, 0);
    gore.scale.y = 1.038;
    rod(envelope, [0.539 * cos(a), 0, 0.539 * sin(a)], [0.276 * cos(a), -0.541, 0.276 * sin(a)], 0.009, brass());
  }
  ring(envelope, 0, 0, 0, 0.564, 0.022, brass(), true);
  cyl(envelope, 0.143, 0.161, 0.056, brass(), 0, 0.532, 0, 14);
  weld(envelope);
  const mark = contact(r.live, berth, 0, lane, 1.714, 1.511);
  const marker = at(berth, 0.03, lane, 0, r.live);
  ring(marker, 0, 0, 0, 0.467, 0.012, brass(), true);
  for (const i of [-1, 1]) rod(marker, [i * 0.094, 0, 0.047], [0, 0, -0.121], 0.026, brass());
  const fire = cyl(trim0, 0.052, 0.097, 0.128, luminous(0xf9cb77, 0.976), 0, 0.717, 0, 10);
  r.animate((dt, t) => {
    mark.position.x = marker.position.x = car.x;
    const h = car.body.position.y;
    mark.scale.setScalar(1 + h * 0.291);
    fire.scale.y = 0.943 + 0.142 * sin(t * 5.473);
    envelope.rotation.z = 0.056 * sin(1.019 * t);
    envelope.rotation.y = 0.132 * sin(0.89 * t);
  });
}
function meter(r) {
  const g = at(0, 0, -2.791, 0, r.fixed);
  box(g, 8.467, 2.921, 0.184, mat('slate', 0x315665), 0, 0.093, 0);
  for (const side of [-1, 1]) {
    post(g, side * 4.11, 0.164, 0.037, 3.171, 0.174, brass());
    for (let i = -1; i <= 1; i++) {
      const x = i * 2.721;
      const y = side > 0 ? 2.729 : 0.32;
      rod(g, [x + 0.641 * side, y, 0.154], [x - 0.523 * side, y, 0.154], 0.023, copper());
      for (const j of [-1, 1])
        rod(g, [x + 0.62 * side, y, 0.157], [x + 0.387 * side, y + 0.083 * j, 0.157], 0.017, pale());
    }
  }
  for (const h of [0.046, 3.025]) box(g, 8.588, 0.122, 0.334, oak(), 0, h, 0.031);
  r.block(0, -2.822, 8.552, 0.399, 3.219);
  const arms = [],
    off = luminous(0xf5974c, 0.531),
    on = luminous(0x74dcc8, 1.227),
    idle = iron(),
    lit = luminous(0xfce699, 0.876);
  for (const [i, [x, h]] of catchments.entries()) {
    const y = h + 0.537;
    const body = at(x, y, 0.136, 0, g);
    ring(body, 0, 0, 0.027, 0.321, 0.036, brass());
    disc(body, 0, 0, 0.014, 0.314, 0.038, trim());
    for (const s of [-1, 1]) rod(body, [s * 0.321, 0, 0.063], [s * 0.634, 0, 0.063], 0.023, brass());
    const sensor = disc(r.live, x, y, -2.552, 0.216, 0.097, off);
    const halo = ring(r.live, x, y, -2.501, 0.261, 0.022, off);
    arms.push({ sensor, halo });
    textPlate(body, 0.585, 0, 0.103, String(i + 1), 0.238, 0.214);
    const frame = at(x - 0.432, 0, -1.948, 0, r.fixed);
    ring(frame, 0.432, y, 0, 0.428, 0.018, copper());
    tube(frame, [0.432, y, -0.571], [0.432, y, -0.028], 0.037, brass());
  }
  const pointer = at(0, 0, -2.145, 0, r.live);
  rod(pointer, [-0.458, 0, 0], [0.458, 0, 0], 0.024, brass());
  for (const side of [-1, 1]) disc(pointer, 0.433 * side, 0, 0, 0.083, 0.052, lit);
  function align(x, y, current) {
    pointer.position.set(x, y + 0.537, -2.125);
    for (const [i, { sensor, halo }] of arms.entries()) {
      sensor.material = r.s.draught & (1 << i) ? on : off;
      halo.material = current === i ? lit : idle;
    }
  }
  return align;
}

export function cloudRoom(r) {
  const g = r.fixed;
  const car = trolley(r, berth, lane, 1.445, 1.252, low);
  basket(r, car);
  const display = meter(r);
  let flying = false,
    vx = 0,
    vy = 0,
    face = 0,
    yaw = 0,
    pitch = 0;
  function test() {
    if (!flying || !car.riding()) return -1;
    return catchments.findIndex(
      ([x, y], i) => !(r.s.draught & (1 << i)) && abs(x - car.x) < 0.836 && abs(y - car.body.position.y) < 0.349,
    );
  }
  function strike(i) {
    if (i < 0) return;
    r.s.draught |= 1 << i;
    if (r.s.draught !== 63) {
      chime(i % 4);
      r.save();
      return;
    }
    flying = false;
    r.mark('cloud', [
      ['The sails', 'Warm air goes up the east shaft. A cool breeze comes back along the floor.'],
      ['Wick', 'That’s our weather.'],
      ['You', 'In here?'],
      ['Wick', 'Well, certainly. Where else would you keep it out of the wind?'],
      ['Wick', 'The main gate’s through the east door. We can send up a full head of water now.'],
    ]);
  }
  const act = () => {
    if (!flying) {
      r.ctx.clear();
      clack(0.694);
      flying = true;
      // Ease the following camera towards the wall on cast-off. Any
      // manual movement takes precedence, including first-person view.
      face = cam.follow && !r.p.fp ? 1.347 : 0;
      yaw = cam.yaw;
      pitch = cam.pitch;
      r.toast('The basket is free', 'The light passenger rises. A heavy one comes down.');
    } else strike(test());
  };
  car.action(
    0,
    0.208,
    0,
    () => {
      if (!car.riding() || r.s.cloud) return null;
      if (!flying) return 'Untie the balloon';
      const i = test();
      return i >= 0 ? 'Open shutter ' + (i + 1) : null;
    },
    act,
    { radius: 1.061 },
  );
  r.call(0, 0.318, lane, () => strike(test()), { radius: 5.128, above: 2.986, lip: 5.228 });
  function reset() {
    flying = false;
    vx = vy = 0;
    car.move(berth, lane, false, low);
    r.invalidate();
  }
  const wheelBase = at(-4.689, 0, 0.817, PI / 2, g);
  post(wheelBase, 0, 0, 0.091, 0.772, 0.195, trim());
  wheel(wheelBase, 0, 0.711, 0.193, 0.289);
  tablet(wheelBase, 0, 1.087, 0, 'Return', 1.035);
  r.block(-4.692, 0.819, 0.342, 0.409, 1.178);
  r.action(-4.403, 0.613, 0.817, 'Return the balloon to the west end', () => {
    reset();
    clack(0.61);
  });
  for (const x of [-4.027, 4.152]) {
    box(g, 0.142, 0.093, 1.358, trim(), x, 0.011, lane);
    for (const side of [-1, 1]) cyl(g, 0.044, 0.062, 0.148, brass(), x, 0.014, lane + side * 0.583);
  }
  r.animate((dt, t, rebuild) => {
    if (rebuild) reset();
    if (!dialog.open) {
      if (!car.riding()) flying = false;
      const highWind = flying && r.p.form === 'rat';
      const h = car.body.position.y;
      const up = highWind ? (h < high ? 0.618 : 0) : h > low ? -0.627 : 0;
      vy = damp(vy, up, 4.618, dt);
      const target = flying ? clamp((h - 1.019) * 2.04, -1, 1) : 0;
      vx = damp(vx, target, 4.471, dt);
      const next = clamp(h + vy * dt, low, high);
      const destination = clamp(car.x + vx * dt, berth, -berth);
      if (car.riding()) {
        cam.tgt.y += next - h;
        if (flying && !r.p.fp) {
          if (face > 0 && Math.abs(cam.yaw - yaw) < 0.001 && Math.abs(cam.pitch - pitch) < 0.001) {
            const delta = Math.atan2(-sin(yaw), cos(yaw));
            yaw = cam.yaw += clamp(delta * (1 - Math.exp(-dt * 4.376)), -dt * 2.668, dt * 2.668);
            pitch = cam.pitch = damp(pitch, 0.221, 5.39, dt);
            face -= dt;
          } else face = 0;
          cam.pitch = max(cam.pitch, 0.064);
        }
      }
      car.move(destination, lane, true, next);
      if (!flying && h > 0.26 !== next > 0.26) r.invalidate();
    }
    display(car.x, car.body.position.y, test());
  });
  easel(
    r,
    -3.136,
    0.747,
    'Balloon log',
    [
      [
        'The cloud room',
        'Stand in the basket and let the line out. A rat rises in the warm air. A cat comes down. The wind goes east up high and west down low.',
      ],
      [
        'The pilot',
        'Look north. The brass pointer on the wall follows the basket. When it lines up with a shutter, press the catch or call to open it.',
      ],
      ['Written sideways', 'There are six shutters. I usually walk off the basket to land.'],
    ],
    1.023,
  );
  const desk = sideTable(g, 3.232, 3.912, 2.449, 0.611, 0.938);
  sprig(desk, 'reading', 0.47, 0.62, -0.114, 0.397);
  lantern(desk, -0.814, 0.621, -0.16, 1.029, 0xffd483);
  r.block(3.234, 3.911, 2.453, 0.946, 0.611);
  r.action(3.442, 0.691, 3.408, 'Read a pilot’s first letter', () =>
    r.say([
      [
        'Dear Mum',
        'I flew. I kept my eyes shut, which I now realise was a mistake. I’ll write again as soon as I’ve seen the view.',
      ],
      ['An envelope inside', 'Dear Mum, we’re in a room.'],
    ]),
  );
  for (const x of [-4.934, 4.917]) vase(g, x, 4.886, 2.218, 'fern');
  r.light(0.071, 2.881, -1.097, 0x9ed9f7, 9.029, 6.628);
}

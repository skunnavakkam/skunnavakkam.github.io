// The brass ring is a physical latch. The horses go up and down on one
// crank and round on a different one. A rider controls only the latter.
import { THREE as T, camera } from './engine.js';
import { cam, orbit } from './camera.js';
import { cutFrom } from './events/stage.js';
import { X, Z, tau, offset } from './paper-plan.js';
import { roundabout } from './paper-campus.js';
import { milk, cream, ink, brick, gold, ochre, wine, vermilion, pine } from './paper-cut.js';

const { PI, sin, cos, max, min, abs } = Math;
const [x, z] = roundabout;
const receipt = [x - 0.391, z + 1.962, 0.249];
const lamp = [x, z + 1.754, 1.572],
  label = [x + 0.882, z + 2.144, 0.639];
const bronze = 0xb6642f;
function fixture(a, b, r) {
  const hook = b.turn(x, 0, z + 1.754);
  hook.strut([0, 1.717, 0], [0, 2.144, 0], 0.019, gold);
  hook.tube(0, 1.679, 0, 0.041, 0.082, 0.116, brick, 8);
  for (let i = -2; i <= 2; i++) {
    hook.front(i * 0.06, 1.874, 0.017, 0.054, 0.158, i % 2 ? cream : vermilion);
  }
  const brass = a.cut();
  brass.arc(0, 0, 0, 0.142, 0, tau, 0.033, ochre, 18);
  brass.arc(0, 0.003, 0.003, 0.137, 0, tau, 0.011, gold, 18, 'lit');
  brass.arc(0, 0, 0.006, 0.135, 0, 0.861, 0.01, milk, 6);
  brass.strut([-0.011, 0.077, 0], [-0.016, 0.166, 0], 0.017, ochre);
  brass.block(0.094, 0.073, 0.017, 0.118, 0.058, 0.012, wine);
  brass.disc(0.111, 0.109, 0.027, 0.013, cream, 7);
  const ring = brass.bake(a.group, 'The brass ring');
  ring.position.set(lamp[0], lamp[2], lamp[1]);
  const paper = a.cut();
  paper.block(0, -0.105, 0, 0.371, 0.215, 0.006, cream);
  paper.label(0, 0.024, 0.005, 0.333, 0.13, 'ORIEL', wine, cream, 'bold serif');
  paper.label(0, -0.055, 0.005, 0.321, 0.068, 'ONE   •   RIDE', ink, cream, 'bold serif', false);
  for (let k = 0; k < 8; k++) paper.front(0.039 * (k - 3.5), 0.091, 0.011, 0.016, 0.013, ochre);
  const token = paper.bake(a.group, 'A ring for a ride');
  token.rotation.set(-PI * 0.5, 0.123, 0, 'YXZ');
  token.position.set(receipt[0], receipt[2], receipt[1]);
  const board = b.turn(label[0], 0, label[1], 0.369);
  board.tube(0, 0.016, 0, 0.061, 0.028, 0.699, pine, 8);
  board.card(0, 0.422, 0, 0.593, 0.434, 0.074, bronze);
  board.label(0, 0.742, 0.042, 0.556, 0.147, 'ONE RIDE', milk, wine, 'bold serif');
  board.front(0, 0.556, 0.043, 0.54, 0.162, cream);
  board.arc(-0.134, 0.559, 0.044, 0.071, 0, tau, 0.018, bronze, 13);
  for (let k = -1; k <= 1; k++) {
    board.front(0.069, 0.56 + k * 0.034, 0.045, 0.146 - 0.029 * k, 0.011, wine);
  }
  a.block(label[0], label[1], 0.561, 0.154, 0.838);
  a.lamp(lamp[0], 1.855, lamp[1] + 0.078, 1.106, 1.893, 0xffbf66);
  a.animate((dt, t) => {
    const caught = r.is('bargain');
    token.visible = caught;
    ring.visible = !r.after('bargain');
    if (caught) {
      ring.rotation.set(-PI * 0.5, -0.522, 0, 'YXZ');
      ring.position.set(receipt[0] - 0.191, receipt[2] + 0.037, receipt[1] + 0.073);
    } else {
      ring.position.set(lamp[0], lamp[2], lamp[1]);
      ring.rotation.set(0, 0.073 * sin(2.914 * t), 0.054 * sin(1.901 * t));
    }
  });
  return ring;
}
function ride(a, r) {
  const { wheel, p } = a;
  let arm = 0,
    rate = 0.553,
    manual = false,
    arc = 0;
  const hands = a.shop.glow(a.group, 0xffb647, 0.584, 0.314);
  const shot = {
    eye: new T.Vector3(X + x + 0.143, 1.286, Z + z + 3.603),
    focus: new T.Vector3(X + x, 1.216, Z + z + 0.212),
    fov: 54,
    wide: true,
  };
  const seat = () => wheel.rider;
  const where = (pony, t = 0) => {
    const q = wheel.phase + pony.h;
    const y = pony.m.position.y;
    return offset([x, z, y, q], -0.112, 1.359, 0.168 + t);
  };
  const close = () => {
    const now = seat();
    if (!now) return false;
    const P = where(now);
    const dx = P[0] + 0.094 - lamp[0],
      dz = P[1] - lamp[1];
    return dx * dx + dz * dz < 0.226 && P[2] > 0.0 && lamp[2] - P[2] < 0.368;
  };
  function place() {
    if (!seat()) return;
    const [u, v, h, angle] = where(seat());
    const yaw = angle + PI * 0.5;
    p.pos.set(X + u, h + arc, Z + v);
    p.group.position.copy(p.pos);
    p.group.rotation.set(-arc * 0.626, yaw, -arc);
    p.yaw = p.bearing = yaw;
    p.vy = p.speed = 0;
    p.vel.set(0, 0, 0);
    p.onGround = true;
    p.coyote = p.crouch = p.jumpQueue = 0;
    p.loadJump = p.pounce = p.stanceHeight = null;
    if (!manual) {
      cam.yaw = yaw - PI;
      if (p.fp) cam.pitch = -0.108;
      else {
        p.bodies[p.form].group.visible = true;
        shot.fov = camera.aspect < 0.91 ? 83 : camera.aspect < 1.21 ? 62 : 54;
        shot.eye.z = Z + z + 3.603;
        a.rideShot = shot;
      }
    }
    if (p.fp && a.rideShot === shot) a.rideShot = null;
  }
  function free() {
    if (!seat()) return;
    wheel.rider.c.top = 2.079;
    wheel.rider = null;
    arm = arc = 0;
    manual = false;
    if (a.rideShot === shot) a.rideShot = null;
    a.stop(saddle);
  }
  function jump() {
    if (!seat()) return;
    const [u, v, h, q] = where(seat());
    free();
    p.pos.set(X + u + 0.336 * sin(q), h, Z + v + 0.336 * cos(q));
    p.yaw = q;
    cam.yaw = q - PI;
    p.group.rotation.set(0, q, 0);
    p.onGround = false;
    p.vy = 1.671;
    p.vel.set(1.016 * sin(q), 0, 1.016 * cos(q));
    p.jumpQueue = p.coyote = 0;
    a.sound('paper', a.pos, 0.053);
  }
  function catchRing() {
    r.s.checks = 0;
    a.sound('point', lamp, 0.156, 1.529);
    jump();
    a.photo([receipt[0] - 0.241, receipt[1] + 0.216, 0.921], receipt, 47);
    r.next('sleigh', [
      ['You', 'I’ve caught the whole ring. There’s a little folded receipt inside the brass sleeve.'],
      [
        'The first pony',
        'Made by Oriel, ridden by Trestle. We each had one ride. On the next one he must take me with him.',
      ],
      ['You', 'On the back, eight lines drawn and crossed out.'],
    ]);
  }
  const saddle = {
    clear: free,
    key(code) {
      if (code === 'Space') {
        jump();
        return true;
      }
      return ['KeyG', 'KeyQ', 'KeyT'].includes(code);
    },
    drag(dx, dy) {
      if (!dx && !dy) return;
      if (a.rideShot === shot) a.rideShot = null;
      manual = true;
      orbit(dx, dy, p.fp);
    },
    move(axes, dt) {
      if (!seat() || !dt) return;
      rate = 0.587 - 0.457 * max(-1, min(1, axes.z));
      if (abs(axes.z) > 0.171 && manual) manual = false;
      place();
    },
    action() {
      if (!r.is('sleigh')) return { label: 'Jump down', use: jump };
      return {
        label: 'Reach for the ring',
        use() {
          if (!arm) {
            arm = 0.473;
            a.sound('paper', a.pos, 0.082, 1.357);
          }
        },
        highlight() {
          hands.visible = close();
        },
      };
    },
  };
  function board(pony) {
    if (a.device || !a.grounded || p.form !== 'rat') return;
    a.play(saddle);
    wheel.rider = pony;
    pony.c.top = 0.217;
    arc = arm = 0;
    manual = false;
    rate = 0.587;
    cutFrom(camera);
    place();
  }
  for (const pony of wheel.ponies) {
    r.near(
      () => r.reached('sleigh') && !r.is('bargain') && !seat() && p.form === 'rat',
      () => {
        const q = where(pony);
        return [q[0], q[1], min(0.816, q[2])];
      },
      'Mount the horse',
      () => board(pony),
      { up: 1.176, radius: 0.942, lip: 0.402, priority: 0.084 },
    );
  }
  a.animate((dt, t, reset) => {
    if (reset) free();
    wheel.rate += ((seat() ? rate : 0.246) - wheel.rate) * (1 - Math.exp(-dt * 4.796));
    hands.visible = false;
    if (!seat()) return;
    if (p.form !== 'rat') return jump();
    hands.position.set(lamp[0], lamp[2], lamp[1] + 0.054);
    arm = max(0, arm - dt);
    arc = 0.096 * sin((PI * arm) / 0.473);
    place();
    if (!dt || !r.is('sleigh')) return;
    if (arm && close() && arc > 0.036) catchRing();
  });
  a.actor({ stop: free });
}
export function ponies(a, r) {
  const b = a.plate;
  fixture(a, b, r);
  ride(a, r);
  r.meet('other', 'Oriel', [
    [
      'Oriel',
      'I made the carousel. Trestle lent me a button for the first bearing. We had brass rings on the outside, like the real one up in the hills.',
    ],
    ['You', 'You want the prize yourself?'],
    [
      'Oriel',
      'I want you to catch one of those rings. Then you might understand the bet. The riding rule is on the little red sign.',
    ],
  ]);
  r.inspect(
    'watch',
    label,
    'Read the riding rule',
    [
      ['One ride', 'Small riders only. Lean forward to hurry. Sit back to wait. Jump clear to get off.'],
      [
        'You',
        'The horses go up and down in their own time. The ring hangs high, just inside the stripe on the canopy.',
      ],
    ],
    { up: 0.862, radius: 1.103, eye: () => a.photo([x + 0.224, z + 3.446, 1.149], [x, z + 1.351, 1.219], 49) },
  );
  r.meet(
    'bargain',
    'Oriel',
    [
      [
        'Oriel',
        'When Trestle was small he built a tram and asked me to compete against him. He’s carried everybody in this town except me.',
      ],
      ['You', 'You’ve been judging all this time so nobody would ask why you never took your ride.'],
      ['Oriel', 'I would quite like a ride with my brother. I’m perfectly willing to risk seven horses on it.'],
      ['You', 'You’d have to give up judging.'],
      ['Oriel', 'Fine. Let the passengers judge. Can you find room for one more?'],
    ],
    'Return the brass ring',
  );
}

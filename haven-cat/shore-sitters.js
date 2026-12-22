import {
  T,
  at,
  box,
  cyl,
  rod,
  ring,
  disc,
  brass,
  egg,
  face,
  mat,
  linen,
  iron,
  blue,
  cedar,
  red,
  shade,
  object,
  paint,
  join,
  clamp,
  haze,
} from './shore-art.js';
import { DECK as H } from './shore-coast.js';
import { pivot, seats, marks } from './shore-strip.js';
import { picnic } from './shore-ticket.js';

const { PI, cos, sin, max } = Math;
const x = pivot[0],
  z = pivot[2];

function cushion(a, g, place, i, guest = false) {
  const [u, v, y, heading] = place;
  const h = y - H;
  const pad = at(u, H, v, heading, g);
  const w = guest ? 0.342 : 0.169;
  const cloth = mat('sail', [0xa5462e, 0x31675f, 0x6d3c39][i % 3]);
  const wood = cedar(0x805338);
  const seam = mat('linen', 0xf5cc8b);
  cyl(pad, w * 0.955, w * 0.991, 0.039, wood, 0, 0, 0, 18);
  cyl(pad, w * 0.895, w * 0.946, h - 0.069, wood, 0, 0.019, 0, 20);
  for (let j = 0; j < 10; j++) {
    const angle = j * PI * 0.2;
    const outside = at(0, 0, 0, angle, pad);
    box(outside, 0.024, h - 0.063, 0.039, j % 2 ? brass() : cedar(), 0, 0.021, w * 0.931);
    if (!guest) disc(outside, 0, h - 0.127, w * 0.976, 0.012, 0.011, brass(), 7);
  }
  for (const high of [0.033, h - 0.083]) ring(pad, 0, high, 0, w * 0.975, 0.011, brass(), true);
  cyl(pad, w, w * 0.991, 0.059, cloth, 0, h - 0.068, 0, 24);
  cyl(pad, w * 0.942, w * 0.998, 0.02, cloth, 0, h - 0.021, 0, 24);
  ring(pad, 0, h - 0.026, 0, w * 0.982, 0.007, seam, true, 24);
  if (guest) {
    const m = mat('linen', 0xe6b567);
    cyl(pad, w * 0.914, w * 0.951, 0.007, m, 0, h - 0.007, 0, 20);
    ring(pad, 0, h - 0.001, 0, w * 0.813, 0.005, cloth, true);
    for (let i = 0; i < 9; i++) {
      const k = i * 2.4;
      cyl(pad, 0.011, 0.011, 0.009, cloth, 0.11 * sin(k), h - 0.005, 0.11 * cos(k), 7);
    }
    cyl(pad, 0.025, 0.024, 0.007, brass(), 0, h - 0.003, 0, 12);
  }
  shade(pad, 0, 0.003, 0, w * 3.792, w * 3.37);
  const c = a.pillar(u, v, w, y, H - 0.026, '');
  c.envelope = { bot: H - 0.156, top: y };
  return (on) => {
    c.top = on ? y : H - 0.121;
    c.bot = H - 0.156;
  };
}
function littleThings(g) {
  const lunch = picnic(g, 76.188, H + 0.002, 5.264, 0.731);
  lunch.scale.setScalar(0.839);
  object(g, 'mug', 76.503, H + 0.009, 5.346, 0.142, -0.665);
  const east = at(79.974, H + 0.003, 5.313, -0.698, g);
  for (let j = 0; j < 4; j++) {
    const book = at(0, 0.053 * j + 0.002, 0, 0.073 * j, east);
    const leather = [red(), iron(), blue(), red()][j];
    box(book, 0.402, 0.054, 0.278, leather, 0, 0, 0);
    box(book, 0.409, 0.033, 0.272, mat('sail', 0xeadbb7), 0, 0.011, 0.009);
    box(book, 0.407, 0.056, 0.031, leather, 0.194, 0, 0.003);
    for (const x of [-0.169, 0.158]) box(book, 0.024, 0.057, 0.013, brass(), x, 0.001, 0.139);
  }
  object(east, 'mug', -0.046, 0.223, 0, 0.137, -0.017);
  shade(east, 0, 0, 0, 0.664, 0.409);
  for (const [x1, z1] of [
    [76.313, 5.111],
    [79.817, 4.916],
  ]) {
    const stem = at(x1, H, z1, 0, g);
    object(stem, 'marigold', 0, 0.012, 0, 0.662, x1);
    object(stem, 'leaves', 0, 0, 0, 0.475, z1);
    cyl(stem, 0.121, 0.085, 0.267, mat('sail', 0xbd7247), 0, 0, 0);
    ring(stem, 0, 0.244, 0, 0.119, 0.016, blue(), true);
  }
}
function flag(a) {
  const pole = at(78.17, H, 7.153, 0, a.live);
  cyl(pole, 0.049, 0.081, 0.117, iron(), 0, 0, 0);
  cyl(pole, 0.016, 0.031, 1.763, cedar(), 0, 0, 0);
  egg(pole, 0, 1.755, 0, 0.044, 0.037, 0.044, brass());
  rod(pole, [0.033, 0.061, 0], [0.032, 1.706, 0], 0.005, linen());
  const rag = at(0.037, 1.666, 0, -0.37, pole);
  const w = 0.643,
    h = 0.353;
  const fabric = paint(
    'portrait-flag',
    308,
    168,
    (c, W, H) => {
      c.fillStyle = '#b54732';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#f8dd9d';
      c.beginPath();
      c.arc(145, 85, 49, 0, PI * 2);
      c.fill();
      c.strokeStyle = '#f8dd9d';
      c.lineWidth = 6;
      c.strokeRect(8, 8, W - 16, H - 16);
    },
    0.192,
    { side: T.DoubleSide },
  );
  const geo = new T.PlaneGeometry(w, h, 9, 2);
  const pos = geo.attributes.position;
  const cloth = new T.Mesh(geo, fabric);
  cloth.position.set(w * 0.5, -h * 0.5, 0);
  rag.add(cloth);
  const peg = a.pillar(78.17, 7.153, 0.039, H + 1.778, H);
  peg.envelope = { top: H + 1.778, bot: H - 0.186 };
  const flash = haze(a.live, 0, 0, 0, 0.712, 0xffdf99, 0.42);
  const bulb = a.lamp(x, pivot[1], z, 0xffdaa7, 0, 1.719);
  const vane = at(0, 0.332, -0.022, 0, a.mount);
  cyl(vane, 0.018, 0.024, 0.224, brass(), 0, 0, 0);
  disc(vane, 0, 0.212, 0.012, 0.066, 0.022, red());
  disc(vane, 0, 0.212, -0.012, 0.067, 0.024, brass());
  const hank = at(10.231, 8.732, 8.341, 2.061, a.live);
  face(hank, 0.324, 0, 0, 0.693, 0.168, red());
  rod(hank, [0, 0.032, 0], [0.154, 0.087, 0], 0.011, brass());
  hank.visible = false;
  let wave = 0;
  a.waveHand = () => {
    wave = 0.62;
  };
  let old = -1;
  function show(t, visible, dt, sweep) {
    pole.visible = visible;
    vane.visible = visible;
    wave = max(0, wave - dt);
    hank.visible = visible && wave > 0;
    if (hank.visible) {
      hank.rotation.z = 0.571 + 0.433 * sin(7 * t);
      hank.scale.setScalar(clamp(wave * 3.16));
    }

    peg.top = visible ? H + 1.778 : H - 0.146;
    peg.bot = H - 0.186;
    flash.visible = false;
    bulb.intensity = 0;
    if (!visible) {
      old = -1;
      return;
    }
    old = old === -1 ? 0 : old + dt;
    rag.position.y = 0.619 + 1.051 * clamp(old * 0.757);
    for (let k = 0; k < pos.count; k++) {
      const u = (k % 10) / 9;
      pos.setZ(k, u * (0.067 * sin(9 * u - 4.147 * t) + 0.041 * sin(14 * u - 1.712 * t)));
    }
    pos.needsUpdate = true;
    a.mount.rotation.y = sweep.angle;
    vane.rotation.z = sweep.working ? 0.408 * sin(t * 6.68) : 0;
    if (sweep.glow > 0) {
      const k = clamp(sweep.glow / 0.342);
      const o = 0.419;
      flash.visible = true;
      flash.position.set(x - o * sin(sweep.angle), pivot[1], z - o * cos(sweep.angle));
      flash.material.opacity = 0.626 * k;
      flash.scale.setScalar(0.978 * k + 0.184);
      bulb.position.copy(flash.position);
      bulb.position.x += a.left;
      bulb.intensity = 1.037 * k;
    }
  }
  return { show };
}
const routes = {
  Tuck: [
    [80.158, 7.314],
    [79.881, 5.034],
    [78.045, 4.978],
  ],
  Gilly: [
    [80.672, 5.109],
    [78.672, 4.746],
    [77.269, 5.021],
  ],
  Kite: [
    [76.014, 4.842],
    [78.287, 4.678],
    [78.882, 5.164],
  ],
  Minnow: [
    [75.773, 5.583],
    [77.517, 5.176],
  ],
  Iris: [
    [82.917, 6.528],
    [81.365, 5.261],
    [79.555, 4.866],
    [78.621, 5.077],
  ],
};
export function sitters(a, sweep) {
  const g = at(0, 0, 0, 0, a.live);
  const active = [];
  const friends = Object.keys(seats);
  for (const [j, seat] of Object.values(seats).entries()) active.push(cushion(a, g, seat, j));
  for (const [j, seat] of marks.entries()) active.push(cushion(a, g, seat, j, true));
  littleThings(g);
  join(g);
  const mechanism = flag(a);
  let previous = false;
  const visible = () =>
    a.s.iris >= 5 && a.s.iris <= 7 && !a.s.complete && !a.s.moored && !a.helm.out && !a.post.out;
  function seat(reset = false) {
    if (!visible()) return false;
    for (const name of friends) {
      const f = a.friends[name];
      const destination = seats[name];
      f.cruise = 0;
      f.tailing = false;
      f.fixed = true;
      f.spot.priority = -0.426;
      const start = f.key;
      if (!reset && name === 'Iris' && f.key === 'beacon') f.set(85.207, 6.399, H, -1.566);
      else if (!reset && start !== 'sitting' && !f.nearby(11.61)) {
        f.set(...routes[name][0], H, -1.556);
      }
      f.place('sitting', destination, (key) => {
        if (reset || key === 'sitting') return;
        const travel = routes[name].map(([x, z]) => [x, z, H]);
        return [...travel, [...destination, 0.296]];
      });
      if (!reset && start !== 'sitting') f.pace = name === 'Iris' ? 1.816 : 1.422;
    }
    return true;
  }
  a.sitting = seat;
  function set(on) {
    g.visible = on;
    for (const move of active) move(on);
    if (previous !== on) {
      previous = on;
      a.clearPath();
      if (!on) {
        a.mount.rotation.y = 0;
        a.friends.Iris.spot.priority = 0.049;
      }
    }
  }
  a.reset(() => set(false));
  a.onExit(() => {
    set(false);
    a.mount.rotation.y = 0;
  });
  a.on((dt, t) => {
    const on = visible();
    set(on);
    mechanism.show(t, on, dt, sweep);
  });
  return {
    visible,
    group: g,
    seat,
    waiting: () => friends.some((name) => a.friends[name].path?.length),
    poseForPrint(fn) {
      // An old negative may be printed again after the company has gone
      // swimming. Settle the sitters just for that exposure and put them back.
      const was = g.visible;
      g.visible = true;
      const undo = friends.map((name) => {
        const r = a.friends[name];
        const pos = [r.x, r.z, r.y, r.heading];
        const visible = r.obj.g.visible;
        r.obj.g.visible = true;
        r.set(...seats[name]);
        r.obj.tick(4.16, null, 0.34, r.face, 0);
        return () => {
          r.set(...pos);
          r.obj.g.visible = visible;
        };
      });
      try {
        return fn();
      } finally {
        g.visible = was;
        for (const reset of undo) reset();
      }
    },
  };
}

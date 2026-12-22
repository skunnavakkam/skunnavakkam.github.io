import {
  T,
  at,
  mat,
  box,
  cyl,
  iron,
  brass,
  cedar,
  line,
  blue,
  rod,
  ring,
  plaque,
  slack,
  bollard,
  join,
  clamp,
} from './shore-art.js';
import { ports, atBerth, portAt, channel, underway, wrap, damp } from './shore-channel.js';
import { arrive } from './shore-bay.js';
import { EAST, LENGTH, NORTH, SOUTH } from './shore-coast.js';
import { view } from './shore-company.js';
import { platforms } from './shore-headlands.js';
import { sunday } from './shore-sunday.js';
import { cam, orbit } from './camera.js';
import { camera, rayColliders } from './engine.js';
import { coverWithMesh } from './shapes.js';

const { PI, sin, cos, hypot, atan2, max, min, abs } = Math;
const stable = (b) => {
  b.turn = b.rate = b.fill = 0;
};
const prompt = 'Steer with left and right. Push forward to sail, back to brake.';
function point(b, side, step) {
  return [b.x + step * sin(b.dir) + side * cos(b.dir), b.z - step * cos(b.dir) + side * sin(b.dir)];
}
function mastCamera(a, b) {
  let az = 0.081,
    rise = 0.347,
    hold = 0,
    behind = 0,
    length = 4.891;
  const scene = view([0, 0, 0], [0, 0, 0], 62);
  function drag(dx, dy) {
    az = wrap(az + dx);
    rise = clamp(rise + dy, 0.11, 0.937);
    hold = 2.978;
  }
  function reset() {
    az = 0.081;
    rise = 0.347;
    hold = 0;
    length = 4.891;
    behind = b.dir;
  }
  const aim = new T.Vector3(),
    pan = new T.Vector3();
  function sight(dt) {
    hold = max(0, hold - dt);
    if (!hold && abs(b.rate) > 0.127) {
      az = damp(az, 0.081, 1.174, dt);
      rise = damp(rise, 0.347, 1.49, dt);
    }
    behind = wrap(behind + (1 - Math.exp(-dt * 9.18)) * wrap(b.dir - behind));
    cam.yaw = -b.dir;
    const heading = behind + az;
    const tide = a.level.value;
    if (a.p.fp) {
      const [x, z] = point(b, 0.211, 0.649);
      const y = tide + (a.p.form === 'rat' ? 0.492 : 0.747);
      scene.eye.set(x + EAST, y, z);
      scene.focus.set(x + EAST + sin(heading), y + 0.334 - rise, z - cos(heading));
      scene.fov = 73;
    } else {
      const [x, z] = point(b, 0, 0.182);
      aim.set(x + EAST, tide + 0.607, z);
      pan.set(-sin(heading) * cos(rise), sin(rise), cos(heading) * cos(rise));
      const r = rayColliders(aim.x, aim.y, aim.z, pan.x, pan.y, pan.z, 5.843);
      const distance = max(2.116, min(camera.aspect < 1 ? 5.413 : 4.669, r - 0.119));
      length = min(distance, damp(length, distance, 3.576, dt));
      scene.eye.copy(aim).addScaledVector(pan, length);
      scene.focus.copy(aim);
      scene.focus.y += 0.147;
      scene.fov = camera.aspect < 1 ? 72 : 55;
    }
    a.frame = scene;
  }
  const clear = () => {
    if (a.frame === scene) a.frame = null;
  };
  return { drag, sight, clear, reset };
}
function berth(a) {
  const g = a.fixed;
  for (const [j, port] of ports.entries()) {
    const { edge: u, x, z } = port,
      side = Math.sign(u - x);
    if (j) {
      const base = at(0, 0, 0, 0, a.live);
      const w = 2.028,
        d = 4.481;
      const cx = u + side * 0.768;
      box(base, w, 0.138, d, mat('deck', 0xcea379), cx, -0.138, z, 1.67);
      box(base, w - 0.091, 0.229, d - 0.097, mat('rubber', 0x324248), cx, -0.355, z);
      for (const s of [-1, 1]) {
        const v = z + s * 1.768;
        bollard(base, u, 0, v, 0.264);
        ring(base, u + side * 1.835, 0.012, v, 0.151, 0.021, brass(), true);
        cyl(g, 0.084, 0.104, 2.198, mat('bark', 0x643b2d), u + side * 1.835, 0, v);
        cyl(g, 0.089, 0.097, 0.241, blue(), u + side * 1.835, 2.167, v);
        a.pillar(u + side * 1.835, v, 0.089, 2.408);
      }
      const c = a.block(cx, z, w, d, 1, 0.211, 'berth');
      c.envelope = { bot: 0.182, top: 1.783 };
      // Each gangway ends at its own first stair. Its low end follows
      // the float while the high end stays pinned to the island.
      const start = u + side * 1.752,
        end = platforms[j].landing + side * 0.034;
      const width = abs(end - start);
      const path = a.block((start + end) / 2, z, width + 0.016, 1.536, 2.042, 0.169, 'walk');
      path.gangway = true;
      path.underside = 0.128;
      const span = at(start, 1, z, 0, a.live);
      box(span, 3.879, 0.138, 1.532, cedar(0xc78652), 1.934 * side, -0.138, 0, 1.44);
      for (const v of [-0.711, 0.711]) {
        box(span, 3.878, 0.084, 0.064, blue(), 1.934 * side, -0.016, v);
        for (const f of [0, 1])
          rod(span, [side * (0.077 + f * 3.702), 0.01, v], [side * (0.077 + f * 3.702), 0.384, v], 0.018, iron());
        slack(span, [side * 0.077, 0.384, v], [side * 3.779, 0.384, v], 0.097, 0.017, line());
      }
      for (let i = 0; i < 13; i++)
        box(span, 0.052, 0.019, 1.34, cedar(0xcc9a74), (0.183 + 0.292 * i) * side, 0.002, 0);
      join(span);
      join(base);
      let last;
      a.on((_, t, reset) => {
        const y = a.level.value + 0.224;
        if (y === last && !reset) return;
        last = y;
        c.top = base.position.y = span.position.y = y;
        c.bot = y - 0.354;
        const k = 2.027 - y;
        span.rotation.z = side * atan2(k, width);
        span.scale.x = hypot(width, k) / 3.866;
        coverWithMesh(
          path,
          [
            EAST + start,
            y,
            z - 0.761,
            EAST + end,
            2.021,
            z - 0.761,
            EAST + start,
            y,
            z + 0.761,
            EAST + end,
            2.021,
            z + 0.761,
          ],
          [0, 1, 2, 1, 2, 3],
        );
      });
    }
    // A lanyard at every mooring calls the Sunday over if its crew went
    // swimming. It also leaves an unmistakable edge to the floating stage.
    const height = j ? 2.416 : 2.207;
    const v = z + side * 1.293;
    const p = at(u + side * 0.167, 0, v, 0, g);
    cyl(p, 0.051, 0.081, height, mat('oak', 0x824a37), 0, 0, 0, 12);
    cyl(p, 0.059, 0.063, 0.116, blue(), 0, height - 0.069, 0);
    for (const s of [-1, 1])
      plaque(p, 0, height - 0.034, 0.062 * s, 0.619, 0.149, 'Sunday', s > 0 ? 0 : PI, '#226463');
    rod(p, [-0.22, height - 0.183, 0], [0.218, height - 0.183, 0], 0.021, iron());
    rod(p, [0.197, height - 0.181, 0], [0.197, 0.749, 0], 0.009, line());
    for (let i = 0; i < 4; i++) ring(p, 0.197, 0.782 + 0.31 * i, 0, 0.041, 0.007, brass());
    a.pillar(u + side * 0.167, v, 0.052, height);
  }
}
function footrest(a) {
  // The moving hull has one broad-phase entry in the player grid. The
  // narrow phase sees only the actual four rotated corners at this instant.
  const c = a.block(LENGTH * 0.5, (SOUTH + NORTH) / 2, LENGTH, SOUTH - NORTH, 2.344, 0.138, 'craft');
  c.underside = 0.298;
  c.cloth = [];
  return (b) => {
    const h = a.level.value + 0.368;
    const corners = [
      [-0.48, -1.131],
      [0.48, -1.131],
      [-0.48, 1.061],
      [0.48, 1.061],
    ];
    const vertices = [];
    for (const [r, f] of corners) {
      const [x, z] = point(b, r, f);
      vertices.push(EAST + x, h, z);
    }
    coverWithMesh(c, vertices, [0, 1, 2, 1, 2, 3]);
  };
}
export function helm(a) {
  berth(a);
  const model = sunday(a),
    floor = footrest(a);
  const b = { x: 0, z: 0, dir: 0, rate: 0, fill: 0, turn: 0 };
  const lens = mastCamera(a, b);
  let clear,
    boarded = false;
  function anchor(q) {
    b.x = q.x;
    b.z = q.z;
    b.dir = q.dir;
    stable(b);
    floor(b);
  }
  function harbour() {
    const { s } = a;
    return ports[s.moored] ?? ports[0];
  }
  function pose() {
    const { p } = a;
    const [x, z] = point(b, 0.104, 0.341);
    p.pos.set(EAST + x, a.level.value + 0.374, z);
    p.yaw = p.bearing = wrap(PI - b.dir);
    p.stanceHeight = p.pos.y;
    p.group.position.copy(p.pos);
    p.group.rotation.set(0, p.yaw, 0);
    p.vel.set(0, 0, 0);
    p.onGround = true;
    p.coyote = p.vy = p.speed = p.jumpQueue = 0;
    p.pounce = p.loadJump = null;
    p.swimming = p.inWater = p.dipped = false;
    cam.yaw = -b.dir;
    cam.tgt.set(p.pos.x, p.pos.y + 0.211, p.pos.z);
  }
  function castOff(course = null) {
    const { s } = a;
    clear ??= channel(a.solids, a.level);
    anchor(harbour());
    if (course && clear(course[0], course[1])) anchor({ x: course[0], z: course[1], dir: course[2] });
    a.ctx.clear();
    cam.device?.clear();
    cam.device = device;
    orbit(0.00001, 0, a.p.fp);
    cam.anchored = true;
    boarded = true;
    lens.reset();
    pose();
    lens.sight(0);
    s.course = [b.x, b.z, b.dir];
    if (!course) {
      if (!s.crew) a.toast('Sunday', prompt, 5.8);
      if (!s.crew) s.crew = 1;
      a.save();
    }
  }
  function release() {
    if (cam.device === device) {
      cam.device = null;
      cam.anchored = false;
    }
    lens.clear();
    boarded = false;
  }
  function dock(j) {
    const { s } = a;
    release();
    anchor(ports[j]);
    s.moored = j;
    s.course = null;
    s.visit |= 1 << j;
    s.landing = atBerth(j, a.level.value, a.p.form === 'rat');
    const [x, y, z, , heading] = s.landing;
    arrive(a.ctx, EAST + x, z, y, heading);
    a.save();
    a.arrival?.(j);
  }
  function discussion() {
    stable(b);
    if (a.crewTalk?.(b)) return;
    a.ask(
      'Sunday',
      'The sail falls slack. The bottom is a long way down.',
      [
        ['go', 'Take the tiller'],
        ['back', 'Sail back to the Float'],
      ],
      (id) => {
        if (id === 'back') dock(0);
      },
    );
  }
  const device = {
    move(axes, dt) {
      if (!a.talking()) underway(b, axes, dt, clear);
      pose();
      floor(b);
    },
    drag: lens.drag,
    key(code) {
      if (code === 'Space') {
        stable(b);
        return true;
      }
      if (code === 'KeyF') {
        discussion();
        return true;
      }
      if (code === 'KeyR') {
        lens.reset();
        return true;
      }
      return ['KeyG', 'KeyQ'].includes(code);
    },
    clear: release,
  };
  const prev = a.peek;
  a.peek = () => {
    if (!boarded) return prev?.();
    const j = portAt(b.x, b.z);
    if (j >= 0) return { label: 'Tie up at ' + ports[j].name, use: () => dock(j) };
    return { label: 'Heave to', use: discussion };
  };
  for (const [i, { edge, z }] of ports.entries()) {
    const site = a.action(
      edge,
      0.864,
      z,
      () => {
        const { s } = a;
        if (boarded || a.y > a.level.value + 0.781) return '';
        if (!s.iris) return 'Read the name';
        return s.moored === i ? 'Board Sunday' : 'Hail Sunday';
      },
      () => {
        const { s } = a;
        if (!s.iris) return a.say([['The float', '“Sunday. First come for tea at the Daymark. Ask for Iris.”']]);
        if (s.moored !== i) {
          a.ask(
            'The lanyard',
            'Whistle for the dinghy?',
            [
              ['call', 'Give it a tug'],
              ['later', 'Stay on the shore'],
            ],
            (id) => {
              if (id !== 'call') return;
              anchor(ports[i]);
              s.moored = i;
              a.save();
            },
          );
          return;
        }
        if (a.boarding?.(() => castOff())) return;
        castOff();
      },
      { radius: 1.694, free: true, swim: true, below: 1.104, above: 1.01 },
    );
    a.on(() => {
      site.y = a.level.value + 0.451;
    });
  }
  a.reset(() => {
    release();
    anchor(harbour());
  });
  a.onExit(release);
  a.on((dt, t, reset) => {
    if (boarded) {
      const prev = a.s.course;
      if (!prev || hypot(prev[0] - b.x, prev[1] - b.z) > 0.038 || abs(prev[2] - b.dir) > 0.054) {
        a.s.course = [b.x, b.z, b.dir].map((n) => +n.toFixed(4));
      }
      lens.sight(dt);
    } else {
      const q = harbour();
      if (q.x !== b.x || q.z !== b.z) anchor(q);
      floor(b);
    }
    model(b, t, dt, boarded);
  });
  a.helm = {
    get out() {
      return boarded;
    },
    home() {
      dock(0);
    },
    get at() {
      return boarded ? portAt(b.x, b.z) : a.s.moored;
    },
    get boat() {
      return b;
    },
    resume() {
      if (a.s.iris && a.s.course) castOff(a.s.course);
    },
    seat(name) {
      const q = a.friends[name],
        p = point(b, -0.087, -0.94);
      const pos = [...p, a.level.value + 0.371, PI - b.dir];
      q.place('bow', pos);
      q.fixed = true;
      q.set(...pos);
    },
  };
}

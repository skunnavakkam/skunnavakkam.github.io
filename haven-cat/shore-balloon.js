import { clamp } from './shore-art.js';
import { stations, stationAt, currents, height, course, adrift, grounded, motion } from './shore-currents.js';
import { EAST, NORTH, SOUTH, LENGTH } from './shore-coast.js';
import { cam, orbit } from './camera.js';
import { airmail } from './shore-airmail.js';
import { view } from './shore-company.js';
import { damp, wrap } from './shore-channel.js';
import { arrive } from './shore-bay.js';
import { camera } from './engine.js';
import { coverWithMesh } from './shapes.js';
const { PI, sin, cos, hypot, atan2, max, min, atan } = Math;
const crate = (q) => view([q.x + 0.801, q.h + 0.629, q.z + 1.034], [q.x, q.h + 0.256, q.z], 37);
function cameraLine(a, q) {
  const shot = view([0, 0, 0], [0, 0, 0], 59);
  let angle = -2.143,
    tilt = 0.648;
  const spin = (dx, dy) => {
    angle = wrap(angle + dx);
    tilt = clamp(tilt + dy, -0.239, 1.051);
  };
  function sight(dt) {
    const { fp } = a.p;
    const x = q.x + EAST,
      z = q.z,
      h = q.y;
    const stage = q.mode === 'drift';
    const lift = stage ? 1 : clamp((h - stations[q.station].h) / (height(0) - stations[q.station].h));
    const yaw = angle;
    cam.yaw = -yaw;
    if (fp) {
      const pitch = tilt + 0.141;
      shot.eye.set(x + 0.426 * sin(yaw), h + 0.321, z - 0.426 * cos(yaw));
      shot.focus.set(x + 1.426 * sin(yaw), h + 0.321 - Math.tan(pitch), z - 1.426 * cos(yaw));
      shot.fov = 79;
    } else {
      const far = camera.aspect < 0.86 ? 10.842 : 9.774;
      const elev = clamp(tilt, 0.168, 1.123) * lift + 0.52 * (1 - lift);
      const length = far * cos(elev);
      const lean = camera.aspect < 1 ? 0.318 : 0.981;
      shot.eye.set(x - length * sin(yaw), h + 1.147 + far * sin(elev), z + length * cos(yaw));
      shot.focus.set(x - lean * cos(yaw), h + 1.566 - lift * 0.851, z - lean * sin(yaw));
      shot.fov = camera.aspect < 0.88 ? 73 : 61;
    }
    a.frame = shot;
  }
  const chart = () =>
    view(
      [q.x, q.y + 0.279, q.z + 0.061],
      [q.x, q.y + 0.191, q.z - 0.245],
      (360 / PI) * atan(max(0.142, 0.166 / camera.aspect) / 0.309),
      true,
    );
  return {
    sight,
    spin,
    chart,
    reset() {
      angle = atan2(78 - q.x, q.z - 2);
      tilt = 0.648;
    },
    free() {
      if (a.frame === shot) a.frame = null;
    },
  };
}
function support(a) {
  const c = a.block(LENGTH / 2, (SOUTH + NORTH) / 2, LENGTH, SOUTH - NORTH, 22.449, 0.102, 'craft');
  c.underside = 0.073;
  c.cloth = [];
  return (q) => {
    if (!q) {
      c.cloth = [];
      return;
    }
    const x = EAST + q.x,
      h = q.y - 0.006,
      z = q.z,
      v = [];
    for (const b of [-0.159, 0.159]) for (const u of [-0.179, 0.179]) v.push(x + b, h, z + u);
    coverWithMesh(c, v, [0, 1, 2, 1, 2, 3]);
  };
}
function inReach(a) {
  return !!a.s.mail && a.s.iris > 0;
}
export function balloon(a) {
  const q = grounded();
  const floor = support(a);
  const envelope = airmail(a);
  const lens = cameraLine(a, q);
  let aloft = false;
  const wheel = function () {
    const p = a.p;
    p.pos.set(EAST + q.x, q.y, q.z);
    p.vel.set(0, 0, 0);
    p.vy = 0;
    p.speed = p.coyote = p.jumpQueue = p.crouch = p.bend = 0;
    p.pounce = p.loadJump = null;
    p.inWater = p.dipped = p.swimming = false;
    p.stanceHeight = q.y;
    p.onGround = true;
    p.yaw = p.bearing = PI;
    p.group.position.copy(p.pos);
    p.group.rotation.set(0, PI, 0);
    cam.tgt.copy(p.pos);
    floor(q);
  };
  function climb(j, air = null) {
    if (aloft) return;
    a.ctx.clear();
    Object.assign(q, air ? adrift(air, j) : grounded(j));
    q.mode = air ? 'drift' : 'rise';
    aloft = true;
    cam.device?.clear();
    orbit(0.00001, 0, a.p.fp);
    cam.device = device;
    cam.anchored = true;
    lens.reset();
    wheel();
    lens.sight();
    if (!air) {
      a.s.landing = [q.x, q.y - 0.075, q.z + 0.886, 1, PI, 0, 0.138];
      a.save();
      a.toast('The Coronation', 'Up and down to change winds. Turn to look around.', 4.116);
    }
  }
  function release() {
    if (cam.device === device) {
      cam.device = null;
      cam.anchored = false;
    }
    aloft = false;
    floor(null);
    lens.free();
  }
  function board(j) {
    const stop = stations[j];
    if (!inReach(a))
      return a.say([
        [
          'The Coronation',
          'A very light basket slung under an acre of red silk. The tag says “Captain Plover, Gull Post”.',
          () => crate(stop),
        ],
      ]);
    if (a.s.airport !== j) {
      a.ask(
        'The post office',
        'Send for the mail balloon?',
        [
          ['yes', 'Put up the pennant'],
          ['no', 'Stay here'],
        ],
        (id) => {
          if (id === 'yes') {
            a.s.airport = j;
            Object.assign(q, grounded(j));
            a.save();
          }
        },
      );
      return;
    }
    if (a.p.form !== 'rat')
      return a.say([
        [
          'The Coronation',
          'The basket hardly comes up to your knees. A brass plate warns of a strict weight limit.',
          () => crate(stop),
        ],
      ]);
    climb(j);
  }
  function land(j) {
    const home = stations[j];
    q.station = j;
    q.mode = 'descend';
    q.vx = q.vz = 0;
    a.ctx.clear();
    a.s.air = null;
    a.s.airport = j;
    a.s.landing = [home.x, home.h + 0.031, home.z + 0.678, 1, PI, 0, 0.126];
    a.save();
  }
  function moor(j) {
    const { x, z, h } = stations[j];
    release();
    Object.assign(q, grounded(j));
    arrive(a.ctx, EAST + x, z + 0.816, h + 0.036, PI);
    a.s.landing = [x, h + 0.031, z + 0.816, 1, PI, 0, 0.126];
    a.save();
    a.airArrival?.(j);
  }
  function chart() {
    if (!aloft || q.mode !== 'drift' || a.talking()) return;
    const j = stationAt(q);
    envelope.card.draw(q, a.s.kite && !(a.s.stamps & 4));
    const [wind] = currents[q.n];
    const note = q.rest
      ? 'The drag rope is down.'
      : q.n
        ? 'Bound ' + wind.toLowerCase() + '.'
        : 'A still patch between the winds.';
    const options = [['go', 'Fold the chart']];
    if (j >= 0) options.push(['moor', 'Land at ' + stations[j].name]);
    options.push(['home', 'Send the balloon home']);
    a.ask(
      'The Coronation',
      note + ' The flags on the posts run from the lowest wind to the highest.',
      options,
      (id) => {
        if (id === 'moor') land(j);
        if (id === 'home') {
          a.s.air = null;
          a.s.airport = 0;
          moor(0);
        }
      },
      lens.chart,
    );
  }
  function update(axes, dt) {
    const { s } = a;
    if (!a.talking()) {
      if (axes.x) lens.spin(axes.x * dt * 1.821, 0);
      if (q.mode === 'rise') {
        q.y = min(height(0), q.y + 3.941 * dt);
        if (q.y === height(0)) {
          q.mode = 'drift';
          s.air = course(q);
          a.save();
        }
      } else if (q.mode === 'descend') {
        const stop = stations[q.station];
        q.x = damp(q.x, stop.x, 3.381, dt);
        q.z = damp(q.z, stop.z, 3.381, dt);
        q.y = max(stop.h + 0.106, q.y - 4.682 * dt);
        if (q.y <= stop.h + 0.107) {
          moor(q.station);
          return;
        }
      } else {
        motion(q, axes, dt);
        const air = s.air;
        if (!air || air[3] !== q.n || air[4] !== q.rest || hypot(air[0] - q.x, air[1] - q.z, air[2] - q.y) > 0.043)
          s.air = course(q);
      }
    }
    wheel();
  }
  const device = {
    move: update,
    drag: lens.spin,
    clear: release,
    key(code) {
      if (code === 'Space') {
        if (q.mode === 'drift') {
          q.rest = 1 - q.rest;
          a.toast('Drag rope', q.rest ? 'Paid out' : 'Reeled in', 1.193);
        }
        return true;
      }
      if (code === 'KeyF') {
        chart();
        return true;
      }
      if (code === 'KeyR') {
        lens.reset();
        return true;
      }
      return ['KeyQ', 'KeyG', 'KeyT'].includes(code);
    },
  };
  const prev = a.peek;
  a.peek = () => {
    if (!aloft) return prev?.();
    const j = stationAt(q);
    if (q.mode !== 'drift') return { label: q.mode === 'rise' ? 'Lifting off' : 'Coming down', use: () => {} };
    if (j >= 0) return { label: 'Land at ' + stations[j].name, use: () => land(j) };
    return a.airPick?.(q) ?? { label: 'Air chart · ' + (q.rest ? 'Anchored' : currents[q.n][0]), use: chart };
  };
  for (const [i, k] of stations.entries()) {
    a.action(
      k.x,
      k.h + 0.22,
      k.z,
      () => {
        if (a.s.airport === i) return inReach(a) ? 'Board the balloon' : 'Look in the basket';
        return inReach(a) ? 'Send for the balloon' : '';
      },
      () => board(i),
      { radius: 1.209, free: true, quiet: true },
    );
  }
  a.reset(() => {
    release();
    Object.assign(q, grounded(a.s.airport));
  });
  a.onExit(release);
  a.on((dt, t, reset) => {
    if (aloft) lens.sight(dt);
    if (!aloft && q.station !== a.s.airport) Object.assign(q, grounded(a.s.airport));
    if (!aloft && (reset || hypot(a.x - q.x, a.z - q.z) < 3.991))
      envelope.card.draw(q, a.s.kite && !(a.s.stamps & 4));
    envelope.display(q, t, aloft);
  });
  a.post = {
    get out() {
      return aloft;
    },
    get gondola() {
      return q;
    },
    resume() {
      if (!a.helm.out && a.s.air && inReach(a) && a.p.form === 'rat') climb(a.s.airport, a.s.air);
    },
  };
}

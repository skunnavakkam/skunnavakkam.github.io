// The player stands on the same coach roof that can be reached with a
// jump. Taking the controls is optional. On release the deck remains
// under their feet so they can step, jump or change shape normally.
import { camera } from './engine.js';
import { cutFrom } from './events/stage.js';
import { cam, orbit, updateCamera } from './camera.js';
import { FORMS } from './player.js';
import { dialog } from './hud.js';
import { deck, tram } from './paper-car.js';
import { X, Z, locate, offset, points, switches, stops, inside, wrap, lines } from './paper-plan.js';
import { drag, release } from './paper-spring.js';
import { automaticStep, blocked, nextStop } from './paper-run.js';
import { timetable } from './paper-program.js';
import { advance, fork, lean, platform } from './paper-drive.js';

const { PI, abs, min, max, sign, exp, sqrt } = Math;
const clamp = (v, x, y) => min(y, max(x, v));
const step = (n, target, r) => n + clamp(target - n, -r, r);
export function railway(a) {
  const car = tram(a),
    p = a.p;
  let oldView = null;
  let trial = false,
    wait = 0,
    slow = 0,
    signal = false,
    cycle = null,
    destination = '',
    travel = 0;
  let pos,
    boarding = 0,
    velocity = 0,
    moved = 0,
    lastLever = 0,
    hold = false,
    look = 0,
    lastStop = '',
    stationary = 0;
  // Five overlapping swept discs follow the curves without making the
  // outside of a bend into a square, ankle-catching obstacle.
  const discs = [-0.795, -0.398, 0, 0.398, 0.795].map((along) => {
    const c = a.round(0, 0, 0.431, deck);
    c.moving = true;
    c.envelope = { x1: X - 21.45, x2: X + 23.45, z1: Z - 18.45, z2: Z + 22.45 };
    return { c, along };
  });
  const ev = (type, ...args) => a.story?.event(type, ...args);
  function pose() {
    pos = locate(a.s.line, a.s.s);
    const [x, z, , yaw] = pos;
    car.g.position.set(x, 0, z);
    car.g.rotation.y = yaw;
    const [lx, lz] = offset(pos, 0, 1.304);
    car.lamp.position.set(lx + X, 0.605, lz + Z);
    for (const { c, along } of discs) {
      const [u, v] = offset(pos, 0, along);
      c.cx = u + X;
      c.cz = v + Z;
      c.x1 = c.cx - c.outer;
      c.x2 = c.cx + c.outer;
      c.z1 = c.cz - c.outer;
      c.z2 = c.cz + c.outer;
    }
    const near = fork(a.s, 18.76);
    const right = near && (a.s.forks >> points.indexOf(near.id)) & 1;
    car.control.rotation.y = near ? (right ? -1 : 1) * 0.819 : 0;
  }
  function aboard(first = false) {
    const [x, z, , yaw] = offset(pos, 0, 0.377);
    p.group.rotation.y = p.yaw = p.bearing = yaw;
    p.pos.set(X + x, deck, Z + z);
    p.group.position.copy(p.pos);
    p.group.position.y += 0.002;
    p.vel.set(0, 0, 0);
    p.vy = 0;
    p.onGround = true;
    p.coyote = 0;
    p.pounce = p.incline = p.tread = p.stanceHeight = p.loadJump = null;
    p.jumpQueue = p.crouch = p.speed = 0;
    if (first) {
      cam.yaw = yaw - PI;
      if (!p.fp) cam.pitch = 0.219;
      cam.tgt.copy(p.pos);
      cam.tgt.y += FORMS[p.form].h * 0.87;
      updateCamera(p, FORMS[p.form], 0, true);
    }
  }
  function point(id, right) {
    if (lean(a.s, id, right)) {
      a.sound('point', a.device === driver ? pos : switches[id].at, 0.163);
      ev('point', id, right);
      a.since = 0.3;
    }
  }
  function atBoundary(id, dir, line) {
    if (stops[id]) ev('pass', id, dir);
    if (switches[id]) ev('switch', id, dir, line);
    return !!dialog.open || (a.s.sent && id === destination);
  }
  function run(distance) {
    if (!distance) return;
    const before = pos[3];
    advance(a.s, distance, atBoundary);
    pose();
    if (a.device === driver) cam.yaw += wrap(pos[3] - before);
    moved += abs(distance);
    if (moved > 1.652) {
      a.sound('joint', pos, 0.063, 1 + 0.045 * abs(velocity));
      moved -= 1.652;
    }
  }
  function arrest() {
    const here = platform(a.s, 0.911);
    velocity = 0;
    hold = false;
    if (here) {
      const id = here.id;
      if (lastStop !== id) {
        lastStop = id;
        ev('stop', id);
      }
    }
    a.invalidate();
    a.ctx.save();
  }
  function coast(dt) {
    if (!hold && !trial && a.story?.is('coast') && release(a.s, velocity)) {
      trial = true;
      a.sound('point', pos, 0.157, 0.798);
    }
    if (trial && !hold) {
      const at = a.s.line === 'coast' ? a.s.s : lines.coast.length + a.s.s;
      const next = max(0, velocity - drag(at) * dt);
      run((velocity + next) * 0.5 * dt);
      velocity = next;
      if (!next) {
        trial = false;
        const error = a.s.line === 'coast' ? a.s.s - lines.coast.length : a.s.s;
        ev('glide', error);
        arrest();
      }
      return;
    }
    trial = false;
    const here = platform(a.s, 2.68);
    if (here && here.distance > -0.826) {
      const n = here.distance;
      if (abs(n) < 0.029) {
        run(n);
        arrest();
        return;
      }
      const ease = sign(n) * min(3.274, sqrt(10.773 * abs(n)), abs(n) * 6.5 + 0.08);
      velocity = step(velocity, ease, dt * 9.15);
      const d = velocity * dt;
      if (abs(d) >= abs(n) && d * n > 0) {
        run(n);
        arrest();
        return;
      }
    } else velocity = step(velocity, 0, dt * (hold ? 11.6 : 6.673));
    if (abs(velocity) < 0.0001) arrest();
    else run(velocity * dt);
  }
  function clear() {
    if (a.device !== driver) return;
    if (oldView) {
      cam.dist = oldView.dist;
      if (!p.fp) cam.pitch = oldView.pitch;
      oldView = null;
    }
    boarding = 0;
    if (!a.s.sent) velocity = 0;
    trial = false;
    lastLever = 0;
    hold = false;
    a.stop(driver);
    a.invalidate();
  }
  function leave() {
    a.s.rider = null;
    const now = platform(a.s, 0.989);
    clear();
    a.ctx.save();
    ev('off', now?.id ?? '');
  }
  const driver = {
    clear,
    drag(dx, dy) {
      if (!dx && !dy) return;
      look = 1.519;
      orbit(dx, dy, p.fp);
    },
    key(code) {
      if (code === 'Space') {
        leave();
        return false;
      }
      if (code === 'KeyQ' || code === 'KeyG') return true;
      return false;
    },
    action() {
      if (boarding || dialog.open || p.busy || p.resting) return null;
      if (a.s.sent) return { label: 'Stand on the roof', use: leave };
      return {
        label: abs(velocity) > 0.02 ? 'Set the brake' : 'Leave the controls',
        use() {
          if (a.device !== driver) return;
          if (abs(velocity) > 0.02) {
            hold = true;
            a.ctx.clear();
            a.sound('point', pos, 0.146, 0.737);
          } else leave();
        },
      };
    },
    move(axes, dt) {
      if (boarding || dialog.open || p.busy) return;
      const x = clamp(axes.x, -1, 1),
        throttle = clamp(-axes.z, -1, 1);
      if (a.s.sent) {
        slow = throttle;
        return;
      }
      const upcoming = fork(a.s);
      if (abs(x) < 0.328) lastLever = 0;
      if (upcoming && abs(x) > 0.447 && sign(x) !== lastLever) {
        point(upcoming.id, x > 0);
        lastLever = sign(x);
      }
      if (abs(throttle) > 0.067 && !hold) {
        trial = false;
        const desired = throttle > 0 ? throttle * (axes.run ? 5.273 : 3.815) : throttle * 1.984;
        const rate = velocity * throttle < 0 ? 9.7 : throttle < 0 ? 4.754 : 4.261;
        velocity = step(velocity, desired, rate * dt);
        run(velocity * dt);
        if (!platform(a.s, 1.192)) lastStop = '';
        stationary = 0;
      } else if (velocity || hold) coast(dt);
      else stationary += dt;
      if (look > 0) look -= dt;
      else if (!p.fp && abs(velocity) > 0.094) {
        cam.yaw += wrap(pos[3] - PI - cam.yaw) * (1 - exp(-dt * 2.067));
        cam.pitch += (0.219 - cam.pitch) * (1 - exp(-dt * 1.528));
      }
      aboard();
    },
  };
  function board() {
    if (a.device || !a.grounded) return;
    a.play(driver);
    if (a.s.sent) a.s.rider = p.form;
    look = 0;
    lastLever = 0;
    stationary = 0;
    hold = false;
    const rise = deck - p.pos.y;
    // From a platform the cat springs onto the nearest edge of the
    // running board. A smaller traveller rides the step to the roof.
    if (p.form === 'cat' && rise > 0.193) {
      const near = inside(a.pos, pos),
        [x, z] = offset(pos, near[0] * 0.078, clamp(near[1], -0.78, 0.78));
      p.loadJump = {
        speed: sqrt(2 * FORMS.cat.gravity * (rise + 0.223)),
        left: 0.042,
        delay: 0.042,
        aim: { x: X + x, z: Z + z, rise },
      };
      p.yaw = Math.atan2(X + x - p.pos.x, Z + z - p.pos.z);
      boarding = 0.862;
    } else finishBoarding();
  }
  function finishBoarding() {
    boarding = 0;
    cutFrom(camera);
    aboard(true);
    a.invalidate();
    ev('board', platform(a.s)?.id ?? '');
    a.sound('whistle', pos, 0.084);
  }
  function door() {
    if (!pos) return null;
    const [side, y, h] = inside(a.pos, pos);
    if (h > 0.85) return offset(pos, clamp(side, -0.211, 0.211), clamp(y, -0.832, 0.832), deck + 0.075);
    return offset(pos, sign(side) * 0.392, clamp(y, -1.01, 1.01), 0.457);
  }
  const driveLabel = () => {
    if (a.s.sent) return !a.story.is('rehearse') && abs(velocity) < 0.095 ? 'Ride up front' : null;
    return !a.story || a.story.driving() ? 'Take the controls' : null;
  };
  a.point(door, driveLabel, board, { radius: 0.953, lip: 0.338, up: 0.641 });
  for (const [id, site] of Object.entries(switches)) {
    const index = points.indexOf(id);
    const right = () => !!((a.s.forks >> index) & 1);
    const use = () => {
      point(id, !right());
      a.ctx.save();
    };
    const label = () =>
      a.story && !a.story.driving() ? null : 'Switch toward ' + (right() ? site.left : site.right);
    a.point(offset(site.at, 0, 0, 0.592), label, use, { radius: 0.817 });
  }
  function timetableNow() {
    cycle = timetable(a.s);
    const line = Math.floor(a.s.visit / 3);
    destination = nextStop(cycle, a.s.visit);
    a.s.forks = cycle.rides[line].mask;
  }
  function send(ride) {
    if (!a.grounded || a.rail.station !== 'depot' || a.s.sent) return false;
    a.s.sent = true;
    a.s.visit = 0;
    a.s.rider = null;
    if (a.s.line !== 'start') a.s.trail.push(a.s.line);
    a.s.trail = a.s.trail.slice(-36);
    a.s.line = 'start';
    a.s.s = 0;
    timetableNow();
    wait = 1.145;
    slow = 0;
    velocity = 0;
    signal = false;
    travel = 0;
    pose();
    a.sound('whistle', pos, 0.112, 0.758);
    if (ride) board();
    return true;
  }
  function resume() {
    if (!a.s.sent || !a.s.rider || a.device) return;
    a.play(driver);
    aboard(true);
  }
  function arrived() {
    const visit = a.s.visit;
    velocity = 0;
    wait = 1.338;
    const station = destination;
    const empty = a.story.is('rehearse');
    const final = empty || visit === 11;
    if (final) {
      a.s.sent = false;
      a.s.visit = 0;
      a.s.rider = null;
      cycle = null;
      destination = '';
      wait = 0;
      if (a.device === driver) {
        aboard();
        clear();
      }
    } else {
      a.s.visit++;
      timetableNow();
    }
    a.sound('whistle', pos, 0.076, 1.376 - 0.174 * (visit % 3));
    ev('arrival', station, visit, final);
    a.ctx.save();
    a.invalidate();
  }
  function automatic(dt) {
    if (!dt || boarding || !a.s.sent) return;
    const front = a.device === driver;
    if (front) {
      oldView ??= { dist: cam.dist, pitch: cam.pitch };
      cam.dist = 2.676 / FORMS[p.form].cam;
      a.s.rider = p.form;
      if (look > 0) look -= dt;
      else if (!p.fp) {
        cam.yaw += wrap(pos[3] - PI - cam.yaw) * (1 - exp(-dt * 2.736));
        cam.pitch += (0.366 - cam.pitch) * (1 - exp(-dt * 1.723));
      }
    } else slow = 0;
    if (wait > 0) {
      wait -= dt;
      return;
    }
    const { distance, last, velocity: next } = automaticStep(a.s, destination, velocity, dt, slow);
    if (!front && blocked(a.s, a.pos, pos, distance, FORMS[p.form].r)) {
      if (!signal) a.sound('whistle', pos, 0.096, 0.662);
      signal = true;
      velocity = 0;
      return;
    }
    signal = false;
    velocity = next;
    const [x, z, h] = inside(a.pos, pos);
    const rider = !front && p.onGround && abs(h - deck) < 0.034 && abs(x) < 0.488 && abs(z) < 1.274;
    const before = pos[3];
    run(distance);
    if (front) aboard();
    if (rider) {
      const [u, v] = offset(pos, x, z),
        d = wrap(pos[3] - before);
      p.pos.x = u + X;
      p.pos.z = v + Z;
      p.yaw += d;
      p.bearing += d;
      p.group.position.copy(p.pos);
      p.group.rotation.y = p.yaw;
      cam.yaw += d;
    }
    if (last) arrived();
    travel += distance;
    if (travel > 0.626) {
      a.revision++;
      travel = 0;
    }
  }
  function reset() {
    trial = false;
    boarding = velocity = look = stationary = moved = lastLever = wait = slow = travel = 0;
    signal = hold = false;
    lastStop = destination = '';
    cycle = null;
    if (a.s.sent) {
      timetableNow();
      wait = 0.644;
    }
    pose();
  }
  const api = {
    get location() {
      return pos;
    },
    get driving() {
      return a.device === driver;
    },
    get speed() {
      return velocity;
    },
    get rest() {
      return stationary;
    },
    get coasting() {
      return trial;
    },
    get roof() {
      return offset(pos, 0, 0, deck);
    },
    get station() {
      return !velocity ? platform(a.s, 0.974)?.id : null;
    },
    get house() {
      return car.g;
    },
    get goal() {
      return destination;
    },
    board,
    leave,
    reset,
    send,
    resume,
  };
  a.animate((dt) => {
    if (a.s.sent) automatic(dt);
    if (a.device === driver) {
      if (boarding) {
        boarding -= dt;
        if ((p.onGround && abs(p.pos.y - deck) < 0.057) || boarding <= 0) finishBoarding();
      } else aboard();
    }
  });
  return a.actor(api);
}

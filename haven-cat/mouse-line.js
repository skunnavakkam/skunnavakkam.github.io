// The morning post runs along a clothesline. The higher path, the wire
// and the ground share one coordinate. You can jump off at any point.
import { newRun, top, station, launch, jam, lineY, lineZ } from './mouse-rail.js';
import { mum, warm } from './mouse-nook.js';
import { holes } from './mouse-path.js';
import { sfx, clack, playIvory } from './sound.js';
const { min, max, abs, sign, sin, PI } = Math;
const travel = 4.37;
export function startLine(plan, state, flags) {
  for (const q of plan) if (q.kind === 'key') q.hit = -99;
  const r = newRun(plan, state.u, state.high, state.left);
  const home = !!flags.bobbinHome;
  const free = home || !!flags.freedPost;
  const car = home ? station(state.u) : jam;
  return Object.assign(r, {
    free,
    passenger: !home && free,
    car,
    carspeed: 0,
    home,
    ride: false,
    journey: null,
    nextStep: 0,
    nextCall: 13,
    close: false,
  });
}
function depart(r, target, ride) {
  r.journey = { start: r.car, target, elapsed: 0 };
  r.ride = ride;
  if (ride) {
    r.dir = sign(target - r.car);
    r.v = r.speed = r.queue = r.coyote = 0;
    r.on = null;
    r.ground = false;
  }
  clack(0.51);
}
export function getOff(r, leap = false) {
  r.ride = false;
  r.speed = r.carspeed;
  r.v = leap ? 1.233 : 0;
  r.queue = r.coyote = 0;
  r.ground = false;
  r.on = null;
  r.front = null;
  if (leap) sfx.jump();
}
export function moveLine(r, plan, dt, { say, mark }) {
  if (!r.journey) return;
  const route = r.journey;
  const p = min(1, (route.elapsed += dt) / travel);
  const u = route.start + (route.target - route.start) * (0.5 - 0.5 * Math.cos(p * PI));
  r.carspeed = (u - r.car) / dt;
  r.car = u;
  // The two passengers sit at opposite ends. The trailing seat is
  // always free, even when the shell is still in the basket.
  if (r.ride) {
    r.u = u - 0.051;
    r.y = lineY(u) + 0.009;
    r.front = lineZ(u) + 0.007;
    r.t += dt;
    r.speed = r.carspeed;
  }
  if (p < 1) return;
  r.car = route.target;
  r.journey = null;
  r.carspeed = 0;
  if (r.ride) {
    getOff(r);
    r.on = plan.find((q) => q.end === (r.car === jam ? 1 : -1));
    r.ground = true;
    r.y = top(r.on, r.u, r.t);
  }
  if (abs(r.u - r.car) < 1.21) clack(0.54);
  if (r.car === launch && r.passenger) {
    r.home = true;
    r.passenger = false;
    mark('bobbinHome');
    if (abs(r.u - launch) < 1.06)
      say([
        ['A little voice', 'Mum! I counted all the studs. There are six if you shut one eye.'],
        ['Bobbin', 'Both eyes open on the return trip, please.'],
      ]);
  }
}
export function passageAction(r, { exit, mark, say, flags }) {
  if (r.ride) return { label: 'Hop off', use: () => getOff(r, true) };
  if (!r.ground) return;
  const door = holes.find((q) => abs(q.u - r.u) < 0.241 && r.y < 0.072);
  if (door) return { label: 'Slip out · ' + door.name, use: () => exit(door) };
  if (r.on?.kind === 'platform') {
    const here = station(r.u);
    if (!r.free) {
      if (here === launch)
        return {
          label: 'Tug the cord',
          use() {
            clack(0.4);
            say([['The cord', 'One tug. From the far end, two very small tugs back.']]);
          },
        };
      return {
        label: 'Ease out the peg',
        use() {
          r.free = r.passenger = true;
          clack(0.64);
          mark('freedPost');
          say([
            ['Under the eggshell', 'Are we moving yet?'],
            ['Under the eggshell', 'Mum said I could ride with the toast. I ate it on the way up.'],
          ]);
        },
      };
    }
    if (!r.journey) {
      const hereNow = here === r.car;
      return {
        label: hereNow ? (r.passenger ? 'Ride back together' : 'Ride the breakfast line') : 'Ring for the lift',
        use: () => depart(r, hereNow ? (here === jam ? launch : jam) : here, hereNow),
      };
    }
  }
  if (abs(r.u - mum) < 0.249 && r.y < 0.04)
    return {
      label: r.home ? 'Join them for tea' : 'Talk to Bobbin',
      use() {
        if (r.home) {
          if (flags.bobbinTea)
            return say([
              ['Bobbin', 'It’s a funny thing. I can hear them buttering the toast, but I’ve never seen a human.'],
            ]);
          mark('bobbinTea');
          playIvory(3, 72);
          return say([
            [
              'Bobbin',
              'The post brought my daughter back. In return you’re entitled to your weight in marmalade.',
            ],
            ['The little mouse', 'I’d change back into a cat before she weighs you.'],
          ]);
        }
        if (flags.metBobbin)
          return say([
            [
              'Bobbin',
              r.free
                ? 'I can hear her singing again.'
                : 'Every time I tug the breakfast cord, something tugs back twice.',
            ],
          ]);
        mark('metBobbin');
        say([
          ['Bobbin', 'I sent my youngest upstairs with the breakfast tray.'],
          ['Bobbin', 'Two hours ago. The tea’s gone cold and I’ve made it three times.'],
        ]);
      },
    };
  if (abs(r.u - warm) < 0.252 && r.y > 0.392)
    return {
      label: 'Read the inscription',
      use() {
        if (!flags.mouseBook) mark('mouseBook');
        say([
          ['The first page', 'A house has as many rooms as there are ways to get in.'],
          ['In smaller handwriting', 'Plus this one.'],
        ]);
      },
    };
}

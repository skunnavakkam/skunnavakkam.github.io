// At the Little Lantern, every member of the audience has a turn at
// showing the films. None of the conversations requires a correct guess.
import {
  at,
  rod,
  ring,
  box,
  disc,
  egg,
  brass,
  iron,
  blue,
  red,
  cedar,
  laid,
  plaque,
  join,
  shade,
} from './shore-art.js';
import { cam, orbit } from './camera.js';
import { camera } from './engine.js';
import { bench } from './shore-joinery.js';
import { stageFace as cx, stageZ, apron as h, clothY } from './shore-theatre.js';
import { ticket, positive } from './shore-cinema.js';
import { outOfTime, titles, wind } from './shore-reel.js';
import { view } from './shore-company.js';
const { PI, sin, cos, min, max, hypot, atan, floor } = Math;
const standZ = -16.777;
const seatZ = -14.161;
const spindle = (i) => cx + 1.166 * (i - 1.5);
const hall = () => view([26.842, h + 0.873, -12.76], [cx, h + 1.448, stageZ], 37);
const lever = () => view([26.578, h + 3.768, -13.162], [25.983, h + 2.735, -12.08], 39);
const usher = () => view([27.411, h + 1.085, -17.564], [29.047, h + 1.182, -17.938], 43);
const seat = () => view([24.723, h + 0.641, -15.251], [25.447, h + 0.466, seatZ], 35);
const words = () =>
  view(
    [28.623, h + 1.331, -17.829],
    [29.089, h + 0.784, -17.818],
    (360 / PI) * atan(max(0.159, 0.258 / camera.aspect) / 0.719),
    true,
  );
const show = (gap = 0.076) =>
  view(
    [cx, clothY - 0.051, -16.855],
    [cx, clothY, stageZ],
    (360 / PI) * atan(max(1.492, (2.361 + gap) / camera.aspect) / 3.44),
    true,
  );
const marks = () => view([cx - 1.87, h + 1.108, -18.566], [cx - 1.922, h + 0.931, stageZ], 22);
const left = () => view([cx - 0.607, h + 1.359, -18.349], [cx - 1.326, h + 1.031, stageZ], 38);
const pupil = () => view([cx + 1.115, h + 1.213, -17.894], [cx + 1.142, h + 0.986, stageZ], 39);
// Swimming across the channel before meeting Iris is legal, even at
// high water. A visit to the box office then is simply a visit.
const showing = (a) => !!a.s.iris && !!a.s.shipWish && a.s.moored === 1;
const ticketFrom = (a) => a.s.bottle === 0 || a.s.bottle === 2;
const intact = (s) => s.bottle === 1 || s.bottle >= 3;
const plugged = (s) => s.bottle >= 2;
function boxOffice(a) {
  const { s } = a;
  if (!showing(a))
    return a.say([
      [
        'The Little Lantern',
        s.iris
          ? '“If I’m out to lunch, whistle for Sunday at the landing.”'
          : '“All requests for private screenings to Iris, at the Daymark.”',
        usher,
      ],
    ]);
  if (!ticketFrom(a)) {
    if (s.bottle >= 6)
      return a.say([
        ['The Little Lantern', '“Admission one smile. For parties of six or more, one laugh.”', usher],
        ['Tuck', 'Would two smiles be enough for us both? I’ve been practising.'],
      ]);
    return a.say([
      ['An order for a print', '“A print for Iris. High noon. All four, please.”', words],
      ['A stamped paw', 'Three claw marks on one side, four on the other.', marksOrTicket()],
    ]);
  }
  function marksOrTicket() {
    return s.bottle >= 5 ? marks : words;
  }
  a.say(
    [
      [
        'The Little Lantern',
        'The bell has a fine clear note. There’s a ticket under it, waiting for somebody to collect it.',
        usher,
      ],
      [
        'The front',
        '“One print, all four cameras. A picture every minute from two minutes to twelve. Name your minute and leave your smile.”',
        words,
      ],
      [
        'The back',
        '“A print for Iris. High noon. All four, please.” Two small paw marks. One claw missing from the left one.',
        words,
      ],
      [
        'Tuck',
        'Iris asked us to find a picture of her assistant. And her assistant paid to have one made for Iris.',
      ],
      ['You', 'It’s a very big coincidence.'],
      ['Tuck', 'We’re at their house. It’s practically the smallest coincidence I’ve ever seen.'],
    ],
    () => {
      s.bottle++;
      a.save();
    },
  );
}
function feed(a) {
  const { s } = a;
  if (!showing(a))
    return a.say([
      ['The projection booth', 'A brass plate over the catch. “Private screenings by arrangement.”', lever],
    ]);
  const known = intact(s);
  s.bottle = known ? 3 : 2;
  a.save();
  a.say([
    ['The projection booth', 'A strand of dried seaweed has wedged itself between the reels.', lever],
    ['The projection booth', 'With a short sharp pull the two spools start to turn.', hall],
    ['Tuck', 'There’s the Daymark. And the ferry when it was new. Why is it such a funny shape?'],
    ['You', 'Look at the sea. It’s a different minute in every window.'],
    [
      'Tuck',
      known
        ? 'Four pictures, one minute. I’d like to see what was so good about twelve.'
        : 'If you listen you can hear a little bell. I think I’ll go and see what tickets cost.',
    ],
  ]);
}
function watch(a) {
  const { s } = a;
  if (!showing(a)) return boxOffice(a);
  if (!intact(s))
    return a.say([
      ['Tuck', 'The lady at the box office must have stepped out. Shall we leave the money on the counter?'],
      ['You', 'What’s it cost?'],
      ['Tuck', 'A smile. There ought to be a few in that old film.'],
    ]);
  if (!plugged(s))
    return a.say([
      [
        'Tuck',
        'It’s got a spring in it like the little ferry in the Sun Rooms. I can hear the spring trying to turn something.',
        hall,
      ],
      ['You', 'Where’s the film?'],
      ['Tuck', 'Up on top of that house behind us. Only the lady who ran the house could get up there.'],
    ]);
  if (s.bottle >= 6)
    return a.say([
      ['The print', 'Two people, both in the picture and both behind the camera.', show],
      ['Tuck', 'I used to think you could only take a photograph of the things that were in it.', seat],
      ['You', 'I used to think I’d be safe if I stayed behind the camera.'],
      ['Tuck', 'I don’t think I’ll try that.'],
    ]);
  if (s.bottle >= 5) return print(a);
  const i = outOfTime(s.reel);
  if (s.bottle < 4 || i !== -1) {
    const mismatch = [
      'In town the clock says it’s the right time twice a day. That would be awfully lucky.',
      'The first flag’s in two places at once. One of them must be the place it used to be.',
      'That bit of sea between the ice cart and the ferry gives me a headache. I wonder which of the two flags is older.',
      'The tide’s in a terrible hurry to get to the mill. It’s left the other half of itself behind.',
    ];
    return a.say([
      [
        'The Little Lantern',
        s.bottle < 4
          ? 'Two loops of film rustle overhead. Down here the iron wheels click quietly forward.'
          : 'The four pictures sit in a long row waiting for you.',
        show,
      ],
      [
        'Tuck',
        s.bottle < 4
          ? 'The clock on the Daymark only seems to go for six minutes. Then it’s twenty minutes to lunch again.'
          : mismatch[i],
      ],
    ]);
  }
  s.bottle = 5;
  a.save();
  a.say(
    [
      [
        'High noon',
        'The brass dividers slide back. For the first time there’s one continuous wave on the sand.',
        show,
      ],
      ['Tuck', 'Oh. Oh, I know who that is on the left. That’s Iris.', left],
      ['You', 'I know the box on sticks.', show],
      [
        'Tuck',
        'It’s her assistant. He’s put himself in the picture. He scratched it in the sand a mile long, just where the sea was going to come in.',
        pupil,
      ],
      ['You', 'Could be a picture of anybody.'],
      ['Tuck', 'Look here. By the paw.', marks],
      ['You', 'Three little nails and room for one more.'],
      ['Tuck', 'He must have seen it from all four windows in his head before he drew it.', show],
    ],
    () => print(a),
  );
}
function print(a) {
  const { s } = a;
  a.ask(
    'Tuck',
    'She took the picture and then went on looking for him. What do we put on the envelope?',
    [
      ['here', 'Your assistant, at noon.'],
      ['best', 'A present. Open slowly.'],
      ['guess', 'Who took the last photograph?'],
    ],
    (id) => {
      s.bottle = 6;
      s.inscription = id;
      a.save();
      a.say([
        ['The Little Lantern', 'Tuck folds the new print away with the ticket.', show],
        [
          'Tuck',
          id === 'here'
            ? 'He’d just got the camera to look after itself. I suppose he could do anything he liked with a beach.'
            : id === 'best'
              ? 'I’m going to fold the two ends in. Then she’ll get the camera first and the people afterwards.'
              : 'He made sure she got it. How much work do you have to do on a picture before it’s yours?',
        ],
        [
          'Tuck',
          s.mill >= 6
            ? 'Did you see anything that shape at the mill?'
            : 'I hope the windmill’s still there. It’s awfully pretty.',
        ],
      ]);
    },
    show,
  );
}
function supports(a) {
  const g = at(cx, h, standZ, 0, a.fixed);
  box(g, 4.11, 0.105, 0.151, cedar(), 0, 0.184, 0);
  box(g, 4.126, 0.018, 0.144, brass(), 0, 0.279, 0);
  const stand = [];
  for (const [i, name] of titles.entries()) {
    const x = spindle(i);
    const u = x - cx;
    box(g, 0.151, 0.394, 0.151, blue(), u, 0, 0);
    box(g, 0.447, 0.042, 0.312, cedar(), u, 0, 0);
    box(g, 0.135, 0.104, 0.061, brass(), u, 0.309, 0.027);
    a.block(x, standZ, 0.421, 0.32, h + 0.547, h, 'post');
    plaque(g, u, 0.131, 0.103, 0.661, 0.175, name, 0, i % 2 ? '#82402b' : '#23434a');
    shade(g, u, 0.005, 0, 0.766, 0.533);
    const wheel = at(x, h + 0.369, standZ + 0.134, 0, a.live);
    disc(wheel, 0, 0, 0, 0.061, 0.107, brass());
    disc(wheel, 0, 0, 0.063, 0.041, 0.052, blue());
    for (let j = 0; j < 3; j++) box(wheel, 0.322, 0.031, 0.033, brass(), 0, -0.017, 0).rotation.z = (j * PI) / 3;
    ring(wheel, 0, 0, 0, 0.162, 0.022, iron());
    ring(wheel, 0, 0, 0, 0.183, 0.006, brass());
    disc(wheel, 0, 0.161, 0.057, 0.024, 0.099, red());
    egg(wheel, 0, 0.161, 0.115, 0.035, 0.035, 0.036, cedar());
    join(wheel);
    stand.push(wheel);
    if (i < 3) {
      const shaft = at(u + 0.583, 0.326, -0.02, PI * 0.5, g);
      disc(shaft, 0, 0, 0, 0.024, 1.093, iron());
      for (let k = 0; k < 4; k++) {
        const offset = -0.309 + k * 0.201;
        disc(shaft, 0, 0, offset, 0.046, 0.075, brass());
      }
      const one = at(u + 0.598, 0.24, 0.112, 0, g);
      for (let j = 0; j < 3; j++) {
        const r = 0.112 * (j - 1);
        rod(one, [r - 0.036, 0.033, 0], [r + 0.015, 0, 0], 0.012, brass());
        rod(one, [r - 0.036, -0.033, 0], [r + 0.015, 0, 0], 0.012, brass());
      }
    }
  }
  a.block(cx, standZ, 4.127, 0.17, h + 0.339, h + 0.192);
  return stand;
}
function operator(a) {
  const wheels = supports(a);
  bench(a, cx, h, seatZ, PI);
  const office = a.ticketBooth;
  const message = at(0.004, 0.771, 0.328, -0.054, office);
  laid(message, 0, 0, 0, 0.412, 0.212, ticket());
  const pin = at(25.975, h + 2.751, -12.218, 0, a.live);
  rod(pin, [0, 0, 0], [0.149, 0.141, 0], 0.013, brass());
  egg(pin, 0.15, 0.146, 0, 0.056, 0.052, 0.052, red());
  join(pin);
  const { screen, card } = a.cinema;
  a.action(
    29.01,
    h + 0.79,
    -17.822,
    () => (intact(a.s) ? 'Read the ticket' : 'Ring for tickets'),
    () => boxOffice(a),
    { radius: 1.154, free: true, priority: 0.161 },
  );
  a.action(
    25.992,
    h + 2.793,
    -12.179,
    () => (plugged(a.s) ? 'Watch the spools' : 'Free the feed'),
    () => {
      if (!plugged(a.s)) return feed(a);
      a.say([['The drive', 'A machine for sending four pictures round and round at the same time.', lever]]);
    },
    { radius: 0.741 },
  );
  a.action(
    25.971,
    h + 1.052,
    -12.843,
    'Try the booth',
    () => {
      a.say([
        [
          'The projection booth',
          plugged(a.s)
            ? 'Four little windows flicker just above the door.'
            : 'The film passes over the roof. Both spools are still.',
          lever,
        ],
      ]);
    },
    { radius: 1.253, below: 1.291 },
  );
  // The seat is a useful place to examine the pictures even before
  // finding the matching ticket. Stepping forward brings up the reels.
  a.action(
    cx,
    h + 0.452,
    seatZ,
    () => (a.s.bottle >= 5 ? 'Watch with Tuck' : 'Take a seat'),
    () => watch(a),
    { radius: 1.061, free: true },
  );
  const advance = (i) => {
    const { s } = a;
    if (!showing(a)) return boxOffice(a);
    if (!plugged(s))
      return a.say([['The lantern wheels', 'They move easily in one direction, but nothing’s playing.', hall]]);
    if (!intact(s))
      return a.say([
        ['A brass plate', '“Hold the picture with a single turn. For prints apply at the ticket office.”', show],
      ]);
    if (s.bottle >= 5) return watch(a);
    align();
    if (s.bottle === 3) {
      s.bottle = 4;
      s.reel = wind(s.reel, 0, floor(run / 0.954) % 6);
    } else s.reel = wind(s.reel, i);
    a.save();
  };
  for (let i = 0; i < 4; i++) {
    const x = spindle(i);
    a.action(
      x,
      h + 0.362,
      standZ + 0.184,
      () => {
        if (a.z < standZ - 0.053) return '';
        const name = titles[i];
        if (!intact(a.s) || !plugged(a.s)) return 'Try the ' + name + ' wheel';
        if (a.s.bottle >= 5) return 'Study the print';
        return a.s.bottle === 3 ? 'Stop the film' : 'Turn the ' + name + ' wheel';
      },
      () => advance(i),
      { radius: 0.987, free: true, lip: 0.382 },
    );
  }
  let run = 0,
    film = null;
  let shot = null,
    heading = 0;
  function stepDown() {
    if (!shot) return;
    if (a.frame === shot) a.frame = null;
    shot = null;
    cam.yaw = heading;
    cam.anchored = false;
  }
  function align() {
    if (shot) return;
    heading = cam.yaw;
    orbit(0.00001, 0, a.p.fp);
    cam.yaw = 0;
    cam.anchored = true;
    const fov = (360 / PI) * atan(max(0.339, 0.681 / camera.aspect));
    a.frame = shot = view([cx, h + 1.533, -13.002], [cx, h + 1.003, -18.826], fov, true);
  }
  a.reset(stepDown);
  a.onExit(stepDown);
  a.on((dt, t, reset) => {
    const { s } = a;
    if (reset) {
      run = 0;
      film = null;
    }
    if (
      shot &&
      (Math.abs(a.x - cx) > 2.667 || a.z < standZ - 0.05 || a.z > standZ + 1.305 || a.talking() || a.p.busy)
    )
      stepDown();
    if (shot) cam.yaw = 0;
    pin.rotation.z = plugged(s) ? -1.56 : 0;
    if (!plugged(s)) {
      screen.material = card;
      return;
    }
    if (hypot(a.x - cx, a.z - stageZ) > 26.121) return;
    if (!film) film = positive();
    const turning = s.bottle < 4;
    if (turning) run += dt;
    const phase = floor(run / 0.954) % 6;
    const positions = turning ? wind(s.reel, 0, phase) : s.reel;
    screen.material = film.material;
    film.set(positions, s.bottle >= 5);
    for (const [i, w] of wheels.entries()) {
      const q = (-positions[i] * PI) / 3;
      if (reset) w.rotation.z = q;
      const d = q - w.rotation.z;
      w.rotation.z += Math.atan2(sin(d), cos(d)) * min(1, dt * 18);
    }
  });
}
export function lantern(a) {
  operator(a);
  const prev = a.islander,
    chat = a.street;
  a.islander = (name, port, reset) => {
    if (port !== 1 || name !== 'Tuck') return prev?.(name, port, reset);
    const child = a.friends.Tuck;
    if (a.s.bottle === 0 || a.s.bottle === 2) {
      child.place('tickets', [28.283, -18.677, h, 1.037]);
    } else {
      child.place('theatre', [cx - 0.527, seatZ - 0.034, h + 0.421, PI], (was) =>
        was === 'tickets'
          ? [
              [27.91, -17.463, h],
              [28.01, -16.79, h],
              [27.218, -15.604, h],
              [26.57, -14.837, h],
              [cx - 0.397, -14.779, h],
              [cx - 0.46, -14.219, h + 0.423, PI, 0.198],
            ]
          : null,
      );
      child.fixed = true;
    }
    return true;
  };
  a.street = (name) => {
    if (name !== 'Tuck' || a.s.moored !== 1 || a.helm.out) return chat?.(name);
    watch(a);
    return true;
  };
}

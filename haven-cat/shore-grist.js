// Fitting a flyball governor. Ordinary controls move along the row of
// selectors on the mill. An experiment can be interrupted at any time.
import { camera } from './engine.js';
import { cam, orbit } from './camera.js';
import { view } from './shore-company.js';
import { yard as h } from './shore-mill.js';
import { deskX as x, deskZ as z, rodX, instruments } from './shore-mill-art.js';
import { tempo, length, gusts, tags, trace } from './shore-governor.js';
const { PI, min, max, atan, abs, hypot, floor } = Math;
const lens = (a, b, w, h) =>
  view(a, b, (360 / PI) * atan(max(h, w / camera.aspect) / Math.hypot(...a.map((n, i) => n - b[i]))), true);
const spindle = () => view([x + 0.286, h + 1.227, z + 1.363], [x + 0.881, h + 0.844, z - 0.033], 41);
const chart = () => lens([x - 0.459, h + 1.227, z + 1.937], [x - 0.437, h + 1.088, z - 0.033], 1.227, 0.749);
const sight = () => lens([x + 0.459, h + 1.457, z + 2.416], [x + 0.348, h + 1.083, z - 0.043], 1.994, 0.959);
const trial = () => lens([x + 0.122, h + 1.297, z + 2.986], [x + 0.121, h + 0.911, z - 0.036], 2.558, 1.218);
const table = () => lens([x, h + 1.363, z + 3.284], [x, h + 0.717, z - 0.037], 2.483, 1.422);
const clock = () => view([x - 1.276, h + 1.341, z + 1.316], [x - 1.871, h + 1.025, z + 0.016], 46);
const mill = () => view([111.044, 4.159, -12.916], [112.681, 4.012, -15.832], 43);
const company = () => view([111.595, 3.204, -13.168], [111.484, h + 0.168, -13.957], 35);
const leverText = [
  ['When the balls rise the leather comes off.', 'When the balls rise the leather bites.'],
  ['Hardly any travel.', 'Half the travel.', 'The slightest twitch moves the whole brake.'],
  ['The sleeve is quite free.', 'A thin film on the sleeve.', 'The sleeve takes some shifting.'],
  ['It’s stretched tight.', 'There’s a little slack.', 'The red mark lines up with a brass nail.'],
];
const available = (a) => a.s.moored === 2 && !!a.s.shipWish && a.s.iris > 0;
function guess(a) {
  const { s } = a;
  a.ask(
    'Tuck',
    'If the wind dies away while he’s minding the mill, what goes first?',
    [
      ['balls', 'The balls fall.'],
      ['crank', 'The shaft slows down.'],
      ['brake', 'The brake comes off.'],
    ],
    (id) => {
      s.foreman = id;
      s.mill = 4;
      a.save();
      const answer =
        id === 'crank'
          ? 'That’s what I think. The balls won’t know the wind’s gone until they start going slower.'
          : id === 'balls'
            ? 'I can draw the whole thing going round and round and the balls sitting there, perfectly happy, until the shaft slows down.'
            : 'How does he know to do that? It’s the shaft that’s doing the measuring. And then it’ll have to tell the balls.';
      a.say([
        ['Tuck', answer, company],
        ['The wind machine', 'Three wind speeds. A roll of paper. A carefully sharpened pencil on a wire.', sight],
        [
          'The miller',
          '“Above the green strip you’re making powder. Below it, pebbles. For table salt, keep inside the dark patch at the end of each wind.”',
          chart,
        ],
        ['Tuck', 'When the wind changes I expect he’s allowed to get it wrong for a little bit.', spindle],
      ]);
    },
    spindle,
  );
}
function fitting(a) {
  const { s } = a;
  if (s.mill < 3) {
    if (!available(a)) return a.say([['The mill', '“No relief today. Keep the clock running.”', clock]]);
    if (!s.mill) return a.millStory();
    return a.say([
      [
        'The mill',
        'A brass clock is slowing the millstones down to a steady turn. The name Apricot Pier is stamped into its case.',
        clock,
      ],
      ['The miller', '“A place for the new gentleman, when he’s done admiring the view from the loft.”', spindle],
    ]);
  }
  if (s.mill === 3) {
    a.say(
      [
        [
          'The salt works',
          'The clock on the left has a tiny picture of the pier on it. Its wire draws a perfectly straight line on the paper.',
          clock,
        ],
        [
          'The spare',
          'The brass spindle fits on the bench. There’s a belt and an elbow and a selection of oils.',
          spindle,
        ],
        [
          'Tuck',
          'Here’s what gets me. He’ll have to start getting it wrong before he does anything about it.',
          company,
        ],
      ],
      () => guess(a),
    );
    return;
  }
  if (s.mill === 5) return take(a);
  a.say([
    ['Tuck', 'It’s doing a good job. Look how much of it is white and look how little I’m helping.', company],
    ['The mill', 'A straight line in one wind. A little tremor when the wind changes.', chart],
  ]);
}
function take(a) {
  const { s } = a;
  if (!available(a))
    return a.say([['The mill', 'The clock ticks in time with the movement of the flyballs.', clock]]);
  a.say(
    [
      ['Apricot Pier', 'The little clock comes off without disturbing a single turn of the stones.', clock],
      ['Tuck', 'If I tell him you made the other one work, do you think he’ll believe it?', company],
      ['You', 'Who?'],
      [
        'Tuck',
        'The assistant. He drew a picture of the red plate in his letter. There’s room on it for four rats. He thought of that.',
      ],
      ['You', 'He was wrong. We did it with a kitten.'],
      ['Tuck', 'I’m going to draw a kitten standing on it and send the letter back.'],
    ],
    () => {
      s.mill = 6;
      a.save();
      a.say([
        [
          'A note on the case',
          'There’s a strip of paper wound round the key. “If you’re in my photograph, please stay out of the water until the bell goes.”',
          company,
        ],
        [
          'Tuck',
          s.bottle >= 6
            ? 'If Iris had her camera and he had one too, there must be a picture of them both.'
            : 'Didn’t Iris say all the pictures were taken at Bottle Rock?',
        ],
      ]);
    },
  );
}
function reaction(a, run) {
  const { s } = a;
  const first = run.first;
  const { cause } = run.results[first];
  const label = ['barely a breeze', 'a squall', 'the lull'][first];
  const again = (s.runs & (1 << first)) !== 0;
  s.runs |= 1 << first;
  const reasons = {
    pebbles: 'There’s a heap of unbroken crystals.',
    powder: 'A little puff of white dust comes out of the hopper.',
    hunting: 'A stretch of coarse, a stretch of fine. The mill can’t settle on a speed.',
  };
  const l = ['The mill', reasons[cause], chart];
  const settled = run.results.map((q) => q.cause === 'fair');
  const allWrong = settled.every((v) => !v);
  let copy = 'The mill runs on with its old clock.';
  if (!again) {
    if (first === 0)
      copy = allWrong
        ? 'That’s three different winds. I’m not sure I like the gentleman.'
        : 'That’s odd. It likes one of the winds.';
    if (first === 1)
      copy = 'He passed the first bit. I thought he’d do better with a big wind, having more to work with.';
    if (first === 2)
      copy =
        'The trouble is winding down again. We could be here all day with the first two and think him a genius.';
  }
  a.save();
  const lines = [l];
  if (!again) lines.push(['Tuck', copy, company]);
  else lines.push(['The test rig', 'The first bad batch came in ' + label + '.', chart]);
  a.say(lines);
}
function courage(a) {
  const { s } = a;
  s.mill = 5;
  s.runs |= 8;
  a.save();
  const tack =
    s.foreman === 'crank'
      ? 'The shaft went first. You were right.'
      : 'He only knows about a change in the wind once the shaft has told him.';
  a.say([
    ['The test rig', 'One row of even crystals, right across the tray.', chart],
    ['Tuck', tack, company],
    ['You', 'Just have to wait for him to do something about it.'],
    ['Tuck', 'I expect if I had a little stretch of paper about me it would be wavier than his.'],
    ['You', 'That one’s only got three kinds of wind in it.'],
    ['Tuck', 'He’ll be all right. I think we can take the clock.'],
  ]);
}
function counsel(a, last) {
  const { s } = a;
  if (s.mill === 4 && last && !last.clock) {
    const setting = last.gear;
    const rapid = last.results.some((q) => q.high - q.low > 0.29);
    const lines = [
      [
        'Tuck',
        rapid
          ? 'That line’s jumping up and down. I’m glad I don’t have to hold the pencil.'
          : 'I’ve been watching how fast he turns when the breeze goes by.',
        company,
      ],
    ];
    if (!setting[0])
      lines.push([
        'Tuck',
        'The belt’s fascinating. The harder it goes the less it holds on. Like trying to stop a boat by putting up more sail.',
        spindle,
      ]);
    else if (setting[3] !== 2)
      lines.push([
        'Tuck',
        'Look at the spring. There’s a red line on it. I wonder if it was made by somebody trying to remember a good length.',
        spindle,
      ]);
    else if (setting[2] === 0)
      lines.push([
        'Tuck',
        'Something in the sleeve’s making a bright ringing noise. It goes on for ages.',
        spindle,
      ]);
    else if (setting[2] === 2)
      lines.push([
        'Tuck',
        'The sleeve’s still getting over the first wind when the next one comes along.',
        spindle,
      ]);
    else
      lines.push([
        'Tuck',
        'I’m going to rest my paws. It’s a great advantage being able to move them a little way or a long way, just as you choose.',
      ]);
    a.say(lines);
  } else if (s.mill === 4) {
    a.say([
      [
        'Tuck',
        'If you look down the row you’ll see what the belt does. The little sleeve goes up when he starts going round very fast.',
        sight,
      ],
      [
        'Tuck',
        'And this card says we’re supposed to get table salt at the end of each wind. If we fly off before then I don’t think it counts.',
        chart,
      ],
    ]);
  } else fitting(a);
  return true;
}
export function grist(a) {
  const draw = instruments(a);
  let run = null,
    looking = null,
    running = false,
    age = 0,
    heading = 0;
  const clockwork = () => {
    return Object.assign(trace([0, 0, 0, 0], true), { clock: true });
  };
  function free() {
    if (!looking) return;
    if (a.frame === looking) a.frame = null;
    cam.anchored = false;
    cam.yaw = heading;
    looking = null;
  }
  function off() {
    running = false;
    free();
  }
  function lower() {
    if (!looking) heading = cam.yaw;
    orbit(0.00001, 0, a.p.fp);
    cam.anchored = true;
    cam.yaw = 0;
    a.frame = looking = running ? trial() : table();
  }
  function start() {
    const { s } = a;
    const gear = s.settings.slice();
    run = Object.assign(trace(gear), { gear });
    running = true;
    age = 0;
    lower();
  }
  function touch(i) {
    const { s } = a;
    if (s.mill !== 4 || !available(a)) {
      off();
      if (!available(a) && s.mill >= 3)
        return a.say([['The salt works', 'The fan is connected to a little wind gauge out in the yard.', mill]]);
      return fitting(a);
    }
    if (i === 4) return start();
    s.settings[i] = (s.settings[i] + 1) % tags[i].length;
    const k = s.settings[i];
    lower();
    a.toast(tags[i][k], leverText[i][k], 2.687);
    a.save();
  }
  for (let i = 0; i < 5; i++) {
    const u = rodX(i);
    a.action(
      u,
      h + 0.414,
      z + 0.502,
      () => {
        const { s } = a;
        if (s.mill < 3) return 'Inspect the mill';
        if (s.mill === 3) return 'Fit the spare';
        if (s.mill === 5) return i === 0 ? 'Lift the clock' : 'Collect the clock';
        if (s.mill === 6) return 'Watch the mill';
        if (!available(a)) return 'Look at the fan';
        if (i === 4) return 'Try three winds';
        return ['Shift the belt', 'Move the pin', 'Change the oil', 'Set the spring'][i];
      },
      () => touch(i),
      { radius: 0.816, free: true, priority: 0.108 },
    );
  }
  const prev = a.peek;
  a.peek = () => (running ? { label: 'Stop the fan', use: off } : prev?.());
  a.machinist = () => counsel(a, run);
  a.onExit(off);
  a.reset(() => {
    off();
    const { s } = a;
    run = s.mill >= 5 ? trace(s.settings) : clockwork();
    age = run.samples.length / tempo;
  });
  a.on((dt, t, reset) => {
    if (
      looking &&
      (abs(a.x - x) > 2.433 ||
        a.z < z + 0.362 ||
        a.z > z + 1.47 ||
        a.talking() ||
        a.p.busy ||
        (running && a.p.speed > 0.21))
    )
      off();
    if (looking) cam.yaw = 0;
    if (!reset && hypot(a.x - x, a.z - z) > 29 && !running) return;
    if (running) age += dt;
    const j = min(run.samples.length - 1, floor(tempo * age));
    const power = gusts[floor(j / length)];
    const spinning = running || a.s.mill >= 5;
    draw(dt, t, run, j, power, spinning, reset);
    a.shaft.speed = spinning ? 0.369 * run.samples[j].shaft : 0.29;
    if (running && j === run.samples.length - 1) {
      off();
      if (run.first < 0) courage(a);
      else reaction(a, run);
    }
  });
}

// Act III. The observer changes the count. This is very bad for a survey
// and occasionally exactly what a frightened animal needs.
import { smooth, unit } from './fieldguide-studio.js';
import {
  lumen,
  far,
  verge,
  bask,
  cover,
  shift,
  arc,
  face,
  range,
  yaw,
  min,
  max,
  PI,
  sin,
  cos,
} from './fieldguide-habitat.js';
import { footing, nerves, bank, indexOfBark, crossingSpot, side, crossingFrame } from './fieldguide-instinct.js';

const spot = shift(bask, 0, 0, 0.069),
  lookout = shift(far, 0.236, 0.008, 0.374);
const benchWatch = shift(verge, -0.377, 0.264, 0.53);
const tracks = [shift(verge, -0.176, 0.247, 0.013), shift(far, -0.198, -0.284, 0.017)];
const nearBank = [25.451, 14.268, 0.024];
const wormSide = (s, second) => side(s, second);
const body = (x, second, p, angle, opts = {}) =>
  x.draw(second ? 'Black' : 'Burr', second ? 'black' : 'burr', p, angle, { ground: 0.015, ...opts });
function blue(x, dest, pose = {}) {
  // Keep one body across the changes of view. Turning and running are
  // separate from following a voice, so the head commits before the tail.
  const l = (x.work.lizard ??= { p: [...bask], turn: face(bask, x.p) });
  const d = range(l.p, dest),
    ratio = d > 0.001 ? min(1, (x.dt * (pose.run ?? 1.033)) / d) : 1;
  l.p = arc(l.p, dest, ratio);
  const aim = d > 0.073 ? dest : (pose.watch ?? x.p);
  const k = face(l.p, aim);
  const twisting = Math.atan2(sin(k - l.turn), cos(k - l.turn));
  const gait = unit(d / 0.163);
  l.turn = yaw(l.turn, k, 1 - Math.exp(-x.dt * (d > 0.073 ? 9.618 : 3.45)));
  const ground = footing(l.p);
  l.p[2] = ground;
  const at = shift(l.p, 0, 0, pose.show ? 0.064 : 0.044);
  x.draw('Basker', 'blue', l.p, l.turn, {
    ground,
    speed: gait,
    show: (pose.show ?? 0.3) * (1 - gait),
    turn: (1 - gait) * max(-0.81, min(0.81, twisting)),
    cry: pose.cry || 0,
  });
  return at;
}
function signs(x) {
  const index = x.state.watch === 2 ? 1 : 0,
    mine = [verge, far][index],
    other = [verge, far][1 - index];
  const foot = tracks[index];
  if (x.id === 'empty') {
    x.mark(
      shift(mine, 0, 0, 0.044),
      'Take the first count',
      [
        'The dust is still settling from my paws.',
        'Something ran across there just as I arrived. By Pearl’s rules that makes my count exactly zero.',
      ],
      { range: 0.868, width: 0.782, elevation: 0.71 },
    );
  } else if (x.id === 'tracks') {
    x.mark(
      foot,
      'Spread a paw over the tracks',
      [
        'Five long toes. The middle one makes a line like the hand of a clock.',
        'There’s a faint straight line between the feet. A tail dragged in the dust.',
      ],
      { range: 0.649, width: 0.349, elevation: 1.094, glow: 0.163 },
    );
  } else if (x.id === 'other') {
    const q = x.pearl(shift(other, 0.194, 0.256, 0.397));
    x.mark(
      q,
      'Compare the two counts',
      [
        ['Pearl', 'One with a blue throat! I saw all of it. He was doing exercises.'],
        'Right here? All I saw was a little cloud of dust.',
        ['Pearl', 'Right here until just now. He has a special warm stone between us.'],
      ],
      { range: 1.354, width: 0.413 },
    );
  }
}
function field(x) {
  const m = x.local,
    view = nerves(x.p, x.cat, x.call);
  const escape = shift(cover, 0.041, -0.018);
  const scary = view.alarms || x.d(bask) < 0.256;
  const target = scary ? escape : bask;
  const posture = x.id === 'small' || x.id === 'shade';
  const p = blue(x, target, { show: posture ? 1 : 0.24, run: scary ? 1.786 : 0.648, cry: Number(scary) });
  const visible = range(p, bask) < 0.227;
  if (['empty', 'tracks', 'other'].includes(x.id)) return signs(x);
  if (x.id === 'blue') {
    if (visible) {
      x.mark(
        p,
        'Watch the warm stone',
        [
          'A long tail, five thin toes. A whole animal this time.',
          ['Pearl', 'Count quickly. I’ve never managed to keep him in view with you here.'],
        ],
        { range: 2.634, width: 0.496, elevation: 0.254, angle: face(p, x.p) + 0.66, calm: 0.314 },
      );
    } else
      x.mark(
        spot,
        'Look behind the warm stone',
        [
          'A strip of scales disappears, tail last. I can see him watching me from the leaves.',
          ['Pearl', 'It was much easier to get him to pose before you arrived.'],
        ],
        { range: 1.426, width: 0.558, pic: p, angle: 1.923, elevation: 0.411 },
      );
    return;
  }
  if (x.id === 'small') {
    if (visible && !x.cat) {
      x.mark(
        p,
        'Watch the display',
        [
          'Down he goes. Up again. Two flashes of blue along his belly.',
          ['Pearl', 'A fence lizard. I have sixteen drawings of that push-up.'],
          'Would you like a drawing of him disappearing?',
        ],
        { range: 1.812, width: 0.471, angle: face(p, x.p) + 1.246, elevation: 0.089, calm: 0.584 },
      );
    } else if (!visible && x.cat) {
      x.aside(
        spot,
        'Look for the blue throat',
        [
          [
            'Pearl',
            'The toes show up when you’re big, and the scales show up when you’re small. Is that a coincidence?',
          ],
        ],
        { range: 1.33, width: 0.86, elevation: 0.664 },
      );
    }
  } else if (x.id === 'large') {
    if (x.cat && !visible && view.seen) {
      x.mark(
        spot,
        'Count again',
        [
          ['Pearl', 'Zero. You didn’t even have to take a step.'],
          'My size was enough. I wonder whether he needs to see me at all.',
        ],
        { range: 1.853, width: 0.517, elevation: 0.503, pic: p, angle: -0.961 },
      );
    }
  } else if (x.id === 'shade') {
    if (visible && x.d(bask) > 1.76) m.awake = true;
    if (x.call?.cat && range(x.call.p, bask) > 1.784 && range(x.call.p, bask) < 4.566 && view.song)
      m.called = true;
    if (m.called && !visible && x.d(bask) < 4.774 && x.clear(spot)) {
      x.mark(
        spot,
        'Watch him dive for cover',
        [
          'The instant I called, he ducked into the greenery.',
          ['Pearl', 'And I thought my count was good because I’m a better observer.'],
          'You are a much smaller observer.',
        ],
        { range: 4.82, width: 0.806, elevation: 0.412, pic: p, angle: -0.491, glow: 0.268 },
      );
    } else if (m.awake && visible) {
      x.aside(p, 'Watch without approaching', ['Out again. This far away he ignores my shape.'], {
        range: 3.72,
        width: 0.503,
        elevation: 0.168,
      });
    }
  } else if (x.id === 'compare') {
    const q = x.pearl(benchWatch);
    x.mark(
      q,
      'Look over Pearl’s figures',
      [
        ['Pearl', 'If I count the short tails and you count the long tails will that make our figures fair?'],
        'He has a long tail.',
        ['Pearl', 'Ah. I was hoping you hadn’t noticed that.'],
        ['Burr', 'Excuse me. Has anybody seen a good bit of soft ground?'],
      ],
      { range: 1.347, width: 0.382 },
    );
  }
}
function before(x) {
  const { id, state: s } = x;
  const second = id === 'return' || id === 'detour',
    index = wormSide(s, second);
  const start = crossingSpot(index, 0);
  const warm = second && s.first === 2 ? [26.89, 17.032, 0.013] : bask;
  const lizard = blue(x, warm, { show: 0.72, watch: start });
  const f = smooth((x.elapsed - 0.74) / 6.183);
  const leaving = id === 'grounded' || id === 'return';
  const at = leaving ? arc(nearBank, start, f, 0.008, second ? 0.103 : -0.331) : start;
  body(x, second, at, face(at, f < 0.99 && leaving ? start : far), {
    speed: leaving && f < 1 ? 0.78 : 0,
    lift: 0.55 * f,
  });
  if (leaving && f > 0.921) {
    x.mark(
      shift(at, 0, 0, 0.027),
      second ? 'Listen to the other voice' : 'Keep Burr company',
      second
        ? [
            ['Burr’s brother', 'I saw how you got him through. I could do it faster.'],
            'Keep an eye on the blue one.',
            ['Burr’s brother', 'I didn’t say I would. I said I could.'],
          ]
        : [
            [
              'Burr',
              'When I close my eyes I can feel soft earth on my back. I’ve been thinking about it all morning.',
            ],
            'What about the rest of that leaf?',
            ['Burr', 'I’ll tell you something terrible. I’m full.'],
          ],
      { range: 1.121, width: 0.276, elevation: 0.445, angle: -1.079 },
    );
  } else if (id === 'obstacle') {
    x.mark(
      lizard,
      'Follow his gaze',
      [
        'The lizard watches every step Burr takes.',
        ['Burr', 'I can tackle the bare bit if he isn’t looking. And if you don’t put a great big paw in my way.'],
        'There’s a loose strip of bark in the groove between the two beds.',
      ],
      { range: 1.724, width: 0.561, angle: face(warm, start) + 1.116, elevation: 0.329 },
    );
  } else if (id === 'detour') {
    const text =
      s.first === 2
        ? 'This time he waits just beyond the end of the bark.'
        : s.first === 4
          ? 'One eye on the rat. The other on the path. That will be harder.'
          : 'The same patch of shade again. The lizard keeps testing the edge of it. He knows where I stood.';
    x.mark(
      lizard,
      'See where he waits',
      [text, ['Burr’s brother', 'I’m taking the other side of the stone. In case he’s getting ideas.']],
      { range: 1.893, width: 0.692, elevation: 0.381 },
    );
  }
}
function moveCover(x, sim) {
  const m = x.local,
    i = indexOfBark(x.state);
  const dest = bank(i),
    sliding = m.shove != null;
  const phase = sliding ? smooth((x.elapsed - m.shove) / 0.653) : 1;
  const at = sliding ? arc(m.last, dest, phase, 0.026) : dest;
  x.draw('slide', 'bark', at, 0.023, { roll: 0.168 * sin(phase * PI) });
  if (phase === 1) m.shove = null;
  const near = shift(at, 0, 0, 0.063);
  if (!sliding && !sim.retreat && !(sim.walk > 0.291 && sim.walk < 0.765)) {
    const delta = x.p[0] - dest[0];
    const sign = delta < 0 ? 1 : -1;
    if (i + sign >= 0 && i + sign <= 4) {
      x.act(
        near,
        x.cat ? 'Push the bark with a paw' : 'Shoulder the bark',
        () => {
          m.shove = x.elapsed;
          m.last = at;
          x.listen('paper', at);
          x.edit({ bark: i + sign + 1 });
        },
        { range: x.cat ? 0.664 : 0.436, glow: 0.327, priority: 0.6 },
      );
    }
  }
  return phase < 1;
}
function escort(x) {
  const s = x.state,
    second = x.id === 'second',
    m = x.local;
  const sim = (m.sim ??= {});
  const pushing = moveCover(x, sim);
  const bodyInfo = { p: x.p, cat: x.cat, noise: x.noise, call: x.call, pushing };
  const trial = crossingFrame(sim, s, bodyInfo, x.dt, second);
  const { at, point, retreat, ready, halt, toward, failed, tactic, stay } = trial;
  const run = trial.dive ? 1.884 : trial.alarmed ? 0.77 : 1.054;
  const lizard = blue(x, toward, { show: trial.dive ? 0 : 0.737, run, watch: trial.interested ? x.p : at });
  const caterpillar = shift(at, 0, 0, 0.027);
  const angle = ready ? face(point, at) : face(at, point);
  body(x, second, at, angle, {
    speed: halt ? 0 : 0.867,
    lift: stay || ready ? 0.479 : 0,
    cry: Number(trial.alarmed),
  });
  if (failed) {
    x.edit({ mistakes: min(12, s.mistakes + 1) });
    if (x.available)
      x.ctx.toast(
        'A quick retreat',
        second ? 'He slips back under the leaf.' : 'Burr backs away into the leaves.',
        2.17,
      );
    x.listen('paper', at);
  }
  if (!ready) {
    if (!x.watching && x.still > 0.32 && x.d(caterpillar) > 0.72) {
      x.act(
        spot,
        'Observe the crossing',
        () => {
          x.pause([26.941, 16.73, 0.11], { width: 2.67, elevation: 1.075, angle: face(bask, x.p), hold: 18.54 });
        },
        { range: 2.636, glow: 0.248, priority: -1.38 },
      );
    }
    if (!retreat && stay && x.still > 0.82 && x.cat && x.d(at) < 0.72) {
      x.aside(
        caterpillar,
        'Check on the crossing',
        [[second ? 'Burr’s brother' : 'Burr', 'I really would rather not have to walk under you.']],
        { range: 0.76, width: 0.289, elevation: 0.74 },
      );
    }
    return;
  }
  const words = [
    'Two little rows of feet reach the far side.',
    'The lizard keeps his head down until the last foot is on soft ground.',
    'The bark lifts the tiniest bit. Then a nose comes out.',
    'He watches the place the voice came from. The last foot reaches soft ground.',
    'He’s still watching the rat when the last pair of feet steps onto the earth.',
  ];
  const who = second ? 'Burr’s brother' : 'Burr';
  x.mark(
    caterpillar,
    'Meet him on the far bank',
    [
      words[tactic],
      [who, second ? 'I was much faster. Did you see?' : 'I’m going to tell him I did that by myself.'],
    ],
    {
      range: 1.327,
      width: 0.356,
      elevation: 0.469,
      angle: 1.774,
      glow: 0.186,
      set: second ? { second: tactic } : { first: tactic, direction: trial.direction },
    },
  );
  if (x.d(lizard) < 0.75 && x.d(at) > 1.57) x.told('safe', 'A rustle on the far side', 'He made it across.');
}
function burrow(x) {
  const { id, state: s } = x;
  const q = shift(far, -0.087, 0.178, 0.038);
  const first = crossingSpot(wormSide(s, false), 1),
    next = crossingSpot(wormSide(s, true), 1);
  if (id === 'after') {
    body(x, false, first, face(first, verge), { lift: 0.763, cry: 0.447 });
    x.mark(
      shift(first, 0, 0, 0.039),
      'Listen for an answer',
      [
        ['Burr', 'Oi! The ground here is lovely.'],
        'An answer comes back from the far side of the stone.',
        ['Burr', 'There. I knew he’d follow me. He never could let me get away with winning.'],
      ],
      { range: 1.019, width: 0.276, elevation: 0.41 },
    );
  } else if (id === 'dig') {
    const f = x.local.begin == null ? 0 : x.elapsed - x.local.begin;
    const ground = shift(far, -0.063, -0.054, 0.06);
    for (const [i, p] of [first, next].entries()) {
      const sink = smooth((f - 0.59 - i * 1.39) / 4.153);
      if (sink >= 1) continue;
      const at = arc(p, shift(far, 0.047 - i * 0.082, 0.014, -0.089), sink);
      body(x, i === 1, at, face(p, far), { speed: 0.491, pitch: sink * 0.91, ground: 0.029 });
    }
    if (x.local.begin == null || (f < 4.931 && !x.watching)) {
      x.act(
        ground,
        'Watch the ground give way',
        () => {
          x.local.begin = x.elapsed;
          x.pause(ground, { width: 0.571, elevation: 1.13, angle: -1.54, hold: 8.412 });
        },
        { range: 1.327, glow: 0.308 },
      );
    } else if (f > 4.931)
      x.mark(
        ground,
        'Watch the last horn disappear',
        [
          'Head first. The front feet vanish, then the pairs of yellow spots.',
          ['Pearl', 'A little wiggle of the horn. Then nothing.'],
          ['Pearl', 'I’ve been looking for them at the flowers.'],
        ],
        { range: 1.273, width: 0.591, elevation: 1.13, angle: -1.54, glow: 0.27 },
      );
  } else if (id === 'earth') {
    if (x.cat)
      x.aside(
        q,
        'Listen at the hole',
        ['Even my whiskers make the edge crumble. I’m going to need smaller feet.'],
        { range: 0.716, width: 0.431, elevation: 0.917 },
      );
    else
      x.mark(
        q,
        'Listen without disturbing the soil',
        [
          'A soft scraping from very close by. Another, a little farther down.',
          'Two animals in the patch I would have called empty.',
        ],
        { range: 0.46, width: 0.254, pic: shift(far, 0, 0, 0.041), elevation: 1.163 },
      );
  } else if (id === 'ink') {
    const h = x.pearl(lookout);
    x.mark(
      h,
      'Look at Pearl’s notes',
      [
        [
          'Pearl',
          'I’m going to put two down for this bed. With a circle round them for “alive, as far as I can tell.”',
        ],
        'What will you put under the flowers?',
        [
          'Pearl',
          'A question mark. It seems extravagant to give the whole bed a zero after going to all that trouble.',
        ],
        ['Pearl', 'Do you think my family could have been here all along?'],
      ],
      { range: 1.42, width: 0.391 },
    );
  } else if (id === 'home') {
    x.mark(
      lumen,
      'Tell Lumen about the empty bed',
      [
        ['Lumen', 'Of course they go underground. My mother used to say, “Sleep tight and mind your horn.”'],
        'What were you counting at the flowers, then?',
        ['Lumen', 'The ones who came back on wings. We looked for the twelve of them all summer.'],
        [
          'Lumen',
          'But in spring I did find a little brown case in the Rose Garden, beyond the booth with six sides. At the time I thought it was a seed.',
        ],
      ],
      { range: 1.671, reach: 1.33, sun: 0 },
    );
  }
}
export function crossing(x) {
  if (x.chapter < 12) return field(x);
  if (x.id === 'cross' || x.id === 'second') return escort(x);
  const pos = bank(indexOfBark(x.state));
  x.draw('slide', 'bark', pos, 0.023);
  if (['grounded', 'obstacle', 'return', 'detour'].includes(x.id)) return before(x);
  return burrow(x);
}

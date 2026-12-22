// Act V. One place gets our whole attention. A small body travels a
// long way under the leaves. A different animal climbs out of a case
// that's been waiting through the winter.
import {
  book,
  bookAngle,
  home,
  lumen,
  plot,
  offset,
  shift,
  arc,
  face,
  yaw,
  sin,
  cos,
  unit,
  smooth,
  max,
  min,
  PI,
} from './fieldguide-habitat.js';
import {
  intervene,
  bedNames,
  charge,
  departure,
  routeMid,
  hollow,
  branch,
  oldNest,
  meal,
  firstChoice,
} from './fieldguide-beds.js';
const page = shift(book, 0, 0, 0.069);
const pageView = { width: 0.585, angle: bookAngle, wide: true, elevation: 1.159, range: 1.241, glow: 0.413 };
const bloom = (b, i) => (i ? b.right : b.left);
const guess = (s) => max(0, s.guess - 1);
const subject = (x, at, heading, opts) => x.draw('Nine', 'hawker', at, heading, opts);
const small = (x, at, heading, opts) => x.draw('Little one', 'burr', at, heading, { scale: 0.736, ...opts });

function choice(x) {
  for (const site of [1, 2, 3]) {
    const b = plot(site);
    if (x.d(b.centre) > 4.158) continue;
    const at = shift(b.origin, 0, 0, 0.213);
    const subject = [
      'The primrose shakes in every gust. At the far end of the bed there’s a heap of last year’s leaves.',
      'Someone’s made a little tunnel here. A strip of old bark for a roof. I can’t see daylight at the other end.',
      'A streak of green. The bird is fiercely protective of this patch, even now.',
    ][site - 1];
    x.wager(
      at,
      'Look in on ' + bedNames[site - 1],
      'You',
      subject,
      [
        ['this', 'Take this patch.', 'Pearl will watch the other two.'],
        ['other', 'I want to see the others.'],
      ],
      (reply) => {
        if (reply === 'this')
          x.pass(
            ['I’m staying by ' + bedNames[site - 1] + '. There’s something very small rubbing against the stem.'],
            { site },
          );
      },
      {
        range: 1.72,
        width: 1.729,
        elevation: 0.718,
        angle: b.theta,
        pic: shift(b.centre, 0, 0, 0.164),
        glow: 0.336,
      },
    );
  }
}
function look(x, b) {
  const site = x.state.site;
  const start = departure(b),
    at = shift(start, 0, 0, 0.033),
    end = hollow(b);
  small(x, start, face(start, end), { lift: 0.571 + 0.171 * cos(2.117 * x.t), cry: 0.53 });
  if (x.id === 'inspect') {
    x.mark(
      end,
      'Feel the soil under the leaves',
      [
        'Loose and deep. It gives way when I press it, right down to the first joint.',
        'A little scraping answer comes from the primrose across the way.',
      ],
      { range: 0.787, width: 0.53, elevation: 0.768 },
    );
  } else if (x.id === 'nearby') {
    x.mark(
      at,
      'Say hello to the very last diner',
      [
        ['Little one', 'Have you seen any others?'],
        'A green one and a black one. They’ve gone down for a long sleep.',
        ['Little one', 'I’d like to do that too. But I keep coming back to the same leaf.'],
      ],
      { range: 0.819, width: 0.277, elevation: 0.32, angle: b.theta + 0.167, glow: 0.181 },
    );
  } else if (x.id === 'problem') {
    const point =
      site === 3
        ? shift(charge(b), 0, 0, 0.526)
        : site === 2
          ? shift(routeMid(b), 0, 0, 0.066)
          : offset(b.centre, b.theta, 0, 0.29, 0.042);
    const troubles = [
      [
        'One big leaf between here and the bed. The wind keeps getting underneath it.',
        ['Little one', 'There was a tunnel yesterday. I could see all the way through.'],
      ],
      [
        'The bark rests on the grass at this end. Little scratch marks on the underside.',
        'Something was holding it up. There’s the broken end of a hollow stem.',
      ],
      [
        'Every time Sorrel comes past at knee height, the little one races back to his leaf.',
        ['Sorrel', 'My red flowers. Both of them. Got it?'],
      ],
    ];
    x.mark(
      point,
      site === 1 ? 'Follow the loose leaf' : site === 2 ? 'Look inside the tunnel' : 'Catch the low pass',
      troubles[site - 1],
      { range: 1.049, width: site === 3 ? 0.844 : 0.757, elevation: 0.489, angle: b.theta + 0.23 },
    );
  } else intervene(x, b);
}

function lastWalk(x, b) {
  const start = departure(b),
    end = hollow(b),
    index = x.state.site,
    mid = routeMid(b);
  if (x.id === 'late') {
    const m = x.local,
      u = m.walk ?? 0;
    const corner = index === 3 ? 0.083 * sin(u * 2 * PI) : 0;
    const roof = offset(mid, b.theta, 0, corner, -0.007);
    const here = u < 0.5 ? arc(start, roof, u * 2) : arc(roof, end, u * 2 - 1);
    const next = u < 0.5 ? roof : end;
    const tooClose = x.d(here) < (x.cat ? 0.423 : 0.176) || (x.d(here) < 1.213 && x.noise > 0.63);
    const ready = u >= 1;
    const safe = x.d(mid) < 2.782 && !tooClose && x.clear(shift(here, 0, 0, 0.054));
    const turn = face(start, end) + corner * 2;
    if (safe) m.walk = unit(u + x.dt * (0.105 + 0.036 * cos(3.842 * x.elapsed)));
    small(x, here, u > 0.98 ? turn : face(here, next), {
      lift: ready ? 0.55 : !safe ? 0.78 : 0.096,
      speed: safe && !ready ? 0.78 : 0,
    });
    const chance = shift(here, 0, 0, 0.035);
    if (ready) {
      x.mark(
        chance,
        'Watch him go in',
        [
          ['Little one', 'It’s cold down here. It smells wonderful.'],
          'An orange point disappears. At the other end of the bed something bumps against my paw.',
        ],
        { range: 1.042, width: 0.327, elevation: 0.668, angle: b.theta - 0.21, glow: 0.217 },
      );
    } else if (tooClose && x.still > 0.28) {
      x.aside(chance, 'Listen to the little one', [['Little one', 'Would it be all right if I went past here?']], {
        range: 0.594,
        width: 0.287,
        elevation: 0.474,
        glow: 0.147,
      });
    } else if (!x.watching) {
      x.act(
        shift(mid, 0, 0, 0.043),
        'Follow the crossing',
        () => {
          x.pause(shift(mid, 0, 0, 0.061), { width: 1.982, elevation: 0.92, angle: b.theta, hold: 12.16 });
        },
        { range: 2.476, calm: 0.24 },
      );
    }
    return;
  }
  const coat = oldNest(b);
  if (x.id === 'skin') {
    const v = smooth(x.elapsed / 2.813);
    if (v < 1) small(x, shift(end, 0, 0, -0.147 * v), b.theta + 1.361, { pitch: v * 1.454, speed: 0.812 });
    if (v > 0.74)
      x.mark(
        end,
        'Listen through the ground',
        [
          'Two separate sounds. A faint scratching straight down, and a tap, tap, tap over by a dry twig.',
          'The tapping was going on before he got here.',
        ],
        { range: 0.737, width: 0.46, elevation: 0.584, glow: 0.168 },
      );
    return;
  }
  x.mark(
    shift(coat, 0, 0, 0.027),
    'Wait for the next tap',
    [
      'A case with no split in it. It jerks once, falls still, jerks again.',
      'A piece of last year’s oak leaf is stuck to it. Somebody’s been asleep here a long time.',
    ],
    { range: 0.82, width: 0.268, elevation: 0.622, angle: b.coat[3] + 1.213, glow: 0.162, sun: 1 },
  );
}
const wingView = (b, width = 0.431) => ({ width, angle: b.coat[3] - 2.432, elevation: 0.318 });
function perch(x, b, spread = 1) {
  const top = branch(b),
    flower = bloom(b, firstChoice(x.state));
  const angle = b.coat[3];
  const gaze = face(top, flower),
    lean = spread > 0.861 ? 0.186 : 0;
  const aim = yaw(angle, gaze, lean);
  subject(x, top, aim, {
    pitch: -1.273 + lean,
    turn: min(0.517, max(-0.517, sin(gaze - aim))),
    spread,
    rest: 1,
    grip: 1,
  });
}
function emergence(x, b) {
  const m = x.local,
    caseAt = oldNest(b),
    angle = b.coat[3],
    top = branch(b);
  const scene = arc(caseAt, top, 0.5),
    near = shift(caseAt, 0, 0, 0.024);
  const tap = max(0, sin(x.elapsed * 2.941)) ** 12;
  const waking = x.id === 'wake';
  const old = waking && m.open == null;
  const t = waking ? (old ? 0 : x.elapsed - m.open) : 10;
  const open = smooth((t - 0.47) / 1.711);
  x.draw('garden' + x.state.site + 'old', 'case', caseAt, angle, { open, roll: old ? 0.164 * tap : 0 });
  if (old) {
    if (tap > 0.94) x.listen('paper', caseAt);
    x.act(
      near,
      'Watch the case open',
      () => {
        m.open = x.elapsed;
        x.pause(scene, { width: 0.54, angle: angle + 1.486, elevation: 0.169, hold: 9.64 });
      },
      { range: 1.198, glow: 0.152 },
    );
    return;
  }
  if (t < 7.283) {
    const crawl = unit((t - 1.333) / 5.95),
      up = smooth((crawl - 0.238) / 0.762);
    const inch = smooth(crawl / 0.317);
    const mouth = offset(caseAt, angle, 0, 0.051, 0.024);
    const grip = offset(caseAt, angle, 0, 0.131, 0.039);
    const p = arc(arc(mouth, grip, inch), top, up, 0.006);
    const grow = smooth((t - 0.941) / 1.81);
    if (grow > 0) {
      p[2] += 0.0016 * sin(t * 16.4);
      subject(x, p, angle, {
        pitch: -1.273 * smooth((crawl - 0.131) / 0.281),
        rest: 1,
        grip: 1,
        spread: 0.028 + 0.113 * crawl,
        scale: 0.227 + 0.773 * grow,
      });
    }
    return;
  }
  if (waking) {
    perch(x, b, 0.141);
    x.mark(
      top,
      'Look at the damp wings',
      [
        'She hauls herself up with six hooked feet. There are two little crumpled fans on her back.',
        ['New moth', 'I knew I was supposed to get up here. I rather hoped I’d know what to do next.'],
      ],
      { range: 1.261, ...wingView(b, 0.289), glow: 0.172 },
    );
    return;
  }
  if (x.id === 'hold') {
    perch(x, b, 0.141);
    x.mark(
      top,
      'Listen at the twig',
      [
        'A tiny pulse at the root of each wing. The wrinkles come out a fraction at a time.',
        ['New moth', 'Do you think I’m going to be much wider?'],
      ],
      { range: 0.998, ...wingView(b, 0.204), glow: 0.168 },
    );
  } else if (x.id === 'room') {
    const calm = x.d(top) > 0.62 && x.d(top) < 2.789 && x.still > 0.36 && x.clear(top);
    const spread = unit((m.full ?? 0) + (calm ? x.dt * 0.132 : 0));
    m.full = spread;
    perch(x, b, 0.141 + 0.859 * smooth(spread));
    if (spread >= 1) {
      x.mark(
        top,
        'Compare her wings with the empty case',
        [
          'A white stripe runs the whole length of each wing. I can hardly see where she kept all of it.',
          ['New moth', 'That was a very long afternoon. How was yours?'],
        ],
        { range: 2.46, ...wingView(b), sun: 2 },
      );
    } else if (!x.watching && calm) {
      x.act(top, 'Sit with her', () => x.pause(top, { ...wingView(b, 0.369), hold: 9.31 }), { range: 2.769 });
    } else if (x.d(top) < 0.612) {
      x.aside(top, 'Check the wing tips', ['The tip brushes against my whiskers. Both wings stop moving.'], {
        range: 0.641,
        ...wingView(b, 0.315),
      });
    }
  } else {
    perch(x, b);
    x.mark(
      top,
      'Watch the antennae',
      [
        'They sweep the evening air. Her head follows. Then that long tongue unrolls a little way.',
        ['New moth', 'There are two smells. Is it all right if I like the one I’ve never tried?'],
        'Which way will she go first?',
      ],
      { range: 1.984, ...wingView(b, 0.341), set: { guess: 0 } },
    );
  }
}
function flight(x, b) {
  const s = x.state,
    m = x.local;
  if (x.id === 'forecastHome') {
    perch(x, b);
    for (const i of [0, 1]) {
      const at = meal(b, i);
      x.mark(
        at,
        'Wait for her at ' + (i ? 'the salvia' : 'the primrose'),
        ['A good view from here. I can see the empty case and the moth above it.'],
        {
          range: 0.813,
          width: 0.598,
          elevation: 0.464,
          angle: bloom(b, i)[3],
          glow: 0.263,
          set: { guess: i + 1 },
        },
      );
    }
    return;
  }
  const released = x.id === 'guest';
  const initial = firstChoice(s);
  if (m.start == null && !released) {
    const tooNear = (x.cat && x.d(meal(b, initial)) < 0.557) || x.d(meal(b, initial)) < 0.225;
    if (x.d(b.centre) < 3.47 && x.clear(branch(b)) && x.elapsed > 1.599) {
      m.hadToTurn = tooNear;
      m.start = x.elapsed;
      m.choice = tooNear ? 1 - initial : initial;
    }
  }
  const i = released ? max(0, s.firstFlight - 1) : (m.choice ?? initial);
  const at = meal(b, i),
    toward = bloom(b, i)[3] + PI;
  const t = released ? 10 : m.start == null ? 0 : x.elapsed - m.start;
  const u = unit(t / 5.972),
    lift = smooth(t / 0.988);
  const rise = arc(branch(b), offset(branch(b), b.coat[3], 0, -0.22, 0.24), lift);
  const path = smooth((u - 0.14) / 0.86);
  const p = arc(rise, at, path, 0.369, 0.256);
  const direction = yaw(yaw(b.coat[3], face(rise, at), lift), toward, smooth((path - 0.686) / 0.314));
  p[2] += 0.021 * sin(t * 8.03) * (1 - path) * lift;
  subject(x, p, direction, {
    pitch: -1.118 * (1 - lift),
    rest: 1 - lift,
    grip: 1 - lift,
    speed: sin(PI * path),
    drink: smooth((path - 0.914) / 0.086),
    lean: 0.311 * lift * sin(path * PI),
  });
  if (released) {
    x.mark(
      at,
      'Ask where she’s come from',
      [
        ['New moth', 'The summer desk. There was a pencil so big I had to walk round the end of it.'],
        'Were you one of the twelve?',
        [
          'New moth',
          'Nine. They gave me a drop of green ink. I sneezed on my dot and it ran all the way down into Ten.',
        ],
        'I’ve seen your name.',
        ['Nine', 'Then you know Lumen. Can we find Lumen?'],
      ],
      { range: 1.511, width: 0.389, elevation: 0.39, angle: toward - 1.621, glow: 0.211 },
    );
  } else if (u === 1) {
    x.mark(
      at,
      'Watch her first drink',
      [
        m.hadToTurn
          ? 'She swerved when she saw me. I was standing in the way of the flower she wanted.'
          : guess(s) === i
            ? 'One little flight, straight to my flower.'
            : 'She flies right past my flower and drinks at the other one.',
        ['New moth', 'It tastes like it smells. I didn’t think that could happen.'],
      ],
      { range: 2.217, width: 0.421, elevation: 0.241, angle: toward - 1.493, set: { firstFlight: i + 1 } },
    );
  }
}
function family(x) {
  const at = shift(lumen, 0.317, -0.151, -0.028);
  const t = smooth((x.elapsed - 0.823) / 1.92);
  const p = arc(shift(at, 0.27, 0.33, 0.128), at, t);
  subject(x, p, face(p, lumen), { land: 0.1 });
  x.mark(
    lumen,
    'Make the introduction',
    [
      ['Lumen', 'That’s the little one who sneezed.'],
      ['Nine', 'That’s the one with the handkerchief.'],
      ['Lumen', 'A year I’ve waited to cross that name off.'],
      ['Nine', 'Please don’t. I’ve had such a time getting it in there.'],
      ['Lumen', 'Oh, my dear. I was keeping a different list.'],
      'One home. Eleven we still don’t know about.',
      ['Nine', 'You can put me down for the next watch. I’d like the early shift.'],
      ['Lumen', 'I’ll have your handkerchief ready. Pearl’s waiting for both of you at the gate.'],
    ],
    {
      range: 1.71,
      reach: 1.423,
      sun: 4,
      width: 0.962,
      elevation: 0.199,
      angle: PI,
      pic: shift(lumen, 0.146, -0.061),
    },
  );
}
const captions = [
  'We drew the loose soil and a few leaves. Anyone who has a garden can recognise them.',
  'We left a white margin all around the picture. A whole stretch of the world where nobody will think to look.',
  'We drew the morning table. Nine says she’ll meet the others there when they come out.',
];
function sign(x) {
  const s = x.state;
  x.pearl(home);
  if (x.id === 'final') {
    x.mark(
      page,
      'See the finished picture',
      [
        ['Pearl', 'I asked Nine to pick a title. She had a fairly strong opinion.'],
        '“Two!”',
        ['Pearl', 'She says we can count higher when we know how.'],
        ['Pearl', captions[max(0, s.word - 1)]],
        'No addresses.',
        ['Pearl', 'No addresses. She says I can add a signature, if it’s mine. You get the other one.'],
      ],
      pageView,
    );
  } else if (x.id === 'print') {
    const at = offset(page, bookAngle, 0.153, 0.087);
    x.act(
      at,
      x.cat ? 'Press an inked paw to the page' : 'Press a little hand to the page',
      () => {
        x.listen('paper', at);
        x.pass(
          [
            x.cat
              ? 'One green paw print. A good deal of green cat.'
              : 'Four little green fingers on the page. More ink on the tip of my nose.',
            ['Pearl', 'Mind your tail.'],
          ],
          { print: x.cat ? 1 : 2 },
          { sun: 5 },
        );
      },
      { ...pageView, range: 0.898, pic: page, glow: 0.147 },
    );
  } else {
    x.mark(
      page,
      'Open our field guide',
      [
        ['Pearl', 'We’ll have to tell Gran that her bird came apart.'],
        'I thought that was what the drawing was for.',
        ['Pearl', 'She can’t see the drawings any more. I tell her what I drew.'],
        'What are you going to tell her?',
        [
          'Pearl',
          'That I spent the summer drawing a cat. And every time I looked up from the page I had to start again.',
        ],
      ],
      pageView,
    );
  }
}
export function signature(x) {
  const b = plot(x.state.site || 1);
  if (x.id === 'plot') return choice(x);
  if (x.chapter === 20 || x.id === 'fix' || x.id === 'secure') return look(x, b);
  if (x.chapter === 21) return lastWalk(x, b);
  if (x.chapter === 22) return emergence(x, b);
  if (x.id === 'family') return family(x);
  if (x.chapter === 23) return flight(x, b);
  return sign(x);
}

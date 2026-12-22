// A resting family will settle at any of the three sheltered places below
// the wall. Six little footprints are a better record than a passing glance.
import { at, clamp } from './shore-art.js';
import { sand } from './shore-coast.js';
import { family } from './shore-plovers.js';
import { hides, reeds } from './shore-reeds.js';
import { view } from './shore-company.js';
const { hypot, cos, sin, max, min, PI, atan2 } = Math;
const mix = (a, b, k) => a + (b - a) * k;
const ease = (k) => clamp(k) * clamp(k) * (3 - 2 * clamp(k));
const arrival = () => view([83.672, 3.263, 26.122], [91.711, 1.393, 26.181], 43);
const complete = (s) => s.brood >= 3;
function sandLevel(a, x, z) {
  const y = sand(x, z);
  return max(a.level.value - 0.022, y);
}
function birdPoint(a, j) {
  const [x, z] = hides[j];
  let v = z;
  while (sand(x, v) < a.level.value + 0.012 && v < z + 0.61) v += 0.088;
  return [x, sandLevel(a, x, v), v];
}
function landing(a, q, j) {
  const [x, y, z] = birdPoint(a, j);
  q.x = x;
  q.y = y;
  q.z = z;
  q.stop = j;
  q.angle = [0.491, -1.166, 1.643][j];
  q.flight = null;
  q.fear = 0;
  q.gather = 0;
  q.drift = 0;
}
function babies(a, q, t) {
  const spread = q.gather;
  return [-1, 1].map((k, j) => {
    const v = j && a.s.brood === 3 ? spread * (0.5 + 0.5 * cos(t * 0.68)) : spread;
    const s = k * (0.084 + v * (0.433 + 0.044 * sin(t * 3.681 + j)));
    const e = -0.069 + v * (j ? 0.227 * cos(t * 0.774) : -0.198 * sin(t * 1.053));
    const x = q.x + s * cos(q.angle) + e * sin(q.angle);
    const z = q.z - s * sin(q.angle) + e * cos(q.angle);
    const h = sandLevel(a, x, z);
    const y = max(h, min(h + 0.022, q.y));
    const theta = q.angle + k * (0.12 + v * (1.181 + 0.949 * cos(t * 0.637 + j * PI)));
    return {
      p: [x, y, z],
      angle: theta,
      stride: q.drift + v * 0.197 * t,
      speed: max(v * 0.747, q.activity),
      visible: v,
    };
  });
}
function shadeOn(a, q, kind = null) {
  const { x, y, z, angle } = q;
  const dx = a.x - x,
    dz = a.z - z;
  const eye = atan2(dx, dz);
  const side = Math.sign(sin(eye - angle)) || 1;
  const broad = kind === 'wide' || q.gather > 0.314;
  const direction = broad
    ? [0.866, -0.934, 1.247][q.stop]
    : kind === 'feet'
      ? q.angle + PI + 0.186
      : kind === 'shadow'
        ? q.angle + 0.359
        : q.angle + side * 1.211;
  const d = broad ? 1.871 : kind === 'feet' ? 0.764 : 0.979;
  const X = x + d * sin(direction),
    Z = z + d * cos(direction);
  const H = kind === 'feet' ? y + 0.075 : kind === 'shadow' ? y + 1.548 : broad ? y + 0.689 : y + 0.353;
  return view(
    [X, max(H, sand(X, Z) + 0.054), Z],
    [x, y + (kind === 'feet' ? 0.073 : kind === 'shadow' ? 0.272 : 0.235), z],
    kind === 'feet' ? 22 : broad ? 43 : 42,
  );
}
function guess(a, q) {
  const { s } = a;
  if (s.brood !== 0) return;
  a.ask(
    'Gilly',
    'Tuck will ask how many birds. I’d like to be able to write it down before we count.',
    [
      ['one', 'One. I’ve seen birds with more unusual habits.'],
      ['two', 'Two. You’ve counted one of the pairs twice.'],
      ['three', 'Three. One large bird with two little ones.'],
    ],
    (id) => {
      s.wager = id;
      s.brood = 1;
      a.save();
      q.quiet = 0;
      const reply = {
        one: 'One bird with six legs would save a lot of time if they all went in the same direction.',
        two: 'I did keep looking away. I couldn’t look straight at her. She knew I was looking.',
        three: 'That was what I hoped, too. Which is why I went back three times.',
      }[id];
      a.say([
        ['Gilly', reply],
        ['Gilly', 'When I was away up on the bank, sitting very still, she used to stand up and stretch.'],
        [
          'Gilly',
          'We ought to turn our backs. If you take the left half I’ll take the right. Between us we can look away with both eyes.',
        ],
      ]);
    },
  );
}
function finish(a, q) {
  const { s } = a;
  const wide = () => shadeOn(a, q, 'wide');
  if (complete(s))
    return a.say([
      [
        'Gilly',
        'I can tell them apart now. One’s got a darker head. They’re always as far away from their breakfast as they can get.',
        wide,
      ],
    ]);
  a.say(
    [
      [
        'The little beach',
        'Two tiny birds walk out from under two wings. Their legs look longer than they are.',
        wide,
      ],
      [
        'Gilly',
        s.wager === 'three'
          ? 'Just as you said. It took her long enough to get up.'
          : 'Three. I’m awfully glad it wasn’t one.',
        wide,
      ],
      ['You', 'Should we give them names?'],
      ['Gilly', 'The little dark one is already called Home. The other one’s called Away.'],
      ['You', 'When did you decide that?'],
      [
        'Gilly',
        'When I was at home, mostly. I used to think up places to go and name everything there. It made the day go by.',
      ],
    ],
    () =>
      a.ask(
        'Gilly',
        'Do you know what I called myself?',
        [
          ['home', 'Home. You had a lot of practice.'],
          ['away', 'Away. As far as you could go.'],
          ['still', 'Gilly. You were always Gilly.'],
        ],
        (id) => {
          s.outside = id;
          s.brood = 3;
          a.mark('Gilly');
          const words =
            id === 'still'
              ? 'Exactly right. That meant I could come and go as I liked.'
              : 'Gilly. That meant I could come and go as I liked.';
          a.say([
            ['Gilly', words],
            ['Gilly', 'Do you suppose they both go under the same wing every time?'],
            ['You', 'Which way would you like it to be?'],
            ['Gilly', 'I’d like it to change. But if I put that in the book I won’t be able to find out.'],
            ['The little beach', 'The dark one goes under the left wing. Gilly gets the pencil out again.', wide],
          ]);
        },
      ),
  );
}
function look(a, q) {
  const { s } = a;
  if (!a.walking('Gilly')) {
    return a.say([
      ['The little beach', 'The bird turns her head to keep one black eye on you.', () => shadeOn(a, q)],
    ]);
  }
  if (s.brood >= 2) return finish(a, q);
  if (s.brood === 1) {
    const clear = a.y - q.y > 0.964 || hypot(a.x - q.x, a.z - q.z) >= 3.26;
    if (clear) {
      s.brood = 2;
      a.save();
      return a.say([
        [
          'The little beach',
          'Gilly sits down with her back to the bird. A very small sound comes from inside the feathers.',
          () => shadeOn(a, q, 'wide'),
        ],
      ]);
    }
    return a.say([
      [
        'Gilly',
        'I can see her looking at us. I suppose she’s waiting till she can count our legs.',
        () => shadeOn(a, q),
      ],
    ]);
  }
  if (s.bird & 1 && s.bird & 6) return guess(a, q);
  const d = hypot(a.x - q.x, a.z - q.z);
  const high = a.y - q.y > 0.988;
  const low = !high && a.p.form === 'rat' && d < 2.826;
  const bit = low ? 1 : high ? 4 : 2;
  const old = !!(s.bird & bit);
  s.bird |= bit;
  a.save();
  const eye = () => shadeOn(a, q, low ? 'feet' : high ? 'shadow' : null);
  const label = low ? 'From the sand' : high ? 'From the wall' : 'On the beach';
  const notes = low
    ? [
        'Two tall legs with a blue ring on one of them. In between there are four shorter legs, all walking on the spot.',
        'I saw that from the cart, too. And I’m quite sure I didn’t see any of the little ones twice.',
      ]
    : high
      ? [
          'From the rail there’s only one bird. It spreads out under the wings as if somebody has packed a lunch on either side.',
          'For a long time I thought she was sitting on a rock. But she got up and took the rock with her.',
        ]
      : [
          'A small movement runs down the left wing. A moment later, a second movement runs down the right one.',
          'I once spent a whole morning sneezing under the bedclothes. It looked just like that.',
        ];
  const more =
    old && (s.bird & 1) === 0
      ? [
          [
            'Gilly',
            'I was quite low down when I saw the feet. I think if I were a little smaller I could still fit under that cart.',
          ],
        ]
      : old
        ? [['Gilly', 'I’m going to stand up and count the rest of her.']]
        : [];
  a.say([[label, notes[0], eye], ['Gilly', notes[1], eye], ...more], () => {
    if (s.bird & 1 && s.bird & 6) guess(a, q);
  });
}
function next(a, q) {
  const { s } = a;
  let j = (q.stop + 1) % 3;
  if (hypot(a.x - hides[j][0], a.z - hides[j][1]) < 2.339) j = (j + 1) % 3;
  const [x, , z] = birdPoint(a, j);
  q.flight = { from: [q.x, q.z], to: [x, z], duration: hypot(q.x - x, q.z - z) / 1.822, time: 0, j };
  s.roost = j;
  q.quiet = 0;
  q.fear = 0;
}
function steps(a, q, dt, t) {
  const { s } = a;
  let d = hypot(a.x - q.x, a.z - q.z);
  const near = d < 4.171 && a.y - q.y < 0.734;
  const startled =
    near &&
    (d < 0.876 || (a.p.speed > 1.45 && d < 3.741) || (d < 1.614 && a.p.speed > 0.684 && a.p.form === 'cat'));
  if (!a.talking()) {
    if (!q.flight) {
      q.fear = clamp(q.fear + dt * (startled ? 4.793 : -1.979));
      if (q.fear > 0.914) next(a, q);
    }
    if (q.flight) {
      const f = q.flight;
      f.time += dt;
      const k = clamp(f.time / f.duration);
      const dx = f.to[0] - f.from[0],
        dz = f.to[1] - f.from[1];
      q.angle = atan2(dx, dz);
      q.x = f.from[0] + dx * k;
      q.z = f.from[1] + dz * k;
      q.activity = 1;
      q.drift += dt * 1.822;
      if (k >= 1) landing(a, q, f.j);
    } else q.activity = max(0, q.activity - dt * 4.698);
    if (!q.flight && s.brood === 1 && a.walking('Gilly')) {
      const still = a.p.speed < 0.07 && a.p.onGround;
      const clear = a.y - q.y > 0.964 || d >= 3.26;
      q.quiet = still && clear && d < 7.137 ? q.quiet + dt : 0;
      if (q.quiet > 2.711) {
        s.brood = 2;
        a.save();
      }
    }
  }
  if (!q.flight) {
    const [, , z] = birdPoint(a, q.stop);
    q.z = mix(q.z, z, clamp(dt * 0.611));
  }
  q.y = sandLevel(a, q.x, q.z);
  const up = s.brood >= 2 && !q.flight && q.fear < 0.301;
  q.gather = clamp(q.gather + (up ? 1.031 : -3.917) * dt);
}
function placate(a, q, g) {
  // When the plover changes her mind Gilly follows far enough to see
  // her feet. Keep the kitten out of the sand immediately under the bird.
  const d = hypot(a.x - q.x, a.z - q.z),
    seat = hypot(g.x - q.x, g.z - q.z);
  if (d > 6.363 || seat > 6.121 || !g.nearby(4.629) || q.flight) {
    if (g.key === 'birdside') g.fixed = false;
    return false;
  }
  if (g.key === 'birdside') {
    g.fixed = true;
    g.face = { x: 1200 + q.x, y: q.y, z: q.z };
    return true;
  }
  if (!g.nearby(2.673) || seat < 0.921) return false;
  g.fixed = true;
  g.tailing = false;
  g.place('birdside', [g.x, g.z, g.y, atan2(q.x - g.x, q.z - g.z)]);
  return true;
}
function talk(a) {
  const { s } = a;
  if (s.brood === 1)
    return a.say([
      ['Gilly', 'I’m very good at being quiet. I can watch a bird all day if I have the right book.'],
    ]);
  if (s.brood >= 2)
    return a.say([
      [
        'Gilly',
        'I’m going back to the little beach tomorrow. I think she knows more about watching us than I do about watching her.',
      ],
    ]);
  a.say([
    [
      'Gilly',
      'Down between the Tea Garden and the water, Tuck found two sets of tracks. I counted three pairs of feet.',
    ],
    ['You', 'Three pairs would be quite a lot.'],
    ['Gilly', 'It is. Particularly if they’re all attached to one bird.'],
  ]);
}
export function birdwatch(a) {
  reeds(a);
  const g = at(0, 0, 0, 0, a.live),
    brood = family(g);
  const q = {
    x: 0,
    y: 0,
    z: 0,
    stop: 0,
    angle: 0,
    activity: 0,
    quiet: 0,
    drift: 0,
    flight: null,
    gather: 0,
    fear: 0,
  };
  const bird = a.action(
    0,
    0,
    0,
    () => {
      if (q.flight || q.fear > 0.362 || a.p.speed > 0.41) return '';
      const d = hypot(a.x - q.x, a.z - q.z);
      if (!a.walking('Gilly')) return d < 3.044 ? 'Watch the bird' : '';
      if (a.s.brood >= 2) return 'Watch the little family';
      if (a.s.brood === 1) return 'Wait with Gilly';
      return d < 4.362 ? 'Watch with Gilly' : '';
    },
    () => look(a, q),
    { radius: 6.564, free: true, quiet: true, priority: -0.26, above: 2.293, below: 1.187 },
  );
  a.on((dt, t, reset) => {
    if (reset) {
      landing(a, q, a.s.roost);
      q.quiet = 0;
      if (a.s.brood >= 2) q.gather = 1;
    }
    if (!reset && hypot(a.x - 92, a.z - 26) > 24.681) return;
    steps(a, q, dt, t);
    bird.priority = a.walking('Gilly') && a.y < 2.5 ? 1.939 : -0.261;
    bird.x = q.x;
    bird.z = q.z;
    bird.y = q.y + 0.284;
    const open = q.gather > 0.671 ? 1 - 0.926 * ease((q.gather - 0.671) * 3.04) : ease(q.gather * 1.536);
    brood.pose(t, [q.x, q.y, q.z], q.angle, q.drift, max(q.fear, q.activity), babies(a, q, t), open);
  });
  a.walks.Gilly = {
    invite: (done, old) =>
      done
        ? 'Come and have another look at the little ones?'
        : old
          ? 'Back to the birds?'
          : 'How many feet would you say a bird has?',
    reply: (done, old) => (done || old ? 'Let’s go down to the beach.' : 'Depends on the bird. Show me.'),
    begin: (done, old) => {
      if (!old)
        return a.say([
          ['Gilly', 'I saw one with six, on the little beach below the Tea Garden. Nobody believes me.', arrival],
          ['You', 'Would I recognise her?'],
          [
            'Gilly',
            'White throat, black eye, blue ring. Once she saw me running and was off all the way down the strand.',
          ],
        ]);
      talk(a);
    },
    now: () => (a.s.brood ? 'Where did I put that pencil?' : 'It’s the toes that worry me.'),
    question: () => 'What did you see?',
    talk: () => talk(a),
    here: () => {
      const d = hypot(a.x - q.x, a.z - q.z);
      if (complete(a.s) || q.flight || d > 4.362) return false;
      look(a, q);
      return true;
    },
    place: (r) => placate(a, q, r),
  };
}

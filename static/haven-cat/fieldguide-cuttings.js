// Act II. The hole left in a leaf is more reliable evidence than the
// number of leaves missing. Follow the cutter and meet two other diners.
import { smooth, unit } from './fieldguide-studio.js';
import {
  lumen,
  rosebushes,
  reeds,
  young,
  lunch,
  bench,
  far,
  verge,
  leafOf,
  entrance,
  offset,
  arc,
  shift,
  face,
  range,
  yaw,
  PI,
  max,
  cos,
  sin,
} from './fieldguide-habitat.js';

const cut = leafOf(rosebushes[0]),
  bite = leafOf(rosebushes[1]);
const firstStop = [25.347, 8.296, 0.971];
const dark = [27.665, 8.93, 0.011];
const kitchen = shift(bench, -0.87, 0.311, -0.641);
const plantIndex = (state) => (state.seed >> 3) & 1;
const destination = (state) => (state.seed >> 5) % 3;
const held = (state, i) => !!(state.proof & (1 << i));
const beeModel = (x, p, yaw, params) => x.draw('Leafcutter', 'bee', p, yaw, params);
const close = (point) => shift(point, 0, 0, 0.022);
function compare(x, i, words, both) {
  if (held(x.state, i)) return x.say(words);
  if (x.state.proof & ~(1 << i)) x.pass([...words, ...both]);
  else x.say(words, () => x.edit({ proof: x.state.proof | (1 << i) }));
}
function summer(x) {
  if (x.id === 'ask') {
    x.mark(
      lumen,
      'Ask about the twelve empty spaces',
      [
        [
          'Lumen',
          'Those are the summer children. I used to give them each a dot in the book when they first ate a whole leaf.',
        ],
        'When did you last see them?',
        [
          'Lumen',
          'The day they set out from the roses. Each went a different way. We thought they would come back with wings.',
        ],
        [
          'Lumen',
          'There are a few fresh holes in the roses outside Aumann. I know how silly this sounds. I’ve been calling their names into the holes.',
        ],
      ],
      { range: 1.667, reach: 1.46, glow: 0.286 },
    );
    return;
  }
  if (x.id === 'edges') {
    for (const [i, leaf] of [cut, bite].entries()) {
      const again = held(x.state, i);
      x.act(
        leaf,
        again ? 'Look at this leaf again' : 'Study the edge of a rose leaf',
        () =>
          compare(
            x,
            i,
            [
              i
                ? 'Ragged little bites, one on top of the other. There are crumbs below.'
                : 'Two smooth scoops. I could use one for the edge of a coin.',
            ],
            [
              ['Pearl', 'One creature could have two ways of eating. Look at your teeth.'],
              'Fair. We can wait by the round cuts.',
            ],
          ),
        { range: 0.822, width: 0.314, angle: rosebushes[i][3], elevation: 1.069, glow: 0.157 },
      );
    }
    return;
  }
  const cycle = x.elapsed % 7.41;
  const stop = smooth(cycle / 1.28) * (1 - smooth((cycle - 4.49) / 1.461));
  const mouth = offset(cut, rosebushes[0][3], -0.047, 0.011, 0.042);
  const near = x.d(cut);
  const danger = near < 0.203 || (near < 1.017 && x.noise > 0.48);
  x.local.scare = unit((x.local.scare ?? 0) + x.dt * (danger ? 3.4 : -1.35));
  const hover = max(1 - stop, x.local.scare);
  const point = arc(mouth, shift(mouth, 0.335, 0.126, 0.434), hover, 0.181, 0.145);
  const clip = sin(x.t * 5.29);
  beeModel(x, point, 1.352 + 0.31 * clip, {
    land: 1 - hover,
    cargo: cycle > 3.04,
    speed: hover,
    drink: 1 - hover,
  });
  if (hover < 0.13) x.listen('paper', point);
  if (hover < 0.002 && cycle > 3.063) {
    x.mark(
      point,
      'Watch the cut',
      [
        'Four feet gripping a leaf. Two jaws like a pair of shears.',
        ['Pearl', 'She’s put the cutting under her belly!'],
        'A bee. What does she do with the pieces?',
      ],
      { width: 0.189, angle: 2.578, elevation: 0.461, range: 1.214, glow: 0.107, calm: 0.187 },
    );
  }
}
// A full out-and-back flight. If the player runs past the rose, the bee
// still crosses the clearing on her next trip. The hourglass is her load.
export function delivery(x, end, kind = 'out') {
  const socket = entrance(end),
    m = x.local;
  const high = shift(socket, 0.018, -0.043, 0.247);
  const tip = shift(cut, -0.041, 0, 0.051);
  const t = x.clock % 15.93;
  const outward = kind === 'out' || kind === 'wait';
  const time = outward ? x.elapsed % 15.93 : t;
  const loaded = time < 9.851;
  const journey = smooth((time - 0.874) / 6.473) * (1 - smooth((time - 10.65) / 4.724));
  const second = journey > 0.55;
  const bay = second ? firstStop : tip,
    next = second ? high : firstStop;
  const travel = second ? (journey - 0.55) / 0.45 : journey / 0.55;
  const lift = smooth((time - 7.19) / 1.223) * (1 - smooth((time - 10.373) / 0.68));
  const busy = x.d(socket) < 0.479 || (x.d(socket) < 1.35 && x.noise > 0.341);
  m.loops = unit((m.loops || 0) + x.dt * (busy ? 2.304 : -1.49));
  const land = lift * (1 - m.loops);
  const fly = arc(bay, next, travel, 0.266, 0.318);
  const bed = shift(socket, -0.003, 0, 0.023);
  const point = arc(fly, bed, land, 0.04);
  point[0] += sin(x.t * 6.22) * 0.054 * (1 - land);
  point[1] += 0.043 * cos(x.t * 6.22) * (1 - land);
  point[2] += 0.038 * sin(x.t * 9.32) * (1 - land);
  const facing = face(bay, next) + (loaded ? 0 : PI);
  const heading = yaw(facing, end[3] + PI, land);
  beeModel(x, point, heading, {
    cargo: loaded,
    scale: 1.22,
    land,
    drink: land,
    pitch: land * 0.65,
    speed: 1 - land,
  });
  if (land > 0.9 && loaded) x.listen('paper', point);
  return { point, socket, land, loaded, journey, time };
}
function nest(x) {
  const s = x.state,
    index = destination(s),
    plant = reeds[index];
  const socket = entrance(plant);
  if (x.id === 'defend') {
    const q = x.pearl(shift(plant, 0.24, 0.21, 0.418));
    x.wager(
      q,
      'Hear Pearl’s objection',
      'Pearl',
      'They’re going to clear away the dead stalks. I can put my silk across the bundle. What about the others?',
      [
        ['one', 'Keep the stem we saw her use.'],
        ['all', 'Leave them all. We watched for one flight.'],
      ],
      (answer) =>
        x.pass(
          [
            [
              'Pearl',
              answer === 'one'
                ? 'All right. I’m camping here until the others have had a chance to come home.'
                : 'I nearly said the others were empty. I wouldn’t have seen this one if you hadn’t made me wait.',
            ],
            'A mouthful of rose leaf made a room for a bee. Lumen’s children ate theirs.',
            ['Pearl', 'And left crumbs.'],
          ],
          { defend: answer === 'all' ? 2 : 1 },
        ),
      { range: 1.281, width: 0.483 },
    );
    return;
  }
  if (x.id === 'leaf') {
    x.mark(
      bite,
      'Smell the crumbs',
      [
        'It smells of the roses. And something greener, like a leaf crushed between fingers.',
        'I can hear it being crushed right now.',
      ],
      { range: 0.83, width: 0.286, elevation: 1.124, angle: rosebushes[1][3] },
    );
    return;
  }
  const flight = delivery(x, plant, x.id === 'wait' ? 'wait' : 'out');
  const { point, land, loaded, journey } = flight;
  if (x.id === 'disc') {
    if (journey > 0.345 && journey < 0.985 && loaded) {
      x.mark(
        point,
        'Follow the green disc',
        [
          'The leaf is nearly as wide as she is. She flies low, like a heavily laden aeroplane.',
          'She keeps making for those dry stalks.',
        ],
        {
          range: 2.435,
          glow: 0.135,
          reach: 1.72,
          width: 0.207,
          angle: face(point, cut) + 0.716,
          elevation: 0.018,
        },
      );
    }
    return;
  }
  if (x.id === 'reeds' || !s.guess) {
    for (const [i, stem] of reeds.entries()) {
      const tube = entrance(stem);
      x.act(
        tube,
        'Settle by the cut stems',
        () => {
          const fields = { guess: i + 1 };
          if (x.id === 'reeds') x.pass([], fields);
          else {
            x.edit(fields);
            x.local.commit = x.elapsed;
          }
        },
        { range: 1.06, glow: 0.123, calm: 0.13 },
      );
    }
    return;
  }
  const chosen = entrance(reeds[s.guess - 1]);
  if (x.d(chosen) > 1.744) {
    x.local.arrived = false;
    x.edit({ guess: 0 });
    return;
  }
  const since = x.elapsed - (x.local.commit || 0);
  if (s.guess === index + 1 && since > 4.91 && x.d(socket) < 0.479 && !x.local.arrived) {
    x.aside(
      socket,
      'Look down the stalk',
      ['Her shadow keeps circling over the mouth of the reed. The same place I keep putting my nose.'],
      { range: 0.49, width: 0.264, angle: plant[3] - 0.24, elevation: 0.714, glow: 0.137 },
    );
  }
  if (since > 0.6 && land > 0.91 && loaded && x.d(chosen) < 1.524) {
    if (s.guess === index + 1 && x.clear(point)) {
      x.local.arrived = true;
      if (!x.watching) x.pause(point, { width: 0.211, elevation: 0.573, angle: plant[3] + 0.664, hold: 3 });
    } else if (x.available && x.still > 0.14) {
      x.miss(
        [
          'A glint of green goes right past this stem.',
          ['Pearl', 'I’ve stopped breathing. I wonder if that was necessary.'],
        ],
        { guess: 0 },
      );
    }
  }
  if (x.local.arrived) {
    x.mark(
      socket,
      'Study the lining',
      [
        'She tucks the leaf around the inside of the hollow stem. There’s a whole roll of them in there.',
        ['Pearl', 'I was going to have that carted away. It looked dead.'],
      ],
      { range: 1.661, width: 0.235, angle: plant[3] - 0.656, elevation: 0.701, glow: 0.109 },
    );
  }
}
function sound(x) {
  const stem = young[plantIndex(x.state)],
    angle = stem[3] + PI * 0.5;
  const tip = offset(stem, stem[3], 0.022, 0.186, 0.001);
  const noisy = x.cat && x.d(tip) < 0.712 && x.noise > 0.18;
  const moving = max(0, sin(x.elapsed * 2.601)) * (noisy ? 0.051 : 1);
  const chew = moving > 0.56;
  if (chew) x.listen('paper', tip);
  const elevated = x.id === 'burr' || x.id === 'face';
  const y = shift(tip, 0, 0, 0.001);
  x.draw('Burr', 'burr', y, angle, {
    drink: moving,
    lift: elevated ? 0.84 : 0,
    turn: 0.211 * sin(x.t * 2.13),
    ground: 0.021,
  });
  if (x.id === 'sound') {
    for (const plant of young) {
      const at = offset(plant, plant[3], 0, 0.106, 0.073);
      const correct = plant === stem;
      x.act(
        at,
        'Part the lower leaves',
        () => {
          if (correct && x.still > 0.196 && !noisy) {
            x.pass([
              'There. The leaf goes up and down in little jerks. There’s a bright green body behind it.',
              ['Pearl', 'I can see a horn. Auntie taught us never to approach anything by the sharp end.'],
            ]);
          } else
            x.say([
              correct
                ? 'The chewing stops as soon as I touch the stem.'
                : 'A very fine leaf. I can still hear chewing.',
            ]);
        },
        { range: 0.688, width: 0.358, elevation: 0.614, angle: plant[3] - 0.246, pic: correct ? close(y) : at },
      );
    }
  } else if (x.id === 'face') {
    const front = offset(y, angle, 0, 0.081, 0.034),
      back = offset(y, angle, 0, -0.079, 0.037);
    const jaw = range(x.p, front) < range(x.p, back);
    x.act(
      jaw ? front : back,
      jaw ? 'Offer a whisker' : 'Greet the point',
      () => {
        if (jaw)
          x.pass([['Burr', 'I’m eating that.'], 'That’s my whisker.', ['Burr', 'Then you can have it back.']]);
        else x.miss(['The point wags. The chewing goes on at the other end.']);
      },
      {
        range: 0.603,
        glow: 0.095,
        width: 0.241,
        angle: angle + (jaw ? 0.634 : 2.391),
        pic: close(y),
        elevation: 0.32,
      },
    );
  } else if (x.id === 'burr') {
    if (x.cat)
      x.aside(
        close(y),
        'Lean over the leaf',
        ['I can see my whole face reflected in the curve of that leaf. So can he.'],
        { range: 0.66, width: 0.32, angle: stem[3] },
      );
    else
      x.mark(
        close(y),
        'Ask about the other diners',
        [
          [
            'Burr',
            'I was the last to come out. Everyone else got a head start. I hardly know which ones are mine.',
          ],
          'Who else eats here?',
          [
            'Burr',
            'One with a black coat. Listen. He chews three times, stops for a little think, then carries on.',
          ],
          ['Pearl', 'Burr, do you remember what was here last summer?'],
          ['Burr', 'I didn’t have a last summer.'],
        ],
        { range: 0.646, width: 0.256, angle: stem[3] + 0.563, elevation: 0.27 },
      );
  } else if (x.id === 'track') {
    const route = [
      shift(stem, 0.24, -0.47),
      [24.57, 10.15, 0.023],
      [25.21, 9.681, 0.023],
      [25.804, 9.286, 0.023],
      [26.03, 8.867, 0.023],
    ];
    for (const [i, p] of route.entries()) x.draw('walk' + i, 'frass', p, i * 0.36);
    const where = route.at(-1);
    x.mark(
      where,
      'Look behind the bench',
      ['A dark line of pellets leads around to the back. There’s a rustle and a long thoughtful pause.'],
      { range: 0.914, width: 0.273, elevation: 0.941, glow: 0.138 },
    );
  }
}
function dining(x) {
  const s = x.state;
  const feeding = [
    offset(lunch[0], 1.917, 0, 0.135, 0.003),
    offset(lunch[1], -2.061, 0, 0.16, 0.003),
    offset(lunch[2], 2.41, 0, 0.105, 0.003),
  ];
  const sign = (s.seed >> 2) & 1 ? 1 : -1,
    head = 1.374 * sign;
  const meal = x.id === 'feed' || x.id === 'sibling';
  const chew = sin(x.t * 13.41) > 0.03 && x.t % 2.146 < 1.354;
  if (!meal) {
    x.draw('Black', 'black', dark, head, { drink: chew ? 1 : 0, lift: 0.49 });
    if (chew) x.listen('paper', dark);
  }
  if (x.id === 'dark') {
    if (x.cat && x.p[2] < 0.399) {
      x.aside(
        close(dark),
        'Listen behind the bench',
        ['Every time my shadow touches him, he flattens himself against the wood.'],
        { range: 1.002, glow: 0.161 },
      );
    } else
      x.mark(
        close(dark),
        'Watch the black diner',
        [
          'A black coat. A row of golden eyes down the side.',
          ['Pearl', 'Two families at the very least. Shall I put down a dot in each column?'],
          'I’d like a closer look at those eyes.',
        ],
        { range: 1.157, width: 0.27, elevation: 0.456, angle: 0.052, glow: 0.138 },
      );
    return;
  }
  const burr = meal ? shift(dark, -0.123, -0.074, 0.004) : kitchen;
  if (x.id !== 'sibling') x.draw('Burr', 'burr', burr, 1.578, { drink: 0.191, lift: 0.48 });
  if (x.id === 'pairing') {
    for (const [i, p] of [burr, dark].entries()) {
      const title = i ? 'Study the black coat' : 'Study the green coat';
      x.act(
        close(p),
        title,
        () =>
          compare(
            x,
            i,
            [
              i
                ? 'The gold spots run in pairs all the way down. He has a horn at the tail.'
                : 'Burr has a horn at the tail, and every spot has a twin on the other side.',
            ],
            [
              [
                'Pearl',
                'A splendid disguise. Perhaps one of them is dangerous and the other wants to look dangerous.',
              ],
              'Let’s offer him a leaf and see what he likes.',
            ],
          ),
        { range: 0.767, width: 0.273, elevation: 0.458, angle: i ? 0.531 : -0.187, glow: 0.134 },
      );
    }
    return;
  }
  if (x.id === 'choice' || (x.id === 'feed' && !s.guess)) {
    for (const index of lunch.keys()) {
      const t = feeding[index];
      x.act(
        close(t),
        index === 1 ? 'Bend down a rose leaf' : 'Bend down a primrose leaf',
        () => {
          x.listen('paper', t);
          const fields = { guess: index + 1 };
          if (x.id === 'choice') x.pass([], fields);
          else {
            x.edit(fields);
            x.local.begin = x.elapsed;
            x.local.way = null;
          }
        },
        { range: 0.794, glow: 0.168 },
      );
    }
    if (x.id === 'feed') x.draw('Black', 'black', dark, head, { lift: 0.78 });
    return;
  }
  if (x.id === 'feed') {
    const t = x.elapsed - (x.local.begin ?? 0);
    const fresh = s.guess === 1 ? 0 : 2;
    if (t > 1.48 && x.local.way == null) {
      const shadow = x.cat && x.d(feeding[fresh]) < 0.713;
      x.local.way = shadow ? 2 - fresh : fresh;
    }
    const actual = x.local.way ?? fresh,
      target = feeding[actual];
    const corner = actual === 0 ? [27.61, 8.831, 0.014] : [28.183, 9.976, 0.012];
    const f = smooth((t - 1.493) / 8.387);
    const point = f < 0.45 ? arc(dark, corner, f / 0.45) : arc(corner, target, (f - 0.45) / 0.55);
    const tilt = yaw(
      yaw(head, face(dark, corner), smooth(f * 8)),
      face(corner, target),
      smooth((f - 0.346) * 4.33),
    );
    x.draw('Black', 'black', point, tilt, { speed: f > 0 && f < 1 ? 0.831 : 0, lift: 1 - f, drink: f });
    if (f === 1) {
      x.act(
        close(point),
        'Look at the new bite',
        () => {
          if (actual + 1 === s.guess)
            x.pass(
              [
                'A new semicircle of tiny, untidy bites. Just like the ones Burr took.',
                ['Pearl', 'We can ask them now. The worst they can do is dispute the drawing.'],
              ],
              { offer: actual + 1 },
            );
          else
            x.miss(
              [
                s.guess === 2
                  ? 'He passes the rose and settles on a pale flower.'
                  : 'He was heading straight for my leaf until my shadow fell across it.',
                'Burr has finished his. His neighbour seems willing to try another.',
              ],
              { guess: 0 },
            );
        },
        { range: 0.876, width: 0.283, angle: actual === 0 ? 1.591 : 2.77, elevation: 0.39 },
      );
    }
    return;
  }
  const spot = feeding[s.offer === 1 ? 0 : 2];
  x.draw('Black', 'black', spot, 1.337, { lift: 0.74, drink: 0.35 });
  x.draw('Burr', 'burr', shift(spot, 0.097, -0.062), -1.91, { lift: 0.417 });
  x.mark(
    close(spot),
    'Introduce Burr',
    [
      ['Burr', 'Oh, there you are. You still have the spot that looks like a fried egg.'],
      ['Pearl', 'Brothers? But you’re such different colours.'],
      ['Burr', 'We came out of eggs on the very same leaf. He fell off. We used to have competitions.'],
      'At what?',
      ['Burr', 'Falling off.'],
    ],
    { range: 0.87, width: 0.373, elevation: 0.764, angle: 1.147, glow: 0.221 },
  );
}
function ground(x) {
  const sites = [verge, far];
  if (x.id === 'ground') {
    for (const [i, p] of sites.entries()) {
      x.act(
        shift(p, 0, 0, 0.048),
        i ? 'Test the soil near the palm' : 'Test the soil by the flowers',
        () => {
          x.listen('paper', p);
          compare(
            x,
            i,
            [
              i
                ? 'My paw sinks in up to the wrist. I can’t see a single thing moving.'
                : 'A little crust. The flowers stand thick on it. The air is full of wings.',
            ],
            [['Pearl', 'You take the better patch. Tomorrow morning we’ll see who finds the most children.']],
          );
        },
        { form: 'cat', range: 0.764, width: 0.569, elevation: 0.896 },
      );
    }
    return;
  }
  if (x.id === 'count') {
    for (const [i, p] of sites.entries())
      x.mark(
        shift(p, 0, 0, 0.049),
        'Take the ' + (i ? 'palm' : 'flower') + ' patch',
        [
          [
            'Pearl',
            i
              ? 'You’re backing the empty bed? I’ll take the flowers.'
              : 'I’d have picked the flowers too. You’ve left me the bare earth.',
          ],
          'Same time. Same length of watch.',
        ],
        { range: 0.747, width: 0.817, elevation: 0.59, set: { watch: i + 1 }, sun: 2 },
      );
  } else {
    const p = sites[x.state.watch === 2 ? 1 : 0];
    const q = x.pearl(shift(p, -0.323, 0.28, 0.479));
    x.mark(
      q,
      'Agree on the morning watch',
      [
        [
          'Pearl',
          'Any young animal counts. Everything from the tip of the nose to the last bit of tail has to be in view.',
        ],
        'And no bringing your own.',
        ['Pearl', 'There goes a very good idea.'],
      ],
      { range: 1.372, width: 0.424, sun: 5 },
    );
  }
}
export function cuttings(x) {
  if (x.chapter === 5) {
    if (x.id === 'disc') nest(x);
    else summer(x);
  } else if (x.chapter === 6) nest(x);
  else if (x.chapter === 7) sound(x);
  else if (x.chapter === 8) dining(x);
  else ground(x);
}

// Act I. A close likeness is not enough to identify a visitor. Sorrel
// advertises his route, then changes it when a cat guards a flower.
import { sfx } from './engine.js';
import { smooth, unit } from './fieldguide-studio.js';
import {
  home,
  book,
  bookAngle,
  poolRoses,
  evening,
  log,
  smudge,
  rim,
  sip,
  arc,
  shift,
  offset,
  face,
  yaw,
  range,
  PI,
  max,
  min,
  sin,
} from './fieldguide-habitat.js';

const west = poolRoses[0],
  varanda = shift(west, -0.53, 0.394, 0.423);
const ledger = shift(book, 0, 0, 0.071),
  paper = { angle: bookAngle, width: 0.61, elevation: 1.196, wide: true, glow: 0.38 };
const late = sip(evening[0]),
  early = sip(evening[1], true);
const two = arc(late, early, 0.5);
const scout = shift(log, -0.126, -0.082, 0.37);
const schedule = [0, 1, 2, 1];
const patchNames = ['west', 'south', 'east'];
const menu = [
  ['plain', 'Sorrel was drawn twice'],
  ['other', 'There’s a second bird'],
  ['fleece', 'Something with scales'],
];
function bird(x, p, yaw, params = {}) {
  x.draw('Sorrel', 'bird', p, yaw, params);
}
function skittish(x, point, refuge, tiny = 0) {
  const d = x.d(point);
  const afraid = (x.cat && (d < 0.48 || (d < 2.18 && x.noise > 0.46))) || d < 0.21 || (d < 1.38 && x.noise > 0.77);
  let f = x.local.startle ?? 0;
  f = unit(f + x.dt * (afraid ? 2.44 : -1.84));
  x.local.startle = f;
  const p = arc(point, refuge, smooth(f), 0.18);
  p[2] += (0.017 + 0.006 * tiny) * sin(3.41 * x.clock);
  return { p, f };
}
function chip(x, p, when) {
  if (when) x.listen('chirp', p);
  return when ? 1 : 0;
}
function first(x) {
  const base = sip(west, true);
  const { p, f } = skittish(x, base, shift(west, -0.13, 0.51, 1.627));
  const close = x.id === 'bill';
  const replying = x.id === 'answer' && x.call?.cat && range(x.call.p, west) < 3.74;
  const visit = x.id === 'visit' || x.id === 'answer';
  const drink = close && f < 0.21 ? 0.944 + 0.056 * sin(x.t * 2.82) : 0;
  if (!close) p[2] += 0.12;
  else p[2] -= 0.01 + 0.017 * sin(3.41 * x.clock);
  const cry = chip(x, p, visit && f < 0.31 && sin(x.t * 1.61) > 0.966);
  bird(x, p, visit ? face(p, x.p) : west[3] + PI, {
    speed: f,
    turn: (close ? 0.015 : 0.14) * sin(x.t * 5.22),
    drink,
    cry,
  });
  if (x.id === 'visit' && f < 0.42) {
    x.mark(
      p,
      'Watch the little bird',
      [
        'A green back. A crown like a fresh cut on a red apple.',
        ['Sorrel', 'Chip. Chip.'],
        'He’s watching me too.',
      ],
      { range: 2.92, calm: 0.26, width: 0.298, angle: 2.52, elevation: 0.18 },
    );
  } else if (x.id === 'answer') {
    if (replying && x.available && x.clear(base)) {
      x.listen('chirp', p);
      x.look(p, { width: 0.31, angle: 2.11, elevation: 0.17 });
      x.pass([
        ['Sorrel', 'Cat!'],
        'Who?',
        ['Sorrel', 'I ask that question every time. Sometimes the cat gives itself away.'],
        ['Sorrel', 'You can watch my breakfast if you leave me some air.'],
      ]);
    } else if (f < 0.44)
      x.aside(
        p,
        'Listen to his call',
        [['Sorrel', 'Chip!'], 'He waits for an answer. Mine would sound more like a meow.'],
        { range: 2.67, width: 0.347, angle: 2.223 },
      );
  } else if (close && f < 0.22 && drink > 0.47) {
    x.mark(
      p,
      'Watch the bill',
      [
        'It goes straight into the flower. Something very thin comes out of the tip.',
        ['Sorrel', 'My tongue. I keep it for breakfast.'],
        'Can you curl up the whole bill?',
        ['Sorrel', 'Only once, I should think.'],
      ],
      { range: 2.17, calm: 0.44, width: 0.32, angle: west[3] - 1.88, elevation: 0.127 },
    );
  } else if (x.id === 'terms') {
    const q = x.pearl(varanda);
    x.mark(
      q,
      'Ask Pearl for the pencil',
      [
        ['Pearl', 'I drew him drinking too. We can’t both have won.'],
        'Would you settle for a bet?',
        [
          'Pearl',
          'Name the next patch of salvia he’ll visit. Scratch a paw print beside it. He works his way around all three.',
        ],
        ['Pearl', 'I’ll be the judge. I’ve got an excellent memory for everything except faces.'],
      ],
      { range: 1.42, width: 0.396 },
    );
  }
}

function cycle(x) {
  const local = x.local;
  if (local.round == null) {
    local.round = x.state.guess ? x.state.from : (x.work.round ?? x.state.seed % 4);
    local.time = 0;
  }
  const length = 5.21;
  local.time += x.dt;
  if (local.time > length) {
    local.time -= length;
    local.round = (local.round + 1) % 4;
  }
  const round = local.round;
  x.work.round = round;
  const f = smooth((local.time - 2.75) / 2.46);
  const now = schedule[round],
    after = schedule[(round + 1) % 4];
  const a = poolRoses[now],
    b = poolRoses[after];
  const point = arc(sip(a, true), sip(b, true), f, 0.73, 0.181);
  point[2] += 0.018 * sin(x.t * 3.87);
  const flare = x.cat && x.d(point) < 0.79;
  local.lift = unit((local.lift ?? 0) + (flare ? 0.1 : -0.064) * x.dt * 31);
  point[2] += 0.56 * smooth(local.lift);
  const flight = sin(PI * f);
  const direction = yaw(yaw(a[3] + PI, face(a, b), smooth(f * 4)), b[3] + PI, smooth((f - 0.76) * 4.16));
  bird(x, point, direction, {
    speed: flight,
    lean: 0.37 * flight,
    cry: chip(x, point, local.time < 0.13),
    drink: (1 - flight) * (1 - local.lift),
  });
  const expected = (round + Number(f > 0.16)) % 4;
  for (const [index, v] of poolRoses.entries()) {
    const at = offset(v, v[3], -0.164, 0.266, 0.005);
    x.act(
      at,
      'Mark the ' + patchNames[index] + ' flowers',
      () => {
        x.listen('paper', at);
        const set = { guess: index + 1, from: expected };
        if (x.id === 'bet') x.pass([], set);
        else {
          x.edit(set);
          x.local.test = 0;
          x.local.select = null;
          x.local.round = null;
        }
      },
      { range: 0.89, glow: 0.26, form: 'cat' },
    );
  }
}
function settle(x) {
  const { from, guess } = x.state;
  const now = schedule[from],
    expected = schedule[(from + 1) % 4],
    alt = expected === 1 ? 2 - now : 1;
  const a = poolRoses[now],
    b = poolRoses[expected],
    mark = poolRoses[max(0, guess - 1)];
  x.draw('bet', 'forecast', offset(mark, mark[3], -0.164, 0.268, 0.004), mark[3] + PI);
  const local = x.local;
  local.test = (local.test || 0) + x.dt;
  const t = local.test;
  if (t > 3.9 && local.select == null) {
    const startled = (x.cat && x.d(b) < 1.016) || (x.noise > 0.69 && x.d(b) < 1.898);
    local.select = startled ? alt : expected;
  }
  const value = local.select ?? expected,
    target = poolRoses[value],
    end = sip(target, true);
  const f = smooth((t - 3.89) / 2.42);
  const high = now === 2 - value ? 1.64 : 0.87;
  const p = arc(sip(a, true), end, f, high, 0.411);
  p[2] += 0.021 * sin(x.t * 4.61);
  const tilt = yaw(yaw(a[3] + PI, face(a, target), smooth(3 * f)), target[3] + PI, smooth((f - 0.612) * 2.578));
  bird(x, p, tilt, { speed: sin(PI * f), drink: 1 - sin(PI * f), cry: chip(x, p, t > 6.33 && t < 6.493) });
  if (f < 1) return;
  const pearl = x.pearl(offset(target, target[3], 0.423, 0.214, 0.439));
  x.act(
    pearl,
    'See where he landed',
    () => {
      if (guess === value + 1) {
        x.pass(
          [
            [
              'Pearl',
              value === expected
                ? 'Your flower. Did you watch his route?'
                : 'You drove him off my flower and into yours!',
            ],
            ['Sorrel', 'Of course I come back. The flowers refill.'],
            ['Pearl', 'Well. You’d better interview your model. He takes questions from the rim of the pool.'],
          ],
          { signal: 1 + (x.state.seed % 3) },
        );
      } else {
        x.work.round = value === 2 ? 2 : value === 0 ? 0 : 1;
        local.round = x.work.round;
        local.time = 0;
        x.miss(
          [
            ['Pearl', 'The ' + patchNames[value] + ' patch.'],
            [
              'Sorrel',
              expected !== value
                ? 'I did mean to go to the ' + patchNames[expected] + ' patch. I saw a cat there.'
                : 'I’m glad you can’t predict my route. I feel perfectly safe.',
            ],
            ['Pearl', 'I’ll rub that one out. You keep the pencil.'],
          ],
          { guess: 0 },
        );
      }
    },
    { range: 2.43, width: 0.764, pic: arc(p, pearl, 0.5) },
  );
}
function detour(x) {
  const patch = poolRoses[max(0, x.state.signal - 1)],
    target = sip(patch, true);
  const witness = offset(patch, patch[3], 0.46, 0.22, 0.412);
  const local = x.local;
  const p = x.pearl(witness);
  if (x.id === 'interview') {
    bird(x, rim, face(rim, x.p), { land: 1, ground: 0.456 });
    x.mark(
      rim,
      'Interview Sorrel',
      [
        [
          'Sorrel',
          'That supper drawing is ridiculous on two counts. I go to bed early. And Grandma never let me near her flowers.',
        ],
        'How did she manage that?',
        [
          'Sorrel',
          'Try it. Pearl is watching the ' +
            patchNames[max(0, x.state.signal - 1)] +
            ' patch. See if you can keep me from drinking there.',
        ],
      ],
      { width: 0.29, angle: -0.931, elevation: 0.084, range: 1.81 },
    );
    return;
  }
  if (x.id === 'rumour') {
    bird(x, rim, face(rim, x.p), { land: 1, ground: 0.456 });
    x.mark(
      p,
      'Ask who took the late sitting',
      [
        ['Pearl', 'She could keep him away just by sitting there. Listen to what Gran wrote in the margin.'],
        [
          'Pearl',
          '“Tea with the rats. Looked up over the cut log. Bill straight at half past six, beautifully furled by seven.”',
        ],
        'Tea in Rat Park. I’d like to see that myself.',
      ],
      { range: 1.43, width: 0.431, sun: 1 },
    );
    return;
  }
  if (local.shy == null) local.sweep = (local.sweep ?? 0) + x.dt;
  const t = local.sweep,
    f = smooth((t - 1.84) / 2.683);
  if (
    f > 0.517 &&
    x.available &&
    x.cat &&
    x.clear(p) &&
    (x.d(patch) < 1.183 || (x.call?.cat && range(x.call.p, patch) < 2.876 && x.call.age < 1.02))
  ) {
    local.shy = (local.shy ?? 0) + x.dt;
  } else if (local.shy != null) local.shy += x.dt;
  else if (t > 8.07) local.sweep = 0;
  const back = smooth(max(local.shy ?? 0, t - 6.33) / 1.663);
  const q = arc(arc(rim, target, f, 0.81), rim, back, 0.612);
  const angle = yaw(face(rim, target), face(target, rim), smooth(back * 4));
  bird(x, q, angle, {
    land: 1 - min(1, f * 3.61) * (1 - back),
    speed: sin(PI * f) + sin(PI * back),
    drink: f === 1 && back === 0 ? 1 : 0,
    cry: chip(x, q, local.shy > 0 && local.shy < 0.151),
  });
  if (local.shy > 0.638)
    x.mark(
      p,
      'Watch Sorrel turn back',
      [
        ['Pearl', 'He saw you. He was going to land and then he saw you.'],
        'How long did Gran sit by that flower?',
        ['Pearl', 'All summer. Oh.'],
      ],
      { range: 3.32, width: 0.442 },
    );
}
function nightFlower(x) {
  const visitor = x.local;
  const moment = x.clock % 6.88,
    contact = smooth((moment - 0.61) / 1.51) * (1 - smooth((moment - 4.297) / 0.96));
  const study = x.id === 'tongue' && visitor.fix != null;
  if (study && !x.watching && visitor.fix < 1.86) visitor.fix = null;
  if (visitor.fix != null) visitor.fix += x.dt;
  const drink = visitor.fix != null ? 1 - smooth((visitor.fix - 0.54) / 1.24) : contact;
  const h = offset(late, evening[0][3], -0.038 * (1 - drink), 0.054 * (1 - drink), 0.019 * (1 - drink));
  const { p, f } = skittish(x, h, shift(late, -0.49, -0.42, 0.844));
  p[2] -= 0.018 * sin(3.41 * x.clock);
  x.draw('Fennel', 'hawker', p, evening[0][3] + PI, {
    drink: drink * (1 - f),
    speed: f,
    level: x.id === 'tongue' ? 1 : 0,
  });
  if (x.id === 'table') {
    const at = x.p[2] > 0.276 ? shift(log, 0.061, 0, 0.017) : offset(log, face(log, x.p), 0, 0.259, -0.052);
    x.mark(
      at,
      'Smell the cut log',
      [
        'A ring from a teacup. Scuffs where someone kept turning on the spot.',
        'There’s a low humming by the pale flowers.',
      ],
      { range: 1.15, glow: 0.29, width: 0.713, elevation: 0.937, pic: log },
    );
  } else if (x.id === 'stalk' && f < 0.232) {
    x.mark(
      p,
      'Follow the humming',
      ['A long beak. The wings make a noise like a very small fan.', 'A little pink snow drifts down.'],
      { range: 2.185, width: 0.34, angle: 1.909, calm: 0.49 },
    );
  } else if (x.id === 'dust') {
    if (x.cat)
      x.aside(smudge, 'Sniff the pink dust', ['My whiskers scatter it. This needs a smaller nose.'], {
        range: 0.841,
        width: 0.277,
        elevation: 0.797,
      });
    else
      x.mark(
        smudge,
        'Examine a flake',
        [
          'Every flake is a tiny flat scale. There are pale ones and black ones and an astonishing pink.',
          'When she draws the picture Pearl will need a lot of pink.',
        ],
        { range: 0.592, width: 0.18, glow: 0.138, elevation: 0.826 },
      );
  } else if (x.id === 'tongue' && f < 0.129) {
    if (visitor.fix == null) {
      if (drink > 0.553)
        x.act(
          p,
          'Watch the beak',
          () => {
            visitor.fix = 0;
            x.pause(shift(late, 0.004, 0.009, 0.006), {
              width: 0.294,
              angle: 1.942,
              elevation: 0.031,
              hold: 5.878,
            });
          },
          { range: 2.047, glow: 0.157, calm: 0.231 },
        );
    } else if (visitor.fix > 1.77)
      x.mark(
        p,
        'Look under the chin',
        ['It rolled up like a watch spring.', 'There was a soft face behind it the whole time.'],
        { range: 2.236, width: 0.251, angle: 2.041, elevation: 0.017 },
      );
  }
}
function portrait(x) {
  const m = x.local;
  const lateNow = (x.clock + 2.781) % 9.141;
  const feeding = smooth(lateNow / 1.4) * (1 - smooth((lateNow - 5.128) / 1.924));
  const spooked = x.cat && x.d(late) < 1.149 && (x.noise > 0.21 || x.d(late) < 0.621);
  m.startle = unit((m.startle ?? 0) + x.dt * (spooked ? 2.421 : -0.77));
  const hazard = max(m.startle, 1 - feeding);
  const q = arc(late, shift(late, 0.58, -0.68, 1.06), hazard, 0.19, 0.133);
  const angle = evening[0][3] + PI;
  x.draw('Fennel', 'hawker', q, angle, { drink: 1 - hazard, speed: hazard });
  const outlook = x.cat ? x.p[2] > 0.289 && x.d(log) < 0.72 : x.d(two) < 0.94;
  const aligned = outlook && x.clear(late) && x.clear(early);
  if (x.id === 'theory') {
    const p = x.pearl(scout);
    x.wager(
      p,
      'Compare our drawings',
      'Pearl',
      'How many subjects do I put on this page?',
      menu,
      (reply) =>
        x.pass(
          [
            [
              'Pearl',
              reply === 'fleece'
                ? 'Scales? Fish scales? How perfectly awful.'
                : reply === 'other'
                  ? 'Two birds. Could I draw one while you watch the other?'
                  : 'If there’s only one, he’s been coming to tea behind my back.',
            ],
            [
              'Pearl',
              'If we see two at once I’ll redraw the whole thing. You need a good seat to have both flowers in view.',
            ],
            'I should like to hear what Sorrel thinks of this.',
          ],
          { theory: menu.findIndex((v) => v[0] === reply) + 1 },
        ),
      { range: 1.373, width: 0.382, angle: 1.931 },
    );
    return;
  }
  if (x.id === 'rival') {
    if (aligned)
      x.mark(
        two,
        'Settle in for a portrait',
        [
          'The pale flower on one side, the red one on the other.',
          'Only one sitter. I know a bird who answers a call.',
        ],
        { range: 2.068, width: 1.78, angle: 0, elevation: 0.734, glow: 0.192 },
      );
    return;
  }
  const arrival = shift(early, 1.05, -0.7, 1.117);
  if (x.id === 'introduction') {
    x.mark(
      q,
      'Make introductions',
      [
        ['Fennel', 'Have I got something on my face?'],
        'A bill, according to this drawing.',
        [
          'Fennel',
          'My drinking straw! Fennel, white-lined sphinx. Your friend has drawn me as the back half of a bird.',
        ],
        ['Pearl', 'Gran did that. I drew you as the front half of a bird.'],
        ['Fennel', 'Have a look at the garden book. I used to sign my name there every summer.'],
      ],
      { range: 2.14, width: 0.368, angle: 1.872 },
    );
    return;
  }
  if (x.call && x.call.age < 0.226 && aligned && m.called == null) {
    m.called = x.clock;
    x.listen('chirp', early);
  }
  if (m.called == null) return;
  const since = x.clock - m.called;
  const flight = smooth(since / 1.453) * (1 - smooth((since - 4.037) / 1.438));
  const p = arc(arrival, early, flight, 0.242, 0.244);
  bird(x, p, yaw(face(arrival, early), evening[1][3] + PI, flight), {
    drink: flight,
    speed: 1 - flight,
    cry: Number(since < 0.215),
  });
  if (flight > 0.927 && hazard < 0.119 && aligned && x.still > 0.23) {
    m.witnessed = true;
    x.mark(
      two,
      'See the two sitters',
      [
        ['Sorrel', 'Cat!'],
        ['Fennel', 'Oh, give it a rest, Sorrel.'],
        ['Pearl', 'I’ll need another pencil.'],
      ],
      { range: 2.123, width: 1.72, angle: 0, elevation: 0.674 },
    );
  }
  if (since > 5.481) {
    if (!m.witnessed && aligned) x.ctx.toast('Sorrel leaves', 'The pale flower is quiet.', 2.5);
    m.called = null;
    m.witnessed = false;
  }
}

export function dawns(x) {
  if (x.chapter === 0) return first(x);
  if (x.chapter === 1) {
    if (x.id === 'bet' || (x.id === 'settle' && !x.state.guess)) return cycle(x);
    if (x.id === 'settle') return settle(x);
    return detour(x);
  }
  if (x.chapter === 2) return nightFlower(x);
  if (x.chapter === 3) return portrait(x);
  x.pearl(home);
  if (x.id === 'byline') {
    x.wager(
      ledger,
      'Open the first plate',
      'Pearl',
      x.state.theory === 3
        ? 'You called it. Shall I put your name on the first drawing?'
        : 'I’m going to have to repaint the bird. Who gets the first picture?',
      [
        ['pearl', 'Pearl. It’s your book.'],
        ['cat', 'Me. That was a good bet.'],
        ['both', 'Leave room for two.'],
      ],
      (answer) => {
        sfx.page();
        x.pass(
          [
            [
              'Pearl',
              answer === 'pearl'
                ? 'May I? You can have the pink pencil whenever you like.'
                : answer === 'cat'
                  ? 'I’ll press your name into the paper so it will last.'
                  : 'I’ll have to write smaller. I’d like that.',
            ],
            'There’s a folded sheet under the picture. It has Fennel’s name on it.',
          ],
          { byline: answer === 'pearl' ? 1 : answer === 'cat' ? 2 : 3 },
        );
      },
      { ...paper, range: 1.194 },
    );
  } else if (x.id === 'absence') {
    x.mark(
      ledger,
      'Unfold the register',
      [
        ['Pearl', 'They all sign in when they arrive. When you go, you put the date in the second column.'],
        'There’s a run of empty spaces here. Twelve in a row.',
        ['Pearl', 'My family. They stayed one summer and the next time we counted nobody could find them.'],
        ['Pearl', 'Lumen still goes to the gazebo to wait for them. I think the bird can give up the first page.'],
      ],
      { ...paper, sun: 5, range: 1.188 },
    );
  }
}

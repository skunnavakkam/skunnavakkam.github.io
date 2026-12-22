// The first passenger has a very specific reason to want a better tram.
import { offset, inside, X } from './paper-plan.js';
import { milk, ink, ochre, gold, brick, wine, pine, jade } from './paper-cut.js';
import { firstBench, firstTickets } from './paper-people.js';
import { lectern } from './paper-town.js';
import { hatch, bed, axle } from './paper-works.js';
import { route } from './paths.js';

const { PI, abs, min, max } = Math;
const bench = 0x327680;
function seat(a) {
  const b = a.plate,
    [x, z, h] = firstBench;
  const g = b.turn(x, 0, z, PI / 2);
  g.shadow(0, 0.011, 0, 1.973, 1.438);
  for (const side of [-1, 1]) {
    g.block(0.451 * side, 0.019, 0, 0.047, h - 0.02, 0.386, pine);
    g.block(side * 0.451, 0.266, -0.187, 0.037, 0.317, 0.038, bench);
    g.block(side * 0.451, 0.011, 0, 0.097, 0.036, 0.436, ochre);
    g.ball(side * 0.451, 0.594, -0.187, 0.034, ochre, 7);
  }
  for (let j = -2; j <= 2; j++) {
    g.block(0, h - 0.039, 0.078 * j, 1.112, 0.039, 0.072, j % 2 ? bench : jade);
  }
  g.block(0, h + 0.087, -0.19, 1.086, 0.176, 0.041, bench);
  g.block(0, h + 0.247, -0.19, 1.153, 0.032, 0.055, ochre);
  g.label(0, h + 0.175, -0.165, 0.809, 0.147, 'DEPARTURES', milk, pine);
  a.block(x, z, 0.374, 1.119, h);
  a.block(x - 0.19, z, 0.041, 1.129, h + 0.276, h);
  b.light(x, 0.013, z, 2.665, 2.471);
  a.lamp(x + 0.118, 0.876, z + 0.265, 1.067, 2.761, 0xffd5a8);
  const cards = a.cut(),
    q = cards.turn(firstTickets[0], h + 0.003, firstTickets[1]);
  for (const k of [-1, 1]) {
    const ticket = q.turn(0.047 * k, 0.003 * k + 0.004, 0, PI / 2 + 0.204 * k, -PI / 2);
    ticket.block(0, -0.052, 0, 0.197, 0.114, 0.004, k > 0 ? milk : gold);
    ticket.label(0, 0.006, 0.004, 0.194, 0.108, 'ONE RIDE', k > 0 ? wine : ink, k > 0 ? milk : gold, 'bold serif');
    for (let i = -1; i <= 1; i++) ticket.disc(0.082, 0.028 * i, 0.005, 0.007, ink, 5);
    ticket.disc(-0.059, -0.038, 0.005, 0.006, brick, 5);
  }
  const pair = cards.bake(a.group, 'Two old tickets');
  a.animate(() => (pair.visible = !a.story || a.story.scene <= 1));
}
// The same action can be reached from either side of the coach. Staying
// on the ground puts the lower axle in view. The roof gives access to
// the matchbox cab even when the passenger climbed up by themselves.
export function byCoach(a, y = 0.431, along = 0.097) {
  const car = a.rail.location;
  const [x, z, h] = inside(a.pos, car);
  return h > 0.78
    ? offset(car, min(0.203, max(-0.203, x)), min(0.878, max(-0.878, z)), 0.981)
    : offset(car, x >= 0 ? 0.451 : -0.451, along == null ? min(1, max(-1, z)) : along, y);
}
function treadmill(a, r) {
  let last = 0,
    distance = 0,
    pulse = 0,
    signal = -1;
  const p = a.p;
  const rack = a.plate;
  const lamps = [];
  for (let i = 0; i < 7; i++) {
    const x = 1.933,
      z = 5.188 + i * 0.166;
    rack.turn(x, 0.517, z, -PI / 2).front(0, 0, 0, 0.062, 0.011, ochre);
    const lamp = a.cut();
    lamp.turn(x - 0.076, 0.488, z, -PI / 2).disc(0, 0, 0, 0.024, gold, 9, 'lit');
    const group = lamp.bake(a.group, 'A tooth of travel');
    lamps.push(group);
  }
  function display() {
    const lit = r.after('belt') ? 7 : r.is('belt') ? 1 + Math.floor((distance * 6) / 3.196) : 0;
    if (lit === signal) return;
    signal = lit;
    for (let i = 0; i < lamps.length; i++) lamps[i].visible = i < lit;
  }
  a.animate((dt, t, reset) => {
    const [x, z, y] = a.pos;
    if (reset) {
      last = x;
      distance = pulse = 0;
      signal = -1;
    }
    const under = y < 0.251 && x > -0.303 && x < 3.221 && z > 4.326 && z < 8.506;
    const grounded = under && a.grounded && !route.points.length;
    const touching = grounded && x > 0.036 && x < 1.582 && abs(z - 6.442) < 0.397 && y < 0.053;
    if (grounded && r.is('inside')) r.next('inside');
    if (touching && r.is('startBelt') && p.form === 'cat') {
      a.sound('point', axle, 0.167, 0.642);
      r.next('startBelt', [
        ['You', 'The first tooth drops into place with a crack.'],
        ['Trestle', 'Beautiful. Now I need a runner. Five pounds less and going flat out toward the cogs.'],
      ]);
    }
    const dx = x - last;
    if (dt && touching && r.reached('belt') && p.form === 'rat' && dx > 0 && dx < 0.214) {
      const shift = min(dx, max(0, x - 0.326));
      p.pos.x -= shift;
      p.group.position.x = p.pos.x;
      a.mill.distance += shift;
      pulse += shift;
      if (pulse > 0.321) {
        pulse -= 0.321;
        a.sound('joint', axle, 0.059, 1 + distance * 0.091);
      }
      if (r.is('belt')) {
        distance += shift;
        if (distance >= 3.196) {
          a.sound('whistle', axle, 0.066, 0.68);
          r.next('belt', [
            [
              'You',
              'Every tooth lights up. A shiver goes through the brass. In the street I can hear the tram whistle.',
            ],
            ['Trestle', 'That’s a start from cold. We have time for tea while the engine’s warm.'],
          ]);
        }
      }
    } else if (dt && r.is('belt')) distance = max(0, distance - 0.139 * dt);
    last = p.pos.x - X;
    display();
  });
}
export function tickets(a, r) {
  seat(a);
  treadmill(a, r);
  r.meet(
    'penny',
    'Penny',
    [
      ['Penny', 'No, it’s all right. I don’t need rescuing. I always travel in the window.'],
      ['You', 'You’re holding a place for somebody?'],
      ['Penny', 'My dad. He’s coming this year. He’s got his ticket and everything. Look.'],
    ],
    'Meet the passenger',
  );
  r.inspect(
    'tickets',
    firstTickets,
    'Count the punches',
    [
      ['You', 'Two tickets for car seven. Same date, same journey. Three holes in each.'],
      ['Penny', 'Those are last year’s holes. This year I’m putting him on first.'],
      ['Penny', 'Would you take me as far as the Library? The orange one, please. I want to show you something.'],
    ],
    { radius: 1.239, eye: (p) => a.photo([p[0] + 0.285, p[1] + 0.109, p[2] + 0.237], p, 53) },
  );
  r.inspect(
    'cab',
    () => byCoach(a, 0.57, null),
    'Look for the driver',
    [
      ['You', 'There’s a matchbox on the roof, with a forward lever, a reverse and a little brass arrow.'],
      ['Penny', 'I stand up front. I let go just before the platform and she comes in by herself.'],
      ['Penny', 'We want the Library. Lean left before the first fork.'],
    ],
    {
      radius: 1.236,
      lip: 0.379,
      eye: () => {
        const deck = a.rail.roof;
        a.photo(offset(deck, 0.917, 1.596, 0.626), offset(deck, 0, 0.569, -0.022), 49);
      },
    },
  );
  r.on('board', 'board', () => r.next('board'));
  r.on('stop', 'library', (id) => {
    if (id !== 'library') return;
    a.sound('whistle', a.rail.location, 0.099, 0.791);
    r.next('library', [
      ['Penny', 'Here! The book on the stand outside the Library. Turn to last year’s inventions.'],
    ]);
  });
  r.inspect(
    'ledger',
    lectern,
    'Read the award',
    [
      [
        'Night Fair',
        'Grand Prize, automatic class. A machine must carry its maker and one guest. No animal may push the car.',
      ],
      ['Last year', 'The Automatic, car seven. Entered by Bevel and Trestle.'],
      ['You', 'There’s more writing underneath a big gold seal.'],
    ],
    { eye: (p) => a.photo([-8.43, 6.036, 1.107], p, 53) },
  );
  r.meet('claim', 'Penny', [
    ['Penny', 'Trestle! That’s my dad.'],
    ['You', 'So you’ve been on the prize ride with him?'],
    ['Penny', 'He was on the tram. We talked the whole way round. I just couldn’t see where he sat.'],
    ['Penny', 'It sounded as if he was out of breath. Right down by the wheels.'],
  ]);
  r.inspect(
    'axle',
    () => byCoach(a, 0.125, 0.72),
    'Listen at the axle',
    [
      ['You', 'Thud. Thud. Thud. The noise keeps on even when the wheels stop.'],
      [
        'You',
        'A strip of warm leather runs just under the rail. Tiny letters on its edge spell out “Bevel Works”.',
      ],
    ],
    {
      radius: 1.23,
      lip: 0.335,
      eye: () => {
        const [k] = inside(a.pos, a.rail.location);
        a.photo(
          offset(a.rail.location, k >= 0 ? 0.992 : -0.992, 0.422, 0.269),
          offset(a.rail.location, k >= 0 ? 0.387 : -0.387, 0.741, 0.096),
          46,
        );
      },
    },
  );
  r.meet('bevel', 'Bevel', [
    ['Bevel', 'Number seven? Never laid a paw on the car. I can run the whole show with this whistle.'],
    ['You', 'May I try?'],
    ['Bevel', 'You’ll set the works going. Listen. Somebody’s already answered downstairs.'],
  ]);
  r.inspect(
    'slot',
    hatch,
    'Examine the letterbox',
    [
      ['You', 'No bottom to it. The moving leather shines in the gap.'],
      ['A muffled voice', 'If that’s my tea, just slide it through!'],
    ],
    { radius: 0.788, eye: (p) => a.photo([-1.296, 6.326, 0.204], p, 49) },
  );
  r.meet(
    'kin',
    'Trestle',
    [
      ['Trestle', 'Oh, hello. Thought you were the tea. Can you take the strain a moment?'],
      ['Trestle', 'The leather’s slipped off the drum. Needs a good deal of weight between the two rails.'],
      ['You', 'And once it catches?'],
      ['Trestle', 'Then we run.'],
    ],
    'Meet the runner',
  );
  r.near(
    () => r.is('startBelt') && pOnBelt(),
    axle,
    'Try the belt',
    () => {
      a.sound('joint', axle, 0.111, 0.826);
      r.speak([['You', 'The leather sags beneath my paws, then snaps back. The drum hasn’t moved.']]);
    },
    { radius: 0.767 },
  );
  function pOnBelt() {
    const [x, z, h] = a.pos;
    return a.p.form === 'rat' && x > 0 && x < 1.56 && Math.abs(z - 6.44) < 0.367 && h < 0.067;
  }
  r.inspect(
    'lunch',
    bed,
    'Look at the lunch',
    [
      ['You', 'Two tea cups, a sandwich cut exactly in two, a gum wrapper with a drawing on the back.'],
      ['You', 'A little rat in a window. A big rat in the one beside it.'],
    ],
    { radius: 0.813, eye: () => a.photo([2.456, 7.291, 0.505], [2.638, 7.646, 0.107], 49) },
  );
  r.meet('promise', 'Trestle', [
    ['Trestle', 'It’s a good likeness. Except for the windows. I only see those when I clean them.'],
    ['You', 'But you won the prize. They had to take you round.'],
    ['Trestle', 'I was on the car. The moving footboard counts. There was a little vote about it.'],
    ['You', 'Penny’s holding a seat for you.'],
    [
      'Trestle',
      'I promised her I’d see the fair. The belt goes under the whole thing. You’d think I’d have seen a bit.',
    ],
  ]);
  r.meet('back', 'Penny', [
    ['Penny', 'So you found him. When does he get off?'],
    ['You', 'When the last passenger does.'],
    ['Penny', 'Oh.'],
    ['Penny', 'Can we do anything with that?'],
  ]);
  r.talk('word', 'Penny', 'Make a promise', () => {
    r.choice(
      'You',
      'I’ll get you both into those windows.',
      [
        ['open', 'Let’s tell the makers what we’re up to.'],
        ['quiet', 'Let’s keep the two tickets a surprise.'],
      ],
      (answer) => {
        r.s.word = answer;
        r.next('word', [
          [
            'Penny',
            answer === 'quiet'
              ? 'I’m very good at keeping quiet. I can do nearly half a street.'
              : 'Right. Bevel first. She likes a difficult question.',
          ],
          ['Penny', 'Ask her if it still wins when there’s nobody underneath.'],
        ]);
      },
    );
  });
}

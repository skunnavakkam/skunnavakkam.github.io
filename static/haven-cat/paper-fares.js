import { points, corner, switches, shift } from './paper-plan.js';
import { milk, cream, ink, gold, pool, brick, vermilion, wine, jade } from './paper-cut.js';
import { byCoach } from './paper-tickets.js';
import { drum, pedal } from './paper-drum.js';

const { PI, sin, min, max, abs } = Math;
const copper = 0xc07b43,
  brass = 0xe3a454,
  blue = 0x22727c,
  green = 0x164749,
  red = 0xab3d34;
const card = [-6.438, -1.948, 0.696];
const address = (s) => (s.wager === 'hall' ? 'City Hall' : 'the Market');

// The rails bear weight from a moving car in either direction. An
// enterprising cat can get the same impulse by landing on the plate.
function springs(a, r, b) {
  const stations = { B: 1, C: 2 };
  const plates = [];
  for (const id of points) {
    const [x, z] = corner[id];
    const plate = b.turn(x, 0, z);
    for (let k of [-1, 1]) {
      plate.card(k * 0.493, 0, 0, 0.169, 0.031, 1.183, copper);
      for (let t = -2; t <= 2; t++) {
        plate.top(k * 0.493, 0.034, t * 0.212, 0.141, 0.069, ink);
      }
    }
    const force = a.cut();
    force.card(0, 0.028, 0, 0.416, 0.039, 0.694, brass);
    force.top(0, 0.071, 0, 0.388, 0.617, green);
    force
      .turn(0, 0.075, 0, id === 'E' ? PI : 0, -PI / 2)
      .label(0, 0, 0, 0.246, 0.491, id, milk, wine, 'bold serif');
    const pad = force.bake(a.group, 'Spring shoe ' + id);
    const jaw = a.cut();
    jaw.top(0, 0.076, 0, 0.42, 0.713, jade);
    jaw.turn(0, 0.08, 0, id === 'E' ? PI : 0, -PI / 2).label(0, 0, 0, 0.226, 0.444, id, cream, blue, 'bold serif');
    const seated = jaw.bake(a.group, 'Relay ' + id);
    pad.position.set(x, 0, z);
    seated.position.set(x, 0, z);
    plates.push({ id, pad, seated });
  }
  function snap(id) {
    const bit = stations[id];
    if (!bit || r.s.checks & bit) return;
    r.s.checks |= bit;
    a.sound('point', corner[id], 0.168, id === 'B' ? 0.873 : 1.367);
    if ((r.s.checks & 3) === 3) r.next('forks');
    else a.ctx.save();
  }
  r.on('switch', 'forks', (id) => snap(id));
  let height = 0;
  a.animate((dt, t, reset) => {
    const pos = a.pos;
    if (reset) height = 0;
    if (!reset && dt && r.is('forks')) {
      if (a.grounded) {
        if (a.p.form === 'cat' && height > 0.247) {
          for (const id of ['B', 'C']) {
            if (abs(pos[0] - corner[id][0]) < 0.432 && abs(pos[1] - corner[id][1]) < 0.492) snap(id);
          }
        }
        height = 0;
      } else if (!a.device) height = max(height, pos[2]);
    }
    for (const { id, pad, seated } of plates) {
      const on =
        id === 'A'
          ? r.after('forkA')
          : id === 'E'
            ? r.after('forkE')
            : r.after('forks') || (r.is('forks') && !!(stations[id] & r.s.checks));
      pad.visible = r.reached('wick');
      seated.visible = pad.visible && on;
      const h = on ? -0.019 : 0;
      pad.position.y += (h - pad.position.y) * (reset ? 1 : 1 - Math.exp(-dt * 8.248));
      seated.position.y = pad.position.y;
    }
  });
  const p = shift(switches.A.at, 0, 0, 0.489);
  r.inspect(
    'forkA',
    p,
    'Fit the first spring',
    [
      [
        'Bevel',
        'When a wheel goes over, the point reads the next pair of holes. We can use a different setting every time we come through.',
      ],
      ['You', 'And now the two inside forks?'],
      [
        'Bevel',
        'Their shoes need a good thump, right between the rails. In the old days we ran a tram over them.',
      ],
    ],
    { radius: 0.923, eye: (q) => a.look(q, 0.947, 0.625, 47) },
  );
  const latch = shift(switches.E.at, 0.095, -0.279, 0.182);
  const clip = b.turn(latch[0], latch[2], latch[1], PI);
  clip.front(0, 0, 0.008, 0.137, 0.083, ink);
  clip.front(0, 0.008, 0.013, 0.081, 0.018, brass);
  for (const k of [-1, 1]) clip.disc(0.052 * k, 0.001, 0.013, 0.013, cream, 7);
  r.near(
    'forkE',
    latch,
    () => (a.p.form === 'rat' ? 'Hook the catch' : 'Examine the catch'),
    () => {
      a.look(latch, 0.58, 0.125, 37);
      if (a.p.form === 'cat') {
        r.speak([
          [
            'You',
            'I can see the end of the spring sticking out underneath. A toenail, perhaps. My paws won’t go in there.',
          ],
        ]);
      } else {
        a.sound('point', latch, 0.134, 0.816);
        r.next('forkE', [
          ['You', 'Click. A different column of paper slips under the reader.'],
          [
            'Bevel, over the wire',
            'That’s all four! See if you can get the Foundry model to print all four corners. The catches still work backwards.',
          ],
        ]);
      }
    },
    { radius: 0.767, lip: 0.271 },
  );
}
// The steel knife follows the player along the bench one ticket at a
// time. It won't wind itself while the animal is in the map or away.
function strip(a, r, machine) {
  const body = a.cut(),
    head = a.cut(),
    left = pedal(0),
    right = pedal(4);
  const z = right[1] - 0.153,
    y = 0.486;
  body.block(0, 0, 0, 2.816, 0.028, 0.028, green);
  for (let i = 0; i < 4; i++) {
    const ticket = body.turn((i - 1.5) * 0.634, 0.047, 0);
    ticket.card(0, -0.071, 0.079, 0.593, 0.14, 0.038, cream);
    ticket.label(0, 0.011, 0.106, 0.571, 0.094, 'SEVEN     ' + (i + 1), wine, milk, 'bold serif');
    for (let k = -5; k <= 5; k++) ticket.disc(k * 0.047, -0.049, 0.103, 0.008, ink, 6);
  }
  const frame = body.bake(a.group, 'Ticket strip');
  frame.position.set((left[0] + right[0]) / 2, y, z);
  head.block(0, -0.118, 0.011, 0.059, 0.244, 0.084, green);
  head.disc(0, 0.071, 0.109, 0.088, copper, 12);
  head.disc(0, 0.071, 0.122, 0.069, brick, 12);
  head.disc(0, 0.071, 0.131, 0.021, gold, 7);
  head.block(0, 0.105, 0.087, 0.139, 0.082, 0.231, red);
  const cutter = head.bake(a.group, 'The cutter');
  let armed = false,
    where = right[0];
  const point = () => [where, z + 0.153, y + 0.122];
  const inReach = () =>
    a.pos[1] < -18.691 && a.pos[1] > -20.313 && a.pos[2] < 0.473 && abs(a.pos[0] - where) < 1.321;
  r.near(
    () => r.is('slip') && !armed,
    point,
    'Take the red handle',
    () => {
      machine.view();
      armed = true;
      a.sound('joint', point(), 0.117);
    },
  );
  a.animate((dt, t, reset) => {
    if (reset || !r.is('slip')) {
      armed = false;
      where = right[0];
    }
    frame.visible = r.reached('slip') && r.before('post');
    cutter.visible = r.is('slip');
    if (!frame.visible) return;
    if (armed) {
      if (!inReach()) armed = false;
      else if (a.grounded) {
        const now = min(where, max(left[0], a.pos[0]));
        if (Math.floor((where - left[0]) / 0.635) !== Math.floor((now - left[0]) / 0.635))
          a.sound('point', point(), 0.105, 1.11);
        where = now;
        if (now <= left[0] + 0.047) {
          a.sound('paper', point(), 0.217, 0.762);
          r.next('slip');
        }
      }
    }
    cutter.position.set(where, y, z);
  });
  r.inspect(
    'price',
    left,
    'Test the paper against the spring',
    [
      ['You', 'The tooth count for all four rides together is twelve. Our spring holds five.'],
      [
        'On the scale',
        'Foundry four, Market three, City Hall two, Gate one. Take another tooth if you go the long way round by Roses.',
      ],
      ['Penny', 'I’ve got two ways of putting some back. Want to try them with me beside the Roses line?'],
    ],
    { radius: 1.059, eye: machine.view },
  );
}
function testWind(a, r, b) {
  const [x, z] = [20.233, 17.428],
    base = b.turn(x, 0, z);
  base.card(0, 0.034, 0, 1.781, 0.116, 0.764, brass);
  base.card(0, 0.127, 0, 1.702, 0.051, 0.721, wine);
  base.block(0, 1.172, -0.292, 1.719, 0.233, 0.054, brass);
  for (const side of [-1, 1]) {
    const sign = base.turn(0, 1.288, -0.292, side > 0 ? 0 : PI);
    sign.label(0, 0, 0.03, 1.686, 0.211, 'WINDING   STATION', gold, green);
  }
  for (let k of [-1, 1]) {
    base.block(0.776 * k, 0.161, -0.292, 0.054, 1.176, 0.047, blue);
    base.ball(0.776 * k, 1.393, -0.292, 0.061, milk, 7, 'lit');
  }
  a.block(x, z, 1.779, 0.758, 0.179);
  a.block(x, z - 0.291, 1.765, 0.057, 1.381, 0.179);
  for (let i = 0; i < 2; i++) {
    const u = (i - 0.5) * 0.82;
    const slot = base.turn(u, 0, 0);
    slot.tube(0, 0.179, 0.221, 0.121, 0.086, 0.082, brick, 9);
    slot.tube(0, 0.251, 0.221, 0.086, 0.082, 0.039, gold, 9);
    slot.tube(0, 0.176, -0.116, 0.041, 0.037, 0.913, bronze, 7);
    slot.label(0, 0.115, 0.388, 0.637, 0.157, i ? 'SILK  BAG' : 'SAIL', milk, green);
    const form = a.cut();
    if (!i) {
      form.face(
        [
          [0, 0.063, 0],
          [-0.31, 0.123, 0.11],
          [0, 0.656, 0.008],
        ],
        milk,
      );
      form.face(
        [
          [0, 0.063, 0],
          [0.299, 0.159, 0.115],
          [0, 0.656, 0.008],
        ],
        vermilion,
      );
      form.face(
        [
          [0.161, 0.52, 0.061],
          [0, 0.379, 0.006],
          [0.263, 0.236, 0.089],
        ],
        gold,
      );
    } else {
      for (let k = 0; k < 8; k++) {
        const v = form.turn(0, 0.394, 0, 0, 0, (k * PI) / 4);
        const p = [0, 0.263, 0.097],
          q = [0.184, 0.186, 0.098],
          tip = [0, 0, -0.162];
        v.face([p, q, tip], k % 2 ? milk : pool);
        v.strut(q, [0, 0, 0.247], 0.006, cream, 5);
      }
    }
    const shape = form.bake(a.group, 'Wind trap');
    shape.position.set(x + u, 0.435, z + (i ? 0.082 : -0.048));
    const spot = [x + u, z + 0.229, 0.278],
      bit = 1 << i;
    const open = () => r.after('measure') || (r.is('measure') && !!(r.s.checks & bit));
    a.animate((dt, t, reset, real = dt) => {
      const target = open() ? 1 : 0.17;
      shape.scale.y += (target - shape.scale.y) * (reset ? 1 : 1 - Math.exp(-real * 6.097));
      if (open()) {
        shape.rotation.y = 0.181 * sin(t * 3.533);
        shape.rotation.z = 0.066 * sin(t * 2.757 + i);
      }
    });
    const label = i ? 'Open the silk bag' : 'Hoist the sail';
    r.near(
      () => r.is('measure') && !open(),
      spot,
      label,
      () => {
        a.photo([x - 0.414, 19.263, 0.932], [x, z, 0.728], 49);
        r.s.checks |= bit;
        a.sound('fan', spot, 0.263);
        const lines = i
          ? [
              [
                'Penny',
                'My silk bag takes a lot of air all at once. It catches four teeth’ worth at the Greek, two at Roses.',
              ],
            ]
          : [
              [
                'Bevel',
                'The long sail needs a stretch of clear road. Five teeth back at Roses, just one at the Greek.',
              ],
            ];
        if (r.s.checks === 3) {
          lines.push(
            [
              'You',
              'Either way we pay first, collect the wind afterwards. And once the spring’s full, anything extra goes to waste.',
            ],
            ['Bevel', 'We’ve only got room for one rig. Tell me which when you’re ready. I’ll be at the Greek.'],
          );
          r.next('measure', lines);
        } else {
          a.ctx.save();
          r.speak(lines);
        }
      },
      { radius: 1.184 },
    );
  }
}
const bronze = 0x90472a;
export function fares(a, r) {
  const b = a.plate;
  const machine = drum(a, r, b);
  springs(a, r, b);
  strip(a, r, machine);
  testWind(a, r, b);
  // The printers put up the promised seats when Penny has taken
  // bookings. Two editions share all the type except their first line.
  for (const first of ['market', 'hall']) {
    const slip = a.cut().turn(card[0], card[2], card[1]);
    slip.front(0, 0, 0.013, 0.598, 0.444, green);
    slip.front(0, 0, 0.014, 0.578, 0.423, cream);
    slip.label(0, 0.148, 0.018, 0.555, 0.093, 'S E A T I N G', milk, wine, 'bold serif');
    slip.label(
      0,
      0.061,
      0.019,
      0.508,
      0.069,
      first === 'market' ? 'First car to Market' : 'First car to City Hall',
      wine,
      milk,
    );
    slip.label(0, -0.026, 0.019, 0.51, 0.052, 'Band   •   Foundry before Gate', green, milk, 'bold serif', false);
    slip.label(0, -0.092, 0.019, 0.481, 0.046, 'Twice by each garden', ink, cream, 'bold serif', false);
    slip.label(0, -0.155, 0.019, 0.517, 0.047, 'Last train via the Greek', milk, green, 'bold serif', false);
    for (const k of [-1, 1]) slip.disc(k * 0.276, 0.204, 0.021, 0.011, gold, 7);
    const board = slip.bake(a.group, 'Penny’s seating plan', false);
    a.animate(() => (board.visible = r.reached('chalk') && a.s.wager === first));
  }
  r.meet('wick', 'Bevel', [
    [
      'Bevel',
      'I used to tell Penny machines were simple because they forget everything as soon as they’ve done it.',
    ],
    ['You', 'Can you make one remember?'],
    ['Bevel', 'A rolled-up ticket. A spring to move it one step along. A point can count its own visits.'],
    ['Bevel', 'Shall we put the first one in? A, by the Library turn.'],
  ]);
  r.meet('chalk', 'Penny', () => [
    ['Penny', 'How did I do? I sold them all.'],
    ['You', 'You did remember the first seats are for ' + address(r.s) + '?'],
    ['Penny', 'I put that in the big letters. The other arrangements are in my ordinary writing.'],
  ]);
  r.inspect(
    'cards',
    card,
    'Read the fare cards',
    () => [
      [
        'First journey',
        r.s.wager === 'market'
          ? 'Market, by arrangement with the printers.'
          : 'City Hall, by arrangement with the fair staff.',
      ],
      ['The band', 'Foundry before Sather Gate. The musicians want to see the gates open.'],
      [
        'The gardens',
        'Two journeys round by Roses. Two by the Greek. Please save the Greek for our last journey.',
      ],
      ['Penny', 'And nobody needs to know how long it took to get the order right.'],
    ],
    { radius: 1.188, eye: (q) => a.photo([-6.742, -1.117, 0.731], q, 47) },
  );
  r.talk('termsTwo', 'Bevel', 'Choose a wind trap', () => {
    r.choice(
      'Bevel',
      'Which do you want on the car?',
      [
        ['sail', 'The long sail.'],
        ['bag', 'Penny’s silk bag.'],
      ],
      (answer) => {
        r.s.rig = answer;
        r.next('termsTwo', [
          [
            'Bevel',
            answer === 'sail'
              ? 'I’ll sew it up a size. Penny thought of the stripes.'
              : 'I’ll put my name down as assistant. Proudly.',
          ],
          [
            'Bevel',
            'The gauge on the model is ready. We have to get the last car home with at least three teeth on the spring. The brakes take that much.',
          ],
        ]);
      },
    );
  });
  r.inspect(
    'post',
    () => byCoach(a, 0.611, null),
    'Feed in the strip',
    [
      [
        'You',
        'Each of the four columns runs past a little brass feeler. The car can tell the points which way to turn.',
      ],
      [
        'Bevel, over the wire',
        'We’ll send her out empty from the Depot first. Take her there and pull the release from the ground.',
      ],
    ],
    { radius: 1.347, lip: 0.358 },
  );
}

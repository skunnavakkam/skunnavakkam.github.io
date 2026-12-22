// At last, the school's first supper. These are the same tastes,
// temperature marks and bargains the family used in the practice kitchen.
import { bits, wheel } from './supper-rinds.js';
import { family } from './supper-cup.js';
import { hands } from './supper-chair.js';

export const tastes = ['apple', 'honey', 'rind', 'toast'];
const points = [
  [3, 1, 0, 2],
  [0, 3, 2, 1],
  [1, 0, 3, 2],
  [1, 1, 1, 3],
];
export const servingRing = (chef) => (chef === 1 ? '103121002233' : '201010132233');
export function shares(chef, cuts) {
  const ring = servingRing(chef);
  const ends = [0, ...bits(cuts & 4094), 12];
  const portions = ends.slice(0, -1).map((start, i) => ring.slice(start, ends[i + 1]));
  const prices = points.map((rates, guest) => {
    const row = portions.map((s) => [...s].reduce((v, d) => v + rates[d], 0));
    const favorite = row.indexOf(Math.max(...row));
    return {
      row,
      guest,
      favorite,
      happy: row[guest] >= row[favorite],
      equal: row.filter((v) => v === row[guest]).length > 1,
    };
  });
  const strict = prices.filter((v) => v.happy && !v.equal).length;
  const good = ends.length === 5 && prices.every((v) => v.happy);
  return { portions, prices, strict, good };
}
const preferences = [
  'Pip counts three for each apple, one for honey, nothing for rind and two for toast.',
  'Dot counts nothing for apples, three for honey, two for rind and one for toast.',
  'Quorum counts one for apples, nothing for honey, three for rind and two for toast.',
  'I count three for toast and one for anything else.',
];
const preferenceTalk = [
  'Apple is three. Toast is two. Honey is one. Nothing for the heel. Same as that very first bit of cheese.',
  'Three for honey, two for the rind and one for toast. Keep the apples. Pip’s licked them all.',
  'Three for rind. Two for toast. One for apple. I love honey dearly, but not on my pie.',
];
const cutters = (mask) => bits(mask & 4094).join(', ') || 'none';
function places(k) {
  const { p } = k;
  const chef = k.past(4).style;
  const ring = servingRing(chef);
  const at = () => k.side('cloth', 12);
  const { prices, strict, good } = shares(chef, p.cuts);
  const count = bits(p.cuts).length;
  if (!(p.seen & 1)) k.task('hinge', 'Where did the other clasp land?', 'counter');
  else k.task('tart', 'Four better halves', 'cloth');
  k.note(
    'The lever under the turning dish has the same clasp as the one on the plum tray.',
    p.seen & 1 &&
      'The clasp will carry the pan by itself if the four shares come off together. Nobody can prefer another plate.',
    p.seen & 1 &&
      'Walk round the pastry and touch a pin to plant or lift it. Three pins mark four shares. Test at the fixed leaf. Pip, Dot, Quorum, me.',
    p.seen & 1 && 'Starting beyond the leaf — ' + [...ring].map((d) => tastes[d]).join(', ') + '.',
    p.seen & 1 && 'Pins after pieces ' + cutters(p.cuts) + '.',
    ...preferences.map((line, i) => p.seen & (2 << i) && line),
    count === 3 &&
      p.seen & 1 &&
      prices
        .map(({ guest, row }) => (p.seen & (2 << guest) ? hands[guest] + ' gives ' + row.join(' · ') : ''))
        .filter(Boolean)
        .join('. '),
  );
  k.add('clasp', 'drawer', 'brace', 'Try the clasp by the fridge', () => {
    p.seen |= 1;
    k.say([
      [
        'Dot',
        'That’s the other half! Two handles pushing against each other. Pull on all four plates together and the little pin stays up by itself.',
      ],
      [
        'Quorum',
        'Only if we take our own shares straight off the pan. If someone reaches for a bigger piece, the thing goes over.',
      ],
      [
        'Pip',
        'We’ve laid the tart out on the floor cloth. I get the first bit past the leaf. Then Dot, then Uncle. The last part belongs to you.',
      ],
      [
        'Dot',
        'Lift and set three pins from the rim. You did this with one wire and a bit of cheddar. How hard can it be?',
      ],
    ]);
  });
  family.forEach((name, i) => {
    k.add('cook' + i, ['clothW', 'clothE', 'clothN'][i], name, 'Ask ' + name + ' about the pie', () => {
      p.seen |= 2 << i;
      k.say([[name, preferenceTalk[i]]]);
    });
  });
  k.add('cat', 'clothS', 'paw', 'Smell my corner', () => {
    p.seen |= 16;
    k.say([['My plate', 'Buttered toast. Three whole bites for every square. I’d eat anything else for one.']]);
  });
  k.add(
    'tart',
    'cloth',
    'tart',
    () =>
      !at()
        ? 'Test the four shares'
        : p.cuts & (1 << at())
          ? 'Lift pin ' + at()
          : count === 3
            ? 'Inspect ' + tastes[ring[at() - 1]]
            : 'Pin after ' + at() + ' · ' + tastes[ring[at() - 1]],
    () => {
      if (!(p.seen & 1))
        return k.tell([['Dot', 'The clasp matches the one we saw by the fridge. Can you get it to turn?']]);
      const i = at();
      if (!i) return deal();
      if (count === 3 && !(p.cuts & (1 << i)))
        return k.tellToast(
          'Piece ' + i + ' · ' + tastes[ring[i - 1]],
          'Three pins already in. The leaf tests all four shares.',
        );
      p.cuts ^= 1 << i;
      k.bump(
        'Pins after ' + cutters(p.cuts),
        bits(p.cuts).length === 3 ? 'Touch the leaf to try the four plates.' : 'Three pins make four shares.',
        'slice',
      );
    },
    { ring, cuts: p.cuts, arms: 12 },
  );
  function deal() {
    if (count !== 3) return k.tellToast('The leaf stays put', 'Three pins make four shares.');
    if (!good) {
      const miss = prices.find((v) => !v.happy);
      const i = miss.guest;
      k.sour();
      p.seen |= 2 << i;
      return k.say([
        [
          hands[i] === 'me' ? 'My plate' : hands[i],
          'I get ' +
            miss.row[i] +
            ' here, but I’d get ' +
            miss.row[miss.favorite] +
            ' off plate ' +
            (miss.favorite + 1) +
            '.',
        ],
        ['Pip', 'Quick, the dish is tipping! I’ll catch it.'],
      ]);
    }
    k.ask(
      'Quorum',
      'Pip, Dot, me and you. Four plates and nobody reaching across. Shall we lift?',
      [['lift', 'Pull all four plates together']],
      () => {
        const [a, b, c] = bits(p.cuts);
        k.serve(
          a * 12 + b,
          strict === 4 ? 3 : 2,
          [
            ['Dot', 'It’s staying up. Uncle. Take your paw off. It’s staying up!'],
            ['Quorum', 'She could have let go. All that time.'],
            [
              'Pip',
              'The little catch has another notch. I can push it towards the hall as well as the table. What goes in there?',
            ],
            [
              'Quorum',
              'A supper for everyone who’s about to come in that door. Six new pupils. First one in takes first pick. We need the big tin in the sunroom.',
            ],
          ],
          c,
        );
      },
      'Shift the pins',
    );
  }
}

function shuffles(row) {
  if (!row.length) return [[]];
  return [...new Set(row)].flatMap((v) => {
    const rest = row.slice();
    rest.splice(rest.indexOf(v), 1);
    return shuffles(rest).map((r) => [v, ...r]);
  });
}
const lineups = shuffles([0, 0, 1, 1, 2, 3]);
const groups = ['reader', 'maker', 'toast only', 'sharp only'];
const flavors = ['apple', 'sharp', 'toast'];
export function portions(word) {
  return wheel(6).map((i) => Math.floor(word / 3 ** i) % 3);
}
export function tier(code) {
  return flavors.map((_, i) => portions(code).filter((v) => v === i).length);
}
export function seat(counts, tied, guests) {
  const left = counts.slice(),
    fruit = [0, 0],
    served = [];
  for (const guest of guests) {
    const simple = guest % 2 ? 1 : 2;
    const takeApple = guest < 2 && left[0] > 0 && (!tied || !fruit[guest]);
    const type = takeApple ? 0 : simple;
    if (!left[type]) return { good: false, served, out: guest };
    left[type]--;
    served.push(type);
    if (takeApple) fruit[guest]++;
  }
  return { good: true, served };
}
export function dinner(word, tied) {
  const counts = tier(word);
  let bad = 0,
    disaster;
  for (const order of lineups) {
    const attempt = seat(counts, tied, order);
    if (!attempt.good) {
      bad++;
      disaster ??= { ...attempt, order };
    }
  }
  return { counts, bad, disaster };
}
const stock = (c) => c.map((v, i) => v + ' ' + flavors[i]).join(' · ');
function doors(k) {
  const { p } = k;
  const layout = portions(p.flavors),
    side = () => k.side('sun', 6);
  const { counts, bad, disaster } = dinner(p.flavors, p.latch);
  const plan = stock(counts);
  const enough = counts[0] <= 2;
  const realOrder = k.past(12).style === 1 ? [0, 1, 0, 2, 1, 3] : [1, 0, 1, 3, 0, 2];
  k.task('door', 'Six pupils in any order', 'sun');
  k.note(
    'Each pupil takes one little tart. Any of them might get through the door first. Only two apples left. Each touch changes one tart on the tray.',
    p.seen & 1 &&
      'Two readers. Each takes apple if it’s there, or plain toast. One other guest will only eat toast.',
    p.seen & 2 &&
      'Two makers. Each takes apple if it’s there, or sharp cheddar. One other guest will only eat sharp.',
    p.seen & 4 &&
      'The brass catch can split the apple shelf. One apple for the readers and one for the makers, whoever gets there first.',
    'On the tray — ' + plan + '. ' + (p.latch ? 'The shelf is split.' : 'The shelf is open.'),
    p.trial &&
      disaster &&
      'A bad order — ' + disaster.order.map((i) => groups[i]).join(', ') + '. A pupil goes without.',
  );
  k.add('pip', 'sunL', 'Pip', 'Who’s in the reading club?', () => {
    p.seen |= 1;
    k.say([
      [
        'Pip',
        'Two readers coming. Each will go for the apples, then plain toast if the apples are gone. The third one I invited will only have plain toast.',
      ],
      ['Pip', 'We can’t make them line up in any particular order. They’re readers. They run into things.'],
    ]);
  });
  k.add('dot', 'sunR', 'Dot', 'Who’s coming from the workshop?', () => {
    p.seen |= 2;
    k.say([
      [
        'Dot',
        'Two makers. They like apple best. With no apple they’ll take sharp. There’s also one shy little thing who’ll only eat sharp cheddar.',
      ],
      ['Dot', 'There are six mouths and six tarts. Nobody gets the apple under my paw. That one’s a pear.'],
    ]);
  });
  k.add(
    'shelf',
    'sunN',
    'double',
    () => (k.rat ? (p.latch ? 'Release the apple shelf' : 'Divide the apple shelf') : 'Feel inside the tin'),
    () => {
      p.seen |= 4;
      if (k.rat) {
        p.latch ^= 1;
        p.trial = 0;
        return k.bump(
          p.latch ? 'Shelf divided' : 'Shelf open',
          p.latch ? 'One apple at most for each club.' : 'Anyone can take a second apple for their club.',
          'spin',
        );
      }
      k.say([
        [
          'Dot',
          'The catch needs smaller paws. If you close it, each club gets at most one apple. Gran kept her best pieces that way.',
        ],
      ]);
    },
    { tied: p.latch, first: 0 },
  );
  k.add(
    'tin',
    'sun',
    'tins',
    () => 'Tart ' + (side() + 1) + ' · ' + flavors[layout[side()]] + ' to ' + flavors[(layout[side()] + 1) % 3],
    () => {
      const i = side(),
        v = layout[i];
      p.flavors += (((v + 1) % 3) - v) * 3 ** i;
      p.trial = 0;
      k.bump('Tart ' + (i + 1) + ' · ' + flavors[(v + 1) % 3], stock(tier(p.flavors)), 'flip');
    },
    { layout, arms: 6 },
  );
  k.add(
    'testing',
    'sunS',
    'corner',
    'Slide the tin to the door',
    () => {
      if (!enough) return k.tell([['Pip', 'There are only two apples. You’ve made a third one out of hope.']]);
      if ((p.seen & 3) !== 3)
        return k.tell([['Quorum', 'Find out what the two clubs will eat before we put this out.']]);
      if (bad && !p.trial) {
        p.trial = 1;
        k.sour();
        return k.say([
          ['Dot', 'Suppose they come in like this. ' + disaster.order.map((i) => groups[i]).join(', ') + '.'],
          ['Pip', 'That leaves a pupil with nothing they can eat. Is it worth the risk?'],
        ]);
      }
      k.ask(
        'Quorum',
        bad
          ? 'We can open up as it stands. If somebody goes short I’ll split my own piece.'
          : 'I can’t make anyone go hungry. I tried a very rude order indeed.',
        [['open', bad ? 'Take the chance' : 'Open the serving hatch']],
        () => {
          const misfire = !seat(counts, p.latch, realOrder).good;
          const useful = counts[0] === 2 && !bad;
          k.serve(
            p.flavors % 243,
            useful ? 3 : bad ? 1 : 2,
            [
              [
                'Pip',
                misfire
                  ? 'Somebody’s waiting right at the back. Uncle’s broken off half his own piece already.'
                  : useful
                    ? 'Two apple plates, one each. There’s enough for the shy one too.'
                    : bad
                      ? 'Oh, that was close. We got away with it.'
                      : 'No one turned up their nose. At least, no more than usual.',
              ],
              [
                'Dot',
                'You can’t see a thing from under this shelf. A rat could eat in peace with their back to the wall.',
              ],
              [
                'Quorum',
                'That was the idea. Time for the kitchen supper. Just the four of us, on the big floor cloth.',
              ],
            ],
            Number(p.latch) + 2 * Number(misfire) + 4 * counts[0],
          );
        },
        'Try another arrangement',
      );
    },
    { gone: p.trial },
  );
}
export const needed = [5, 7, 3, 4];
export const start = [3, 4, 1, 2];
export function spin(before, red, first) {
  const front = (before.front + (red ? 1 : 3)) % 4;
  const warmth = before.warmth.map((v, i) => (v < 0 ? v : Math.max(0, v + [0, 2, 1, -1][(4 + i - front) % 4])));
  const served = before.served.slice();
  const burnt = warmth.some((v) => v > 8);
  if (!burnt && warmth[front] === needed[front] && (served.length || front === first)) {
    warmth[front] = -1;
    served.push(front);
  }
  return { front, warmth, served, burnt };
}
export function supper(code, length, first) {
  let state = { front: 0, warmth: start.slice(), served: [], burnt: false };
  for (let i = 0; i < length && !state.burnt && state.served.length < 4; i++)
    state = spin(state, code & (1 << i), first);
  return state;
}
const servedText = (s) => s.warmth.map((v, i) => hands[i] + ' ' + (v < 0 ? '✓' : v + '/' + needed[i])).join(' · ');
function seated(k) {
  const { p } = k;
  const first = k.past(12).style === 1 ? 2 : 3;
  const state = supper(p.code, p.length, first);
  const { front, burnt, served } = state;
  const side = () => k.side('cloth', 2);
  const done = served.length === 4,
    stuck = burnt || p.length === 24;
  const position = 'At the hatch — ' + hands[front] + '.';
  k.task('bake', done ? 'Sit with the cook' : 'Serve the kitchen supper', 'cloth');
  k.note(
    'The little clasp works. Nobody has to hold the pan while it turns.',
    p.seen & 1 &&
      'The red grip brings the next plate to the hatch. Blue brings the previous one. The ring goes Pip, Dot, Quorum, me.',
    p.seen & 1 &&
      'After each turn the new front stays as it was. The next gains two, the opposite gains one, the previous loses one. Nine burns. The pin rolls a turn back.',
    p.seen & 1 &&
      (first === 2 ? 'Quorum' : 'I') +
        ' won first bite at the stump. After that, any plate arriving at its own mark comes off.',
    position,
    servedText(state) + '.',
    served.length && 'Warm plates so far — ' + served.map((i) => hands[i]).join(', ') + '.',
    p.length &&
      'Turns — ' +
        wheel(p.length)
          .map((i) => (p.code & (1 << i) ? 'red' : 'blue'))
          .join(', ') +
        '.',
  );
  k.add(
    'pan',
    'cloth',
    'simmer',
    () =>
      done
        ? 'Take the pan off the iron'
        : stuck
          ? 'Inspect the pan'
          : (side() ? 'Blue' : 'Red') +
            ' grip · ' +
            (served.includes((front + (side() ? 3 : 1)) % 4)
              ? 'empty plate'
              : hands[(front + (side() ? 3 : 1)) % 4]),
    () => {
      if (!(p.seen & 1)) {
        p.seen |= 1;
        return k.say([
          [
            'Dot',
            'The tray has a grip either side. Red brings the next plate up to the hatch. Blue brings the one before. Pip, me, Uncle, you. And back round.',
          ],
          [
            'Dot',
            'After a turn the plate at the hatch holds its heat. The next gains two, the one opposite gains one and the one before loses one. Nine burns.',
          ],
          [
            'Quorum',
            first === 2
              ? 'I won first bite. Confound you. After me, any plate arriving at its mark comes off.'
              : 'You won first bite. After you, any plate arriving at its mark comes off.',
          ],
          ['Pip', 'It’s only a trial until we eat. The old rolling pin can take a turn back.'],
        ]);
      }
      if (done) return finish(3);
      if (stuck) return inspect();
      const red = Number(side() === 0);
      p.code = (p.code & ((1 << p.length) - 1)) | (red << p.length);
      p.length++;
      const next = spin(state, red, first);
      k.bump(
        next.burnt
          ? 'The crust catches'
          : next.served.length > served.length
            ? 'Warm plate · ' + hands[next.front]
            : 'At the hatch · ' + hands[next.front],
        servedText(next),
        'spin',
      );
    },
    { state, arms: 2 },
  );
  k.add('pin', 'clothN', 'roller', p.length ? 'Take a turn back' : 'Listen to the spring', () => {
    if (!p.length)
      return k.tell([['Dot', 'Twenty-four turns on that spring before you need to wind it back up.']]);
    p.length--;
    p.code &= (1 << p.length) - 1;
    k.sour();
    const next = supper(p.code, p.length, first);
    k.bump('Back to ' + hands[next.front], servedText(next), 'spin');
  });
  k.add('pip', 'clothW', 'Pip', 'Ask Pip about the marks', () => {
    k.tell([
      [
        'Pip',
        'Mine is five and Dot’s is seven. Uncle likes three, you like four. The little dents tell you how warm they are now.',
      ],
      ['Pip', servedText(state) + '.'],
    ]);
  });
  k.add('quorum', 'clothE', 'Quorum', done ? 'Sit with Quorum' : 'Ask about serving early', () =>
    done ? finish(3) : inspect(),
  );
  function inspect() {
    const enough = served.length >= 3;
    k.ask(
      'Quorum',
      (burnt ? 'A sharp little smell. ' : '') +
        (enough ? 'We could share the last one cold.' : 'The old spring will wind right back to the start.'),
      [['reset', 'Wind it back'], ...(enough ? [['eat', 'Share the last piece cold']] : [])],
      (id) => {
        if (id === 'eat') return finish(1);
        p.length = 0;
        p.code = 0;
        k.sour();
        k.bump('Wound back', servedText(supper(0, 0, first)), 'spin');
      },
      'Keep the pan as it is',
    );
  }
  function finish(grade) {
    const won = k.past(12).style === 1;
    const meeting = k.past(14).style;
    k.serve(
      front,
      grade,
      [
        [
          'Quorum',
          won
            ? 'Mine first. I did promise. Wait while I get my paws round it.'
            : 'Here’s your piece. You won it. I’m sitting down too.',
        ],
        [
          'Dot',
          grade === 3
            ? 'I’ve never seen him put both paws on a piece of pie.'
            : 'I’ll crack the cold one into four. That’s a good sound.',
        ],
        [
          'Quorum',
          [
            'Lesson one. Nobody washes up until the pastry’s gone.',
            'Leave us a moment, girls. The first piece is for the two of us.',
            'You see, this is why I wanted to be here early.',
          ][meeting % 3],
        ],
        [
          'Pip',
          'Hold on. The very end of the crust has gone missing. See the trail right under the dining table?',
        ],
      ],
      p.length,
    );
  }
}

function inch(k) {
  const { p } = k,
    deal = k.past(14).style % 3;
  if (!(p.seen & 1)) k.task('inch', 'Where did the last inch go?', 'dining');
  else k.task('guest', 'Take a place at the Long Table', 'dining');
  k.note(
    'The turning dish kept a piece of crust no larger than a paw.',
    p.seen & 1 &&
      'A narrow shelf under the table reaches two places. A groove on one side for the tin, the other for an elbow.',
    p.seen & 2 && 'When the room got too loud, the guest beneath the table was Quorum.',
  );
  k.add(
    'shelf',
    'spare',
    'quiet',
    p.seen & 1 ? 'Share the last inch' : 'Follow the pastry crumbs',
    () => {
      if (!k.rat)
        return k.tell([['Pip', 'Can you get a little smaller? I can see a pair of paw marks under here.']]);
      if (!(p.seen & 1)) {
        p.seen |= 1;
        return k.say([
          ['Dot', 'The end of the turning dish slides underneath. Right into this little tray.'],
          [
            'Pip',
            'There’s a space for the thimble. A place for an elbow. Two warm places to sit, and nobody can see you from up there.',
          ],
          ['Dot', 'That’s a very small set of teeth in the wood. And a great deal of sharp cheddar.'],
        ]);
      }
      if (!(p.seen & 2)) {
        p.seen |= 2;
        return k.say([
          ['Quorum', 'You’re sitting on my spot.'],
          [
            'Quorum',
            'First supper I ever came to, I sat down here because the room was so loud I could feel it in my teeth.',
          ],
          [
            'Quorum',
            'My mother turned the dish until a piece of crust dropped into my paws. Then she disappeared from the party and came down to see how it tasted.',
          ],
          [
            'Quorum',
            'Later on she was the one who needed a quiet corner. We left it in. Somewhere along the line I decided it couldn’t run without me.',
          ],
          ['Pip', 'It can, you know. We just like it better when you come.'],
        ]);
      }
      const endings = [
        ['teach', 'Put a small paw on the handle', 'Let Quorum teach the next cook.'],
        ['quiet', 'Slide two plates under the table', 'Keep a place where it’s quiet.'],
        ['early', 'Leave one chair pulled out', 'The first cook can bring a guest.'],
      ];
      k.ask(
        'Quorum',
        'It’s going to be very full up there tomorrow. What do we do with this little bit of table?',
        endings,
        (id) => {
          const style = endings.findIndex((v) => v[0] === id);
          const thin = k.past(6).style === 1;
          const soot = k.past(9).grade === 1;
          const guest = !!(k.past(17).salt & 2);
          const scorched = k.past(18).grade === 1;
          k.serve(
            style,
            3,
            [
              [
                'Quorum',
                style === deal
                  ? 'Just as we said on the stage. I was rather hoping you’d remember.'
                  : 'That’s different from what I pictured on the stage. I could get used to it.',
              ],
              [
                'Dot',
                [
                  'I’ll put a second handle underneath. The short cooks can learn without standing on each other.',
                  'I can make that shelf another two inches wider. Scoot over. I’m measuring.',
                  'We can put the spare chair on runners. They’ll hear it all the way from the stove.',
                ][style],
              ],
              [
                'Pip',
                guest
                  ? 'The one who had half of Uncle’s piece has come back with two tiny apples. One’s for him.'
                  : soot || scorched
                    ? 'I’ve put the burnt bits in a tin for tomorrow. Apparently they’re a new kind of biscuit.'
                    : thin
                      ? 'The orange ran right off the pie. Dot caught it on a piece of toast. We’re doing it that way again.'
                      : 'There are six very loud pupils up there. They’re arguing about who gets to come in early and help.',
              ],
              [
                'Quorum',
                'Do you remember the night those lights went out? Three pieces, three votes. I could have cut one of them in half.',
              ],
              ['Quorum', 'Here. I saved the sharp one for you.'],
            ],
            deal,
          );
        },
        'Stay under the table',
      );
    },
    { open: !!(p.seen & 1) },
  );
  for (const [i, seat] of ['sideL', 'shareR', 'shareL'].entries()) {
    k.add('place' + i, seat, family[i], 'Sit with ' + family[i], () =>
      k.tell([
        [
          family[i],
          [
            'I read the bottom half of the page because I sat under the table. The top half was always a surprise.',
            'I left the catch where somebody short can reach it. Somebody rather shorter than a cat.',
            'I can reach my own plate from here. I can see the door. It’s a very good seat.',
          ][i],
        ],
      ]),
    );
  }
  k.add('placeSetting', 'sideR', 'banquet', null, null, { style: deal, past: k.past(9).grade, scale: 0.923 });
  k.add(
    'spread',
    'cloth',
    'practice',
    'Taste what’s left',
    () =>
      k.tellToast(
        'A warm kitchen',
        k.past(9).grade === 1
          ? 'A few burnt crumbs and the smell of apples.'
          : 'A very thin string of cheese and somebody’s paw marks.',
      ),
    { burnt: k.past(9).grade === 1 },
  );
}

export const finale = [places, doors, seated, inch];
export const finalNotes = [
  ({ style, salt }) => [
    'We pinned the pie after ' +
      Math.floor(style / 12) +
      ', ' +
      (style % 12) +
      ' and ' +
      salt +
      '. Nobody wanted to trade. The clasp held.',
  ],
  ({ salt, grade }) => [
    grade === 3
      ? 'Both clubs got apple. The shy ones ate too.'
      : salt & 2
        ? 'One pupil shared Quorum’s supper.'
        : 'Everyone got a piece at the door.',
    salt & 1 ? 'The little catch split the serving shelf.' : 'We left the serving shelf open.',
  ],
  ({ grade, salt }) => [
    (grade === 3 ? 'Four plates off at their own marks.' : 'A cold corner to share.') +
      ' We turned the pan ' +
      salt +
      ' times.',
  ],
  ({ style }) => [
    'The tray under the table was Quorum’s quiet place before it was his mother’s.',
    ['He’ll teach the next cook.', 'We kept the quiet place.', 'We left a chair for the first cook’s guest.'][
      style % 3
    ],
    'Quorum saved me the sharp one.',
  ],
];

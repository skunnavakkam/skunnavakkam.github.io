import { bit, count, names, sorts } from './orchard-year.js';
import { rig } from './orchard-pass.js';
import { districts } from './orchard-land.js';
import { ownPlace } from './orchard-dry.js';
const A = 'Anise',
  P = 'Plover',
  H = 'Hob',
  V = 'Velvet',
  M = 'Mica';
const { PI } = Math;
const line = (n) => (n === 1 ? 'one basket' : n + ' baskets');
const orchard = (s) => (s.marker === 1 ? 'Second Breakfast' : 'the tree with a blank name');
function brand(k) {
  const { s, w, heard } = k;
  const year = s.last;
  const total = year.total,
    goal = year.bet;
  const surplus = total - goal;
  const alike = (w.proof & 5) === 5;
  const marked = (w.proof & 10) === 10;
  const all = alike && marked;
  const open = !!(w.open & 1);
  k.actor(H, 0, [31.736, 33.062, 0.127, -3.082], () => {
    if (!heard(0))
      return k.check(0, [
        [
          H,
          'The final count. ' + line(total) + '. I kept the little spot where you put your paw for ' + goal + '.',
        ],
        [
          H,
          surplus < 0
            ? 'The beans went down rather better than I expected. We had enough for all the guests.'
            : surplus > 0
              ? 'The last family went home with two tarts and my best earthenware dish.'
              : 'Exactly enough for the guest list. You have a very good nose.',
        ],
        [
          H,
          'Anise’s brother has sent two twigs. One he took away from here. One he grew over the bay. He wants to buy the name Windfall for the whole crop.',
        ],
        [
          H,
          'We’d get all the timber we need, and he’d get the name. But the fruit we keep couldn’t be called Windfall.',
        ],
        [
          H,
          'Before I tell her, I want you to try something with the two specimens in the wagon shed. Can you actually tell his from ours?',
        ],
      ]);
    if (!all)
      return k.tell([
        [
          H,
          'He left the bark on the twigs. I’d look above the graft and under it. Anise used to do that with her eyes shut.',
        ],
      ]);
    if (!open)
      return k.tell([
        [
          H,
          'What does the stamp tell you after you take the label off? The little press is at the end of the wagon.',
        ],
      ]);
    const decision = bit(s.means, 1);
    const text = decision
      ? 'A stamp held in common. That means half the timber and a permanent share in the work.'
      : 'A clean break. The road gets all the timber. I shall miss the old name.';
    k.ask(
      H,
      text + ' Do we send your mark back across the bay?',
      [['sign', 'Send the stamped wood']],
      () => {
        s.credit = decision ? s.credit & 7 : s.credit | 8;
        k.finish(
          [
            [H, 'I gave him your answer. He had an answer ready for yours.'],
            [A, 'You’ve been talking to him this whole time?'],
            [
              H,
              'He’s been putting fruit in my cups for nine years. He’s asking about his welcome in a roundabout way. Runs in the family.',
            ],
            [
              A,
              decision
                ? 'He can come and work. He can even use my name. He cannot have the good knife.'
                : 'He got what he asked for. I hope he knows he can still come in at the little gate.',
            ],
            'A drop of rain lands in the cup. Then another. Hob puts it outside the edge of the roof.',
            [
              H,
              'That’s the weather I remember. Go and see Mica on the saddle, before she does something expensive.',
            ],
          ],
          decision ? 1 : 2,
          total,
          surplus === 0 ? 3 : surplus > 0 ? 1 : 0,
        );
      },
      'Change the mark',
    );
  });
  for (const i of [0, 1]) {
    const at = i ? [46.302, 35.616, 0.119] : [43.79, 35.755, 0.117];
    k.site(
      'bay' + i,
      0,
      at,
      'specimen',
      () => (k.rat ? 'Turn over the root label' : 'Examine the new buds'),
      () => {
        const j = 2 * i + Number(k.rat);
        w.proof |= 1 << j;
        const detail = k.rat
          ? [
              i
                ? 'A little sun under the knot. Two long scratches and one short. A cutting rooted over the bay.'
                : 'The old split stamp from the nursery at Red Row. Anise’s cut, inside the collar.',
            ]
          : ['Cinnamon. A little bitter peel. The same double notch I remember on the old Russets.'];
        if ((w.proof & 15) === 15)
          detail.push('The pith in the middle is just the same. Only the label has changed.');
        k.say(detail);
      },
      { kind: i + 1 },
    );
  }
  for (const i of [0, 1]) {
    const split = i === 1;
    k.site(
      'seal' + i,
      0,
      [44.514 + i, 39.259, 0.042],
      'seal',
      split ? 'Join the two stamps' : 'Strike the single mark',
      () => {
        if (!all)
          return k.tell([
            'There’s a clip for a strip of bark. No use making a mark until I know what it stands for.',
          ]);
        s.means = (s.means & 5) | (split ? 2 : 0);
        w.open |= 1;
        k.say(
          [
            split
              ? 'Two marks on one piece of green wood. A road we make together. Neither tree gives up the name.'
              : 'One mark under the clean edge of the wood. The other shore gets the name and we get the timber.',
          ],
          'catch',
        );
      },
      { double: split, set: open && bit(s.means, 1) === split },
    );
  }
  if (!heard(0) || open) k.goal('price', open ? 'Take the stamped wood to Hob' : 'Meet Hob on the porch', 0, 3);
  else k.goal('brand', all ? 'Put a mark on the wood' : 'Compare the two sides of the bay', 0, 5);
  if (heard(0)) k.note('The harvest came to ' + line(total) + '. We promised ' + goal + '.');
  if (alike) k.note('Above the graft, both cuts smell of cinnamon. The same double notch.');
  if (marked) k.note('Below the graft, a split nursery stamp and a sun from across the bay.');
  if (all)
    k.note(
      'Two presses behind the wagon. An exclusive name buys all the timber. Sharing the mark means sharing the work.',
    );
}

export const rainPlots = [
  [
    [10.299, 17.659],
    [11.514, 25.629],
    [9.671, 26.718],
  ],
  [
    [28.068, 21.712],
    [27.716, 25.302],
    [26.541, 26.647],
  ],
  [
    [45.246, 17.482],
    [45.206, 23.937],
    [46.279, 25.488],
  ],
];
const courses = ['between the timbers', 'under the arch', 'round the second bend'];
const problems = [
  'The moss holds a pool of water at the upper end. A crosspiece would give the boots something to hold.',
  'Water stands under the arch. A drain through the grass could take it out under the hedge.',
  'It cuts the corner and spills on the turn. A little kerb would lead it round the post.',
];
const works = ['a sanded board', 'a grass drain', 'a turning kerb'];
function cloud(k) {
  const { s, w, heard } = k;
  const cleared = w.proof & 7;
  k.actor(M, 3, [27.168, 37.134, 0.092, -0.738], () => {
    if (!cleared)
      return k.check(0, [
        [
          M,
          'The first proper rain. All the old paths are streams, which is a pity because I had the plans for the streams all finished.',
        ],
        [
          M,
          'Take a cork from the high end of any pass. Let it out in the gutter, see where it stops, and try a remedy.',
        ],
        [
          M,
          'If it’ll run clear down to the little basket on the low side, I can use that route. I’ll mark any you prove.',
        ],
        [
          M,
          'I expect you’ve spotted the interesting possibility. What if the cheapest way to make a road is to give the water a different one?',
        ],
      ]);
    k.ask(
      M,
      'A free run on ' +
        names.filter((_, i) => bit(cleared, i)).join(' and ') +
        '. I can promise the builders that much. Shall I?',
      [['ready', 'Keep these crossings']],
      () => {
        s.survey = cleared;
        k.finish(
          [
            [M, 'Look at the stranger on the turntable.'],
            'In the middle of the road, with no cart and only one sock, Hob sits looking out across the grass.',
            [
              H,
              'I took the car as far as it went. It turns out I’ve been standing a good deal closer to the top than I’d supposed.',
            ],
            [H, 'I’d like to see the last bit. Can we make the decision here?'],
          ],
          cleared,
          w.marks,
          count(cleared) - 1,
        );
      },
      'Try the rain on another pass',
    );
  });
  for (const [i, sites] of rainPlots.entries()) {
    const [top, base, side] = sites;
    const running = bit(w.open, i),
      mended = bit(w.marks, i),
      caught = bit(cleared, i);
    k.site(
      'float' + i,
      3,
      [...top, 0.019],
      'stream',
      caught
        ? 'Read the line in the gutter'
        : running
          ? 'Check the mouth of the gutter'
          : 'Let a cork go downhill',
      () => {
        if (caught) return k.tell(['A clear stream. A thin line of mud marks the place where it used to pool.']);
        w.open |= 1 << i;
        k.say(
          [
            'The cork spins out into the water. A quick white flash ' + courses[i] + '.',
            mended
              ? 'It keeps going, down among the reeds.'
              : 'The water goes on. The cork has dropped out of sight.',
          ],
          'water',
        );
      },
      { kind: i, set: running },
    );
    k.site(
      'flood' + i,
      3,
      [...base, 0.027],
      'stream',
      mended ? 'Look into the new channel' : 'Follow the water',
      () => {
        if (mended)
          return k.tell(['The water runs off the edge where the builders left room for ' + works[i] + '.']);
        const seen = bit(w.touched, i);
        w.touched |= 1 << i;
        if (!seen)
          return k.say([
            problems[i],
            running
              ? 'There’s the cork. It’s going round and round.'
              : 'A little eddy. There’s a whole tin of corks at the top of the pass.',
          ]);
        if (i === 0 && k.rat)
          return k.tell([
            'All my weight won’t tip that board. The water might do it, if I could get it over the edge.',
          ]);
        if (i === 1 && !k.rat) return k.tell(['A very narrow gap. I can’t get my nose far enough in.']);
        if (i === 2 && !heard(5))
          return k.check(5, [
            'Two little sockets for a kerb, a turn apart. A shout from here would be heard at the other end.',
          ]);
        w.marks |= 1 << i;
        k.say(
          [
            [
              'The sharp new edge bites through the moss.',
              'A little jet of water shoots out under the bank.',
              'The kerb sits tight in its sockets. The little whirlpool comes to pieces.',
            ][i],
            running ? 'The cork bobs once and slips through.' : 'The water goes downhill again.',
          ],
          'water',
        );
      },
      { kind: i, low: true, set: mended },
    );
    k.site(
      'basket' + i,
      3,
      [...side, 0.024],
      'fish',
      caught ? 'Read the witness mark' : 'Search the little basket',
      () => {
        if (caught) return k.tell(['I’ve set one white cork on the edge of the basket.']);
        if (!running || !mended) return k.tell(['Brown water and grit. Nothing in the net.']);
        w.proof |= 1 << i;
        k.say(
          [
            'A wet cork. I can read the stamp from the head of the gutter.',
            [M, 'That’s a way for the water to get past the road. We can keep it if we build here.'],
          ],
          'water',
        );
      },
      { set: caught || (running && mended) },
    );
    k.contact('flood' + i, () => {
      if (!bit(w.touched, i) || mended) return;
      w.marks |= 1 << i;
      k.say(
        [
          [M, 'Together then. Keep your paw on the near end.'],
          'Something gives under the water. The line of bubbles points downhill.',
        ],
        'water',
      );
    });
    if (caught) k.note(names[i] + ' runs clear with ' + works[i] + '.');
    else if (bit(w.touched, i))
      k.note(mended ? 'The new channel will take a cork on ' + names[i] + '.' : problems[i]);
  }
  if (!heard(0) || cleared) k.goal('wet', cleared ? 'Make a promise to Mica' : 'Watch the rain with Mica', 3, 0);
  else k.goal('pass', 'Prove a way through the rain on any pass', 3, 3, 18.12);
  if (heard(0))
    k.note(
      'Try a float from the head of a pass, right down to the reed basket on the low side. Mica can help if I call.',
    );
}

const posts = [
  [12.12, 29.018],
  [29.127, 29.688],
  [43.709, 29.661],
];
export function roadReport(s, i) {
  const share = !bit(s.credit, 3);
  const rest = i === 0 ? s.tread >= 2 : i === 1 ? s.cut === 1 || s.cut === 2 : bit(s.hollow, 1);
  const plan =
    i === 0
      ? 'This pass has the gentlest rise. It follows the wind.'
      : i === 1
        ? 'This is the shortest line to the spring. It runs under the old tree.'
        : 'This is a longer road. The turn stays dry in most weather.';
  const risk = rest
    ? [
        'There’s timber for a sand strip up the full length.',
        'The way overhead is clear.',
        'Hooded lamps can stay on through the dark.',
      ][i]
    : [
        'A wet board will need a doubled hand line.',
        'Hob will have to pull the release at the low bough.',
        'A long evening crossing will need someone to light it.',
      ][i];
  const blossom = s.bridge === i + 1 && s.hedge < 2;
  const labour = share && !rest && s.fence < 2;
  const cost = blossom
    ? 'The flowering rope comes down unless somebody lends timber.'
    : labour
      ? 'The first party of travellers must help finish it.'
      : 'There’s room to keep the flowers and the old right of way.';
  return { plan, risk, cost, rest, blossom, labour };
}
function way(k) {
  const { s, w, heard } = k;
  const proposal = w.promise >= 1 && w.promise <= 3 ? w.promise - 1 : -1;
  const supported = bit(s.credit, 3) || bit(s.owned, 1) || count(s.survey & 7) >= 2;
  k.actor(H, 3, [28.69, 37.814, 0.086, 2.78], () => {
    if (proposal < 0)
      return k.check(0, [
        [
          H,
          'The pencil on the turntable was mine. I drew the shortest line, which is a perfectly reasonable first thing to draw.',
        ],
        [
          H,
          'I did it from the wrong end. It was a path from the spring to the house. I’ve been thinking about the return trip ever since.',
        ],
        [
          H,
          'There are stones at the bottom of the three paths. Push one into the grass beside a crossing Mica has tested. I’ll take your word for it.',
        ],
        [H, 'And the word of any friends you can put to work out there.'],
      ]);
    const r = roadReport(s, proposal);
    const safe = bit(w.open, proposal) || !r.blossom;
    const last = safe ? 'The flowers keep their crossing.' : 'The flowering crossing has to come down.';
    k.ask(
      H,
      names[proposal] + '. ' + last + ' Shall we start?',
      [['build', 'Lay the road here']],
      () => {
        s.path = proposal + 1;
        if (!safe) s.bridge = 0;
        if (bit(w.open, proposal)) s.means |= 4;
        k.finish(
          [
            'The first stone is laid on a dry patch of grass. By evening there is a line of them up the slope.',
            [
              M,
              'I put a hollow in each one to hold a spoonful of rain for the bees. It amounts to practically no water at all.',
            ],
            [V, 'My youngest has been taking swimming lessons.'],
            [P, 'Hob would like to go first. He wanted me to tell you he didn’t mind who went first.'],
            [H, 'Plover. I can hear you.'],
          ],
          proposal + 1,
          w.open,
          safe && r.blossom ? 1 : 0,
        );
      },
      'Look again',
    );
  });
  for (const [i, [x, z]] of posts.entries()) {
    const known = bit(s.survey, i) || !(s.survey & 7);
    const r = roadReport(s, i),
      saved = bit(w.open, i);
    const id = 'road' + i;
    k.site(
      id,
      3,
      [x, z, 0.027],
      'marker',
      () =>
        !known
          ? 'Examine the wet stone'
          : !bit(w.proof, i)
            ? 'Read the marks for ' + names[i]
            : proposal === i
              ? 'Test the foundation stone'
              : 'Set the stone for ' + names[i],
      () => {
        if (!known)
          return k.tell([
            'Nobody has tested this gutter. White marks on the other stones show which ones are safe.',
          ]);
        if (!bit(w.proof, i)) {
          w.proof |= 1 << i;
          k.say([
            r.plan,
            r.risk,
            r.cost,
            supported
              ? [M, 'If you want a hand, give one of those stones a shout. I guarantee an interesting result.']
              : [M, 'We’re short a party of builders. The first travellers will have to work too.'],
          ]);
          return;
        }
        w.promise = i + 1;
        k.toast(
          names[i],
          saved ? 'Two sets of paw prints round the stone.' : 'The stone holds. Hob is waiting at the turntable.',
          'catch',
        );
      },
      { set: i === proposal, safe: known, help: saved },
    );
    k.contact(id, () => {
      if (!known || !bit(w.proof, i) || saved) return;
      if (!supported && k.rat) return k.tell([[M, 'I need a little more weight on it than that.']]);
      w.open |= 1 << i;
      k.say(
        [
          [
            A,
            supported
              ? 'I’ve brought my brother. Please don’t say anything about his feet.'
              : 'I’ve asked the first passengers to take a turn with the boards. They will.',
          ],
          'Small wet footprints appear next to mine.',
          [M, 'There’s your extra timber. We can leave the rope alone.'],
        ],
        'catch',
      );
    });
  }
  k.goal(
    'vote',
    !heard(0) || proposal >= 0
      ? proposal >= 0
        ? 'Give Hob the route'
        : 'Meet Hob on the turntable'
      : 'Mark a crossing that ran clear',
    3,
    !heard(0) || proposal >= 0 ? 0 : [28, 30],
    proposal >= 0 ? 4.47 : 17,
  );
  if (heard(0))
    k.note(
      'Proved in the rain, ' +
        names.filter((_, i) => bit(s.survey, i)).join(' and ') +
        '. The marks are on the low side of each crossing.',
    );
  if (proposal >= 0) k.note('My proposal is ' + names[proposal] + '. I can change it before Hob agrees.');
}

function passenger(k) {
  const { w, s, heard } = k;
  const which = s.path >= 1 && s.path <= 3 ? s.path - 1 : 1;
  const top = bit(w.proof, which);
  const letOut = heard(3);
  if (!letOut) {
    if (!top) {
      rig(k, {
        rider: true,
        ready: heard(0),
        route: which,
        finish() {
          w.tool = 2;
          k.say([
            [H, 'Stop. Just here.'],
            'The wheels settle back against the stones. Hob waits long enough for me to hear the grass drying.',
            [H, 'Well. That works. I wanted to try the brake without Plover having to suggest it.'],
            [H, 'Can you take me to the old spring? I’d like to get out at the well.'],
          ]);
        },
      });
    } else k.site('cart', 3, [28, 36, 0.091, PI], 'cart', null, null, { load: 3, follow: true });
    if (!w.tool)
      k.actor(H, 3, [28.822, 36.851, 0.096, -2.577], () => {
        k.check(0, [
          [
            H,
            'I’m going to tell you something, and I’d like you to be polite about it. I’m afraid of going over the edge.',
          ],
          [H, 'I can tell you how wide the road is. I helped build it. It hasn’t helped.'],
          ['You', 'You can stop it. I’ll wait.'],
          [H, 'Yes, I was getting to that. I should like the strap in my own paw.'],
        ]);
      });
    else k.site('aloneHob', 3, [28, 36, 0.1], 'trail', null, null);
    k.actor(P, 3, [26.719, 36.532, 0.088, 1.173], () => {
      k.tell([
        [P, 'I’ve put the traces on the turntable again. Follow the wheel chalk for ' + names[which] + '.'],
        [
          P,
          which === 1 && s.cut === 3
            ? 'If the bough is low, double that rope and give Hob the word. He can let the seat down on his own.'
            : 'The controls are all within reach of his paws. I measured him. Twice.',
        ],
      ]);
    });
    k.site('well', 3, [28, 9.117, 0.104], 'cup', top ? 'Hand Hob the release' : 'Smell the spring water', () => {
      if (!top)
        return k.tell([
          'Cold and full of iron. The painted stone here is exactly level with the bottom of the cart.',
        ]);
      k.check(
        3,
        [
          [H, 'Just a moment.'],
          'He takes the end of the strap and pulls it towards him. The buckle falls into his lap. The cart doesn’t move.',
          [H, 'Give me a little time to get across to the seat. I’ll meet you there.'],
        ],
        'catch',
      );
    });
  } else {
    k.site(
      'cart',
      3,
      [26.699, 9.737, 0.025, -1.143],
      'cart',
      'Look at the empty seat',
      () => k.tell(['The buckle and the good sock. One’s been polished and the other’s been patched.']),
      { load: 4 },
    );
    k.actor(H, 3, [42.843, 8.072, 0.479, 0.408], () => {
      k.finish(
        [
          [H, 'There was a view from here.'],
          'I stand on tiptoe and look over the grass. The bay shines like the bottom of a cup.',
          [
            H,
            'It came with a wall the height of my nose. I used to climb on my mother’s shoulders and ask her who owned all that water.',
          ],
          ['You', 'Who did?'],
          [H, 'According to her, one very small fish. She could tell when I’d had enough of asking.'],
          [H, 'I can see over the wall now.'],
          'We stay until the shadows of the trees reach our toes.',
          [H, 'I’ll drive myself down. You go and see what’s happened to your apple.'],
        ],
        which + 1,
        s.winch,
        1,
      );
    });
  }
  if (!w.tool) k.goal('harness', heard(0) ? 'Give Hob the front strap' : 'Meet the first passenger', 3, 0);
  else if (!top) k.goal('trip', 'Take Hob up ' + names[which], 3, 2 + which, 6.856);
  else if (!letOut) k.goal('spring', 'Bring the cart to the high spring', 3, [28, 8], 4.681);
  else k.goal('seat', 'Sit with Hob at the sea seat', 3, 5);
  if (w.tool && !letOut) k.note('Hob has the front buckle. The cart stops when he wants it to.');
  if (which === 1 && s.cut === 3 && w.tool && !top)
    k.note('The passenger can let the seat down once the line is doubled and I give the word.');
}

function apple(k) {
  const { s, w, heard } = k;
  const [d, x, z] = ownPlace(s);
  const finish = () => {
    const share = w.promise === 1;
    const empty = s.last.total === 0;
    const special =
      s.log[5]?.out === 2
        ? 'It has a sharp little taste of the first Russet.'
        : 'The skin smells of ' + sorts[s.seed] + '. There’s something under that I’ve never smelled before.';
    k.finish(
      [
        share
          ? 'I turn the unmarked side of the apple towards her. She takes a very small bite.'
          : 'I take the first bite. Anise has a way of watching people eat that makes them want to take a second bite.',
        special,
        [A, 'The car’s going down. What shall I put in the crate?'],
        [
          'You',
          empty
            ? 'There are still the cuttings.'
            : s.last.total > s.first.total
              ? 'As many apples as will fit. Leave room for a few cuttings.'
              : 'Some from every row that bore. The rest we can send in little pots.',
        ],
        [A, 'My brother would like to know if I want to visit him some time.'],
        ['You', 'Are you going to?'],
        [A, 'We’ve fixed a day. I told him I had to ask you something first.'],
        [A, 'If I go away, who’s going to remember where I’ve buried things?'],
        'I show her the little pile of stones I’ve made beside the tree.',
        [A, 'Oh. Good.'],
        'She places the last pip in the hollow between us. For once she lets me see exactly where it goes.',
        [
          'The Borrowed Orchard',
          'The new road stays open. The two seats, at the porch and above the bay, are good places to wait for a change of season.',
        ],
      ],
      share ? 1 : 2,
      s.marker,
      3,
    );
  };
  k.actor(A, d, [x + 1.196, z + 1.069, 0.021, -1.813], () => {
    if (!heard(0))
      return k.check(0, [
        [A, orchard(s) + '. The first whole apple off it.'],
        [A, 'I was going to bring it down to meet you. I sat on both my feet until the feeling went away.'],
        [A, 'There’s a bruise. I haven’t touched it.'],
      ]);
    if (!w.promise)
      return k.tell([
        [A, 'The one on the lower branch. I can still see the place where the first leaf came out.'],
      ]);
    finish();
  });
  k.site(
    'second',
    d,
    [x - 0.393, z + 0.398, 0.163],
    'second',
    w.promise ? 'Look at the little hollow' : 'Pick the second apple',
    () => {
      if (!heard(0)) return k.tell(['There’s a jay holding herself very still beside the tree.']);
      if (w.promise) return k.tell(['The pip will fit just here.']);
      k.ask(
        'The first bite',
        'The skin is cool. There’s a brown spot on one side, just as there was when the crate came down.',
        [
          ['offer', 'Offer the first bite to Anise'],
          ['bite', 'Taste the bruise first'],
        ],
        (id) => {
          w.promise = id === 'offer' ? 1 : 2;
          finish();
        },
        'Leave it on the tree for now',
      );
    },
    { kind: s.seed },
  );
  k.goal('plant', heard(0) ? 'Pick the first apple from my tree' : 'Find Anise by my tree', d, [x, z], 4.208);
  k.note('My tree is at ' + districts[d] + '. There’s still a little ring of stones round the roots.');
}

export const legacy = [
  {
    play: brand,
    past: (r, s) => [
      'The second year gave ' + line(s.last?.total ?? 0) + '.',
      r.out === 1
        ? 'Both shores can use the name Windfall. Both have a share in the work.'
        : 'The old name crossed the bay for a cargo of timber.',
    ],
  },
  { play: cloud, past: (r) => 'Proved in the rain. ' + names.filter((_, i) => bit(r.out, i)).join(' and ') + '.' },
  {
    play: way,
    past: (r) =>
      'The builders gave the road to ' +
      (names[r.out - 1] ?? 'the hill') +
      '. Little cups in the stone hold rain for the bees.',
  },
  {
    play: passenger,
    past: () =>
      'Hob asked to try the brake himself. We looked over the wall all the way to the far side of the bay.',
  },
  {
    play: apple,
    past: (r) =>
      r.out === 1
        ? 'I gave Anise the first bite. She let me see where she buried the pip.'
        : 'I ate the bruise first. Anise and I shared the rest.',
  },
];

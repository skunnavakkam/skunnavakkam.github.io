import { bits, pulse, vibration, cast, corners, objection } from './chorus-rules.js';
import { beside, spot } from './chorus-places.js';

const invitations = [
  [
    'Ozzie',
    'I can get her top billing. If she lets them hear her first, nobody can say she came by that key because her brother runs the place.',
    'Offer a public opening',
  ],
  [
    'Tess',
    'She and I could do it with the screen down. She’d have the stage to herself. I wouldn’t say her name.',
    'Offer a closed rehearsal',
  ],
  [
    'Nibs',
    'If I bring a bottle of seltzer and the feet off a music stand, I think we could get a very satisfactory noise. No audience.',
    'Offer an unpromising duet',
  ],
];
function visit(k) {
  const { p } = k;
  k.task('plan', 'sun', p.offer ? 'Hear a different invitation' : 'See what the others have planned');
  if (p.offer) k.task('pod', 'garden', 'Visit Frida in the eastern pod');
  k.note('Frida wants some time to think. The other three are making plans for her in the sunroom.');
  for (const [i, [name, text]] of invitations.entries()) if (p.seen & (1 << i)) k.note(name + ' · ' + text);
  if (p.offer) k.note('I’ve agreed to float ' + invitations[p.offer - 1][0] + '’s idea first.');
  const places = ['sofa', 'bay', 'wall'];
  invitations.forEach(([who, offer, label], i) => {
    k.actor('visit' + i, places[i], who, () => {
      if (!(p.seen & (1 << i))) return k.look(1 << i, [[who, offer]]);
      if (p.offer === i + 1) return k.tell([[who, 'I’ll stay here. Give her a little room.']]);
      k.ask(
        who,
        'Is that the one you think she’ll take?',
        [
          ['yes', label],
          ['no', 'Let her know without recommending it'],
        ],
        (id) => {
          p.choice = id === 'yes' ? i + 1 : 0;
          p.offer = i + 1;
          k.say([
            [
              who,
              id === 'yes'
                ? 'You really think so? I’ll put my good shoes on.'
                : 'Just as well. Do you know how hard it is to ask a friend for a favour?',
            ],
          ]);
        },
        'Let me think about it',
      );
    });
  });
  k.actor('frida', 'podL', 'Frida', () => {
    if (!p.offer)
      return k.tell([
        [
          'Frida',
          'If you’re going past the sunroom you can tell them the windows are open. I can see the way my brother’s tail moves when he’s organising something.',
        ],
      ]);
    const opener = [
      'An opening number. With a roomful of strangers looking up at the one thing I can’t do any more.',
      'An empty stage behind a curtain. How do I know when to come in if I can’t see the other player?',
      'Seltzer and a couple of chair legs. Is anybody else invited? No? Yes. Please.',
    ][p.offer - 1];
    k.end(
      [
        ['Frida', opener],
        [
          'Frida',
          'I can still hear a train across the street. I can’t pick a voice out of a crowded room any more. I don’t know what else is going.',
        ],
        ['Frida', 'Worse things have happened to rats. Better things have happened to drummers.'],
        [
          'Frida',
          p.offer === 3
            ? 'So I’d like to try that duet.'
            : 'I want a duet. One person to look at. Let me choose when anybody else comes.',
        ],
        [
          'Frida',
          'There’s something under the Rat Park bed. Bring small feet. And let me be the one to tell my brother.',
        ],
      ],
      p.offer,
      p.choice,
    );
  });
}

function soft(k) {
  const { p } = k;
  k.task('springs', 'bed', p.seen & 1 ? 'Match the pressure under the bed' : 'Slip under the hanging bed');
  k.note('Frida wants to see and feel a second player. She asked me to leave the news about her hearing to her.');
  if (p.seen & 1) {
    k.note(
      'The five pulses in the lining are one, two, one, two, three. Each upright hammer adds two here and one on the next stroke. The fifth wraps to the first.',
    );
    k.note('The teeth currently tap ' + pulse(p.mask).split('').join('  ') + '.');
  }
  k.actor('guide', 'throw', 'Frida', () =>
    k.tell([
      [
        'Frida',
        'If I leave a spoon against the side of the bed I can tell who’s come to play before they say hello. Can you find the row of teeth underneath?',
      ],
    ]),
  );
  k.add(
    'plates',
    'sleep',
    'bridge',
    () => (k.rat ? 'Press a paw to the bridge' : 'Look under the daybed'),
    () => {
      if (!k.rat || k.pos.z < 46.584 || k.pos.y > 0.201)
        return k.toast('The daybed', 'Something ticks in the narrow gap under the cushions.');
      if (!(p.seen & 1)) {
        k.hear(vibration, 'heel');
        return k.look(1, [
          [
            'Padded bridge',
            'A comb of soft brass runs the length of the bed. Five pulses in the lining. One tap, two taps, one, two, three.',
          ],
          [
            'Frida',
            'The five hammers out on the rug go from west to east. An upright one gives two taps of its own. As it falls back, it gives one on the next stroke.',
          ],
          ['Frida', 'The last one ticks over into the first. Match the lining and try the bridge again.'],
        ]);
      }
      const current = pulse(p.mask);
      k.hear(current, 'heel');
      if (current !== vibration) return k.toast('Under the bed', current.split('').join('   ·   '));
      k.end(
        [
          [
            'Padded bridge',
            'The wood under your toes vibrates. At the other end of the bed someone picks out the figure on the brass comb.',
          ],
          ['Frida', 'That’s it. Once more.'],
          [
            'Frida',
            'When they decided I couldn’t follow the band they took out my floor and put in an easier one. Nobody asked what the old one was for.',
          ],
          [
            'Frida',
            'I could play the shoes off any of them on this. Would you like to try? There’s a bass treadle by the hanging chairs.',
          ],
        ],
        0,
        p.mask,
      );
    },
    { row: p.mask, under: true },
  );
  const row = bits(p.mask, 5);
  row.forEach((on, i) => {
    const where = [-14.039 + i * 1.037, 0.015, 45.317, Math.PI];
    k.add(
      'lever' + i,
      where,
      'rocker',
      (on ? 'Lower' : 'Raise') + ' hammer ' + (i + 1),
      () => {
        p.mask ^= 1 << i;
        const trace = pulse(p.mask);
        k.hear(trace, 'heel');
        k.toast('From the rug', trace.split('').join('   ·   '), true);
      },
      { lane: i % 4, row: 1 << (i % 4), enabled: on === 1 },
    );
  });
}

function boots(k) {
  k.task('bass', 'chairs', 'Try the bass treadle');
  k.note(
    'Frida has her bridge back. Her left heel gives the downbeat. The other foot plays just behind the drum.',
  );
  k.actor('frida', beside('sail', -0.572, -0.142), 'Frida', () =>
    k.tell([
      [
        'Frida',
        'I’ve always wanted to try the bit in the middle with somebody who could scratch the strings at the same time.',
      ],
    ]),
  );
  if (k.r[9].choice === 3)
    k.actor('bass', beside('sail', 0.577, -0.219), 'Nibs', () =>
      k.tell([
        [
          'Nibs',
          'She said I could play as long as I sat where she could see my feet. Both of them. I took my good socks off specially.',
        ],
      ]),
    );
  k.perform('song', 'sail', 4, 'Frida', 'Play with Frida', (result) => {
    k.end(
      [
        ...(k.r[9].choice === 3
          ? [
              [
                'Nibs',
                'I bought a bottle of seltzer for the duet. It was such a good one I finished it on the way.',
              ],
            ]
          : [
              [
                'Frida',
                'The bit I like about playing with a cat is the tail. I can see the next beat coming before your feet know about it.',
              ],
            ]),
        [
          'Frida',
          result.flourish
            ? 'Did you feel that last one under the floor? I was going for the soles of your feet.'
            : 'That little skip is mine. You’ll have to take credit for what happened afterwards.',
        ],
        [
          'Frida',
          'Tomorrow I might want a room full of people to see me do that. Tonight I want to tell one person I’m frightened.',
        ],
        ['Frida', 'Come to the middle of Bayes House. Give me a moment with Ozzie before anybody else comes in.'],
      ],
      result.flourish ? 1 : 0,
    );
  });
}

const voices = [
  ['Ozzie', 'trayB'],
  ['Tess', [1.385, 0.043, 32.962, 0.23]],
  ['Nibs', 'bowlB'],
  ['Frida', [1.392, 0.043, 35.398, -2.45]],
];
export function hearers(here, rat) {
  const { x, z, y } = here;
  return voices.map(([, loc]) => {
    const [a, h, b] = spot(loc);
    return Math.hypot(a - x, b - z, h - y) < (rat ? 0.916 : 1.714);
  });
}
function coat(k) {
  const { p } = k;
  const jobs = [
    'Give Tess and Nibs the opening call',
    'Call only the two siblings',
    'Squeak once for Ozzie alone',
  ];
  const progress = Math.min(2, p.order.length);
  k.task('word', 'tables', p.seen & 1 ? jobs[progress] : 'Find the four brass cups');
  k.note('Frida wants a private conversation with Ozzie. He thinks they’re just setting places for rehearsal.');
  if (p.seen & 1) {
    k.note(
      'Call with F beside the cups. Tess and Nibs together to give them a little space, the two siblings together, then a soft squeak only for Ozzie.',
    );
    k.note(
      'The four cups pick up the caller’s weight through the floor. A meow travels about twice as far as a squeak.',
    );
  }
  const lines = [
    'I have a loose tooth. I thought you’d like to know, in case you need me to chew something before tomorrow.',
    'We can go out in the corridor and sing the loud bit if it would help.',
    'There are sounds I can shut out simply by eating a biscuit. I have several in reserve.',
    'I’d like the two of them to step away together. Let them know with a call, just for them. Then call my brother and me together. One quiet squeak for him alone will do the rest.',
  ];
  voices.forEach(([who, where], i) => {
    const mark = spot(where);
    k.actor('coat' + i, mark, who, () => {
      if (i !== 3) return k.tell([[who, lines[i]]]);
      k.look(1, [
        ['Frida', lines[i]],
        [
          'Frida',
          'These cups pick up a call through the floor. A squeak carries less than a meow. I’ll feel it on my end.',
        ],
      ]);
    });
    k.add('cup' + i, beside(mark, -0.142, 0.124), 'listener', null, null, {
      lane: i,
      sense: () => hearers(k.pos, k.rat)[i],
    });
  });
  k.call(() => {
    if (!(p.seen & 1) || !k.grounded) return;
    const caught = hearers(k.pos, k.rat);
    const names = voices.filter((v, i) => caught[i]).map(([name]) => name);
    if (!names.length) return;
    const mask = caught.reduce((v, x, i) => v + (x ? 1 << i : 0), 0);
    if (mask !== [6, 9, 1][progress] || (progress === 2 && !k.rat)) {
      k.toast('The cups stir', names.join('   ·   '));
      return;
    }
    if (progress < 2) {
      p.order += progress;
      k.toast('The cups stir', names.join('   ·   '), true);
      return;
    }
    k.end(
      [
        [
          'A coat on a chair',
          'Two little bodies under the coat. Its hem lifts. Somebody has gone round the long way to get in.',
        ],
        [
          'Ozzie',
          k.r[9].extra === 1
            ? 'When the cat said you might like to go on first I put another light up. That was me with the hammer last night.'
            : k.r[9].choice === 1
              ? 'The cat said you’d heard about the opening. I nearly put another light up.'
              : 'I thought if I announced the prize you’d come back and play.',
        ],
        ['Frida', 'You did get me back. You also made me dread coming through the door. Both things can happen.'],
        ['Ozzie', 'I can take it down. I can ask the committee to forget it.'],
        [
          'Frida',
          'You can get me a chair. I want to see whether four of us can still sit in a room. Try the sunroom first.',
        ],
      ],
      k.r[9].choice,
    );
  });
}

function view(k) {
  const { p } = k;

  const where = [
    [-4.189, 0.043, 33.806],
    [-3.118, 0.043, 34.823],
    [-4.142, 0.044, 35.924],
    [-5.273, 0.044, 34.791],
  ];
  const at = (seat) => beside(where[seat], 0.025, -0.021, 0.05);
  k.task('places', 'sun', p.order.length < 4 ? 'Seat ' + cast[p.order.length] : 'Try the circle');
  k.note(
    'From the door the chairs go clockwise to the hearth, window and sofa. Touch a seat to recall its player and everyone who came after.',
  );
  const wishes = [
    'I want to see the bottom of the bass, right across from me. I can keep up as long as I see the player’s hand.',
    'There’s an opening at the door and one at the window. Put me clear of both or my bass sticks into the path.',
    'I need Nibs immediately clockwise of me, on the short joint. And I can’t sit in the draught by the door.',
    'I’ll sit anywhere. I’ve got a tail like a wet pencil. It won’t get in anybody’s way.',
  ];
  for (const [i, name] of cast.entries()) {
    const seat = p.order[i];
    if (p.seen & (1 << i)) k.note(name + ' · ' + wishes[i]);
    const spots = [
      [-5.998, 0.046, 34.109],
      [-5.495, 0.046, 33.195],
      [-2.806, 0.046, 33.508],
      [-5.842, 0.046, 35.835],
    ];
    k.actor(
      'seat' + i,
      seat == null ? spots[i] : at(seat),
      name,
      seat == null ? () => k.look(1 << i, [[name, wishes[i]]]) : null,
    );
  }
  where.forEach((pos, i) => {
    const who = p.order.indexOf(String(i));
    const label = who < 0 ? cast[p.order.length] + ' · ' + corners[i] : 'Recall ' + cast[who];
    k.add(
      'chair' + i,
      pos,
      'pouf',
      label,
      () => {
        if (who >= 0) {
          p.order = p.order.slice(0, who);
          return k.toast('A space opens', cast[p.order.length] + ' waits for a seat.', true);
        }
        const whoNow = p.order.length;
        p.order += i;
        p.seen |= 1 << whoNow;
        k.say([[cast[whoNow], wishes[whoNow]]]);
      },
      { lane: i, enabled: who >= 0, reach: 0.876 },
    );
  });
  k.add(
    'room',
    'bay',
    'gram',
    'Try the circle',
    () => {
      const no = objection(p.order);
      if (no) return k.tell([['From the middle', no]]);
      k.end(
        [
          ['Ozzie', 'One song without the committee. No announcement. I promise.'],
          ['Nibs', 'Two songs. If it’s awful, we can’t leave it like that. If it’s good, we’ll need another one.'],
          [
            'Frida',
            'Let’s start with the fast one in Darwin Den. If I kick your chair it’s because it’s next to mine.',
          ],
          ['Nibs', 'An observation I shall have carved on my stone.'],
        ],
        0,
        0,
        p.order + p.order,
      );
    },
    { row: p.order.length === 4 ? 15 : 0 },
  );
}

function reel(k) {
  k.task('song', 'den', 'Play the fast one');
  k.note('Frida picked the little stand in Darwin Den. Three notes fit in one long beat.');
  k.actor('frida', beside('songD', -0.53, -0.206), 'Frida', () =>
    k.tell([['Frida', 'A heel, a toe. Three little notes to each. Tess does a turn in the middle.']]),
  );
  k.actor('tess', beside('songD', 0.56, -0.232), 'Tess', null);
  k.perform('song', 'songD', 5, 'Frida', 'Give them the downbeat', (result) => {
    k.end(
      [
        ['The little room', 'Nibs kicks Frida’s chair back. A few gold hairs stand up along her cheek.'],
        ...(k.r[9].choice === 2
          ? [
              [
                'Tess',
                k.r[9].extra
                  ? 'I kept the curtain. If I put the rod at the other end you can shut the audience out and keep me in.'
                  : 'I’ve hung the curtain behind the band. That way she can keep her window.',
              ],
            ]
          : []),
        [
          'Ozzie',
          'There’s a room like this behind the stage. The whole band can have it for six evenings. Then whoever has the key decides.',
        ],
        ['Tess', 'If I take a Wednesday I have to leave before I get here.'],
        ['Frida', 'You may think that’s impossible. You haven’t seen her Wednesday.'],
        ['Ozzie', 'We used to settle the calendar round the long desk at the other end of this room.'],
      ],
      result.flourish ? 1 : 0,
    );
  });
}

export const feet = [visit, soft, boots, coat, view, reel];
export const sleeveThree = [
  (a) => [
    a.choice === 3
      ? 'Frida accepted Nibs’s offer of a duet.'
      : (a.extra ? 'I recommended ' : 'I passed on the offer of ') +
        (a.choice === 2 ? 'an empty stage' : 'top billing') +
        '. Frida wanted somebody to look at.',
    'She wants to tell her brother about her hearing herself.',
  ],
  () => [
    'Under the bed, Frida’s bridge translated pressure into five soft taps. The old floor was an instrument.',
  ],
  () => [
    'Frida played the bass with her heels. Tomorrow she might want a crowd. Tonight she wanted to see Ozzie alone.',
  ],
  () => ['The two of them sat under a coat while Tess and Nibs took the corridor. Ozzie promised a chair.'],
  () => ['Tess sees the bass. Frida shares a rail with Nibs. There’s a place for all four.'],
  () => [
    'The band has six evenings behind the stage. After that the holder of the key decides who gets a rehearsal.',
  ],
];

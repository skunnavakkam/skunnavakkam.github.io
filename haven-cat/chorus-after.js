import { bits, emptyRoom, evidence, wards, lock, composeAnswer, signature } from './chorus-rules.js';
import { spell, imprint, letters, wheelTune } from './chorus-music.js';
import { beside } from './chorus-places.js';

function chair(k) {
  const { p } = k;
  const observed = evidence(p.notes);
  k.task('experiment', 'west', 'Find out who plays the first four notes');
  k.note(
    'There was one chair in the back row. Ozzie carried it in and out of Rat Park every night. He never sat down.',
  );
  if (p.seen & 1)
    k.note(
      'Run the chair on its own. Try to get all four notes. Then leave everything unchanged except one part at a time. What has to be there?',
    );
  const log = [];
  for (let i = 0; i < 8; i++)
    if (p.notes & (1 << i)) {
      const [occupied, open, reed] = bits(i, 3);
      log.push(
        (occupied ? 'Weighted' : 'Empty') +
          ' · ' +
          (open ? 'open' : 'shut') +
          ' · ' +
          (reed ? 'reed' : 'bare') +
          ' · ' +
          (spell(emptyRoom(i).sound) || 'quiet'),
      );
    }
  if (log.length) k.note('Played so far\n' + log.join('\n'));
  k.actor('tess', 'stageR', 'Tess', () =>
    k.look(1, [
      [
        'Tess',
        'Someone’s got a reed under the chair. It’s connected to the door. Try the chair on its own, with nobody playing.',
      ],
      [
        'Tess',
        'If those notes are coming from the woodwork, we ought to be able to make them stop. One change at a time. The door, the reed, the seat.',
      ],
      ['Tess', 'Ozzie’s put an old bag of books by the cushion to save us sitting down.'],
    ]),
  );
  const [weight, open, reed] = bits(p.mask, 3);
  const row = [
    [
      'westM',
      'chair',
      weight ? 'Lift the bag' : 'Weight the chair',
      weight ? 'An empty seat.' : 'The springs dip.',
    ],
    ['westL', 'door', open ? 'Shut the door' : 'Open the door', open ? 'The latch clicks.' : 'The arm lifts.'],
    [
      'westR',
      'fork',
      reed ? 'Slip the reed out' : 'Slide the reed in',
      reed ? 'Bare wood.' : 'A reed joins the brass tongue.',
    ],
  ];
  row.forEach(([loc, kind, label, text], i) => {
    k.add(
      'chair' + i,
      loc,
      kind,
      label,
      () => {
        p.mask ^= 1 << i;
        k.pluck('heel', [60, 67, 71][i], i);
        k.toast('The last chair', text, true);
      },
      { enabled: !!(p.mask & (1 << i)), pattern: '032', lane: i },
    );
  });
  k.add(
    'spring',
    'audience',
    'gram',
    'Let the spring go',
    () => {
      const now = emptyRoom(p.mask & 7);
      if (now.sound) k.hear(now.sound, 'rose', [62, 66, 69, 71]);
      p.notes |= 1 << (p.mask & 7);
      const proof = evidence(p.notes);
      if (proof.every(Boolean)) {
        k.end([
          [
            'The last chair',
            'The bag drops. A reed catches on the closing door. Four little notes, from the tail to the whiskers. No one touches an instrument.',
          ],
          [
            'Ozzie',
            'Nibs sat there. I shut the door. That’s the first four. I’ve been asking everybody who wrote the sound of my own chair.',
          ],
          [
            'Nibs',
            'Your mother used to leave her last dance unfinished. The chair would ask the question. The last guest through the door got to write the answer.',
          ],
          ['Frida', 'So both things she said were true. The writer gets the key. Give it to the last guest.'],
          ['Ozzie', 'I’ve had it in my pocket for six months. I kept a seat for everybody but me.'],
          [
            'Ozzie',
            'You came in after I did, cat. I’d like to sit down this time. Will you decide how the key should work?',
          ],
        ]);
        return;
      }
      const result = now.sound ? spell(now.sound) : 'Quiet wood.';
      const known = ['weight', 'door', 'reed'].filter((x, i) => proof[i]);
      k.toast(
        result,
        known.length ? 'I’ve isolated the ' + known.join(' and ') + '.' : 'The cylinder keeps the sound.',
        true,
      );
    },
    { row: observed.reduce((t, v, i) => t + (v ? 1 << i : 0), 0) },
  );
}

const keepers = ['', 'Ozzie', 'Nibs', 'Tess', 'Frida'];
export function keyPolicy(choice, extra) {
  const who = keepers[extra] || 'Frida';
  return choice === 1
    ? 'The room key belongs to ' + who + '.'
    : choice === 3
      ? 'The four players have keys and the outside catch stays open.'
      : 'The four of them have keys. A visitor still knocks.';
}
const reactions = [
  '',
  'Ozzie says he will leave his good drill outside as a sign that he’s home. He looks mildly surprised at the word.',
  'Nibs takes the key on the very end of his tail. Everybody will have to come when he’s playing. He thinks this is a wonderful arrangement.',
  'Tess turns the key three times and tries the outside sill. The room is hers. Anybody with a hurt wing can wake her up.',
  'Frida closes the door. Everyone waits. A moment later, four feet rap on the other side. She opens it again herself.',
];
function locksmith(k) {
  const { p } = k;
  const row = bits(p.mask, 6);
  const policy = lock(p.mask);
  const chosen = row.findIndex((v, i) => i > 0 && v);
  const place = ['backstage', 'westL', 'westM', 'westR', 'audience', 'latch'];
  const losses = [
    'The outside catch admits anyone, even in bad weather. It needs all four keyholders so somebody can always come and close up.',
    'I’d like to own a room for once. It feels like a great deal of work and I suspect I’d be awfully good at it.',
    'I’d have rehearsals at very peculiar hours. Visitors at those hours too. You should take that into account.',
    'Somebody without a key could always knock. Some nights you won’t be able to hear them for the rain.',
    'If I share my key I’m sharing the decision about when the room is quiet. There’s a difference.',
    'There’s a key here for you. If you want the room to belong to the players, take it out of the ring before you go.',
  ];
  k.task('lock', 'west', 'Give the room a new lock');
  k.note('The last guest answers the chair. Ozzie sat down. He offered me the key.');
  k.note(
    'One key can turn alone, or all four players can share it. The outside catch by the speaker needs all four. A guest’s key must go back.',
  );
  if (p.mask) k.note('On the ring · ' + wards.filter((x, i) => row[i]).join(', '));
  const handles = wards.map((who, i) => (i === 0 ? 'outside catch' : i === 5 ? 'guest key' : who + '’s key'));
  for (let i = 0; i < 6; i++) {
    k.add(
      'ward' + i,
      place[i],
      'key',
      () => (row[i] ? 'Unhook ' : 'Hang ') + handles[i],
      () => {
        p.mask ^= 1 << i;
        k.pluck('glass', 62 + i * 2, i % 4);
        if (!(p.seen & (1 << i))) k.look(1 << i, [[i === 0 || i === 5 ? 'Ozzie' : keepers[i], losses[i]]]);
        else
          k.toast('The ring', wards.filter((v, n) => p.mask & (1 << n)).join('   ·   ') || 'An empty ring.', true);
      },
      { lane: i % 4, design: i, enabled: !!row[i] },
    );
  }
  k.actor('oz', 'stageR', 'Ozzie', () =>
    k.tell([
      [
        'Ozzie',
        'A key for one player, or one apiece for all four. Otherwise somebody will always be asking the two who didn’t get keys why they didn’t.',
      ],
      [
        'Ozzie',
        'With all four you can fit an outside catch, too. It’s at the back, beyond the speaker. The visitor’s key comes off. I’m afraid even if I like the visitor.',
      ],
    ]),
  );
  k.add(
    'lock',
    'stageM',
    'lock',
    'Turn the lock',
    () => {
      if (!policy)
        return k.tell([
          [
            'The lock',
            row[5]
              ? 'The guest key is holding it open.'
              : row[0]
                ? 'The outside catch needs all four players.'
                : 'One slot for a keeper. Four slots for a band. The ring is between them.',
          ],
        ]);
      k.ask(
        'Ozzie',
        keyPolicy(policy, chosen) + ' Are these the keys you want us to cut?',
        [['yes', 'Cut those keys']],
        () => {
          const words =
            policy === 1
              ? reactions[chosen]
              : policy === 3
                ? 'Tess puts her head through from the outside. Frida unrolls a little screen beside her chair and knocks politely on her own side of it.'
                : 'They try their keys in turn. Someone taps on the outside. All four of them open the door at once.';
          k.end(
            [
              ['The cut keys', words],
              [
                'Frida',
                'You still have the last dance to write. The question goes D J K F. You don’t have to answer in the same words.',
              ],
              [
                'Tess',
                'There’s a treadle between the fires just waiting to disagree with you. I’ll bring the line you played for me.',
              ],
            ],
            policy,
            policy === 1 ? chosen : 0,
          );
        },
        'Change the ring',
      );
    },
    { row: p.mask },
  );
}

function finalLine(k) {
  const { p } = k;
  const take = k.r[2].line || imprint;
  k.task('answer', 'terrace', 'Write an answer to the chair');
  k.note(
    'The hinge goes between the two halves. Use each key once on each side. Change feet at the hinge. No key can occupy the same place in both halves. Finish on D.',
  );
  k.note('Tess remembers the experiment · ' + signature(take));
  k.actor('tess', 'fireL', 'Tess', () => {
    k.hear(take, 'reed');
    k.look(1, [
      ['Tess', signature(take) + '. Recognise that? It’s where we started. I’ve kept it.'],
      [
        'Tess',
        'You play your answer while I pass it back to you. Two groups of four, all the keys in each. Use a different key in every matching place so we can both be heard.',
      ],
      ['Tess', 'Leave the low D for the very end. And Frida wants a change of foot where the two groups meet.'],
    ]);
  });
  k.compose(
    'case',
    'coals',
    'Write the answer',
    'rose',
    'Two groups of four',
    8,
    'Try both parts',
    (line) => {
      k.hear(line);
      const failed = composeAnswer(line);
      if (failed) return k.tell([['Tess', signature(line) + '. ' + failed]]);
      k.end(
        [
          ['Frida', signature(line) + '. I can feel the change of foot right in the small of my back.'],
          [
            'Tess',
            'I’ll take the question from our very first test. You take your answer. Then both of us go backwards.',
          ],
          [
            'Ozzie',
            p.seen & 1
              ? 'While you were talking, someone saved me a place.'
              : 'I used to hold the door with my back so I wouldn’t miss the end.',
          ],
          ['Ozzie', 'Come to the middle of the Rat Park stage. Will you play us out?'],
        ],
        0,
        0,
        line,
      );
    },
    [62, 64, 66, 69],
  );
}

function ending(k) {
  const ward = k.r[21],
    line = k.r[22].line || imprint;
  k.task('last', 'west', 'Play the last dance');
  k.note(
    'Tess starts the bridge with our old test. My answer goes ' +
      signature(line) +
      '. Then we play the two phrases backwards.',
  );
  k.note(keyPolicy(ward.choice, ward.extra));
  k.actor('frida', beside('stageM', -0.53, -0.186), 'Frida', null);
  k.actor('tess', beside('stageM', 0.52, -0.226), 'Tess', null);
  k.actor('nibs', beside('stageM', -0.884, -0.347), 'Nibs', null);
  k.actor('oz', beside('stageM', 0.914, -0.153), 'Ozzie', null);
  k.add(
    'seat',
    'stoop',
    'chair',
    'Look in the back row',
    () =>
      k.tell([
        [
          'The back row',
          'One for the one who says they’ll be along in a minute. A drill in a blue bow tie keeps the place.',
        ],
      ]),
    { enabled: true, final: true },
  );
  k.perform('song', 'stageM', 8, 'Tess', 'Answer the last chair', (result) => {
    const key =
      ward.choice === 1
        ? (keepers[ward.extra] || 'Frida') + ' has the key. One familiar set of footsteps decides when to turn it.'
        : ward.choice === 3
          ? 'Somebody who has never been here opens the door in the middle of the chorus. A very small, very wet voice joins in.'
          : 'The door stays closed until the last chord. Then four palms turn four tiny keys and the murmur from outside pours in.';
    const wager =
      k.r[2].choice === 2
        ? 'You were the first to take my side. This time I was on yours.'
        : 'I confess I was listening for the wrong answer. We’re even.';
    k.end(
      [
        [
          'The back row',
          'One voice comes in half a beat late. Ozzie is singing. He has an unexpectedly beautiful low voice.',
        ],
        ['The room', key],
        ['Tess', wager],
        [
          'Frida',
          'I heard almost none of that. I felt you come in on the second turn. I felt my brother trying to keep still.',
        ],
        ['Ozzie', 'I thought I’d spoil it.'],
        ['Frida', 'You did. I was counting on it.'],
        [
          'The last chair',
          'They try to fold it up and find the cat asleep across the seat. For once everyone goes out the other way.',
        ],
        [
          'The band',
          'Every instrument stays where you played it. There’s an empty part for you whenever you come back.',
        ],
      ],
      result.flourish ? 1 : 0,
    );
  });
}

function rehearsal(k) {
  const { s, r } = k;
  const ring = r[21];
  const owner = keepers[ring.extra] || 'Frida';
  const lyric =
    ring.choice === 1
      ? owner + ' will play it back.'
      : ring.choice === 3
        ? 'The whole street gets a turn.'
        : 'We’ll each take a turn.';
  k.actor('builder', beside('wheel', -0.513, -0.222), 'Ozzie', () =>
    k.tell([
      [
        'Ozzie',
        'I took the wheel off the train and put it under a treadle. Each note goes round and comes back to you two bars later.',
      ],
      ['Ozzie', 'Play over a note to replace it. Leave a space wherever you like. ' + lyric],
    ]),
  );
  k.add(
    'wheel',
    'wheel',
    'console',
    () => (k.rat ? 'The treadle needs four bigger paws' : 'Play a round with Ozzie'),
    () => {
      k.sing(
        'wheel',
        {
          title: wheelTune.title,
          voice: wheelTune.voice,
          loop: true,
          owner: ring.extra,
          access: ring.choice,
          line: s.round,
          keep: 'Keep it',
        },
        ({ played }) => {
          s.round = played;
          k.say([
            [
              'Ozzie',
              played
                ? 'We’ll keep it on the wheel. ' + lyric
                : 'A whole wheel of rests. Nibs has been asking us to do one of those.',
            ],
          ]);
        },
      );
    },
    { voice: wheelTune.voice, song: -1, design: 'clockwork' },
  );
  if (s.round) k.note('On the wheel · ' + [...s.round].map((i) => letters[+i] || '–').join(' '));
  k.note(keyPolicy(ring.choice, ring.extra));
  k.note(
    'Each instrument still plays its piece. A little stand by the sleeping place leaves room to invent my own tune.',
  );
  if (s.coda) k.note('My latest answer · ' + signature(s.coda));
  k.add(
    'door',
    [-23.922, 0.307, 43.287, Math.PI / 2],
    'door',
    'Try the rehearsal door',
    () => {
      const line =
        ring.choice === 3
          ? 'The latch gives from both sides. Someone’s dried a pair of wings on the rug.'
          : ring.choice === 1
            ? 'A knock. ' + (keepers[ring.extra] || 'Frida') + ' calls out that it’s open.'
            : 'Four little brass hooks. Three of the keys are out tonight.';
      k.tell([['The room', line]]);
    },
    { enabled: ring.choice === 3 },
  );
  k.actor('nibs', 'bench', 'Nibs', () =>
    k.tell([
      ['Nibs', 'The great thing about an audience of one is that absolutely everyone can sit at the front.'],
    ]),
  );
  k.actor('tess', 'podR', 'Tess', () => {
    k.hear(s.coda || r[22].line || imprint, 'reed');
    k.tell([
      [
        'Tess',
        'Would you care to hear that again? I haven’t got any other appointments until the washing machine breaks.',
      ],
    ]);
  });
  k.actor('siblings', 'throw', 'Frida', () =>
    k.tell([
      [
        'Frida',
        s.coda
          ? 'I put your new part in the last dance. Tess is trying to work it out backwards.'
          : 'This one’s just for us. Play me something nobody else has heard.',
      ],
    ]),
  );
  k.compose(
    'quiet',
    'bed',
    'An open string',
    'bow',
    'Put anything you like on the roll',
    8,
    'Keep the tune',
    (line) => {
      s.coda = line;
      k.hear(line, 'bow');
      k.say([
        ['Frida', 'I’ll keep that one for your next turn on the stage.'],
        ['My tune', signature(line)],
      ]);
    },
  );
  // No map entry or invitation. Someone left one more instrument outside.
  k.perform(
    'hidden',
    'latch',
    9,
    'Nibs',
    s.hidden ? 'Play Another Pair of Shoes' : 'Try the little copper cups',
    (result) => {
      if (!s.hidden) {
        s.hidden = result.flourish ? 2 : 1;
        s.bench.slips = s.bench.kept = 0;
        k.say([
          [
            'Nibs',
            'I used to be half a dance act. The other half was a dog with an absolute genius for losing count at seven.',
          ],
          [
            'Nibs',
            'I played this for him every evening for eleven years. You’re the first person I’ve played it for since.',
          ],
        ]);
      } else k.toast('Another Pair of Shoes', 'Nibs leads off with the wrong foot. Nobody minds.');
    },
    !!s.hidden,
  );
}
export const after = [chair, locksmith, finalLine, ending, rehearsal];
export const sleeveFive = [
  () => [
    'The question was already in the chair. Every last guest became the writer by answering it. Ozzie had kept the door and never sat down.',
  ],
  (a) => [keyPolicy(a.choice, a.extra)],
  (a) => ['My answer · ' + signature(a.line)],
  () => ['Ozzie sang in a surprisingly beautiful low voice. We left the last chair unfolded.'],
];

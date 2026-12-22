import { masks, seats, soundMask, critique, signature } from './chorus-rules.js';
import { spell } from './chorus-music.js';
import { beside } from './chorus-places.js';

function embers(k) {
  k.task('treads', 'terrace', 'Sit in with Ozzie');
  k.note(
    'Ozzie gives four taps. On five, strike D F J K, from the tail to the whiskers, as each note meets the brass.',
  );
  k.actor('bow', 'fireL', 'Ozzie', () =>
    k.tell([
      [
        'Ozzie',
        'A man left a toy piano on the terrace. We took off all the keys that none of us liked and fitted the hammers to a treadle.',
      ],
      ['Ozzie', 'The strings rise to meet your feet. Four taps from me, in with the bass on five.'],
    ]),
  );
  k.perform('case', 'coals', 0, 'Ozzie', 'Step onto the treadle', (result) => {
    k.end(
      [
        [
          'Ozzie',
          result.flourish
            ? 'Oh. You’ve played for money.'
            : 'I was going to ask whether you could count. I’ve decided against it.',
        ],
        [
          'Ozzie',
          'Did you notice the first four notes? A tune called After You. Everybody in Rat Park knows them.',
        ],
        [
          'Ozzie',
          'Whoever writes the last dance gets the key to our rehearsal room for the season. We ended on that tune. Then three people came to claim it.',
        ],
        [
          'Ozzie',
          'One was a starling. She brought a little wax roll of the audience applauding her. Nibs has taken it to the old seats in Eigenspace.',
        ],
        ['Ozzie', 'Will you listen with us? I get peculiar about evidence when I know who I want to win.'],
      ],
      result.flourish ? 1 : 0,
    );
  });
}

function hands(k) {
  const { p } = k;
  const heard = seats(p.mask);
  k.task('hands', 'hall', p.seen & 1 ? 'Separate the two outside claps' : 'Find Nibs and the wax roll');
  k.note('Nibs took a recording of the last dance to the old seats in Eigenspace.');
  if (p.seen & 1) {
    k.note(
      'Each chair has a brass rocker. It reverses the shutters on its tag. Reversing a shutter twice closes it again.',
    );
    k.note('The disputed claps are at the two edges, D and K. The other tracks have to be still.');
    k.note('Open now · ' + (spell(soundMask(heard)) || 'all shut'));
  }
  k.actor('nibs', 'screen', 'Nibs', () => {
    k.hear('011223', 'cup');
    k.look(1, [
      [
        'Nibs',
        'Six claps. One right at the end where my bass should be. You can feel the strings tapping the wood.',
      ],
      ['Ozzie', 'Nibs plays a saucepan with a broom in it. His opinions of other instruments are quite strong.'],
      ['Nibs', 'I used a tub for eighteen years before the bottom went. We all make compromises.'],
      [
        'Nibs',
        'The four brass rockers on those chairs open and shut the tracks on my roll. Each reverses all the shutters marked on its tag. Twice takes you back.',
      ],
      ['Nibs', 'I want the outside claps, D and K, alone together. Turn the crank up front when you’ve got them.'],
    ]);
  });
  const seq = soundMask(heard);
  k.add(
    'roll',
    'head',
    'gram',
    'Wind the wax roll',
    () => {
      if (seq) k.hear(seq, 'cup');
      if (!(p.seen & 1))
        return k.tell([
          [
            'A saucepan',
            'A copper pan rings in the bass register. An opossum up by the screen is trying to pick it up with his tail.',
          ],
        ]);
      if (heard !== 9)
        return k.toast('Wax roll', seq ? 'The open tracks go ' + spell(seq) + '.' : 'All four shutters are down.');
      k.end(
        [
          [
            'Wax roll',
            'D. K. A tiny cough. The very same cough again, pitched up. Each side of the room has a cough.',
          ],
          ['Nibs', 'Six claps and two coughs. We had one member of the audience that night. Me.'],
          ['Tess', 'You were magnificent. You sneezed in tune.'],
          [
            'Ozzie',
            'Tess is the starling. The last four noises she hears come straight back out, whether she wants them to or not. That includes our melody.',
          ],
          ['Tess', 'I make choices. Give me an instrument in the lobby and I’ll show you one.'],
        ],
        p.mask,
      );
    },
    { row: heard },
  );
  ['damperA', 'damperB', 'damperC', 'damperD'].forEach((where, i) => {
    const tag = spell(soundMask(masks[i]));
    k.add(
      'quiet' + i,
      where,
      'rocker',
      'Rock ' + tag,
      () => {
        p.mask ^= 1 << i;
        const sounding = soundMask(seats(p.mask));
        if (sounding) k.hear(sounding, 'cup');
        k.toast('Rocked ' + tag, sounding ? 'Open · ' + spell(sounding) : 'All shut.', true);
      },
      { lane: i, enabled: !!(p.mask & (1 << i)), row: masks[i], reach: 0.796 },
    );
  });
}

function tax(k) {
  const { p } = k;
  k.task('test', 'lobby', p.choice ? 'Play one phrase they can settle on' : 'Hear both sides of the wager');
  k.note(
    'A starling called Tess made a single listener sound like a full room. Ozzie thinks she echoes whatever she hears last.',
  );
  if (p.seen & 1) k.note('Tess offers to copy only notes one, three, five and seven from eight.');
  if (p.seen & 2)
    k.note(
      'Ozzie expects the final four. Each possible answer must have all four keys. They must disagree at every position.',
    );
  if (p.choice) k.note(p.choice === 1 ? 'My wager is on Ozzie.' : 'My wager is on Tess.');
  k.actor('tess', 'lobby', 'Tess', () => {
    k.hear('0213', 'reed');
    k.look(1, [
      [
        'Tess',
        'I shared a gutter with a violinist for three months. He has a daughter who whistles exactly like his brakes.',
      ],
      [
        'Tess',
        'Give me eight notes. I’ll give you back the first, third, fifth and seventh, in order. Have me use every key once.',
      ],
      ['Tess', 'If I win, Ozzie takes back the word “automatic”. I will be here to hear it.'],
    ]);
  });
  k.actor('oz', 'westDoor', 'Ozzie', () =>
    k.look(2, [
      [
        'Ozzie',
        'Last four. You’ll see. The washing machine goes wrong all morning and she whistles the last four bangs all afternoon.',
      ],
      [
        'Ozzie',
        'Both possible answers have to use all four keys. And they have to disagree in every position. Otherwise we’ll be here till morning arguing about what we heard.',
      ],
      ['Ozzie', 'If I’m right she has to do the washing machine again. It makes me laugh.'],
    ]),
  );
  if (!p.choice)
    k.add(
      'phrase',
      'loom',
      'console',
      'Lift the cover',
      () => {
        if ((p.seen & 3) !== 3)
          return k.tell([
            [
              'Two voices',
              'Ozzie has taken the long bench. Tess has the better view of his face from across the lobby.',
            ],
          ]);
        k.ask(
          'Tess',
          'Who gets the last word if I fly off before the verdict?',
          [
            ['tess', 'You’ll take every other note.'],
            ['oz', 'Ozzie will hear the last four.'],
          ],
          (id) => {
            p.choice = id === 'oz' ? 1 : 2;
            k.say([['Tess', 'Put eight notes in the little brass slots. You can listen back before we try.']]);
          },
        );
      },
      { voice: 'reed' },
    );
  else
    k.compose(
      'phrase',
      'loom',
      'Play eight notes',
      'reed',
      'One test for both predictions',
      8,
      'Try it',
      (line) => {
        const { alternate, late, complete, apart } = critique(line);
        k.hear(alternate, 'reed');
        if (!complete || !apart)
          return k.tell([
            ['Ozzie', 'I’d be listening for ' + spell(late) + '. She’s promised ' + spell(alternate) + '.'],
            [
              complete ? 'Tess' : 'Ozzie',
              complete
                ? 'We’d agree somewhere. I want him wrong on every single note.'
                : 'One of those answers can leave out a key. A good test makes us touch all four.',
            ],
          ]);
        k.end(
          [
            ['Tess', spell(alternate) + '.'],
            ['Ozzie', 'I had ' + spell(late) + '. You were right. You’re an extraordinarily deliberate nuisance.'],
            [
              'Tess',
              p.choice === 2
                ? 'You can have the window side of the stand, cat.'
                : 'I’d have bet against me too. I’m VERY good at the washing machine.',
            ],
            [
              'Tess',
              'That proves I can choose what to sing. It says nothing about whether I chose those four notes. Come out on the lawn.',
            ],
            ['Tess', 'The first bar belongs to me. My notes are hollow. Answer me with the solid ones.'],
          ],
          p.choice,
          0,
          line,
        );
      },
    );
}

function string(k) {
  k.task('waltz', 'bench', 'Take the other side of the stand');
  k.note('Tess sings the hollow notes. Play the filled ones. If she does the first bar, I take the next.');
  const left = k.r[2].choice === 2;
  k.actor('tess', beside('lawn', left ? -0.523 : 0.505, -0.243), 'Tess', () => {
    k.hear(k.r[2].line || '00102031', 'reed');
    k.tell([['Tess', 'A waltz on a string. Watch which way it swings. I’ll start it, then we take turns.']]);
  });
  k.perform('song', 'lawn', 1, 'Tess', 'Answer Tess', (result) => {
    k.end(
      [
        [
          'Tess',
          result.flourish
            ? 'You lift your back foot just before I breathe. I could follow that all night.'
            : 'At the turn your left ear kept time. You could make a living at this.',
        ],
        [
          'Tess',
          'Ozzie left me a bed on his sill the year I came here. I had a wing that wouldn’t shut. There was a draft under it all night.',
        ],
        [
          'Tess',
          'I don’t need his room now. There are younger birds who do. I’d like a key that opens from outside when it rains.',
        ],
        [
          'Tess',
          'I did take those notes from a machine. It’s in Cantor Cottage. Little pieces of wax in every corner. Come see whose name is on it.',
        ],
      ],
      result.flourish ? 1 : 0,
    );
  });
}
export const overture = [embers, hands, tax, string];
export const sleeveOne = [
  () => [
    'Ozzie runs the Rat Park band. The writer of the last dance holds the rehearsal room key for the season. Three players claim the tune.',
  ],
  () => ['The same cough came out of both sides of Tess’s roll. The whole audience was Nibs and his saucepan.'],
  (a) => [
    'My test · ' + signature(a.line),
    a.choice === 2
      ? 'I backed Tess. She picked alternate notes.'
      : 'Ozzie and I backed the wrong four. Tess can choose what she copies.',
  ],
  () => ['Tess warmed an injured wing on Ozzie’s sill. She wants an outside catch for birds caught in the rain.'],
];

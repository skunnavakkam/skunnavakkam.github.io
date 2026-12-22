import { clips, splice, treads, stepOn, jars, lastGlass, glassScale, pour } from './chorus-rules.js';
import { letters, spell } from './chorus-music.js';
import { beside } from './chorus-places.js';

function wax(k) {
  const { p } = k;
  const bits = ['leftC', 'gapC', 'rightC', 'lowerC', 'topC', 'midC'];
  k.task('groove', 'cottage', p.seen & 1 ? 'Join the broken cylinder' : 'Look for Tess’s machine');
  k.note('The tune was already on a cylinder in Cantor Cottage.');
  if (p.seen & 1)
    k.note(
      'Three notes on each strip. The last two on one strip sit over the first two on the next. Touch a strip again to lift it and everything after it.',
    );
  p.order && k.note('On the spindle · ' + [...p.order].map((i) => spell(clips[i])).join('   /   '));
  k.actor('witness', 'front', 'Tess', () =>
    k.look(1, [
      ['Tess', 'I heard it in here when the furniture came out of that corner. It was all one piece then.'],
      [
        'Tess',
        'Every strip has three notes. The last two go over the same two on the next strip. Press them in order. The spindle will do the rest.',
      ],
      [
        'Tess',
        'Get a seam wrong and you can peel that piece back up. Just remember everything on top comes off too.',
      ],
    ]),
  );
  k.add(
    'crank',
    'neckC',
    'gram',
    'Turn the spindle',
    () => {
      const { line, jam } = splice(p.order);
      if (line) k.hear(line, 'rose');
      if (!line)
        return k.tell([
          ['Empty spindle', 'A thumbprint in the black wax. The starling is at the other end of the room.'],
        ]);
      if (jam)
        return k.tell([
          [
            'Stuck',
            'It plays ' +
              spell(line) +
              '. There’s a ridge between pieces ' +
              jam +
              ' and ' +
              (jam + 1) +
              '. The grooves on either side don’t line up.',
          ],
        ]);
      if (p.order.length !== 6) return k.toast('A clean seam', spell(line) + '. There’s room for more.');
      k.end(
        [
          ['Old wax', 'A brushed chord. Feet on a hollow floor. A rat very close to the horn.'],
          [
            'A voice',
            'Test for tonight. I want to see if he comes back in time. Start me at the left speaker, Nibs.',
          ],
          ['Tess', 'Can you hear a name in that? I couldn’t.'],
          [
            'Nibs',
            'I can. I’d like us to do the walk before I tell you. I was on that floor and I might have got it wrong. Come to Rat Park.',
          ],
        ],
        0,
        0,
        line,
      );
    },
    { row: (1 << Math.min(4, p.order.length)) - 1 },
  );
  bits.forEach((where, i) => {
    const point = p.order.indexOf(String(i));
    const clip = clips[i];
    k.add(
      'wax' + i,
      where,
      'strip',
      (point < 0 ? 'Fit ' : 'Lift ') + spell(clip),
      () => {
        if (!(p.seen & 1)) {
          k.hear(clip);
          return k.tell([
            [
              'Wax and linen',
              'Three cuts. ' +
                spell(clip) +
                '. One end overlaps a thumb’s width of silk. Tess has been trying to unstick the backing.',
            ],
          ]);
        }
        p.order = point < 0 ? p.order + i : p.order.slice(0, point);
        k.hear(clip);
        k.toast(
          (point < 0 ? 'Fitted ' : 'Lifted ') + spell(clip),
          p.order ? [...p.order].map((v) => spell(clips[v])).join('  /  ') : 'An empty spindle.',
          true,
        );
      },
      { pattern: clip, enabled: point >= 0, reach: 0.92 },
    );
  });
}

// Four actual floorboards. A footfall, not an E press, is what plays one.
// Weight depends on the animal. Each change of shoes gives a checkpoint.
const plates = [
  [-22.17, 0.009, 40.51],
  [-21.08, 0.009, 39.434],
  [-20.027, 0.009, 40.51],
  [-21.08, 0.009, 41.612],
];
function dance(k) {
  const { p } = k;
  k.task('dance', 'west', p.seen & 1 ? 'Walk the route home' : 'Meet Nibs in front of the stage');
  k.note('The voice on the roll asked Nibs to start at the left speaker. He wants to hear footsteps in the park.');
  if (p.seen & 1) {
    k.note(
      'The outward walk was D K in boots, J F D K in stockings, F J F in boots. Nibs wants the whole walk backwards.',
    );
    k.note(
      'Heavy treads for boots, light ones for stockings. Cross a brass plate to play it. The round marks hold your place at a change of shoes.',
    );
    if (p.order) k.note('The way home · ' + spell(p.order));
  }
  k.actor('nibs', 'stageM', 'Nibs', () => {
    k.hear('032103121', 'heel');
    k.look(1, [
      ['Nibs', 'I used to tap the stage as I crossed. Two in my boots. D K.'],
      ['Nibs', 'Then I took them off. J F D K in stockings. Then the boots went back on. F J F.'],
      [
        'Nibs',
        'The wax sounds the other way round. Could you walk all of that backwards? Your big paws should weigh as much as my boots. Little ones for the stockings.',
      ],
      ['Nibs', 'Step on the brass plates down here on the grass. Don’t rush. This is how I got to work.'],
    ]);
  });
  plates.forEach((pos, i) =>
    k.add(
      'floor' + i,
      pos,
      'step',
      'Sound the ' + letters[i] + ' plate',
      () => {
        k.pluck('heel', [62, 66, 69, 71][i], i);
        k.toast(
          'Floorboard ' + letters[i],
          p.seen & 1 ? 'The weight catches when you step on the plate.' : 'A heavy track leads up to the stage.',
        );
      },
      { lane: i, enabled: p.order.endsWith(String(i)), reach: 0.682 },
    ),
  );
  k.move(() => {
    if (!(p.seen & 1) || !k.grounded) return;
    const a = k.pos;
    const i = plates.findIndex(([x, , z]) => Math.hypot(x - a.x, z - a.z) < 0.304 && a.y < 0.145);
    if (!k.stepOn(i)) return;
    k.pluck(k.rat ? 'cup' : 'heel', [62, 66, 69, 71][i], i);
    const result = stepOn(p.order, i, k.rat ? 'rat' : 'cat');
    p.order = result.order;
    if (p.order.length === treads.length) {
      k.end([
        [
          'Under the plate',
          'A second set of taps, just behind yours. A full little phrase that isn’t your feet at all.',
        ],
        [
          'Nibs',
          'I used to put that piece down as mine. I would play a few notes, she would come along underneath and make them a tune.',
        ],
        [
          'Nibs',
          'Frida. Ozzie’s elder sister. She fitted springs under these boards. She could play with you while you were getting your boots on.',
        ],
        [
          'Nibs',
          'Listen to the short step after the long one. You can play above it on the little drums by the left speaker.',
        ],
      ]);
      return;
    }
    const change = p.order.length === 3 || p.order.length === 7;
    const detail = result.slipped
      ? 'The spring lets go. ' + (p.order ? 'Back to the last change of shoes.' : 'The boards settle.')
      : change
        ? 'The latch holds. Time to change shoes.'
        : spell(p.order);
    k.toast((k.rat ? 'Soft ' : 'Heavy ') + letters[i], detail, true);
  });
}

function shuffle(k) {
  k.task('song', 'west', 'Play over Frida’s footsteps');
  k.note(
    'Nibs knows the voice on the roll. Frida made music with the boards as he walked. The rhythm swings in long and short steps.',
  );
  k.actor('nibs', beside('stageL', 0.551, -0.18), 'Nibs', () =>
    k.tell([
      [
        'Nibs',
        'Nobody who liked me would have given me a straight road and a long lunch hour. I had to dance my way to every job I ever kept.',
      ],
    ]),
  );
  k.perform('song', 'stageL', 2, 'Nibs', 'Take the little drums', (result) => {
    k.end(
      [
        [
          'Nibs',
          result.flourish ? 'I had to let go of the broom and dance.' : 'My left foot has gone off without me.',
        ],
        [
          'Nibs',
          'Frida says the best way to get somebody to dance is to make them think they’re helping you move a chair.',
        ],
        ['Tess', 'Why hasn’t she come for the key?'],
        [
          'Nibs',
          'She did. Ozzie asked her to play for a room full of strangers to prove she could. She turned round and went back to filling the glasses by the roses.',
        ],
      ],
      result.flourish ? 1 : 0,
    );
  });
}

function glasses(k) {
  const { p } = k;
  const levels = jars(p.water),
    line = levels.join('   ·   ');
  k.task('water', 'rose', p.seen & 1 ? 'Tune the glasses' : 'Find Frida among the roses');
  k.note('Frida made the springs under the stage and came for the key. Nibs last saw her at the water glasses.');
  if (p.seen & 1) {
    k.note(
      'From the west the glasses are D F J K. F holds four. The eastern one is dry. J has two measures more than D.',
    );
    k.note('The heavy tread pours two measures forward. The light one pours one back. K feeds into D.');
    k.note('Water in D F J K · ' + line);
  }
  k.actor('frida', 'rose', 'Frida', () =>
    k.look(1, [
      [
        'Frida',
        'Please keep your feet on the grass while you talk to me. If you stand on the bench I have to look straight up your nose.',
      ],
      [
        'Frida',
        'I have four glasses. Eight measures of water. I need a dry glass on the east end, and a full four in F. J takes two more than D.',
      ],
      [
        'Frida',
        'They go D F J K from the west. A cat’s tread pours two forward. A rat’s pours one back. Even the end ones are joined.',
      ],
      ['Frida', 'When you like the sound, put the hammer down in its green tray.'],
    ]),
  );
  ['jarL', 'jarM', 'jarR', 'jarS'].forEach((where, i) => {
    k.add(
      'jar' + i,
      where,
      'glass',
      () => letters[i] + ' · ' + levels[i] + ' of 4 · ' + (k.rat ? 'Pour one back' : 'Pour two on'),
      () => {
        k.pluck('glass', glassScale[levels[i]], i);
        if (!(p.seen & 1))
          return k.toast('Glass ' + letters[i], 'A rat in a red scarf has a spoon tucked behind each ear.');
        const x = pour(p.water, i, k.rat);
        if (x == null) return k.toast('The handle stops', 'No room for the whole pour.');
        p.water = x;
        k.toast('D   ·   F   ·   J   ·   K', jars(x).join('   ·   '), true);
      },
      { lane: i, depth: levels[i] },
    );
  });
  k.add(
    'tray',
    'tray',
    'mallet',
    'Set the hammer down',
    () => {
      k.hear(
        '0123',
        'glass',
        levels.map((v) => glassScale[v]),
        0.37,
      );
      if (!(p.seen & 1) || levels.some((v, i) => v !== lastGlass[i])) return k.toast('Glass concert', line);
      k.end([
        ['Frida', 'Yes. Two on this side. Two on the other.'],
        ['Tess', 'I thought there were five.'],
        ['Frida', 'You’re allowed to count the empty one.'],
        ['Tess', 'I did.'],
        [
          'Frida',
          'Try me on the grass behind the bottles. Keep the long pulse and the short one. I’ll take the fifth glass myself.',
        ],
      ]);
    },
    { row: levels },
  );
}

function fifth(k) {
  k.task('song', 'rose', 'Join Frida’s glass concert');
  k.note('Five steps. A group of three, a group of two. Four glasses on the grass.');
  k.actor('frida', beside('tune', 0.521, -0.11), 'Frida', () =>
    k.tell([
      [
        'Frida',
        'The secret is to leave some room for the empty one. My best glass is always the one with nothing in it.',
      ],
    ]),
  );
  k.perform('song', 'tune', 3, 'Frida', 'Tap the rims', (result) => {
    k.end(
      [
        [
          'The fifth glass',
          'Frida leans the edge against the bridge. Her toes rest on the base. The glass shakes under them.',
        ],
        ['Frida', 'That worked. I thought your tail might set the whole row off.'],
        [
          'Frida',
          'Ozzie will want to know why I don’t want to play the room. I don’t know what I want yet. Does he have to know before I do?',
        ],
        [
          'Frida',
          'I’ll wait in one of the garden pods. If you go into Bayes you’ll find the others planning something terrible on my behalf.',
        ],
      ],
      result.flourish ? 1 : 0,
    );
  });
}
export const wood = [wax, dance, shuffle, glasses, fifth];
export const sleeveTwo = [
  (a) => ['The joined wax played ' + spell(a.line) + '. A voice asked Nibs to start at the left speaker.'],
  () => ['A second rhythm belonged to Frida, Ozzie’s elder sister. She laid springs under the stage.'],
  () => ['Nibs played the tune with Frida. She turned down a public audition.'],
  () => ['Frida tuned the glasses with my help. The east one was empty.'],
  () => ['The fifth glass was under Frida’s toes. She feels the music through it.'],
];

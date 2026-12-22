// The post has promised to carry a person. Everything below is done with
// ordinary supplies, including the mock crossings on a length of real line.
const tides = [5, 2, 9, 3, 5, 4, 5];
const cargo = ['wick', 'towel', 'coil', 'brake', 'basket'];
const indices = [0, 1, 2, 3, 4];
const contents = (mask) => indices.filter((i) => mask & (1 << i));
const freight = (mask) =>
  contents(mask)
    .map((i) => cargo[i] + ' ' + (i + 1))
    .join(', ') || 'empty';
const mass = (mask) => contents(mask).reduce((total, i) => total + i + 1, 0);

// Each crossing of the model adds a manifest of up to five bits. Reversing
// the last pull always returns to the exact earlier bank, including on reload.
export function crossings(tape) {
  const legs = [];
  for (let n = tape; n > 0; n = Math.floor(n / 32)) legs.unshift(n % 32);
  let far = 0,
    number = 0,
    ok = 0;
  for (const load of legs) {
    const from = number % 2 ? far : 31 ^ far;
    if (
      (load & from) !== load ||
      contents(load).length !== 2 - (number % 2) ||
      mass(load) < 2 ||
      mass(load) > tides[number]
    )
      break;
    far ^= load;
    number++;
    ok = ok * 32 + load;
  }
  return { far, number, tape: ok, from: number % 2 ? far : 31 ^ far };
}

export function boat({ s, goal, note, put, say, ask, change, finish, wager, past }) {
  const { far, number, tape, from } = crossings(s.tape);
  const back = number % 2 === 1;
  const ready = far === 31;
  const forecast =
    'The seven pulls can take 5, 2, 9, 3, 5, 4 and 5. Never less than two. Two pieces go out. One comes back.';
  const status = ready
    ? 'All five pieces are across.'
    : (back ? 'Coming back' : 'Going out') + ' on pull ' + (number + 1) + '. Limit ' + tides[number] + '.';
  goal(
    'park',
    ready
      ? 'Who will draw in the ferry?'
      : s.heard
        ? 'Seven pulls on the ferry line'
        : 'A parcel that can carry a passenger',
  );
  if (s.heard) note(forecast, 'At home, ' + freight(31 ^ far) + '. Across, ' + freight(far) + '.', status);
  function draw(load) {
    const w = mass(load);
    if (w < 2 || w > tides[number])
      return change(
        { wrong: 1 },
        [
          'The test basket',
          w < 2
            ? 'A single wick is too light to keep the line taut. The hook slips.'
            : 'Weight ' +
              w +
              ' against a limit of ' +
              tides[number] +
              '. The clutch refuses to move. The cargo stays put.',
        ],
        'move',
      );
    const all = (far ^ load) === 31;
    change(
      { tape: tape * 32 + load, truth: all ? 2 : s.truth },
      [
        [
          'On the line',
          (back ? 'Back with ' : 'Across with ') +
            freight(load) +
            '. ' +
            (all ? 'The last hook holds.' : 'The next pull can take ' + tides[number + 1] + '.'),
        ],
        ['Flint', all ? 'No guesses now. That’s the order I’ll send them in.' : ''],
      ],
      'move',
    );
  }
  function choose(mask = 0, range = contents(from)) {
    const picks = range.filter((i) => !(mask & (1 << i)) && (back || mask || range.some((j) => j > i)));
    // Only display each pair once, but allow mistaken loads. It is possible
    // to have painted yourself into a corner. The cord can always be rewound.
    const title = mask ? 'With the ' + freight(mask) : back ? 'Return one piece' : 'Send two together';
    if (!picks.length) return say(['The hook', 'No more cargo on this side. You can let the line out one turn.']);
    function offer(i) {
      const chosen = mask | (1 << i);
      return [
        freight(1 << i),
        () =>
          back || mask
            ? draw(chosen)
            : choose(
                chosen,
                contents(from).filter((j) => j > i),
              ),
      ];
    }
    const buttons = picks.slice(0, 3).map(offer);
    if (picks.length > 3)
      buttons.splice(2, 1, ['Heavier pieces', () => ask(title, status, picks.slice(2).map(offer))]);
    ask(title, status, buttons);
  }
  put(
    'dock',
    'boat',
    'Try the parcel ferry',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'Flint',
            'A letter told us the inside of the fence was dry. The bottom inch isn’t. I can get supplies under it on this line.',
          ],
          [
            'Flint',
            'Two things can go out together. One comes back to keep the line taut. We need at least two weights on it in either direction.',
          ],
          ['On the bank', forecast],
          [
            'Flint',
            'All five pieces have to make the crossing. These hooks are still out here on the grass. You can wind them back as much as you like.',
          ],
        ]);
      if (ready)
        return finish(tape & 1 ? 2 : 1, [
          [
            'Flint',
            tape & 1
              ? 'Send the wick on the last pull. It’ll stay dry inside my collar until then.'
              : 'The wick went early. It’ll have a chance to dry out there while the rest crosses.',
          ],
          [
            'Flint',
            past('hoist').end === 1
              ? 'The passenger can work the brake. I’ll take the far end of the line.'
              : 'With my paw on the brake she won’t need to put any weight on the bad foot.',
          ],
          ['Under the packing', 'A fifth set of knots. Someone expected to use the ferry in both directions.'],
        ]);
      if (
        wager(
          'Flint',
          'There’s a strong pull on the third turn. Could we save the basket for a later one?',
          'We could leave it for later',
          'It must go on the third pull',
        )
      )
        return;
      ask('The test crossing', status + ' On this bank, ' + freight(from) + '.', [
        [back ? 'Take one back' : 'Load two pieces', () => choose()],
        !!number && [
          'Undo the last crossing',
          () =>
            change(
              { tape: Math.floor(tape / 32) },
              ['Winch', 'The previous cargo returns to its starting bank.'],
              'move',
            ),
        ],
        [
          'Read both banks',
          () => say(['The two banks', 'Home, ' + freight(31 ^ far) + '. Across, ' + freight(far) + '.', forecast]),
        ],
      ]);
    },
    { dial: far, open: +back },
  );
  put(
    'dockB',
    'letter',
    'Check the tide marks',
    () => {
      if (!s.heard)
        return say([
          'A damp list',
          'Wick, towel, coil, brake, basket. Each has a number written beside it. A little boat stands nearby.',
        ]);
      ask('Seven numbered marks', forecast, [
        ['Read the manifest', () => say(['In ballast weights', freight(31) + '.'])],
        !!number &&
          !ready && [
            'Wind every hook home',
            () => change({ tape: 0 }, ['The line', 'All five pieces wait on the first bank again.'], 'move'),
          ],
      ]);
    },
    { tone: 'blue' },
  );
}

const lines = ['horn', 'wind', 'wet'];
const sources = ['a paw on the cord', 'wind', 'rain'];
const reports = [
  'still weather',
  'a paw alone',
  'wind',
  'wind and a paw',
  'rain',
  'rain and a paw',
  'wind and rain',
  'all three',
];
const triggers = (n) => !!(n & 1 || n === 6);
function alarm(s, n) {
  const switches = n ^ s.reverse ^ 4;
  const pull = lines.reduce((sum, key, i) => sum + (switches & (1 << i) ? s[key] * (i === 0 ? 2 : 1) : 0), 0);
  return { pull, rings: pull >= 5 };
}
const segment = (s, n) => {
  const { pull, rings } = alarm(s, n);
  return reports[n] + ', ' + pull + ' units. ' + (rings ? 'It rings.' : 'Silence.');
};
export function bell({ s, goal, note, put, say, ask, change, finish, wager, past }) {
  const supply = 8 - s.horn - s.wind - s.wet;
  const label = s.horn + ' on the paw cord. ' + s.wind + ' on wind. ' + s.wet + ' on rain. ' + supply + ' spare.';
  goal(
    'lawn',
    s.passed ? 'Who can ring the alarm?' : s.heard ? 'An alarm that earns attention' : 'Three cords on the lawn',
  );
  if (s.heard)
    note(
      'Ring for the paw cord even in still weather, or for wind AND rain together. Stay silent for wind alone, rain alone and calm.',
    );
  if (s.heard)
    note(
      'Alarm at five units. The paw lever doubles every clip. Weather levers count one each. One contact was installed backwards.',
    );
  if (s.heard)
    note(
      label,
      'Contacts turned over, ' +
        (lines
          .filter((_, i) => s.reverse & (1 << i))
          .map((k) => (k === 'horn' ? 'paw' : k === 'wet' ? 'rain' : 'wind'))
          .join(', ') || 'none') +
        '.',
    );
  if (s.tested)
    note(
      'Last tests. ' +
        [0, 1, 2, 4, 6]
          .filter((n, i) => s.tested & (1 << i))
          .map((n) => segment(s, n))
          .join(' '),
    );
  function test(n, i) {
    change(
      { tested: s.tested | (1 << i), truth: n === 4 ? 2 : s.truth },
      ['The test board', segment(s, n)],
      alarm(s, n).rings ? 'ok' : 'move',
    );
  }
  function inspect() {
    const failed = [0, 1, 2, 4, 6, 3, 5, 7].find((n) => alarm(s, n).rings !== triggers(n));
    if (failed === undefined)
      return change(
        { passed: 1, truth: 2 },
        [
          [
            'The bell',
            'A paw on the cord rings it in every weather. A draught and a shower together do the same. Neither on its own.',
          ],
          ['Clove', 'Even the last one out can reach that. Would you give it a pull of your own?'],
        ],
        'ok',
      );
    change(
      {},
      [
        [
          'First disagreement',
          segment(s, failed),
          triggers(failed) ? 'A message went unheard.' : 'Nobody called for help. The watch came running anyway.',
        ],
      ],
      'move',
    );
  }
  put(
    'bell',
    'bell',
    'Ring the west alarm',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'Clove',
            'The first night it rang eighty times. The second night everyone slept through a call for help.',
          ],
          [
            'Clove',
            'Ring when a paw pulls the cord, even in fine weather. Or if we get wind and rain together. Let us sleep through just one or the other.',
          ],
          [
            'The bell',
            'Eight clips. Five units ring the bell. The paw lever counts double. The two weather levers count one per clip.',
          ],
          [
            'Clove',
            'Three controls by the benches and umbrella. One of those contacts is backwards. Try the little weather board to see which.',
          ],
        ]);
      if (s.passed)
        return finish(s.wind > s.wet ? 1 : 2, [
          [
            'A long clear note',
            'Someone in the doorway with very little to recommend them in the way of weight has managed to ring it.',
          ],
          [
            'Clove',
            past('count').end === 1
              ? 'That’s my thumbprint again. Shall I do you a second one?'
              : 'I told you I’d be the last one on duty. I didn’t realize I was volunteering.',
          ],
        ]);
      ask('West warning bell', label, [
        ['Try all eight combinations', inspect],
        [
          'Read the standing orders',
          () =>
            say([
              'Standing orders',
              '“A paw on the cord. Or wind and rain together. No other calls.”',
              '“Five units ring the bell. Anything on the paw lever is doubled.”',
            ]),
        ],
      ]);
    },
    { dial: +s.passed },
  );
  put(
    'weather',
    'charter',
    'Try the weather board',
    () => {
      if (!s.heard) return say(['Weather board', 'A brass line runs back to the bell under the eaves.']);
      if (
        wager(
          'Clove',
          'I saw the rain lever pulled taut on a dry morning. Should I bet against my own workmanship?',
          'The rain contact was right',
          'It was installed backwards',
        )
      )
        return;
      ask('Weather board', 'Test the individual switches without waking everyone.', [
        ['Still weather', () => test(0, 0)],
        ['A paw on the cord', () => test(1, 1)],
        [
          'Weather only',
          () =>
            ask('Weather board', 'A gust or a drop?', [
              ['Wind', () => test(2, 2)],
              ['Rain', () => test(4, 3)],
              ['Both', () => test(6, 4)],
            ]),
        ],
      ]);
    },
    { dial: s.reverse, open: s.passed },
  );
  ['orange', 'eastBench', 'shade'].forEach((spot, i) => {
    const key = lines[i],
      bit = 1 << i;
    function edit(patch, text) {
      change({ ...patch, tested: 0, passed: 0 }, ['Warning contact', text], 'move');
    }
    put(
      spot,
      'spool',
      'Set the contact for ' + sources[i],
      () => {
        if (!s.heard || s.passed) return say(['Copper contact', 'It’s connected to the brass alarm bell.']);
        const moved = !!(s.reverse & bit);
        ask(
          'Contact for ' + sources[i],
          s[key] +
            ' clips. ' +
            supply +
            ' spare. ' +
            (moved ? 'Contact turned over.' : 'Contact in its old position.'),
          [
            [
              'Move clips',
              () =>
                ask('Available positions', 'The cord holds four clips.', [
                  s[key] < 4 &&
                    supply > 0 && ['Add one', () => edit({ [key]: s[key] + 1 }, 'One more clip on the cord.')],
                  s[key] < 3 &&
                    supply > 1 && ['Add two', () => edit({ [key]: s[key] + 2 }, 'Two more clips on the cord.')],
                  !!s[key] && [
                    'Return all on this cord',
                    () => edit({ [key]: 0 }, 'All loose clips back in the tray.'),
                  ],
                  !s[key] &&
                    supply <= 0 && [
                      'Inspect the empty cord',
                      () => say(['Cord', 'All eight clips are in use elsewhere.']),
                    ],
                ]),
            ],
            [
              moved ? 'Return contact to its old side' : 'Turn the contact over',
              () =>
                edit(
                  { reverse: s.reverse ^ bit },
                  moved ? 'It is back as it was.' : 'The switch works the other way around.',
                ),
            ],
            ['Simulate one pull', () => test(bit, i + 1)],
          ],
        );
      },
      { tone: ['green', 'gold', 'blue'][i], dial: s[key], open: +!!(s.reverse & bit) },
    );
  });
}
// Three tilted vanes in a sighting frame. The top apertures in the red
// and blue vanes are offset by one. Both animals can test the actual view.
const paints = ['red', 'gold', 'blue'];
const windows = ['left signal', 'stair', 'names', 'door', 'right signal'];
const shadow = (s, tall) => paints.map((color, i) => 1 + s[color] + (tall ? i - 1 : 0));
const clear = (spots) => [1, 2, 3].every((i) => spots.includes(i));
function shadeLine(spots) {
  return paints.map((name, i) => name + ' over ' + windows[spots[i]]).join(', ') + '.';
}
export function blind({ s, goal, note, put, say, ask, change, finish, rat, wager }) {
  goal(
    'front',
    s.pass === 3
      ? 'Which way out remains clear?'
      : s.heard
        ? 'A screen for two heights'
        : 'A private way past the gate',
  );
  const high = shadow(s, true),
    low = shadow(s, false);
  if (s.heard)
    note(
      'Hide the stair, the names and the door. Both signal lights must stay visible, at both heights. The vanes stand in front of the gate.',
    );
  if (s.seen & 1) note('Cat view. ' + shadeLine(high));
  if (s.seen & 2) note('Rat view. ' + shadeLine(low));
  if (s.pass)
    note(
      ['', 'All three hidden at cat height.', 'All three hidden at rat height.', 'Both views checked.'][s.pass],
    );
  function watch() {
    const short = rat(),
      spots = short ? low : high,
      bit = short ? 2 : 1;
    change(
      {
        seen: s.seen | bit,
        pass: s.pass | (clear(spots) ? bit : 0),
        truth: s.seen && s.seen !== bit ? 1 : s.truth,
      },
      [
        [short ? 'Lower aperture' : 'Upper aperture', shadeLine(spots)],
        [
          'Through the glass',
          clear(spots)
            ? 'Only the two little signal lights are visible.'
            : 'Still visible, ' + windows.filter((_, i) => !spots.includes(i)).join(', ') + '.',
        ],
      ],
    );
  }
  put(
    'signalMirror',
    'visor',
    'Look through the sighting frame',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'A window in miniature',
            'A glass set at the height of a cat and another almost in the dirt. Opposite them, three painted screens.',
          ],
          [
            'Instructions in Flint’s hand',
            '“Hide the address slips, stair and door from onlookers. Leave the two signal lights visible. Test from both heights.”',
          ],
          [
            'A second note',
            '“Last time the committee investigated a complaint about a screen, they stood up to get a better look. Kindly resist this impulse.”',
          ],
        ]);
      if (s.pass === 3)
        return finish(s.gold === 0 ? 1 : 2, [
          [
            'The two signal flags',
            'Each remains visible, even through the low glass. Behind the screens hands take down a ladder and carry it to the west line.',
          ],
          [
            'Green pencil',
            '“There was a very small observer on this side of the glass. Thank you for remembering him.”',
          ],
        ]);
      if (
        s.seen &&
        wager(
          'A wager on the frame',
          'Will the middle screen hide the same thing from both heights?',
          'The gold stays in place',
          'All three seem to move',
        )
      )
        return;
      watch();
    },
    { high, low },
  );
  ['gateRed', 'gateGold', 'gateBlue'].forEach((spot, i) => {
    const key = paints[i];
    put(
      spot,
      'screen',
      'Adjust the ' + key + ' screen',
      () => {
        if (!s.heard || s.pass === 3)
          return say(['A painted shutter', 'The little sighting frame stands on the drive.']);
        ask(
          'The ' + key + ' screen',
          'On the ' +
            ['left', 'middle', 'right'][s[key]] +
            ' rail. ' +
            (i === 1 ? 'Its two edges line up.' : i === 0 ? 'The top leans left.' : 'The top leans right.'),
          [0, 1, 2]
            .filter((k) => k !== s[key])
            .map((k) => [
              'Slide to the ' + ['left', 'middle', 'right'][k] + ' rail',
              () =>
                change(
                  { [key]: k, pass: 0 },
                  ['The rail', 'A soft click. The sighting frame needs both views checked again.'],
                  'move',
                ),
            ]),
        );
      },
      { tone: key, dial: s[key], lean: i - 1 },
    );
  });
}

// The real opening in the fence is just high enough for the small form.
// A messenger on a litter follows the player's progress through the gap.
// Save only safe moorings. Leaving the area never strands a moving actor.
export function rescue({ s, goal, note, put, say, ask, change, finish, rat, past }) {
  const secure = past('hoist').end === 1,
    kept = past('courier').end === 1;
  goal(
    'lane',
    s.tow === 3
      ? 'A private letter for Mother'
      : s.tow === 2
        ? 'The last few inches'
        : s.tow
          ? 'Through the slats'
          : s.heard
            ? 'Where the water came up'
            : 'Back to Pica by the fence',
  );
  if (s.heard)
    note(
      'Mallow is inside the fenced strip between Darwin and Cantor. Pica has laid a line through the narrow part.',
    );
  if (s.terms)
    note(
      s.terms === 1
        ? 'A sealed letter for her sister is still under Mallow’s paw.'
        : 'Mallow’s sister is to hear the letter with Pica.',
    );
  if (s.witness)
    note('The ferry is ready. ' + (secure ? 'Mallow has the brake.' : 'Flint has both ends of the brake.'));
  if (s.tow === 1) note('The runner follows me as far as the inner guide. Only the small shape will fit.');
  if (s.tow === 2) note('The sled is at the slats. The outside handle hangs just beyond the gap.');
  if (s.tow === 3) note('The sling is on the dry side of the fence. Pica is holding the return address.');
  put('walkway', 'pica', 'Meet Pica by the west line', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        [
          'Pica',
          'There’s the lead rope. The low part of the fence is just between the houses. If you put your head on the ground it won’t seem quite so small.',
        ],
        ['Pica', 'I’ve been pulling for all I’m worth. She keeps pushing the hook back.'],
        [
          'Flint',
          secure
            ? 'She has the brake herself. I’m afraid I’ve done a very good job of preventing us moving her without permission.'
            : 'I have the brake. I can hold her quite flat. I just need somebody on the inside to give the word.',
        ],
      ]);
    if (s.tow === 3)
      return ask('Pica', 'The letter’s addressed to Mother. Mallow says I can ask you to stay.', [
        [
          'Stay beside them',
          () =>
            finish(1, [
              [
                'Mallow',
                'Dear Marzipan. I lost the vote on the last seat. I promised the committee I wouldn’t use it myself. So I stayed with him.',
              ],
              ['Marzipan', 'Him?'],
              [
                'Mallow',
                'A little porter. He wouldn’t tell them his name. When it started coming up through the floor he got me onto the ledge. Then he ran.',
              ],
              ['Pica', 'Is this the part where we’re glad you broke a rule?'],
              [
                'Marzipan',
                'This is the part where she gets a hot drink. Then I’m going to ask who wrote that rule.',
              ],
              [
                'Mallow',
                'The rules are in Cantor. Flint has the objections in Eigenspace. Somebody’s been sending promises to the garden.',
              ],
            ]),
        ],
        [
          'Let the family have a minute',
          () =>
            finish(2, [
              [
                'A sound through the wood',
                'The postmistress is crying. The first sound you can make out afterwards is a teacup being put down very carefully.',
              ],
              [
                'Pica',
                'A little porter lifted her onto the ledge. He didn’t have a name they’d take. He went out the other end.',
              ],
              [
                'Pica',
                'Mother says the rule book is in Cantor. Flint has the objections in Eigenspace. I’ll find out who’s been sending promises to the garden.',
              ],
              ['Marzipan', 'I was saving up a word of thanks. Just now I need both paws.'],
            ]),
        ],
      ]);
    say([
      'Pica',
      s.tow === 2
        ? 'I can see her toes. She’s almost through.'
        : s.tow
          ? 'The line runs through a guide just inside the fence. I’m pulling when you move.'
          : 'The rope goes in at the very bottom, all the way to the turn at the back.',
    ]);
  });
  if (!s.tow)
    put(
      'nook',
      'mallow',
      'Listen to Mallow',
      () => {
        if (!s.heard)
          return say(['A white rat', 'Is Pica on the other end of that line? Nobody’s given me the all clear.']);
        if (!rat())
          return say(['Mallow', 'Good heavens. Where are you going to put all that cat on the way back?']);
        if (!s.terms)
          return ask(
            'Mallow',
            'There’s a letter under my paw. For my sister. Once we’re through she’s going to want to read it.',
            [
              [
                'Offer a sealed place in the sling',
                () =>
                  change({ terms: 1 }, [
                    [
                      'Mallow',
                      kept
                        ? 'You were the one who got past both inspectors. All right.'
                        : 'I have a supply of addresses in mustard, if you think we’ll be stopped.',
                    ],
                    [
                      'Mallow',
                      'Don’t let them tell Pica I knew how any of this would turn out. Especially the cups.',
                    ],
                  ]),
              ],
              [
                'Ask her to read it with Pica',
                () =>
                  change({ terms: 2 }, [
                    [
                      'Mallow',
                      'I keep thinking she’s too young for an honest answer. She is, of course, too young to know when I’m making one up.',
                    ],
                    ['Mallow', 'I’ll read it to both of them.'],
                  ]),
              ],
            ],
          );
        if (!s.witness)
          return change({ witness: 1 }, [
            [
              'Mallow',
              secure
                ? 'I have the brake. When you stand between me and the slats I can let the line go.'
                : 'Give Flint one short squeak on the way out. That’s when he’ll take the brake off.',
            ],
            ['The pilot line', 'A blue knot on the ferryman’s side. A red guide just inside the slats.'],
          ]);
        ask('Mallow', 'Ready when you are. The lead rope goes round your shoulders.', [
          [
            'Take the front of the sling',
            () => change({ tow: 1 }, ['Mallow', 'Go ahead. I’ll follow the little bells on your collar.'], 'pick'),
          ],
        ]);
      },
      { test: (p) => p.x < -16.7 },
    );
  function guide() {
    if (!rat())
      return say([
        'Inside the slats',
        'Your shoulder draws the cord taut. There’s no room for the sling beside a cat.',
      ]);
    if (!secure && !s.brake)
      return change(
        { brake: 1 },
        ['Flint', 'I hear you. One rat in the sling. I’m taking her weight now.'],
        'move',
      );
    change(
      { tow: 2 },
      [
        'Mallow',
        secure
          ? 'I’m holding the brake myself. It’s a lovely thing, having the brake.'
          : 'There’s the hook. I can hear Flint counting off the clicks.',
        'Go out ahead of me. Take the blue handle on the dry side.',
      ],
      'move',
    );
  }
  if (s.tow === 1) {
    put(
      'nook',
      'litter',
      'Steady the sling',
      () =>
        say([
          'Mallow',
          'The guide is just inside the gate. If you need to put the line down, it will catch right here.',
        ]),
      { to: 'slat', test: (p) => p.x < -18.6 },
    );
    put('slat', 'handle', !secure && !s.brake ? 'Signal Flint' : 'Thread the inner guide', guide, {
      tone: 'red',
      call: guide,
      test: (p) => p.x < -15.87,
      radius: 0.863,
    });
  }
  if (s.tow === 2) {
    put(
      'slat',
      'litter',
      'Hold the inside knot',
      () => say(['Flint', 'The blue handle is on the far side. It won’t draw until you’re clear.']),
      { to: 'gap', test: (p) => p.x < -15.87 },
    );
    put(
      'gap',
      'handle',
      'Take the outside handle',
      () => {
        if (!rat())
          return say(['Mallow', 'I see a very large paw. I need the toggle to go all the way under, please.']);
        change(
          { tow: 3 },
          [
            ['At the foot of the fence', 'The front of the sled comes through. Then two pink toes. A long pause.'],
            [
              'Mallow',
              'Would you mind telling your end of the rope that we have a perfectly good tail at this end?',
            ],
            [
              'A last pull',
              'The whole of her comes out into the light. Pica has a whisker between her teeth. For a moment nobody is willing to let go.',
            ],
          ],
          'move',
        );
      },
      { tone: 'blue', test: (p) => p.x > -15.632 },
    );
  }
  if (s.tow === 3)
    put('waiting', 'mallow', 'Check on the passenger', () => {
      say([
        'Mallow',
        s.terms === 1
          ? 'My sister will have the sealed letter. Pica is over there practising how to offer it.'
          : 'I promised I’d read it with Pica. She’s taken the envelope to her mother.',
      ]);
    });
}

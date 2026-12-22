// Three superficially miraculous properties of the same correspondence.
// Change the conditions under which it is stamped, selected and delivered.

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const cups = ['', 'red', 'ivory', 'blue'];
const noises = ['', 'a meow', 'a squeak', 'a guitar string'];

export function press({ s, goal, note, put, say, ask, change, finish, wager, rat }) {
  goal(
    'den',
    s.tray ? 'The second sheet in the press' : s.heard ? 'Why is the stamp ahead?' : 'A letter from the future',
  );
  if (s.heard) note('The torn Friday ticket has two deep tooth marks. It is still holding the drawer shut.');
  if (s.trials)
    note(
      'Press wheel, Monday to Saturday and round again. ' +
        [
          s.trials & 1 ? 'A single sheet moves one day.' : '',
          s.trials & 2 ? 'Two sheets move three days.' : '',
          s.trials & 4 ? 'An empty stroke moves two days.' : '',
        ]
          .filter(Boolean)
          .join(' '),
    );
  if (s.spring) note('The little brass collar holds the right tooth out. One thickness registers as two.');
  put(
    'slip',
    'letter',
    'Examine the carbon pad',
    () => {
      if (s.paper) return say(['Carbon pad', 'A supply of blanks. Some are folded once, making two layers.']);
      change({ paper: 1 }, [
        ['Spare paper', 'Under the monitors, a pad of Mallow’s pale onion paper. You tear off a few blanks.'],
        ['In pencil', '“Four hundred days without a Sunday and still nobody has noticed.”'],
      ]);
    },
    { tone: 'blue' },
  );
  put(
    'skirting',
    'piston',
    s.spring ? 'Release the little catch' : 'Inspect the brass collar',
    () => {
      if (!rat())
        return say([
          'Behind the skirting',
          'A linkage runs to the press. There’s a catch about as far in as the length of a rat.',
        ]);
      change(
        { spring: 1 - s.spring },
        [
          'The collar',
          s.spring
            ? 'The second tooth springs back to its normal position.'
            : 'You turn the collar until a single sheet will bear on both teeth. The little pawl still measures its actual thickness.',
        ],
        'move',
      );
    },
    { dial: s.spring },
  );
  put(
    'dial',
    'press',
    s.tray ? 'Draw out the prisoner' : 'Try the dating press',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'Marzipan',
            'This arrived on a Thursday, stamped Friday. It caught in the teeth and the bottom drawer won’t open.',
          ],
          ['The press', 'A wheel shows Monday now. Six names around the rim. Sunday is missing.'],
          [
            'Marzipan',
            'To free a ticket, make exactly the impression it got stuck in. Same day under the pointer at the end of the stroke. Same depth.',
          ],
          ['The ticket', 'Two deep tooth marks. Several pads of practice paper sit by the monitors.'],
        ]);
      if (s.tray)
        return ask(
          'The open drawer',
          'There’s a second sheet stuck to the ticket. A tiny signature shows through.',
          [
            [
              'Lift only the loose corner',
              () =>
                finish(1, [
                  [
                    'Mallow’s note',
                    '“Send on the first morning I miss a collection. Tear off this instruction before delivering.”',
                  ],
                  [
                    'Marzipan',
                    'My sister wasn’t telling time. She was counting strokes. They sound very different when you know.',
                  ],
                ]),
            ],
            [
              'Separate them and read both',
              () =>
                finish(2, [
                  [
                    'Mallow’s note',
                    '“Send on the first morning I miss a collection.” Her instructions cover another, much smaller hand.',
                  ],
                  ['The second leaf', '“I’ll keep the west line open. Don’t send them names.” Signed Clove.'],
                  [
                    'Marzipan',
                    'That sheet was stuck down quite firmly. I imagine someone hoped it would stay that way.',
                  ],
                ]),
            ],
          ],
        );
      if (
        wager(
          'Marzipan',
          'It ought to ignore a stroke with no paper. Ought. What would you back?',
          'The empty stroke counts',
          'No change without paper',
        )
      )
        return;
      const stroke = (layers) => {
        const delta = [2, 1, 3][layers],
          day = (s.position + delta) % 6,
          teeth = layers === 1 && s.spring ? 2 : layers;
        const open = day === 4 && teeth === 2;
        const desc = [
          'A hollow clack. No impression.',
          teeth === 2 ? 'Two deep marks on a single sheet.' : 'One shallow mark.',
          'Two deep marks.',
        ][layers];
        const line = days[s.position] + ' to ' + days[day] + '. ' + desc;
        change(
          {
            position: day,
            trials: s.trials | [4, 1, 2][layers],
            truth: layers && !open ? s.truth : 1,
            tray: +open,
          },
          [
            [
              'The press',
              line,
              open && layers && !s.truth
                ? 'Inside the drawer, a trial strip records an empty stroke of two days.'
                : '',
            ],
            [
              'Marzipan',
              open
                ? 'There. I can hear the return spring.'
                : day === 4
                  ? 'Friday, yes. The ticket’s still biting the teeth.'
                  : !layers && !s.trials
                    ? 'An empty stroke changes the day. Does the thickness make a difference, then?'
                    : '',
            ],
          ],
          'move',
        );
      };
      ask(
        'The press',
        days[s.position] +
          ' under the pointer. ' +
          (s.paper ? 'The ticket is deep and marked Friday.' : 'You have no paper under your paw.'),
        [
          ['Try an empty stroke', () => stroke(0)],
          s.paper && ['Feed one sheet', () => stroke(1)],
          s.paper && ['Feed a folded sheet', () => stroke(2)],
        ],
      );
    },
    { dial: s.position, open: s.tray },
  );
}

export function cup({ s, goal, note, put, say, ask, change, finish, wager, rat }) {
  goal(
    'cantor',
    s.caught ? 'What should Pica know?' : s.mark ? 'Could the answer change?' : 'Pica’s accident at Cantor',
  );
  if (s.heard) note('Pica’s aunt predicted the broken blue cup. Three padded cups now sit on three strings.');
  if (s.mark) note('A note names the cup after it falls. The envelope was already sealed.');
  if (s.under) note('The red and ivory cords now cross under the tray. The blue one goes straight through.');
  if (s.chalk) note('My claw marked the edge of the ' + cups[s.chalk] + ' envelope before the fall.');
  if (s.chosen) note('I tipped the ' + cups[s.chosen] + ' cup. Pica has her reply.');
  put('pica', 'pica', s.chosen ? 'See Pica’s reply' : 'Talk to Pica', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        ['Pica', 'My aunt wrote “Don’t feel bad about the blue cup” three whole days before I knocked it down.'],
        ['Pica', 'I was saving that one for when I was tall enough to reach the milk.'],
        [
          'Pica',
          'There’s a new letter every time. I put socks in the cups. You can have a go without costing us a fortune.',
        ],
        ['Pica', 'They’re all tied to the tray. When one goes over, a letter pops out by my feet.'],
      ]);
    if (s.caught)
      return ask('Pica', 'But she wrote down my accident. How did she know I was going to feel so bad?', [
        [
          'Show her what the tray does',
          () =>
            finish(1, [
              ['Pica', 'One letter for every cup. So she didn’t know which I would break.'],
              ['Pica', 'That means whichever one I broke, she was going to forgive me.'],
              ['Pica', 'I hadn’t thought of that.'],
            ]),
        ],
        [
          'Keep her secret a little longer',
          () =>
            finish(2, [
              ['Pica', 'Oh, good. I’ve been saving the ivory one. I’d like to know what she says about that.'],
              ['The ivory cup', 'She props it up with enormous care.'],
            ]),
        ],
      ]);
    if (!s.chosen)
      return say([
        'Pica',
        s.mark
          ? 'You can hear the paper under the tray before I pick up the envelope. I thought it was sneezing.'
          : 'It doesn’t have to be the blue one. Mother says I ought to admit I’ve experimented with all three.',
      ]);
    const match = s.chosen === s.returned;
    change({ mark: 1, truth: 2, caught: match ? 0 : 1, chosen: 0, returned: 0 }, [
      [
        'A folded note',
        '“About the ' + cups[s.returned] + ' cup. Accidents happen. We can drink out of something else.”',
      ],
      [
        'Pica',
        !match
          ? 'But you knocked down the ' +
            cups[s.chosen] +
            ' one. Things aren’t going to happen in a different order, are they?'
          : s.chalk === s.returned
            ? 'Your scratch! It’s right there on the edge of the envelope.'
            : s.chalk
              ? 'There’s no scratch on this one. I can still see it under the tray, though.'
              : 'There. Just like I said.',
      ],
    ]);
  });
  put(
    'crib',
    'tray',
    s.mark ? 'Look beneath the tray' : 'Inspect the sorting tray',
    () => {
      if (!s.heard)
        return say([
          'A child’s tray',
          'Three colored cords run through eyelets. Someone nearby has put socks on all the crockery.',
        ]);
      if (s.chosen)
        return say([
          'The tray',
          'An envelope lies at Pica’s feet. The little springs underneath are still extended.',
        ]);
      if (!s.mark) return say(['The tray', 'The slides are shut. Three white corners show under the lip.']);
      if (s.chalk && s.read && !s.caught)
        return ask(
          'An unused letter',
          'Your claw mark is still on the ' + cups[s.chalk] + ' envelope. The seal is intact.',
          [
            [
              'Open the unused envelope',
              () =>
                change({ caught: 2 }, [
                  [
                    'The unused reply',
                    '“About the ' +
                      cups[s.chalk] +
                      ' cup. Accidents happen.” Even the comma is in the same place.',
                  ],
                  ['Pica', 'That cup didn’t fall. I was watching.'],
                ]),
            ],
            ['Leave the seal intact', () => change({ read: 0, chalk: 0 }, ['The tray', 'You rub out your mark.'])],
          ],
        );
      if (rat())
        return ask(
          'The underside',
          'Two of the cords pass so close you could unhook them with your nose. The blue one runs in a separate groove.',
          [
            [
              s.under ? 'Uncross the two cords' : 'Cross the red and ivory cords',
              () =>
                change(
                  { under: 1 - s.under },
                  [
                    'The tray',
                    s.under ? 'All three go straight again.' : 'Red pulls the ivory slide. Ivory pulls the red.',
                  ],
                  'move',
                ),
            ],
          ],
        );
      ask(
        'Three sealed envelopes',
        'One above each cord. Your claw can mark one without moving it.',
        [1, 2, 3].map((n) => [
          'Mark the ' + cups[n] + ' envelope',
          () =>
            change({ chalk: n, read: 0 }, [
              'A faint scratch',
              'The ' + cups[n] + ' envelope will be easy to recognize.',
            ]),
        ]),
      );
    },
    { dial: s.under, open: s.chosen },
  );
  ['red', 'white', 'blue'].forEach((spot, i) => {
    const n = i + 1;
    put(
      spot,
      'cup',
      'Tip the ' + cups[n] + ' cup',
      () => {
        if (!s.heard || s.caught)
          return say(['A small cup', 'The cord runs to a tray beside a small cinnamon rat.']);
        if (s.chosen) return say(['A taut cord', 'The tray needs to settle. Pica is holding an envelope.']);
        if (
          wager(
            'Pica',
            'Aunt Mallow put in the socks herself. Will she know it didn’t break?',
            'She won’t send an apology',
            'She’ll send one just the same',
          )
        )
          return;
        const reply = s.under && n !== 3 ? 3 - n : n;
        change(
          { chosen: n, returned: reply, read: +(!!s.chalk && reply !== s.chalk) },
          [
            [
              'The ' + cups[n] + ' cup',
              'It rolls onto the sock. The cord jumps. A flap opens and a sealed envelope slides out.',
            ],
          ],
          'move',
        );
      },
      { tone: ['red', 'cream', 'blue'][i], open: +(s.chosen === n) },
    );
  });
}

export function draft({ s, goal, note, put, say, ask, change, finish, wager, rat }) {
  goal(
    'eigen',
    s.carrier
      ? 'Catch the loose mail'
      : s.heard
        ? 'The draught behind the chairs'
        : 'A letter that arrived by air',
  );
  if (s.heard)
    note(
      'A fragile sheet is caught in the east duct. The fan reverses. A second opening bleeds off some of the pull.',
    );
  if (s.tests & 1) note('Full suction slams the east valve. A weaker stream might leave it open.');
  if (s.tests & 2)
    note('The west end is sharp. The moving air will carry a sheet all the way there if the side vent is shut.');
  if (s.tail) note('A handkerchief covers the sharp teeth at the west end.');
  if (s.carrier)
    note(
      s.carrier === 1 ? 'Paper flutters in the tray by the aisle.' : 'The west grating holds a square of paper.',
    );
  const delivered = () =>
    finish(s.carrier, [
      ['The writing', '“If the rain comes, close the west shutter. Never block both ends. Love to Pica.”'],
      [
        'The reverse',
        'The lower half was cut off with pinking shears. The zigzag runs right through an older green signature.',
      ],
      [
        'A trace of grease',
        'Every fold faces the same way. Someone had stacked a whole season’s worth of mail in the duct.',
      ],
    ]);
  function air(patch) {
    const { fan, vent, flap, tail } = { ...s, ...patch };
    const effect =
      fan === 0
        ? 'The paper vane rests against its spindle.'
        : fan === 1
          ? 'The vane leans east. Dust blows towards the little door.'
          : 'A thin stream of dust sweeps west, from the wall towards the grate.';
    let message = '';
    if (fan === 2 && !vent) message = 'The round door stays shut.';
    if (fan === 2 && vent) {
      patch.truth = flap ? 1 : 2;
      if (flap || tail) {
        patch.carrier = flap ? 1 : 2;
        message = flap
          ? 'A white corner spins free. The letter settles in the tray behind the last row.'
          : 'A sharp report. A sheet of paper sticks to the handkerchief at the west end.';
      } else {
        patch.vent = 0;
        patch.tests = s.tests | 1;
        message = 'The rush of air slams the door on the paper. The rusty grille at the far end rattles.';
      }
    }
    change(patch, [['Duct', effect, message]], 'move');
  }
  put(
    'vane',
    s.carrier === 1 ? 'letter' : 'vane',
    s.carrier === 1 ? 'Read the airborne letter' : 'Check the wind vane',
    () => {
      if (s.carrier === 1) return delivered();
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'Delivery tray',
            'A strip of white paper came in through the east wall. Half of it is still in the duct.',
          ],
          [
            'Label on the fan',
            '“Reversible. Please open the little bypass before drawing air through the seating area.”',
          ],
          [
            'The duct',
            'One round door on the east side. A rusty grate on the west. A little yellow shutter here by the aisle.',
          ],
        ]);
      if (s.carrier) return say(['The tray', 'Something is fluttering on the west grille.']);
      ask('The bypass', s.flap ? 'Air can escape halfway down the line.' : 'The yellow shutter is latched.', [
        [s.flap ? 'Close the bypass' : 'Open the bypass', () => air({ flap: 1 - s.flap })],
        [
          'Release a feather',
          () =>
            change(
              { tests: s.tests | 2 },
              [
                'The feather',
                !s.fan
                  ? 'It drops.'
                  : s.fan === 1
                    ? 'It sticks to the east door.'
                    : s.flap
                      ? 'It falls just short of the aisle.'
                      : 'It shoots west and snags on a sharp tooth.',
              ],
              'page',
            ),
        ],
      ]);
    },
    { dial: s.fan, open: s.flap, tone: 'gold' },
  );
  put(
    'fan',
    'fan',
    'Turn the fan switch',
    () => {
      if (s.carrier) return say(['Fan', 'The motor has stopped. The letter is loose.']);
      if (!s.heard) return say(['Fan', 'Switches for in and out. A blue ribbon runs to a tray in the aisle.']);
      if (
        wager(
          'A note from the engineer',
          'I’ll back the western grille. Which will catch the page on the first pull with the door open?',
          'The middle tray',
          'It’ll miss the tray',
        )
      )
        return;
      ask('Fan', ['Off.', 'Blowing east.', 'Drawing air from the east.'][s.fan], [
        ['Blow towards the east wall', () => air({ fan: 1 })],
        ['Draw from the east wall', () => air({ fan: 2 })],
        ['Stop the blades', () => air({ fan: 0 })],
      ]);
    },
    { dial: s.carrier ? 0 : s.fan },
  );
  put(
    'vent',
    'hatch',
    'Examine the east door',
    () => {
      if (s.carrier) return say(['The round door', 'Only a scrap of gum remains.']);
      if (!s.heard)
        return say(['The round door', 'The duct goes past a fan and under the last seats, into the aisle.']);
      ask(
        'The round door',
        s.vent
          ? 'A white corner trembles in the opening.'
          : 'A featherweight flap. Under strain the little spring snaps it shut.',
        [[s.vent ? 'Shut the flap' : 'Lift the flap', () => air({ vent: 1 - s.vent })]],
      );
    },
    { open: s.vent },
  );
  put(
    'bleed',
    s.carrier === 2 ? 'letter' : 'grille',
    s.carrier === 2 ? 'Unpin the rescued letter' : 'Inspect the grille',
    () => {
      if (s.carrier === 2) return delivered();
      if (!s.heard || s.carrier)
        return say([
          'Sharp teeth',
          'The slats bend towards the last seats. A linen handkerchief is jammed inside.',
        ]);
      if (!rat())
        return say([
          'Sharp teeth',
          'A handkerchief hangs inside. The opening admits your whiskers, up to a point.',
        ]);
      if (s.fan) return say(['Sharp teeth', 'The cloth is slapping too fast to catch.']);
      change(
        { tail: 1 - s.tail },
        [
          'The handkerchief',
          s.tail
            ? 'You take the cloth off the teeth.'
            : 'You draw it taut over the grille. The loose end braces the little door by the cord.',
        ],
        'move',
      );
    },
    { open: s.tail },
  );
}

export function answer({ s, goal, note, put, say, ask, change, finish, past, rat }) {
  goal(s.reply === 3 ? 'bunk' : 'den', s.reply === 3 ? 'Who held the pen?' : 'A question to ask today');
  if (s.heard)
    note('Flint can supply a prepared answer to any of Pica’s three sounds. The sorter sees the outer flap.');
  if (s.sign) note('Pica heard ' + noises[s.sign] + ' in the music nook. She sealed that sound inside.');
  if (s.witness) note('Flint will keep a copy of the outside. The words inside are still ours.');
  if (s.reply === 3) note('One page mentions both sounds. Flint saw the sorter.');
  function sound(sign) {
    if (s.reply === 3) return;
    change({ sign, reply: 0 }, [
      'Pica',
      '“I just heard ' +
        noises[sign] +
        '.” I’ve put it in the middle and sealed it. Even a cat would leave a tooth mark opening that.',
    ]);
  }
  put(
    'guitar',
    'pica',
    'Visit Pica by the guitars',
    () => {
      if (!s.heard)
        return say(['Pica', 'Mother is in one of her planning moods. There’s some fresh paper in the red box.']);
      if (s.reply === 3)
        return say(['Pica', 'The big cat was watching the post. He said three words beginning with B.']);
      ask(
        'Pica',
        'Make a sound here and I’ll write it inside. I can tell a squeak from a meow even with my eyes closed.',
        [
          ['Pluck a guitar string', () => sound(3)],
          ['Let her hear my voice', () => sound(rat() ? 2 : 1)],
        ],
      );
    },
    {
      call: () => {
        if (s.heard && s.reply !== 3) sound(rat() ? 2 : 1);
      },
    },
  );
  put('pillow', 'flint', 'Talk to the cat in the back room', () => {
    if (s.reply === 3)
      return ask(
        'Flint',
        'The answering hand belongs to Clove. A tenant clerk. Shall I put her name in the public minutes?',
        [
          [
            'Record what she did, without a name',
            () =>
              finish(1, [
                ['Flint', 'Good. Names have a way of walking off with addresses.'],
                [
                  'Clove, on the second page',
                  '“Mallow went to argue about storm places. Look at the weights in the Bayes sunroom. And the requests under the reading lamp in Aumann.”',
                ],
                ['Flint', 'I have to seat everyone in Eigenspace. Nobody tells me how many everyone is.'],
              ]),
          ],
          [
            'Invite Clove to sign her account',
            () =>
              finish(2, [
                [
                  'Clove, on the second page',
                  '“Clove. I wrote the reply. I saw Mallow cross out the storm list while we were counting places.”',
                ],
                [
                  'Flint',
                  'The old requests are under the reading lamp at Aumann. The test weights are in the sunroom at Bayes. Try seating that lot in Eigenspace.',
                ],
                ['Pica', 'Aunt Mallow can’t have gone very far. She left her good pen.'],
              ]),
          ],
        ],
      );
    if (!s.heard)
      return say([
        'A smoky cat',
        'Someone called the postmistress a prophet. If you’re after a demonstration, try the red box first.',
      ]);
    if (s.witness)
      return say([
        'Flint',
        'I’ll watch the outer flap. If my prediction is exactly right you can put the card back in my pocket.',
      ]);
    change({ witness: 1 }, [
      [
        'Flint',
        'I run the storm seats. Once, I put out exactly enough chairs for everyone who answered the invitation. It nearly killed two guests.',
      ],
      [
        'Flint',
        'Three sounds. I can have a note ready for each, just like your cups. The sorter reads the outside, never the middle.',
      ],
      [
        'Flint',
        past('press').end === 2
          ? 'You already know the name at the foot of the page. Can you make her use it?'
          : 'I’ll keep a rubbing of whatever you put on the outside.',
      ],
    ]);
  });
  put('post', 'post', 'Address an experiment', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        [
          'Marzipan',
          'Prepared letters, stored in a tube. I’d trade the lot for one blot of ink that was still wet.',
        ],
        ['Pica', 'I can write what I hear by the guitars. A meow, a squeak, or a guitar string.'],
        [
          'Marzipan',
          'Flint, the cat in the back bedroom, says he could answer even that with three old cards. Would you like to take him on?',
        ],
      ]);
    if (s.reply === 3)
      return say(['The reply', 'A wet blot of green ink. Flint followed the sorter into the back room.']);
    if (!s.sign)
      return say(['Unfinished post', 'Pica has a pencil in the music nook. The inner page is still blank.']);
    if (!s.witness)
      return say([
        'Blank receipt',
        'A signature line for a witness. Flint has taken the best patch of carpet in the bedroom.',
      ]);
    const send = (outside) => {
      if (outside === s.sign)
        return change({ reply: 1, decoy: outside }, [
          ['A tidy card', '“You heard ' + noises[outside] + '. What a fine noise!”'],
          [
            'Flint',
            'Exactly the card I took from my pocket. You haven’t made the sorter read past the first fold.',
          ],
        ]);
      change({ reply: 3, decoy: outside }, [
        ['The envelope', 'The sorter sends it back. Then a small paw snatches it away again.'],
        [
          'Wet green ink',
          '“You marked ' +
            noises[outside] +
            ' outside and ' +
            noises[s.sign] +
            ' inside. Which of you two expects me to apologize for the other?”',
        ],
        ['Pica', 'She stuck her paw right in it. It’s still wet. Flint went after her.'],
      ]);
    };
    ask(
      'Outside of the envelope',
      'The sealed message says ' + noises[s.sign] + '. Mark the sorting slip.',
      [1, 2, 3].map((n) => ['Write “' + noises[n] + '”', () => send(n)]),
    );
  });
}

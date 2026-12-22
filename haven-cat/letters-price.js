// The first safe post. A child, two inspectors and a real delivery.
// Neither inspector knows that the three little tubes extend to the ground.
const roads = ['', 'lamppost', 'low stump', 'far lantern'];
function evidence(s, i) {
  const bit = 1 << (i - 1);
  return (s.flags & bit ? 1 : 0) + (s.noise & bit ? 2 : 0);
}
const gossip = ['quiet, flag down', 'quiet, flag up', 'loud, flag down', 'loud, flag up'];
const noises = ['the lamppost', 'the low stump', 'the far lantern'];

export function courier({ s, goal, note, put, say, ask, change, finish, wager, rat, stamps, past }) {
  goal(
    s.fly ? 'park' : s.heard ? 'nursery' : 'stage',
    s.fly
      ? 'Was the letter worth hiding?'
      : s.heard
        ? 'A private delivery in the park'
        : 'The parcel beside the stage',
  );
  if (s.heard)
    note(
      'Flint and Clove inspect a sack each. Pica needs the one I squeaked into last. A meow is audible to everyone. A squeak travels only in the pipe.',
    );
  if (s.rules || s.trial)
    note(
      'Flint searches the loudest sack. Clove searches the quietest. A meow outweighs a raised flag. Ties mean more searches.',
    );
  if (s.heard) note([1, 2, 3].map((i) => roads[i] + ', ' + gossip[evidence(s, i)]).join(' · ') + '.');
  if (s.code) note('Pica heard the last squeak at ' + noises[s.code - 1] + '.');
  if (s.owe) note('Clove will let the quiet sacks pass on this run.');
  const deliver = () => {
    if (!s.code)
      return say([
        'The parcel',
        'Nobody has heard a private call. All three square envelopes still contain leaves.',
      ]);
    if (!s.noise)
      return say(['Departure', 'The two inspectors wait for at least one call they can hear. No one moves.']);
    const values = [1, 2, 3].map((i) => evidence(s, i));
    const high = Math.max(...values),
      low = Math.min(...values),
      real = values[s.code - 1];
    const caught = high === real || (!s.owe && low === real);
    const inspected = (n) => noises.filter((_, i) => values[i] === n).join(' and ');
    change(
      { fly: +!caught, trial: 1, leak: +!!(s.leak || caught), truth: 2 },
      [
        [
          'At the stage',
          'Flint stops the post from ' +
            inspected(high) +
            '. ' +
            (s.owe ? 'Clove stays at her desk.' : 'Clove opens the one from ' + inspected(low) + '.'),
        ],
        [
          caught ? (high === real ? 'Flint' : 'Clove') : 'Pica',
          caught
            ? 'An address. I suppose you’d like me to forget it. Fortunately your little friend has written a practice address in mustard.'
            : 'I got the one with the real ink. Come and see me in the middle of the park. I’m afraid it means something.',
        ],
        [
          'Pica',
          caught
            ? 'The cat stopped every loud one. The clerk tried all the quiet ones. They both hear a meow farther off than they can see a raised flag.'
            : '',
        ],
      ],
      'move',
    );
  };
  put('stage', 'flint', 'Talk to Flint on the stage', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        [
          'Flint',
          'Prove we can get a private letter through even if Clove and I both go looking for it. We’ll be good and pretend to be bad.',
        ],
        [
          'Flint',
          'Three posts. Up by the lamp near the stage. The low stump. Down by the far lantern. The inspection order is on the little board beside the stage.',
        ],
        [
          'Pica',
          'I’ll put our letter on whichever line you last squeak into. Those little pipes carry a squeak to me and nobody else.',
        ],
        [
          'Pica',
          'A meow carries to everybody. There has to be one or they won’t send the post. When everything’s set, pull any of the three cords.',
        ],
        [
          'Flint',
          past('chairs').end === 1
            ? 'I’ll take my place by the trolley. I plan to be an exceptionally bad cat.'
            : 'I can see the whole park from the trolley by the door. They oughtn’t to have let me put it there.',
        ],
      ]);
    if (s.fly)
      return say(['Flint', 'That parcel was bigger on the inside. Pica took it to the middle of the park.']);
    ask('Flint', 'We’ll both inspect the sacks. On a tie we’re allowed to inspect more than one.', [
      ['Pull the dispatch cord', deliver],
      [
        'Read Pica’s note again',
        () =>
          say([
            'Pica',
            '“A squeak chooses our sack. A meow summons the inspectors. There’s a pipe at every post. I will always go by your last squeak.”',
          ]),
      ],
    ]);
  });
  put(
    'banner',
    'letter',
    'Read the inspection order',
    () => {
      if (!s.heard) return say(['On the back', '“To be opened at the request of a very bad cat.”']);
      if (!s.rules)
        return change({ rules: 1 }, [
          [
            'A rule for each inspector',
            '“Flint opens the most conspicuous sacks. Clove opens the least conspicuous. In each class, inspect all ties.”',
          ],
          [
            'In small print',
            '“A voice heard in the park counts for two marks. A raised flag counts for one. No other marks.”',
          ],
        ]);
      if (
        !s.fly &&
        wager(
          'The stage manager',
          'If we raised all three flags and rang every line alike, could we overwhelm the two inspectors?',
          'At least one would slip through',
          'They’d stop the lot',
        )
      )
        return;
      if (!s.owe && !s.fly && stamps >= 2)
        return ask(
          'Relief fund',
          'For two stamps Clove can be seconded to the relief desk for this delivery. Flint can still inspect every tie.',
          [
            [
              'Cover the clerk’s shift',
              () =>
                change({ owe: 1, spent: s.spent + 2 }, [
                  'Clove',
                  'I’ll be in the corner being scrupulously unobservant.',
                ]),
              '2 stamps',
            ],
          ],
        );
      say(['Two inspectors', '“Highest and lowest. Two for a public call. One for a flag. Inspect all ties.”']);
    },
    { tone: 'gold' },
  );
  put('highPost', 'pica', 'Visit Pica in the park', () => {
    if (!s.fly)
      return say([
        'Pica',
        'You can put your nose right down the pipe and squeak. It’s perfectly private except for the part where I hear it.',
      ]);
    finish(s.owe ? 3 : s.leak ? 2 : 1, [
      [
        'A green letter',
        '“Do you remember you once said, if I was ever in trouble, write you the name of the thing I needed most?”',
      ],
      ['The next line', '“Time. Leave the west line open. It still runs under the fence.”'],
      [
        'Pica',
        s.leak
          ? 'I was right about the mustard. And I was wrong to think she wanted a birthday tea.'
          : 'I told her that when I was very little. I’d thought she might say a birthday tea. I’m quite good at putting those on.',
      ],
    ]);
  });
  ['parkLight', 'lowStump', 'parkSail'].forEach((spot, index) => {
    const i = index + 1,
      bit = 1 << index;
    const voice = () => {
      if (!s.heard || s.fly) return;
      if (rat())
        return change(
          { code: i, noise: s.noise & ~bit },
          [
            'At ' + noises[index],
            'A tiny answer runs up the tube. Pica will use this sack. The public reed falls silent.',
          ],
          'move',
        );
      change(
        { noise: s.noise | bit, code: s.code === i ? 0 : s.code },
        [
          'At ' + noises[index],
          'Your call sounds across the park. The public reed stays up. Any private sound on this line is lost.',
        ],
        'move',
      );
    };
    put(
      spot,
      'signal',
      'Use the post by ' + noises[index],
      () => {
        if (!s.heard)
          return say([
            'A park post',
            'A cord leads back to the stage. The tube is just the size of a rat’s nose.',
          ]);
        if (s.fly)
          return say(['The empty sack', 'The post is in. Pica has taken the parcel to the middle of the park.']);
        ask(
          'At ' + noises[index],
          gossip[evidence(s, i)] +
            '. ' +
            (s.code === i ? 'Pica has heard this pipe.' : 'A call will sound in this pipe.'),
          [
            [
              s.flags & bit ? 'Lower the flag' : 'Raise the flag',
              () =>
                change(
                  { flags: s.flags ^ bit },
                  ['Brass cleat', s.flags & bit ? 'The red cloth falls.' : 'The red cloth rises.'],
                  'move',
                ),
            ],
            [rat() ? 'Squeak into the tube' : 'Meow into the tube', voice],
            ['Pull the dispatch cord', deliver],
          ],
        );
      },
      { tone: ['red', 'blue', 'gold'][index], dial: evidence(s, i), open: +(s.code === i), call: voice },
    );
  });
}

// A trade that fails as three bilateral trades. There is one no-cost
// allocation where everybody would rather sign than walk away.
const names = ['unassigned', 'Pica', 'Clove', 'Flint', 'the relief desk'];
const lot = ['cart', 'coat', 'watch'];
const items = ['the covered trolley', 'the oilskin', 'the night watch'];
const quote = (q, i) =>
  [
    'I won’t stand watch without the trolley at Clove’s window. If I’m not on watch I want the oilskin. It reminds me of someone.',
    q.bond
      ? 'The relief desk has a dry sorting shed. The watcher will let me use it.'
      : 'I need either the oilskin or the trolley to keep the sorting dry. My hands are full. No taking the watch.',
    'I’ll do the watch if I get the oilskin. Off duty I’ll take either the coat or the trolley. Somebody has to pull it.',
  ][i];
function deal(q) {
  const { watch, cart, coat } = q;
  return [
    watch === 1 ? cart === 2 : coat === 1,
    watch === 4 || (watch !== 2 && (cart === 2 || coat === 2)),
    watch === 3 ? coat === 3 : coat === 3 || cart === 3,
  ];
}

export function exchange({ s, goal, note, put, say, ask, change, finish, wager, stamps, past }) {
  goal(
    'kitchen',
    s.ready
      ? 'What did the old contract say?'
      : s.heard
        ? 'An agreement in Bayes'
        : 'The smallest market in Berkeley',
  );
  const line =
    'Trolley to ' + names[s.cart] + '. Oilskin to ' + names[s.coat] + '. Watch to ' + names[s.watch] + '.';
  if (s.heard) note(line);
  for (let i = 0; i < 3; i++) if (s.heard & (1 << i)) note(names[i + 1] + ' · ' + quote(s, i));
  if (s.bond) note('The relief desk has been paid to take the watch.');
  function arrange(i) {
    const field = lot[i];
    ask(
      'An offer of ' + items[i],
      line,
      [1, 2, 3].map((j) => [
        'Offer to ' + names[j],
        () => change({ [field]: j }, [['On the margin', names[j] + ' pencilled in against ' + items[i] + '.']]),
      ]),
    );
  }
  function terms() {
    ask(
      'Unsigned agreement',
      line,
      items.map((item, i) => !(s.bond && i === 2) && ['Assign ' + item, () => arrange(i)]),
    );
  }
  const settle = () => {
    if (s.ready)
      return finish(s.bond ? 2 : 1, [
        [
          'Old agreement',
          'Under the signed sheet, two earlier signatures. One in Clove’s ink and one with a print far too big for a rat.',
        ],
        [
          'Clove',
          'Flint has been paying for the mail out of his own allowance. Mallow made me swear I’d never tell.',
        ],
        ['Flint', 'Clove.'],
        ['Clove', 'I’ve told one cat. The rat will have to find out independently.'],
      ]);
    if (!s.cart || !s.coat || !s.watch)
      return say([
        'An unsigned line',
        'No one will sign until all three promises are on the same piece of paper.',
      ]);
    const answer = deal(s);
    const valid = answer.every(Boolean);
    change(
      { trial: 1, ready: +valid, truth: 2 },
      valid
        ? [
            [
              'Pica',
              s.bond
                ? 'A paid watcher and an oilskin all to myself. I’ll lend it to her when she comes back.'
                : 'If the trolley stays at Clove’s I can ring the alarm without leaving the window. I’ll stand watch.',
            ],
            ['Flint', 'All three signatures. No one had to trust anyone for longer than it took the ink to dry.'],
            ['Clove', 'There’s a much older contract under the bottom sheet.'],
          ]
        : answer.map((ok, i) => [names[i + 1], ok ? 'I’d sign if the other two did.' : quote(s, i)]),
    );
  };
  put(
    'breakfast',
    'charter',
    s.ready ? 'Lift the agreement' : 'Read the offer on the kitchen floor',
    () => {
      if (s.ready) return settle();
      if (!s.heard)
        return say([
          'A triplicate contract',
          'Three signatures missing. The parties are scattered about the kitchen. Pica has found something in the teapot.',
        ]);
      ask('The whole bargain', line, [
        ['Change a promise', terms],
        ['Ask for all three signatures', settle],
        !s.bond &&
          stamps >= 2 && [
            'Hire the relief desk for the night',
            () =>
              change({ spent: s.spent + 2, bond: 1, watch: 4 }, [
                'Relief desk',
                'A substitute takes the watch. Clove can sort in the dry shed. The coat and trolley are still up for negotiation.',
              ]),
            '2 stamps',
          ],
      ]);
    },
    { dial: s.heard, open: s.ready },
  );
  ['teapot', 'lobby', 'blueRoom'].forEach((spot, i) => {
    const name = names[i + 1];
    const written = !past('courier').end && i !== 1;
    put(
      spot,
      written ? 'letter' : ['pica', 'clove', 'flint'][i],
      (written ? 'Read ' : 'Hear ') + name + '’s terms',
      () => {
        const bit = 1 << i;
        if (!(s.heard & bit))
          return change({ heard: s.heard | bit }, [
            [
              name,
              !s.heard
                ? 'One oilskin. One trolley. One very wet night watch. The contract on the kitchen floor can assign them in any combination.'
                : '',
              quote(s, i),
            ],
            [
              name,
              [
                past('cup').end === 1
                  ? 'It’s the coat my aunt wore when she told me about the cups.'
                  : 'There’s a piece of my aunt’s coat under every cup.',
                'Nothing counts until all three of us sign the same sheet.',
                'No more swapping one thing at a time. I had both the coat and the trolley yesterday and nobody at all was watching.',
              ][i],
            ],
          ]);
        if (
          i === 2 &&
          wager(
            'Flint',
            'Will Clove insist on having the trolley in every bargain she’d actually take?',
            'She needs it',
            'The oilskin could be enough',
          )
        )
          return;
        say([name, quote(s, i), deal(s)[i] ? 'I would sign this offer.' : 'I couldn’t sign this offer.']);
      },
      { tone: i ? 'blue' : 'gold' },
    );
  });
}
// Two witnesses, one source. A single cork silences both. The wax strips
// contain a reproducible reference pulse as well as the disputed words.
const groove = (label, delay) => ((label + delay) % 7) + 1;
const trace = (s, i) => groove(i ? 4 : 1, i ? s.right : s.left);
const ready = (s) => s.read === 3 && s.proof === 3;
export function echo({ s, goal, note, put, say, ask, change, finish, wager, rat }) {
  goal(
    'front',
    s.mix ? 'Whose voice is on the wax?' : s.heard ? 'Two witnesses at the gate' : 'Who followed the post?',
  );
  if (s.heard)
    note(
      'Two witnesses heard “shut west” by the front gate. Each listened through a horn with a little wax drum. A single cork fits the listening post between them.',
    );
  if (s.proof & 1) note('One sound from the middle marked both strips.');
  if (s.proof & 2) note('With the common throat stopped, neither strip moved.');
  if (s.read & 1) note('Red horn. The little mark for a new sound is at ' + trace(s, 0) + '.');
  if (s.read & 2) note('Blue horn. The new mark is at ' + trace(s, 1) + '.');
  if (ready(s))
    note('Play the strips together with both new sounds falling on the first tooth. Seven teeth to a turn.');
  function record() {
    if (!s.heard) return;
    const blocked = s.silence === 1;
    change(
      { proof: s.proof | (blocked ? 2 : 1), call: s.call | (rat() ? 2 : 1), truth: blocked ? 1 : s.truth },
      [
        [
          'The listening post',
          blocked
            ? 'The cork muffles your voice. Neither drum moves.'
            : 'You hear your own ' +
              (rat() ? 'squeak' : 'meow') +
              ' come back twice. One wax drum jumps, then the other.',
        ],
        [
          'On the strip',
          !blocked && s.read === 3 ? 'Dark strokes mark the beginning of the sound on both strips.' : '',
        ],
      ],
      'move',
    );
  }
  function mix() {
    if (!ready(s))
      return say([
        'A brass plate',
        '“Two impressions needed. Test with the throat open and stopped before using. Read both strips.”',
      ]);
    if (trace(s, 0) !== 1 || trace(s, 1) !== 1)
      return say([
        'Two cylinders',
        'Red starts at ' + trace(s, 0) + '. Blue at ' + trace(s, 1) + '.',
        'The leading edge of each new sound belongs on the first tooth.',
      ]);
    change(
      { mix: 1 },
      [
        ['First rotation', '“. . . let . . . shut west.”'],
        ['Second rotation', '“Don’t . . . them . . . west.”'],
        [
          'Together',
          '“Don’t let them shut west. They’re still coming through.” The same sneeze cuts the same word in two.',
        ],
        ['Along the rim', 'A pencil has dug an almost invisible question into the wax.'],
      ],
      'move',
    );
  }
  put(
    'drive',
    'horn',
    'Try the listening post',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'Two statements by the gate',
            '“The white courier said shut west. I heard a very heavy step behind her.”',
          ],
          ['The second', '“I heard the courier too. Same words. Same heavy step.”'],
          [
            'Between the statements',
            'Two little horns by the hedge and fence face a larger one here. Wax drums on both. A cork hangs from the larger horn by a string.',
          ],
          [
            'The maker’s card',
            '“Try a call here with and without the stopper. Read both witness strips. Line up the test sounds at the first tooth before playing.”',
          ],
        ]);
      if (s.mix)
        return ask(
          'The wax',
          '“Someone fell in behind me. If I don’t come back, is he to be trusted?” A fleck of fur in the groove.',
          [
            [
              'Keep the wax intact',
              () =>
                finish(1, [
                  [
                    'The groove',
                    'It’s possible the second set of heavy steps was her own. A single tap sends two quite different knocks down the fence.',
                  ],
                  [
                    'A pencil note',
                    '“If the west line closes, the post goes to the floor beside the fire in Aumann.”',
                  ],
                ]),
            ],
            [
              'Lift the fur and lose the impression',
              () =>
                finish(2, [
                  [
                    'Under the fur',
                    'Gray and white. Cat fur on a drum that’s been handled by almost everyone in the district. The tiny letters smear.',
                  ],
                  ['On the backing', '“Alternate sorting floor, Aumann, by the fire.”'],
                ]),
            ],
          ],
        );
      if (
        s.proof & 1 &&
        wager(
          'One witness',
          'With a cork in the middle horn, will our own horns still pick you up?',
          'They’ll both go quiet',
          'At least one will still hear',
        )
      )
        return;
      ask(
        'The listening post',
        s.silence ? 'A cork fills the mouth of the horn.' : 'The mouth of the horn is open.',
        [
          [
            s.silence ? 'Pull the cork' : 'Put in the cork',
            () =>
              change(
                { silence: 1 - s.silence },
                ['The common throat', s.silence ? 'You can hear the wind again.' : 'Even the wind drops away.'],
                'move',
              ),
          ],
          ['Call into the horn', record],
          ['Play both strips', mix],
        ],
      );
    },
    {
      tone: 'cream',
      dial: s.silence,
      call: () => {
        if (!s.mix) record();
      },
    },
  );
  for (let i = 0; i < 2; i++) {
    const name = i ? 'right' : 'left',
      title = i ? 'Blue horn' : 'Red horn';
    function adjust(n) {
      const dial = (s[name] + n) % 7;
      change(
        { [name]: dial },
        [title, 'The new mark comes round to tooth ' + trace({ ...s, [name]: dial }, i) + '.'],
        'move',
      );
    }
    put(
      i ? 'fence' : 'hedge',
      'horn',
      'Read the ' + title.toLowerCase(),
      () => {
        if (!s.heard) return say([title, 'The wax strip is attached to a statement at the front gate.']);
        if (s.mix) return say([title, 'You can follow the complete sentence on the strip in the middle.']);
        if (!(s.proof & 1))
          return say([
            title,
            'Old voices. You can’t see where one starts and another ends. The big horn points straight down this one.',
          ]);
        if (!(s.read & (1 << i)))
          return change({ read: s.read | (1 << i) }, [
            title,
            'A fresh impression begins at tooth ' + trace(s, i) + '. Seven teeth to the wheel.',
            i
              ? '“I couldn’t possibly have been mistaken. Someone on the far side heard her too.”'
              : '“I was in some doubt until I spoke to the other witness.”',
          ]);
        ask(title, 'The new impression begins at tooth ' + trace(s, i) + '. Seven teeth to the wheel.', [
          ['Turn one tooth forward', () => adjust(1)],
          ['Turn three teeth forward', () => adjust(3)],
        ]);
      },
      { tone: i ? 'blue' : 'red', dial: trace(s, i) },
    );
  }
}

const closes = ['no closing rule', 'first rain', 'water at the brass notch', 'dawn'];
const bonds = ['nobody', 'the first addressee', 'the last porter', 'the night watch'];
const parts = ['one undivided sheet', 'the whole letter in public', 'the public rule with the address sealed'];

export function compact({ s, goal, note, put, say, ask, change, finish, past, stamps }) {
  const privatePost = past('weight').end === 1 && past('carbon').end === 1 && past('answer').end === 1;
  const line = 'Closure, ' + closes[s.terms] + '. Surety, ' + bonds[s.bond] + '. Filing, ' + parts[s.seal] + '.';
  const guaranteed = s.bond === 3 || s.risk;
  const atomic = s.trust || s.risk;
  goal('fire', s.sign === 3 ? 'What has Flint been hiding?' : 'An agreement beside the fire');
  if (s.heard)
    note(
      'Flint won’t wait until dawn. Clove won’t close for rain alone. The surety needs two free paws. Both want the agreement in force together.',
    );
  if (s.offered)
    note(
      'The watched route is private. The closing rule must be public. A return address and a duty are different things.',
    );
  if (s.trust) note('Pica is holding the two halves of a seal. Neither signature will count until both do.');
  if (s.heard) note(line);
  const edit = (p) =>
    change({ ...p, sign: 0 }, [
      'The carbon leaf',
      s.sign ? 'The old signature tears away as you alter the terms.' : 'Both copies take the same impression.',
    ]);
  const terms = () =>
    ask(
      'When should they close the west line?',
      'Someone has to remain on duty until then.',
      [1, 2, 3].map((n) => [closes[n], () => edit({ terms: n })]),
    );
  const bond = () =>
    ask(
      'Who stands surety?',
      'The surety is responsible for passing the alarm in either direction.',
      [1, 2, 3].map((n) => [bonds[n], () => edit({ bond: n })]),
    );
  const seal = () =>
    ask('Who may read the agreement?', 'There’s a rule at the top. At the bottom, a list of sleeping addresses.', [
      ['Pin everything to the noticeboard', () => edit({ seal: 1 })],
      ['Pin up only the rule. Seal the addresses', () => edit({ seal: 2 })],
    ]);
  put(
    'hearth',
    'charter',
    s.sign === 3 ? 'Read the west agreement' : 'Inspect the unsigned letter',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'Clove',
            'Someone has to decide when to close the west line. Flint can shut it from this end. I can reopen it from the other. We could go on like that for years.',
          ],
          [
            'Flint',
            'I won’t leave it open until dawn. A letter with a rule that nobody can see is a very small umbrella.',
          ],
          [
            'Clove',
            'And I won’t shut it for the first shower. Somebody must be able to raise the alarm in both directions.',
          ],
          [
            'Pica',
            'Write the terms here. The two of them are by the fire. They’ve been taking turns promising to sign second.',
          ],
        ]);
      if (s.sign === 3)
        return ask(
          'The seal gives way',
          'The same two signatures as on the old contract. Mallow wrote a question for the guarantor. “Who paid to keep west open last winter?”',
          [
            [
              'Put the account in the public minutes',
              () =>
                finish(2, [
                  ['Flint', 'I did. I was trying to convince the committee that somebody had already paid.'],
                  [
                    'Clove',
                    'We spent every stamp he’d ever put by. He wouldn’t take his clothes back from the pawnbroker. He’s worn that collar since he was young.',
                  ],
                  [
                    'Flint',
                    'I wanted there to be a line home if I ever needed one. Mallow’s on the wrong side of it now.',
                  ],
                  [
                    'Clove',
                    'There’s water by the terrace. We’ve a hoist in the gym and a wire strung through the music room. We need to know whether they work.',
                  ],
                ]),
            ],
            [
              'Let the guarantor read it alone',
              () =>
                finish(s.risk ? 3 : 1, [
                  [
                    'Flint',
                    'I paid for the line. I was the last porter one winter. I kept it open one minute longer than I should have and met Mallow coming the other way.',
                  ],
                  [
                    'Flint',
                    'She’d gone back for me. I’d been typing a letter to someone or other about how it was quite impossible.',
                  ],
                  [
                    'Clove',
                    'Now she’s gone back again. Water by the terrace. We’ve a hoist in the gym, and a wire strung through the music room at Darwin.',
                  ],
                  ['Pica', 'He doesn’t know who that letter was to. It came to me.'],
                ]),
            ],
          ],
        );
      ask('The two copies', line, [
        ['Set the closing rule', terms],
        ['Name a surety', bond],
        ['Separate the leaves', seal],
      ]);
    },
    { dial: s.sign, open: s.trust },
  );
  for (let i = 0; i < 2; i++) {
    const who = i ? 'Clove' : 'Flint',
      bit = 1 << i;
    function sign() {
      if (!s.terms || !s.seal || !s.bond)
        return say([
          who,
          'There are blank spaces on that contract. I was born on a Tuesday, but it wasn’t last Tuesday.',
        ]);
      if ((i && s.terms === 1) || (!i && s.terms === 3))
        return say([
          who,
          i
            ? 'The first shower? Even the roof leaks before the drain backs up.'
            : 'Wait until dawn and the rain will have made the decision for us.',
        ]);
      if (i && s.seal !== 2) return say([who, 'The rule can go outside. The names can’t.']);
      if (!guaranteed)
        return say([
          who,
          s.bond === 1
            ? 'The first addressee will be asleep when it matters.'
            : 'The last porter will have both paws on the winch.',
        ]);
      if (!atomic)
        return change({ offered: 1 }, [
          who,
          'I’ll sign immediately after ' +
            (i ? 'Flint' : 'Clove') +
            '. Once my signature’s in their paw they don’t have to sign at all.',
        ]);
      change({ sign: s.sign | bit }, [
        who,
        s.sign
          ? 'I can see the other half of the seal. There. We’re both bound now.'
          : 'Signed. It won’t take effect until the other hand comes down.',
      ]);
    }
    put(i ? 'chairLeg' : 'case', i ? 'clove' : 'flint', 'Consult ' + who, () => {
      if (!s.heard) return say([who, 'Both our copies are on the floor beside the fire.']);
      if (s.sign & bit)
        return say([
          who,
          s.sign === 3 ? 'The old contract is inside our new one.' : 'My part of the seal is waiting.',
        ]);
      ask(
        who,
        i
          ? 'No list of addresses in public. And the first rain is no reason to give up the line.'
          : 'The rule must be public. Before dawn. Somebody with two free paws on the alarm.',
        [
          ['Offer this copy for signature', sign],
          ['Look over the terms', () => say([who, line])],
        ],
      );
    });
  }
  put('carpet', 'pica', 'Ask Pica about her sealing wax', () => {
    if (!s.heard)
      return say([
        'Pica',
        'Have you seen the two of them by the fire? They look like they’re about to agree to have an argument.',
      ]);
    if (s.trust || s.risk)
      return say([
        'Pica',
        'I’ve got half a seal in each paw. I’m not warming either one up until both are signed.',
      ]);
    if (!s.offered && !privatePost)
      return say([
        'Pica',
        'They’ll go on talking forever. Has anybody actually tried to make one of them go first?',
      ]);
    ask(
      'Pica',
      privatePost
        ? 'You kept all the little names to yourself. I’d like you to have a thing my aunt gave me.'
        : 'Two pieces of wax. Neither sticky alone. I can hold one for each of them.',
      [
        [
          'Let Pica join the two promises',
          () =>
            change({ trust: 1 }, [
              'Pica',
              'I’ll stick them together the moment I get both. They can both go first.',
            ]),
        ],
        stamps >= 2 && [
          'Leave a bond with the post',
          () =>
            change({ risk: 1, spent: s.spent + 2 }, [
              'Pica',
              'Mother will guarantee the alarm and hold the promises. Two stamps for being my mother doesn’t strike me as unreasonable.',
            ]),
          '2 stamps',
        ],
      ],
    );
  });
}

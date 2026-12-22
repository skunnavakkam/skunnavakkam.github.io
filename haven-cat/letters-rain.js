// Moving water, counterweights and a vibrating wire. The simulated apparatus
// is small enough to operate with a paw. Results survive a walk through campus.
function pour(s) {
  const total = [0, 5, 8][s.flow];
  let upper = Math.min(s.upper, total);
  const lower = Math.min(s.lower, total - upper);
  let last = total - upper - lower;
  const returned = s.side ? Math.min(2, Math.max(0, last - 2)) : 0;
  if (s.side === 1) upper += returned;
  last -= returned;
  return [upper, lower, last, returned];
}
const report = ([a, b, c, d]) =>
  'Roof ' + a + '. West ' + b + '. Garden ' + c + '. ' + (d ? d + ' through the overflow.' : 'No overflow.');
export function spill({ s, goal, note, put, say, ask, change, finish, wager, stamps, rat }) {
  goal(
    'terrace',
    s.seal === 3
      ? 'What washed out of the garden?'
      : s.heard
        ? 'Two trials on the terrace'
        : 'A stain above the rain gauge',
  );
  const current = pour(s);
  if (s.heard)
    note(
      'Five cups in a shower, eight in a cloudburst. Roof takes its share first, then west, then garden. Both tests must pass without moving the gates.',
    );
  if (s.heard) note('Roof must take at most four. West needs two or three. Garden needs one or two.');
  if (s.trace)
    note(
      'The overflow takes up to two cups above the second garden mark. ' +
        (s.side === 2 ? 'A paid crew will catch them.' : 'Its pipe leads back to the roof.'),
    );
  if (s.heard)
    note(
      'Roof sluice ' +
        s.upper +
        '. West sluice ' +
        s.lower +
        '. Overflow ' +
        (s.side === 1 ? 'open.' : s.side === 2 ? 'attended.' : 'closed.'),
    );
  if (s.flow) note((s.flow === 1 ? 'Last shower. ' : 'Last cloudburst. ') + report(current));
  if (s.seal) note(['', 'Shower passed.', 'Cloudburst passed.', 'Both rainfall tests passed.'][s.seal]);
  const reset = (delta, text) =>
    change(
      { ...delta, flow: 0, seal: 0 },
      ['The sluices', text, s.seal ? 'The gauges empty as the gate moves.' : ''],
      'move',
    );
  function trial(flow) {
    const [a, b, c, d] = pour({ ...s, flow });
    const pass = a <= 4 && b >= 2 && b <= 3 && c >= 1 && c <= 2;
    const line =
      a > 4
        ? 'The roof tray overflows.'
        : b < 2
          ? 'The west float stays down. The alarm wouldn’t go.'
          : b > 3
            ? 'The west opening fills to the roof.'
            : c < 1
              ? 'Nothing left to keep the garden siphon primed.'
              : c > 2
                ? 'Water comes straight out of the garden grating.'
                : 'A brass tongue catches. Every gauge lies between its two marks.';
    change(
      { flow, seen: s.seen | flow, seal: pass ? s.seal | flow : s.seal, truth: d ? 1 : s.truth },
      [[flow === 1 ? 'Five cups' : 'Eight cups', report([a, b, c, d]), line]],
      'splash',
    );
  }
  put(
    'gutter',
    'tanks',
    'Try the three rain gauges',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'Terrace log',
            '“The west alarm floats up on two cups of water. The entrance floods at four. We have opinions about the size of this margin.”',
          ],
          [
            'Two lines in green',
            'Five cups for a shower. Eight for a cloudburst. The same sluice settings have to pass both.',
          ],
          [
            'The little gates',
            'Roof takes its cut by the blankets. West draws next by the house. The rest goes to the garden. There’s an overflow near the far end of the terrace.',
          ],
          ['Three gauges', 'Roof at most four. West two or three. Garden one or two.'],
        ]);
      if (s.seal === 3)
        return finish(s.side === 2 ? 2 : 1, [
          ['Garden siphon', 'A little spiral of green paper comes out, sticking to a wet acorn.'],
          [
            'In Mallow’s writing',
            '“It comes UP. Don’t wait for the water to get in at the top. I’ll go back to warn them.”',
          ],
          ['The terrace log', 'A dry alarm on a wet night. The old gate was taking every drop for the roof.'],
        ]);
      ask(
        'The three gauges',
        s.flow ? report(current) : 'Roof no more than four. West two or three. Garden one or two.',
        [
          ['Pour a shower', () => trial(1)],
          ['Pour a cloudburst', () => trial(2)],
          [
            'Read the order of the gates',
            () =>
              say(['A brass arrow', '“Roof first. West takes from what is left. Garden receives the balance.”']),
          ],
        ],
      );
    },
    { levels: current, dial: s.flow },
  );
  for (const [spot, field, label, tone] of [
    ['orangeTree', 'upper', 'Roof', 'red'],
    ['westPipe', 'lower', 'West', 'blue'],
  ]) {
    put(
      spot,
      'sluice',
      'Adjust the ' + label.toLowerCase() + ' gate',
      () => {
        if (!s.heard)
          return say([label + ' gate', 'A brass arrow leads towards the three gauges on the terrace.']);
        ask(
          label + ' gate',
          'It takes up to ' + s[field] + ' cups. The five positions go from zero to four and back again.',
          [
            ...[1, 2, -1].map((i) => {
              const n = (s[field] + i + 5) % 5;
              return ['Set to ' + n + ' cups', () => reset({ [field]: n }, label + ' set to ' + n + ' cups.')];
            }),
          ],
        );
      },
      { dial: s[field], tone },
    );
  }
  put(
    'sillBayes',
    'hatch',
    'Trace the overflow',
    () => {
      if (!s.heard) return say(['Overflow', 'A painted garden hose curves back towards the rain gauges.']);
      if (!s.trace) {
        if (
          wager(
            'A wet wager',
            'There was red roof grit in the garden outlet. Which way does water travel through this pipe?',
            'Back up to the roof tray',
            'Straight down the drain',
          )
        )
          return;
        change({ trace: 1, truth: 1 }, [
          'A leaf in the overflow',
          'You float a leaf in at the garden end. A little siphon carries it back to the roof tray. It takes up to two cups above the second garden mark.',
        ]);
        return;
      }
      if (s.side === 2) return say(['Two thimbles', 'The relief crew are emptying the overflow for you.']);
      ask(
        'Overflow',
        'It returns up to two cups to the roof when the garden gets more than two. A tiny turncock lies inside.',
        [
          [
            s.side ? 'Shut the pipe' : 'Open the pipe',
            () => {
              if (!rat())
                return say(['Turncock', 'A turn of the nose would do it, if your nose were a good deal smaller.']);
              reset(
                { side: 1 - s.side },
                s.side ? 'The overflow closes.' : 'The garden overflow runs back into the roof tray.',
              );
            },
          ],
          stamps >= 2 && [
            'Hire a pair of bucket carriers',
            () => reset({ side: 2, spent: s.spent + 2 }, 'The relief crew will empty the overflow by hand.'),
            '2 stamps',
          ],
        ],
      );
    },
    { open: +!!s.side },
  );
}

const moment = (s, rat) => (s.arm + 1) * (rat ? 2 : 5) + 3 * s.hanger;
export function hoist({ s, goal, note, put, say, ask, change, finish, wager, rat, past }) {
  goal(
    'gym',
    s.steady === 3
      ? 'How should the hoist travel?'
      : s.heard
        ? 'Two weights, one setting'
        : 'An experiment with the gym weights',
  );
  if (s.heard)
    note(
      'The empty rescue chair takes thirteen to hold level. With a passenger it takes nineteen. Same settings, different shapes.',
    );
  if (s.heard)
    note(
      'Peg ' +
        (s.arm + 1) +
        ' by the clock. ' +
        s.hanger +
        ' spare discs hooked on at the mat. The brake holds only at exact balance.',
    );
  if (s.tested & 1) note('The cat adds five for every peg. Each spare disc always adds three.');
  if (s.tested & 2) note('The rat adds two for every peg. Each spare disc always adds three.');
  if (s.steady) note(['', 'Empty chair balanced.', 'Loaded chair balanced.', 'Both tests signed off.'][s.steady]);
  const reset = (delta, text) =>
    change(
      { ...delta, load: 0, steady: 0 },
      ['The hoist', text, s.steady ? 'The brake witness drops out when you alter the rig.' : ''],
      'move',
    );
  function pull(load) {
    const rod = moment(s, rat()),
      weight = load === 1 ? 13 : 19,
      diff = rod - weight;
    const lock = diff === 0;
    change(
      {
        load,
        lock: rat() ? 1 : 2,
        tested: s.tested | (rat() ? 2 : 1),
        steady: s.steady | (lock ? load : 0),
        truth: 2,
      },
      [
        [
          'The pointer',
          'You and the spare discs pull ' +
            rod +
            ' against ' +
            weight +
            '. ' +
            (lock
              ? 'The chair hangs level. The witness catches.'
              : diff > 0
                ? 'The chair shoots up. The brake lets go.'
                : 'The chair sags. The brake won’t catch.'),
        ],
        ['Flint', (rat() ? 'Two' : 'Five') + ' for you at each peg. Three per spare disc, wherever you stand.'],
      ],
      'move',
    );
  }
  put(
    'weights',
    'hoist',
    'Work the rescue hoist',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'Flint',
            'I tried to test this in the gym by sitting very hard on the brake. I can confirm I was much heavier than the last porter.',
          ],
          [
            'Flint',
            'The chair needs thirteen to balance empty. Nineteen with a passenger. Too much pull and you’d tip the passenger straight out again.',
          ],
          [
            'Flint',
            'You can adjust your distance from the pivot by the clock. The spare discs are by the mat. One set of adjustments for both loads.',
          ],
          ['Flint', 'I take it you can do something about your weight.'],
        ]);
      if (s.steady === 3)
        return ask('Flint', 'Both witnesses hold. Where shall I attach the safety line?', [
          [
            'Give the passenger the brake',
            () =>
              finish(1, [
                [
                  'Flint',
                  'It’s a curious thing. I told the old porter I’d made his passengers perfectly safe. He asked if I’d remembered to give them a way to get off.',
                ],
                [
                  'Flint',
                  past('exchange').end === 1
                    ? 'Pica will have the trolley at the window. We’ll run the brake right up to her.'
                    : 'The relief desk will need to keep the wheels clear of the cord.',
                ],
              ]),
          ],
          [
            'Let the porter work both ends',
            () =>
              finish(2, [
                [
                  'Flint',
                  'One knot on each side. Good for somebody with a bad paw. If the porter loses his footing the chair will stay exactly where it is.',
                ],
              ]),
          ],
        ]);
      if (
        wager(
          'Flint',
          'I was sure the stronger shape would do both jobs. Would you care to back me?',
          'One shape will do both',
          'Both shapes will have to pull',
        )
      )
        return;
      ask('The brake', 'Peg ' + (s.arm + 1) + '. Spare discs, ' + s.hanger + '. The brake needs an exact match.', [
        ['Lift the empty chair', () => pull(1)],
        ['Add the dummy passenger', () => pull(2)],
      ]);
    },
    {
      dial: s.arm,
      open: s.load,
      draw: s.load ? moment(s, s.lock === 1) - (s.load === 1 ? 13 : 19) : 0,
      discs: s.hanger,
    },
  );
  put(
    'clock',
    'spool',
    'Move the fulcrum',
    () => {
      if (!s.heard) return say(['By the clock', 'A length of cord leads to an odd little hoist by the weights.']);
      ask(
        'Arm of the lever',
        'The cord passes through peg ' + (s.arm + 1) + '. Farther pegs give your weight more pull.',
        [
          ...[1, 2, -1].map((i) => {
            const k = (s.arm + 5 + i) % 5;
            return ['Set peg ' + (k + 1), () => reset({ arm: k }, 'The cord runs through peg ' + (k + 1) + '.')];
          }),
        ],
      );
    },
    { dial: s.arm, tone: 'green', start: 1 },
  );
  put(
    'mat',
    'discs',
    'Handle the spare discs',
    () => {
      if (!s.heard)
        return say([
          'By the mat',
          'Three little discs, each stamped with a three. The lever by the weights has a hook to take them.',
        ]);
      ask(
        'Counterweight',
        'Each disc adds three to the pull. ' + s.hanger + ' of the three are hooked on.',
        [0, 1, 2, 3]
          .filter((n) => n !== s.hanger)
          .map((n) => [
            n ? 'Hook on ' + n + (n === 1 ? ' disc' : ' discs') : 'Lift them all off',
            () => reset({ hanger: n }, n + ' discs on the hook.'),
          ]),
      );
    },
    { dial: 3 - s.hanger },
  );
}

const marks = [
  [0, 2, 4, 6],
  [0, 6, 8, 10],
];
const nodes = [
  [4, 6, 8],
  [4, 8, 10],
  [2, 4, 6],
  [6, 8, 10],
];
const live = (s, i) => [marks[0][s.clip], marks[1][s.endStop]].every((n) => !n || nodes[i].includes(n));
const line = (s) =>
  [0, 1, 2, 3]
    .filter((i) => live(s, i))
    .map((i) => ['meow', 'squeak', 'wind', 'footsteps'][i])
    .join(', ') || 'silence';
export function string({ s, goal, note, put, say, ask, change, finish, wager, rat }) {
  goal(
    'music',
    s.reply === 3
      ? 'A sound from beyond the wall'
      : s.heard
        ? 'Can a wire distinguish two voices?'
        : 'The string in the music nook',
  );
  if (s.heard)
    note(
      'Felt kills each vibration where the wire moves. To come through, a sound must be still under both pads.',
    );
  if (s.wire & 1) note('A meow leaves marks 4, 6 and 8 still.');
  if (s.wire & 2) note('A squeak leaves 4, 8 and 10 still.');
  if (s.tone) note('Wind leaves 2, 4 and 6 still. Footsteps leave 6, 8 and 10 still.');
  if (s.clip || s.endStop)
    note('Felt on ' + (marks[0][s.clip] || 'nothing') + ' and ' + (marks[1][s.endStop] || 'nothing') + '.');
  if (s.reply)
    note(
      s.reply === 3
        ? 'Two calls went through.'
        : (s.reply === 1 ? 'A meow' : 'A squeak') + ' went through on a quiet line.',
    );
  const hearing = () => {
    if (!s.heard || s.reply === 3) return;
    const i = rat() ? 1 : 0,
      muted = !live(s, i),
      clean = !live(s, 2) && !live(s, 3);
    const reply = s.reply | (!muted && clean ? 1 << i : 0);
    change({ wire: s.wire | (1 << i), reply, truth: reply === 3 ? 1 : s.truth }, [
      ['A dusting of chalk', 'On the bare test string, only marks ' + nodes[i].join(', ') + ' stay still.'],
      [
        'The working string',
        muted
          ? 'Felt swallows your call.'
          : !clean
            ? 'Your call gets through, nearly lost in the noise.'
            : 'Your call comes through, clear as a bell.',
      ],
      [
        'From inside the wall',
        reply === 3 ? 'Two different taps. Then a long, careful scrape like a pencil on rough paper.' : '',
      ],
    ]);
  };
  put(
    'guitar',
    'wire',
    'Listen by the guitars',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'The music nook',
            'Someone has strung two wires between the guitars and the red postbox. A dusting of chalk under every other mark.',
          ],
          [
            'Green handwriting',
            '“If you need the west line, kill the wind and footsteps. Both cat and rat voices must go through.”',
          ],
          [
            'A length of felt',
            'Two pads. A vibration survives only if the wire stands still at both pads. The bare test string will show where.',
          ],
          [
            'The receiving end',
            'You can call beside the guitars. The other dampers are by the red box and stool.',
          ],
        ]);
      if (s.reply === 3)
        return finish(1, [
          [
            'On the receiving drum',
            'The little pencil twitches. Tap, scrape. Tap, scrape. Tap. Pica has written “That’s how Aunt Mallow signs her name when she’s in a hurry.”',
          ],
          [
            'A second thought',
            'Underneath she has written “I know about the cups now. It could be something else.”',
          ],
        ]);
      if (
        s.wire &&
        wager(
          'A bet on the back',
          'If two sounds are different, could they still be perfectly still at the same two marks?',
          'They could',
          'Every sound has to be separate',
        )
      )
        return;
      ask('A listening wire', 'Two strips of felt. Two voices to keep. Two other sounds to lose.', [
        ['Call beside the strings', hearing],
        [
          'Let the bare wire listen to the room',
          () =>
            change({ tone: 1, truth: 1 }, [
              ['The wind', 'A draught runs down the paneling. Only marks 2, 4 and 6 keep their chalk.'],
              ['Footsteps', 'When someone walks past, only marks 6, 8 and 10 stay still.'],
            ]),
        ],
        [
          'Test the working wire',
          () => change({ record: 1, truth: 1 }, ['A test sweep', 'At the receiver, ' + line(s) + '.'], 'move'),
        ],
      ]);
    },
    { dial: s.clip, open: s.endStop, call: hearing },
  );
  for (let i = 0; i < 2; i++) {
    const field = i ? 'endStop' : 'clip';
    put(
      i ? 'postWire' : 'stool',
      'damper',
      i ? 'Set the far damper' : 'Set the near damper',
      () => {
        if (!s.heard) return say(['A felt pad', 'The wire runs back to the guitars.']);
        if (s.reply === 3) return say(['The damper', 'A pencil is scraping by the guitars.']);
        const n = marks[i][s[field]];
        ask(
          'Felt damper',
          n ? 'Resting at mark ' + n + '.' : 'Held clear of the wire.',
          [0, 1, 2, 3]
            .filter((k) => k !== s[field])
            .map((k) => [
              k ? 'Set on mark ' + marks[i][k] : 'Lift the felt',
              () =>
                change(
                  { [field]: k, reply: 0 },
                  ['The wire', k ? 'The felt grips mark ' + marks[i][k] + '.' : 'The felt lifts clear.'],
                  'move',
                ),
            ]),
        );
      },
      { dial: s[field], tone: i ? 'red' : 'blue' },
    );
  }
}
// Choose a signal that distinguishes a live correspondent from three
// broken mechanisms. Nothing here depends on reaction speed or hearing.
const beats = (n) => (n < 2 ? '' : beats(n >> 1) + (n & 1 ? 'S' : 'L'));
const pulse = (t) =>
  t
    .split('')
    .map((c) => (c === 'S' ? 'short' : 'long'))
    .join(' · ');
function returns(t, quiet) {
  const [a, b, c] = t;
  const paths = [t, c + b + a];
  if (!quiet) paths.push(c + a + b);
  paths.push(a + c + a);
  return paths;
}
export function channel({ s, goal, note, put, say, ask, change, finish, rat, wager, past }) {
  const t = beats(s.signal);
  goal(
    'lane',
    s.awake ? 'Who recognized the call?' : s.heard ? 'Someone on the other side' : 'A new mark on the west line',
  );
  if (s.heard)
    note(
      'Three sounds by the fence. A cat gives a long pulse. A rat gives a short one. The receiver can store both.',
    );
  if (s.link)
    note(
      'Three mechanical replies. The line repeats everything. The spring plays it backwards. The wheel puts the last sound first, then plays the first two.',
    );
  if (s.tag)
    note(
      'Pica’s game with Mallow. Reply with the first sound, then the last, then the first again. Each reply needs to be distinct.',
    );
  if (s.quiet) note('The loose wheel has stopped. Only the line and the spring can still answer by themselves.');
  if (t) note('Waiting at the fence, ' + pulse(t) + '.');
  const add = (short = rat()) => {
    if (!s.heard || s.awake) return;
    if (t.length === 3)
      return say(['The sending bar', 'All three keys are down. Pull the bar to send them together.']);
    const n = 2 * (s.signal || 1) + Number(short);
    change({ signal: n }, ['The sending bar', pulse(beats(n)) + '.'], 'move');
  };
  function send() {
    const branches = returns(t, s.quiet);
    const distinct = new Set(branches).size === branches.length;
    const line = branches.map(pulse).join('. ') + '.';
    change(
      { echo: 1, awake: +distinct, signal: distinct ? s.signal : 1, truth: 1 },
      [
        ['The line', line],
        [
          'Pica',
          !distinct
            ? 'Two traces in the same groove. We can’t tell whether that one’s an answer or an echo.'
            : 'One stroke for the straight line. One for the spring. ' +
              (s.quiet ? '' : 'One for the wheel. ') +
              'There’s another. It’s playing our game.',
        ],
        [
          'Something under the fence',
          distinct
            ? 'A slip of paper pokes out and lies there with a little point lifted, like an ear. Pica catches it.'
            : '',
        ],
      ],
      'move',
    );
  }
  put('walkway', 'pica', 'Meet Pica between the houses', () => {
    if (!s.heard)
      return change({ heard: 1, signal: 1 }, [
        [
          'Pica',
          'The wall made my aunt’s name. Which is what I would do, if I was a wall and I wanted to be taken seriously.',
        ],
        [
          'Pica',
          'We used to send three sounds through the fence. Short ones with our voices. Long ones by pulling on a string. You can do a long one just by being a cat.',
        ],
        [
          'Pica',
          'We need a question with a different answer from each thing that could be answering. Otherwise I’m going to be quite cross with the wall.',
        ],
        ['Pica', 'The sending bar is by the slats. I kept the wiring diagram on this end of the path.'],
      ]);
    if (s.awake)
      return finish(s.quiet ? 2 : 1, [
        [
          'On the paper',
          '“Pica, ask your mother to move my good pen. It will have rolled off the ledge and I don’t want anybody treading on it.”',
        ],
        ['Pica', 'She’s alive.'],
        [
          'In very small letters',
          '“I’m on the inside below the fence. I hurt my foot. Can’t climb back out. Water rising from beneath me.”',
        ],
        [
          'Pica',
          past('cup').end === 1
            ? 'I’d forgive that one even if she hadn’t written it in advance.'
            : 'I don’t think she could possibly have written that one in advance.',
        ],
        [
          'Marzipan',
          'We need the ferry by the woven lantern in Rat Park. A warning bell on the lawn by Eigenspace. And a screen so we can get the line across the entrance without showing everyone the way in.',
        ],
      ]);
    if (
      s.tag &&
      s.link &&
      wager(
        'Pica',
        'Only two kinds of sound. Do you think we can make four replies all come out different?',
        'Four different traces are possible',
        'At least two must match',
      )
    )
      return;
    ask(
      'Pica',
      'She took years to teach me to answer the way she liked. I learned it so well she had to start checking the line.',
      [
        [
          'Ask how Mallow would answer',
          () =>
            change({ tag: 1 }, [
              'Pica',
              'First sound. Last sound. First sound again. She said the middle one was for the pleasure of the thing.',
            ]),
        ],
        [
          'Open the wiring diagram',
          () =>
            change({ link: 1 }, [
              'Brass and ink',
              'The line gives back exactly what you send. The spring plays it backwards. A loose wheel puts the last sound first and then plays the first two.',
            ]),
        ],
      ],
    );
  });
  put(
    'gap',
    'wire',
    'Use the sending bar by the slats',
    () => {
      if (!s.heard || s.awake) return say(['Three keys', 'Pica is on the path between the two houses.']);
      if (!s.tag || !s.link)
        return say([
          'A blank slip',
          'No account of the line’s habits. Pica has kept the diagram and her aunt’s rules.',
        ]);
      ask(
        'The sending bar',
        t
          ? pulse(t) + '.'
          : 'Three pulses. Short for a squeak. Long for a meow. You can change shape between calls.',
        [
          t.length < 3 && [rat() ? 'Give a short squeak' : 'Give a long meow', () => add()],
          t.length === 3 && ['Send all three', send],
          !!t && ['Lift the keys', () => change({ signal: 1 }, ['The sending bar', 'Three loose keys.'], 'move')],
          [
            'Check the possible replies',
            () =>
              say([
                'Four possible sources',
                'Exact copy. Backwards. ' +
                  (s.quiet ? '' : 'Last first, then the first two. ') +
                  'Aunt Mallow plays first, last, first.',
              ]),
          ],
        ],
      );
    },
    { dial: t.length, open: s.awake, call: () => add() },
  );
  put(
    'slat',
    'piston',
    'Look at the loose wheel',
    () => {
      if (!rat()) return say(['The slats', 'The little wheel is on the inside of the fence.']);
      if (!s.link || s.awake) return say(['A rough corner', 'A wheel clicks once for each sound.']);
      change(
        { quiet: 1 - s.quiet },
        [
          'The wheel',
          s.quiet ? 'You take the strip of felt out.' : 'You brace the loose wheel. It won’t send an echo.',
        ],
        'move',
      );
    },
    { dial: s.quiet },
  );
}

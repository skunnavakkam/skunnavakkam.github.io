// There are more requests for shelter than addresses. Before Flint can
// make room he wants to know what, exactly, has been counted.
const weights = ['empty sling', 'blue purse', 'plum purse', 'both purses'];
const weightOf = (load, dry) => (load & 1 ? (dry & 1 ? 4 : 6) : 0) + (load & 2 ? (dry & 2 ? 5 : 6) : 0);
const tilt = ({ load, dry, zero, nuts, block }) => weightOf(load, dry) + 1 - zero - 2 * nuts - 5 * block;
const goods = ({ nuts, block }) => 2 * nuts + 5 * block;
const enough = (n) => !!(n & (n - 1));

export function weight({ s, goal, note, put, say, ask, change, finish, wager, rat, past, stamps }) {
  goal(
    'sun',
    enough(s.report)
      ? 'Where have the extra seats gone?'
      : s.heard
        ? 'Two sealed purses in Bayes'
        : 'What did Mallow weigh?',
  );
  if (s.heard)
    note(
      'One brass disc per guest. Each empty purse weighs one disc. Clove wants two independent weighings, with the empty sling balanced first.',
    );
  if (s.zero) note('The scale reads level without a load. The sling’s own weight is cancelled.');
  if (s.dry) note(['', 'The blue purse is dry.', 'The plum purse is dry.', 'Both purses are dry.'][s.dry]);
  if (s.report)
    note(
      'The sealed record lists ' +
        [1, 2, 3]
          .filter((i) => s.report & (1 << (i - 1)))
          .map((i) => weights[i] + ' at ' + weightOf(i, 3))
          .join(', ') +
        '.',
    );
  const reading = (q) => {
    const diff = tilt(q);
    return (
      'The ' +
      weights[q.load] +
      '. ' +
      goods(q) +
      ' in brass. ' +
      (diff > 0 ? 'The purse side sinks.' : diff < 0 ? 'The brass side sinks.' : 'The beam comes level.')
    );
  };
  function weigh(patch) {
    const q = { ...s, ...patch };
    const good = q.zero && q.load && (q.load & q.dry) === q.load && !tilt(q);
    const record = good ? 1 << (q.load - 1) : 0;
    const line =
      good && !(s.report & record)
        ? 'The pen pricks the strip at ' + goods(q) + '.'
        : tilt(q)
          ? ''
          : !q.load
            ? 'The pen stands exactly on zero.'
            : !q.zero
              ? 'You can still see daylight under the clutch for the empty sling.'
              : 'Water makes the ink run.';
    change({ ...patch, report: s.report | record, measured: 1 }, ['The beam', reading(q), line], 'move');
  }
  put('glass', 'clove', 'Talk to the clerk by the glass', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        [
          'Clove',
          past('answer').end === 1
            ? 'Thank you for leaving my name out of the minutes. I prefer to be a poorly substantiated rumor.'
            : 'Clove, of the Window Room. I signed the minutes. I’ve since composed six better ways of signing them.',
        ],
        [
          'Clove',
          'Flint sent us three storm seats. At supper everyone put one brass disc through a slit in one of these purses.',
        ],
        [
          'Clove',
          'They’re sealed. An empty purse weighs one disc. Mallow’s scale will witness any two different loads once they’re really dry and the empty sling is balanced.',
        ],
        ['Clove', 'I imagine three was the number of people Flint liked.'],
      ]);
    if (enough(s.report))
      return ask(
        'Clove',
        'Three discs sewn up in blue. Four in plum. Flint says he’s got three return addresses. How much of this strip does he get?',
        [
          [
            'Give him just the combined weight',
            () =>
              finish(1, [
                [
                  'Clove',
                  'Two sealed purses. Nine discs’ weight. Seven people. He needn’t know who eats with whom.',
                ],
                [
                  'A poor drawing',
                  'The same green pencil as on Mallow’s letters. A window with seven little teeth along the sill.',
                ],
              ]),
          ],
          [
            'Have him witness both seals',
            () =>
              finish(2, [
                [
                  'Flint',
                  'Two households. Three and four. Can’t argue with the scale. I can argue with how many times the same rat ate supper.',
                ],
                ['Clove', 'He recognized the plum stitching. You don’t get to take a thing like that back.'],
              ]),
          ],
        ],
      );
    ask(
      'Clove',
      'A parcel scale in the middle. The mangle by the glass. Watch it on empty. The sling itself hangs rather heavy.',
      [
        [
          'Read the scale maker’s card',
          () =>
            say([
              'Scale maker',
              '“Two small weights of two discs apiece. One block of five. Set the tare on the little screw underneath.”',
            ]),
        ],
        stamps &&
          !s.zero && [
            'Pay for a witnessed zero',
            () =>
              change({ zero: 1, spent: s.spent + 1, witness: 1 }, [
                'Clove',
                'One stamp. We take both pans off, put the sling back bare and turn the screw. Level.',
              ]),
            '1 stamp',
          ],
      ],
    );
  });
  put(
    'sunDesk',
    'wringer',
    'Turn the mangle',
    () => {
      if (!s.heard)
        return say(['Damp linen', 'Two matching seals. The pale clerk at the window has the key to the mangle.']);
      if (s.dry === 3)
        return say(['The linen', 'The purses are quite dry. So is the delicate little fern below the wringer.']);
      if (
        wager(
          'Clove',
          'They both weighed six when they arrived wet. Will they still match when they’re dry?',
          'They’ll match',
          'One will be heavier',
        )
      )
        return;
      const press = (load) => {
        const dry = s.dry | load;
        change(
          { dry, truth: dry === 3 ? 2 : 0 },
          [
            'Mangle',
            load === 1
              ? 'Water runs in a long clear stream from the blue purse.'
              : 'A few drops fall from the plum purse.',
            dry === 3 ? 'You hang one from each handle. Plum bears the handle down farther.' : '',
          ],
          'move',
        );
      };
      ask('Mangle', 'There’s space between the rollers for one purse. The brass inside can’t get out.', [
        !(s.dry & 1) && ['Put the blue one through', () => press(1)],
        !(s.dry & 2) && ['Put the plum one through', () => press(2)],
      ]);
    },
    { dial: s.dry },
  );
  put(
    'sunMat',
    'scales',
    'Try the parcel scale',
    () => {
      if (!s.heard)
        return say([
          'A brass balance',
          'A needle watches a little strip of blank paper. The clerk at the window is watching you.',
        ]);
      function hangs() {
        const choices = [0, 1, 2, 3]
          .filter((n) => n !== s.load)
          .map((n) => [n ? 'Hang ' + weights[n] : 'Take everything off', () => weigh({ load: n })]);
        ask('Slings', reading(s), choices);
      }
      function trim() {
        ask(
          'The brass pan',
          s.nuts + ' of the small weights. The block of five is ' + (s.block ? 'on.' : 'off.'),
          [
            s.nuts < 2 && ['Add two', () => weigh({ nuts: s.nuts + 1 })],
            s.nuts > 0 && ['Take off two', () => weigh({ nuts: s.nuts - 1 })],
            [s.block ? 'Take off five' : 'Add five', () => weigh({ block: 1 - s.block })],
          ],
        );
      }
      function zero() {
        if (s.zero) return say(['Clutch', 'Already set. The sling hangs level on its own.']);
        if (s.load || goods(s)) return say(['Clutch', 'It’s locked as long as there’s something on either pan.']);
        if (!rat())
          return say([
            'Clutch',
            'You get a single whisker into the gap. The knurled screw is smaller than your nose.',
          ]);
        weigh({ zero: 1 });
      }
      ask('Postal scale', reading(s), [
        ['Change the load', hangs],
        ['Move the weights', trim],
        !s.zero && ['Feel underneath the scale', zero],
      ]);
    },
    { dial: tilt(s), open: s.load, nuts: s.nuts, block: s.block },
  );
}

// Six actual seats. A carried card leaves a mark on the seat it came from,
// so that dropping it somewhere else exchanges the two without losing either.
const suits = ['Sun', 'Bell', 'Leaf', 'Key', 'Moon', 'Cup'];
const offsets = [120, 24, 6, 2, 1, 1];
const decodeOrder = (n) => {
  const bag = [...suits];
  return offsets.map((k) => bag.splice(Math.floor(n / k) % bag.length, 1)[0]);
};
function encodeOrder(line) {
  const bag = [...suits];
  return line.reduce((n, k, i) => {
    const j = bag.indexOf(k);
    bag.splice(j, 1);
    return n + j * offsets[i];
  }, 0);
}
const room = ['front aisle', 'front middle', 'front outside', 'back aisle', 'back middle', 'back outside'];

export function chairs({ s, goal, note, put, say, ask, change, finish, rat, past }) {
  const seats = decodeOrder(s.order);
  const [sun, bell, leaf, key, moon] = suits.map((c) => seats.indexOf(c));
  const tests = [
    [moon % 3 === 0, 'Moon cannot pull a trolley past another chair.'],
    [leaf === moon + 1 && moon % 3 !== 2, 'The Leaf twins have to pass a flask directly sideways to Moon.'],
    [sun === key + 3, 'Key keeps turning round to see where Sun has got to.'],
    [
      Math.floor(bell / 3) !== Math.floor(leaf / 3) && bell % 3 !== leaf % 3,
      'Bell and Leaf see each other. Neither will sit down.',
    ],
  ];
  const failed = tests.find(([ok]) => !ok);
  goal(
    'eigen',
    s.hand
      ? 'Whose place can ' + seats[s.hand - 1] + ' take?'
      : s.heard
        ? 'Seven tenants and six chairs'
        : 'The porter’s reservations',
  );
  if (s.heard)
    note(
      'Moon needs the aisle. The Leaf twins share one seat next to Moon in the same row. Two rows at the front, east of the aisle.',
    );
  if (s.pair) note('Sun asked to sit directly behind Key.');
  if (s.secret) note('Bell and Leaf need different rows AND different columns. Cup has no preference.');
  if (s.heard)
    note(
      'From the aisle outwards. Front row, ' +
        seats.slice(0, 3).join(', ') +
        '. Back row, ' +
        seats.slice(3).join(', ') +
        '.',
    );
  put('screen', 'flint', 'Visit Flint at the front', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        ['Flint', 'The first two rows on your right as you come in. Three places in each. Seven guests.'],
        [
          'Flint',
          'The twins on the Leaf card insist on sharing. The card marked Moon pulls a trolley. Needs the aisle, and Leaf immediately beside, same row.',
        ],
        [
          'Flint',
          'There were more requests on the backs. Some have slipped underneath. Nobody ever requests a worse seat.',
        ],
        [
          'Flint',
          'Pick up a card. I’ll see the one you displace gets the empty seat. I can run a rehearsal when you’re ready.',
        ],
      ]);
    if (s.hand)
      return say(['Flint', 'You’re still carrying ' + seats[s.hand - 1] + '. I don’t ticket anyone’s teeth.']);
    ask('Flint', 'It always looks possible from up here. Shall I let them in?', [
      [
        'Run a seating rehearsal',
        () => {
          if (failed) return change({ trial: 1 }, ['In the aisle', failed[1], 'They retreat to the lobby.']);
          const moonFront = moon === 0;
          finish(moonFront ? 1 : 2, [
            [
              'In the aisle',
              'Seven ticket stubs. Six chairs. The last pair squeeze into Leaf and go to sleep holding the same ear.',
            ],
            [
              'Flint',
              moonFront
                ? 'The trolley can get down to the screen. That’s going to be useful if it rains.'
                : 'The trolley can get out first. That’s going to be useful if it rains.',
            ],
            [
              'The one marked Bell',
              s.secret === 2
                ? 'You could have left my name off that notice.'
                : 'The twins and I used to be very close. I’m glad they both got in.',
            ],
            [
              'Flint',
              past('press').end === 2
                ? 'Clove told me not to ask which of you the correspondence had been addressed to. I’m beginning to see the point.'
                : 'You couldn’t tell me their names now if you wanted to. Yet here they all are.',
            ],
          ]);
        },
      ],
      [
        'Check the porter’s copy',
        () =>
          say([
            'Rail of hooks',
            '“Moon on the aisle. Leaf beside Moon. Cup will sit anywhere. Other requests written directly on the cards.”',
          ]),
      ],
    ]);
  });
  for (let i = 0; i < 6; i++) {
    const suit = seats[i],
      holding = s.hand === i + 1;
    function lift() {
      if (!s.hand)
        return change(
          { hand: i + 1 },
          ['Place card', 'You take ' + suit + ' from the ' + room[i] + ' chair.'],
          'pick',
        );
      if (holding) return change({ hand: 0 }, ['Place card', 'You return ' + suit + ' to its old place.']);
      const displaced = seats[s.hand - 1],
        after = [...seats];
      after[s.hand - 1] = suit;
      after[i] = displaced;
      change({ order: encodeOrder(after), hand: 0 }, [
        'Place cards',
        displaced + ' takes the ' + room[i] + ' seat. Flint moves ' + suit + ' to the ' + room[s.hand - 1] + '.',
      ]);
    }
    function detail() {
      if (suit === 'Sun' || suit === 'Key')
        return change({ pair: 1 }, [
          'On the reverse',
          '“Sun immediately behind Key. He loses his nerve in front of a crowd if I can’t put a paw on his shoulder.”',
        ]);
      if (suit === 'Leaf' || suit === 'Bell') {
        if (s.secret)
          return say([
            'The private request',
            '“No shared row or column for Bell and Leaf. They are still on writing terms.”',
          ]);
        if (rat())
          return change({ secret: 1 }, [
            'A thread under the seat',
            '“Keep Bell and Leaf out of each other’s row and column. Don’t announce it. They’re still on writing terms.”',
          ]);
        return ask(
          'A folded page',
          'A sealed message has fallen through a slit. The thread is just visible from underneath.',
          [
            [
              'Give it to Flint to read out',
              () =>
                change({ secret: 2 }, [
                  ['Flint', 'Bell and Leaf. Separate rows. Separate columns.'],
                  ['From the lobby', 'Someone crumples a new letter.'],
                ]),
            ],
          ],
        );
      }
      say([
        'On the reverse',
        suit === 'Cup'
          ? '“I’ll have whichever one’s most inconvenient.”'
          : '“Aisle. In reach of the twins. Leave room for my trolley.”',
      ]);
    }
    put(
      'seat' + 'ABCDEF'[i],
      'seat',
      holding ? 'Return ' + suit : suit + ' · ' + room[i],
      () => {
        if (!s.heard)
          return say([
            'A row of reservations',
            'Six little cards. The smoky cat at the screen is sorting his tickets.',
          ]);
        ask(
          'The ' + room[i] + ' chair',
          holding
            ? 'There’s a clean patch where ' + suit + ' lay.'
            : 'A folded card with a picture of ' + suit + '.',
          [
            [holding ? 'Put it back' : s.hand ? 'Exchange with ' + seats[s.hand - 1] : 'Lift ' + suit, lift],
            ['Look for a request', detail],
          ],
        );
      },
      { symbol: suit, open: +holding, radius: 0.757 },
    );
  }
}
// A sheet of carbon paper accidentally printed onto two cleaning cloths.
// Clock positions are physical marks, so both the sighted and the written
// observations use the same computation, even after turning a cloth over.
const pins = [0, 1, 3, 4, 6, 8, 9];
const source = [
  [5, 6, 8, 1],
  [3, 1, 10],
];
const colors = ['red', 'blue'];
const clock = (a) => a.map((i) => i || 12).join(', ');
const shifted = (s, i) =>
  source[i].map((n) => ((s.flip & (1 << i) ? -n : n) + s[colors[i]] + 12) % 12).sort((a, b) => a - b);
const sheets = (s) => [shifted(s, 0), shifted(s, 1)];
function fit(s) {
  const [red, blue] = sheets(s);
  const marks = [...red, ...blue];
  const matched = pins.filter((n) => marks.includes(n)).length;
  return {
    matched,
    line:
      matched +
      ' of the seven pinholes darken. ' +
      (red.some((n) => blue.includes(n)) ? 'Two marks overlap.' : 'The colors are separate.'),
  };
}
export function carbon({ s, goal, note, put, say, ask, change, finish, rat, wager }) {
  goal(
    'books',
    s.test ? 'How many hands wrote these?' : s.heard ? 'The carbon copies at Aumann' : 'Under the reading lamp',
  );
  if (s.heard)
    note(
      'One pinhole per seat request. The original under the lamp has holes at ' +
        clock(pins) +
        ' on a clock face.',
    );
  for (let i = 0; i < 2; i++)
    if (s.sources & (1 << i))
      note(
        (i ? 'Blue' : 'Red') +
          ' impressions at ' +
          clock(shifted(s, i)) +
          '. ' +
          (s.flip & (1 << i) ? 'Back' : 'Face') +
          ' up.',
      );
  if (s.back) note('The smudges on the blue cloth face the glass. The tiny red ink tail points clockwise.');
  if (s.sources === 3) note(fit(s).line);
  put(
    'lamp',
    'plate',
    s.test ? 'Read through the glass' : 'Examine the copying frame',
    () => {
      if (!s.heard)
        return change({ heard: 1 }, [
          [
            'Under the reading lamp',
            'Seven pinholes in a disk of fine paper. A red embroidery hoop and a blue one rest on the carpet by the shelves.',
          ],
          ['A complaint in a firm hand', '“Seven more applications. They can’t all be genuine.”'],
          [
            'In green underneath',
            '“The laundry pressed two cleaning cloths against the ledger. Can we fit all the impressions over the original holes?”',
          ],
          ['The copying frame', 'Twelve little marks like the hours on a clock. Noon is at the top.'],
        ]);
      if (s.test)
        return finish(s.back === 2 ? 2 : 1, [
          [
            'Pressed together',
            'Even the crooked pin at nine lies exactly inside its twin. What seemed to be fourteen applications came from just seven holes.',
          ],
          ['One question in green', '“If I make six copies of a lie, what have I got six of?”'],
          ['Underneath, in Pica’s pencil', '“An awful lot of laundry.”'],
        ]);
      if (s.sources !== 3)
        return say([
          'The copying frame',
          'Pinhole positions, going clockwise. ' +
            clock(pins) +
            '. Two circular holders beside the shelves carry dark little impressions.',
        ]);
      const { matched, line } = fit(s);
      if (matched === 7)
        return change(
          { test: 1 },
          [
            'The copying frame',
            line,
            'The light disappears under the seventh mark. The pin on the rim will lock both rings together.',
          ],
          'move',
        );
      ask('The copying frame', line + ' Holes at ' + clock(pins) + '.', [
        [
          'Examine the backs',
          () => {
            if (rat())
              return change({ back: s.back || 1 }, [
                'Beneath the frame',
                'The blue left its ink on the underside of the glass. The tail of one little red stroke points clockwise. The address tape is still stuck down.',
              ]);
            if (s.back)
              return say(['Ink on glass', 'Blue printed on the underside. The red writing runs clockwise.']);
            ask(
              'Backing tape',
              'The cloths were pressed on top of some very private correspondence. You can make out a few lines from below.',
              [
                [
                  'Peel away the address tape',
                  () =>
                    change({ back: 2 }, [
                      [
                        'Ink on glass',
                        'On the underside of the frame, blue ink. On the upper face, red. The red writing runs clockwise.',
                      ],
                      [
                        'Under the tape',
                        'Two tiny sleeping addresses in Clove’s hand. The paste won’t take again.',
                      ],
                    ]),
                ],
              ],
            );
          },
        ],
        [
          'Look for the uncovered holes',
          () =>
            say([
              'The glass',
              'Still bright at ' + clock(pins.filter((n) => !sheets(s).flat().includes(n))) + '.',
            ]),
        ],
      ]);
    },
    { marks: pins, overlay: s.sources === 3 ? sheets(s) : null, open: s.test },
  );
  for (let i = 0; i < 2; i++) {
    const name = colors[i],
      title = (i ? 'Blue' : 'Red') + ' frame';
    function turn(delta, flip = false) {
      const q = { ...s, [name]: (s[name] + delta) % 12 };
      if (flip) {
        q.flip ^= 1 << i;
        q[name] = (12 - s[name]) % 12;
      }
      change(
        { [name]: q[name], flip: q.flip },
        [title, 'Marks at ' + clock(shifted(q, i)) + '.', s.sources === 3 ? fit(q).line : ''],
        'move',
      );
    }
    put(
      i ? 'booksEast' : 'booksWest',
      'plate',
      'Turn the ' + name + ' hoop',
      () => {
        if (!s.heard)
          return say([title, 'A round piece of cloth. The complaint is still under the reading lamp.']);
        if (s.test) return say([title, 'Held in place. The pin under the lamp has caught.']);
        if (!(s.sources & (1 << i))) {
          if (
            i &&
            wager(
              'A pencilled bet',
              'The red impressions go through the cloth onto its face. Did both cloths lie the same way up?',
              'Both face up',
              'One was turned over',
            )
          )
            return;
          return change({ sources: s.sources | (1 << i), truth: i ? 2 : s.truth }, [
            title,
            'You clip the hoop to its turning post. Clock marks at ' + clock(shifted(s, i)) + '.',
            i
              ? 'Ink has come through on the underside. The little arrow is backwards.'
              : 'A place where the pen slipped, to the right of the stroke.',
          ]);
        }
        ask(title, 'Marks at ' + clock(shifted(s, i)) + '. ' + (s.flip & (1 << i) ? 'Back up.' : 'Face up.'), [
          ['Turn one hour clockwise', () => turn(1)],
          ['Turn four hours clockwise', () => turn(4)],
          ['Flip across the noon line', () => turn(0, true)],
        ]);
      },
      { tone: name, marks: shifted(s, i), dial: s[name], open: +!!(s.flip & (1 << i)) },
    );
  }
}

export function count({ s, goal, note, put, say, ask, change, finish, wager, stamps, rat, past }) {
  const instant = [1 + s.west, 3 + s.east],
    replies = [instant[0] + 4, instant[1] + 2];
  goal(
    'lobby',
    s.mark ? 'Who was counted twice?' : s.heard ? 'Was anyone in two places at once?' : 'The porter’s objection',
  );
  if (s.heard)
    note(
      'A single animal could cross between the two sets of keys in two beats. The question must reach both groups on the same beat. The shutters close after beat six.',
    );
  if (s.sample) note('Both replies took five beats with the delays at zero. The return paths may differ.');
  if (s.wires & 1) note('The west return wire takes four beats. Its outgoing leg takes one.');
  if (s.wires & 2) note('The east return takes two beats. Its outgoing leg takes three.');
  if (s.heard) note('The west spring waits ' + s.west + ' before sending. The east spring waits ' + s.east + '.');
  put('lobbyBoard', 'flint', 'Hear Flint’s objection', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        ['Flint', 'Seven people. Would you care to show me your other shape?'],
        [
          'Flint',
          'Seven impressions. Seven seats. Seven discs. What would stop you claiming two? You could cross between the two banks of keys in two beats.',
        ],
        [
          'Clove',
          'At each house a row of little handles. When they hear the question everyone squeezes at once. The reply comes back by wire.',
        ],
        [
          'Flint',
          'You can delay the questions independently on the two spools in this lobby. Make both groups hear the question on the very same beat.',
        ],
        ['Clove', 'The shutters stay open for six beats. Please don’t trace the wires all the way home.'],
      ]);
    if (s.mark)
      return ask(
        'Flint',
        'All seven pulls at once. But an eighth little thumbprint on the sending bar. What shall I tell the committee?',
        [
          [
            'Record the thumbprint separately',
            () =>
              finish(1, [
                ['Clove', 'I was sending the question. I can’t be a guest as well as the clerk. It’s a rule.'],
                ['Flint', 'It was a rule about receiving two suppers. Have a supper, Clove.'],
                [
                  'Flint',
                  'I have a parcel for you in the park, by the stage. We need someone who can carry a secret.',
                ],
                [
                  'Clove',
                  'Negotiations are in Bayes. The two witnesses are still arguing about the noise by the front gate.',
                ],
              ]),
          ],
          [
            'Ask who else was on duty',
            () =>
              finish(2, [
                [
                  'Flint',
                  'The runner. The cook. The porter. It occurs to me that we have, at various times, all been hoping someone would finish counting.',
                ],
                ['Clove', 'We don’t have a seat for the last one on duty. Mallow went to see about that.'],
                [
                  'Flint',
                  'There’s a parcel for her by the stage in the park. We’re bargaining in Bayes. Two witnesses at the front gate say she was followed.',
                ],
              ]),
          ],
        ],
      );
    if (!s.sample) {
      if (
        wager(
          'Flint',
          'Before we try it. If both replies arrive together, does that prove everyone pulled at once?',
          'Together proves it',
          'The return paths could differ',
        )
      )
        return;
      return change(
        { sample: 1, west: 0, east: 0 },
        [
          [
            'On the strip',
            'Both questions sent without delay. Both replies arrive after five beats. The seven handles left seven tiny scratches.',
          ],
          ['Flint', 'We know how long each round trip takes. When did they hear us?'],
          ['Clove', 'The return coils can be rung out separately. A voice near each copper spool will do it.'],
        ],
        'move',
      );
    }
    function ring() {
      if (s.wires !== 3)
        return say([
          'The clerk’s book',
          'A space for each return time. You can call beside the brass spools to test the run of wire.',
        ]);
      const answer = 'The west reply comes back on ' + replies[0] + '. The east on ' + replies[1] + '.';
      if (instant[1] > 6)
        return say([
          'The east reply',
          'The shutters drop on the sixth beat. A few ends of wire are still twitching when the question comes through.',
        ]);
      if (instant[0] !== instant[1])
        return say([
          'On the strip',
          answer,
          'Allowing for the two returns, west pulled at ' + instant[0] + ' and east at ' + instant[1] + '.',
        ]);
      change(
        { mark: 1 },
        [
          [
            'On the strip',
            answer,
            'Subtract the returns. Both sets of handles moved on beat ' +
              instant[0] +
              '. Seven different paws, busy in the very same instant.',
          ],
          [
            'Flint',
            past('weight').end === 1
              ? 'And I don’t even know how many eat at each table.'
              : 'At two tables that I wish I knew a little less about.',
          ],
          ['Clove', 'The sender left a mark as well. I’ll rub that one out.'],
        ],
        'move',
      );
    }
    ask('Flint', 'West waits ' + s.west + '. East waits ' + s.east + '. The houses shut up after beat six.', [
      ['Send the question', ring],
      [
        'Check the calibration strip',
        () => say(['The first strip', 'Five beats out and back for each, with neither spool delayed.']),
      ],
      !s.private &&
        s.wires !== 3 &&
        !!stamps && [
          'Have a clerk ring out both coils',
          () =>
            change({ spent: s.spent + 1, wires: 3, private: 1, truth: 2 }, [
              'Clove',
              'The return takes four beats from the west. Two from the east. I’ve sent the accounts to the relief fund.',
            ]),
          '1 stamp',
        ],
    ]);
  });
  for (let i = 0; i < 2; i++) {
    const name = i ? 'east' : 'west',
      title = (i ? 'East' : 'West') + ' spool';
    function test() {
      if (!s.sample) return say([title, 'The return pins jump a little. The smoky cat has the timing strip.']);
      const wires = s.wires | (1 << i);
      change(
        { wires, truth: wires === 3 ? 2 : s.truth },
        [
          title,
          'The echo of your ' +
            (rat() ? 'squeak' : 'meow') +
            ' takes ' +
            (i ? 'two' : 'four') +
            ' beats to return.',
          wires === 3 ? 'The questions and answers travel by quite different routes.' : '',
        ],
        'move',
      );
    }
    function delay(n) {
      change({ [name]: n }, [title, n ? 'It waits ' + n + ' before sending.' : 'No delay.'], 'move');
    }
    put(
      i ? 'lobbyEast' : 'lobbyWest',
      'spool',
      'Inspect the ' + name + ' spool',
      () => {
        if (!s.sample)
          return say([
            title,
            'The wires stretch away in different directions. Flint is holding the timing strip.',
          ]);
        if (s.mark) return say([title, 'Seven answers. Eight if you count the one standing right here.']);
        ask(
          title,
          'Delay of ' +
            s[name] +
            '. ' +
            (s.wires & (1 << i)
              ? 'Return time, ' + (i ? 'two.' : 'four.')
              : 'A call near the coil will set the return pins jumping.'),
          [
            !(s.wires & (1 << i)) && ['Call into the coil', test],
            ['Advance one beat', () => delay((s[name] + 1) % 5)],
            ['Advance two beats', () => delay((s[name] + 2) % 5)],
          ],
        );
      },
      {
        tone: i ? 'blue' : 'red',
        dial: s[name],
        open: +!!(s.wires & (1 << i)),
        call: () => {
          if (!s.mark) test();
        },
      },
    );
  }
}

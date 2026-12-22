// Nobody can reserve the last seat for themselves. Reconstruct how the
// rule passed before deciding what should replace it.
const delegations = ['Readers', 'Porters', 'Printers'];
const motions = ['Ink', 'Bell', 'Ribbon'];
const rankings = [
  [0, 1, 2],
  [1, 2, 0],
  [2, 0, 1],
];
const motionText = [
  'Ink gives the seat to the first person to sign.',
  'Bell gives it to whoever answers the final call.',
  'Ribbon gives it to the person who came closest last winter.',
];
const sheet = (i) => rankings[i].map((n) => motions[n]).join(', then ') + '.';
function vote(a, b) {
  const forA = rankings.filter((r) => r.indexOf(a) < r.indexOf(b)).length;
  return forA > 1 ? a : b;
}
export function chairsLeft({ s, goal, note, put, say, ask, change, finish, wager, rat }) {
  const enough = !!(s.orders & (s.orders - 1));
  goal(
    'cantor',
    s.amend
      ? 'What should replace the old rule?'
      : s.orders
        ? 'Does the order matter?'
        : 'The night the last seat was lost',
  );
  if (s.heard)
    note(
      'Cantor vote. Two motions first. The winner faces the one held back. Every delegation prefers its earlier choices.',
    );
  for (let i = 0; i < 3; i++) if (s.read & (1 << i)) note(delegations[i] + ' · ' + sheet(i));
  if (s.orders)
    note('Reconstructed votes won by ' + motions.filter((_, i) => s.orders & (1 << i)).join(', ') + '.');
  if (s.amend)
    note(
      'A blanket ticket used to go with the job. It could be clipped only once. The ticket under the rule book is still good.',
    );
  function stage(last) {
    const [a, b] = [0, 1, 2].filter((n) => n !== last),
      first = vote(a, b),
      winner = vote(first, last);
    change(
      { winner: winner + 1, orders: s.orders | (1 << winner), truth: winner !== 0 || s.orders ? 2 : 0 },
      [
        [
          'The tellers',
          motions[first] +
            ' takes the first vote, two to one. Against ' +
            motions[last] +
            ', ' +
            motions[winner] +
            ' wins. Also two to one.',
        ],
        ['On the resolution', motionText[winner]],
        [
          'Mallow',
          s.winner && s.winner !== winner + 1
            ? 'Same voters. Same opinions. I could have put anybody I liked in that seat.'
            : '',
        ],
      ],
      'move',
    );
  }
  function ballot() {
    ask(
      'The order of business',
      'Hold one motion back. The other two go first. Then the winner faces the one held back.',
      motions.map((name, n) => ['Hold back ' + name, () => stage(n)]),
    );
  }
  put('whiteboard', 'mallow', 'Ask Mallow about the vote', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        [
          'Mallow',
          'I had the chair at the meeting when we wrote the rule for that last seat. I didn’t get a vote. Perfectly fair, I thought.',
        ],
        ['Mallow', motionText[0] + ' ' + motionText[1] + ' ' + motionText[2]],
        [
          'Mallow',
          'We voted on two first. The winner faced the one I’d held back. Two to one each time. Ink got in.',
        ],
        [
          'Mallow',
          'The delegations left their preferences on the old slips in this room. See what else I could have done from the chair.',
        ],
      ]);
    if (!s.orders) {
      if (
        wager(
          'Mallow',
          'If we can recover everyone’s preferences and nobody changes their mind, will Ink always win?',
          'Ink always wins',
          'The chair can change it',
        )
      )
        return;
      return ballot();
    }
    const preserve = () =>
      finish(1, [
        [
          'The old rule, restored',
          '“One seat belongs to the office of last porter. No name shall be entered until the porter is in it.”',
        ],
        [
          'Mallow',
          'My predecessor wrote that. I always thought she meant nobody trusted the porter with a pencil.',
        ],
        ['The foot of the page', 'Seven tiny pawprints and an eighth made with the side of a very wet thumb.'],
      ]);
    const tonight = () =>
      finish(2, [
        [
          'Mallow',
          'A vote for Bell. I can have that entered tonight. Tomorrow the next chair could undo it just by changing the order.',
        ],
        [
          'A small correction',
          '“Present emergency only.” Mallow presses the words so hard they go through onto next week.',
        ],
      ]);
    ask(
      'Mallow',
      'The last order gave us ' +
        motions[s.winner - 1] +
        '. ' +
        (enough ? 'I ought to look at the original under the rule book.' : 'We can still change the order.'),
      [
        ['Try another order', ballot],
        s.winner === 2 && enough && ['Pass Bell for tonight', tonight],
        s.amend && ['Restore the old blanket ticket', preserve],
      ],
    );
  });
  for (const [i, place] of ['chair', 'cushion', 'red'].entries()) {
    put(
      place,
      'letter',
      'Read the ' + delegations[i] + '’ ballot',
      () => {
        change({ read: s.read | (1 << i) }, [
          delegations[i],
          sheet(i),
          [
            'We care about a rule that can be read afterwards. Someone who’s still on duty can’t be there to object.',
            'The last one never signs in. I speak from experience.',
            'We did rather like the ribbon. Ink was our second choice. We print both.',
          ][i],
        ]);
      },
      { tone: ['blue', 'red', 'cream'][i] },
    );
  }
  put(
    'cantorDesk',
    'charter',
    'Check the old rule book',
    () => {
      if (!s.heard || !enough)
        return say([
          'The original minutes',
          '“The chair shall be neutral.” The binding is turned under. Something is stitched into the margin.',
        ]);
      if (s.amend)
        return say([
          'Old ticket',
          'A place for the job of last porter. Leave the name blank until the seat is occupied.',
        ]);
      if (rat()) return say(['A heavy binding', 'The stitches are loose enough to catch on a long claw.']);
      change({ amend: 1 }, [
        ['In the lining', 'A blanket ticket. One end already torn, the other still stamped for a bearer.'],
        [
          'Margin',
          '“No chair can guarantee the same result in every order. Keep one ticket attached to the job until all the porters come in.”',
        ],
      ]);
    },
    { dial: s.orders, open: s.amend },
  );
}

// A public test of the rule against an opponent who can actually find a
// counterexample. Five clerks. Eight wires. One could stamp two claims,
// or one could be absent, but these are different tests.
const desks = ['lectern', 'aisle', 'east wall', 'back row', 'west wall'];
const count = (n) => {
  let k = 0;
  for (; n; n &= n - 1) k++;
  return k;
};
const team = (mask) => desks.filter((_, i) => mask & (1 << i)).join(', ') || 'nobody';
const routes = (s) => ({ west: 15 ^ s.west, east: 30 ^ s.east, quota: 2 + s.quota });
export function examine(s) {
  const { west, east, quota } = routes(s);
  if (count(west) + count(east) > 8)
    return ['More than eight cords. One of them would need to be borrowed from the brake.'];
  for (const route of [west, east]) {
    if (count(route) < quota)
      return [
        'Even with everyone here, the ' + (route === west ? 'west' : 'east') + ' desk can’t issue a ticket.',
      ];
    if (count(route) === quota) {
      const who = team(route & -route);
      return [
        'The clerk at the ' +
          who +
          ' goes to supper. The ' +
          (route === west ? 'west' : 'east') +
          ' desk cannot issue a ticket.',
      ];
    }
  }
  const teams = (mask) => {
    const sets = [];
    for (let i = 1; i < 32; i++) if ((i & mask) === i && count(i) === quota) sets.push(i);
    return sets;
  };
  const eastTeams = teams(east);
  for (const left of teams(west))
    for (const right of eastTeams) {
      const shared = left & right;
      if (count(shared) > Number(!s.clock)) continue;
      return [
        'I get one ticket from the west. ' + team(left) + '.',
        'Then I show up in my other shape at the east. ' + team(right) + '.',
        shared
          ? 'Only the clerk at the ' + team(shared) + ' stamps twice. You promised me one careless clerk.'
          : 'Not even one clerk has to stamp twice.',
      ];
    }
  return null;
}

export function proof({ s, goal, note, put, say, ask, change, finish, wager, stamps, past }) {
  const { west, east, quota } = routes(s);
  const free = 8 - count(west) - count(east);
  goal(
    'eigen',
    s.passed ? 'The last objection' : s.heard ? 'Can Flint get two tickets?' : 'A cat plays both sides',
  );
  if (s.heard)
    note(
      'One clerk may be at supper. Either desk must still issue tickets. Separately, with everyone present, even one clerk stamping twice must not let the same guest obtain two tickets.',
    );
  if (s.heard)
    note(
      'West roster, ' +
        team(west) +
        '. East roster, ' +
        team(east) +
        '. Any ' +
        quota +
        ' stamps from a desk’s roster get its ticket. ' +
        free +
        ' spare cords.',
    );
  if (s.clock)
    note(
      'The linking clock prevents the careless clerk from stamping twice. Flint can still try two entirely different groups.',
    );
  const revision = (delta, text) => change({ ...delta, passed: 0 }, ['The committee', text], 'move');
  const audit = () => {
    const objection = examine(s);
    if (objection) return change({ tried: 1, truth: 1 }, ['Flint', ...objection]);
    change({ passed: 1, truth: 1 }, [
      [
        'A long pause',
        'Flint spends some time staring at nothing. He puts the two pretend tickets back in the envelope.',
      ],
      [
        'Flint',
        s.clock
          ? 'There’s at least one clerk in common every time. The clock prevents a second impression.'
          : 'Every pair I can find needs at least two people to stamp twice. Even with one fool I’m still one fool short.',
      ],
    ]);
  };
  put('screen', 'flint', 'Let Flint try the rule', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        [
          'Flint',
          'You can be a cat here and a rat over there. I’ll play you for a moment. I’m going to get two anonymous tickets for the same seat.',
        ],
        [
          'Flint',
          'Two desks, east and west. Either can issue a ticket with enough stamps from its own roster. Five clerks, eight cords. A clerk can be on both rosters.',
        ],
        ['Flint', 'If any one clerk goes to supper, either desk must still be able to issue a ticket.'],
        [
          'Flint',
          'Different test. Everyone here. Any one clerk might stamp twice. Stop me getting a ticket from each desk. Even then.',
        ],
        [
          'Flint',
          'The five posts are by the lectern, aisle, back row and two side walls. I set the number of stamps you need.',
        ],
      ]);
    if (s.passed)
      return finish(s.clock ? 2 : 1, [
        [
          'Flint',
          'I would happily have signed something saying nobody here would ever take advantage of us. It wouldn’t have helped, would it?',
        ],
        [
          'Flint',
          past('compact').end === 2
            ? 'Now that everyone knows I paid for Mallow’s line, I expect anyone I help will have to put up with some questions. This will do nicely.'
            : 'There are some things I’d rather nobody knew. I’d like a rule that protects the people I don’t like as much as me.',
        ],
        ['Flint', 'That didn’t come out quite right.'],
      ]);
    if (
      wager(
        'Flint',
        'If five clerks are available to both desks and any three stamps will do, can one careless clerk let me through twice?',
        'One could do it',
        'You’d need two',
      )
    )
      return;
    function needed() {
      ask(
        'Number of stamps',
        'The same number at both desks.',
        [2, 3, 4].map((n) => [
          'Require ' + n + ' on each ticket',
          () => revision({ quota: n - 2 }, n + ' stamps per ticket.'),
        ]),
      );
    }
    ask('Flint', 'Each desk needs ' + quota + ' stamps. ' + free + ' spare cords.', [
      ['Try to break the rule', audit],
      ['Set the number of stamps', needed],
      !s.clock &&
        stamps >= 3 && [
          'Hire the linking clock',
          () =>
            change({ clock: 1, spent: s.spent + 3 }, [
              'The linking clock',
              'The seal won’t lift twice for one clerk. Flint can still go to two entirely different sets of clerks.',
            ]),
          '3 stamps',
        ],
    ]);
  });
  ['lectern', 'aisle', 'vent', 'vane', 'bleed'].forEach((spot, i) => {
    const bit = 1 << i;
    const toggle = (word, old) => {
      if (!(old & bit) && free < 1)
        return say(['Cord box', 'All eight cords are in use. Unhook one before asking for another.']);
      revision(
        { [word]: s[word] ^ bit },
        'The ' + desks[i] + (old & bit ? ' leaves the ' : ' joins the ') + word + ' roster.',
      );
    };
    put(
      spot,
      'signal',
      'Inspect the ' + desks[i] + ' post',
      () => {
        if (!s.heard || s.passed)
          return say([
            'Two cords',
            'One goes east. The other goes west. Both rosters are with Flint at the screen.',
          ]);
        ask(
          'Clerk at the ' + desks[i],
          free + ' cords spare. West, ' + team(west) + '. East, ' + team(east) + '.',
          [
            [(west & bit ? 'Leave' : 'Join') + ' the west roster', () => toggle('west', west)],
            [(east & bit ? 'Leave' : 'Join') + ' the east roster', () => toggle('east', east)],
          ],
        );
      },
      { tone: i % 2 ? 'blue' : 'red', dial: (west & bit ? 1 : 0) + (east & bit ? 2 : 0), open: 0 },
    );
  });
}
// The porter is shy of being followed. Design a route for *the letter*
// that works without finding out where the porter sleeps. Empty hooks on
// the travelling rack stand for places he could still be after each move.
export function itinerary(tape) {
  const route = [];
  for (let n = tape; n; n = Math.floor(n / 6)) route.unshift(n % 6);
  let possible = 31,
    used = 0;
  for (const i of route) {
    if (!i || !possible || used === 6) break;
    const left = possible & ~(1 << (i - 1));
    possible = ((left << 1) | (left >> 1)) & 31;
    used++;
  }
  return { possible, route: route.slice(0, used), used };
}
const boxes = ['boxA', 'boxB', 'boxC', 'boxD', 'boxE'];
const list = (a) => a.join(' · ') || 'no stops';
const numbers = (mask) => [1, 2, 3, 4, 5].filter((n) => mask & (1 << (n - 1)));

export function promise({ s, goal, note, put, say, ask, change, finish, wager, past }) {
  const { possible, route, used } = itinerary(s.tape);
  const met = possible === 0;
  const label = 'The stops so far, ' + list(route) + '.';
  goal(
    'gardenRow',
    met ? 'An answer written in the margin' : s.heard ? 'Six deliveries, five boxes' : 'A promise among the roses',
  );
  if (s.heard)
    note(
      'A row of five postboxes by the roses. The porter starts anywhere. After each missed letter he goes exactly one box left or right. At either end he must turn back.',
    );
  if (s.heard)
    note(
      'Six stops. Design a route that meets him wherever he starts and however he moves. No clock is running. ' +
        label,
    );
  if (s.heard && !met)
    note('Even after missing every delivery he could now be at ' + list(numbers(possible)) + '.');
  function wipe() {
    change({ tape: 0 }, ['The rack', 'All five pins are up again. A clean piece of stationery.']);
  }
  function undo() {
    change({ tape: Math.floor(s.tape / 6) }, ['The rack', 'The last stop lifts out.'], 'move');
  }
  put('rose', 'pica', 'Look at Pica’s travelling rack', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        [
          'Pica',
          'He used to walk between these five boxes at night. If I asked which one he’d sleep at, he’d go and sleep somewhere else.',
        ],
        [
          'In an unfamiliar hand',
          '“I’ll be at one of the five. After each stop I’ll move to a neighbor. Always one place. On the end I’ll have to turn back.”',
        ],
        [
          'Pica',
          'Our delivery makes six stops. One box each time. We have to know the letter will reach him without knowing where he is.',
        ],
        [
          'Pica',
          'Let’s try it with the little pins first. Every pin still up is somewhere he could be if he’d missed us every time. Put a stop in by touching a box.',
        ],
      ]);
    if (met)
      return say([
        'Pica',
        'He got the letter. There’s someone waiting at the last box you picked. I promised not to follow him.',
      ]);
    if (
      wager(
        'Pica',
        'If he’s free to choose at every move, could we ever promise a delivery without following him?',
        'We can promise it',
        'He can always miss us',
      )
    )
      return;
    ask('The rack', label + ' Possible now, ' + list(numbers(possible)) + '.', [
      !!used && ['Lift the last stop', undo],
      !!used && ['Clear the rack', wipe],
      [
        'Read the little porter’s promise',
        () =>
          say([
            'The promise',
            '“Start anywhere. Move left or right one place between stops. Never stay put. Meet me if you can.”',
          ]),
      ],
    ]);
  });
  for (const [i, spot] of boxes.entries()) {
    const n = i + 1;
    if (met && route.at(-1) === n) {
      put(spot, 'comma', 'Read the reply with the little porter', () => {
        ask(
          'The little porter',
          'I got here with the letter exactly when I said I would. I was rather hoping you wouldn’t manage it. Do I have to give a name?',
          [
            [
              'Leave that line empty',
              () =>
                finish(1, [
                  [
                    'The little porter',
                    'Good. Mine’s Comma. I chose it myself. It’s the mark that lets you stop for a bit in the middle.',
                  ],
                  [
                    'Comma',
                    'If the seat has my name on it, the next porter won’t get one. All this work and it’ll be just me inside.',
                  ],
                  [
                    'Pica',
                    past('rescue').end === 1
                      ? 'Aunt Mallow says she knew you’d think of that. I told her she ought to have put it in writing first.'
                      : 'Mother is waiting in Darwin. She has one envelope left.',
                  ],
                ]),
            ],
            [
              'Offer to sign alongside him',
              () =>
                finish(2, [
                  [
                    'The little porter',
                    'Put down Comma. Are you going to put down Cat? How do we explain the rat?',
                  ],
                  ['On the receipt', 'An enormous flourish, followed by the smallest possible pause.'],
                  [
                    'Comma',
                    'If you’ve saved me a place, what about the next one? The postmistress at Darwin has one last envelope. I don’t think she knows who it’s for.',
                  ],
                ]),
            ],
          ],
        );
      });
      continue;
    }
    function post() {
      const tape = s.tape * 6 + n,
        next = itinerary(tape);
      if (!next.possible)
        return change(
          { tape, met: 1, truth: 1 },
          [
            ['Every pin drops', 'There’s nowhere left he can be without having met the letter.'],
            ['On the line', 'The strip goes out. Six pulls of the bell. A small hand takes the letter.'],
            ['Under this box', '“Can you see me? If you can, could you please look away for a moment?”'],
          ],
          'ok',
        );
      const full = next.used === 6;
      change(
        { tape, fail: +!!(full || s.fail) },
        [
          'Stop ' + next.used + ' at box ' + n,
          'He could still have gone on to ' + list(numbers(next.possible)) + '.',
          full ? 'All six hooks are in use. One possible journey still misses the letter.' : '',
        ],
        'move',
      );
    }
    put(
      spot,
      'box',
      'Box ' + n + ' by the roses',
      () => {
        if (!s.heard || met) return say(['Postbox ' + n, 'A small rat with a pencil is waiting by the roses.']);
        ask('Box ' + n, label + ' Still possible, ' + list(numbers(possible)) + '.', [
          used < 6 && ['Put box ' + n + ' next on the line', post],
          !!used && ['Take back the last stop', undo],
          !!used && ['Start a fresh route', wipe],
        ]);
      },
      { dial: n, open: +!!(possible & (1 << i)), tone: ['blue', 'red', 'green', 'red', 'blue'][i] },
    );
  }
}

const names = ['blank', 'Comma', 'the last porter', 'the ticket holder'];
const due = ['undated', 'this collection', 'breakfast tomorrow', 'tomorrow night'];
const delivery = ['ordinary post', 'signed for at the desk', 'signed for inside', 'returned unclaimed'];
function closing(s, oldRule) {
  if (!s.name) return 'The addressee is still blank.';
  if (!s.due) return 'No collection mark. The brass wheel has a special setting for the night post.';
  if (!s.mode) return 'Ordinary post. The desk signs the receipt as soon as the sack comes in.';
  if (s.name === 1)
    return 'Comma takes a night off. Flint is still outside. The letter is at home in bed, very comfortably, with Comma.';
  if (s.name === 3 && !oldRule) return 'Without the old ticket, the bearer has nothing to show at the door.';
  if (s.due === 3) return 'Tomorrow night. The seat hasn’t been held yet when they close the door tonight.';
  if (s.mode === 1)
    return 'The desk signs for the porter before the porter gets in. The seat goes back in the pool.';
  if (s.mode === 3 && s.due === 1) return null;
  if (s.mode === 3)
    return 'The letter comes back at breakfast and holds the place a second night. That’s one extra empty seat.';
  if (s.due === 1)
    return 'This collection ends with the last ring. The last porter will still be outside ringing it.';
  return null;
}

export function home({ s, goal, note, put, say, ask, change, finish, rat, past, wins, stamps }) {
  const oldRule = past('chairsLeft').end === 1;
  const line = 'To ' + names[s.name] + '. Due ' + due[s.due] + '. ' + delivery[s.mode] + '.';
  const privatePost = ['press', 'answer', 'weight', 'carbon', 'courier', 'compact', 'promise'].filter(
    (id) => past(id).end === 1,
  ).length;
  goal(
    'den',
    s.accepted
      ? 'One letter left to write'
      : s.heard
        ? 'A return address that lasts'
        : 'The last envelope in Darwin Den',
  );
  if (s.heard)
    note(
      'One seat is held for an uncollected letter, from the preceding collection. The night ends at breakfast. A returned letter stays on the books until the next collection.',
    );
  if (s.heard) note('The desk can sign too early. The porter may change. No second empty night. ' + line);
  if (s.signed)
    note(
      s.signed === 3
        ? 'Both halves of the receipt are signed.'
        : s.signed === 1
          ? 'A cat’s print on the upper half.'
          : 'A rat’s print on the lower half.',
    );
  const edit = (patch, text) =>
    change({ ...patch, tested: 0, accepted: 0, signed: 0 }, [
      'The envelope',
      text,
      s.signed ? 'The old prints rub away when the terms change.' : '',
    ]);
  const sign = (bit) => {
    if (!s.heard || !s.tested)
      return say(['A receipt', 'The two halves are still joined to the last envelope in the red box.']);
    if (bit === 1 && rat())
      return say(['The large half', 'The heavy spring comes halfway down, then pushes back under your paw.']);
    if (bit === 2 && !rat())
      return say([
        'The small half',
        'You can see the stamp, quite a way behind the skirting. Your paw is too broad to reach it.',
      ]);
    change(
      { signed: s.signed | bit, accepted: +((s.signed | bit) === 3) },
      [
        bit === 1 ? 'The upper half' : 'The lower half',
        bit === 1 ? 'A large print in blue ink. One guest.' : 'A very small print in red ink. One guest.',
        (s.signed | bit) === 3 ? 'The two halves fit. The little box records exactly one guest.' : '',
      ],
      'pick',
    );
  };
  function postscript(end) {
    const gift = end === 3;
    const promise =
      end === 1
        ? '“I’ll wait until you’re in.”'
        : end === 2
          ? '“Wake me. I want to know you made it.”'
          : '“The next shift is paid for. Go and have breakfast.”';
    const bearing = s.name === 3 ? 'the holder of the clipped ticket' : 'whoever carries the last sack';
    finish(
      end,
      [
        ['A letter to ' + bearing, promise],
        [
          'Marzipan',
          gift
            ? 'I’ve put your six stamps in a fund for the relief shift. I’ve never known anybody to spend postage on actually keeping a promise.'
            : s.mode === 3
              ? 'Undelivered tonight. Returned inside at breakfast. We can do that every night there’s a last porter.'
              : 'Every night, one place held until the last porter can sign from the inside.',
        ],
        [
          'Comma',
          past('promise').end === 1
            ? 'I do rather like not being named in a letter addressed to me.'
            : 'My name came off the ticket. Now it can wait for anybody.',
        ],
        ['Pica', 'Can I ask her now?'],
        ['Marzipan', 'You’ve got your aunt back. You can ask her as many questions as you like.'],
        ['Pica', 'I thought I might ask her not to answer any questions at all. For a bit.'],
        ['Mallow', 'That’s a very good question.'],
        ['Breakfast', 'Two cups touch. A third is set very carefully between them. It’s blue.'],
        [
          'The first collection',
          privatePost >= 5
            ? 'One last envelope, with no name. The writing inside is green. “You knew where to find us. You never said where. Thank you.”'
            : wins >= 5
              ? 'Inside the last envelope, a pencilled bet. “One stamp says that by next Thursday this will all seem perfectly ordinary.”'
              : 'In the last envelope, the blunt end of a pencil. It has been sharpened for someone very small.',
        ],
      ],
      gift ? { spent: s.spent + 6 } : {},
    );
  }
  function trial() {
    const error = closing(s, oldRule);
    if (error) return say(['One night on paper', error]);
    if (s.tested)
      return say([
        'The receipt',
        'A broad half at the monitor desk. A narrow one under the skirting near the red box. Two sizes. One continuous tear.',
      ]);
    change({ tested: 1 }, [
      [
        'One night on paper',
        s.mode === 3
          ? 'Unclaimed at the final ring. Returned letters hold their places one collection longer. It comes back inside at breakfast.'
          : 'Due for the first collection inside. The seat can’t be released by the clerk outside.',
      ],
      [
        'Flint',
        'Now change the porter. Still works. One last objection. What if the same animal is both the cat who closed up and the rat who came through the gap?',
      ],
      [
        'Marzipan',
        'Try our new receipt. The broad half is on the monitor desk. The narrow one went under the skirting by the box.',
      ],
    ]);
  }
  put('post', 'post', s.accepted ? 'Write the last line' : 'Open the last envelope', () => {
    if (!s.heard)
      return change({ heard: 1 }, [
        [
          'Marzipan',
          'There’s an old rule about uncollected letters. We hold one seat for each addressee, starting one collection before it’s due.',
        ],
        [
          'Marzipan',
          'Last ring, then breakfast, then the next night. A letter returned unclaimed stays on our books for one extra collection.',
        ],
        ['Comma', 'If you write to me I get a place. And the next night it might be somebody else on duty.'],
        [
          'Mallow',
          'Write a letter that holds exactly one place tonight until the porter’s inside. Even if they change shifts. Then release it at breakfast.',
        ],
        [
          'Pica',
          'Address it here. The wheel stamps the collection. The clerk with the records is at the guitars. I’ve saved you the last line.',
        ],
      ]);
    if (s.accepted)
      return ask('The last line', 'One seat will keep through the night. What should the letter actually say?', [
        ['I’ll wait until you’re in', () => postscript(1)],
        ['Wake me when you come in', () => postscript(2)],
        stamps >= 6 && ['The next shift is paid for', () => postscript(3), '6 stamps'],
      ]);
    const address = () =>
      ask(
        'In the address space',
        'There’s room for one line.',
        [1, 2, 3].map((n) => ['To ' + names[n], () => edit({ name: n }, 'Addressed to ' + names[n] + '.')]),
      );
    ask('The last envelope', line, [
      ['Write the address', address],
      ['Try one night on paper', trial],
      [
        'Read the old regulation',
        () =>
          say([
            'The old regulation',
            '“Hold one place for each uncollected addressee from the preceding collection. If returned unclaimed, hold until the following collection.”',
            oldRule
              ? 'A clipped blanket ticket is good for its bearer.'
              : 'The emergency vote gave us no blanket ticket.',
          ]),
      ],
    ]);
  });
  put(
    'dial',
    'press',
    'Stamp the collection',
    () => {
      if (!s.heard || s.accepted)
        return say(['The old press', 'One envelope on the plate. Pica took it to the box.']);
      ask(
        'Night wheel',
        'This collection ends with the last ring. Breakfast is next.',
        [1, 2, 3].map((i) => [
          'Stamp for ' + due[i],
          () => edit({ due: i }, 'The ticket comes out marked for ' + due[i] + '.'),
        ]),
      );
    },
    { dial: s.due, open: s.tested },
  );
  put('guitar', 'clove', 'Ask Clove about the receipt', () => {
    if (!s.heard || s.accepted)
      return say(['Clove', 'I promised your postmistress you would have the last word. She has the red box.']);
    ask(
      'Clove',
      'The desk is outside. If a letter is returned it gets one extra collection before it comes off the books.',
      [
        ['Let the sorting desk sign', () => edit({ mode: 1 }, 'Sign at the sorting desk.')],
        ['Require a signature inside', () => edit({ mode: 2 }, 'To be signed for from the inside only.')],
        ['Return it unclaimed', () => edit({ mode: 3 }, 'Return to sender, unclaimed.')],
      ],
    );
  });
  put('look', 'letter', 'Press the broad receipt', () => sign(1), { tone: 'blue' });
  put('postWire', 'piston', 'Press the narrow receipt', () => sign(2), { dial: +!!(s.signed & 2) });
}

export function epilogue({ put, past, note, wins, stamps, say, ask, leave }) {
  const paid = past('home').end === 3;
  note(
    'One seat stays free until the last porter has come in. There is no list of names on the outside of the box.',
    'The first collection is in. Pica, Clove, Flint and Comma have each left an answer.',
  );
  const letters = [
    [
      'Pica',
      past('cup').end === 1
        ? 'I broke the ivory one. On purpose. It was the only letter I hadn’t read. I’ve glued it back together.'
        : 'She had one ready for every cup. I know now. For the ivory one she left me a little tube of glue.',
      'I’ve put a cup on the inside of the sill in case anybody has had a very long walk.',
    ],
    [
      'Clove',
      past('proof').end === 1
        ? 'Flint is still trying for a second anonymous ticket. I think it’s good for him to have an interest.'
        : 'The clock that won’t stamp twice has been mistaken for the clock that tells the time. Supper was a long affair.',
      wins
        ? 'You won ' +
          wins +
          ' of our little wagers. You’ll be pleased to hear that I’ve begun asking people how sure they are before I ask them to be right.'
        : 'No news is good news, they tell me. An exceptionally odd thing to say to a clerk.',
    ],
    [
      'Flint',
      past('compact').end === 2
        ? 'The committee put my name on a plaque in the middle of the room. I have put a chair in front of it.'
        : 'We found the account for the old line. I’ll have my coat back on Tuesday.',
      paid
        ? 'I have a night off. What on earth do people do?'
        : 'I was the last one through tonight. Somebody had left a place for me. I took it.',
    ],
    [
      'Comma',
      'There was somebody else on the end of my old run. He waited by box three. I said I could show him how to get a letter to absolutely anyone.',
      'He asked me to deliver one to him yesterday. You’d better come round and explain Sundays.',
    ],
  ];
  const replies = (start) =>
    ask(
      'Marzipan',
      'Two letters in this pocket.',
      letters.slice(start, start + 2).map((row) => ['Read ' + row[0] + '’s letter', () => say(row)]),
    );
  put('post', 'post', 'Read the first collection', () =>
    ask('Marzipan', 'There are ' + stamps + ' stamps in the till and four letters for you. Mind the blue cup.', [
      ['Pica and Clove', () => replies(0)],
      ['Flint and Comma', () => replies(2)],
      ['Return to my other trail', leave],
    ]),
  );
  put('guitar', 'pica', 'Visit Pica', () => say(letters[0]));
  put('rug', 'mallow', 'Sit with Mallow', () =>
    say([
      'Mallow',
      'Pica has asked me to sit here for a bit and not say anything.',
      '…',
      'It’s the kindest thing anybody’s ever asked me to do.',
    ]),
  );
  put('pillow', 'flint', 'Visit Flint', () => say(letters[2]));
  put('slip', 'letter', 'Read the last porter’s reply', () => say(letters[3]), { tone: 'blue' });
}

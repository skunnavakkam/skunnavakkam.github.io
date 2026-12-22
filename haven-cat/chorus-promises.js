import {
  allowed,
  takeNight,
  days,
  players,
  choices,
  ledger,
  pluck,
  flex,
  wheel,
  circumference,
  turn,
} from './chorus-rules.js';
import { spell, letters } from './chorus-music.js';
import { beside } from './chorus-places.js';
const daysFor = (i) => [...choices[i]].map((n) => days[n]).join(' or ');
const planText = (order) =>
  players
    .slice(0, order.length / 2)
    .map((name, i) => name + ' on ' + days[order[i * 2]])
    .join(', ');

function evenings(k) {
  const { p } = k;
  k.task('draft', 'den', p.order.length === 6 ? 'Try everyone’s rehearsal' : 'Settle six evenings at the desk');
  k.note(
    'Six evenings behind the stage before the last dance. Take one each for Tess, Nibs and Frida. Ozzie takes an evening for repairs after each pick.',
  );
  if (p.seen & 1) k.note('Ozzie’s repair order · Wednesday, Saturday, Monday, Friday, Tuesday, Thursday.');
  players.forEach((name, i) => {
    if (p.seen & (2 << i)) k.note(name + ' can make ' + daysFor(i) + '.');
  });
  if (p.order) k.note('So far · ' + planText(p.order) + '.');
  k.actor('stagehand', 'leftD', 'Ozzie', () =>
    k.look(1, [
      [
        'Ozzie',
        'Six pegs on the rug. Take one evening for Tess first. Then Nibs, then my sister. Each time you pick I’ll take an evening to work on the room.',
      ],
      [
        'Ozzie',
        'If I still can, I take Wednesday. Then Saturday, Monday, Friday, Tuesday and Thursday. In that order. My good drill has a very full social life.',
      ],
      ['Ozzie', 'Pull out a peg to take back a pair. When you’re done, strike the little gong by the whiteboard.'],
    ]),
  );
  [
    [
      'doorD',
      'On Monday or Tuesday I can get here before dark. Later in the week I look after the babies on the second sill.',
    ],
    [
      [-12.708, 0.048, 15.443, 0.136],
      'Wednesday or Thursday. Other nights I play at a birthday party. Same gentleman. Very old.',
    ],
    [
      'stoolD',
      'Monday or Saturday. Those are the nights my brother usually fixes things, and I was going to help.',
    ],
  ].forEach(([place, line], i) =>
    k.actor('player' + i, place, players[i], () => k.look(2 << i, [[players[i], line]])),
  );
  const unused = p.order.length < 6;
  for (let i = 0; i < 6; i++) {
    const target = [-14.228 + (i % 3) * 1.177, 0.043, 12.433 + Math.floor(i / 3) * 1.507, 0];
    const chosen = p.order.indexOf(String(i));
    const name = chosen % 2 ? 'Repairs' : players[chosen / 2];
    const next = players[p.order.length / 2];
    k.add(
      'pick' + i,
      target,
      'peg',
      chosen < 0 ? days[i] + ' for ' + next : days[i] + ' · ' + name + ' · Take back',
      () => {
        if (chosen >= 0) {
          p.order = p.order.slice(0, chosen - (chosen % 2));
          return k.toast('Pulled a pair', planText(p.order) || 'All six evenings are free.', true);
        }
        if (!(p.seen & 1))
          return k.tell([
            ['A little drill', 'Ozzie waits at the whiteboard. The handle is exactly the colour of his tie.'],
          ]);
        p.order = takeNight(p.order, i);
        k.toast(next + ' · ' + days[i], 'Ozzie takes ' + days[p.order.at(-1)] + ' for repairs.', true);
      },
      { lane: chosen < 0 ? i % 4 : chosen % 2 ? 3 : chosen / 2, enabled: chosen >= 0, design: i },
    );
  }
  k.add('gong', 'benchD', 'gong', 'Strike the little gong', () => {
    k.pluck('cup', 64, 1);
    if (unused) return k.toast('Six evenings', nextWaiting());
    const objection = allowed(p.order);
    if (objection >= 0)
      return k.look(2 << objection, [
        [
          players[objection],
          days[p.order[objection * 2]] + ' is an empty chair for me. It’s ' + daysFor(objection) + '.',
        ],
        ['Ozzie', 'Take back any pair and I’ll give you the rest of the week back with it.'],
      ]);
    k.end([
      ['Ozzie', planText(p.order) + '. I’ve never seen all three names on the same week before.'],
      [
        'Nibs',
        'I used to play with their mother in this room in June. She said the key should go to the last person who came through the door.',
      ],
      ['Ozzie', 'She said whoever wrote the last dance. We have her exact words.'],
      [
        'Nibs',
        'He’s absolutely right. We gave her a little machine for her birthday. She put it up with the books in Aumann Hall.',
      ],
    ]);
  });
  function nextWaiting() {
    return 'There’s no peg for ' + players[p.order.length / 2] + ' yet.';
  }
}

function archive(k) {
  const { p } = k;
  k.task('grooves', 'shelf', p.seen & 1 ? 'Set the six little teeth' : 'Find the machine among the books');
  k.note(
    'Nibs used to play with Frida’s mother. He and Ozzie remember two different ways of giving away the rehearsal room key.',
  );
  if (p.seen & 1) {
    k.note(
      'Worn into the lid · D J F K F D. A heavy paw flips the tooth and all the ones to its east. A little paw flips it and the ones to its west.',
    );
    k.note('The six teeth from west to east · ' + spell(pluck(p.mask)));
  }
  k.add(
    'personal',
    'book',
    'musicBox',
    'Crank the old music box',
    () => {
      k.hear('021310', 'glass');
      p.seen |= 1;
      k.say([
        [
          'A music box',
          'The lid catches in a loop. D J F K F D. A small piece of paper has been folded twice and stuffed in the hinge.',
        ],
        ['A thin voice', '— came through the door. That way you’ll always know who’s still out.'],
        [
          'A music box',
          'Six sockets for the tuning forks on the floor. One long spring under all six. A heavy paw flips a tooth and every tooth to the east of it. A little paw fits the west end instead.',
        ],
      ]);
    },
    { row: p.mask, reach: 0.714 },
  );
  const line = pluck(p.mask);
  ledger.forEach((piece, i) => {
    const up = !!(p.mask & (1 << i));
    const where = [2.494 + i * 0.813, 0.045, i % 2 === 0 ? 1.351 : 0.907, 0.17];
    const label = () =>
      'Tooth ' +
      (i + 1) +
      ' · ' +
      letters[+line[i]] +
      ' to ' +
      letters[+piece[up ? 0 : 2]] +
      (k.rat ? ' · West' : ' · East');
    k.add(
      'fork' + i,
      where,
      'fork',
      label,
      () => {
        p.mask = flex(p.mask, i, k.rat);
        const row = pluck(p.mask);
        k.hear(row, 'glass');
        k.toast('The six teeth', spell(row), true);
      },
      { pattern: piece, enabled: up, reach: 0.827, joint: i === 5 ? 0 : i % 2 ? 0.444 : -0.444 },
    );
  });
  k.add(
    'hinge',
    'lamp',
    'gram',
    'Set the little cylinder rolling',
    () => {
      k.hear(line, 'glass');
      if (!(p.seen & 1))
        return k.tell([
          [
            'Brass cylinder',
            'The little cylinder is a copy of one kept high among the books. You can see a red handle above the reading chair.',
          ],
        ]);
      if (line !== '021310') return k.toast('The grooves slip', spell(line));
      k.end(
        [
          [
            'A thin voice',
            'The writer of our last dance gets the room key. Give it to the last guest who came through the door. That way you’ll always know who’s still out.',
          ],
          ['Ozzie', 'There’s no break between the sentences. She’s saying them to the same person.'],
          [
            'Frida',
            'She was playing when she said it. Could we try the long bows in the hall? I’d like to remember that part too.',
          ],
        ],
        0,
        p.mask,
      );
    },
    { row: p.mask & 15 },
  );
}

function room(k) {
  k.task('song', 'foyer', 'Sit with Frida at the long strings');
  k.note(
    'The tune under their mother’s voice has long, bowed notes. Keep each tread down until the tip of the string reaches the brass.',
  );
  k.actor('fri', beside('foyer', -0.562, -0.19), 'Frida', () =>
    k.tell([
      [
        'Frida',
        'Try the long strings. Keep your paw still until the tip of the tail reaches you. I’ll look after the bit at the end.',
      ],
    ]),
  );
  k.perform('song', 'foyer', 6, 'Frida', 'Draw out the long notes', (result) => {
    k.end(
      [
        ['Frida', 'June was the month she got the room. She took everybody’s picture in it. Everyone except her.'],
        [
          'Frida',
          'I have a picture of a curtain and the very edge of the camera strap. That’s my favourite. You can tell from how it’s swinging that she’s just put the camera down to play.',
        ],
        ['Ozzie', 'I thought you wanted that room on your own.'],
        [
          'Frida',
          'I want to have a door I can close on my own. I’d quite like to have someone on the other side.',
        ],
        [
          'Nibs',
          'If we’re going to find out who that last guest was, we need the sound of the street. She took the very last train.',
        ],
      ],
      result.flourish ? 1 : 0,
    );
  });
}

function train(k) {
  const { p } = k;
  const display = (v) => v.map((x, i) => x + ' of ' + circumference[i]).join('    /    ');
  const row = wheel(p.teeth);
  k.task('gate', 'east', 'Bring the three wheels to midnight');
  k.note(
    'The street is on the recording too. Nibs thinks they’ll recognise the last train at the Telegraph gate.',
  );
  if (p.seen & 1)
    k.note(
      'Each wheel turns its neighbour two teeth backwards, from five to seven, seven to eight, eight to five. A little paw pulls one tooth back instead.',
    );
  k.note('Gate wheels · ' + display(row) + '. Midnight is zero.');
  k.actor('guide', 'road', 'Nibs', () =>
    k.look(1, [
      [
        'Nibs',
        'The five-tooth wheel does the carriage doors. The seven does the rails. The eight does the little wheel under the engineer’s seat.',
      ],
      [
        'Nibs',
        'We used to play this for people who couldn’t leave town. The last train comes through when the three zero marks are up together.',
      ],
      [
        'Nibs',
        'Turn a wheel one tooth and the next goes back two. Five pulls seven, seven pulls eight, eight pulls five. A small paw fits round the back and reverses it.',
      ],
    ]),
  );
  ['gateA', 'gateB', 'gateC'].forEach((place, i) => {
    k.add(
      'gear' + i,
      place,
      'gear',
      () => row[i] + ' of ' + circumference[i] + ' · ' + (k.rat ? 'Pull back' : 'Roll on'),
      () => {
        p.teeth = turn(p.teeth, i, k.rat);
        const v = wheel(p.teeth);
        k.pluck('cup', 60 + v[i] * 2, i);
        k.toast('Door   ·   Rail   ·   Seat', display(v), true);
      },
      { design: circumference[i], position: row[i] },
    );
  });
  k.add(
    'brake',
    'gateD',
    'whistle',
    'Pull the whistle',
    () => {
      k.hear('0123', 'reed', [62 + row[0], 65 + row[1], 69 + row[2], 74], 0.368);
      if (row.some(Boolean)) return k.toast('A local in daylight', display(row));
      k.end([
        ['An imitation train', 'Two hard rattles. One late squeal. A door shuts just as the next one opens.'],
        [
          'Nibs',
          'That’s the exact sound. Now the little click that comes just before the train on the roll. That’s a door in Rat Park. Someone got in at the last moment.',
        ],
        ['Tess', 'I’m awfully sorry but if you do that whistle one more time I’m going to sing the entire train.'],
        ['Nibs', 'We often get that. Shall we?'],
      ]);
    },
    { row },
  );
}

function local(k) {
  k.task('song', 'east', 'Take the train with Tess');
  k.note(
    'The door at Rat Park shuts just before the train goes past. The carriage wheels on the treadle keep their own time.',
  );
  k.actor('tess', beside('gateB', -0.536, -0.234), 'Tess', null);
  k.actor('nibs', beside('gateB', 0.576, -0.244), 'Nibs', () =>
    k.tell([['Nibs', 'Sit on the beat. If you lean too far forward you’ll get there before the train does.']]),
  );
  k.perform('song', 'gateB', 7, 'Tess', 'Play the last local', (result) => {
    k.end(
      [
        [
          'Tess',
          result.flourish
            ? 'You got the little squeal under the seat. I think I might keep you.'
            : 'Somebody opened a window just for the last bit.',
        ],
        [
          'Tess',
          'A door just like that one, and then our four notes. But what if we’ve put the sounds in the wrong order?',
        ],
        ['Ozzie', 'I was standing at the door. I was always the last one in. I had to put the chairs away.'],
        ['Frida', 'Ozzie, did you ever once try sitting in the last one?'],
        ['Ozzie', 'I’ve got it down by the stage. I’d be happy to start.'],
      ],
      result.flourish ? 1 : 0,
    );
  });
}

export const promises = [evenings, archive, room, train, local];
export const sleeveFour = [
  () => ['Tess got Tuesday, Nibs Thursday, Frida Monday. Ozzie got a room full of people he loves.'],
  () => [
    'The writer gets the key. Give it to the last guest who came through the door. Both instructions in the same breath.',
  ],
  () => [
    'Frida wants a door she can close, and someone on the other side. Her favourite picture catches her mother putting the camera down.',
  ],
  () => [
    'The carriage door has the same little click as the rehearsal room. The guest arrived just before the last train.',
  ],
  () => ['Ozzie put away the chairs. He thinks he was the last person through the door.'],
];

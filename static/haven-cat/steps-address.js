import { answerSound } from './sound.js';
import { clueCount } from './steps-state.js';
import { knotSites } from './steps-rigging.js';
import { underneath, low } from './steps-under.js';

const marks = [
  [
    'Unpick the knot on the grate',
    'A bandage on the iron ring. Two blue loops to hide the cut end. The tail of one loop is still warm under the wet.',
  ],
  [
    'Follow the thread under the boards',
    'The little straps that hold the slats together have been mended. Two blue loops. A short cut on the left.',
  ],
  [
    'Turn over a coil on the workbench',
    'Somebody has whipped the end to fit a very small mouth. Two blue loops. Dovetail does everything in red.',
  ],
  [
    'Examine the binding on the roll',
    'Two blue loops worked on the inside of the braid. It’s a new join, clean enough to leave a mark on my nose.',
  ],
];
const locker = [-3.702, 33.176, low];
const rack = [19.211, -1.478, 14.701];
const seen = (s) => clueCount(s) >= 2 || s.snug;
function under(r) {
  return underneath(r.x, r.P.pos.y, r.z);
}
function splices(r) {
  if (r.s.load) return;
  // A player who went exploring before the storm peaked can recognise
  // the workmanship straight away, including the stash under the landing.
  if (under(r) && !r.s.snug)
    r.point(
      locker,
      'Nose through the folded strips',
      () => {
        r.set({ snug: true });
        r.say([
          ['You', 'Small. Smaller. Smallest. Three sizes of strap and the same pair of blue loops on every one.'],
          ['You', 'Three shallow hollows in the bedding. Whoever works here has gone out in the rain.'],
        ]);
      },
      { h: 0.447, r: 0.772, screen: 0.183 },
    );
  for (const [i, p] of knotSites.entries()) {
    if (r.s.traces & (1 << i)) continue;
    const [tag, line] = marks[i];
    r.point(
      p,
      tag,
      () => {
        r.set({ traces: r.s.traces | (1 << i) });
        r.thought(line);
      },
      {
        r: i === 1 ? 0.582 : 1.039,
        rise: i === 1 ? 0.147 : 0.577,
        h: [0.112, 0.109, 0.49, 0.793][i],
        screen: [0.161, 0.124, 0.488, 0.201][i],
      },
    );
  }
}
function tally(r) {
  const extra = seen(r.s)
    ? 'I’ve seen that stitch again.'
    : 'Two blue loops. You can barely see them from this side.';
  r.next({}, [
    ['Anvil', 'Five from Ivy. A carpenter and a pigeon. You, me, Tansy.'],
    ['Oat', 'Me?'],
    ['Anvil', 'Yes, Oat. You count now. Ten left. Ten arrived. Nobody out.'],
    ['Oat', 'I tore this patch on the way up. I left it over the rail for a minute. Look at it now.'],
    ['You', extra],
    ['Oat', 'Find me another piece of work like that. Two, if you can. One could have blown in.'],
  ]);
}
function compare(r) {
  if (!seen(r.s)) {
    r.say([
      [
        'Oat',
        r.s.traces
          ? 'It has to be someone who works up here. I want to show Anvil.'
          : 'I keep thinking about the little voice in the wall. What do you suppose it was saying?',
      ],
    ]);
    return;
  }
  const place = r.s.snug
    ? 'And three little beds under a landing. I can show you where.'
    : 'Whoever did this has been under our feet all day.';
  r.next({}, [
    ['You', place],
    ['Oat', 'No. I don’t think they want us to know where they live.'],
    ['You', 'How did you get there from a piece of thread?'],
    [
      'Oat',
      r.s.lookout
        ? 'I watched the row of coats up in the Starling change colour. Yellow to blue. It happened while the gate was locked.'
        : 'I was with Dovetail when he sent a heap of blue scraps to the rack up at the Starling. By breakfast he had ten good coats.',
    ],
    ['Oat', 'If somebody was making my clothes at night, I’d go and see what they left on the line.'],
  ]);
}
function evidence(r) {
  const direct = r.s.snug;
  r.next(
    {},
    direct
      ? [
          [
            'You',
            'There are three sizes here. The tiny wraps have the same odd little hole as the ones under the landing.',
          ],
          ['You', 'A faded strip reads, “Leave at west shutter. No visitors.”'],
          ['You', 'Now I know where to knock.'],
        ]
      : [
          ['You', 'Under every peg there’s an old repair slip. The addresses get shorter and shorter.'],
          ['You', '“Blue Shutter. Stream steps. West bank below Rose Arch.”'],
          ['You', '“Blue Shutter. Stream steps.”'],
          ['You', '“No visitors.”'],
        ],
  );
}
function knock(r) {
  if (r.s.confessed) return;
  r.set({ confessed: true });
  answerSound('rat', -0.415, 0.672, 0.05);
  r.say([
    ['A thin voice', 'Go up. Go up. Go up.'],
    ['You', 'The same three notes the kitten was trying to answer.'],
  ]);
}
function enter(r) {
  if (!r.rat) {
    r.say([
      ['A voice', 'You’re a cat.'],
      ['You', 'Sometimes.'],
      ['A voice', 'Come back one of the other times.'],
    ]);
    return;
  }
  r.next({}, [
    ['Hush', 'I sent a warning up to the street. Someone’s been answering it.'],
    ['You', 'A kitten kept you company. She thought you were crying for help.'],
    [
      'Hush',
      'I suppose once or twice I was. That’s Dime and that’s Doe. We can get out under the shutter. Doe can’t.',
    ],
    ['Dime', 'She can get halfway. She can get halfway through almost anything.'],
  ]);
}
function contract(r) {
  r.say(
    [
      ['You', 'If I come back as the cat I can draw the door. You can bring her up with me.'],
      [
        'Hush',
        'Last time the paths flooded, the names went on a board. Very useful, if you wanted to know which houses were empty.',
      ],
      ['Dime', 'They even took the pegs off our line.'],
      [
        'Hush',
        'One of the crew can see us out if you trust them. One. Or we leave it until the street clears and I work the catch myself.',
      ],
    ],
    () =>
      r.ask(
        'Hush',
        'What do we tell the one with the book?',
        [
          ['seal', 'Tansy will count us at the stream steps'],
          ['blind', 'No witnesses. We’ll meet at the Last Stop'],
        ],
        (reply) => {
          const witness = reply === 'seal';
          r.next({ witness }, [
            [
              'Hush',
              witness
                ? 'The squirrel? She leaves berries for us on the wall. She can come down to the shutter.'
                : 'I’ll open the street door with you. It’s longer for the baby, but we can manage.',
            ],
            ['Dime', 'Anvil can have a count. Three people leaving. No names. No address.'],
            ['You', 'How will she know we’ve all got in?'],
            ['Hush', 'See if she can work it out. I’ve just given her the hard part.'],
          ]);
        },
      ),
  );
}
function action(r) {
  switch (r.key) {
    case 'count':
      r.actor('anvil', 'Go over the arrivals', () => tally(r), { r: 1.591 });
      break;
    case 'twine':
      r.actor('oat', seen(r.s) ? 'Show Oat the stitching' : 'Look at Oat’s patch', () => compare(r));
      break;
    case 'loft':
      r.point(rack, 'Lift the hem under the pegs', () => evidence(r), { r: 1.239, h: 0.612, rise: 0.273 });
      if (r.s.snug) {
        // Prior discovery lets the player go straight to the hidden workshop.
        r.point(
          locker,
          'Match the little wraps',
          () =>
            r.next({}, [
              ['You', 'The shelf is empty now. Someone has stood all the pegs neatly in a row.'],
              ['You', 'A floorboard behind me creaks.'],
            ]),
          { h: 0.447, r: 0.824 },
        );
      }
      break;
    case 'below':
      if (!r.s.confessed)
        r.point([-2.617, 36.121, 1.536], 'Knock on the shutter', () => knock(r), {
          r: 0.802,
          h: 0.357,
          rise: 0.617,
        });
      if (under(r)) {
        r.actor('host', 'Introduce yourself', () => enter(r), { r: 1.389 });
        r.actor('guest', 'Wait for them to speak', () => enter(r), { r: 1.122 });
      }
      break;
    case 'compact':
      if (under(r)) {
        r.actor('host', 'Make the offer', () => contract(r), { r: 1.428 });
        r.actor('guest', 'Make the offer', () => contract(r), { r: 1.166 });
      }
      break;
  }
}
function call(r) {
  if (r.key !== 'below' || Math.hypot(r.x + 2.696, r.z - 36.123) > 5.91) return;
  if (r.s.confessed) r.cast.voice('host');
  else knock(r);
}
export const shadows = { action, call, splices };

// The house on Thursday evening. The key and the account are older than
// anything on the registration desk, including the cat who worked there.
import { storyPage as day, found, meet, bond } from './chapters.js';
import { performance, twoShot } from './companions.js';

const q = (x, y, z) => ({ x, y, z });
export const close = (eye, focus, fov = 43) => ({ ...twoShot(q(...eye), q(...focus), fov), detail: true });
const lightShot = () => close([8.822, 4.614, 12.119], [9.817, 4.591, 14.612], 41);
const byLift = (r) => [performance(r, 'Kite', 'lowerKite', (i) => ({ rest: i < 2, look: 'linenLock' }))];
const onTable = (r) => [performance(r, 'Gilly', 'innSeaLeft', (i) => ({ rest: i < 3, look: 'innSea' }))];

export const innBook = [
  day(
    'The Middle Button',
    1.22,
    found(
      'linenLock',
      'Try the key at the laundry lift behind the inn',
      'Turn the linen key',
      'bell',
      'There’s a third cord in the laundry lift. It takes the basket to the guest floor.',
      [
        ['At the back of the inn', 'There’s a slot in the old bell. The key fits it sideways.'],
        ['Kite', 'I always thought that was where the coins went.'],
        [
          'The bell',
          'An assortment of coins drops into the grass. The middle window slides up by itself. A third cord falls into the basket.',
        ],
        ['Kite', 'I came here three times. I’d like my money back.'],
      ],
      { cast: byLift, mark: 'linenStop', frame: () => close([1.11, 0.541, -4.147], [3.189, 0.389, -3.713], 46) },
    ),
    meet(
      'innGilly',
      'Gilly',
      'Ride the basket to the inn rooms',
      [
        'Oh, I’m glad it’s you. Can you see the train from here?',
        ['You', 'No.'],
        'Then you can help. I need someone who hasn’t seen the train.',
        ['You', 'I’m looking for Room Zero.'],
        'Have you got a ticket?',
      ],
      'Gilly is conducting a peculiar experiment on the guest floor.',
    ),
    bond(
      'trainGuess',
      'innGilly',
      'Gilly',
      'Tell Gilly where you’d like to go',
      'If you got on a train here, where would you get off?',
      [
        ['sea', 'At the sea.', 'Would you? What a funny thing.'],
        ['gate', 'The front gate.', 'By the red flowerpot? I like it there.'],
        ['here', 'Right where I started.', 'You like trains for their own sake. That’s good.'],
      ],
      (r) =>
        'Before I saw the railway I chose ' +
        { sea: 'the sea.', gate: 'the gate.', here: 'to stay right here.' }[r.d.trainGuess],
      { text: [['Gilly', 'Pick anywhere. I’m keeping all the answers in the mending room.']] },
    ),
    found(
      'innTrain',
      'Look for the railway in the nursery',
      'Look down the track',
      null,
      'The two stations are tiny copies of this inn. The track is a single loop.',
      (r) => [
        [
          'The nursery',
          'The track goes round a felt hill. There’s a station on each side. Both have the same chip in the paint above the door.',
        ],
        ['You', 'Two inns?'],
        ['Gilly', 'There’s only one. I had to make another one so you could get off.'],
        [
          'You',
          r.d.trainGuess === 'here'
            ? 'I was right, then.'
            : 'I suppose there’s no need to tell you where I’d like to get off now.',
        ],
        ['Gilly', 'This is where everybody changes their answer. Except one. Come and see.'],
      ],
      {
        frame: () => close([2.907, 3.611, 7.343], [4.251, 3.344, 8.726], 49),
        cast: (r) => [performance(r, 'Gilly', 'innCoach', (i) => ({ look: i < 2 ? 'innTrain' : 'innMill' }))],
      },
    ),
    found(
      'innRag',
      'Find the first ticket in the mending room',
      'Turn over the linen tag',
      'note',
      'The first passenger asked to be put off by the lighthouse. Gilly kept his ticket.',
      [
        ['A linen tag', 'No. 1. GET OFF BY THE LIGHT. On the back is a drawing of a tall striped tower.'],
        ['Gilly', 'He used to sleep in the room by the model. He knew the way.'],
        ['You', 'When did he leave?'],
        ['Gilly', 'He didn’t. He went into the mending room and an hour later you came out.'],
        ['You', 'I’ve never been in here.'],
        ['Gilly', 'I know. That’s why I wanted to ask you about the train.'],
      ],
      {
        mark: 'keptTicket',
        shot: [0.117, 0.421, 0.621, 0.015, 33],
        cast: (r) => [performance(r, 'Gilly', 'innButton', (i) => ({ look: 'innRag', rest: i < 2 }))],
      },
    ),
    found(
      'innSea',
      'Find the lighthouse on the long landing',
      'Wind the little light',
      null,
      'The key fits the model too. The sea turns on a wooden spindle.',
      [
        [
          'The lighthouse',
          'The key turns seven times. A chain of brass beads runs through a little hole under the sea.',
        ],
        ['Gilly', 'You’re supposed to turn it until you can hear the water.'],
        ['You', 'I can.'],
      ],
      { frame: lightShot, cast: onTable, mark: 'lampWound' },
    ),
    meet(
      'innSeaLeft',
      'Gilly',
      'Ask Gilly about the first passenger',
      (r) => [
        ['Gilly', 'No one gets off at the light any more. It goes past too quickly.'],
        ['You', 'What did the passenger look like?'],
        ['Gilly', 'He was a great big rat. I used to wash his ears every day.'],
        ['You', 'Both white?'],
        [
          'Gilly',
          'All pink. He had a little bed in the corner. When they asked his name he said he was the night clerk.',
        ],
        ['You', 'And what did you call him?'],
        ['Gilly', r.d.nameAsk === 'name' ? 'Friday. Same as you.' : 'You can read it on the bottom of the bed.'],
      ],
      'A rat who worked nights slept in a little bed in the corner of Room 0.',
      { frame: lightShot },
    ),
  ),
  day(
    'No Occupant',
    1.314,
    found(
      'innCot',
      'Find the small bed in Room 0',
      'Hook a claw under the pillow',
      'glimmer',
      'A laundry mark for FRIDAY. The tally on the little bed goes all the way up to nine.',
      (r) => [
        [
          'Under the pillow',
          'A brass comb. Three dried peas. The end of the string has been tied very neatly to the bottom of the bed.',
        ],
        [
          'The mattress',
          'F R I D A Y. Nine upright stitches, the last still pulled tight over the end of the needle.',
        ],
        ['You', r.d.nameAsk === 'name' ? 'I know that name.' : 'A day of the week.'],
        ['Gilly', 'Have you found the other nine?'],
      ],
      {
        mark: 'ratCot',
        frame: () => close([16.078, 3.752, 12.68], [16.829, 3.266, 12.033], 36),
        cast: (r) => [performance(r, 'Gilly', 'innLamp', (i) => ({ look: 'innCot' }))],
      },
    ),
    found(
      'innBunk',
      'Check the bed beneath the sailing boats',
      'Part the quilt',
      'cloth',
      'The same name and the same nine stitches. On each bed the ninth stitch is unfinished.',
      [
        ['The large bed', 'FRIDAY. The same nine stitches in a larger hand.'],
        ['Gilly', 'He made the one on top. You made the one underneath.'],
        ['You', 'Why was he sewing my name on his bed?'],
        ['Gilly', 'He wasn’t.'],
        ['The wall', 'Someone is taking a knife to the skirting board.'],
      ],
      {
        perch: true,
        reachHeight: 0.218,
        high: 'The underside of the quilt is folded all the way back against the wall.',
        frame: () => close([17.414, 4.117, 13.255], [18.121, 3.829, 13.673], 42),
      },
    ),
    found(
      'innCornice',
      'Follow the sound in Room 0',
      'Nose the wood aside',
      'glimmer',
      'A knife and a sheet of India paper come under the wall from Room 4.',
      [
        ['A voice', 'Mind your feet. Is there any water under there yet?'],
        ['You', 'No.'],
        ['A voice', 'Oh, good. I’ll have my knife back, then.'],
        [
          'By the gap',
          'A feather of white paper and a flat silver handle. One of the letters on the handle is a tiny boat.',
        ],
      ],
      { radius: 0.727, frame: () => close([16.797, 3.318, 11.741], [17.006, 3.236, 10.61], 32) },
    ),
    found(
      'innHatch',
      'Return the knife through the skirting',
      'Pass it back',
      null,
      'On the other side there’s a rat in a blue collar making a map.',
      [
        [
          'The rat in blue',
          'Thank you. There’s a cold pipe in this wall. I’ve got a dozen blankets drying on the other side of it.',
        ],
        ['You', 'I thought that was the linen room.'],
        [
          'The rat in blue',
          'That’s the other side of the other side. I’m Marl. I’ve been trying to meet you for three days.',
        ],
      ],
      {
        radius: 0.583,
        height: 0.178,
        form: 'rat',
        wrongForm: 'I can get the knife through. I can’t turn it round without scraping my shoulder blades.',
        cast: () => [{ prop: 'Marl', at: 'innPress' }],
        frame: () => close([17.089, 3.393, 9.577], [16.041, 3.22, 8.627], 36),
      },
    ),
    meet(
      'innPress',
      'Marl',
      'Meet the surveyor in Room 4',
      [
        'On Monday at four thirty a guest was put out of the little door in Room Zero. The person who put them out signed your name.',
        ['You', 'If I was put out of a room, why should I have to sign for it?'],
        'You wouldn’t. I think you were the one at the handle.',
        ['You', 'What guest?'],
        'I hoped you could tell me. Have you ever been on the wages of the inn?',
      ],
      'Marl thinks I opened a release on Monday afternoon. She wants to know who came out.',
    ),
    bond(
      'payroll',
      'innPress',
      'Marl',
      'Give Marl an answer',
      'Did you work here?',
      [
        [
          'yes',
          'I’ve found where I slept. Gilly says I worked nights.',
          [
            [
              'Marl',
              'She says the night clerk slept here. I interviewed her twice. She looked at your face and called you a stranger both times.',
            ],
          ],
        ],
        [
          'no',
          'I wouldn’t hire a cat that could open its own door.',
          [['Marl', 'Neither would I. I did once hire a rat who could open it for the cat.']],
        ],
        [
          'check',
          'What would be different if I did?',
          [['Marl', 'I paid the clerk in milk. I could show you the rings on the shelf.']],
        ],
      ],
      'The surveyor has an account for the last night clerk.',
      { label: 'Answer Marl' },
    ),
    found(
      'innBag',
      'Examine Marl’s survey bags',
      'Feel behind the buckle',
      'note',
      'In one bag, a red card for each door tested. In the other, a blue card for each guest who got out. The red bag is full.',
      [
        [
          'Two bags',
          'Red cards, red thread. Blue cards, blue thread. The red bag is swollen like a tick. The blue one rustles.',
        ],
        [
          'Marl',
          'I make a red card every time a release goes off. A blue one for every animal I find safe on the other side.',
        ],
        ['You', 'The man who makes the doors counts the red ones.'],
        [
          'Marl',
          'He makes them. He’s right to want them counted. It’s the people who buy them I’m having trouble with.',
        ],
        ['You', 'Why keep the empty bag?'],
        ['Marl', 'Have another look.'],
      ],
      { shot: [-0.138, 0.241, 0.649, 0.011, 42] },
    ),
    found(
      'innBag',
      'Find the last blue card',
      'Slip a paw inside',
      'sealed',
      'One blue card, made out to me. Someone put down an apple pip instead of a signature.',
      (r) => [
        [
          'A blue card',
          'MONDAY. ROOM 0. ONE CAT. At the foot of the card a tiny brown seed has been pressed flat.',
        ],
        ['Marl', 'Do you see what I mean? I want you to come out of your own room and sign for coming out.'],
        ['You', 'I can get out of it. I just came through the wall.'],
        ['Marl', 'Yes, though you see the difficulty about the cat.'],
      ],
      { mark: 'applePip', shot: [0.163, 0.248, 0.58, 0.022, 38] },
    ),
  ),
];

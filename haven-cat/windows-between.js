// Thursday evening. Which events made it into the visitor count?
import { storyPage as day, found, meet, field, bond, during, trial, either, wager, signal } from './chapters.js';
import { performance, twoShot } from './companions.js';
import { beside, yours } from './windows-address.js';
const q = (x, y, z) => ({ x, y, z });
const close = (...args) => ({ ...twoShot(...args), detail: true });
const schoolmistress = (r) => (r.d.seventh === 'teach' ? 'Madam' : r.d.seventh === 'name' ? 'Bee' : 'Nettle');
const red = { at: 'deskEdge', prop: 'courierRed' },
  blue = { at: 'deskBlue', prop: 'courierBlue' };
const pair = () => [red, blue];
const atGate = (r) => [
  performance(r, 'Sable', 'postStep', (i) => ({ look: i === 2 ? 'postWheel' : null, rest: i < 2, glance: 0.14 })),
  ...(r.d.teaReply === 'teacher'
    ? [
        performance(r, 'Nettle', 'postSide', (i) => ({
          look: 'postStep',
          to: i > 1 ? q(22.614, 0, 6.487) : 'postSide',
        })),
      ]
    : []),
];
const heard = (r) => r.d.teaReply === 'sable';
const note = (r) => r.d.returnLetter && r.d.teaReply === 'teacher';
const name = (r) => (r.d.nameAsk === 'new' ? 'House' : r.d.nameAsk === 'name' ? 'Friday' : '');
const greeter = (r) => (r.d.teaReply === 'teacher' ? schoolmistress(r) : 'Sable');
import { daybook, evening } from './carbon.js';
export const between = [
  day(
    'Six Attempts',
    1,
    found(
      'postYard',
      'See who had hold of the mailbag',
      'Speak to Gilly',
      'Gilly',
      'The driver is leaving. Everything in the yard smells of warm tyres.',
      (r) => [
        ['At the inn', 'You pick yourself up. Gilly has a piece of leather in her teeth.'],
        ['Gilly', 'I’m supposed to make sure any animals that get out are safe. Are you safe?'],
        ['You', 'I was until you tipped the bag over.'],
        ['Gilly', 'It’s an awful system.'],
        [
          greeter(r),
          yours(
            r,
            'There goes the truck. I suppose we’ve missed our chance of being posted back.',
            'You missed me, Gilly. Did you have to count us?',
            'There you are. I found it. I found the place.',
          ),
        ],
        ['Gilly', 'Oh, good. Help me find my wheel. It came off near the door.'],
      ],
      {
        cast: atGate,
      },
    ),
    ...during(
      heard,
      meet(
        'postStep',
        'Sable',
        'Catch up with Sable before she goes inside',
        [
          'The funny thing about the first five was that the woman was there. She opened the window every single time.',
          ['You', 'I thought you said it took you eleven goes.'],
          'Yes. On the sixth she stopped laughing and called a friend. Then I had to start all over again with the friend.',
          ['You', 'So it did take you six tries.'],
          'And when I told him how far I jumped I said it in ordinary feet. I meant the feet on a cat.',
          ['You', 'Do you think he knew?'],
          'I hope so. I want him to ask me again.',
        ],
        'She wants another visit. This time Sable will tell him about the other five.',
        { mark: 'longStory' },
      ),
    ),
    ...during(
      (r) => !heard(r) && note(r),
      found(
        'postSide',
        'Give Sable her letter back',
        'Unfold the corner',
        'sealed',
        'Sable has his answer. On the other side she’d asked for an audience of one.',
        (r) => [
          ['Sable', 'You wrote that yourself.'],
          ['You', 'He asked me to. ' + schoolmistress(r) + ' was there. He said you’d know.'],
          ['At the gate', 'Sable takes one edge in her teeth. The paper tears exactly along the crease.'],
          [
            'Sable',
            'When I was very small I used to make up stories. I liked to tell him one when he was busy. I used to stop right in the middle.',
          ],
          ['You', 'In case he wasn’t listening?'],
          ['Sable', 'To make him say those two words.'],
          ['Sable', 'He was supposed to take a long time to say them. He did rather well.'],
        ],
        { cast: atGate, mark: 'letterHome' },
      ),
      meet(
        'postStep',
        'Sable',
        'Stay for the next sentence',
        [
          'There was a cat who kept a little girl under his bed.',
          ['You', 'Go on.'],
          'I’m going to tell him the rest. I’ve got the address now.',
        ],
        'Sable’s started another story.',
        { mark: 'underBed' },
      ),
    ),
    ...during(
      (r) => !heard(r) && !note(r),
      meet(
        'postStep',
        'Sable',
        'Ask about the place where you met',
        [
          'When I first saw you, you were at the front desk. You were very thin and soaking wet. You asked if you could have the room next to the lighthouse.',
          ['You', 'A lighthouse?'],
          'I assumed you’d come to the wrong place. Then I heard the woman say “Have you got a reservation?”',
          ['You', 'Had I?'],
          'I went back to look. There’s an old room key behind the desk. In the dark, the number shines.',
          ['You', 'What number?'],
          'It’s a drawing of a lighthouse.',
        ],
        'I once asked for a room by a lighthouse. There’s a key for it behind the desk.',
        { mark: 'beacon' },
      ),
    ),
    meet(
      'inn',
      'Gilly',
      'Help Gilly look by the door',
      [
        'They’ve got one each now. I’ve put the wheel back on the red one. See what you think.',
        ['You', 'What have you been doing?'],
        'Putting them on top of the desk so they won’t roll off again.',
        ['You', 'I met a boy this afternoon who’d be awfully glad to hear that.'],
      ],
      'Both tin cats are back on the counter.',
    ),
    found(
      'deskEdge',
      'Find Gilly’s repair at Registration',
      'Look at the red wheels',
      'courierRed',
      'Red hubs with six spokes. The handle turns freely. Nothing in the pocket.',
      [
        [
          'At the desk',
          'A little ginger cat, running forever. Someone has chewed the red paint off the rim. There are six fine spokes to each wheel.',
        ],
        ['You', 'Good work, Gilly.'],
        [
          'Gilly',
          'Don’t wind it. It’ll do the whole corridor and then I’ll have to find somebody to fetch it out from under the piano.',
        ],
      ],
      {
        cast: () => [blue],
        frame: () => close(q(16.953, 0.942, 2.559), q(16.92, 0.839, 2.895), 38),
        radius: 1.194,
      },
    ),
    found(
      'deskBlue',
      'Compare the blue one',
      'Test the blue wheels',
      'courierBlue',
      'Blue hubs with eight spokes. No letter, but something underneath clicks when a wheel turns.',
      [
        ['Under your paw', 'Three wheels spin smoothly. One catches on every eighth spoke. Click. Click.'],
        ['You', 'What’s that underneath?'],
        ['Gilly', 'There’s a little tooth. They both have them.'],
        ['You', 'There isn’t one on the red one.'],
        ['Gilly', 'Oh. You’ve found what goes in the bottom of my dish.'],
      ],
      {
        cast: () => [red],
        frame: () => close(q(16.571, 0.921, 2.557), q(16.54, 0.839, 2.896), 38),
        radius: 1.194,
      },
    ),
    either(
      found(
        'deskUnder',
        'Find what Gilly put in her dish',
        'Fish out the tooth',
        'saucer',
        'Two small metal stamps. One has a row of dots and the other a hollow square.',
        [
          ['Under the table', 'Something hard is wedged in a bit of bread. A square of cold brass. Four dimples.'],
          ['Gilly', 'There’s another one under the bread.'],
          ['You', 'Another tooth?'],
          ['Gilly', 'I was practising. I can do a whole cat in three minutes now.'],
        ],
        {
          form: 'rat',
          mark: 'bothStamps',
          cast: pair,
          radius: 0.761,
          frame: () => close(q(16.343, 0.295, 2.718), q(16.583, 0.05, 2.886), 48),
        },
      ),
      meet(
        'deskSide',
        'Gilly',
        'Ask Gilly to show you her work',
        [
          'Shall I take the other one apart again?',
          ['You', 'Can I watch?'],
          [
            'At the counter',
            'Gilly lays two small metal teeth on the wood. One has four little dimples. The other has a hollow square.',
          ],
          'I’ve got quite good with the pliers. You have to sit on them.',
        ],
        'Gilly took the blue one apart for me. Both couriers have little brass stamps.',
        { cast: pair, mark: 'pliers' },
      ),
    ),
    bond(
      'firstCourier',
      'deskHost',
      'Sable',
      'Decide which cat to take apart',
      'One in the morning, one in the afternoon. Which one do you want to follow?',
      [
        [
          'red',
          'The red one. Six spokes.',
          [
            ['Sable', 'I’ll have the blue one, then.'],
            ['Gilly', 'I’ll have whatever bits fall off.'],
          ],
        ],
        [
          'blue',
          'The blue one. Eight spokes.',
          [
            ['Sable', 'I’ll take red. You can borrow my teeth if you need them.'],
            ['You', 'I’ll ask Gilly for the pliers.'],
          ],
        ],
        [
          'swap',
          'Let Gilly choose.',
          [
            ['Gilly', 'Red. I want to see how far it can get this time.'],
            ['You', 'I’ll take the other one.'],
            ['Gilly', 'Don’t worry. I left the lid up.'],
          ],
        ],
      ],
      (r) =>
        r.d.firstCourier === 'red'
          ? 'I’ve taken red. Sable’s taken blue.'
          : 'I’ve taken blue. We’ll compare what the teeth do.',
      {
        cast: (r) => [...pair(), performance(r, 'Gilly', 'deskSide', () => ({ look: 'deskEdge' }))],
        text: (r) => [
          ['Sable', 'I count three. Two tin cats at the desk and one on the porch at Number 18.'],
          ['You', 'There were two compartments up in the loft. There’s room for one signal in each.'],
          ['Sable', 'And one in Kit’s workshop, three miles away. So far so good.'],
          [
            'You',
            'The one in the workshop is a copy. Someone pulled the handle to find out how it worked. Who pulled the other two?',
          ],
        ],
      },
    ),
  ),
  day(
    'In Black and White',
    null,
    found(
      'deskBack',
      'Try the wheels on the parquet',
      (r) => (r.d.firstCourier === 'red' ? 'Wind the red one' : 'Wind the blue one'),
      (r) => (r.d.firstCourier === 'red' ? 'courierRed' : 'courierBlue'),
      'A set of old holes on both frames. The boy fitted the wheels afterwards. We can’t identify either one from the spokes.',
      (r) => [
        ['On the floor', 'A tight whir of brass. The wheels skip over a knot in the wood.'],
        [
          'You',
          r.d.firstCourier === 'red' ? 'The red wheels run true.' : 'One wheel catches. Listen to the clicks.',
        ],
        ['Gilly', 'Do it again.'],
        ['You', 'Was it making that sound when it got here?'],
        ['Gilly', 'They landed on their bellies. The boy had to put the wheels on.'],
        ['You', 'Then we don’t even know that these were its wheels.'],
        [
          'Gilly',
          'The lady at the desk let me have a great big piece of paper. It’s over by the window. The boy told her which was which. She wrote it down.',
        ],
      ],
      {
        frame: () => close(q(17.71, 0.388, 1.539), q(17.696, 0.036, 2.372), 42),
        motion: (r) => {
          let age = 0;
          return (_, dt) => {
            age = r.beat >= 0 ? Math.min(1, age + dt * 0.863) : 0;
            const u = 1 - (1 - age) ** 2;
            return { travel: 0.589 * u };
          };
        },
      },
    ),
    found(
      'blotter',
      'Look for the page by the north windows',
      'Lift the corner',
      'note',
      'The register is missing Monday. There are little hollows in the sheet underneath.',
      [
        [
          'The porter’s book',
          'Sunday ends. Tuesday begins on a clean page. Under the stitching, a fringe of torn paper.',
        ],
        ['You', 'The page for Monday’s gone.'],
        [
          'Gilly',
          'There’s writing on this one if you feel it. I thought I’d try shading it with the fat pencil. Then I stepped on the pencil.',
        ],
        [
          'At your feet',
          'A patch of soft grey powder. On the paper, the start of a word where a paw went through it.',
        ],
      ],
    ),
    daybook(),
    meet(
      'graphite',
      'Sable',
      'Ask Sable about Room 0',
      (r) => [
        [
          'Sable',
          r.d.beacon
            ? 'I think I know which room it is. Come and see.'
            : 'No. Though if there was a room here that nobody knew about, who’d know about it?',
        ],
        [
          'You',
          r.d.beacon
            ? 'The one with the lighthouse?'
            : 'Someone who worked here before they gave the rooms numbers.',
        ],
        [
          'Sable',
          r.d.beacon ? 'I found it on an old key, under the desk.' : 'The one who still counts on his fingers.',
        ],
        ['Gilly', 'I know who you mean. He’s waiting for you by the plant. He said to tell you when you came in.'],
        ['You', 'How long has he been there?'],
        ['Gilly', 'He had time to find me a wheel.'],
      ],
      'Kite’s been waiting a while.',
    ),
    meet(
      'tray',
      'Kite',
      'Find Kite by the plant',
      (r) => [
        r.d.sawKite
          ? 'We’ve met before.'
          : 'Thank you. I’m doing very well. I’ve had two cups of tea, and then I had to go outside.',
        ['You', r.d.sawKite ? 'I know. You’ve been practising.' : 'Are you waiting for us?'],
        'I’ve been asked to find someone who used to live on the next floor up. The lady who runs the survey went through the bookings. She has two releases and nobody to sign for them.',
        ['You', 'Does she want her window back?'],
        'She has forty-three windows. She wants a witness.',
        ['You', 'Did she say who?'],
        ['The plant', 'Kite shakes his head. A small brass key falls out of a leaf.'],
        'She thinks the two of you might be the same animal.',
      ],
      'The surveyor wants the animal who occupied the room upstairs. She suspects it might be me.',
    ),
    found(
      'tray',
      'Check the lost key',
      'Pick it up',
      'key',
      'A little lighthouse in place of a room number. The back says LINEN.',
      (r) => [
        [
          'The key',
          'Along the stem a tower with black and white bands. A dot of yellow paint above it, still bright in the shadow of the plant.',
        ],
        [
          'Sable',
          r.d.beacon
            ? 'Well? Is it familiar?'
            : 'Did you know that when I first saw you, you wanted to know if we had a room by the lighthouse?',
        ],
        ['You', 'I know where the key goes.'],
        ['Sable', 'You do?'],
        ['You', 'It says on the other side.'],
      ],
      { mark: 'beaconKey' },
    ),
  ),
];

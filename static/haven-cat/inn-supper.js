// The children have a version of Monday which the survey overlooked.
import { storyPage as day, found, meet, field, bond, either, wager } from './chapters.js';
import { performance } from './companions.js';
import { balanceMail } from './apple-post.js';
import { close } from './inn-book.js';
import { windowSeat } from './inn-rail.js';

const bake = (r) => [
  performance(r, 'Gilly', 'innSpoon', (i) => ({ look: i === 2 ? 'innSeat' : 'innTray', rest: i < 1 })),
  performance(r, 'Marl', 'innSeat', (i) => ({ look: i === 2 ? 'innSpoon' : 'innCrust', rest: i >= 3 })),
];
const kitchen = () => close([14.227, 4.516, 2.77], [16.032, 4.035, 0.686], 44);
const two = (r) => (r.d.nameAsk === 'name' ? 'Friday' : r.d.nameAsk === 'new' ? 'House' : 'my friend');

const postmaster = () => [{ prop: 'applePost', at: 'innFruit' }];
const postalShot = () => close([5.667, 4.517, 13.236], [5.112, 4.151, 15.203], 42);
export const supperBook = [
  day(
    'The Kitchen Table',
    1.386,
    meet(
      'innFoot',
      'Gilly',
      'Catch up with Gilly at the luggage trolley',
      (r) => [
        'Are we going to have a row about supper?',
        ['You', 'I shouldn’t think so. Are you hungry?'],
        'Very. Last time we had a row all the way through the soup and when it stopped there was skin.',
        ['You', 'Then let’s have supper first.'],
        ['Gilly', 'If you put the little blue card away I’ll let you choose what we have.'],
        ['You', r.d.payroll === 'check' ? 'I do want to see the shelf.' : 'All right. Just for now.'],
      ],
      'Gilly knew the colour of the card before I’d shown it to her.',
      { frame: () => close([15.941, 3.643, 5.125], [17.662, 3.457, 4.923], 38) },
    ),
    either(
      found(
        'innCrust',
        'Choose the toast on the kitchen table',
        'Break the toast',
        'cheese',
        'Gilly had cheese on toast for supper. I had the corners.',
        [
          [
            'On the table',
            'Four mugs, four plates, four slices of hot toast. The butter is visible through the bread.',
          ],
          ['Gilly', 'You can make a windmill if you eat the corners first.'],
          ['You', 'Do I get a turn at the middle?'],
          ['Gilly', 'In a minute.'],
          ['The table', 'Four very small corners travel across the table in your direction.'],
        ],
        { cast: bake, mark: 'firstMeal', value: 'toast', frame: kitchen },
      ),
      found(
        'innSpout',
        'Or share the milk on the counter',
        'Tip the jug',
        'milkJug',
        'I warmed the milk. Gilly waited until I’d had some before she started.',
        [
          [
            'The counter',
            'Milk, nutmeg and a jug with a crack in the lip. A little milk runs down the outside and into your fur.',
          ],
          ['Gilly', 'I’ve had the skin. You can have the rest.'],
          ['You', 'All of it?'],
          ['Gilly', 'I mean you go first.'],
          ['The counter', 'You take one lap. A small pink tongue flicks out beside yours.'],
        ],
        {
          cast: (r) => [performance(r, 'Gilly', 'innMilk', (i) => ({ look: 'innSpout', rest: i === 0 }))],
          mark: 'firstMeal',
          value: 'milk',
          frame: () => close([15.359, 4.712, -0.193], [16.556, 4.037, -1.287], 43),
        },
      ),
    ),
    found(
      'innSugar',
      'Look along the low shelf by the kitchen door',
      'Slide out the pay book',
      'note',
      'The night clerk was paid for nine nights. He saved his last cup of milk, in my name.',
      (r) => [
        [
          'Behind the tins',
          'There are pale rings where the cups have stood. Each ring encloses a sketch of a rat with a large nose.',
        ],
        [
          'Marl',
          'Eight night shifts at one cup apiece. The ninth he asked me to put by. I’d never had a request like that before.',
        ],
        ['You', 'Wouldn’t it go sour?'],
        ['Marl', 'I offered to get fresh. He was quite particular about the cup. Read what he wrote.'],
        ['The ninth ring', 'For ' + two(r) + '. Please ask if I may have it back on Saturday.'],
        ['You', 'Somebody was quite certain I’d be here.'],
      ],
      {
        cast: (r) => [performance(r, 'Marl', 'innKitchen', () => ({ look: 'innSugar' }))],
        shot: [-1.052, 0.115, 0.161, 0.036, 33],
      },
    ),
    meet(
      'innTea',
      'Gilly',
      'Sit down with Gilly',
      (r) => [
        r.d.firstMeal === 'toast'
          ? 'Did you get enough? You’ve got a bit on your nose.'
          : 'I don’t mind skin on milk. It’s quite different on soup.',
        ['You', 'Whose apple pip is that?'],
        'Mine. You did say we weren’t going to have a row.',
        ['You', 'We aren’t. Have you got any more?'],
        'You can have half.',
        ['Gilly', 'There’s a pencil in the sugar bowl. If you push up the end with your nose I can do it again.'],
      ],
      'Gilly put the mark on the card.',
      {
        cast: () => [{ prop: 'china', at: 'innTray' }],
        label: 'Sit down',
        frame: () => close([14.252, 3.629, 2.942], [15.762, 3.418, 2.184], 36),
      },
    ),
    found(
      'innTray',
      'Watch what Gilly does with the pencil',
      'Lift the pencil',
      'pipDinner',
      'Gilly used my paw to press a pip. The first one was a witness mark for me at supper on Monday.',
      [
        [
          'The table',
          'You lift the pencil. Gilly puts half an apple pip in a fold of paper and rolls the pencil over it.',
        ],
        ['Gilly', 'Then I make a little hole. You put a paw here, and I put the pip against it. There.'],
        ['You', 'Who had their paw there on Monday?'],
        ['Gilly', 'You did. There were fifteen of us at tea. I had to go out and get more apples.'],
        ['You', 'Did you see me come out of my room?'],
        ['Gilly', 'I saw you come into the kitchen. Does the blue one say something else?'],
        ['Marl', 'It says whatever I said it says. I had to fill in a column for which door.'],
      ],
      {
        cast: bake,
        motion: (r) => () => ({ press: r.beat >= 0 }),
        frame: () => close([15.568, 4.308, 1.08], [15.741, 3.965, 0.621], 37),
      },
    ),
    bond(
      'amendBlue',
      'innSeat',
      'Marl',
      'Decide what to do about the card',
      'Will you put your paw to it now?',
      [
        [
          'time',
          'I’ll sign for supper.',
          [
            [
              'Marl',
              'The ink comes out quite nicely if I wet the back. There. I’ll write the correction on the flap.',
            ],
            ['Gilly', 'It was cheese on toast. Write that too.'],
          ],
        ],
        [
          'keep',
          'Leave it as you found it. Let Gilly write a second card.',
          [
            ['Marl', 'Will the witness need more apples?'],
            ['Gilly', 'There’s one in my pocket. You can go halves if you like.'],
          ],
        ],
        [
          'none',
          'I remember the smell of toast. I can’t swear it was Monday.',
          [
            ['Marl', 'No. I’m going to start the pile again. I rather hoped I wouldn’t have to.'],
            ['Gilly', 'May I have the old ones for the train?'],
          ],
        ],
      ],
      (r) =>
        ({
          time: 'I signed for being at tea. I made no claim about the door.',
          keep: 'Gilly wrote her own account. I kept both.',
          none: 'I declined to sign. Marl will start again.',
        })[r.d.amendBlue],
      {
        text: [
          [
            'Marl',
            'There were fourteen more cards, one per child. I put them aside. The children all sleep in the loft. Only you had a room here.',
          ],
          ['You', 'How many people have you actually seen get out?'],
          ['Marl', 'I was doing rather better before tea.'],
        ],
      },
    ),
    meet(
      'innHall',
      'Gilly',
      'Follow Gilly to the hall clock',
      (r) => [
        'I kept another thing. It’s for the first person to come through the door of the kitchen and ask me about the night clerk.',
        ['You', 'I asked you about an apple.'],
        'Do you want it or don’t you?',
        ['You', 'Very much.'],
        [
          'Gilly',
          'We put it in one of the brass apples. Then he shut his eyes and I mixed them up. Then he mixed them up. Then I had to go down to the garden for a bit.',
        ],
        ['You', r.d.trainGuess === 'here' ? 'And when you came back?' : 'Down by the gate?'],
        ['Gilly', 'He’d done it again. Come and meet the postmaster. He lives in Room Two.'],
      ],
      'The night clerk left a parcel for whoever came looking for him. Gilly helped him hide it.',
      { mark: 'applePost', label: 'Ask about the night clerk' },
    ),
  ),
  day(
    'Other People’s Letters',
    1.467,
    found(
      'innFruit',
      'Look for the postmaster in Room 2',
      'Knock on the counter',
      'applePost',
      'The morning post is kept in twelve brass apples. The slot numbers stay with the machine when the apples move.',
      [
        [
          'The postmaster',
          'A brass contraption the size of a dog. Two empty pans. A salary of half a penny a week, according to a card tucked under one foot.',
        ],
        ['Gilly', 'He used to work for the savings bank. He was always getting the sums wrong.'],
        ['You', 'Can he read?'],
        ['Gilly', 'No. That’s why they made him the postmaster.'],
        [
          'Under the counter',
          'Twelve little drawers. A brass apple in each. The numbers are painted on the drawers.',
        ],
        ['You', 'How do people get their letters?'],
        [
          'Gilly',
          'You have a key for your apple. When it’s empty it goes back in the drawer. We’ve made a terrible mistake.',
        ],
      ],
      {
        radius: 1.37,
        frame: postalShot,
        cast: (r) => [performance(r, 'Gilly', 'innPaper', () => ({ look: 'innFruit' }))],
      },
    ),
    meet(
      'innDrapes',
      'Marl',
      'Hear what Marl found in the drawers',
      [
        'A doctor has a letter here that she doesn’t want anyone to see. I’ve got the only other key in a box under my bed. And I’ve got eleven other guests asking where the devil their mail’s gone.',
        ['You', 'Couldn’t they all come and try their keys?'],
        'They could and they will. Tomorrow, when the office opens. Our friend in the nursery says yours won’t keep.',
        ['Gilly', 'The clerk asked me to wrap it for him.'],
        [
          'Marl',
          'Our letters go in on thin paper. I take a little shot out or put a little in. Then I seal the apple. All the apples weigh the same.',
        ],
        ['Gilly', 'I took the tube out of yours. Then he put something back. Then I mixed them up.'],
        ['You', 'So mine could be heavier or lighter.'],
        [
          'Marl',
          'Yes. He sent a chit down to the desk confessing to one wrong weight. And an apology. He didn’t say which.',
        ],
      ],
      'Eleven apples weigh exactly the same. The odd one holds my mail. Only Marl has permission to break a seal.',
      { cast: postmaster },
    ),
    found(
      'innType',
      'Read the instructions by the fan',
      'Unfold the guarantee',
      'note',
      'Tap a drawer to send its apple left, right or back. Weigh equal numbers. The ledger records the useful comparisons. Pick Open when one apple and one direction fit.',
      [
        [
          'A guarantee',
          'Every letter goes under the seal of the house. A broken seal entitles the guest to six months’ free bed and board.',
        ],
        [
          'Marl',
          'So I want a record that settles which apple it is, and which way the weight is out. Do that and I’ll lend you the key.',
        ],
        [
          'Inside the cover',
          'One push sends an apple to the left pan, two to the right, three puts it back. Load the same number on each side and press WEIGH.',
        ],
        [
          'Gilly',
          'The little book on the top right keeps track of which side went down. If he’s seen it all before he saves the ink.',
        ],
        ['You', 'And if I want to stop for tea?'],
        ['Gilly', 'He waits. I think he rather likes company.'],
      ],
      { cast: postmaster, shot: [0.367, 0.376, -0.614, 0.046, 39] },
    ),
    wager(
      'innPaper',
      'Gilly',
      'Come to terms with the assistant postmaster',
      'If you had to choose now, which way would you turn the key?',
      ['The apple is heavier.', 'The apple is lighter.'],
      {
        text: [
          [
            'Gilly',
            'We’ve got a pool on the result. The little slit takes buttons and small change. You don’t have to put anything in.',
          ],
        ],
        cast: postmaster,
        label: 'Hear Gilly’s offer',
        after: (r) => [
          [
            'Gilly',
            r.bet.cost
              ? 'Thanks. I’ll keep the money in my mouth so I can’t tell you what I think.'
              : 'I’ve written it down. I won’t tell you what I think until you’re done.',
          ],
        ],
      },
    ),
    balanceMail((r) => [performance(r, 'Gilly', 'innPaper', () => ({ look: 'innFruit', rest: true }))]),
    bond(
      'proofCopy',
      'innDrapes',
      'Marl',
      'Leave the scales in Marl’s care',
      'May I have your working? I’d like to show it to the other guests.',
      [
        [
          'yes',
          'Please do. I want to see what the doctor thinks.',
          [
            [
              'Marl',
              'She’ll find most of it very interesting. She once bought a goat in very similar circumstances.',
            ],
            ['You', 'From the savings bank?'],
            ['Marl', 'It’s an odd neighbourhood.'],
          ],
        ],
        [
          'cover',
          'Copy it out with new numbers. Keep my drawer private.',
          [
            ['Marl', 'Very well. We can all have a turn now. Even me.'],
            ['You', 'You know the answer.'],
            ['Marl', 'I know which apple it was. I still don’t know how you found it.'],
          ],
        ],
        [
          'wait',
          'Let’s ask the owners first.',
          [['Marl', 'That’ll take until morning. Quite right. You’ll know where to find me.']],
        ],
      ],
      (r) =>
        'I found my letter in ' +
        r.d.weighings +
        ' weighings.' +
        (r.d.proofCopy === 'cover' ? ' Marl will change the numbers before anyone else sees.' : ''),
      { label: 'Give back the key', cast: postmaster },
    ),
    bond(
      'returnTicket',
      'innSong',
      'Gilly',
      'Take the window seat on the nursery railway',
      'Shall I put anything on the back for him?',
      [
        [
          'light',
          'I’ll keep the light on for you.',
          (r) => [
            ['Gilly', 'Will you put that in your own writing? He used to say he’d know it anywhere.'],
            ['You', 'I thought you said he’d never seen me.'],
            ['Gilly', 'He hadn’t. He’d seen the things you wrote on the walls.'],
            [
              'On the landing',
              'The beam from the little lighthouse travels the length of the carpet. Twice, on the way back, it catches the ticket.',
            ],
          ],
        ],
        [
          'cup',
          'Saturday. One cup, two straws.',
          (r) => [
            ['Gilly', 'What if you can’t both come at once?'],
            ['You', 'I’ll drink to the crack. He’ll know where to start.'],
            ['Gilly', 'May I come too?'],
            [
              'You',
              r.d.firstMeal === 'milk' ? 'Of course. You can have the skin.' : 'Bring the middle of the toast.',
            ],
            ['The ticket', 'Gilly crosses out the two and very carefully draws a three.'],
          ],
        ],
        [
          'blank',
          'Leave room. I’d like to hear his answer first.',
          [
            ['Gilly', 'Do you think he’ll know it’s his turn?'],
            ['You', 'Give me the pencil.'],
            ['The ticket', 'On the back you draw two small boxes and put a question mark in yours.'],
            ['Gilly', 'May I make him a third box? Sometimes it takes me two goes.'],
          ],
        ],
      ],
      (r) =>
        'The clerk signed for opening the door, not for who came through it. ' +
        ({
          light: 'I left a light in the window for him.',
          cup: 'We have a date for milk on Saturday.',
          blank: 'The next word is his.',
        }[r.d.returnTicket] ?? 'Gilly kept my window seat.'),
      {
        label: 'Board the last carriage',
        prop: null,
        radius: 1.22,
        form: 'rat',
        wrongForm: 'One ear fits through the carriage window. The rest of me will have to be much smaller.',
        text: (r) => [
          [
            'Gilly',
            'All aboard for ' +
              ({ sea: 'the sea', gate: 'the front gate', here: 'exactly where you are now' }[r.d.trainGuess] ??
                'the end of the line') +
              '!',
          ],
          ['You', 'I’ve been thinking. The line goes round and round. There isn’t an end.'],
          ['Gilly', 'There is if you’re a piece of string. Pull the bit sticking out of the seat.'],
          [
            'Under the cushion',
            'A length of blue thread comes away in your teeth. On the end of it is the other half of the first passenger’s ticket.',
          ],
          [
            'In purple ink',
            '“Dear ' + two(r) + ', I signed the book. At half past four I opened the door from the inside.”',
          ],
          [
            'The night clerk',
            '“I thought I’d be able to see you, just for a second. That was the whole point of the mirror.”',
          ],
          [
            'The night clerk',
            '“If you’re reading this, will you do me a favour? The job goes with the bed. I’ve given notice for both of us.”',
          ],
          ['You', 'He thought I’d have to work nights.'],
          ['Gilly', 'He was afraid you’d do it for the milk. Read the little bit at the bottom.'],
          ['In pencil', '“I’ve kept Saturday free.”'],
          [
            'You',
            {
              time: 'Marl can have a copy of this side. My paw on her card still only means I was at supper.',
              keep: 'We’ll keep the ticket with your second card. Yours says who came to supper. His says who opened the door.',
              none: 'I’m glad I didn’t sign that card. He can tell them about the door in his own words.',
            }[r.d.amendBlue] ?? 'I’ll take this to Marl. He can tell her about the door in his own words.',
          ],
          ['Gilly', 'And if they ask me which of you got out?'],
          ['You', 'What did you see?'],
          ['Gilly', 'A very hungry cat.'],
          ['You', 'There you are.'],
        ],
        cast: (r) => [performance(r, 'Gilly', 'innConductor', () => ({ look: 'innTrain', rest: r.beat > 6 }))],
        frame: windowSeat,
      },
    ),
  ),
];

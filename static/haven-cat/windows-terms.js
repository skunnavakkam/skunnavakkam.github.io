import {
  storyPage as day,
  found,
  meet,
  field,
  during,
  either,
  trial,
  bond,
  wager,
  signal,
  hop,
} from './chapters.js';
import { arrange, pattern } from './experiments.js';
import { exhibit } from './casework.js';
import { sounding } from './sounding.js';
import { counting } from './counting.js';
import { trade } from './bookmaking.js';
import { placesAtSupper } from './supper-proof.js';
import { trail } from './traces.js';

// The clock releases one measure at each tooth, with a wet result on
// the first overflow. The spring settings remain the same after a reload.
const high = (r) => 2 + ((r.data.seed >>> 8) % 3);
const low = (r) => 1 + ((r.data.seed >>> 14) % 3);
const rain = (r) => high(r) + low(r) > 5;
const westerly = (r) => !!(r.data.seed & 0x20);
const ticket = (r) => (rain(r) ? 0 : westerly(r) ? 1 : 2);
const bill = (r) => (rain(r) ? 5 : 1);
const blue = (r) => ['', 'one', 'two', 'three', 'four'][high(r)];
const red = (r) => ['', 'one', 'two', 'three'][low(r)];
export const terms = [
  day(
    'Supper for One',
    null,
    meet(
      'foyer',
      'Kite',
      'Hear Kite’s case in Aumann Hall',
      [
        'On Wednesday the House, meaning the bank, owes a week’s rent to the animal in the shutter, whoever she is. That rent buys her the right to stay.',
        'Somebody challenged the bet in my name. If I don’t argue the case myself, the bank decides it in private. If I agree to bring the case, we get an impartial judge.',
        ['You', 'Who?'],
        'My oldest and most cherished enemy. She’ll be at the breakfast table, eating my half of the cream.',
      ],
      'Somebody forced Kite to bring a claim against the old tenant. Defending it in public is the only way he can avoid a private ruling.',
    ),
    meet(
      'rug',
      'Finch',
      'Find Kite’s enemy in Bayes House',
      [
        'Not a word. I’m counting.',
        ['You', 'One.'],
        'One of what?',
        ['You', 'One judge, one empty saucer. One minute until this turns into a very long evening.'],
        'Finch. Delighted. You’ll have to do much better with the next number.',
        'My friend wants a demonstration of an animal occupying two places at supper. Full rules on the long table. I’ll be outside with the witnesses.',
      ],
      'Finch, a cream cat with ink-dark ears, will judge the bet at supper.',
    ),
    field(
      found(
        'dining',
        'Study the rules on the long table',
        'Unfold the napkins',
        'cloth',
        'A place is occupied when an animal has at least one paw on the napkin as the supper bell rings. The places must have separate dishes.',
        [
          [
            'The rules',
            '“Each place has its own dish. A guest occupies a place by resting a paw on its napkin as the supper bell rings.”',
          ],
          ['In a different hand', '“Wheelchair wheels count. So do tails, if the owner has no paws.”'],
        ],
      ),
      found(
        'underTable',
        'See who signed below the table',
        'Lift a strand of wool',
        'feather',
        'All witnesses must stay in front of the dishes. The guest may use any natural posture.',
        [
          [
            'Signatures',
            'Three pinpricks of ink. A moth, a cat and a rat have sworn to keep their places in front of the dishes.',
          ],
          [
            'On a label',
            '“The guest may assume any natural posture. Kindly leave the cloths where you find them.”',
          ],
        ],
        { height: 0.35 },
      ),
      found(
        'lampRoom',
        'Study the place settings near the lamp',
        'Sniff the stack',
        'mug',
        'There is only one supper bell. Both dishes must register at the same moment.',
        [
          [
            'Pip',
            'One bell rings in both rooms. I asked if I could take my pudding in here after supper and count that. The look I got.',
          ],
        ],
      ),
    ),
    meet(
      'parkTable',
      'Finch',
      'Ask Finch for a hearing by Rat Park',
      [
        'The House has chosen to put one dish in the kitchen and the other in the inn. They say you may demonstrate at either location.',
        ['You', 'I thought you were impartial.'],
        'I take no position on where a cat ought to sit. Which term would you like to contest?',
      ],
      'The bank wants to put the two dishes in different buildings. The original rules are silent on distance.',
    ),
    trial(
      'parkTable',
      'Challenge a term before Finch',
      'Request a ruling',
      'What am I ruling on?',
      [
        [
          'The places should be separate in time.',
          'One bell. I’m as much a fan of a second supper as anyone here.',
        ],
        [
          'The bank can’t choose both buildings.',
          'I can’t see anything preventing them from owning the buildings.',
        ],
        [
          'A place is a dish and a napkin. Let me choose the room.',
          [
            'Granted. One dish of cream, one of the cheese I believe you like. Separate dishes, in Rat Park.',
            'One more thing. If you succeed, I’m going to ask you why you think they were so anxious to choose the room.',
          ],
          true,
        ],
        [
          'A sufficiently convincing shadow should count.',
          'If it can drink from my saucer, I will concede the point.',
        ],
      ],
      'Finch let me choose the room. Both places are now in Rat Park.',
      { prop: 'Finch', who: 'Finch' },
    ),
    placesAtSupper({
      at: 'lawnFloor',
      title: 'Occupy both places on the lawn',
      rule: 'One guest. Two napkins. A paw must rest on each when you ring the bell. Leave the dishes as you found them.',
      mark: 'twoSeats',
      note: 'Both places were occupied at the same instant. The witnesses voted to pay another week’s rent.',
      success: [
        [
          'The supper bell',
          'The two little brass catches drop together. Behind you the kitchen door opens and people begin coming down the steps.',
        ],
        ['Finch', 'Paid. Somebody get the guest a third dish. I have a question for our gallant challenger.'],
      ],
    }),
    meet(
      'rope',
      'Kite',
      'Stay for Kite’s answer by the flag rope',
      [
        ['Finch', 'If you knew our guest would win, why offer me thirty to one against it?'],
        'I didn’t make you an offer.',
        ['Finch', 'You wrote this.'],
        'I didn’t.',
        ['Finch', 'Forgive me. This is considerably more interesting than a case of fraud.'],
      ],
      'Someone offered Finch thirty to one against me in Kite’s writing. He says he didn’t send the offer.',
    ),
    bond(
      'teachFinch',
      'rope',
      'Finch',
      'Give Finch an explanation',
      'Why did the bank want the dishes so far apart?',
      [
        [
          'lose',
          'They wanted the guest to lose.',
          'That’s what a bank usually wants. Do you think I’d have accepted thirty to one if I thought so?',
        ],
        [
          'change',
          'They wanted to see how I would get across.',
          'Some people will pay a great deal to watch a cat try to do the impossible.',
        ],
        [
          'ask',
          'I’d like to see who placed money on which result.',
          'Splendid. May I borrow you until the end of the world? I shall probably send you home a little earlier.',
        ],
      ],
      (r, c) =>
        c === 'ask'
          ? 'I asked for the original bets.'
          : c === 'lose'
            ? 'I suspected the bank wanted to end the rent.'
            : 'I suspected someone wanted to watch me attempt the impossible.',
    ),
  ),
  day(
    'Three Mana for Rain',
    null,
    meet(
      'rope',
      'Finch',
      'Take Finch up on her offer',
      (r) => [
        r.d.teachFinch === 'ask'
          ? 'You want to see my book. I’ve waited all year to hear somebody say that.'
          : r.d.teachFinch === 'change'
            ? 'I took your suggestion seriously. I counted the cameras in the room. One, on the building opposite. Empty.'
            : 'The bank just lost ten weeks’ takings by letting us move one dish. What interests me is that it could afford to.',
        'I keep the book. When two animals disagree I take a deposit from each. After the event I hand the deposits to the one who was less wrong.',
        ['You', 'And before the event?'],
        'I put them in a box. You have no idea how difficult that answer was to arrive at.',
      ],
      'Ordinary bets are paid out of the two deposits held in a box by Finch.',
    ),
    field(
      found(
        'teak',
        'Count the deposits behind Rat Park',
        'Lift the lid of the till',
        'brass',
        'The box holds 39 mana. Thirty are reserved for bets about supper and nine for a bet about rain.',
        [
          [
            'In the box',
            'One dark green piece with thirty little notches. Nine pale ones. A ruled sheet has thirty against “Supper” and nine against “Rain”.',
          ],
          ['You', 'There’s no money here to pay for a room.'],
        ],
      ),
      found(
        'quilt',
        'Check the receipts by the daybed',
        'Read the salesman’s copy',
        'sealed',
        'Two independent sellers quoted prices on the rain at six. Both promise to pay from Finch’s box.',
        [
          [
            'On a crumpled receipt',
            '“Red tickets redeemable for rain at six. White tickets redeemable for no rain at six. Payment at the back of Rat Park, in full, from the common box.”',
          ],
          ['In smaller print', '“Three tickets of each colour per customer.”'],
        ],
        { high: 'The receipt is caught in the edge of the quilt.' },
      ),
      meet(
        'backFence',
        'Gilly',
        'Ask the little seller by the fence',
        [
          'I get to sell the red ones. They cost three and they pay seven if it rains. Tuck sells the white ones. He’ll tell you I’m too cheap.',
          ['You', 'Are you?'],
          'Of course I am. He’s too cheap too. If we put the prices up nobody will want them.',
        ],
        'Gilly and Tuck set their own prices for opposite sides of the same bet.',
      ),
    ),
    meet(
      'park',
      'Finch',
      'Report the shortage to Finch',
      [
        'The nine pale coins are all I have to spare, and the kittens have been taking offers from a rat in a green scarf.',
        'Here. Have twelve of my counters. See if there’s an order you could place with the two of them that would win at least two mana, whatever the sky decides to do.',
        'We’ll put everything back exactly as it was. Nasty habit of mine.',
      ],
      'Try to earn two mana or more in either kind of weather, spending at most twelve. The counters belong to Finch.',
    ),
    trade({
      title: 'Try a pair of orders in Rat Park',
      outcomes: ['rain', 'dry'],
      offers: [
        ['rope', 'Red', 3, [7, 0], 3],
        ['parkTable', 'White', 5, [0, 13], 3],
      ],
      desk: ['park', 'Bring the order to Finch', 'Settle both ways', 'Finch'],
      rule: 'Spend at most 12 of Finch’s counters. Make at least 2 more than you spend in rain and in dry weather.',
      works: (b) => b.spent <= 12 && b.low >= 2,
      fail: (b) =>
        b.spent > 12
          ? 'Wonderful. Where shall we get the extra money?'
          : b.low < 0
            ? 'You’ll owe me money if it stays ' + (b.margin[1] < 0 ? 'dry.' : 'wet.')
            : 'I need two clear mana on top of the price of the tickets.',
      success: ({ spent }) => [
        'You spent ' +
          spent +
          '. I give you fourteen or thirteen. Then you pay me back the eleven. In my line of work we call this a very short career.',
        ['Gilly', 'But I only have to pay out if it rains.'],
        'Yes, darling. I’m your umbrella.',
      ],
      note: 'Two red tickets and a white cost 11. They pay 14 or 13. The bank loses at least two on every such order.',
      record: 'rainBook',
    }),
    found(
      'speaker',
      'Look at the other orders by the stage',
      'Compare the bundles',
      'book',
      'Four bundles of two red tickets and a white bear Kite’s signature. No fifth bundle. Somebody wanted to leave the bank exactly one mana if the evening stayed dry.',
      [
        ['By the stage', 'Four identical bundles of tickets. Four impressions of Kite’s left paw.'],
        [
          'Finch',
          'The first two are dated yesterday. The others, this morning. No sales limit was in force then. With nine coins in reserve I’m three short if it rains.',
        ],
        ['You', 'Why stop at four?'],
      ],
    ),
    bond(
      'underwrite',
      'speaker',
      'Finch',
      'Decide whether to warn the sellers',
      'I could stop the sale now. We’d never see the buyer. Or you could watch the till with me.',
      [
        [
          'stop',
          'Stop the sale. Tell them exactly why.',
          'Good. I’ll have two disappointed children and a box that survives until tomorrow. I’ve done worse.',
        ],
        [
          'watch',
          'Use marked counters. Lend them the difference.',
          'You’d give up your supper to keep a losing shop open long enough to learn something. We may be related.',
        ],
        [
          'offer',
          'Change one price. See if the buyer notices.',
          'I shall be delighted to find out whether our thief can add.',
        ],
      ],
      (r, c) =>
        c === 'stop'
          ? 'Finch closed the stall and told the kittens why.'
          : c === 'watch'
            ? 'Finch laid out marked counters to learn who placed the orders.'
            : 'Finch changed one price to see if the buyer was paying attention.',
    ),
  ),
  day(
    'The Colour of Credit',
    2,
    found(
      'parkTable',
      'Check on the sellers in Rat Park',
      'Read Gilly’s price card',
      'red',
      (r) =>
        r.d.underwrite === 'stop'
          ? 'The thief tried to place an order with a closed shop.'
          : r.d.underwrite === 'offer'
            ? 'The price changed and the visitor reduced the order by a single ticket.'
            : 'A marked white ticket turned up where the rat in a green scarf had stood.',
      (r) => [
        [
          'Gilly',
          r.d.underwrite === 'stop'
            ? 'I put a great big CLOSED sign out. It didn’t stop him trying to order.'
            : r.d.underwrite === 'offer'
              ? 'Finch put my price up to five. The next order only asked for one. I said the other one had gone up too, just in case.'
              : 'He passed me a white ticket to pay for a red one. I recognised it because Finch drew a little fish on it.',
        ],
        ['You', 'You saw him?'],
        ['Gilly', 'A green scarf. And a pair of wheels. The ground shook when he went by.'],
      ],
    ),
    trail({
      title: 'Follow the wheel marks from the table',
      start: 'parkTable',
      rule: 'Gilly saw a green scarf on a cart. The wheels left parallel tracks from the little table. Look for the place they stop.',
      paths: [
        {
          kind: 'wheel',
          colour: 0x57321b,
          path: [
            'parkTable',
            [-14.6, 36.03],
            [-14.76, 33.32],
            [-13.88, 29.63],
            [-12.165, 28.167],
            [-11.38, 22.3],
            'path',
          ],
        },
        {
          kind: 'shoe',
          colour: 0x57321b,
          path: [[-13.99, 35.74], [-14.76, 33.32], [-10.87, 29.84], [-9.6, 28.021], 'lane'],
        },
        {
          kind: 'cat',
          colour: 0x57321b,
          path: [[-13.56, 37.51], [-14.5, 39.56], [-16.01, 40.78], [-16.2, 43.02], 'teak'],
        },
      ],
      ends: [
        [
          'path',
          'Examine the axle marks',
          'spool',
          [
            [
              'The cart',
              'The wheels are made out of wooden reels, linked by a broken pencil. The green scarf is tied to a little hook on the axle.',
            ],
            [
              'The cart',
              'There is no room on it for a passenger. A line of fine silk runs up the wall of Darwin Den.',
            ],
          ],
          true,
        ],
        ['teak', 'Smell the clay', 'paw', 'Tuck’s familiar left paw. He was probably looking for the money too.'],
        [
          'lane',
          'Look for the wheels',
          'clip',
          'A big print with a tread and a heel. The signs of a man standing very still.',
        ],
      ],
      note: 'The green scarf was tied to a cart without a rider. A line of silk led up the wall.',
    }),
    found(
      'denSill',
      'Inspect the thread above the cart',
      'Pinch the silk',
      'spool',
      'The silk winds onto one spool while an empty spool turns the other way. The line runs to a hiding place in the guitar case.',
      [
        [
          'On the sill',
          'A silk line and its twin. One winds on as the other winds off. There’s a single dark hair caught between the turns.',
        ],
        ['You', 'I’d have put my teeth on it. Whoever runs this uses a bigger lever.'],
      ],
      { perch: true, high: 'White silk runs through a catch on the inner lip of the window.' },
    ),
    meet(
      'guitar',
      'Kite',
      'Look inside the guitar case',
      [
        'I’ll thank you to get out of my light. I’ve nearly got the lid off this thing.',
        ['You', 'The silk line leads straight to you.'],
        'When I came in it led to the guitar case. If we stay and I put one paw in it, I dare say it’ll lead to a paw print of mine as well.',
        'For the purposes of persuading Finch, would you mind backing away from the case with me?',
      ],
      'Kite wants a clean witness before anyone touches the cart.',
    ),
    either(
      meet(
        'den',
        'Finch',
        'Ask Finch to open the case',
        ['Kite is the fellow I distrust most who has never lied to me. I shall be delighted to open his box.'],
        'Finch opened the case in front of Kite.',
        { mark: 'caseWitness', value: 'finch' },
      ),
      meet(
        'gap',
        'Minnow',
        'Find a witness outside Darwin',
        [
          'No one who owns any of those tickets should be handling the thing. Including Kite. Give me a moment to wash my hands.',
        ],
        'Minnow opened the case with clean hands.',
        { mark: 'caseWitness', value: 'minnow' },
      ),
    ),
    found(
      'guitar',
      'Watch the case being opened',
      'Look over the rim',
      'spool',
      'The order for white tickets used a stamp made from a cast of Kite’s left paw. The mould came from the school’s admissions register.',
      (r) => [
        [
          r.d.caseWitness === 'finch' ? 'Finch' : 'Minnow',
          'Wax, pierced through the middle. There’s a cast of a rat’s paw on the end of the handle.',
        ],
        [
          'Kite',
          'I recognise it. I was missing a claw then. Look at the paper mould. The little places at the corners where the staples go through.',
        ],
        ['You', 'Somebody used a copy of the school register.'],
      ],
    ),
    bond(
      'admissions',
      'screens',
      'Kite',
      'Answer the Keeper',
      'I have the names of every student under lock and key. If someone can use this register to make a false signature…',
      [
        [
          'warn',
          'Tell the students before we touch it.',
          'An urgent meeting, then. I wish we didn’t have to do this during supper.',
        ],
        [
          'burn',
          'Destroy the moulds. The names can wait.',
          'You’re a year too late. I should have burned those papers myself the first time I caught Pip playing with them.',
        ],
        [
          'audit',
          'Find out how many copies there are first.',
          'And while we do, someone can keep making signatures. I hope you’re quick.',
        ],
      ],
      (r, c) =>
        c === 'warn'
          ? 'I wanted everyone whose signature could be copied to know.'
          : c === 'burn'
            ? 'We agreed to destroy the old moulds.'
            : 'We decided to find out who had made copies.',
    ),
  ),
  day(
    'The First Lie',
    null,
    meet(
      'studio',
      'Finch',
      'Convene in the studio by the gym',
      (r) => [
        'I need a professional favour. Find out whether the rat who teaches our children has ever told a lie.',
        ['You', 'There are cheaper ways of having a quarrel.'],
        'Kite made me an offer the night we started the bank. If I found him lying to a pupil I could take the school away from him. I had to put up the keys of the bank against it.',
        r.d.admissions === 'warn'
          ? 'He’s telling the pupils the register has been copied. Good. Perhaps he’ll tell them about our bargain.'
          : r.d.admissions === 'burn'
            ? 'The moulds are in the stove. I hope you examined the cast in the guitar case before they went in.'
            : 'You’ll want access to the cabinet if you’re counting copies. The key is hanging from the little window beside the gym.',
      ],
      'Finch staked the keys of the bank against the keys of the school. The test is a deliberate lie told to a pupil.',
    ),
    ...during(
      (r) => r.d.admissions === 'warn',
      meet(
        'chairs',
        'Gilly',
        'Sit with Gilly in the lecture room',
        [
          'He got up and said somebody had been copying our paws. Everyone started looking at their feet. Even me.',
          ['You', 'Did he tell you he was gambling with the school?'],
          'No. He said we could leave and never come back. Then he stood on his chair and shouted, “And I will miss you.” Why would anyone do that?',
        ],
        'Kite let the pupils choose whether to stay. He didn’t tell them the keys were at stake.',
      ),
      found(
        'lectern',
        'Take a copy of the announcement',
        'Lift the thin sheet',
        'note',
        'Kite’s announcement says the register never left the school. A pupil added “Ask at the gym.”',
        [
          [
            'The copy',
            '“I have never allowed the register to leave the school.” Underneath someone has doodled a barbell and written “Ask.”',
          ],
        ],
      ),
    ),
    ...during(
      (r) => r.d.admissions === 'burn',
      found(
        'hearth',
        'Look for the moulds at the fireside',
        'Sift the cold grate',
        'cloth',
        'The moulds are gone. The metal clips that held them are stamped with the maker’s mark of a printing press.',
        [
          [
            'Cold ash',
            'There’s no wax left. Twelve twisted little clips make it through the sieve, each stamped with a bar and two round discs.',
          ],
        ],
      ),
      meet(
        'study',
        'Minnow',
        'Ask Minnow about the clips',
        [
          'I use these in the surgery to hold a splint in place. Come from the same place as the annual report. There’s a small press at the back of the gym.',
          'Be careful. They often carry weights through there and tell you rather late you should get out of the way.',
        ],
        'The clips came from a small press in the gym, where the annual report is printed.',
      ),
    ),
    ...during(
      (r) => r.d.admissions === 'audit',
      found(
        'gymSill',
        'Look for a key on the east gym window',
        'Ease the key out',
        'key',
        'A little key once belonged to the pupils’ printer. A replacement was made a year ago.',
        [['Two tags', '“Pupils’ printing press.” “Please return both keys. We have already had to replace one.”']],
        { perch: true, high: 'The keys are on the ledge.' },
      ),
      found(
        'rack',
        'Open the drawer by the dumbbells',
        'Unroll the paper strip',
        'spool',
        'A roll of paper records one impression a week. The first week has a double mark.',
        [
          [
            'Twelve impressions',
            'One click a week. Two on the very first Wednesday. Someone folded a sheet and sent it under the plate twice.',
          ],
        ],
      ),
    ),
    found(
      'gym',
      'Look at the little printing press',
      'Lift the heavy lever',
      'balance',
      'Kite told his pupils the register had never left the school. Finch wants two exhibits that test that exact statement. The school ends at the studio wall.',
      [
        [
          'On the press',
          'Two leaves of paper, both bearing the impression of the first register. Someone has spread out the other records around the gym and studio.',
        ],
        [
          'Finch',
          'On the night it was signed, Kite told his pupils he had never let the original leave the school. I have that in his own words.',
        ],
        ['You', 'Does the gym count as school?'],
        [
          'Finch',
          'No. The school ends at the studio wall. Find me two exhibits which together put the original in this gym before he spoke. Mark each one after you’ve looked at it.',
        ],
      ],
    ),
    exhibit({
      title: 'Examine the records in the gym and studio',
      question:
        'Mark two exhibits that together put the original register in the gym before Kite spoke at eight. The studio counts as school.',
      clues: [
        [
          'gym',
          'printer’s log',
          'book',
          [
            [
              'The printer',
              '“First sheet. Studio. Seven. Creased at top. Second sheet. Gym. Quarter to eight. Folded at bottom.”',
            ],
          ],
          'The top crease went through in the studio at seven. The bottom fold went through in the gym at a quarter to eight.',
        ],
        [
          'rack',
          'hiring slip',
          'sealed',
          [['The desk', '“Printing press on hire to the school, from noon, for a period of two days.”']],
          'The school had hired the press for two days.',
        ],
        [
          'gymSill',
          'blue scrap',
          'cloth',
          [['The frame', 'A piece of blue paper torn off a concert program. It has a crease near the top.']],
          'A scrap from a program has a top crease.',
        ],
        [
          'studioSill',
          'binder’s bill',
          'note',
          [
            [
              'The bill',
              '“One original, folded at foot to fit in the green book. One copy, badly creased at head. No charge for the latter.”',
            ],
          ],
          'Only the original was folded at the bottom. The copy was creased at the top.',
        ],
        [
          'studio',
          'Kite’s note',
          'green',
          [['For the porter', '“At nine, please carry the original register to the night desk.”']],
          'Kite wanted the original sent to Registration an hour after he spoke.',
        ],
      ],
      judge: ['gallery', 'Finch', 'Meet Finch in the Eigenspace lobby'],
      accept: (a) => a.includes(0) && a.includes(3),
      decline: (a) =>
        a.includes(0)
          ? 'I know when and where. I still can’t tell which sheet went through where.'
          : a.includes(3)
            ? 'I can recognise the original. When do I know where it was?'
            : a.includes(4)
              ? 'Nine is after eight, and an instruction can go unheeded.'
              : 'I need a date, a place and a way to distinguish the original from a copy.',
      success: [
        'The bottom fold went through the gym press at a quarter to eight. It crossed the boundary before Kite ever spoke.',
        ['You', 'Did he know it had?'],
        'Damn. That would rather matter.',
      ],
      note: 'The original was in the gym before the speech. Nothing yet shows that Kite knew it had left.',
    }),
    meet(
      'eigen',
      'Kite',
      'Offer Kite the evidence',
      [
        'I knew. I took the register to the gym myself. I told the class that all their prints were safe at school. I lied.',
        ['You', 'You just lost the school.'],
        'I lost it once before. She gave it back.',
        'Let me tell you the terms she left out. You can examine the original agreement. Try behind the clock in Bayes House.',
      ],
      'Kite admitted telling the pupils a lie. He says he’s lost the school once before.',
    ),
  ),
  day(
    'A Consideration of One Button',
    null,
    found(
      'clock',
      'Look behind the Bayes clock',
      'Tug on the hanging cord',
      'pull',
      'Each partner forfeits something if they knowingly mislead a pupil. Responsibility passes to the first pupil to identify both breaches.',
      [
        [
          'The agreement',
          '“Kite pledges the key of the school. Finch pledges the key of the bank. A partner who knowingly misleads a pupil forfeits the key.”',
        ],
        [
          'The agreement',
          '“If both keys fall due, the first pupil to point out both offences shall hold the keys until the owners make good the harm.”',
        ],
        ['The agreement', '“For this service, a consideration of one button.”'],
        ['You', 'I’ve been offered half a feather to do worse.'],
      ],
    ),
    field(
      meet(
        'pantry',
        'Pip',
        'Ask Pip about the button in the pantry',
        [
          'It was a waistcoat button. Mother used it for the roof of a very small house. Kite kept coming to look up at the ceiling from underneath.',
          ['You', 'Did you ever collect a key?'],
          'Heavens, no. I was far too clever. I thought working out if he lied was the whole trick.',
        ],
        'Pip tried to enforce the promise before. She missed one of the offences.',
        { prop: 'book', label: 'Listen to Pip' },
      ),
      meet(
        'white',
        'Minnow',
        'Meet Minnow at the east window',
        [
          'Last time Finch simply took the key, carried it to class, changed the locks and gave the new key back. Cost him half a day off school.',
          'If you’re asking me what to do this time, ask someone who’s paying for it.',
        ],
        'Finch used her first victory to change the locks on the school.',
        { perch: true, high: 'A small pointed nose pokes over the sill.' },
      ),
      found(
        'baySill',
        'Read the rules pinned to the front window',
        'Turn over the notice',
        'note',
        'The charter defines a pupil as anyone who has sat for an admissions examination, even if they also teach.',
        [
          [
            'The charter',
            '“A pupil is any person who has sat for an admissions examination. Growing older shall not in itself excuse a pupil from the advantages of an education.”',
          ],
        ],
      ),
    ),
    trial(
      'stair',
      'Work out who is protected',
      'Compare the two documents',
      'Who could bring a claim about something Finch told you?',
      [
        [
          'No one. I’m investigating a claim.',
          'The exemption you’re counting on doesn’t appear anywhere in the charter.',
        ],
        [
          'I could. I sat the examination.',
          [['You', 'I even have a fairly good idea how many times I signed my name.']],
          true,
        ],
        ['Only the first person she taught.', 'The agreement says first to point out both offences.'],
      ],
      'I’m a pupil. Deliberately misleading me costs Finch the bank.',
      { prop: 'book' },
    ),
    meet(
      'terrace',
      'Finch',
      'Ask Finch to repeat her instructions',
      [
        'I told you exactly how it happened. Kite promised me the school if I caught him in a lie. I put up the bank against it.',
        ['You', 'You asked me to work for you. Did I have any stake in the outcome?'],
        'None whatsoever.',
        ['You', 'I have a button to collect.'],
      ],
      'Finch said I had no stake in the outcome. She had signed a promise to give the pupil both keys and a button.',
    ),
    bond(
      'keys',
      'terrace',
      'Finch',
      'Collect the button',
      'Would you care to do this in private?',
      [
        [
          'open',
          'At the board, with the class present.',
          'You do know they’ll hear what Kite did too? All right. It will save repeating myself.',
        ],
        [
          'private',
          'Here. Both keys, until the damage is put right.',
          'Here. I should like a receipt. Three people have sold that key in the last six years.',
        ],
        [
          'trust',
          'Hand them to Pip. She already did half the work.',
          'Pip has held an ambition to spring this trap for a very long time. I’ll enjoy seeing her face.',
        ],
      ],
      (r, c) =>
        c === 'open'
          ? 'I asked for both keys in front of the class.'
          : c === 'private'
            ? 'I took responsibility for both keys.'
            : 'I asked Pip to mind both keys.',
    ),
    found(
      'board',
      'Count the keys at the Aumann board',
      'Open the green purse',
      'key',
      'There are three keys in the fund. The third is a long, hollow tube, marked “For the animal who wins.”',
      (r) => [
        [
          r.d.keys === 'trust' ? 'Pip' : 'Finch',
          r.d.keys === 'open'
            ? 'Quiet at the back. We have a small problem with the arithmetic.'
            : r.d.keys === 'trust'
              ? 'I could go on being cross with them. I’m rather busy being pleased with you.'
              : 'There’s your receipt. And here’s the reason I wanted to do this in private.',
        ],
        [
          'Inside the purse',
          'The key to the school. The key to the bank. And a third key, hollow, the length of a sewing needle.',
        ],
        ['Inside the purse', '“For the animal who wins.”'],
      ],
    ),
  ),
  day(
    'The Winner’s Key',
    null,
    meet(
      'foyer',
      'Gilly',
      'Find the pupil with the string',
      (r) => [
        r.d.keys === 'open'
          ? 'I was sitting right at the front when Finch said she was sorry. It sounded like she’d caught her tail in something.'
          : r.d.keys === 'trust'
            ? 'Pip’s charging people to look at the keys. I paid her a joke.'
            : 'Kite said when I had a minute he had something very embarrassing to tell me. Is it about you?',
        ['You', 'Can I have that bit of string? I’d like to see where this hole goes.'],
        'It goes all the way through. Look, I’ve made you a necklace. And now when you lose it we’ll have to come and find you too.',
      ],
      'The third key is a hollow needle with a hole all the way through.',
    ),
    field(
      found(
        'bell',
        'Try the bell at Registration',
        'Fit the tube over the stem',
        'key',
        'The key fits a square spindle. The bell has a round one.',
        [
          [
            'The bell',
            'A rattling fit. The bell rings as usual. The inside of the tube is square, with marks at each corner.',
          ],
        ],
      ),
      found(
        'piano',
        'Check the piano’s square pegs',
        'Try the tuning pins',
        'key',
        'The tuning pins are too big. The hook for a smaller key has two hooks beside it, marked School and Bank.',
        [
          ['Under the lid', 'A set of tuning forks. Three empty hooks on the rail below. School. Bank. Clock.'],
          [
            'The piano',
            'The pins are all just too big for the key. A strand of green wool has caught on the third hook.',
          ],
        ],
      ),
      meet(
        'chalk',
        'Tuck',
        'Ask the pupil under the blackboard',
        [
          'I know what you’ve got. I know who made it too. I’ll swap you for a bit of chalk.',
          ['You', 'You’re sitting on a whole box.'],
          'I like to do business. If you put the paper down in the big room I can show you the maker’s mark.',
        ],
        'Tuck recognises the key. There’s a signature hidden in the pattern of the maker’s stamp.',
      ),
    ),
    meet(
      'hall',
      'Tuck',
      'Set up the impression in the hall',
      [
        'There’s a cat and a rat who make the locks. You can tell if they both like you. They do two of each print in every line, both ways.',
        ['You', 'Four of those would look exactly alike.'],
        'None of the rows are the same. None of the columns are the same either. I expect it’s a horrible job making sure.',
      ],
      'Every row and column has two of each paw. No two rows can match. No two columns can match.',
    ),
    counting({
      at: 'hallFloor',
      title: 'Complete the maker’s stamp on the paper',
      layout: ['c...', '.r..', 'c..c', '....'],
      rows: [2, 2, 2, 2],
      cols: [2, 2, 2, 2],
      rule: 'The makers never use the same row twice. They never use the same column twice either.',
      check: (grid, lines) => new Set(grid).size === 4 && new Set(lines.slice(4)).size === 4,
      record: 'impression',
      tail: 'Two lines are the same. The makers never repeat a row or a column.',
      success: [
        ['Tuck', 'Turn it over. I put the carbon on the other side.'],
        [
          'On the back',
          'A single monogram appears in the space between the paws. A black A with a miniature green N leaning on it.',
        ],
        ['You', 'What are their names?'],
        ['Tuck', 'Ash, of course. The other one’s a secret. May used to call them Ma and Pa Clock.'],
      ],
      note: 'The locksmiths’ mark is A and N. Ash and a rat worked together on the clocks.',
    }),
    found(
      'clock',
      'Wind the clock in Bayes House',
      'Wind the square spindle',
      'key',
      'A clockwork message in a child’s voice mentions a room for the winner above the rain.',
      [
        [
          'The clock',
          'Inside the case the spring takes up the slack with a long easy purr. A cylinder starts to turn.',
        ],
        [
          'A child’s voice',
          '“Speech test, take four. The winner gets the room above the rain. If you came alone I’m afraid you’ll have to stay here until the world ends.”',
        ],
        ['A little boy', '“You have to tell them why, May.”'],
        ['May', '“Well, they’ll work it out, Kit. They’re locked in a room with a clock.”'],
      ],
    ),
    signal(
      'clock',
      'Answer the children at the clock',
      'rat',
      'The recorded children were testing a speaking tube. A real child answered from far above Bayes House.',
      [
        [
          'The cylinder',
          'The spring continues its slow unwinding. There’s a second, smaller sound, coming back through the key.',
        ],
        ['A little voice', '“I can hear you down there. Please could somebody open the door?”'],
        ['You', 'Is that Kit?'],
        ['The clock', 'The cylinder stops. The breathing continues.'],
      ],
      { prop: 'key', inspect: 'Inside the spindle, a narrow brass reed. A high sound sets it trembling.' },
    ),
    meet(
      'lampRoom',
      'Sable',
      'Bring Sable to the clock',
      [
        'Leave the key in it. You were right to come and find me.',
        ['You', 'You recognise the voice?'],
        'It’s Tuck. I wish one of us had thought to ask how he knew what the makers put on their keys.',
        'His sister’s at the inn. Meet me there.',
      ],
      'Tuck was calling through the clock from a place over our heads. Gilly is at the inn.',
    ),
  ),
  day(
    'When You Hear Hooves',
    null,
    meet(
      'inn',
      'Gilly',
      'Catch up with Gilly at the inn',
      (r) => [
        r.d.tuckJob === 'child'
          ? 'You told him he could have the night off. Now I’m going to be very annoying until he does.'
          : r.d.tuckJob === 'stay'
            ? 'He came and sat beside me. Then he ran off to find out why he couldn’t hear the bell. I didn’t know I had to watch him too.'
            : 'He tapped back at me for ages. Then nothing. I’ve had someone listening at every end of the pipe.',
        ['You', 'I heard him at the clock.'],
        'I know. I heard him by the gazebo. And by the deck. And again by the little gate behind the grass.',
        'Someone showed him how to get at the top of the clock. I want to be very rude to that someone.',
      ],
      'Tuck’s voice came from places all round the courtyard. He can still call for help.',
    ),
    meet(
      'walk',
      'Minnow',
      'Find the doctor by the long walk',
      [
        'If he’s stuck in the speaking pipe, it’ll be on the outside. It’s too narrow inside, even for me.',
        ['You', 'Then why can we hear him everywhere?'],
        'Two things can sound like a frightened kitten. A frightened kitten, and a frightened cat looking for one.',
        'Give him a call as you go round the court. Try a voice he couldn’t copy. Put your ear right against the brass once you hear him.',
      ],
      'Call out around the court. A pipe can return my own call unchanged. Tuck can’t make every sound I can.',
    ),
    sounding({
      title: 'Call and listen around the courtyard',
      start: 'gazebo',
      range: 10.1,
      rule: 'Call out near the gazebo, the grass and the deck. Listen at a brass mouth when it answers close by. Some voices will be echoes of your own.',
      inspect:
        'The brass mouth is still. When I make a sound beside it I can feel it coming all the way up the sides.',
      sources: [
        [
          'fern',
          'echo',
          false,
          [
            [
              'In the fern',
              'A very familiar voice. You run your paw round the lip of the horn and the very same paw comes scratching back.',
            ],
          ],
        ],
        [
          'grass',
          'echo',
          false,
          [
            [
              'In the grass',
              'Every little breath comes back. You even hear that noise you’ve been making with your tongue since breakfast.',
            ],
          ],
        ],
        [
          'ivy',
          'kitten',
          true,
          [
            ['Behind the ivy', 'A paw claws at the wood. Five little taps and then a sixth, very faint.'],
            ['Tuck', '“Could you hold the door up? I have no idea at all why I’m doing this.”'],
            ['You', 'Will it stay if I push?'],
            ['Tuck', '“A little bit. Try the other side of the gutter.”'],
          ],
        ],
      ],
      note: 'I found Tuck above the ivy, where Darwin meets Eigenspace. His paw is caught behind a heavy rain door.',
    }),
    found(
      'gap',
      'Inspect the catch in the passage',
      'Look up into the downpipe',
      'brass',
      'The door lifts when a counterweight descends inside the drain. It’s been emptied. There are three marked basins.',
      [
        [
          'The brass plate',
          '“To balance the door, add seven measures. An eighth will lift the inspection ladder clear of its hook.”',
        ],
        [
          'Lower down',
          '“Keep water in the lower basin. To prevent siphoning, keep at least twice as much in the middle as in the top.”',
        ],
        ['You', 'I’m holding the door. What were you doing on that ladder?'],
        ['Tuck', '“I wanted to see what they kept in the top.”'],
        ['You', 'And?'],
        ['Tuck', '“Me.”'],
      ],
    ),
    arrange({
      title: 'Balance the rain door by Darwin',
      open: 'Seven measures in all. The upper basin drains unless the middle holds at least twice as much. Keep some in the lower one to hold down the ladder.',
      items: [
        ['ivy', 'Upper', ['empty', 'one', 'two', 'three'], 'measure', null, 'The upper tap in the ivy'],
        [
          'gap',
          'Middle',
          ['empty', 'one', 'two', 'three', 'four'],
          'measure',
          null,
          'The middle tap in the passage',
        ],
        ['studioSill', 'Lower', ['empty', 'one', 'two'], 'measure', null, 'The drain by the studio window'],
      ],
      end: ['stepsMeet', 'Listen for Tuck under the stairs', 'horn'],
      feedback: ([a, b, c]) => 'The three basins hold ' + (a + b + c) + ' measures.',
      works: ([a, b, c]) => a + b + c === 7 && b >= a * 2 && c > 0,
      fail: ([a, b, c]) =>
        !c
          ? 'You hear the first rung of the ladder rattle. The kitten goes very quiet.'
          : a + b + c > 7
            ? 'Too much. The ladder comes up and hits the stop.'
            : b < 2 * a
              ? 'Water gurgles out of the top basin. The door sinks again.'
              : 'The counterweight rises as far as your nose and stops. It’s still too light.',
      control: 'Hold up the door',
      note: 'I got Tuck out of the rain door. He was trying to go up to the roof to work a shift that should have been covered.',
      success: [
        [
          'The door',
          'The catch comes away. Tuck lands lightly on your head, climbs down your face and sits between your feet.',
        ],
        [
          'Tuck',
          'Minnow’s going to tell me I should never have gone up to do my shift. I knew that before I went.',
        ],
      ],
    }),
    meet(
      'stairs',
      'Tuck',
      'Check on Tuck at the stairs',
      (r) => [
        r.d.tuckJob === 'child'
          ? 'I did tell them I’d been given the night off. They said certainly. Then they sent a bill for my sister’s supper.'
          : 'I wanted to get it done early. I’d promised you I’d be with Gilly for the night. They said if I missed my shift they’d send me a bill for her supper.',
        ['You', 'Who said?'],
        'The person who gives out the money. There’s a little tin on top of the clock. When it’s empty we have to go up on the roof.',
        'You don’t have to worry. I’m going straight to sleep after I’ve done the rest of it.',
      ],
      'When the tin on the clock runs out, someone sends the children up to the roof to work for their meals.',
    ),
    bond(
      'replacement',
      'stepsMeet',
      'Sable',
      'Choose who will take the watch',
      'I’ll take him home. Who’s going up in his place?',
      [
        [
          'self',
          'Put me down for the whole shift.',
          'I ought to have expected that. If the rain starts, get inside. There are parts of that roof I wouldn’t climb dry.',
        ],
        [
          'split',
          'We could split it. Ask the other adults too.',
          'We could. It means telling them how long it’s been going on and how little we knew. I’ll start.',
        ],
        [
          'refuse',
          'Nobody. Send the bill to the school.',
          'Then you’ll need to get both families paid by six. I’ll tell them they’re free for the evening.',
        ],
      ],
      (r, c) =>
        c === 'self'
          ? 'I took Tuck’s roof shift.'
          : c === 'split'
            ? 'Sable is organising a relief watch for Tuck.'
            : 'I refused to let the children cover the roof until the school paid for their meals.',
    ),
    meet(
      'cushion',
      'Family',
      'Stay for the end of the argument',
      (r) => [
        ['Minnow', 'If I ever catch you up there again I will have you removed with a VERY BIG SPOON.'],
        ['Tuck', 'All right.'],
        [
          'Gilly',
          'He’s got both feet in the water bowl because he thinks you’ll have to wash them if you want him in bed.',
        ],
        ['Minnow', 'I know.'],
        [
          'Tuck',
          r.d.tuckJob === 'child'
            ? 'You kept your promise.'
            : 'Will you come and see us again in the morning? I’m much better company when I’ve had breakfast.',
        ],
        ['Gilly', 'He’s gone to sleep. Now I’m going to ask you something very expensive.'],
      ],
      'Tuck has the night off at last. The tin for supper is still empty.',
      { who: 'Minnow', label: 'Sit with the family', mark: 'offDuty' },
    ),
  ),
  day(
    'Other People’s Money',
    null,
    meet(
      'cushion',
      'Gilly',
      'Hear Gilly’s proposal',
      [
        'I want to buy a week. It costs two mana if the person thinks you’ve got them. Lots more if they think you haven’t.',
        ['You', 'A week of what?'],
        'Supper. For me and Tuck. I sold the tickets so we could stay down here a whole week. Then I saw how much we’d lost.',
        'I don’t want you to give me the two. Please. I know another place where the tickets are wrong. Will you help me show Finch?',
      ],
      'Gilly wants to win back enough to pay for a week of suppers for both kittens. Two mana.',
    ),
    meet(
      'lamp',
      'Finch',
      'Check the arithmetic with Finch',
      (r) => [
        r.d.replacement === 'refuse'
          ? 'Your bill for two has arrived at the school. As your former banker I should advise you the school is as poor as my bank.'
          : r.d.replacement === 'self'
            ? 'You’re taking the shift? A week of that and you’ll have the ears of a bat and the feet of a duck.'
            : 'I can take a watch. If I still have an employer by then I’ll ask permission.',
        'When the old tickets are paid we’ll be three short in rain or have one left if it stays dry. Add two for supper. How much do we need to make?',
        ['You', 'Five clear if it rains. One if it doesn’t.'],
        'Let’s hope the rest of your career is as straightforward as that little sum.',
      ],
      'The old tickets leave us three short in rain or one ahead in dry weather. The children need two on top of that.',
    ),
    field(
      found(
        'bench',
        'Find the sellers’ float in the garden',
        'Count the notches',
        'green',
        'A drawing account from the school will lend us up to 24 counters until the result.',
        [
          [
            'The float',
            'Twenty-four brass counters in a cigar box. The inscription inside the lid says “School expedition fund. For lessons that require a journey.”',
          ],
          ['Finch', 'We took the children to see the ocean with this. It will need to be put back before Friday.'],
        ],
      ),
      found(
        'trough',
        'Read the forecast at the garden spout',
        'Read the three flags',
        'cloth',
        'There are three outcomes at six. Rain, dry with the west flag up, dry with the east flag up. One flag is always up.',
        [
          [
            'The forecast',
            '“Rain wins if a drop reaches the cup at six. Otherwise the flag decides. The vane can catch in one of two positions, east or west.”',
          ],
          ['In pencil', '“The fourth kind of ticket pays in rain and also if the dry flag says east.”'],
        ],
      ),
      meet(
        'hedge',
        'Gilly',
        'Follow Gilly along the hedge',
        [
          'There they are. Four boxes between the lamp and the gate by Darwin. The sellers are out, so we can think about it before we give them the money.',
          ['You', 'Is it just me or do these all look a little like the school’s money box?'],
          'I thought that was what a money box looked like.',
        ],
        'Four different kinds of ticket are for sale at the western end of the garden.',
      ),
    ),
    trade({
      title: 'Put together an order in the garden',
      outcomes: ['rain', 'west', 'east'],
      offers: [
        ['lamp', 'Rain', 2, [7, 0, 0], 4, 'Tally rain by the lamp'],
        ['hedge', 'West', 4, [0, 13, 0], 4, 'Tally west at the hedge'],
        ['bench', 'East', 5, [0, 0, 19], 4, 'Tally east at the bench'],
        ['trough', 'Both', 3, [4, 0, 6], 3, 'Check the double ticket by the spout'],
      ],
      desk: ['ivy', 'See Gilly under the ivy', 'Compare totals', 'Gilly', 'Gilly'],
      rule: 'Spend up to 24. We need a profit of 5 in rain and at least 1 in both kinds of dry weather. Only one result counts.',
      works: (b) => b.spent <= 24 && b.margin[0] >= 5 && b.margin[1] >= 1 && b.margin[2] >= 1,
      fail: (b) =>
        b.spent > 24
          ? 'I’ll ask them about a loan as soon as we can pay this one.'
          : b.margin[0] < 5
            ? 'How do we cover the old tickets and our suppers if the first drop falls?'
            : b.margin[1] < 1
              ? 'What if the west flag sticks? It did last time.'
              : 'We’d be short if the east flag was up. It hasn’t done that in a while.',
      success: ({ paid }) => [
        'Twenty-four out. We get ' +
          paid[0] +
          ' or ' +
          paid[1] +
          ' or ' +
          paid[2] +
          ' back! Even if the east flag comes up we can eat.',
        ['You', 'Who runs this shop?'],
        'I asked. They said it’s paid by all the people who haven’t come yet.',
      ],
      note: 'The four counters would pay us enough for a week. Their owner is called the Future Guests Fund.',
      record: 'secondBook',
    }),
    meet(
      'stairs',
      'Finch',
      'Find out who owns the four stalls',
      [
        'The Future Guests Fund. Its members are every animal who comes to stay here after today. I imagine you can see why none of them has made a complaint.',
        ['You', 'Someone knew we’d have to do this. They’re making one set of children steal from the next.'],
        'Or showing us the hole before someone else uses it. There’s time to do either.',
        ['Gilly', 'Please. He’s asleep. I can’t go and get him up again.'],
      ],
      'Future guests stand behind the four stalls. There’s no one here who can speak for them.',
    ),
    bond(
      'bookOrder',
      'stairs',
      'Finch',
      'Answer Gilly before six',
      'Shall we actually place the order?',
      [
        [
          'execute',
          'Place it. We’ll owe them whatever we win.',
          'A debt without a creditor. I’ll put both our names on it. I think I can guess who’ll come to collect.',
        ],
        [
          'guarantee',
          'I’ll guarantee the difference. Up to 5 of my mana.',
          'I’ll hold five now and give back what’s left after we count everything. Gilly, put those tickets away. Nothing terrible has happened yet.',
          (r) => r.ctx.cash >= 5,
        ],
        [
          'appeal',
          'Give the children the expedition money. Call a vote.',
          'We’ll have to tell them what the expedition was for. I shall enjoy watching Kite explain it.',
        ],
      ],
      (r, c) =>
        c === 'execute'
          ? 'We placed the order. I owe the winnings to the Future Guests Fund.'
          : c === 'guarantee'
            ? 'I promised up to five of my own mana to cover both families.'
            : 'I asked the class to give up part of its journey to the sea.',
      {
        doneWith: (r) => {
          if (r.d.bookOrder === 'guarantee' && r.ctx.spend(5)) r.d.advance = 5;
        },
      },
    ),
  ),
  day(
    'The Weather at Six',
    null,
    meet(
      'stairs',
      'Finch',
      'Ask Finch when to settle',
      (r) => [
        r.d.bookOrder === 'guarantee'
          ? 'Your five mana are here. I wonder if you know how effective an argument that is.'
          : r.d.bookOrder === 'appeal'
            ? 'The expedition committee is sitting in emergency session. A motion to leave Kite at home to save money carried unanimously.'
            : 'I’ve entered the order. Up to eight mana of people we’ve never met. It might do us good to learn their names.',
        'The newspaper says it will be fine until Thursday. Kit Alder has staked his lunch on rain. He never eats breakfast before a day on the roof.',
        ['You', 'Doesn’t anyone ever look at the sky?'],
        'In my experience the sky is seldom a party to these arrangements.',
      ],
      'Kit expects the cup to record rain despite a clear sky. The drop will be counted at six.',
    ),
    field(
      found(
        'gazebo',
        'Study the receiver at the gazebo',
        'Inspect the rain glass',
        'measure',
        'The receiver is under the roof. A pipe runs into the glass. Its little overflow watcher tips on the first extra drop.',
        [
          [
            'The cup',
            'The instrument is on the dry side of the curtain. No direct rain could fall here. A green pipe rises over the roof towards Darwin.',
          ],
          ['The cup', '“Last calibrated by Kit Alder. A drop from the little brass tap shall constitute rain.”'],
        ],
        { indicator: () => ({ running: false, level: 0 }) },
      ),
      found(
        'plant',
        'Read the blue branch below the balcony',
        'Look behind the clay pot',
        'measure',
        (r) =>
          'The blue branch has ' + blue(r) + ' measures. The clock dumps both branches into a common tank at six.',
        (r) => [
          ['Blue paint', 'A note inside the glass lid. “Six o’clock. Empty both arms into the same tank.”'],
          ['The blue branch', 'There are ' + blue(r) + ' measures of water in this one.'],
        ],
        { indicator: high },
      ),
      found(
        'cushion',
        'Check the red branch near the cushions',
        'Lift the red cover',
        'measure',
        (r) =>
          'The red branch has ' + red(r) + ' measures. Only the overflow of the common tank goes to the glass.',
        (r) => [
          [
            'The red branch',
            'The pointer reads ' + red(r) + '. The little pipe is wet right up to the brass plug.',
          ],
          ['Under the cover', '“Do not connect to supply. Use overflow only.”'],
        ],
        { indicator: low },
      ),
      found(
        'balcony',
        'Read the figures over the stairs',
        'Look into the tank',
        'balance',
        (r) =>
          'The empty tank holds exactly five full measures. The wind flag is stuck facing ' +
          (westerly(r) ? 'west.' : 'east.'),
        (r) => [
          [
            'Upper tank',
            'Empty. A line scored under the overflow reads “Five measures to here, one drop more and you’ll know all about it.”',
          ],
          [
            'The flag',
            'A wisp of green cloth has caught in the vane. It can only point ' + (westerly(r) ? 'west.' : 'east.'),
          ],
        ],
      ),
    ),
    wager(
      'stepsMeet',
      'Sable',
      'Make a forecast with Sable',
      'They’ll count a single drop from the tap as rain. If you and Kit were betting against one another, which side would you want?',
      ['Rain. The cup gets a drop.', 'Dry. The cup stays empty.'],
      {
        text: [
          'Your ears are better than mine. I heard the chimes start a minute ago. That was the quarter. The next one counts.',
        ],
        note: (_r, c) => (c === '0' ? 'I forecast a drop at six.' : 'I expected the brass cup to stay dry.'),
      },
    ),
    found(
      'gazebo',
      'Listen for six at the gazebo',
      'Watch the brass tap',
      'measure',
      (r) =>
        rain(r)
          ? 'The overflow ran at six. The bank has to pay on the red tickets, even under a clear sky.'
          : 'All the water stayed in the tank. The bank pays out dry ' + (westerly(r) ? 'west.' : 'east.'),
      (r) => [
        ['The clock', 'A single stroke, followed by five more. A soft rush of water in the roof.'],
        [
          'The glass',
          rain(r)
            ? 'A bright bead forms at the very tip of the tap. Your whiskers part as it falls.'
            : 'The brass trembles. The cup stays empty. Up on the balcony the little ' +
              (westerly(r) ? 'west' : 'east') +
              ' flag opens its eye.',
        ],
        [
          'Finch',
          rain(r)
            ? 'Rain it is. Anyone seen my umbrella?'
            : 'Dry. Count it twice. I’ll be outside with the children.',
        ],
      ],
      {
        settle: (r) => Number(!rain(r)),
        indicator: (r) => ({ level: rain(r) ? Math.max(1, high(r) + low(r) - 5) : 0, running: rain(r) }),
      },
    ),
    meet(
      'grass',
      'Finch',
      'Account for the supper money',
      (r) => [
        r.d.bookOrder === 'guarantee'
          ? rain(r)
            ? 'That took all five. I’ve written down why.'
            : 'That cost you one. Four back. Will you look at the signatures on both the receipts?'
          : r.d.bookOrder === 'execute'
            ? 'Our new tickets came good. We owe the Future Guests Fund ' +
              [8, 2, 1][ticket(r)] +
              '. Here are both receipts.'
            : 'The school voted to send the money. ' +
              (rain(r) ? 'Five fewer places on the bus.' : 'One less on the bus.') +
              ' Read the receipt, will you?',
        [
          'The receipt',
          'Two weeks’ rent on the room behind the shutter. One week of suppers for two children. All paid.',
        ],
        ['You', 'Two weeks? We only won one at supper.'],
        'The other was paid ten minutes ago by the owner of the Future Guests Fund. I didn’t look at the name until I’d stamped it.',
      ],
      (r) =>
        (r.d.advance
          ? 'The guarantee cost ' + bill(r) + ' of my mana. '
          : r.d.bookOrder === 'execute'
            ? 'We owe the Future Guests Fund ' + [8, 2, 1][ticket(r)] + '. '
            : 'The pupils paid from their expedition money. ') +
        'Someone has quietly paid another week of rent on the little room.',
      {
        doneWith: (r) => {
          r.d.weatherAtSix = ticket(r);
          if (r.d.bookOrder === 'execute') r.d.futureDebt = [8, 2, 1][ticket(r)];
          if (r.d.advance === 5 && r.d.change === undefined) {
            r.d.change = 5 - bill(r);
            if (r.d.change) r.ctx.earn(r.d.change);
          }
        },
      },
    ),
    found(
      'ivy',
      'Look at the signature in the ivy',
      'Unfold the counterfoil',
      'sealed',
      'The extra payment came from someone using May’s childhood name for the first rat to live in the wall. Mouse House.',
      [
        [
          'The counterfoil',
          'In place of a signature, a drawing of a tiny house with a waistcoat button for a roof.',
        ],
        [
          'Finch',
          'Mouse House. Haven’t seen that name on a bill since the night we took a certain gentleman to the inn in a basket.',
        ],
        ['You', '“We?”'],
        ['Finch', 'Ah.'],
      ],
    ),
  ),
  day(
    'In the Care of Two Children',
    3,
    meet(
      'ivy',
      'Finch',
      'Stay with Finch under the ivy',
      [
        'Yes, I helped put him in the basket. Before you tell his daughter, I want you to have a look at something. Take the back way in through Registration.',
        ['You', 'Once you’ve had time to arrange things?'],
        'I’ve had ten years to arrange things. If I were half as good at it as you think I am, you’d be halfway up a tree with a nice fish by now.',
        ['You', 'You could still try that.'],
      ],
      'Finch helped put Ash in the basket. She sent me to the back window of Registration.',
    ),
    hop(
      'rose',
      'Get inside through the Registration window',
      'A piece of the old basket is still wedged under a catch at the inn.',
      [
        [
          'On the way in',
          'A long splinter catches in your fur. It smells of lavender and something bitter. Two ends woven round each other.',
        ],
        ['Finch', 'Leave that in. You’ll want to compare it.'],
      ],
      -1,
      { inspect: 'The window faces the drive. From outside there’s room to jump right over the broken catch.' },
    ),
    field(
      found(
        'desk',
        'Search the floor under the counter',
        'Smell the frayed blanket',
        'cloth',
        'Finch lined the basket with a clean blanket over bitter medicine. A grey kitten’s collar was sewn into the edge.',
        [
          [
            'The blanket',
            'Lavender, bitter drops. A very small collar of the same grey wool has been sewn into the binding. A twist of fur, still caught in the buckle.',
          ],
          ['Finch', 'She used to chew the ends off things. We put it in so he’d have something of hers.'],
        ],
      ),
      found(
        'bell',
        'Check the book under the brass bell',
        'Look up the date of departure',
        'book',
        'A single animal was discharged into the care of May and Kit Alder. May had to sign with both hands.',
        [
          [
            'At Registration',
            '“Placed in the care of the Alder children.” A picture of a black cat. Someone has added the two front paws with a pin.',
          ],
          ['Finch', 'It took all of her to hold the pen. She hated that. She wanted to be the grown-up for him.'],
        ],
      ),
      found(
        'reception',
        'Compare the end of the splinter',
        'Fit it back into the weave',
        'spool',
        'The splinter came from the inside. The cat was trying to open the basket once he reached the inn.',
        [
          [
            'Under a chair',
            'The green splinter fits in the weave of a piece that’s been cut away. The strands splay outwards. Scratches in the paint on the inside.',
          ],
          ['You', 'He was trying to get out.'],
        ],
      ),
    ),
    meet(
      'inn',
      'Finch',
      'Take the blanket out into the air',
      [
        'If he’d been a stray they’d have sent him away from the children. If we’d called him theirs at the start, they’d have taken him straight home.',
        'He needed a doctor. The nearest one who’d see an animal that couldn’t pay was the one who came with the van.',
        ['You', 'So you had the people with the nets catch him first.'],
        'Then Kit said he could prove Ash belonged to them. He made them call the doctor back.',
      ],
      'Ash needed treatment. The children claimed him when the contractor’s doctor had seen him.',
    ),
    bond(
      'lastWord',
      'inn',
      'Finch',
      'Ask about the day of the basket',
      'One more question. Then I have to see her.',
      [
        [
          'sick',
          'What was wrong with him?',
          [
            'A little cut on the paw that wouldn’t heal. On the third morning he couldn’t stand. On the fourth he asked me if I thought Sable was going to be all right.',
            'I know how much better the story would be if it were poison. He stepped on a tack.',
          ],
        ],
        [
          'silence',
          'Why did you let her wait ten years?',
          [
            'I promised him I wouldn’t tell her unless she asked. For the first year she didn’t even know my name. After that, I managed very successfully to be elsewhere.',
            'I should like to apologise to her with nobody watching.',
          ],
        ],
        [
          'proof',
          'How did Kit prove it?',
          [
            'He told them which trick the cat would do. He had a letter in an envelope in his pocket. He’d written it before they caught Ash.',
            'When he opened it they let him take the animal straight home.',
          ],
        ],
      ],
      (r, c) =>
        c === 'sick'
          ? 'Ash stepped on a tack. By the third morning he couldn’t stand.'
          : c === 'silence'
            ? 'Finch promised to stay silent unless Sable asked her.'
            : 'Kit proved something about Ash with a letter in a sealed envelope.',
    ),
    ...during(
      (r) => r.d.film === 'keep',
      found(
        'study',
        'Take the film to the reading lamp',
        'Enlarge the old photograph',
        'camera',
        'Under the black paw is a drawing of a window that opens upwards. The paw has a scar between the toes.',
        [
          [
            'The glass',
            'A small white line of hairless skin divides two toes. The space under the paw comes into focus. A crayon window hinged at the top.',
          ],
          ['You', 'There’s someone watching that window. Look at the reflection.'],
        ],
      ),
      meet(
        'hearth',
        'Sable',
        'Let Sable see the reflection',
        [
          'That’s him. He’s old.',
          ['You', 'How old?'],
          'The ends of his whiskers. He used to dye them black when the tips went white. I remember him licking the taste off again.',
          'He’s older in that photograph than the day they took him. Much older.',
        ],
        'Sable recognises her father. His whiskers have gone white since the day they took him away.',
      ),
    ),
    ...during(
      (r) => r.d.film === 'cut',
      found(
        'study',
        'Examine the half picture under the lamp',
        'Tilt the negative',
        'camera',
        'A black paw was on the shutter release. The ear in the photograph belonged to someone taking their own picture.',
        [
          [
            'The negative',
            'The tip of a white ear. A fine line of light running under the book. When you turn it sideways, there’s a paw reflected in the lens, pulling the line.',
          ],
        ],
      ),
      meet(
        'hearth',
        'Sable',
        'Tell Sable who took the picture',
        [
          'He took that picture himself? Oh, you vain, wonderful…',
          ['You', 'Why?'],
          'He was always asking me how I knew I’d been born grey. He said the first thing to do when you had a bit of good luck was to leave some evidence for your children.',
        ],
        'Sable thinks Ash deliberately left her a picture.',
      ),
    ),
    ...during(
      (r) => r.d.film === 'ruin',
      found(
        'study',
        'Inspect the brass tube by the reading lamp',
        'Warm the brass',
        'camera',
        'The film is gone. Under the brass cap a curl of paper has been hidden for a long time. There’s a price in green ink.',
        [
          [
            'The tube',
            'A small square of paper swells out of a seam in the cap. “One portrait, ten years on. Payment received in advance.”',
          ],
        ],
      ),
      meet(
        'hearth',
        'Sable',
        'Show Sable the receipt',
        [
          'We could have had a picture of him. As he is now.',
          ['You', 'I’m sorry.'],
          'I helped. I even held the cap for you. I would like very much to be cross about it and then I would like some company.',
          'Give me about three minutes.',
        ],
        'We lost a chance to see Ash ten years older. Sable asked me to stay.',
      ),
    ),
    either(
      meet(
        'hearth',
        'Sable',
        'Keep Sable company',
        (r) => [
          r.d.sat
            ? 'You’re going to wear a little hole in the world sitting next to me.'
            : 'When I’m with you I forget to be polite. It’s a great relief.',
          [
            'By the fire',
            'For a time you both watch a thin cobweb stir in the draught. On the third swing she puts her chin on your back.',
          ],
          'I’m ready. Find Finch for me, will you?',
        ],
        'I stayed with Sable while she decided what to ask Finch.',
        { mark: 'stayed', label: 'Sit beside Sable' },
      ),
      found(
        'hot',
        'Give her some space by the fire',
        'Watch the window for her',
        'ribbon',
        'From the window I saw a porter signal someone high above the ironwork.',
        [
          [
            'The garden',
            'Outside, the woman from the inn shades her eyes and lifts a hand. High up by the roof of Darwin something silver lifts in reply.',
          ],
          ['Sable', 'Thank you. I’d like to speak to Finch now.'],
        ],
        { mark: 'watchRoof' },
      ),
    ),
    meet(
      'studySill',
      'Finch',
      'Leave Finch and Sable by the fire',
      [
        'I want to tell her something before you let her ask me anything.',
        ['Sable', 'I do have a question.'],
        [
          'By the window',
          'Finch leans down from the open frame. Sable stands on her hind legs so you won’t hear the answer.',
        ],
        ['Sable', 'Did he ask for me?'],
      ],
      'Sable asked about her father. I let her have the answer to herself.',
    ),
  ),
  day(
    'The End of the World',
    null,
    meet(
      'lumen',
      'Lumen',
      'Call on Lumen at the gazebo',
      [
        'I’ve just had an answer to a question I asked when I was mostly stomach. The moon has no smell at all.',
        ['You', 'Did you go there?'],
        'Certainly not. How much credit do you think a moth gets at the bank?',
        'I let a little silver thing go up above the white stairs. It came down with half the answer to a question of yours too.',
      ],
      'Lumen sends things up over the white stairs. Something has come back.',
    ),
    found(
      'stairs',
      'Look for the silver thing by the stairs',
      'Pull the loose silk',
      'feather',
      'A down feather dipped in silver paint carries a drawing of two hands and the words “Until the world ends.”',
      (r) => [
        [
          'The feather',
          'The words “Until the world ends.” Underneath, two paws in a circle. One big, one small. A neat little hole in the point of each claw.',
        ],
        [
          'You',
          r.d.credit === 'may'
            ? 'I know the turn on that last letter. It’s in the book where May took the credit for the first experiment.'
            : 'That’s May’s writing. Those are the words the little girl used on the clock.',
        ],
      ],
    ),
    meet(
      'balcony',
      'Kite',
      'Take the feather up the white stairs',
      (r) => [
        'Before you fall in love with a very clever idea, take a look at this.',
        ['You', 'A dial. No numbers.'],
        'There used to be a globe painted on it. The people who ran the inn set their clocks by ours.',
        r.d.showPrint === 'hide'
          ? 'And if you’re going to hide a letter behind a notice, try a notice people don’t like to steal.'
          : r.d.showPrint === 'tell'
            ? 'I’ve had time to think about those two prints you showed me.'
            : 'Next time, use a wrapper that doesn’t smell of mustard.',
        'There are older ways to get a paw into two places at once.',
      ],
      'The world on the clock is a painted globe. Two hands held the safety catch shut.',
    ),
    field(
      found(
        'balconyRat',
        'Read the little hand on the balcony',
        'Read the inner ring',
        'silver',
        'The small hand turns at every sound and makes a full circuit in four. A squeak turns it a quarter to the right. A meow turns it a quarter left.',
        [
          [
            'The small hand',
            '“Four steps round. Squeak for a quarter turn clockwise. Meow the other way.” The hand points east.',
          ],
        ],
        { form: 'rat', height: 0.37 },
      ),
      found(
        'balcony',
        'Read the long hand on the balcony',
        'Read the outer ring',
        'brass',
        'From north the large hand advances a quarter clockwise with every meow. It ignores squeaks.',
        [
          [
            'The large hand',
            '“Four steps round. Meow for a quarter turn clockwise.” The hand points north. An old red line at the bottom for both hands.',
          ],
        ],
        { form: 'cat', height: 0.37 },
      ),
    ),
    meet(
      'balcony',
      'Kite',
      'Look for the end of the world',
      [
        'Both hands have to point south on the fifth sound. Only the right sort of ear hears a sound. Call to it up close.',
        ['You', 'Did you practise this?'],
        'Ash and I could do it together. The release is fussy. A voice has to rest for at least one call after you’ve used it.',
        ['You', 'You always went first.'],
        'How on earth… oh. Yes.',
      ],
      'Five alternating calls. Start with the large hand at north and the small at east. Land both on south.',
    ),
    pattern({
      title: 'Turn the hands on the balcony',
      items: [
        ['balcony', 'Inspect the large ear', 'horn', 'cat', 'The larger ear is tuned for a meow.'],
        ['balconyRat', 'Inspect the small ear', 'horn', 'rat', 'The smaller ear is tuned for a squeak.'],
      ],
      score: '10101',
      rule: 'Five calls, none alike in a row. A meow at brass advances the north hand clockwise and the east hand backwards. A squeak at silver advances the east hand clockwise. Both turn in quarters. Both must end south.',
      lead: (calls) => {
        // The dial shows what was played, including mistaken moves.
        const meows = calls.split('0').length - 1;
        const points = ['north', 'east', 'south', 'west'];
        const large = points[meows % 4];
        const small = points[(1 + calls.length - 2 * meows + 8) % 4];
        return large[0].toUpperCase() + large.slice(1) + ' and ' + small;
      },
      miss: 'The wheel turns back to the starting marks.',
      success: [
        [
          'The clock',
          'The two hands coincide. A circle of paint and wood turns under your paws, exposing a hole about the size of a rat. The catch on the service stair drops.',
        ],
        [
          'A woman’s voice',
          '“Oh, well done. That stopped being any fun at all when Ash learnt to do it on his own.”',
        ],
      ],
      note: 'Ash learnt to open the clock alone. He could make both calls.',
    }),
    found(
      'balconyRat',
      'Find the owner of the voice',
      'Look inside the old dial',
      'horn',
      'The woman in the clock calls herself Nettle. She taught Ash to do what I can do.',
      (r) => [
        ['You', 'You can come out. We won the case. Your rent is paid up.'],
        [
          'The voice',
          r.d.fourth === 'yes'
            ? 'One day I shall return the favour by having your house very carefully taken to bits.'
            : r.d.fourth === 'no'
              ? 'You were the one who left the shutter alone. I’m grateful.'
              : 'You asked me very politely if I wanted company. I very rudely didn’t answer.',
        ],
        [
          'Nettle',
          'I used to keep school up above the rain. I taught a cat to do a most unlikely thing. Then I made the mistake of telling him what to do with it.',
        ],
        ['You', 'You taught him to change.'],
        ['Nettle', 'What I should have taught him is how to change back.'],
      ],
    ),
    bond(
      'apprentice',
      'balcony',
      'Kite',
      'Answer the invitation',
      'She’s unlatched the little stair. Do you know what you want to ask her?',
      [
        [
          'ash',
          'What did she do to Ash?',
          'An excellent question. If she gives you a straight answer I shall eat the cap on that clock.',
        ],
        ['me', 'What am I?', 'Whatever she tells you, I knew you before I knew the answer. Bear that in mind.'],
        [
          'cost',
          'What is she trying to get me to do?',
          'Ask her what she’s prepared to lose. That one works for me when all the others fail.',
        ],
      ],
      (r, c) =>
        c === 'ash'
          ? 'I’m going up to ask about Ash.'
          : c === 'me'
            ? 'I want to know what happened to me.'
            : 'I want to know what Nettle expects in return.',
    ),
  ),
];

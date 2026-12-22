// The journal contains the open question and the last things the
// animal actually found. Its location is a district, not a solution.
export const acts = [
  'Two Tickets',
  'The Working Model',
  'Paper Aeroplanes',
  'Private Weather',
  'Four Turns of the Key',
  'Nobody Underneath',
];
const pages = [];
export const beats = [];
export const ids = {};
function chapter(act, title, steps) {
  const id = pages.length;
  pages.push(title);
  for (const [key, goal, place, note] of steps) {
    ids[key] = beats.length;
    beats.push({ act: act - 1, chapter: id, title, key, goal, place, note });
  }
}

chapter(1, 'A Seat by the Window', [
  ['penny', 'Who wanted two tickets?', 'depot'],
  [
    'tickets',
    'Look at Penny’s tickets',
    'depot',
    'Both seats are for a journey on the orange car. Both tickets have been punched before.',
  ],
  [
    'cab',
    'Look for the driver on car seven',
    'car',
    'The driving seat is on the roof. The passenger seats are empty.',
  ],
  ['board', 'Give Penny a ride', 'car'],
]);
chapter(1, 'The Fine Print', [
  [
    'library',
    'Stop the car at the Library',
    'library',
    'I can lean into a fork before we reach it. The brass arrows show which way we’ll turn.',
  ],
  [
    'ledger',
    'Find the rules in the street outside the Library',
    'library',
    'The prize machine must carry its maker and one guest. No animal may push the car.',
  ],
  ['claim', 'Ask Penny about the prize', 'library', 'The Automatic won last year. Trestle was one of its makers.'],
  [
    'axle',
    'Find out what turns the wheels',
    'car',
    'A leather belt runs along the underside of the rail. It’s warm.',
  ],
]);
chapter(1, 'Number Seven', [
  [
    'bevel',
    'Meet the inventor at Bevel Works',
    'works',
    'Bevel says she never touches the car. She listens for a whistle under the floor.',
  ],
  ['slot', 'Where does the driving belt go?', 'works'],
  [
    'inside',
    'Follow the belt into the works',
    'works',
    'The letterbox has no bottom. Behind it a strip of leather is moving.',
  ],
  ['kin', 'Meet the second inventor', 'under'],
]);
chapter(1, 'The Turning Room', [
  ['startBelt', 'Make the leather bite the flywheel', 'under', 'The drum needs weight to get it turning.'],
  ['belt', 'Run the belt toward the cogs', 'under', 'Once the belt is moving, a cat is too heavy for it.'],
  ['lunch', 'Whose lunch is going cold?', 'under'],
  [
    'promise',
    'Hear Trestle out',
    'under',
    'Every trip Penny makes is driven by her father. He has never seen the fair.',
  ],
]);
chapter(1, 'The Other Ticket', [
  ['back', 'Find Penny behind the works', 'works'],
  [
    'word',
    'Give her an answer',
    'works',
    'I’ve agreed to find a way for the two of them to take a real ride together.',
  ],
]);

chapter(2, 'The Word on the Box', [
  ['maker', 'Put a difficult question to Bevel', 'works'],
  ['judge', 'Look for Oriel at City Hall', 'hall'],
  [
    'definition',
    'Read the rest of the award',
    'hall',
    'Last year’s prize was for automatic steering. Nobody asked what made it go.',
  ],
  ['terms', 'Decide what you’ll demonstrate', 'hall'],
]);
chapter(2, 'Out of Steam', [
  ['bench', 'Visit the test bench at the Foundry', 'foundry'],
  [
    'gauge',
    'Read the coast marks on the west rail',
    'coast',
    'On the west line the white stripes are the release and the gold stripes are the stop.',
  ],
  ['pier', 'Take car seven to the Pier', 'pier'],
  [
    'coast',
    'Coast from the white stripes into the gold at the Foundry',
    'foundry',
    'A car that rolls freely on level track still spends its spring getting round a bend.',
  ],
]);
chapter(2, 'The Wrong Way Round', [
  ['glisten', 'Check the chalk under the Foundry window', 'foundry'],
  ['teeth', 'Find the three flywheels at the works', 'works'],
  [
    'shoes',
    'Line up the three pawls',
    'works',
    'The brass shoes turn the cogs together. The smaller paw runs them backwards.',
  ],
  [
    'spring',
    'Try the wound spring with Bevel',
    'works',
    'The spring will run the short line. The hills take more.',
  ],
]);
chapter(2, 'The Swinging Street', [
  ['weigh', 'Inspect the drawbridge above the Pier line', 'ballast'],
  [
    'ballast',
    'Hold the town end of the bridge down',
    'ballast',
    'Car seven is a better counterweight than a whole roomful of cats.',
  ],
  ['rise', 'Get onto the Pier crane', 'quay'],
  ['chain', 'Examine the cable over the line', 'quay'],
  ['cage', 'Cross the balance', 'bridge'],
  ['latch', 'Secure the far end at the crane shed', 'loft'],
]);
chapter(2, 'The Spare Part', [
  [
    'loft',
    'Open the long case on the crane shed',
    'loft',
    'I found a little paper wing with two crooked folds. It is made of an old tram ticket.',
  ],
  ['signature', 'Find out who made the wing', 'loft'],
  ['permission', 'Make a deal with Penny', 'loft'],
]);

chapter(3, 'A Matinee for One', [
  ['film', 'Meet Penny under the cinema marquee', 'cinema'],
  ['poster', 'Find the old flying bill on the cinema wall', 'cinema'],
  ['awning', 'Climb onto the marquee of the Fold', 'cinema'],
  [
    'strip',
    'Find the test strip on the roof',
    'pictures',
    'The Fold lent Penny a roof. Her first passenger was a brass button.',
  ],
]);
chapter(3, 'The Flying Button', [
  ['button', 'Watch Penny’s demonstration', 'pictures'],
  [
    'trim',
    'Try to put the button on the striped blanket',
    'pictures',
    'The little wing turns toward the lower of its two folds.',
  ],
  ['retrieve', 'See what the button landed on', 'square'],
  [
    'secret',
    'Take a closer look at the blanket',
    'square',
    'Bevel has been sewing a parachute in the lining of an old theatre curtain.',
  ],
]);
chapter(3, 'A Heap of Atlases', [
  ['ramp', 'Talk to Bevel at the foot of the hills', 'hills'],
  ['hill', 'Reach Berkeley Air on the top book', 'hilltop'],
  [
    'table',
    'Inspect the creases in the transfer',
    'hilltop',
    'The tail steadies the glider. Raising both wings buys height and costs speed.',
  ],
  ['tailor', 'Set the folds on your own glider', 'hilltop'],
]);
chapter(3, 'Cotton in the Air', [
  ['feel', 'Read the wind at the edge of the hill', 'hilltop'],
  ['launch', 'Take the air from the hill', 'hilltop'],
  [
    'column',
    'Find out how high the east fan can send you',
    'hilltop',
    'The east fan drives the light glider higher than the heavy one.',
  ],
  ['high', 'Land on the clock balcony', 'tower'],
]);

chapter(4, 'The Seventh Storey', [
  ['clutch', 'Inspect the brass clutch above the clock', 'tower'],
  [
    'teethTop',
    'Look behind the bells',
    'tower',
    'A ribbon on the tower points downwind, toward the bay. The beak of the vane has to face into the wind.',
  ],
  ['vanes', 'Set the vane to catch the evening wind', 'tower'],
  [
    'seat',
    'See the fair from Trestle’s seat',
    'tower',
    'I can open the ticket over the edge of any roof by jumping a second time in the air.',
  ],
]);
chapter(4, 'No Hands', [
  ['arch', 'Fly beneath Sather Gate', 'gate'],
  ['linen', 'Read the banner from the south side', 'gate'],
  ['trouble', 'Find Oriel on the steps of the Greek Theatre', 'greek'],
  [
    'wings',
    'Land on the red carpet on the Greek stage',
    'greek',
    'A canvas sail can recover a little charge when we slow for a stop.',
  ],
]);
chapter(4, 'Tailwind', [
  ['vent', 'Inspect the air intake behind the Greek Theatre', 'greek'],
  ['valve', 'Try the new vane beside the lamp', 'garden'],
  ['coastHome', 'Ride the warm air over Telegraph stop', 'garden'],
  ['plans', 'Tell the family what you saw from the air', 'works'],
]);
chapter(4, 'A Question of Seats', [
  [
    'count',
    'Count the little straps inside car seven',
    'car',
    'There are twelve stops but only four bets on the timetable.',
  ],
  ['neighbours', 'Ask about the four bets at the market', 'market'],
  [
    'reach',
    'Read the chalk map behind City Hall',
    'hall',
    'The Foundry, the Market, City Hall and Sather Gate all want to see the first run. No two are on the same circuit.',
  ],
  ['hour', 'Hear Oriel’s terms at the carousel', 'tilden'],
]);

chapter(5, 'The Four Corners', [
  ['chart', 'Find the brass route drum at the Foundry', 'foundry'],
  ['track', 'Try the little coach on the drum', 'foundry'],
  [
    'pair',
    'Run the model by the Foundry and Roses',
    'foundry',
    'A fork only advances when the car actually reaches it.',
  ],
  ['wick', 'Find Bevel at the first turnout', 'junction'],
]);
chapter(5, 'The Pointsman', [
  ['forkA', 'Fit the first spring at the town fork', 'junction'],
  ['forks', 'Seat the two spring plates on the rails at B and C', 'branches'],
  ['forkE', 'Fasten the little catch under point E', 'campus'],
  ['paperRun', 'Make four different calls in four circuits', 'foundry'],
]);
chapter(5, 'Penny’s Pencil', [
  ['chalk', 'Meet Penny at Type and Ink', 'market'],
  [
    'cards',
    'Look at the fare cards on the shopfront',
    'market',
    'The band needs the Foundry before the Gate. Two trips by Roses, two by the Greek, with the last ride at the Greek.',
  ],
  ['judgeOrder', 'Arrange the journeys for the passengers', 'foundry'],
  [
    'slip',
    'Pull the red cutter along the strip',
    'foundry',
    'Penny can keep a whole timetable in the holes of a ticket.',
  ],
]);
chapter(5, 'The Reserve', [
  [
    'price',
    'Try the strip against the spring scale',
    'foundry',
    'A full winding is five. The Foundry costs four, the Market three, City Hall two, the Gate one. Roses costs one extra. Wind pays afterwards.',
  ],
  [
    'measure',
    'Compare the wind traps beside the Roses line',
    'garden',
    'The sail earns five at Roses and one at the Greek. The bag earns two at Roses and four at the Greek.',
  ],
  [
    'termsTwo',
    'Decide whose invention you’ll use',
    'greek',
    'Don’t run out of spring. Keep at least three teeth free at the end.',
  ],
  ['testStrip', 'Finish with the spring still in the green', 'foundry'],
]);
chapter(5, 'The Empty Car', [
  ['post', 'Fit the finished strip in the controls', 'car'],
  ['rehearse', 'Send the empty car from the Depot', 'depot'],
  ['recount', 'Check the punch at the end of the run', 'car'],
  ['rival', 'Speak to the other entrant under the marquee', 'cinema'],
]);

chapter(6, 'The Other Entry', [
  ['other', 'Visit the open tent at the top of the fair', 'tilden'],
  ['watch', 'Find the rider’s rule by the carousel', 'tilden'],
  ['sleigh', 'Take the brass ring from a moving horse', 'tilden'],
  ['bargain', 'Make Oriel an offer', 'tilden'],
]);
chapter(6, 'The Last Passenger', [
  ['reserve', 'Set aside a seat for the last passenger', 'car'],
  ['invitation', 'Invite the man in the turning room', 'under'],
  ['coat', 'Find the coat Trestle came to the fair in', 'under'],
  ['decision', 'Let Trestle decide what to show the crowd', 'under'],
]);
chapter(6, 'Under the Footlights', [
  ['windUp', 'Wind the spring in the yard north of the works', 'cord'],
  ['lineUp', 'Bring the car to the Depot', 'depot'],
  ['choose', 'Settle who takes the controls', 'depot'],
  ['seatTwo', 'Settle the passengers on the roof', 'depot'],
]);
chapter(6, 'All Aboard', [
  ['send', 'Start the first journey together', 'depot'],
  ['tour', 'Let the city have its turn', 'car'],
  ['endRun', 'Meet the car at the Depot', 'depot'],
  ['prize', 'Gather at the Greek Theatre', 'greek'],
]);
chapter(6, 'After the Fair', [
  ['coins', 'Find Penny at the back of the theatre', 'greek'],
  ['proof', 'Ask what she saw', 'greek'],
  ['return', 'Look in the return ticket booth', 'ticket'],
]);
export const end = beats.length;
export const page = (s) =>
  beats[s.step] || { key: 'done', title: 'A City of Paper', chapter: pages.length, act: acts.length - 1 };
export const after = (s, id) => s.step > ids[id];
export const reached = (s, id) => s.step >= ids[id];

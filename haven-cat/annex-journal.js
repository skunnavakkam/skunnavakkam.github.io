import { floors, hasRoom, landing, origin } from './annex-layout.js';
import { ink, taps, tintNames } from './annex-waterlogic.js';
import { describe } from './annex-rainlogic.js';

// Use the same landmarks as the porters' notices. A question follows the
// events the player has witnessed. The floor plan grows only by walking.
function post(s, task) {
  if (s.descent) return task('down', 'Take the cage down from Despatch', 11);
  if (!s.live) {
    if (!s.relay) task('line', 'Who is on the south line?', 9);
    else if (!s.stylus) task('drum', 'Find the source of the voice', 10);
    else task('voice', 'Can anyone still hear me?', 10);
  }
  if (!s.sun) task('light', 'Bring light to the lift shaft', s.image ? 1 : s.fern ? 0 : 4);
  if (!s.tare) task('freight', 'Balance the freight cage', s.linen ? 7 : s.mercury ? 3 : s.post ? 2 : 6);
  if (s.sun && s.tare && s.live) task('desk', 'Meet Brine and Vale at Despatch', 11);
}
function works(s, task) {
  if (s.landing) return task('cage', 'Ride down to the printworks', 11);
  if (s.clear) return task('sluices', 'Meet ' + (s.bet === 1 ? 'Brine' : 'Vale') + ' at the sluices', 11);
  if (!s.pump) {
    if (!s.drum) task('windlass', 'Set the windlass in motion', 6);
    if (!s.span && !s.dew)
      task('feed', 'Where does the pump get its water?', s.hull ? 0 : s.lock ? 3 : s.wind ? 2 : 5);
    if (s.drum && (s.span || s.dew)) task('drive', 'Start the pump in the east wing', 7);
  }
  if (!s.dye) task('colour', 'Where does the water go?', 9);
  else if (!s.weave) task('joint', 'Mend the leak', 10);
  if (s.weave && s.dye && s.pump) task('drain', 'Bring the water below the door', 11);
}
function printworks(s, task) {
  if (s.opened) return task('office', 'Find the author of the letter', 5);
  if (s.settled)
    return task('book', s.print ? 'What should go on the last page?' : 'See Fen in the pump gallery', 5);
  if (!s.safe) {
    if (!s.ferry && !s.binding) task('fen', 'Find a way to Fen’s table', s.catalogue ? 7 : 6);
    else task('fen', 'Get Fen off the rocking floor', 11);
  }
  if (!s.binding) task('pages', 'Find a way to lift the books', s.chart ? 10 : 9);
  else if (!s.saved) task('pages', 'Raise the books in the cistern', 11);
  if (!s.proof) task('press', 'Find the last printing plate', s.seed ? 8 : 4);
  if (s.wet && !s.seal) task('rubbing', 'Recover the faded pages', s.glass ? 3 : 2);
  if (s.safe && s.saved && s.proof && (!s.wet || s.seal)) task('together', 'Meet Fen on the cistern quay', 11);
}
function rain(s, task) {
  if (s.primed) return task('bank', 'Give the all-clear from the west bank', 10);
  if (s.verified)
    return task('wells', s.storm ? 'Make room for the storm' : 'Inspect the storm gate in the reserve', 11);
  if (!s.bureau && !s.inquiry) return task('letter', 'Ask Orlo about his sixteen tests', 5);
  if (!s.inquiry) {
    if (s.heldRain && s.lostRain) task('receipts', 'Compare the test slips with Orlo', 5);
    else task('walk', 'Does the basin always hold?', 6);
  } else {
    if (!s.remote) task('relay', 'Restore the remote switch', s.reverse ? 9 : 8);
    else if (!s.experiment) task('trial', 'Can an empty room hold its water?', 9);
    if (!s.brace) task('brace', 'What holds up the dance floor?', 10);
    else if (s.experiment && !s.bypass) task('gallery', 'Secure the floor in the service gallery', 7);
    if (s.bypass && s.header) task('full', 'Try the repaired gate at full pressure', 9);
  }
  if (!s.header && (s.inquiry || s.salt || s.census)) {
    task(
      'gate',
      s.census && !s.outside ? 'Who’s still on duty?' : 'Open the head race',
      s.cloud ? 3 : s.salt ? 2 : 1,
    );
  }
}

function logbook(s) {
  const notes = [];
  if (!s.met) return notes;
  notes.push('Someone called up through the walls of Cantor. Brine says she heard an answer, too.');
  if (s.wager)
    notes.push(
      [
        '',
        'Vale and I both expected silence when the cylinder stopped.',
        'Vale bet on silence. I expected another call.',
        'Vale bet on silence. I thought we might hear both a recording and a caller.',
      ][s.wager],
    );
  if (s.stylus) notes.push('We lifted the needle. The scratching stopped.');
  if (s.live) {
    const heard = s.spool
      .toString(2)
      .slice(1)
      .split('')
      .map((n) => (n === '1' ? 'a squeak' : 'a meow'));
    if (heard.length) notes.push('I sent ' + heard.join(', then ') + '. Fen told me exactly what she heard.');
    notes.push('Fen made the recording as a child. Now she’s trapped below with the press and the books.');
  }
  if (s.descent) {
    notes.push('Vale counted every guest out before he flooded the works. Nobody gave the builders tickets.');
    notes.push(
      (s.bet === 1 ? 'Vale stayed with the brake. Brine' : 'Brine stayed with the brake. Vale') + ' came with me.',
    );
  }
  if (s.hull) notes.push('Salt in a rain barrel. Nell was Fen and Brine’s first boat.');
  if (s.trial)
    notes.push('I expected ' + ['', 'clear water', 'pale blue', 'deep indigo'][s.trial] + ' with every tap open.');
  if (!s.dye)
    for (const n of s.samples.filter(Boolean).slice(0, 3).reverse())
      notes.push('Madder’s sample   ' + taps(n) + '  ·  ' + tintNames[ink(n)]);
  if (s.dye) notes.push('Two old pipes leaked back into the house. Madder stopped them.');
  if (s.clear) notes.push('The water kept running after the engine stopped. Fen’s table is on the floor again.');
  if (s.ledger)
    notes.push('Fen and her mother kept a record of everyone who worked here. There’s one plate left.');
  if (s.proof) notes.push('On the type in the old press, “All the hands that made this house.”');
  if (s.catalogue) notes.push('Eight accounts of the flood. Seven of them were copies.');
  if (s.safe)
    notes.push(
      s.wet
        ? 'Fen came down the line first. The water got into the books.'
        : 'Fen stepped off the brake without a page getting wet.',
    );
  if (s.saved)
    notes.push(
      s.wet
        ? 'The pages are out of the cistern. Some of the ink stayed behind.'
        : 'The books came up dry in a sling.',
    );
  if (s.wet && s.seal) notes.push('The missing lines survived on glass.');
  if (s.portrait) notes.push('Two faces in one photograph. I sat for both.');
  if (s.opened) {
    notes.push(
      s.end === 1
        ? 'Every visitor gets a pair of brass slips. No names on them.'
        : 'Vale and Brine make their rounds separately, then compare their lists.',
    );
    notes.push('A letter from Orlo says his spare basin held the water in all sixteen tests.');
  }
  if (s.bureau) notes.push('Orlo watches every test. On storm nights everybody has to leave.');
  if (s.forecastRain)
    notes.push(
      'I told Wick an empty walk would ' +
        ['', 'hold the water', 'spill into the works', 'give us no reading'][s.forecastRain] +
        '.',
    );
  if (s.inquiry) notes.push('We found two receipts that disagreed about where the water went.');
  if (s.emptyTrial)
    notes.push('Nobody on the walk. Water in the works. Wick pulled his prediction out of a sock.');
  if (s.experiment) notes.push('The basin held without a witness when we left lead on the boards.');
  if (s.salt) notes.push('An old salt bath emptied into the garden. Sedge moved the plum tree.');
  if (s.header)
    notes.push(
      s.unlisted === 1
        ? 'The night watch came off duty at the first turn of the wheel.'
        : 'The night watch took home a blank page.',
    );
  if (s.verified) notes.push('Full pressure. An empty room. The basin held.');
  if (s.observed && !s.complete)
    for (const n of s.observations.filter(Boolean).slice(0, 2).reverse()) notes.push(describe(n));
  if (s.complete) {
    notes.push('Fifteen rises. The water stayed out of the works. Fen gave me a book.');
    if (s.sharedPlum) notes.push('One plum settled three old debts. Sedge planted the stone.');
    if (s.reader)
      notes.push(
        s.reader === 3 ? 'Two sets of tracks on the last page. One reader.' : 'I left paw prints in the margin.',
      );
  }
  return notes;
}

export function information(s, area) {
  const tasks = [];
  const task = (id, title, room = 5) => {
    const visited = area && hasRoom(s, s.floor, room);
    tasks.push({
      id,
      title,
      at: area ? origin(area.level, room) : landing.slice(),
      search: area ? (visited ? 5.35 : 6.48) : 2.64,
    });
  };
  if (!s.complete) {
    if (!s.met) task('door', 'A voice in the walls of Cantor');
    else if (!area) task('return', 'Return to the lift in Cantor');
    else [post, works, printworks, rain][area.level](s, task);
  }
  return {
    title: area ? floors[area.level].title : 'The House Below',
    tasks,
    notes: logbook(s),
    progress: s.complete ? 'The house is open' : s.met ? floors[s.floor].name : 'Below Cantor',
    complete: s.complete,
  };
}

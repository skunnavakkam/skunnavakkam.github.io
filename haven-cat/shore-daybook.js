import { EAST, stop } from './shore-coast.js';
import { stations, wire } from './shore-currents.js';
import { whole } from './shore-film.js';
import { stage } from './shore-state.js';
import { pages } from './shore-atlas.js';

// When the children take a detour, the journal follows them. The moment
// they cast off again their unfinished plans for the pier come back.
function mailRoute(s, task, note) {
  const port = stations[s.airport];
  const waiting = (index) => !(s.stamps & (1 << (index - 1)));
  const open = stations
    .slice(1)
    .filter((_, i) => waiting(i + 1))
    .map((q) => q.name);
  if (!open.length) {
    note('Three sealed letters, all for Captain Plover at Gull Post.');
    task('post', s.mail === 3 ? 'An envelope for Tuck' : 'Back to Captain Plover', 144.5, -16.31, 6);
    return;
  }
  const places = open.length === 3 ? 'Red Ark, Tin Light and Westbound' : open.join(' and ');
  note('Captain Plover has letters waiting at ' + places + '. There’s a pilot’s chart in the basket.');
  if (s.kite && waiting(3)) note('The clerk at Westbound sent the letter up to the north wind.');
  if (!s.air && s.airport && waiting(s.airport) && !(s.airport === 3 && s.kite)) {
    const names = ['', 'A letter at the theatre', 'The watchman’s box', 'The outward mail'];
    task('post', names[s.airport], port.x, port.z, 6);
  } else if (s.air && s.kite && waiting(3)) task('post', 'A letter on the line', wire[0], wire[2], 6);
  else if (s.air) {
    for (const [i, q] of stations.entries())
      if (i && waiting(i)) task('address' + i, 'Mail from ' + q.name, q.x, q.z, 6);
  } else task('post', 'Collect the mail by balloon', port.x, port.z, 6);
}
function afternoon(s, task, note) {
  const free = s.iris === 4 || s.iris === 8;
  if (s.iris === 4) note('Iris can see the flag on the camera from the Daymark.');
  if (free && s.buddy) {
    if (s.buddy === 'Tuck') {
      if (s.jetty === 4) note('Tuck built himself a harbour on Whale Beach.');
      else note('Tuck asked me to look at his harbour. He left a pail on the sand below the bathing huts.');
    }
    if (s.buddy === 'Gilly') {
      if (s.brood === 3) note('Six little feet going every which way. Gilly counted them all.');
      else note('Gilly saw a bird with six legs on the sand below the Tea Garden.');
    }
    if (s.buddy === 'Minnow') {
      if (s.headline) note('Our drawings are up at the east end of the Tea Garden.');
      else
        note(
          'Minnow wants two pictures. Somewhere worth going to and what it takes to get there. She brings her drawing frame when I call.',
        );
    }
    if (s.buddy === 'Kite') {
      if (s.dip === 3)
        note(
          'The Minute Cup at the Daymark Baths. We swam to the raft and back in ' +
            (s.lap * 0.1).toFixed(1) +
            ' seconds.',
        );
      else note('Kite asked me to go swimming with him. The Baths are between the Daymark and the rock pools.');
    }
  }
  if (s.iris === 4 || (s.buddy && s.iris === 8)) {
    const shore = {
      Tuck: ['Tuck’s harbour on Whale Beach', 54, 29],
      Gilly: ['Shorebirds below the Tea Garden', 91, 24],
      Kite: ['Swimming at the Daymark Baths', 12, 25],
      Minnow: pages(s.album).every(Boolean)
        ? ['The poster by the Tea Garden', 100, 38]
        : ['Sketching with Minnow', 78, 9],
    };
    const done = { Tuck: 1, Gilly: 2, Minnow: 4, Kite: 8 }[s.buddy] & s.walks;
    if (s.buddy && !done) task('rest', ...shore[s.buddy], 7);
    else if (s.iris === 4)
      task('rest', s.buddy ? 'An afternoon with ' + s.buddy : 'Time with the family', 78, 9, 8);
    if (s.iris === 8 && !s.complete) task('basket', 'The newspaper van on Apricot Walk', 77, 41, 5);
    return 'The long afternoon';
  }
  if (s.iris === 5) {
    task('both', 'A seat at either end', 78, 7, 5);
    note('Tuck wants the whole class in his picture, including both of me.');
    return 'Seven places';
  }
  if (s.iris === 6 || s.iris === 7) {
    task('picture', s.iris === 6 ? 'A print from the camera' : 'Something for the back', 78, 7, 5);
    return 'The class at the sea';
  }
  if (!s.complete) task('basket', 'The newspaper van on Apricot Walk', 77, 41, 5);
  else note('The children have their inch of sea.');
  return 'An inch of sea';
}
function breakfast(s, task, note) {
  if (!s.tuck) return task('gull', 'Tuck at the pavilion', 79, 6, 6);
  if (s.tuck === 1) return task('gull', 'A gull above the pavilion', 79, 6, 6);
  note('Iris sold impossible breakfasts at the Pavilion, Whale Point and Terminus Tea.');
  if (s.tuck === 3) return task('menu', 'Find Tuck on Kite Hill', 41, 35, 7);
  if (!(s.angles & 2)) {
    if (s.whale > 0 && s.whale < 3) {
      note(
        s.whale === 2 ? 'Tuck’s on the far landing.' : 'Tuck said he’d come if I called from the old landings.',
      );
      return task('whale', 'The tail at the Old Ferry', 43, 16, 8);
    }
    return task('whale', 'Whale, served whole', 41, 35, 7);
  }
  task('tea', 'Lighthouse tea', 21, 31, 6);
}
function pools(s, task, note) {
  if (s.gilly >= 3 || s.crabs === 5) return task('shell', 'Gilly’s second drawing', 26, 21, 6);
  if (!s.gilly) return task('shell', 'Gilly at the rock pools', 26, 21, 6);
  if (s.rubbings && !s.loose) note('The keeper wrote about a missing shell and the old wash house.');
  if (s.gilly === 1) return task('shell', 'Who lives in the shells?', 26, 21, 6);
  task('shell', 'A better fit for the hermits', 26, 21, 6);
}
function photographs(s, task, note) {
  if (!s.minnow) return task('light', 'Minnow at the Sun Rooms', 130, 34, 9);
  if (s.minnow === 1) {
    note('“Put my three painted signs inside the brass circles and take yourself a picture.”');
    return task('light', 'The great camera', 136, 33, 7);
  }
  task(
    'light',
    s.minnow === 2
      ? whole(s.panes)
        ? 'A proof like the old ferry'
        : 'The glass plates'
      : 'Minnow in the red room',
    123,
    33,
    5,
  );
}
function morning(s, task, note) {
  if (!s.bet) {
    if (!s.ran) task('pier', 'Race to the end of the pier', 78, 7, 8);
    else task('camera', s.found ? 'Who took the picture?' : 'Pavilion at the end of the pier', 78, 7, 6);
    return;
  }
  note(
    '“My first morning off in eight years. I went alone.” Three rats in the same picture, all in the same scarf.',
  );
  if (s.tuck < 4) breakfast(s, task, note);
  if (s.gilly < 4) pools(s, task, note);
  if (s.minnow < 4) photographs(s, task, note);
  if (stage(s) === 3 || (stage(s) >= 2 && !s.lunch)) task('noon', 'A picnic in the Tea Garden', 92, 32, 6);
}
export function daybook(s, area) {
  const tasks = [],
    notes = [];
  let title = 'The Saturday van',
    progress = '';
  const note = (msg) => notes.push(msg);
  const task = (id, title, x, z, search = 5) => tasks.push({ id, title, at: [EAST + x, z], search });
  if (!area) {
    if (!s.complete)
      tasks.push({
        id: 'join',
        title: s.iris === 8 ? 'Deliver the photograph' : s.met ? 'Return to the pier' : 'The basket on Telegraph',
        at: stop,
        search: 4,
      });
    if (!s.met) note('Under the palm on Telegraph, the East Bay edition has room for one very light lunch.');
  } else if (s.tide < 3) {
    title = s.bet
      ? s.lunch || stage(s) === 3
        ? 'The cheese sandwich'
        : 'A morning off'
      : 'First sight of the sea';
    morning(s, task, note);
  } else if (s.mail > 0 && s.mail < 4 && s.moored === 3 && !s.course) {
    title = 'Gull Post';
    mailRoute(s, task, note);
  } else {
    title = s.iris ? (s.crew ? 'Sunday' : 'The assistant') : 'The red scarf';
    note('Tuck offered to work the camera. Minnow wanted a picture with him in it.');
    if (!s.iris) task('light', 'Who’s up at the Daymark?', 9, 10, 6);
    else {
      if (!s.crew) {
        task('launch', 'A green boat on the Float', 62, 14, 7);
        note(
          'Iris keeps Sunday west of Apricot Pier. From the Float I can sail to Bottle Rock and the Salt Mill.',
        );
      }
      if (s.crew && s.bottle < 6) {
        const solo = 'The last summer on Bottle Rock';
        const local = [
          'The Little Lantern',
          'The projection booth',
          'A ticket for two',
          'A print for Iris',
          'One minute of film',
          'The envelope',
        ][s.bottle];
        task('bottle', s.moored === 1 ? local : solo, 27, -16, 8);
        if (s.moored === 1 && s.bottle && s.bottle !== 2)
          note('“High noon. All four, please.” The anonymous order for a print was left at the ticket office.');
      }
      if (s.crew && s.mill < 6) {
        const local = [
          'The miller’s letter',
          'The loft',
          'The parcel upstairs',
          'The new gentleman',
          'Table salt in three winds',
          'A clock to spare',
        ][s.mill];
        task('mill', s.moored === 2 ? local : 'The clock at the Salt Mill', 111, -16, 8);
        if (s.moored === 2 && s.mill)
          note('The miller borrowed the camera clock to keep the salt coming at the proper speed.');
      }
      if (s.mail > 0 && s.mail < 4) {
        note('Captain Plover at Gull Post is expecting three letters. The last collection is by balloon.');
        if (s.kite && !(s.stamps & 4)) note('At Westbound the letter went up to the north wind.');
      }
      if (s.iris === 1 && !s.moored && s.crew)
        note('The family keep their boat at the Float, on the west side of Apricot Pier.');
      if (s.bottle >= 6 && s.mill >= 6) {
        if (s.iris === 1)
          task('return', s.moored ? 'Back to Apricot Pier' : 'The camera at the pavilion', 78, 7, 8);
        if (s.iris === 2) {
          title = 'The second bell';
          note('The bell wire runs to a room under the east pavilion. Its steps are on the sand, by the Float.');
          if (s.tray) note('There’s a looking glass in the returns room.');
          task('plate', 'Pictures under the pier', 77, 14, 12);
        }
        if (s.iris === 3) {
          title = 'The next best thing';
          task('glass', 'Show them the picture', 78, 7, 7);
        }
        if (s.iris >= 4) title = afternoon(s, task, note);
      }
      if (s.bottle >= 6 && s.iris < 4) note('In the sand, a pair of paw marks. The left one is missing a claw.');
      if (s.mill >= 6 && s.iris < 4)
        note('A note on the clock asked the sitters to stay out of the water until a bell went.');
      if (s.iris < 4) note('Iris’s assistant built a machine to do his job. She owes him a photograph.');
    }
  }
  if (s.complete && !area) {
    title = 'An inch of sea';
    note('The children have their photograph. The van still makes the journey to Apricot Pier.');
  }
  if (s.hello && !s.complete) note('For the girl who missed the van, an inch of sea. Any length.');
  if (area && !s.complete) note('The basket on Apricot Walk goes home. I can come back the same way.');
  if (area) progress = area.period;
  return { title, tasks, notes, progress, complete: s.complete };
}

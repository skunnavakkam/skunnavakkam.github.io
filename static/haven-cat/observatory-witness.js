import { domeWheel, transit, orrery } from './observatory-instruments.js';
import {
  turn,
  landing,
  ferrySide,
  evidence,
  heard,
  sounds,
  instruments,
  states,
  shift,
  echoes,
} from './observatory-mechanics.js';
import { clack } from './sound.js';
const hour = (x) => x || 12;
const report = (c) =>
  [
    'No stars, no boat at my feet. The string is slack and the bell stays quiet.',
    'The big ferry sails across the dome. No little pilot. No bell.',
    'The dome is dark. A tiny pilot slides by, and the bell rings.',
    'Both lights work. The bell rings once.',
  ][c];
export function witnesses(r) {
  const { a, site, talk, step, say, ask, save, score } = r;
  const toast = (title, detail) => a.ctx.toast(title, detail, 3.784);
  talk('test', 'Kestrel', () => {
    step([
      [
        'Kestrel',
        'If I had caught you rubbing your paws on my old instruments twenty years ago I’d have been delighted.',
      ],
      ['You', 'Did the pilot come back?'],
      [
        'Kestrel',
        'On the first night I saw a perfectly ordinary point of light vanish and return. Up in the sky.',
      ],
      ['You', 'Oona saw it under a seat.'],
      [
        'Kestrel',
        'Then we have a problem. Come to the north dome on the far side of the lawn. There’s still a hole in the roof.',
      ],
      ['Kestrel', 'It’s deliberate. The shutter used to open over the first hour east of north.'],
    ]);
  });
  site('slit', 'drum', 'Take the shutter wheel', () => {
    domeWheel(a, () => {
      step(
        [
          ['Kestrel', 'That wheel used to take two full-grown owls. I see they’ve oiled it.'],
          [
            'Kestrel',
            'There’s an amber point just inside a little crown of five. Put the cross on it. That is where the pilot used to be.',
          ],
        ],
        null,
        'Kestrel',
      );
    });
  });
  site('slit', 'scope', 'Look into the tube', (s) => {
    say([
      [
        'You',
        s.shutter
          ? 'A copper edge catches the light. The dome turns separately from the tube.'
          : 'There’s a great copper shutter across the opening. The crank stands east of the tube.',
      ],
    ]);
  });
  site('sight', 'scope', 'Look through the transit', () => {
    transit(a, () => {
      step(
        [
          [
            'Kestrel',
            'There. The school called it Jam. A little world passed in front of it on the night of our first visit. It came back when the world moved on.',
          ],
          ['You', 'A ferry going behind an island.'],
          [
            'Kestrel',
            'Precisely. My class asked where it would come out. I assured them it would return at the other end.',
          ],
          [
            'Kestrel',
            'In the orrery next door the copper lamp is our ferry. The blue ball is the island. Make the lamp disappear from the landing at six.',
          ],
          ['You', 'Two wheels, and each one turns both arms.'],
        ],
        null,
        'Kestrel',
      );
    });
  });
  const viewFromSix = () => a.photo([13.305, landing, 1.123], [13.305, 0.432, 0.977], 34, 50);
  const adjust = (driver, s) => {
    const reverse = a.p.form === 'rat';
    s.gear = turn(s.gear, driver, reverse);
    clack(0.616);
    a.watch([13.305, 0.497, 3.018], [13.305, 0, 0.653], 73, 78);
    toast(
      'Ferry on ' + hour(s.gear[0]) + '   ·   Moon on ' + hour(s.gear[1]),
      reverse ? 'Under the pawl the teeth turn backwards.' : 'The handle draws both wheels.',
    );
    save();
  };
  for (const name of ['drive', 'moon'])
    site(
      ['machine', 'moon'],
      name,
      () => 'Push the ' + (name === 'drive' ? 'ferry' : 'moon') + ' arm' + (a.p.form === 'rat' ? ' back' : ''),
      (s) => adjust(name, s),
    );
  site('machine', 'orrery', 'Look over the orrery', () => {
    orrery(a, 'eclipse', () => {
      viewFromSix();
      step([
        [
          'You',
          'The head of the little copper lamp is hidden. I could leave the clock this way for a hundred years.',
        ],
        ['Kestrel', 'Please don’t. I’d have to stay and oil it.'],
        ['Kestrel', 'Did you watch what the two handles did to each other?'],
      ]);
    });
  });
  function departed(driver) {
    const s = r.s;
    s.driver = driver;
    const side = ferrySide(driver),
      correct = side === s.promise;
    viewFromSix();
    step([
      ['You', 'The lamp appears a little way to the ' + side + ' of the blue ball.'],
      [
        'Kestrel',
        correct
          ? 'You caught it. So did one of my pupils.'
          : 'Missed it. So did I. A clever pupil asked me to run it the other way.',
      ],
      [
        'Kestrel',
        'My prediction had a driver in it that I hadn’t mentioned. Her family were the ones who actually turned the handles.',
      ],
      ['You', 'Were they mice?'],
      [
        'Kestrel',
        'Go listen to the old sound box in the west wing. If it still has its bell we’ll have something better than my memory.',
      ],
    ]);
  }
  talk('return', 'Kestrel', (s) => {
    if (s.promise) {
      say([['Kestrel', 'The landing faces north. East is to its right. I’m keeping my claws off both handles.']]);
      return;
    }
    ask(
      'Kestrel',
      'You may give either wheel one forward turn. Which side of the blue ball will you bring the ferry out on?',
      [
        ['east', 'To the east'],
        ['west', 'To the west'],
        ['look', 'Let me look again'],
      ],
      (choice) => {
        if (choice === 'look') {
          a.photo([13.305, 0.497, 3.018], [13.305, 0, 0.653], 73, 78);
          say([['You', 'The two arms meet at six. The ferry rides the shorter one.']]);
          return;
        }
        s.promise = choice;
        save();
        say([['Kestrel', 'Then find the handle that will do it. You get one turn.']]);
      },
    );
  });
  site(
    'return',
    'orrery',
    'Choose a wheel',
    () => {
      orrery(a, 'depart', departed);
    },
    { when: () => !!r.s.promise },
  );
  for (const id of ['drive', 'moon']) {
    site(
      'return',
      id,
      'Start with the ' + (id === 'drive' ? 'ferry' : 'moon'),
      (s) => {
        s.gear = turn(s.gear, id);
        departed(id);
      },
      { when: () => !!r.s.promise },
    );
  }
  site('listen', 'pilot', 'Wind the old sound box', (s) => {
    score.echo(echoes(s.brakes));
    say(
      [
        ['You', 'Two tired rattles and the sound of a cupboard falling down.'],
        [
          'Kestrel',
          'The original bell sounded just once when the pilot came back. We need that clean sound to see what rang it.',
        ],
        ['You', 'Four sound stops. Each stop moves its neighbour backwards by a notch.'],
        [
          'Kestrel',
          'The horn and the tide drum carry the first note. If either is felted, we lose it. Wide open and each wakes an echo.',
        ],
        [
          'Kestrel',
          'Then there’s the spare cloth hanging off the flag and the bell. The old repairs are audible from row C.',
        ],
      ],
      () =>
        ask(
          'Kestrel',
          'What do you expect to ring the bell?',
          [
            ['same', 'The big star machine'],
            ['different', 'The little pilot under the seat'],
            ['neither', 'Something else in the room'],
          ],
          (k) => {
            s.wager = k;
            step([['You', 'Once I get a clean note I can try running the two lights separately.']]);
          },
        ),
    );
  });
  function listen(s, house = false) {
    const e = echoes(s.brakes);
    s.heard = true;
    score.echo(e);
    save();
    if (e.lone && house) {
      step([
        ['You', 'One clean note, directly below my feet.'],
        [
          'Kestrel',
          'Good. The side wheel on the star machine stops the sky. The other switch is beside the pilot box on the eastern aisle.',
        ],
        [
          'Kestrel',
          'I’ll work the curtain whenever you’re back in this seat. Change one thing at a time and listen for that bell.',
        ],
      ]);
      return;
    }
    const room = [e.wall && 'a high return off the wall', e.floor && 'a late one from the floor']
      .filter(Boolean)
      .join(' and ');
    toast(
      e.direct ? 'The first note carries' : 'The first note dies',
      room
        ? 'I hear ' + room + '.'
        : house
          ? 'Only the creak of the seat.'
          : 'One clean note. It sounds different in the hall.',
    );
  }
  site('room', 'pilot', 'Sound the brass rail', (s) => listen(s));
  site('room', 'echo', 'Listen from the west seat', (s) => listen(s, true));
  talk('room', 'Kestrel', () => {
    say([
      [
        'Kestrel',
        'These two spares are doing us no favours. Every fold in the flag is giving the wall something to send back. The bell does the same for the floor.',
      ],
      ['Kestrel', 'The horn and the drum must still carry the first note, of course.'],
    ]);
  });
  for (const [i, k] of sounds.entries()) {
    site(
      'room',
      k,
      () => instruments[i] + '   ·   ' + states[r.s.brakes[i]],
      (s) => {
        s.brakes = shift(s.brakes, k);
        score.instrument(i, 1, 0, 0, 0.533);
        save();
        toast(
          'Horn ' + states[s.brakes[0]] + '   ·   Flag ' + states[s.brakes[1]],
          'Tide ' + states[s.brakes[2]] + '   ·   Bell ' + states[s.brakes[3]],
        );
      },
    );
  }
  function circuit(s, bit) {
    s.circuit ^= bit;
    clack(0.674);
    save();
    toast('Stars ' + (s.circuit & 1 ? 'on' : 'off'), 'Pilot ' + (s.circuit & 2 ? 'on' : 'off'));
  }
  site(
    'proof',
    'cross',
    () => (r.s.circuit & 1 ? 'Stop the stars' : 'Run the stars'),
    (s) => circuit(s, 1),
  );
  for (const name of ['curtain', 'light'])
    site(
      'proof',
      name,
      () => (r.s.circuit & 2 ? 'Stop the pilot' : 'Run the pilot'),
      (s) => circuit(s, 2),
    );
  // Look through the narrow gap at C. Both the flat high ferry and
  // the little returning pilot can be seen from this one position.
  let curtain = 0;
  function endRun() {
    a.props.picture.hide();
    a.props.runBoat(null);
    delete a.props.trial;
  }
  a.rest.push(endRun);
  a.animate(() => {
    const power = a.props.trial;
    if (power === undefined) return;
    const t = Math.min(1, (a.time - curtain) / 2.3);
    if (power & 1) a.props.picture.show(0.678 + 0.179 * t);
    if (heard(power)) a.props.runBoat(0.453 + 0.289 * t);
  });
  function check(s) {
    const variant = s.circuit;
    curtain = a.time;
    a.props.trial = variant;
    a.photo([3.229, 4.455, 0.114], [3.497, 2.511, 0.596], 63, 74);
    const known = s.experiments & (1 << variant);
    s.experiments |= 1 << variant;
    if (heard(variant)) score.instrument(3);
    else clack(0.282);
    if (!evidence(s.experiments)) {
      save();
      const observations = [['You', report(variant)]];
      if (known) observations.push(['You', 'I’ve seen this particular combination already.']);
      say(observations, endRun);
      return;
    }
    s.circuit = 3;
    step(
      [
        ['You', report(variant)],
        [
          'You',
          'When I change the sky on its own, nothing happens to the bell. But whenever I change the little pilot, the bell follows it.',
        ],
        [
          'Kestrel',
          s.wager === 'different'
            ? 'That was the sound you expected. I’ve been crediting the wrong operator.'
            : 'That was a perfectly reasonable bet we lost. I knew a machine was involved. I never asked how many.',
        ],
        ['Kestrel', 'Come back to the garden. I need to confess to some exceptionally shabby teaching.'],
      ],
      endRun,
    );
  }
  site('proof', 'echo', 'Wait for the curtain', check);
  site('proof', 'large', 'Wait for the curtain', check);
  talk('garden', 'Kestrel', () => {
    step([
      [
        'Kestrel',
        'A mouse called Moth stood up at the back. “Is it possible,” she said, “that the pilot is somebody?”',
      ],
      [
        'Kestrel',
        'I thought she meant the point of light in the sky. I made a joke about a very small astronaut. They all laughed.',
      ],
      ['You', 'Moth was Oona’s mother.'],
      [
        'Kestrel',
        'She was nine weeks old. She’d made a little trolley out of my best measuring tape and I’d told the room it wasn’t there.',
      ],
      ['Kestrel', 'I’m sorry. I keep apologising to pieces of furniture.'],
      ['You', 'Apologise to the next person who asks a good question.'],
      ['Kestrel', 'You’ll find her under the carriage in the booth. The north door of the theatre.'],
    ]);
  });
}

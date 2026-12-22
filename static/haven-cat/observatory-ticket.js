import { dialog } from './hud.js';
import { anchors, span } from './observatory-plan.js';
import { focusLamps } from './observatory-instruments.js';
import { screen } from './observatory-show.js';
import { ids } from './observatory-book.js';
export function opening(r) {
  const { a, site, talk, step, say, ask, save } = r;
  talk('porch', 'Oona', () => {
    step([
      ['Oona', 'Sea Gate. You can put your paws down now.'],
      ['You', 'The theatre is bigger than I expected. The van is smaller.'],
      [
        'Oona',
        'One trip left. Tomorrow a museum takes the star machine. Brindle says to pack the most important part in our case.',
      ],
      ['You', 'What’s the most important part?'],
      ['Oona', 'See, I was going to ask you that.'],
      ['Oona', 'Ask Brindle for a ticket to The Pilot. He’s behind the desk. He always says there aren’t any.'],
    ]);
  });
  talk('staff', 'Brindle', (s) => {
    say(
      [
        ['Brindle', 'There aren’t any.'],
        ['You', 'One for the floor, then.'],
        ['Brindle', 'Oh. One of hers.'],
        [
          'Brindle',
          'For sixty minutes a little ferry sails the bay until she sails right off the edge. The audience goes home. That’s The Pilot.',
        ],
        [
          'Brindle',
          'Oona says there’s a sixty-first minute, when the pilot comes back. I’ve run every showing since we opened.',
        ],
        ['You', 'From where?'],
        ['Brindle', 'That is an exceedingly impertinent question. From the booth.'],
      ],
      () =>
        ask(
          'Brindle',
          'One ticket left after all. Whose account goes on the new programme?',
          [
            ['high', 'The projectionist’s'],
            ['low', 'The mouse’s'],
            ['both', 'Leave room for both'],
          ],
          (choice) => {
            s.account = choice;
            step([
              [
                'Brindle',
                choice === 'both'
                  ? 'Two versions? You’ve clearly never paid for printing.'
                  : choice === 'high'
                    ? 'Good. I do like a visitor who knows their own mind.'
                    : 'Allow me to put some light on the matter.',
              ],
              [
                'Brindle',
                'Come inside. Someone’s taken the ship apart. The two lamps have to agree where the deck is.',
              ],
            ]);
          },
        ),
    );
  });
  site('focus', 'pair', 'Take the two lamp wheels', () => {
    focusLamps(a, () => {
      step(
        [
          ['Brindle', 'I left the lights split for a year once. Everyone assumed it was a race.'],
          [
            'Brindle',
            'The gold C, on the right as you come in. The second chair from the aisle. Jump up and sit there. Oona likes it underneath.',
          ],
          ['You', 'The cushion is much too low for a cat to crawl under.'],
        ],
        null,
        'Brindle',
      );
    });
  });
  const low = () => a.p.form === 'rat' && a.pos[2] < 0.196;
  function observe(kind) {
    screen(a, kind, () => {
      const s = r.s;
      const under = kind === 'low';
      if (under) s.lower = true;
      else s.upper = true;
      const lines = under
        ? [
            [
              'You',
              'It’s real. Down here a little warm light crossed the floor. I felt a string pull tight just as the bell rang.',
            ],
          ]
        : [
            [
              'You',
              'A pretty boat. And after it slipped away I watched for the pilot. A whole sea of stars. Nothing else.',
            ],
          ];
      if (s.upper && s.lower) {
        lines.push([
          'You',
          s.account === 'both'
            ? 'They were both looking straight at it. At different heights.'
            : 'Good thing I’d only promised Brindle a programme.',
        ]);
        lines.push([
          'You',
          'There’s a thread catching on a tack under the seat. It runs east through the little brass loops.',
        ]);
        step(lines);
      } else {
        save();
        say(lines);
      }
    });
  }
  site('seats', 'small', 'Settle under row C', () => observe('low'), {
    when: () => low() && !r.s.lower,
    range: 0.381,
    up: 0.243,
    down: 0.142,
    priority: 0.544,
  });
  site('seats', 'large', 'Sit on the velvet', () => observe('up'), {
    when: () => !r.s.upper && a.pos[2] > 0.323,
    range: 0.513,
    priority: 0.543,
  });
  site(
    'seats',
    'large',
    'Read the seat number',
    (s) => {
      say([
        [
          'You',
          s.upper
            ? 'A sour smell of brass below the seat. There’s hardly room for my ears.'
            : 'A little brass C. There’s a good view over the arm of the next seat.',
        ],
      ]);
    },
    { when: () => a.pos[2] < 0.316 && !low(), priority: -0.058 },
  );
  // A direct route along the cord, an end-on look in the floor mirror,
  // and a sufficiently small nose under the pilot box all give evidence.
  function thread(how) {
    const s = r.s;
    s.thread = how;
    const text = {
      rope: 'My paw tugs a loop round the foot of the machine. Every time I pull, a light moves at the far end of the aisle.',
      glass:
        'The little mirror catches a line of light and a very fine string. A knot comes towards me and goes back.',
      under:
        'Under the brass cover I find four warm wheels and a hair-thin thread taut with the weight of something tiny.',
    };
    a.props.runBoat(0.39);
    a.photo([3.759, 4.161, 0.143], [3.915, 3.626, 0.084], 49, 51);
    step(
      [
        ['You', text[how]],
        ['Oona', 'Don’t pull any harder! The pilot can’t swim.'],
        ['You', 'Somebody is trying very hard to look casual in the east aisle.'],
      ],
      () => a.props.runBoat(null),
    );
  }
  site(
    'pilot',
    'light',
    () => (low() ? 'Slip under the pilot box' : 'Catch the taut string'),
    () => thread(low() ? 'under' : 'rope'),
    { range: 0.879 },
  );
  site('pilot', 'mirror', 'Look along the floor mirror', () => thread('glass'));
  site('pilot', 'cross', 'Feel for a line at the base', () => thread('rope'));
  talk('wing', 'Oona', (s) => {
    step([
      [
        'Oona',
        'It was like that when I got here. I just put the light back. And the string. And one bit of boat.',
      ],
      ['You', s.thread === 'glass' ? 'The knot was very tidy.' : 'One bit?'],
      ['Oona', 'The floating bit. I copied it off the old one.'],
      [
        'Oona',
        'It’s in my mother’s story. She got a turn running the pilot. But Brindle says the rail only ever pulled a curtain.',
      ],
      ['Oona', 'There’s one other person who was here on opening night. She used to bring her class in.'],
      ['You', 'An owl?'],
      ['Oona', 'Kestrel. Out past the sound room in the whisper garden. No swooping on the premises. I checked.'],
    ]);
  });
  a.animate(() => {
    if (!dialog.open && r.s.step === ids.wing && !a.device) a.props.runBoat(null);
  });
  // An alternate high vantage for a cat on either arm of C. The
  // regular bench should win first for the awarded seat.
  site('seats', 'large', 'Look down from the arm', () => observe('up'), {
    when: () => !r.s.upper && a.pos[2] > 0.449 && span(a.pos, anchors.large) < 0.715,
    range: 0.715,
    priority: 0.012,
  });
}

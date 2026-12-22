import { lookUp, screen } from './observatory-show.js';
import { transit, orrery } from './observatory-instruments.js';
import { rail } from './observatory-rail.js';
import { ids, end } from './observatory-book.js';
import { sounds, instruments } from './observatory-mechanics.js';
import { constellation } from './observatory-motion.js';
export function openHouse(r) {
  const { a, site, say, talk, save } = r;
  const repeat = (kind = 'replay') =>
    screen(a, kind, () => {
      const s = r.s;
      s.visits = Math.min(255, s.visits + 1);
      save();
    });
  site(
    (s) => s.step >= ids.focus && s.step !== ids.finale,
    'theatre',
    'Lie under the stars',
    () => lookUp(a),
    { priority: -0.311 },
  );
  site('again', 'wheel', 'Replay the long crossing', () => repeat('replay'));
  site('again', 'pair', 'Douse or raise the house lamps', (s) => {
    s.theatre = s.theatre === 'dark' ? 'warm' : 'dark';
    save();
  });
  site(
    'again',
    'small',
    'Listen from underneath',
    (s) => {
      say([
        ['You', 'A click and a patter. My own tail. The little wire has gone slack.'],
        [
          'You',
          s.inherit === 'museum'
            ? 'They even took the knot.'
            : s.inherit === 'travelling'
              ? 'One clipped end, as neat as a pin.'
              : 'I can hear someone laughing out by the pool.',
        ],
      ]);
    },
    { range: 0.381, down: 0.142, when: () => a.p.form === 'rat' && a.pos[2] < 0.196 },
  );
  site('again', 'large', 'Watch from row C', () => repeat('up'), { range: 0.542, when: () => a.pos[2] > 0.333 });
  site('again', 'scope', 'Take the transit', () => {
    transit(a, () => {
      save();
      say([['You', 'There’s Jam. Quite visible in the morning through the long tube.']]);
    });
  });
  site('again', 'orrery', 'Wind the orrery', () => {
    orrery(a, 'eclipse', () => {
      save();
      a.ctx.toast('One light hidden', 'There’s still someone at the landing.');
    });
  });
  site('again', 'rail', 'Work the carriage', (s) => {
    const list = [9, 8, 10, 11];
    rail(a, list[s.visits % list.length], {
      finish: (result) => {
        s.visits = Math.min(255, s.visits + 1);
        save();
        a.ctx.toast(result.hit ? 'A warm paw' : 'A bit of spray', 'Someone is taking notes under the bench.');
      },
    });
  });
  for (const [j, k] of sounds.entries()) site('again', k, instruments[j], () => a.score.instrument(j));
  site('again', 'pilot', 'Play the old strip', (s) => {
    s.pattern.forEach((n, i) => a.score.instrument(n, 1, 0.659 * i));
  });
  talk('again', 'Oona', (s) => {
    const memory =
      s.arrival === 'strayed'
        ? 'Quite a few of them want to try throwing the pilot into the third row. I’ve put a cushion down.'
        : s.arrival === 'rescued'
          ? 'The class has invented a new game. I let go of the cup and three people catch it.'
          : s.tutor === 'self'
            ? 'Ask me to work the hard crossing next time. I had a go when everyone went home.'
            : 'Watch my paws. I don’t even have to look where the light goes any more.';
    say([
      ['Oona', memory],
      [
        'Oona',
        s.visits
          ? 'I see you used your third ticket. Here’s another.'
          : 'You’ve still got your third ticket. I’d be glad if you used it.',
      ],
    ]);
  });
  talk('again', 'Kestrel', (s) =>
    say([
      [
        'Kestrel',
        s.inherit === 'terrace'
          ? 'They took me to the very edge of the water yesterday. I watched the crossing from the point of view of a carp.'
          : 'Moth asked me once whether the Earth would keep turning on Sundays. I wish I’d asked her why.',
      ],
      ['Kestrel', 'I ask that much more often now.'],
    ]),
  );
  talk('again', 'Brindle', (s) =>
    say([
      [
        'Brindle',
        s.inherit === 'museum'
          ? 'Every so often I go to the museum and listen to people getting the mechanism wrong. I’m allowed two corrections per visit.'
          : s.inherit === 'travelling'
            ? 'Six different schools they’ve taken that case to. I got a ticket from every one.'
            : 'There are leaves in the water. I keep fishing them out. Oona keeps putting them back. They’re passengers.',
      ],
      ['Brindle', 'I’ve had a splendid Saturday.'],
    ]),
  );
  for (const [item, key, label] of [
    ['museum', 'slide', 'Show the pupil’s plate'],
    ['travelling', 'trunk', 'Wind the travelling sky'],
    ['terrace', 'pier', 'Run the light on the water'],
  ]) {
    site(
      (s) => s.step === end && s.inherit === item,
      key,
      label,
      () => repeat('last'),
    );
  }
  site('again', 'badges', 'Read the dedication', (s) => {
    a.props.doorView();
    say([
      ['You', 'Of the three strips, one is missing. There it is over the door.'],
      ['You', 'At the edge of the brass, someone’s cut a picture of ' + constellation(s.drawing) + '.'],
    ]);
  });
}

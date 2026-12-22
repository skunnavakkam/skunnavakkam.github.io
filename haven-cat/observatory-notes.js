import { chapters, credits } from './observatory-book.js';
import { constellation } from './observatory-motion.js';
import { ferrySide } from './observatory-mechanics.js';
export function notes(s, i) {
  const lines = [];
  const passed = s.step > i;
  const put = (v) => {
    if (v) lines.push(v);
  };
  switch (chapters[i].id) {
    case 'porch':
      put('Oona says Sea Gate is closing. The hill van has room for a single case.');
      break;
    case 'staff':
      put(
        passed
          ? 'Brindle runs the star machine. Oona remembers a minute he’s never seen.'
          : 'Brindle gives out the tickets. Oona says he always runs out.',
      );
      if (s.account)
        put(
          s.account === 'both'
            ? 'I asked him to leave room for both versions.'
            : s.account === 'high'
              ? 'I backed Brindle’s account.'
              : 'I backed Oona’s account.',
        );
      break;
    case 'focus':
      put('The two lamps each carry half a ferry. Their knobs interfere with one another.');
      break;
    case 'seats':
      put('The brass C is on the right as you come into the theatre from the ticket hall.');
      if (s.upper) put('On the velvet the ferry goes out of sight and never returns.');
      if (s.lower) put('Below the velvet something draws a warm light across the carpet.');
      if (s.ticket)
        put(
          s.ticket === 'seat'
            ? 'I gave two little voles my seat.'
            : 'A small vole has volunteered for the foghorn.',
        );
      break;
    case 'pilot':
      put('A thin thread runs east through little brass loops.');
      if (s.thread)
        put(
          s.thread === 'glass'
            ? 'A mirror showed me the knot.'
            : s.thread === 'under'
              ? 'A tiny trolley runs along it.'
              : 'The line moves a light at the far end of the aisle.',
        );
      break;
    case 'wing':
      put(
        passed
          ? 'Oona restored the pilot using her mother’s stories. The only other witness is an owl.'
          : 'Oona has been very quiet since I touched the thread.',
      );
      break;
    case 'test':
      put(
        passed
          ? 'Kestrel once taught a class of very small pupils. She remembers a real light in the sky.'
          : 'Kestrel, one of the teachers, came to the first showing.',
      );
      break;
    case 'slit':
      put('The north dome used to open over the first hour east of north.');
      break;
    case 'sight':
      put('The pilot sits among five small stars.');
      if (passed) put('Kestrel’s class called their point of light Jam.');
      break;
    case 'machine':
      put('At the orrery a copper lamp stands in for the ferry. The moon hides it from a landing at six.');
      break;
    case 'return':
      if (s.promise) put('I promised to bring the ferry out on the ' + s.promise + ' side of the moon.');
      if (s.driver)
        put(
          'The ' +
            (s.driver === 'drive' ? 'ferry' : 'moon') +
            ' wheel brought it out on the ' +
            ferrySide(s.driver) +
            '.',
        );
      break;
    case 'listen':
      put('Kestrel remembers one clean note when the pilot came back.');
      if (s.wager)
        put(
          'I expected ' +
            (s.wager === 'same'
              ? 'the big machine'
              : s.wager === 'different'
                ? 'the small pilot'
                : 'something else') +
            ' to ring the bell.',
        );
      break;
    case 'room':
      put('Each stop draws its neighbour back one notch. Open wakes an echo. Felt kills the sound.');
      put('Both horn and tide must carry the first note. I can hear the wall and floor from the west seat.');
      break;
    case 'proof':
      put(
        'The side wheel stops the sky. The curtain switch in the east aisle stops the pilot. Kestrel watches the west seat.',
      );
      for (let c = 0; c < 4; c++)
        if (s.experiments & (1 << c))
          put(
            ['Both stopped. No bell.', 'Sky only. No bell.', 'Pilot only. One bell.', 'Both running. One bell.'][
              c
            ],
          );
      break;
    case 'garden':
      if (passed) put('Moth was Oona’s mother. She made the first trolley in Kestrel’s class.');
      break;
    case 'follower':
      if (passed) put('Moth practised when her children were asleep. Oona never saw her miss.');
      break;
    case 'teach':
      put(
        'There are three visible clicks. The carriage makes the last one or two in the dark. Oona copies where I put the cup.',
      );
      if (passed)
        put(s.firstMark ? 'She watched me make my first catch.' : 'She watched me miss. I think it helped.');
      break;
    case 'cross':
      if (s.lessons.length)
        put(
          'I’ve left ' +
            s.lessons.length +
            (s.lessons.length === 1 ? ' example' : ' examples') +
            ' on the carriage for Oona.',
        );
      if (s.pool)
        put(
          s.pool === 'caught'
            ? 'At the pool she caught a light she’d never seen before.'
            : 'The light sailed past her cup at the pool.',
        );
      break;
    case 'matinee':
      put('Oona invited two guests. A third ticket was for herself.');
      break;
    case 'class':
      if (passed) put('On the third ticket the pilot came back. You got to say where she’d been.');
      break;
    case 'making':
      put('Each hole in the press takes a star. I can strike the last one twice to keep an open shape.');
      if (passed) put('We called our picture ' + constellation(s.drawing) + '.');
      break;
    case 'sound':
      put('The reel runs while I play in the sound room. The playback box lets me hear it.');
      if (s.pattern.length) put(s.pattern.map((n) => ['Horn', 'Flag', 'Tide', 'Bell'][n]).join(' · '));
      break;
    case 'moon':
      put(
        'After I let go the spring takes a moon turn and a ferry turn. Brindle wants the lamp hidden at six at the end.',
      );
      break;
    case 'roomful':
      put(
        'The garden horns throw sound forward and to the sides. Both draw from the floor. Oona is listening from the middle.',
      );
      break;
    case 'trouble':
      put('The chipped wheel changes the speed of the pilot.');
      if (s.dress)
        put(
          s.dress === 'caught'
            ? 'Oona caught the light on the hard crossing.'
            : 'The light got away on the hard crossing.',
        );
      if (s.tutor)
        put(
          s.tutor === 'pair'
            ? 'I’ll stand where she can call me.'
            : s.tutor === 'self'
              ? 'I’ll have the rail tonight.'
              : 'The rail is Oona’s tonight.',
        );
      break;
    case 'offer':
      if (passed) put('Brindle has been working here every Saturday since the first night.');
      break;
    case 'choice':
      put('Moth’s trolley can be packed for the museum, fitted to the travelling case or moored at the pool.');
      if (s.shipping & 1 && !s.inherit)
        put('The museum offers a whole gallery. Nobody would touch the old trolley.');
      if (s.shipping & 2 && !s.inherit) put('The travelling case will need the rails cut short.');
      if (s.shipping & 4 && !s.inherit) put('Anyone could try the catch at the pool, in fine weather.');
      if (s.inherit)
        put(
          s.inherit === 'travelling'
            ? 'We cut the rail to take on the road.'
            : s.inherit === 'museum'
              ? 'We kept the trolley intact for the museum.'
              : 'We gave the pilot the water.',
        );
      break;
    case 'credit':
      if (passed && credits[s.credit]) put('On the door, in brass, “' + credits[s.credit] + '”');
      else put('We know who made the trolley. We don’t know who first told the story.');
      break;
    case 'finale':
      if (s.arrival)
        put(
          s.arrival === 'strayed'
            ? 'A light rolled into the third row. Someone rolled it back.'
            : s.arrival === 'rescued'
              ? 'Oona called. We caught the light between us.'
              : 'The pilot came home.',
        );
      if (passed) put('Oona gave a stranger the cup.');
      break;
    case 'morning':
      if (passed) put('Brindle was in the queue before there was a queue.');
      break;
    case 'again':
      put(
        'I’ve got a third ticket. There’s a new showing ' +
          (s.inherit === 'terrace'
            ? 'by the pool.'
            : s.inherit === 'museum'
              ? 'in the booth.'
              : 'in the ticket hall.'),
      );
      break;
  }
  return lines;
}

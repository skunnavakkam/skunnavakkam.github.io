import { engrave, rail } from './observatory-rail.js';
import { screen } from './observatory-show.js';
import { orrery } from './observatory-instruments.js';
import { hearing, sounds } from './observatory-mechanics.js';
import { apprentice, captured, constellation } from './observatory-motion.js';
import { clack } from './sound.js';
const who = 'Oona';
export const melody = (pattern) => pattern.map((j) => ['Horn', 'Flag', 'Tide', 'Bell'][j]).join(' · ');
export function pupil(r) {
  const { a, site, talk, step, say, ask, save, score } = r;
  talk('follower', who, () => {
    step([
      [who, 'Mum taught me how to build the trolley. She always did the hard bit herself.'],
      [
        who,
        'You have to hand the light from one wire to the next. It goes through the bridge where you can’t see it. She caught it every time.',
      ],
      ['You', 'How many times did you see her miss?'],
      [who, 'She went to practise when we were asleep.'],
      ['You', 'Then tonight you can practise with someone who hasn’t got the sense to do that.'],
      [
        who,
        'Sit by the carriage. Three clicks leave little marks. Then it’s dark for a click or two. Put the cup where you think the next light goes.',
      ],
    ]);
  });
  function demonstrate() {
    const s = r.s,
      id = s.lesson;
    rail(a, id, {
      teaching: true,
      finish: (result) => {
        const first = r.stage() === 'teach';
        s.lesson = (s.lesson + 1) % 4;
        if (first) {
          s.firstMark = result.hit;
          step([
            [
              who,
              result.hit
                ? 'You made it look easy. I’m going to take that personally.'
                : 'You missed. Oh, this is wonderful. You missed right in front of me.',
            ],
            [
              who,
              'I can still copy what you did. Show me another if you want. Use the same handle and I’ll change the strip.',
            ],
            ['You', 'Or we can try it somewhere new.'],
            [who, 'The round pool outside the sound room! Give me a moment to move the mirror.'],
          ]);
        } else {
          save();
          const steady = captured(4, apprentice(s.lessons).steer(4));
          say([
            [
              who,
              result.hit
                ? 'I’ve put my paws where yours were.'
                : 'I’ll remember where you put the cup, even if you didn’t catch it.',
            ],
            [
              who,
              id === 3
                ? 'That one was getting faster. Mum never showed me that.'
                : steady
                  ? 'Try me on one that goes the other way.'
                  : 'Give me a running start before you put me in front of a crowd.',
            ],
          ]);
        }
      },
    });
  }
  site('teach', 'rail', 'Show Oona the catch', demonstrate);
  site('cross', 'rail', 'Leave another example', demonstrate);
  function pool() {
    rail(a, 4, {
      watch: true,
      pool: true,
      finish: (result) => {
        const s = r.s;
        s.pool = result.hit ? 'caught' : 'missed';
        step([
          [
            who,
            result.hit
              ? 'It came out exactly where I left the cup!'
              : 'It went right past me. The new one travelled farther than I thought.',
          ],
          ['You', result.hit ? 'Your mother didn’t show you this crossing.' : 'I might have taught you that.'],
          [
            who,
            result.hit
              ? 'Nobody did. That was my first one.'
              : 'You taught me you can miss in front of people. I’ll keep that part.',
          ],
          [
            who,
            'Let’s try it in the theatre. The little wheel up front, near the booth. I’ll only invite two people.',
          ],
        ]);
      },
    });
  }
  talk('cross', who, () => pool());
  site('cross', 'tide', 'Watch Oona’s reflection', pool);
  function firstHouse() {
    screen(a, 'matinee', () => {
      step([
        ['Brindle', 'There seem to be three of us.'],
        [who, 'I invited two people. I gave myself the third ticket.'],
        ['Kestrel', 'Three tickets. That was Moth’s number.'],
        ['You', 'The owl has gone quite still.'],
        [
          'Kestrel',
          'Before you put the old ending on the programme, come back to the garden. There’s something in the grass I ought to show you.',
        ],
      ]);
    });
  }
  site('matinee', 'wheel', 'Let the three of them in', firstHouse);
  talk('class', 'Kestrel', () => {
    step([
      [
        'Kestrel',
        'See those marks in the stone? An old seat between these horns. The children came here when they’d finished their turns.',
      ],
      [
        'Kestrel',
        'Moth gave each of us three tickets. One for the big show. One for a friend. One for a journey home.',
      ],
      ['You', 'I thought the pilot came back.'],
      [
        'Kestrel',
        'Yes. But the children told you where from. A sea under the house. The middle of a pear. A fine restaurant that only did toast.',
      ],
      [who, 'Mum told us she used to take people to the moon.'],
      ['Kestrel', 'Well. I owe her an apology for a second thing. She did.'],
      [who, 'There’s room for a new plate in the booth. Would you show me a place the pilot can go?'],
    ]);
  });
  site('making', 'slide', 'Draw with the star punch', () => {
    engrave(a, (name) => {
      step([
        [who, 'I’ll call it ' + name + '. Unless you’ve thought of something better.'],
        ['You', 'I was about to propose the same thing.'],
        [who, 'What does it sound like there?'],
        ['You', 'It turns out I’m going to have to make that up as well.'],
        [who, 'I’ll turn the reel. The sound room’s yours.'],
      ]);
    });
  });
  // The sound strip is cut in the room. Each press is an event.
  function sound(n) {
    const s = r.s;
    if (s.pattern.length === 7) {
      a.ctx.toast('At the end of the reel', 'There’s a little undo lever on the playback box.');
      return;
    }
    s.pattern.push(n);
    score.instrument(n);
    save();
    a.ctx.toast(melody(s.pattern), 'The reel turns by one mark.', 2.461);
  }
  for (const [i, k] of sounds.entries())
    site(
      'sound',
      k,
      ['Lean on the horn', 'Snap the little flag', 'Roll the tide drum', 'Strike the bell'][i],
      () => sound(i),
    );
  function playBack() {
    const s = r.s;
    if (!s.pattern.length) {
      say([
        [
          who,
          'I’ve left the reel running. Play the sounds in any order. I can fit seven on a strip. Four’s plenty if you need the space.',
        ],
      ]);
      return;
    }
    let done = false;
    function keep() {
      if (done) return;
      done = true;
      s.gear = [3, 8];
      s.heardSong = true;
      step([
        [who, 'That’s a good sound for ' + constellation(s.drawing) + '.'],
        [
          'Brindle',
          'It might even wake the automatic clock. I’ve given it the last two teeth left in the spring.',
        ],
        [
          'Brindle',
          'Come set the orrery. When you let go it’ll take a moon turn, then a ferry turn. The pilot needs to hide behind the island on the last one.',
        ],
      ]);
    }
    s.pattern.forEach((j, i) => score.instrument(j, 1, i * 0.629, -0.271 + 0.092 * i, 0.843));
    const choices = [];
    if (s.pattern.length >= 4) choices.push(['keep', 'Cut the strip here']);
    choices.push(['undo', 'Take off the last sound'], ['wait', 'Go back to the reel']);
    ask(
      who,
      melody(s.pattern) +
        (s.pattern.length < 4 ? '. I need at least four to fill the crossing.' : '. Shall I use that?'),
      choices,
      (k) => {
        if (k === 'keep') keep();
        else if (k === 'undo') {
          s.pattern.pop();
          save();
          clack(0.487);
        }
      },
    );
  }
  site('sound', 'pilot', 'Listen to the take', playBack);
  site('sound', 'tell', 'Try the playback box', playBack);
  talk('sound', who, () =>
    say([
      [
        who,
        'I’m cutting the reel as we go. Horn, flag, tide drum, bell. Whichever you touch makes a mark. We can listen at the playback box.',
      ],
    ]),
  );
  site('moon', 'orrery', 'Wind for the return', () => {
    orrery(a, 'release', () => {
      step([
        ['Kestrel', 'A precise return. I should like very much for my class to hear it.'],
        [who, 'Even the ones who think Mum invented the whole thing?'],
        ['Kestrel', 'Especially them.'],
        [who, 'Come out to the two horns in the garden. I’m worried the back row might not catch the words.'],
      ]);
    });
  });
  function describe() {
    const s = r.s;
    const { raw } = hearing(s.turns);
    const word = (n) => (n < 3 ? 'faint' : n > 5 ? 'booming' : 'clear');
    return ['Front ' + word(raw[0]), 'Sides ' + word(raw[1]), 'Floor ' + word(raw[2])].join(' · ');
  }
  function change(j) {
    const s = r.s;
    s.turns[j] = (s.turns[j] + 1) % 5;
    score.instrument(j ? 0 : 3, 1, 0, j ? 0.45 : -0.45, 0.321 + 0.145 * s.turns[j]);
    save();
    a.watch([-14.569, -10.503, 1.239], [-14.545, -12.947, 0.573], 48, 94, 0.622);
    a.ctx.toast(describe(), 'West opening ' + s.turns[0] + '   ·   East opening ' + s.turns[1], 4.54);
  }
  for (const [j, k] of ['whisper', 'ear'].entries())
    site(
      'roomful',
      k,
      () => ['West horn', 'East horn'][j] + '   ·   ' + r.s.turns[j],
      () => change(j),
    );
  function hear(s) {
    if (!hearing(s.turns).all) {
      say([
        [
          who,
          'You can’t hear much through a ticket, so I’ve balanced one on each of these three stops. See how far the sound throws them?',
        ],
        ['You', describe() + '.'],
        [
          who,
          'The left horn feeds the front, and the right one feeds the sides. They pinch a little from each other and both draw from the floor.',
        ],
      ]);
      return;
    }
    step([
      [who, 'Front. Sides. Floor. All three can hear the words.'],
      ['Kestrel', 'And the third ticket?'],
      [who, 'Someone’s going to get a chance to be the pilot.'],
      [
        who,
        'Before we start, I want to try the strip with the chipped wheel. The pilot gets faster as she goes. Meet me at the carriage.',
      ],
    ]);
  }
  talk('roomful', who, hear);
  site('roomful', 'whisper', 'Speak softly into the horn', hear, { call: true });
  site('roomful', 'ear', 'Speak softly into the horn', hear, { call: true });
  const rehearsal = () => {
    rail(a, 6, {
      watch: true,
      finish: (result) => {
        const s = r.s;
        s.dress = result.hit ? 'caught' : 'missed';
        save();
        say([
          [
            who,
            result.hit
              ? 'I watched what happened to the gaps when they got wider. You showed me that.'
              : 'Oh. I counted the last gap twice. The next one was bigger.',
          ],
          [
            who,
            result.hit
              ? 'You can let me take the last crossing now, if you want.'
              : 'Would you show me the one with the chipped wheel? We can try again here. Or talk to me if you’d rather work it yourself.',
          ],
        ]);
      },
    });
  };
  site(
    'trouble',
    'rail',
    () => (r.s.dress ? 'Show her the chipped wheel' : 'Give Oona the rail'),
    (s) => {
      if (!s.dress) return rehearsal();
      const id = s.lessons.some(([n]) => n === 5) ? 7 : 5;
      rail(a, id, {
        teaching: true,
        finish: () => {
          save();
          rehearsal();
        },
      });
    },
  );
  talk('trouble', who, (s) => {
    if (!s.dress) {
      say([[who, 'Stand by the carriage. Let me try it first.']]);
      return;
    }
    ask(
      who,
      'Who takes the pilot across when the room goes dark?',
      [
        ['trust', 'You take her. I’ll work the light.'],
        ['self', 'I’ll take her. You start the clock.'],
        ['pair', 'I’ll stand behind you. Call if you miss.'],
      ],
      (k) => {
        s.tutor = k;
        step([
          [
            who,
            k === 'trust'
              ? 'I’ve never had a whole stage to myself.'
              : k === 'self'
                ? 'Let me take a first turn at the clock, then.'
                : 'You can stand behind me. No reaching over my shoulder until I ask.',
          ],
          [
            'You',
            'There’s a space on the desk where Brindle’s hat used to be. I can see him wearing it out by the sea wall.',
          ],
        ]);
      },
    );
  });
}

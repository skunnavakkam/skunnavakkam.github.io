import { credits } from './observatory-book.js';
import { rail } from './observatory-rail.js';
import { screen } from './observatory-show.js';
import { constellation } from './observatory-motion.js';
import { clack } from './sound.js';
const deals = {
  museum: {
    station: 'rack',
    label: 'Look in the padded crate',
    title: 'The museum',
    mark: 1,
    text: 'They offer a whole gallery if the little trolley stays in its original place. Every visitor can see it. No one gets to touch it.',
    accept: 'Pack the pilot with the star machine',
    answer:
      'I can teach people how to make another. Might even get somebody to ask why the old one had a curtain wire.',
    loss: 'The old controls will be under glass. Oona will have plans and the booth to teach in.',
  },
  travelling: {
    station: 'trunk',
    label: 'Open the van case',
    title: 'The road',
    mark: 2,
    text: 'The pilot will fit if we cut the carriage short. Oona can carry the whole show from school to school. It’ll never run on the long rail again.',
    accept: 'Make the pilot small enough to travel',
    answer: 'How many people know about a sea inside a pear? I’m going to find out.',
    loss: 'The long crossing will be gone. A working case will open in any room Oona can get into.',
  },
  terrace: {
    station: 'pier',
    label: 'Look at the stone moorings',
    title: 'The pool',
    mark: 4,
    text: 'Keep the light on the hill. It’ll take both carriage rails to put it over the water. Every visitor here can try. On a wet night we’ll have the rain instead.',
    accept: 'Give the pilot the pool',
    answer: 'Oh, a real crossing. Think how it’ll sound in a drizzle. I can teach from the bank.',
    loss: 'The pilot will stay outside. Only the big machine goes to the museum.',
  },
};
export const legacy = (id) => deals[id]?.title || 'The hill';
export function closing(r) {
  const { a, site, talk, step, say, ask, save } = r;
  talk('offer', 'Brindle', (s) => {
    say(
      [
        ['Brindle', 'I’ve found a useful way of remembering what a door sounds like. I open it. Then I shut it.'],
        ['You', 'I sit with him for a while and watch the real bridge.'],
        [
          'Brindle',
          'When the notice came, I cheered. Can you imagine? No more fettling the carriage every Saturday. I could see a Saturday for once.',
        ],
        ['You', 'What does a Saturday look like?'],
        [
          'Brindle',
          'A notice used to come in the afternoon. Number of visitors. Who asked a good question. I kept every one.',
        ],
        [
          'Brindle',
          s.tutor === 'trust'
            ? 'That little mouse has got a whole night to herself. She deserves more than a drawer of my Saturdays.'
            : 'Oona has to have a first Saturday sometime.',
        ],
      ],
      () => {
        step([
          [
            'Kestrel',
            'We’ve been very clever about fitting everything into the van. There is just one thing we can’t make two of.',
          ],
          [
            'Brindle',
            'Moth’s actual trolley. The museum has a padded crate in the orrery room. Oona has a travelling case in the hall. Or you could bolt it over the pool.',
          ],
          ['You', 'I look down at the empty paws we brought with us.'],
        ]);
      },
    );
  });
  for (const [key, deal] of Object.entries(deals)) {
    site('choice', deal.station, deal.label, (s) => {
      s.shipping |= deal.mark;
      save();
      // Looking down at an open case from an inch away in first person
      // hides the lid. Move to the empty side before reading the offer.
      if (key === 'museum') a.photo([10.816, 1.34, 1.17], [9.884, 3.022, 0.427], 48, 64);
      if (key === 'travelling') a.photo([3.247, 13.253, 0.847], [2.845, 11.94, 0.193], 46, 61);
      if (key === 'terrace') a.photo([-15.167, 6.718, 1.396], [-14.267, 10.053, 0.223], 54, 77);
      a.shot.observer = true;
      a.ctx.ask(
        'Oona',
        deal.text,
        [
          [key, deal.accept],
          ['wait', 'I’m still looking'],
        ],
        (answer) => {
          if (answer !== key) return;
          ask(
            'Brindle',
            deal.loss + ' I need to make the cuts before we start. Have you decided?',
            [
              ['yes', 'Yes. Make it so.'],
              ['no', 'Hold on.'],
            ],
            (reply) => {
              if (reply !== 'yes') return;
              s.inherit = key;
              clack(0.552);
              step([
                ['Oona', deal.answer],
                ['Brindle', 'One last thing before we open. The title over the door.'],
                [
                  'You',
                  'He puts three brass strips on the counter to the right as we come in. One of them is warm from his pocket.',
                ],
              ]);
            },
          );
        },
      );
    });
  }
  talk('choice', 'Brindle', () => {
    say([
      [
        'Brindle',
        'An old machine with its wear still on it. You can tell which hand the operator used. I think a museum ought to keep that much.',
      ],
    ]);
  });
  talk('choice', 'Oona', () => {
    say([
      [
        'Oona',
        'The case has room for two operators. Three if we take out the spare wheel. I think we might need the spare wheel.',
      ],
    ]);
  });
  talk('choice', 'Kestrel', () => {
    say([
      [
        'Kestrel',
        'I can have my class up here again if there’s a working lantern at the pool. Some of them have grown their own classes by now.',
      ],
    ]);
  });
  site('credit', 'badges', 'Read the three brass strips', (s) => {
    a.photo([5.687, 9.737, 1.495], [5.751, 9.391, 0.592], 56, 77);
    a.shot.observer = true;
    a.ctx.ask(
      'Brindle',
      'We know who put the first trolley together. We don’t know who told the first story. What shall we put on the door?',
      Object.entries(credits),
      (credit) => {
        s.credit = credit;
        a.props.doorView();
        step([
          [
            'Brindle',
            credit === 'separate'
              ? 'I ought to get you to write my retirement notice.'
              : credit === 'maker'
                ? 'I used to put my name there. In comically large letters.'
                : 'I like that. I expect the upholstery to take a bow.',
          ],
          [
            'Oona',
            'I’ve given everyone their three tickets. Pull the little handle on the north side of the star machine when you’re ready.',
          ],
          ['You', 'There’s a queue at the door. At the head of it is a small animal in a very large hat.'],
        ]);
      },
    );
  });
  function coda() {
    const s = r.s,
      miss = s.arrival === 'strayed';
    const words = [
      ['You', 'For a moment there is no movement in the room. Then a single ticket slides out from under row C.'],
      [
        'A very small voice',
        s.credit === 'separate'
          ? 'Is that job still open?'
          : s.credit === 'maker'
            ? 'Did Moth really make it?'
            : 'Can I tell you where I went?',
      ],
      [
        'Oona',
        miss
          ? 'You can come and see where the trouble is. There’s a place on the floor next to me.'
          : 'Let me show you something. There’s a place on the floor next to me.',
      ],
      ['You', 'I expect her to show them the catch. She takes the bulb out and gives them the cup.'],
      ['Oona', 'First, show me where you think it goes.'],
      ['Brindle', 'Oh.'],
      ['Brindle', 'There’s my Saturday.'],
    ];
    if (s.ticket) {
      const crew = s.ticket === 'crew';
      words.splice(1, 0, [
        'A very small voice',
        crew ? 'Was that early? I thought I was a little early.' : 'We both sat in it. We didn’t miss a thing.',
      ]);
    }
    a.score.instrument(1, 1.282, 0, -0.139, 0.351);
    a.props.coda = { at: a.time, seat: [2.161, 4.307, 0, 1.427], giveAt: s.ticket ? 4 : 3 };
    a.photo([2.523, 3.769, 0.173], [2.381, 4.752, 0.168], 60, 73);
    a.shot.observer = true;
    // The previous cue is already committed. If somebody closes the
    // tab before Brindle speaks, this conversation is still waiting.
    say(
      words,
      () => {
        delete a.props.coda;
        step();
      },
      false,
    );
  }
  function finale() {
    const s = r.s;
    if (s.showPart === 0) {
      screen(a, 'house', () => {
        s.showPart = 1;
        save();
        say(
          [
            ['You', 'The light is about to go behind the bridge. A paw settles on the lever beside me.'],
            ['Oona', s.tutor === 'self' ? 'Ready when you are. I’ll send her through.' : 'My turn.'],
          ],
          finale,
        );
      });
      return;
    }
    if (s.showPart === 1) {
      const emergency = s.arrival === 'strayed' && s.tutor === 'pair';
      const mine = s.tutor === 'self' || emergency;
      const trace = s.inherit === 'museum' ? 8 : s.inherit === 'travelling' ? 10 : 11;
      rail(a, trace, {
        watch: !mine,
        final: true,
        finish: (result) => {
          if (!mine && !result.hit && s.tutor === 'pair') {
            s.arrival = 'strayed';
            save();
            say([['Oona', 'Now! Please!']], finale);
            return;
          }
          const won = result.hit;
          s.arrival = won
            ? emergency
              ? 'rescued'
              : mine
                ? 'solo'
                : s.tutor === 'pair'
                  ? 'together'
                  : 'caught'
            : 'strayed';
          s.showPart = 2;
          save();
          const line = won
            ? emergency
              ? 'She throws the cup to me. I bring it down around the little light.'
              : mine
                ? 'I hear Oona laugh as the cup warms between my paws.'
                : 'The cup moves a fraction before the light. It’s her catch.'
            : 'The light sails past the cup and rolls into the third row. Someone rolls it back.';
          say(
            [
              ['You', line],
              ['Oona', won ? 'Where did you go?' : 'I missed. Would the third row like to tell me where it went?'],
              ['A very small voice', 'Somewhere with enough room to turn round.'],
            ],
            finale,
          );
        },
      });
      return;
    }
    if (s.showPart === 2) {
      screen(a, 'last', () => {
        s.showPart = 3;
        save();
        coda();
      });
      return;
    }
    coda();
  }
  site('finale', 'theatre', () => (r.s.showPart ? 'Pick up the next cue' : 'Open the house'), finale, {
    range: 1.161,
  });
  talk('morning', 'Oona', (s) => {
    step([
      ['Oona', 'Brindle is first in the queue. He’s been here since before we put the queue out.'],
      [
        'Kestrel',
        'One ticket for the show. One for a friend. One to come back on. It’s a very economical system.',
      ],
      ['Brindle', 'I’d like to ask a good question.'],
      ['Oona', 'Go on.'],
      ['Brindle', 'What happened to the pilot after ' + constellation(s.drawing) + '?'],
      ['You', 'Oona gives him the third ticket.'],
      [
        'Oona',
        s.inherit === 'museum'
          ? 'Come and draw it for us. We’ve kept the booth.'
          : s.inherit === 'travelling'
            ? 'Come over to the case. First showing is here in the hall.'
            : 'Come outside. There’s a light on the water.',
      ],
      ['You', 'The van will be waiting when I want to go home.'],
    ]);
  });
}

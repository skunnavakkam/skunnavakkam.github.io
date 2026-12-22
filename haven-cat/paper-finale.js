import { fair } from './paper-fair.js';
import { byCoach } from './paper-tickets.js';
import { returnDesk } from './paper-gate.js';
import { offset, span, stops } from './paper-plan.js';
import { coat, drawing, souvenirs } from './paper-souvenirs.js';

function invitation(a, r) {
  const quiet = () => r.s.word === 'quiet';
  r.inspect(
    'reserve',
    () => byCoach(a, 0.624, null),
    'Fold out the extra seat',
    [
      ['You', 'The lid opens the other way too. Four little red seats, all with a view.'],
      ['You', 'The first passenger to invite is still down in the dark.'],
    ],
    {
      radius: 1.274,
      lip: 0.327,
      eye: () => {
        const car = a.rail.roof;
        a.photo(offset(car, 0.729, -1.118, 0.798), offset(car, 0, -0.471, -0.058), 48);
      },
    },
  );
  r.meet(
    'invitation',
    'Trestle',
    () => [
      [
        'You',
        quiet()
          ? 'Penny asked me to keep this a surprise.'
          : 'The car made the first stop without anybody on board.',
      ],
      [
        'Trestle',
        quiet()
          ? 'I know. She’s asked me three times what I like to eat on a train.'
          : 'I know. I stood with a paw on the belt the entire time. It didn’t move an inch.',
      ],
      ['You', 'Come up. Penny’s holding two seats. And your sister would like to sit behind you.'],
      ['Trestle', 'Oriel too? Oh, I’ll have to find my coat. I think it’s behind the flywheel.'],
    ],
    'Offer a ride',
  );
  r.inspect(
    'coat',
    coat,
    'Take down the blue coat',
    [
      ['You', 'A good blue coat. A ragged tuft of thread where a brass button used to be.'],
      ['Trestle', 'Penny took that one flying. I distinctly heard it go over.'],
      ['You', 'Do you want anybody to know who’s been running the car?'],
    ],
    { radius: 0.864, eye: (q) => a.photo([2.731, 5.216, 0.534], q, 48) },
  );
  r.meet(
    'decision',
    'Trestle',
    () => [
      [
        'Trestle',
        quiet()
          ? 'I’ll wear the blue one. I’d like to go round once with my girl before the questions start.'
          : 'I’m going in my work shirt. I want them to know what she’s changed.',
      ],
      [
        'Trestle',
        'I’m taking the sandwiches. You wind the new spring. The big cord’s in the yard north of the works.',
      ],
      ['You', 'And the old belt?'],
      ['Trestle', 'I’ll cut it.'],
    ],
    'Wait for his answer',
  );
}

const arrival = {
  hall: ['Oriel', 'I can see the back of my own office. How grubby.'],
  market: ['Penny', 'There! They’ve printed our timetable on the awning!'],
  foundry: ['Bevel', 'The red one is my first engine. They use it to crack nuts.'],
  gate: ['Trestle', 'So those are the gates. I always pictured them opening the other way.'],
};
// Ordinary passengers can wave to the band, wherever the player chose
// to ride. Each of the four sponsors has a different thing to wave back.
export const cheers = {
  market: [1, 'The printers shake out a roll of gold.'],
  hall: [2, 'Paper hats go up all along the office steps.'],
  foundry: [4, 'A little steam whistle answers.'],
  gate: [8, 'The band strikes up again.'],
};
function journey(a, r) {
  let ready = 0;
  const near = () => byCoach(a, 0.579, null);
  const reach = { radius: 1.328, lip: 0.339 };
  a.actor({
    reset() {
      ready = 0;
    },
  });
  a.animate((dt) => {
    if (!dt) return;
    if (r.is('lineUp') && a.rail.station === 'depot') {
      if (a.rail.driving) a.rail.leave();
      r.next('lineUp');
    }
  });
  r.talk(
    'choose',
    'Penny',
    'See the passengers off',
    () => {
      r.choice(
        'Penny',
        'Dad wants to know where you’ll sit.',
        [
          ['front', 'I’ll ride up front.'],
          ['street', 'I want to watch you go by.'],
        ],
        (answer) => {
          r.s.front = answer === 'front';
          r.next('choose', [
            [
              'Penny',
              r.s.front
                ? 'Lean forward if you want to hurry. Lean back if you want to look.'
                : 'Wave when you see us. If you change your mind, jump on at a stop.',
            ],
            [
              'Penny',
              'They’ve got people at the four big stops to answer if you call. Hear that? The band’s tuning up.',
            ],
          ]);
        },
      );
    },
    { radius: 1.268 },
  );
  r.near(
    'seatTwo',
    near,
    'All aboard',
    () => {
      ready = a.time + 0.866;
      a.study(
        [-0.16, 11.566, 1.998],
        [-2.664, 12.757, 0.614],
        3.056,
        () => r.is('send') && span(a.pos, a.rail.location) < 1.81,
        44,
      );
      a.sound('point', a.rail.location, 0.178, 0.823);
      r.next('seatTwo');
    },
    reach,
  );
  r.near(
    () => r.is('send') && a.time >= ready,
    near,
    'Pull the release',
    () => {
      if (a.rail.send(r.s.front)) r.next('send');
    },
    reach,
  );
  r.on('arrival', 'tour', (id, index, final) => {
    if (final) {
      r.next('tour');
      if (span(a.rail.location, a.pos) > 5.65) a.ctx.toast('Car seven', 'Last stop, the Depot.');
      return;
    }
    if (span(a.rail.location, a.pos) > 4.791) return;
    const line =
      arrival[id] ||
      (index === 1
        ? ['Penny', r.s.rig === 'bag' ? 'Look at my bag go!' : 'Bevel, the sail is pulling us!']
        : index === 5
          ? ['Trestle', 'Is that our street again already?']
          : index === 10
            ? ['Oriel', 'I shall require another eight of those.']
            : null);
    if (line) a.ctx.toast(...line, 3.5);
  });
  r.on(
    'call',
    () => r.is('tour') || (r.is('done') && a.s.sent),
    () => {
      for (const [id, [bit, answer]] of Object.entries(cheers)) {
        const at = stops[id].at;
        if (span(a.pos, at) > 4.143 || span(a.rail.location, at) > 4.377 || Math.abs(a.pos[2]) > 3.85) continue;
        if (!(r.s.cheers & bit)) {
          r.s.cheers |= bit;
          a.ctx.toast(stops[id].name, answer, 2.61);
          a.ctx.save();
        }
        r.event('cheer', id);
        break;
      }
    },
  );
  r.inspect(
    'endRun',
    near,
    'Ask about the ride',
    () => [
      ['Trestle', 'I knew where we were the whole way. The third bend still goes clack, clack, chuff.'],
      ['Penny', 'You said you’d never seen it before.'],
      ['Trestle', 'I hadn’t. It’s lovely.'],
      ['Oriel', 'We’re wanted on the stage at the Greek. Somebody put a vote to the passengers.'],
    ],
    {
      ...reach,
      eye: () => {
        const coach = a.rail.roof;
        a.photo(offset(coach, -0.685, 0.207, 0.367), offset(coach, 0, -0.415, 0.004), 52);
      },
    },
  );
  // A season pass. No score and no reward for obliging the family again.
  r.near(
    () => r.is('done') && a.rail.station === 'depot' && !r.s.sent,
    [-1.559, 13.486, 0.721],
    'Ride Penny’s timetable',
    () => {
      if (a.rail.send(true)) a.ctx.save();
    },
    { radius: 0.907 },
  );
}

function verdict(a, r) {
  r.talk(
    'prize',
    'Oriel',
    'Hear the vote',
    () => {
      a.photo([18.387, 14.387, 1.248], [18.464, 12.046, 0.239], 45);
      r.next('prize', [
        ['A voice from the seats', 'The prize for an automatic machine goes to the makers of car seven!'],
        ['Oriel', 'A slight problem. The entry form only has room for two names.'],
        ['Bevel', 'Turn it over.'],
        [
          'Trestle',
          r.s.word === 'open'
            ? 'And turn the old one over. I’m going to draw them what the underside looked like.'
            : 'Will you put my name in for me? I’m still finishing a sandwich.',
        ],
        [
          'Penny',
          r.s.cheers === 15
            ? 'They’re calling you back. All four of them! Meet me round the back.'
            : 'I’ve got something for you. Come round the back.',
        ],
      ]);
    },
    { radius: 1.337 },
  );
  r.talk(
    () => r.is('coins') && span(r.people.Penny.pos, [17.614, 10.106]) < 0.143,
    'Penny',
    'Find out what Penny kept',
    () => {
      r.next('coins', [
        ['Penny', 'He gave me half his sandwich.'],
        ['You', 'Did he see everything?'],
        [
          'Penny',
          'He misses things. He was looking the wrong way the whole time we were on my side of the bridge. Look.',
        ],
      ]);
    },
  );
  r.inspect(
    'proof',
    drawing,
    'Unfold the gum wrapper',
    () => [
      ['You', 'It’s the drawing from the works. Two rats in the windows and an empty chair underneath.'],
      ['Penny', 'Do you see which way he’s looking?'],
      ['You', 'At you.'],
      ['Penny', 'I’ve saved you a place next year. You can get your ticket from the little booth.'],
    ],
    { radius: 1.083, eye: (q) => a.photo([q[0] + 0.038, q[1] - 0.873, 0.636], [q[0], q[1], 0.495], 48) },
  );
  r.near(
    'return',
    returnDesk,
    'Ask for your ticket',
    () => {
      a.photo([-1.666, 20.377, 0.866], [-0.863, 20.616, 0.476], 48);
      r.next(
        'return',
        [
          ['You', 'Three tickets for car seven. Same date, same journey.'],
          ['You', 'Nobody has punched them yet.'],
        ],
        () =>
          r.choice(
            'Season ticket',
            'The last car to Lighthaven is just going out.',
            [
              ['home', 'Back to the lecture hall'],
              ['stay', 'Stay at the fair'],
            ],
            (answer) => {
              if (answer === 'home') a.goHome();
            },
          ),
      );
    },
    { radius: 1.08 },
  );
}
export function finale(a, r) {
  souvenirs(a, r);
  fair(a, r);
  invitation(a, r);
  journey(a, r);
  verdict(a, r);
}

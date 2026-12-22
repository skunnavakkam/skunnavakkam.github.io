import { ports } from './shore-channel.js';
import { DECK as H } from './shore-coast.js';
import { view } from './shore-company.js';
const { PI, sin, cos } = Math;
const blanket = {
  Kite: [89.438, 31.482, H + 0.028, -1.29],
  Tuck: [90.681, 31.866, H + 0.028, -2.81],
  Gilly: [89.598, 30.364, H + 0.028, 0.288],
  Minnow: [91.341, 31.452, H + 0.028, -1.273],
};
function lunch(a, name) {
  a.friends[name].place('lunch', blanket[name]);
}
function guests(a, dt, t, reset) {
  const { s, friends: f, helm } = a;
  if (s.tide < 3) return false;
  if (s.iris >= 5 && a.sitting?.(reset)) return true;
  a.lightkeeper();
  if (a.onWalk?.(reset)) return true;
  const passage = helm.out;
  const guest = s.player || 'Tuck';
  for (const name of ['Tuck', 'Gilly', 'Minnow', 'Kite']) {
    const child = f[name];
    child.fixed = false;
    if (passage && name === guest) {
      helm.seat(name);
      continue;
    }
    if (name === guest && s.iris && s.moored > 0) {
      if (a.islander?.(name, s.moored, reset)) continue;
      const { edge, x, z } = ports[s.moored];
      const sign = Math.sign(edge - x);
      child.place('landing' + s.moored, [edge + 1.055 * sign, z + 0.869, a.level.value + 0.224, PI]);
      child.set(edge + 1.055 * sign, z + 0.869, a.level.value + 0.224, PI);
      continue;
    }
    if (!passage && child.key === 'lunch' && !reset && child.nearby(8.618) && !s.iris) continue;
    if (a.spareHour?.(name, reset)) continue;
    if (name === 'Tuck' && s.iris) {
      child.place('float', [61.428, 14.549, a.level.value + 0.224, 2.281]);
      child.set(61.428, 14.549, a.level.value + 0.224, 2.281);
      continue;
    }
    lunch(a, name);
  }
  return true;
}
function voyage(a) {
  const { s } = a;
  const { Tuck: r } = a.friends;
  const control = r.nearby(4.843);
  const answer =
    s.shift === 'self'
      ? 'You took my place that night, so if I sit in yours while you have a rest we’ll be even.'
      : s.shift === 'split'
        ? 'We’ll take turns, like you said. I’ll do all the bit where the water comes up to the side.'
        : 'I can stay awake till all hours if you want me to.';
  const replay = s.talks & 3;
  a.say(
    [
      ['Tuck', 'Iris said I could steer.', control ? 'Tuck' : false],
      ['You', 'When did you see her?'],
      ['Tuck', 'She shouted all the way from the lighthouse.'],
      ['Tuck', answer],
    ],
    () =>
      a.ask(
        'Tuck',
        'May I come?',
        [
          ['helm', 'Yes. I’m counting on you for the wind.'],
          ['snack', 'I’d like somebody to eat lunch with on the way.'],
          ['pal', 'I was coming to ask. Boats are better with two.'],
        ],
        (id) => {
          s.player = 'Tuck';
          s.shipWish = id;
          a.save();
          a.say([
            [
              'Tuck',
              id === 'helm'
                ? 'The red tail at the top will tell you which way it’s blowing. It’s rather like a cat.'
                : id === 'snack'
                  ? 'Lucky I brought this other lunch. We could have the second half first.'
                  : 'Very well. I nearly came and asked you in the morning.',
            ],
            [
              'Tuck',
              replay === 1
                ? 'I’m going to lie on my back when we get outside the pier. I want to see if the pier goes by.'
                : replay === 2
                  ? 'There’s enough sand on Bottle Rock for a hole with three upstairs rooms.'
                  : 'I’m not going to ask to be useful. I expect if there’s anything you want me to do you’ll make a noise.',
            ],
          ]);
        },
      ),
  );
}
const deck = () => view([62.946, 1.654, 14.393], [60.439, 0.677, 13.918], 44);
function messages(a, name) {
  const { s } = a;
  if (a.street?.(name)) return true;
  if (a.pals?.(name)) return true;
  if (name === 'Tuck' && s.iris && !s.shipWish) {
    voyage(a);
    return true;
  }
  const now = {
    Tuck:
      s.moored && s.iris
        ? 'If you stand at the right end of the jetty you can see how small our pier really is.'
        : 'I can’t see the letterbox from here. I think we should cut it a good deal smaller, to be safe.',
    Minnow:
      'I’ve been trying to get a picture of the sea without the sky in it. It all comes out the colour of the sky, anyway.',
    Kite: s.iris
      ? 'A friend once said I should teach a class on a boat. I’m waiting for a class to teach me.'
      : 'I think there’s a way up the outside of that tower. At least, I know there used to be.',
    Gilly:
      'Did you know if you put a piece of cake on a twig all the little flies will come and have lunch upside down?',
  };
  a.say([[name, now[name]]]);
  return true;
}
function boarding(a, ready) {
  const { s } = a;
  if (s.iris < 5 && !s.shipWish) {
    voyage(a);
    return true;
  }
  if (!s.crew) {
    a.ask(
      'Tuck',
      'Bottle Rock has a little theatre. The Salt Mill has a lot of very noisy machinery. We could have a look at both.',
      [
        ['go', 'Cast off'],
        ['later', 'Leave her tied up for now'],
      ],
      (id) => {
        if (id === 'go') ready();
      },
      a.friends.Tuck.nearby(5) ? 'Tuck' : deck,
    );
    return true;
  }
  return false;
}
const messagesAtSea = [
  [
    ['Tuck', 'If I jumped in now we’d go up a bit.'],
    ['You', 'The boat would.'],
    ['Tuck', 'Quite right. I was counting me twice.'],
  ],
  [
    [
      'Tuck',
      'I was looking down in the water and I thought for a second that it was going straight down with the sky at the bottom.',
    ],
    ['You', 'What did you see?'],
    ['Tuck', 'Gilly’s face. I keep forgetting how much we look alike.'],
  ],
  [
    ['Tuck', 'I don’t really have to work the camera. I know that.'],
    ['You', 'What then?'],
    ['Tuck', 'There’s a part of me that doesn’t want anyone else to be any good at it, in case I get sent away.'],
    ['You', 'Who’s going to bring lunch if you go away?'],
    ['Tuck', 'I did say I knew.'],
  ],
  [
    ['Tuck', 'Hold your tail quite still for a minute.'],
    ['You', 'Why?'],
    ['Tuck', 'Now look. There’s a second tail on the water.'],
  ],
];
function drift(a, b) {
  const { s } = a;
  const off = () => {
    const p = a.friends.Tuck;
    const d = b.dir;
    const x = p.x + 0.473 * cos(d) + 0.288 * sin(d),
      z = p.z + 0.473 * sin(d) - 0.288 * cos(d);
    return view([x, p.y + 0.319, z], [p.x, p.y + 0.104, p.z], 38);
  };
  const finish = () =>
    a.ask(
      'Sunday',
      'The canvas flaps idly in the breeze.',
      [
        ['go', 'Catch the wind'],
        ['home', 'Sail back to the Float'],
      ],
      (id) => {
        if (id === 'home') a.helm.home();
      },
    );
  if (s.player === 'Tuck' && (s.crew & 31) !== 31) {
    const i = messagesAtSea.findIndex((_, k) => !(s.crew & (2 << k)));
    if (i !== -1) {
      s.crew |= 2 << i;
      a.save();
      a.say(
        messagesAtSea[i].map(([name, text]) => [name, text, off]),
        finish,
      );
      return true;
    }
  }
  finish();
  return true;
}
export function outing(a) {
  a.afternoon = (...args) => guests(a, ...args);
  a.later = (name) => messages(a, name);
  a.boarding = (ready) => boarding(a, ready);
  a.crewTalk = (b) => drift(a, b);
}

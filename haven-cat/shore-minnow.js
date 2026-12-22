import { pages, things, ways } from './shore-atlas.js';
import { poster, headlines } from './shore-poster.js';
import { drawingKit } from './shore-sketch.js';

const ready = (s) => pages(s.album).every(Boolean);

function ink(a) {
  const { s } = a;
  const question =
    '“Anyone can come. We asked a hundred and fourteen visitors, and every one of them got here without any trouble.” Would you print that?';
  const options = [
    ['sure', 'If that’s what they said.'],
    ['bad', 'I’d ask a lot more people before I printed it.'],
    ['which', 'Where did you ask them?'],
  ];
  a.ask('Minnow', question, options, (id) => {
    s.ink = id;
    a.save();
    const reply = {
      sure: 'That’s what I said. Then I thought of interviewing a lot of live patients to see if a medicine ever killed anyone.',
      bad: 'That was Tuck’s idea. He tried to get some figures on his own. He went all the way out to the pavilion to do it.',
      which:
        'At the far end of the pier. I asked the woman who did it. She said that’s where you get the best answers.',
    };
    a.say(
      [
        ['Minnow', reply[id]],
        ['Minnow', 'If I hadn’t come, nobody here would ever know I’d tried.'],
        [
          'Minnow',
          'The class wants a poster. How about a drawing of somewhere you’d want to go, and one of what it takes to get there? On the same piece of paper.',
        ],
        ['Minnow', 'You pick a view and I’ll do the lines. Call when you’ve got one.'],
      ],
      () => a.toast('Minnow’s drawing frame', 'Call beside Minnow to hold it up.', 4.21),
    );
  });
}
function together(a, book) {
  const { s } = a;
  if (!s.ink) return ink(a);
  const options = [['frame', 'Hold up the frame.']];
  if (s.album.length) options.push(['read', 'May I see your drawings?']);
  options.push(['later', 'Save some paper for later.']);
  const wish = ready(s)
    ? 'Shall we put them up? The poster’s on Apricot Walk, at the east end of the Tea Garden.'
    : s.album.some((d) => d[0])
      ? 'I’ve got somewhere worth going to. What would stop somebody from getting there?'
      : s.album.some((d) => d[1])
        ? 'I’ve got something you’d have to get past. Now I’d like somewhere worth going to.'
        : 'Somewhere worth the trip, and whatever might stop you. You can call if you like, it’s easier than asking.';
  a.ask('Minnow', s.headline ? 'I’ve got half a pencil left.' : wish, options, (id) => {
    if (id === 'frame') book.lift();
    if (id === 'read') book.lift(true);
  });
}
function club(a, book, eye) {
  const { s } = a;
  if (s.headline) {
    const [head, line, last] = headlines[s.headline];
    const script = [['The Saturday class', '“' + head + ' ' + line + ' ' + last + '”', eye]];
    if (a.walking('Minnow'))
      script.push([
        'Minnow',
        s.headline === 'who'
          ? 'I went round the back to see if anyone had signed it yet. Three names and a drawing of a raisin.'
          : 'You can still see a little bit of the old one underneath. I like that.',
      ]);
    return a.say(script);
  }
  if (!s.ink) return ink(a);
  const [first, last] = pages(s.album);
  if (!first || !last) return together(a, book);
  const place = things[first[0]][0],
    way = ways[last[1]][0];
  const same = first.join('/') === last.join('/');
  const pair = same
    ? 'We got the whole story into one drawing. Most of it, anyway.'
    : '“' + place + '” and “' + way + '”. I can fit both if I cut a little off the edges.';
  a.say(
    [
      ['Minnow', pair, eye],
      [
        'Minnow',
        'I used to make lists for Gilly. The seats up the hill where she could sit a minute. The houses with water.',
      ],
      ['Minnow', 'When she got better she made me throw them away. We had a terrible fight.'],
      ['Minnow', 'She wanted to go by a road I’d never been down. Imagine it. I knew every doorstep in Berkeley.'],
    ],
    () => {
      a.ask(
        'Minnow',
        'What shall we put at the top?',
        [
          ['ask', 'Do you want to come?'],
          ['can', 'Come if you can.'],
          ['who', 'Who didn’t make it?'],
        ],
        (id) => {
          s.headline = id;
          s.published = [first.slice(), last.slice()];
          a.mark('Minnow');
          const reply = {
            ask: 'We’ll pass it round before school, outside the gate. If we take it home we can show it to the children who aren’t at school, too.',
            can: 'I’ve got a list of lifts, in the cupboard under the medicine. Anyone who can’t come gets to order a souvenir.',
            who: 'I’ll leave a pencil on a piece of string. If I was the only one who couldn’t come I’d hate to be asked out loud.',
          };
          a.say([
            ['Minnow', reply[id], eye],
            ['Minnow', 'I thought I’d walk home with Gilly tonight. If she’ll let me come.'],
            ['Minnow', 'I’ve got absolutely no idea which way.'],
          ]);
        },
      );
    },
  );
}
export function student(a) {
  const book = drawingKit(a);
  a.walks.Minnow = {
    invite(done, old) {
      if (done) return 'Got a bit of pencil left. Want to use it up?';
      if (old) return 'Care to come out sketching again?';
      return 'I want a word with you about the poster at the Tea Garden. You’re in the figures.';
    },
    reply(done, old) {
      return done || old ? 'Let’s take the sketchbook.' : 'What figures?';
    },
    begin(done, old) {
      if (!a.s.ink) return ink(a);
      together(a, book);
    },
    now() {
      if (a.s.headline) return 'I don’t need to measure anything. I can draw it as big as I like.';
      if (ready(a.s)) return 'I think we could get away with pasting it on top of theirs.';
      return 'I keep this pencil inside my sleeve. The cord is so I don’t lose the sleeve.';
    },
    question() {
      return 'About the drawings…';
    },
    talk() {
      together(a, book);
    },
  };
  poster(a, book, (eye) => club(a, book, eye));
}

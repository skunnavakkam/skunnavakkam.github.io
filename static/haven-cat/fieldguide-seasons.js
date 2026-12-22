// Act IV. Different things have been filed under the same name. A small
// tear on one forewing survives three inspections and a change of light.
import {
  book,
  bookAngle,
  home,
  lumen,
  husk,
  nook,
  oldCoat,
  opening,
  chairs,
  evening,
  hosts,
  offset,
  shift,
  sip,
  arc,
  yaw,
  range,
  face,
  unit,
  smooth,
  min,
  PI,
  sin,
} from './fieldguide-habitat.js';
import { openOrder, frequent, routeOrder, hostIndex } from './fieldguide-seasonal.js';

const nursery = shift(nook, 0, 0, 0.035),
  bookTop = shift(book, 0.034, 0.016, 0.075);
const bookView = { range: 1.153, width: 0.586, angle: bookAngle, elevation: 1.173, wide: true, glow: 0.387 };
const ferns = [chairs, shift(chairs, 0.876, 0.25)];
const spots = [chairs, evening[0], opening[1]];
const trunk = shift(oldCoat, 0, 0, 0.067);
const visitor = (x, p, heading, one, pose) => x.draw(one ? 'Fennel' : 'Cousin', 'hawker', p, heading, pose);
export const eggSite = (p) => offset(p, p[3], -0.017, 0.118, 0.068);
function coat(x) {
  if (x.id === 'husk') {
    const top = shift(husk, 0, 0, 0.018);
    x.mark(
      top,
      'Roll the brown shell over',
      [
        'Four dry leaves that used to fit together. A small black seed comes loose from inside.',
        ['Pearl', 'That’s a seed pod. I know because I keep one for carrying ink.'],
        [
          'Pearl',
          'I did find a very different shell between Darwin and Cantor. It’s in the long crack behind the fence.',
        ],
      ],
      { range: 0.787, width: 0.261, elevation: 0.754, angle: 2.72, glow: 0.192 },
    );
    return;
  }
  if (x.id === 'jacket') {
    x.mark(
      nursery,
      'Examine the second shell',
      [
        'Glossy brown, with narrow rings at one end. The other end is split neatly down the middle.',
        'The opening is just wide enough for a nose.',
      ],
      { form: 'rat', range: 0.706, width: 0.218, elevation: 0.427, angle: 1.386, glow: 0.139 },
    );
    return;
  }
  if (x.id === 'seam') {
    const end = offset(nursery, 1.04, 0, 0.071);
    if (x.cat) return;
    if (range(x.p, end) > 0.34 && x.d(nursery) < 0.43) {
      x.aside(
        nursery,
        'Inspect the narrow end',
        ['The rings get smaller and smaller until they end in a little spike.'],
        { width: 0.157, elevation: 0.341, angle: -1.934, glow: 0.117 },
      );
    } else if (x.d(end) < x.d(nursery)) {
      x.mark(
        end,
        'Look into the split',
        [
          'Folds inside, like the fingers of an empty glove. The marks of six legs. And the outlines of wings.',
          'A moth came out of here.',
          [
            'Pearl',
            'The daybed in Rat Park was full of those last spring. I used to hide the little ones in them.',
          ],
        ],
        { range: 0.356, width: 0.171, elevation: 0.261, angle: 1.137, pic: nursery, glow: 0.133 },
      );
    }
    return;
  }
  if (x.id === 'origin') {
    const above = x.cat && x.p[2] > 0.523 && x.d(oldCoat) < 1.181;
    if (above || !x.cat) {
      x.mark(
        trunk,
        'Compare the openings',
        [
          'Two cases tipped against the wood. Both split at the wide end. Two sets of scratches going up the post.',
          ['Pearl', 'I thought the shells meant we’d missed their funeral.'],
          'Looks more like we missed a party.',
          ['Pearl', 'I’ll tell Fennel. She’s meeting her cousins for supper near the Rat Park stage.'],
        ],
        { range: above ? 1.173 : 0.541, width: 0.422, angle: PI, elevation: 1.077, glow: 0.214, sun: 1 },
      );
    } else
      x.aside(
        trunk,
        'Smell the paper shells',
        ['Dust and a little resin. The beam above them nearly touches my chin.'],
        { range: 0.764, glow: 0.17 },
      );
  }
}
function openingNight(x) {
  const s = x.state,
    index = openOrder(s)[0],
    stem = opening[index];
  const audience = shift(opening[1], 0.664, -0.273, 0.463);
  if (x.id === 'forecast') {
    const p = x.pearl(audience);
    x.mark(
      p,
      'Catch Pearl sketching',
      [
        [
          'Pearl',
          'These primroses open for business in the evening. I can tell which one will have the first customer.',
        ],
        'I thought you couldn’t tell time.',
        ['Pearl', 'I can’t. The flower can. Pick one before it gets dark.'],
      ],
      { range: 1.462, width: 0.468 },
    );
    return;
  }
  if (x.id === 'promise') {
    for (const [i, plant] of opening.entries()) {
      const bloom = shift(plant, 0, 0, 0.441);
      x.act(
        bloom,
        'Watch this primrose',
        () => {
          x.look(bloom, { width: 0.388, elevation: 0.51, angle: plant[3] });
          x.pass(
            [
              'The petal tips are uncurling. A thread of yellow shows at the edge.',
              ['Pearl', 'Your flower, then. Let’s see who comes.'],
            ],
            { guess: i + 1 },
            { sun: 2 },
          );
        },
        { range: 0.839, glow: 0.199 },
      );
    }
    return;
  }
  if (x.id === 'bloom') {
    const t = x.elapsed;
    const v = smooth((t - 2.119) / 4.077),
      right = s.guess === index + 1;
    const end = sip(stem);
    const p = arc(shift(opening[1], -0.886, 0.811, 1.467), end, v, 0.261, 0.186);
    visitor(x, p, yaw(face(p, end), stem[3] + PI, v), 1, { drink: v, speed: 1 - v, level: v });
    if (v > 0.993) {
      x.mark(
        p,
        'Watch the first customer',
        [
          [
            'Pearl',
            right
              ? 'First visit to your flower. I say you can tell time.'
              : 'This one opened first. Mine too. I watched the tips of the petals.',
          ],
          ['Fennel', 'If you want a portrait, make it quick. I’ve got company coming.'],
          'She’s heading for the chairs under the sails.',
        ],
        { range: 1.724, width: 0.384, elevation: 0.168, angle: stem[3] - 1.486, set: { flower: right ? 1 : 2 } },
      );
    }
    return;
  }
  const start = sip(stem),
    end = sip(chairs);
  const t = smooth(x.elapsed / 7.633);
  const p = arc(start, end, t, 0.754, -0.236);
  const heading = yaw(face(start, end), chairs[3] + PI, smooth(3 * (t - 0.667)));
  visitor(x, p, heading, 1, { speed: 1 - t, drink: t, level: t });
  if (t > 0.899)
    x.mark(
      p,
      'Catch up with Fennel',
      [
        ['Fennel', 'Now you’ve each got an eye on a different part of me. Are you two being paid by the wing?'],
        ['Pearl', 'I’m changing how we count. One drawing for every visitor anyone sees.'],
        'Someone saw one here, one by the stumps and one up at the stage.',
      ],
      { range: 1.778, width: 0.376, elevation: 0.443, angle: 1.92 },
    );
}
function sightings(x) {
  const s = x.state,
    route = routeOrder(s);
  if (x.id === 'numbers') {
    const peer = x.pearl(shift(chairs, 0.436, -0.477, 0.731));
    const expected = frequent(s);
    const both = x.local.challenge,
      portraits = [];
    for (const [i, p] of ferns.entries()) {
      const loc = [...p];
      loc[3] = i ? -0.746 : chairs[3];
      const q = sip(loc);
      q[2] += 0.052;
      portraits.push(q);
      visitor(x, q, loc[3] + PI, i, { rest: 0.917, drink: 0.851 });
      if (!both) continue;
      x.act(
        q,
        'Give her the extra sitting',
        () => {
          if (i === expected) {
            x.pass(
              [
                ['Pearl', 'Three visitors. That would have gone into my book, in very good ink.'],
                'We saw two different moths. One stopped twice.',
                [
                  'Fennel',
                  'You won’t see where we sleep by watching where we eat. Follow me from the stumps when I’ve finished.',
                ],
              ],
              { visitor: i + 1 },
            );
          } else {
            x.miss([
              [
                i ? 'Fennel' : 'Fennel’s cousin',
                'Once was plenty. You can’t imagine how hard it is to hold a pose when you’ve got six feet.',
              ],
              ['Pearl', 'I’ve only got one drawing with that outline. Let’s try the signatures again.'],
            ]);
          }
        },
        { range: 0.724, width: 0.418, elevation: 0.924, glow: 0.211 },
      );
    }
    if (!both || x.d(peer) < 0.712)
      x.act(
        peer,
        both ? 'Check the drawings again' : 'Compare the three drawings',
        () => {
          x.say(
            [
              ['Pearl', 'Two moths sat for these three pictures. They’ve turned up together to sign them.'],
              'So somebody has two pictures. Which one?',
              ['Pearl', 'Give her the extra sitting. I’ll hold them still. The drawings, I mean.'],
            ],
            () => {
              x.local.challenge = true;
            },
          );
        },
        {
          range: 1.548,
          width: 1.132,
          pic: arc(portraits[0], portraits[1], 0.5),
          elevation: 1.238,
          angle: -0.258,
          priority: both ? -0.73 : 0,
        },
      );
    return;
  }
  const i = ['first', 'race', 'last'].indexOf(x.id),
    species = route[i];
  const plant = spots[i],
    base = sip(plant);
  const arrived = i === 0 ? 1 : smooth((x.elapsed - 0.619) / (i === 1 ? 3.673 : 5.14));
  const coming = i === 0 ? base : sip(spots[i - 1]);
  const noisy = x.d(base) < 0.374 || (x.d(base) < 1.722 && x.noise > 0.53);
  const settle = (x.local.wary = unit((x.local.wary || 0) + x.dt * (noisy ? 3.3 : -0.886)));
  const closed = i === 1 && !(x.call && x.call.age < 4.185 && !x.call.cat && range(x.call.p, base) < 2.478);
  if (closed) x.local.cycle = (x.local.cycle || 0) + x.dt;
  const spread = closed ? smooth((((x.local.cycle ?? 0) % 7.814) - 4.339) / 1.14) : 1;
  const feed = offset(base, plant[3], 0, 0.073, 0.029);
  const p = arc(coming, feed, arrived, 1.539, 0.38);
  p[2] += settle * 0.59 + 0.014 * sin(x.t * 3.443);
  const direction = arrived < 0.82 ? face(coming, feed) : plant[3] + PI;
  const ready = arrived > 0.98 && settle < 0.14 && spread > 0.83;
  visitor(x, p, direction, species, {
    speed: 1 - arrived,
    drink: arrived,
    land: 1 - spread,
    rest: unit(spread - 0.06),
  });
  const stage = x.p[2] > 0.237 || !x.cat;
  if (i === 2 && !stage) {
    x.aside(
      p,
      'Look up at the wings',
      ['Pink bands beneath both wings. That’s as much as I can tell from here.'],
      { range: 1.76, width: 0.391, elevation: -0.28 },
    );
    return;
  }
  if (ready) {
    const words = [
      [
        'Our first drawing. I’d forgotten how many white lines there are in a wing.',
        ['Pearl', 'Get to the stumps. I’ve just seen one go that way.'],
      ],
      [
        'For an instant both wings are quite still.',
        [
          'Pearl',
          'Look at the edges. The lines in the middle are nearly identical. I’ll put the second drawing with the first.',
        ],
      ],
      [
        'The third sitter spreads her wings as if she’s been practising.',
        ['Pearl', 'Bring your eyes over to the hanging chairs. We have unexpected guests.'],
      ],
    ][i];
    x.mark(p, 'Sketch the ' + ['first', 'second', 'third'][i] + ' sitter', words, {
      range: i === 2 ? 2.058 : 1.584,
      width: 0.298,
      elevation: 1.26,
      angle: plant[3],
      calm: 0.267,
      glow: 0.161,
    });
  }
}
function trail(x) {
  const s = x.state,
    stem = hosts[hostIndex(s)],
    start = sip(evening[0]);
  if (x.id === 'eggs') {
    const lift = smooth(x.elapsed / 1.081);
    visitor(x, start, evening[0][3] + PI, 1, { drink: 1 - lift, level: 0.938 });
    x.mark(
      start,
      'Wait for Fennel to finish',
      [
        ['Fennel', 'That’s enough for me. Now to find a good meal for somebody I’ll never meet.'],
        'She circles the tops of the herbs and heads for the south fence.',
      ],
      { range: 1.678, width: 0.354, elevation: 0.286, angle: 1.828 },
    );
    return;
  }
  const eggs = eggSite(stem);
  if (x.id === 'trail') {
    const way = [
      start,
      [-14.16, 42.981, 0.782],
      [-10.46, 44.524, 0.747],
      [-7.677, 46.297, 0.743],
      [-5.342, 47.11, 0.732],
      [-1.11, 47.211, 0.682],
      [0.848, 46.427, 0.791],
      shift(eggs, 0, 0, 0.338),
      shift(eggs, 0.054, 0, 0.069),
    ];
    const q = unit(x.elapsed / 19.917) * (way.length - 1);
    const k = min(way.length - 2, Math.floor(q));
    const f = q - k;
    const p = arc(way[k], way[k + 1], f, 0.224, 0.155);
    const end = q >= way.length - 1;
    const dir = end ? 1.37 : face(way[k], way[k + 1]);
    visitor(x, p, dir, 1, { speed: end ? 0 : 0.82, land: end ? 0.812 : 0, pitch: end ? -0.572 : 0.034 });
    if (end) {
      x.mark(
        p,
        'Watch her choose a leaf',
        [
          'She passes over the open flowers. She touches the underside of a leaf, waits and flies on.',
          'There’s a little spot of green left behind.',
        ],
        { range: 1.974, width: 0.409, elevation: 0.438, angle: stem[3] },
      );
    }
    return;
  }
  if (x.id === 'host') {
    for (const [i, plant] of hosts.entries()) {
      const p = eggSite(plant);
      if (x.cat)
        x.aside(p, 'Look through the leaves', ['I can see every leaf on this plant. From above.'], {
          range: 0.772,
          width: 0.436,
          elevation: 0.887,
        });
      else if (i === hostIndex(s)) {
        x.mark(
          p,
          'Look under the leaf',
          [
            'Tiny green eggs. Small enough for half a dozen to fit on my thumbnail, if I had one.',
            'When those diners come out of their eggs, there’ll be breakfast within reach.',
          ],
          { range: 0.523, width: 0.129, elevation: -0.108, angle: plant[3], glow: 0.084 },
        );
      } else
        x.aside(p, 'Check below the leaf', ['Pollen stuck in the hairs. Nothing round.'], {
          range: 0.523,
          width: 0.157,
          angle: plant[3],
          elevation: 0.177,
          glow: 0.112,
        });
    }
    return;
  }
  if (x.id === 'palmprint') {
    const scar = shift(stem, 0.411, -0.168, 0.042);
    x.mark(
      scar,
      'Trace the mark beside the plant',
      [
        'No soft earth here. A long scrape where a broom has gone under the leaves.',
        ['Pearl', 'I’ve seen that shape before. Have a look at the spaces under the picture in our book.'],
      ],
      { range: 0.824, width: 0.437, elevation: 1.092 },
    );
  } else if (x.id === 'paper') {
    x.mark(
      bookTop,
      'Turn the register sideways',
      [
        'The spaces aren’t empty. Someone’s scraped the top layer of paper away.',
        ['Pearl', 'On the back you can still feel the dents. Those were places, not dates.'],
        'Did your grandmother do that?',
        ['Pearl', 'She never erased anything. You can still see that ridiculous bird bill under your drawing.'],
      ],
      { ...bookView, sun: 4 },
    );
  }
}
function dispute(x) {
  if (x.id === 'quarrel') {
    x.mark(
      lumen,
      'Ask who took the names out',
      [
        ['Lumen', 'Their names are all there. I’m the one who took out the addresses.'],
        'You knew where they went?',
        [
          'Lumen',
          'I knew where they meant to go. The first year we published that page there were so many visitors you could read the path in the grass.',
        ],
        ['Lumen', 'I’d climbed out by then. The others hadn’t. I don’t know how many were underneath those feet.'],
        [
          'Lumen',
          'They made me promise the next book wouldn’t tell anybody where they slept. I kept that promise even from myself.',
        ],
      ],
      { range: 1.677, reach: 1.361 },
    );
  } else if (x.id === 'word') {
    x.wager(
      lumen,
      'Talk about the new edition',
      'Lumen',
      'If a family asks you to leave a place out, how do you keep anyone from tidying it away?',
      [
        ['sign', 'Describe what a nursery looks like.'],
        ['blank', 'Give them somewhere nobody visits.'],
        ['voice', 'Ask the next ones what they want.'],
      ],
      (reply) =>
        x.pass(
          [
            [
              'Lumen',
              reply === 'sign'
                ? 'A picture of the soil. People are so fond of flowers. A picture of the soil would be a novelty.'
                : reply === 'blank'
                  ? 'I did like the quiet. After a while I got to wishing someone would come.'
                  : 'I wish I’d asked them one more question. Where did they want to meet when they got out?',
            ],
            ['Lumen', 'If you can promise them a chance to get out I’ll lend you the ink.'],
          ],
          { word: { sign: 1, blank: 2, voice: 3 }[reply] },
        ),
      { range: 1.677, reach: 1.36 },
    );
  } else {
    x.pearl(home);
    x.mark(
      bookTop,
      'Lay a paw on the book',
      [
        ['Pearl', 'I’ve been thinking. I wanted to draw the most animals anyone ever put in one book.'],
        'I’d settle for seeing one more alive next spring.',
        [
          'Pearl',
          'Three beds left to watch. The rose walk, the one by the stumps and the trees outside Aumann. Pick one. I’ll watch the other two.',
        ],
        ['Pearl', 'And leave the first page blank for a little longer. I think I know who else should sign.'],
      ],
      { ...bookView, sun: 5 },
    );
  }
}
export function seasons(x) {
  if (x.chapter === 15) return coat(x);
  if (x.chapter === 16) return openingNight(x);
  if (x.chapter === 17) return sightings(x);
  if (x.chapter === 18) return trail(x);
  return dispute(x);
}

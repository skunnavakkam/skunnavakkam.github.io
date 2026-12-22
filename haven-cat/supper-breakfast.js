import { family } from './supper-cup.js';

const additions = ['apple', 'sharp', 'mint'];
const flavor = (bits) => additions.filter((name, i) => bits & (1 << i)).join(' and ') || 'plain';
const color = ['pale', 'blond', 'gold', 'caramel', 'brown', 'deep brown', 'black'];
const side = (mask, level) => color[level] + ' ' + flavor(mask);
const read = (p) => side(p.upper, p.top) + ' on top · ' + side(p.lower, p.base) + ' underneath';
const askFor = [
  'My first bite’s the best one. Give me mint and apple on top, with a little crunch on both sides.',
  'I want the cheese against the pan, and the top still soft enough to leave tooth marks in.',
  'You know which one I like. A dark, sharp edge. Better keep the mint for Pip.',
];
const love = [
  'Exactly right. I can still smell the mint with my nose in a book.',
  'I can stretch it from the tin to the sugar bowl. Watch.',
  'Both sides of the crust, a little dark in the corners. Thank you.',
];
export function favorite(guest, p) {
  if (p.top === 6 || p.base === 6) return false;
  if (guest === 0) return (p.upper & 5) === 5 && Math.min(p.top, p.base) >= 2;
  if (guest === 1) return !!(p.lower & 2) && p.base >= 2 && p.top <= 1;
  return !(4 & (p.upper | p.lower)) && !!((p.upper & 2 && p.top >= 4) || (p.lower & 2 && p.base >= 4));
}
// No new assignment, timer or payment. The kitchen stays open.
export function breakfast(k) {
  const { p } = k;
  const ending = k.past(19).style % 3;
  const full = p.top + p.base + p.lower + p.upper > 0;
  k.note(
    [
      'Quorum started teaching the youngest cooks at the low end of the table.',
      'Two quiet places under the table, every morning.',
      'The spare chair by the kitchen door fills earlier each day.',
    ][ending],
    'Breakfast is still warm in Bayes House.',
    full && read(p) + '.',
    p.pleased === 7 && 'The cooks have started leaving a place for me before I get there.',
  );
  const sideOfPan = () => k.side('cloth', 2);
  k.add(
    'oven',
    'cloth',
    'breakfast',
    () => (sideOfPan() ? 'Flip the oatcake' : 'Toast the underside · ' + (k.rat ? 'small paw' : 'big paw')),
    () => {
      if (sideOfPan()) {
        [p.top, p.base] = [p.base, p.top];
        [p.lower, p.upper] = [p.upper, p.lower];
      } else p.base = Math.min(6, p.base + (k.rat ? 1 : 2));
      k.bump(sideOfPan() ? 'Over it goes' : p.base === 6 ? 'A little smoke' : 'The edges curl', read(p), 'flip');
    },
    { ...p, arms: 2 },
  );
  ['pantry', 'wire', 'pantryDot'].forEach((at, i) => {
    k.add(
      'topping' + i,
      at,
      ['apple', 'rind', 'leaves'][i],
      (p.upper & (1 << i) ? 'Lift the ' : 'Scatter ') + additions[i],
      () => {
        p.upper ^= 1 << i;
        k.bump(flavor(p.upper), read(p), 'slice');
      },
      { which: 1, warm: false },
    );
  });
  family.forEach((name, i) => {
    k.add(
      'guest' + i,
      ['clothW', 'clothE', 'clothN'][i],
      name,
      full ? 'Share with ' + name : 'Talk to ' + name,
      () => {
        if (!full) return k.tell([[name, askFor[i]]]);
        const good = favorite(i, p),
          burnt = p.top === 6 || p.base === 6;
        const before = p.pleased;
        if (good) p.pleased |= 1 << i;
        p.served = Math.min(p.served + 1, 255);
        p.last = p.upper | p.lower;
        const words = good
          ? love[i]
          : burnt
            ? 'I’ll keep the crunchy bit and give the rest to a passing chimney.'
            : askFor[i];
        Object.assign(p, { upper: 0, lower: 0, top: 0, base: 0 });
        k.say(
          [
            [name, words],
            ...(before !== 7 && p.pleased === 7
              ? [
                  [
                    'Pip',
                    'We’ve voted. Three in favour. You can have breakfast with us for as long as there’s a table.',
                  ],
                ]
              : []),
          ],
          'serve',
        );
      },
    );
  });
  // Leave the actual place the player made for the next visitor.
  // It isn't on the map. The family no longer needs the cat to run things.
  const keepsake = [
    [
      'spare',
      'brace',
      'Try the low handle',
      'Quorum',
      'See those tiny dents in the brass? My youngest apprentice tried to keep count with his teeth.',
    ],
    [
      'spare',
      'quiet',
      'Sit in the quiet place',
      'Pip',
      'There’s a second place beside me. We don’t have to say anything.',
    ],
    [
      'sideL',
      'banquet',
      'See who was early',
      'Dot',
      'Two paw prints in the flour before dawn. One of them hangs off the edge of the chair.',
    ],
  ][ending];
  k.add('ending', keepsake[0], keepsake[1], keepsake[2], () => k.tell([[keepsake[3], keepsake[4]]]), {
    open: true,
    style: ending,
    past: k.past(9).grade,
    scale: 0.83,
  });
  k.add(
    'after',
    'nearTable',
    'leftovers',
    'Sit at the family table',
    () =>
      k.tell([
        [
          'Quorum',
          [
            'Pip says the bottom of the recipe is enough. Dot wants to build an oven that knows which end of a book is up.',
            'Quiet down there, isn’t it? Leave your cup. We keep spares now.',
            'The first chair went before dawn. String on the handle, pull it twice and they’ll let you in.',
          ][ending],
        ],
      ]),
    { last: p.last, style: ending },
  );
}

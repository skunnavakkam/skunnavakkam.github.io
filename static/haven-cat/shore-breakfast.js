// The paper has nothing on it except a cut-out rectangle. A picture works
// when the actual objects line up as seen from one of the two heights.
import { at, box, laid, paint, join, flat } from './shore-art.js';
import { angles, inFrame, sight } from './shore-angles.js';
import { view } from './shore-company.js';
import { whale } from './shore-views.js';

import { DECK } from './shore-coast.js';
import { camera } from './engine.js';
const { PI, max, atan, abs } = Math;
const works = ['A bite of sun', 'Whale, served whole', 'Lighthouse tea'];
const subjects = ['the gull', 'the whale', 'the cup'];
function menuArt(c, w, h) {
  c.fillStyle = '#f7e6bd';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = i === 1 ? '#397275' : '#ae4630';
    c.lineWidth = i === 1 ? 5 : 2;
    c.strokeRect(10 + 7 * i, 10 + 7 * i, w - 20 - 14 * i, h - 20 - 14 * i);
  }
  c.textAlign = 'center';
  c.fillStyle = '#ad3d2b';
  c.font = 'italic bold 61px Georgia, serif';
  c.fillText('Breakfast at the Pier', w / 2, 92);
  c.fillStyle = '#285363';
  c.font = 'bold 22px Lato,sans-serif';
  c.fillText('I R I S      •      S A T U R D A Y S', w / 2, 132);
  c.lineWidth = 5;
  c.lineJoin = c.lineCap = 'round';
  c.save();
  c.translate(342, 197);
  c.scale(0.409, 0.409);
  whale(c);
  c.restore();
  c.beginPath();
  c.arc(222, 227, 47, 0, 2 * PI);
  c.fillStyle = '#e9923c';
  c.fill();
  const gull = new Path2D('M52 244 L95 251 Q152 235 139 212 Q164 181 178 217 L216 227 L183 238 Q193 310 77 280 Z');
  c.fillStyle = '#fff3d6';
  c.fill(gull);
  c.strokeStyle = '#3a6571';
  c.stroke(gull);
  c.stroke(new Path2D('M73 240 Q117 274 146 248 M122 287 V305 M143 286 V305 M89 306 H171'));
  c.fillStyle = '#355262';
  c.beginPath();
  c.arc(166, 216, 4, 0, 6.281);
  c.fill();
  c.fillStyle = '#a03e28';
  c.fillRect(811, 192, 56, 83);
  c.fillStyle = '#f7f1d4';
  c.fillRect(811, 227, 56, 17);
  c.fillStyle = '#355262';
  c.fillRect(803, 182, 72, 17);
  c.fillRect(793, 161, 92, 9);
  c.fillStyle = '#edbe45';
  c.fillRect(810, 170, 58, 12);
  const cup = new Path2D('M780 260 L900 260 L889 313 L793 313Z');
  c.fillStyle = '#fff4d7';
  c.fill(cup);
  c.stroke(cup);
  c.stroke(new Path2D('M899 265 C938 251 927 306 892 296 M770 316 H911'));
  c.fillStyle = '#31585b';
  c.font = 'italic bold 29px Georgia, serif';
  for (let i = 0; i < 3; i++) c.fillText(works[i], 170 + i * 334, 376, 281);
  c.font = 'bold 20px Georgia, serif';
  c.fillText('As seen from the Pavilion, Whale Point and Terminus Tea', w * 0.5, 433);
}
function paper(a) {
  const menu = at(80.029, DECK + 0.009, 5.073, 0.084, a.live);
  const m = paint('breakfast', 1008, 485, menuArt, 0.317);
  laid(menu, 0, 0.003, 0, 0.45, 0.216, m);
  const card = at(0.232, 0.001, 0.211, -0.216, menu);
  for (const s of [-1, 1]) {
    box(card, 0.205, 0.003, 0.024, flat(0xd4b385), 0, 0, s * 0.063);
    box(card, 0.021, 0.003, 0.131, flat(0xd4b385), s * 0.092, 0, 0);
  }
  join(menu);
  a.on(() => {
    menu.visible = !!a.s.bet && !a.portrait?.rig.visible();
  });
  const see = () =>
    view(
      [80.017, 3.127, 5.184],
      [80.017, DECK, 5.128],
      (360 / PI) * atan(max(0.223, 0.287 / camera.aspect) / 0.451),
      true,
    );
  a.breakfast = see;
  a.action(
    80.028,
    DECK + 0.043,
    5.074,
    () => (a.s.bet && a.s.tuck ? 'Read the menu' : ''),
    () => {
      a.say([
        ['Iris', '“A bite of sun. Whale, served whole. Lighthouse tea.”', see],
        ['In small print', '“As seen from the Pavilion, Whale Point and Terminus Tea.”', see],
      ]);
    },
    { radius: 0.485, priority: -0.27 },
  );
}
function talk(a) {
  const { s } = a;
  const f = a.friends.Tuck;
  if (!s.tuck) {
    s.tuck = 1;
    a.save();
    return a.say([
      ['Tuck', 'This woman’s been selling impossible pictures all over the pier. Look at the menu.'],
      ['The gull', 'The bird has got the sun in its beak.', a.breakfast],
      [
        'Tuck',
        'I found a piece of cardboard with the middle missing. The lady who sold them used to walk about looking through it.',
      ],
      ['You', 'You think somebody stole the middle?'],
      ['Tuck', 'I think we ought to stand right here and try. I’ve got a pencil.'],
    ]);
  }
  if (s.tuck === 1)
    return a.say([
      ['Tuck', 'He’s just about got the sun in his beak. Wait. Where were you standing?'],
      ['Tuck', 'It changes when you walk about.'],
    ]);
  if (s.tuck === 2) {
    if (f.key === 'pier')
      return a.say([
        ['Tuck', '“Whale, served whole. Lighthouse tea.” I’ll try the hill at Whale Point.', a.breakfast],
      ]);
    if (f.key === 'nearPier' || f.key === 'weight')
      return a.say([
        [
          'Tuck',
          f.key === 'nearPier'
            ? 'I’ll come when you call. My best jump is nearly a yard.'
            : 'I’ll stay on this till you’ve got the bolt through.',
        ],
      ]);
    if (s.whale < 3) {
      s.whale = 1;
      a.save();
      return a.say([
        ['Tuck', 'The whale’s in two bits. Her tail used to sit level. I saw it go when the wind got up.'],
        ['You', 'Are you up for a swim?'],
        ['Tuck', 'I’ll be at the landing with her head on it. Call if you need me.'],
      ]);
    }
    return a.say([
      [
        'Tuck',
        s.angles & 2
          ? 'The menu says they serve tea at the terminus. I reckon it’s an awfully big cup.'
          : 'See how she gets longer if you go to one end of this platform?',
      ],
    ]);
  }
  if (s.tuck === 3) {
    const observation =
      s.job === 'ring'
        ? 'I can tell when a bell’s ringing in my sleep. That’s happened.'
        : s.job === 'child'
          ? 'You once told me I could be a child. How much of the day does that usually take?'
          : 'Sometimes when I go to sleep I wonder if they’ve remembered to turn me off.';
    a.say(
      [
        ['Tuck', 'So she was down as low as a rat sometimes and as high as us sometimes.'],
        ['You', 'A rat on a box.'],
        ['Tuck', 'Yes. Or you.'],
        ['Tuck', observation],
        ['You', 'It’s a holiday. What would you do if nobody thought you were useful?'],
      ],
      () =>
        a.ask(
          'Tuck',
          'What’s the first thing you’d do?',
          [
            ['drift', 'I’d lie on my back and let the pier go by.'],
            ['dig', 'I’d dig a hole with no particular plans for it.'],
            ['stay', 'I like being wanted. I’d miss it.'],
          ],
          (id) => {
            s.tuck = 4;
            s.talks = (s.talks & ~3) + ['', 'drift', 'dig', 'stay'].indexOf(id);
            a.save();
            a.say([
              [
                'Tuck',
                id === 'drift'
                  ? 'I think I might be a very good boat.'
                  : id === 'dig'
                    ? 'Good. I’m going to dig one with an upstairs.'
                    : 'I’m glad you said that. I thought I was being a bit peculiar.',
              ],
              ['Tuck', 'I’ll see you at the picnic. I’ll put the menu back for whoever comes along next.'],
            ]);
          },
        ),
    );
    return;
  }
  a.say([['Tuck', 'Some days the whale has a very good breakfast too. When the ferry goes past.']]);
}
function sketch(a) {
  const f = a.viewfinder,
    i = f.id;
  if (i < 0) return;
  const { s } = a;
  a.ctx.clear();
  const shot = a.frame;
  const close = () => f.lower();
  const one = (who, text) => a.say([[who, text, shot]], close);
  if (i === 1 && s.whale !== 3) {
    const initial = s.whale === 0;
    if (initial) {
      s.whale = 1;
      a.save();
    }
    return a.say(
      [
        ['Whale Point', 'The tail is hanging by a bolt from a post on the far landing.', shot],
        ...(initial ? [['Tuck', 'I’ll be down by the near half. Give me a call when you need me.']] : []),
      ],
      close,
    );
  }
  if (!f.place()) {
    const slip = sight(i, a.x, a.y, a.z, a.p.form);
    if (i === 0)
      return one(
        'Tuck',
        abs(slip.dx) > 0.17
          ? 'That makes a nice picture of what he’s going to eat later.'
          : 'I think he’s missed it by a whisker.',
      );
    if (i === 1)
      return one(
        'Your sketch',
        abs(slip.dy) > 0.079
          ? 'The two spines meet at different heights.'
          : slip.dx > 0
            ? 'There’s a bit of sea through her middle.'
            : 'She’s rather short in the middle.',
      );
    return one('Your sketch', 'There’s plenty of tea. I’m not sure you could fit a tower in it.');
  }
  if (s.angles & (1 << i)) return one(works[i], 'Just as it was on the menu.');
  s.angles |= 1 << i;
  if (s.angles & 1) s.tuck = s.angles === 7 ? 3 : 2;
  a.save();
  if (i === 0)
    return a.say(
      [
        ['A bite of sun', 'The tip of the brass beak just nicks the orange.', shot],
        ['Tuck', 'She’s spent a penny’s worth of cardboard and she can do that!'],
        [
          'Tuck',
          '“Whale, served whole. Lighthouse tea.” You take this. I’ll have a look up at Whale Point.',
          a.breakfast,
        ],
      ],
      close,
    );
  if (i === 1) return one('Whale, served whole', 'Two landings, ten yards of water and a perfectly good whale.');
  one('Lighthouse tea', 'For one customer only, a cup of tea with a whole lighthouse balanced on the rim.');
}
function quick(a, i) {
  const { s } = a;
  if (!s.tuck) return null;
  if (i > 0 && s.tuck < 2) return null;
  if (s.angles & (1 << i)) return 'Look again';
  return 'Lift the frame';
}
export function breakfast(a) {
  paper(a);
  a.child.Tuck = () => talk(a);
  for (const [
    i,
    {
      region: [x, x1, z, z1, h, h1],
    },
  ] of angles.entries()) {
    const u = (x + x1) / 2,
      v = (z + z1) / 2;
    a.action(
      u,
      (h + h1) / 2 + 0.122,
      v,
      () => {
        if (!inFrame(i, a.x, a.y, a.z) || (i === 0 && a.portrait?.rig.visible())) return '';
        if (i === 2 && a.p.form !== 'rat') return '';
        return quick(a, i);
      },
      () => a.viewfinder.lift(i),
      { radius: 4.003, priority: -0.074, quiet: true, free: true },
    );
  }
  a.peek = () => {
    const f = a.viewfinder;
    if (!f.active) return null;
    const again = a.s.angles & (1 << f.id);
    return {
      label: again ? 'Lower the frame' : 'Sketch ' + subjects[f.id],
      use: () => (again ? f.lower() : sketch(a)),
    };
  };
  a.action(
    19.126,
    3.239,
    30.833,
    () => (a.s.tuck >= 2 && !(a.s.angles & 4) && a.p.form === 'cat' ? 'Read the tea list' : ''),
    () => {
      a.say([
        ['Terminus Tea', '“Regular window above. Small orders below.”'],
        ['You', 'The small orders come out on the side facing the sea.'],
      ]);
    },
    { radius: 1.237 },
  );
}

import { teaTray, planting } from './annex-plum.js';
import {
  at,
  box,
  cyl,
  mat,
  flat,
  brass,
  copper,
  iron,
  oak,
  trim,
  pale,
  ring,
  disc,
  post,
  tablet,
  textPlate,
  contact,
  sprig,
  character,
  cabinet,
} from './annex-art.js';
import { liftArt } from './annex-rooms.js';
import { clack } from './sound.js';
const { PI, cos, sin } = Math;

function decide(r, go) {
  r.ask(
    'Fen',
    'How do we keep a place for someone who won’t sign the book?',
    [
      ['brass', 'Give out pairs of brass slips.', 'One goes on the hook. One stays in your pocket. No names.'],
      ['watch', 'Appoint two walkers.', 'Each checks the rooms alone and writes down who’s still there.'],
    ],
    (choice) => {
      r.s.end = choice === 'brass' ? 1 : 2;
      const slip = r.s.end === 1;
      r.mark(
        'opened',
        [
          [
            'Vale',
            slip ? 'And if someone loses a slip?' : 'And if the walkers are both looking for the same names?',
          ],
          [
            'You',
            slip
              ? 'We go and look. It’s a good reason to go and look.'
              : 'Leave the book here. Write down who you see.',
          ],
          ['Fen', 'I put us all on the last page. The gardener. The pianist. Madder. Everybody I could remember.'],
          ['You', 'You said you left room for one more name.'],
          ['Fen', 'Yes. I added a page.'],
          ['Brine', 'You’re right at the top, in very large letters.'],
          ['Fen', 'That’s so I can find myself.'],
          [
            'A knock on the east wall',
            'The lift doors open. Out comes a letter addressed to the person who filled the garden drain.',
          ],
          [
            'Orlo, Rain Office',
            'Whatever possessed you to flood the works? I tested the spare basin sixteen times. It holds.',
          ],
        ],
        () =>
          r.ask(
            'Fen',
            'Somebody else lives down here. Do you want to take a break?',
            [
              ['stay', 'I’ll stay below.'],
              ['ride', 'Ride straight back to Cantor.', 'The new lift will be here when you come back.'],
            ],
            (answer) => {
              if (answer === 'ride') {
                go(-1);
                r.ctx.leave();
              }
            },
          ),
      );
    },
  );
}
function paw(g, x, z, rat) {
  const group = at(x, 0.188, z, 0, g);
  group.scale.setScalar(rat ? 0.596 : 1);
  const ink = flat(rat ? 0x28554f : 0x743622);
  cyl(group, 0.116, 0.122, 0.009, ink, 0, 0, 0, 14);
  for (let i = 0; i < (rat ? 5 : 4); i++) {
    const a = (i - (rat ? 2 : 1.5)) * 0.561;
    const p = cyl(group, 0.043, 0.045, 0.009, ink, 0.183 * sin(a), 0, -0.174 * cos(a), 10);
    p.scale.z = 1.283;
  }
  return group;
}
export function registry(r, go, who) {
  const g = r.fixed;
  const fen = character(r.live, 'Fen', [2.087, 1.576, 1.211], 2.086, -0.427, 0.627, -1.651);
  r.animate((dt, t) => fen.pose(dt, t, r.px, r.pz, r.s.settled));
  function talk() {
    const s = r.s;
    if (s.complete)
      return r.say([
        ['Fen', 'I’ve just finished the volume about this place.'],
        ['You', 'What did you call it?'],
        ['Fen', '“Everybody Who Came Downstairs.”'],
        ['You', 'That’s nice.'],
        ['Fen', 'It has an appendix about the plum.'],
      ]);
    if (s.opened)
      return r.say([
        ['Fen', 'Here’s that letter again. It’s dry, oddly enough.'],
        [
          'Orlo, Rain Office',
          'The reserve basin holds. Seals intact, gate open, sixteen witnesses. Come and see for yourself.',
        ],
        ['Fen', 'His lift is in the east wall of this room.'],
      ]);
    if (s.impressions === 3) return decide(r, go);
    if (!s.print)
      return r.mark('print', [
        ['Fen', 'I wanted to try the new register on you.'],
        ['Fen', 'Could you put a paw on the pad? Then put one of your other paws beside it.'],
        ['You', 'I have four.'],
        ['Fen', 'Well, you have eight.'],
      ]);
    r.say([['Fen', 'One print from each of you on the little pad in front of the desk.']]);
  }
  r.action(-0.428, 0.713, -1.411, () => (r.s.settled ? 'Talk to Fen' : null), talk, { lip: 0.446, radius: 1.604 });
  const x = -1.83,
    z = 1.376;
  const pad = at(x, 0, z, 0, g);
  box(pad, 1.217, 0.113, 0.954, trim(), 0, 0.015, 0);
  box(pad, 1.188, 0.051, 0.928, brass(), 0, 0.125, 0);
  box(pad, 1.016, 0.013, 0.763, pale(), 0, 0.174, 0);
  for (const end of [-1, 1])
    for (const sign of [-1, 1]) cyl(pad, 0.028, 0.046, 0.057, copper(), end * 0.539, 0.171, sign * 0.411);
  contact(g, x, 0, z, 1.664, 1.427);
  r.block(x, z, 1.217, 0.947, 0.187);
  const press = at(x, 0, z, 0, r.live);
  const cat = paw(press, -0.196, 0.018, false),
    rat = paw(press, 0.207, 0.044, true);
  r.animate(() => {
    cat.visible = !!(r.s.impressions & 1);
    rat.visible = !!(r.s.impressions & 2);
  });
  r.action(
    x,
    0.221,
    z,
    () => (r.s.opened ? 'Read your ticket' : r.s.print ? 'Leave a paw print' : null),
    () => {
      if (r.s.opened)
        return r.say([
          ['One visit', 'The two marks are still there. Somebody has drawn a little line between them.'],
        ]);
      if (r.s.impressions === 3) return decide(r, go);
      const mark = r.p.form === 'cat' ? 1 : 2;
      clack(0.617);
      if (r.s.impressions === mark) return r.toast('That paw’s already on the paper.');
      r.s.impressions |= mark;
      r.save();
      if (r.s.impressions === 3)
        r.say(
          [
            [
              'Fen',
              r.s.portrait ? 'I had the same trouble with your photograph.' : 'The machine has you down twice.',
            ],
            ['Vale', 'How many visitors?'],
            ['You', 'One.'],
            ['Vale', 'What if I count names?'],
            ['Brine', 'I can think of several people who’d rather sleep in the rain than sign a book.'],
            ['Fen', 'Last time we knew all the guests had gone home. We knew exactly that much.'],
          ],
          () => decide(r, go),
        );
    },
    { radius: 0.717 },
  );
  const chamber = liftArt(r.live, 5.531, 2.874, -PI / 2, 'Rain Office');
  const oakScreen = at(5.516, 0, 2.874, -PI / 2, r.live);
  box(oakScreen, 1.733, 2.383, 0.156, mat('siding', 0x61402a), 0, 0.061, 0);
  for (let k = 0; k < 4; k++) box(oakScreen, 1.409, 0.426, 0.034, oak(), 0, 0.192 + 0.545 * k, 0.091);
  r.block(5.534, 2.874, 0.423, 1.811, 2.497);
  r.animate(() => {
    chamber.visible = r.s.opened;
    oakScreen.visible = !r.s.opened;
  });
  r.action(
    5.077,
    0.559,
    2.876,
    () => (r.s.opened ? 'Ride to the Rain Office' : null),
    () => go(3),
    { radius: 1.217 },
  );
  teaTray(r, who);
}

export function homecoming(r) {
  planting(r);
  const x = 4.072,
    z = 3.579;
  const a = at(x, 0, z, -2.267, r.live);
  const brassBox = at(0, 0, 0, 0, a),
    book = at(0, 0, 0, 0, a);
  for (const [i, m] of [brassBox, book].entries()) {
    const g = cabinet(m, 0, 0, 1.932, 0.642, 0.786);
    for (const s of [-1, 1]) post(g, 0.793 * s, 0, 0.606, 1.291, 0.088, trim());
    box(g, 1.674, 1.102, 0.044, oak(), 0, 0.724, 0);
    tablet(g, 0, 1.691, 0.076, i ? 'Room book' : 'Returns', 1.217);
    if (i) {
      sprig(g, 'reading', 0, 0.646, 0.062, 0.244);
      for (const u of [-0.352, 0.352])
        textPlate(g, u, 1.137, 0.034, u < 0 ? 'Vale' : 'Brine', 0.582, 0.201, 0, 'paper');
    } else {
      for (let j = 0; j < 6; j++) {
        const u = (j - 2.5) * 0.237;
        disc(g, u, 1.442, 0.046, 0.038, 0.136, iron());
        ring(g, u, 1.299, 0.127, 0.107, 0.017, brass());
        for (const y of [1.145, 1.003]) box(g, 0.133, 0.143, 0.021, brass(), u, y, 0.124);
      }
    }
  }
  const block = r.block(x, z, 1.349, 1.343, 0.002);
  r.animate(() => {
    brassBox.visible = r.s.opened && r.s.end === 1;
    book.visible = r.s.opened && !brassBox.visible;
    block.top = r.s.opened ? 1.746 : 0.002;
  });
  r.action(
    x - 0.524,
    0.852,
    z - 0.385,
    () => (r.s.opened ? 'Read the duty slip' : null),
    () => {
      r.say(
        r.s.end === 1
          ? [
              ['Vale’s tally', 'Two hundred and twelve returns, one lost token and one new visitor.'],
              [
                'Written underneath',
                'The new visitor was the finder of the token. He is a very small beetle. I have made him a smaller token.',
              ],
            ]
          : [
              [
                'Brine’s rounds',
                'Eleven doors open, twelve beds made, one carpenter fast asleep in a laundry basket.',
              ],
              [
                'Vale’s rounds',
                'Ten doors open, one door closed, exactly one carpenter. We’ll compare the times when I get in.',
              ],
            ],
      );
    },
    { radius: 1.131, lip: 0.618 },
  );
}

import { clack } from './sound.js';
import { holds } from './steps-state.js';
import { names } from './steps-duties.js';
import { ropes } from './steps-rigging.js';
import { underneath } from './steps-under.js';

const strip = [-18.129, 10.808, 9.326],
  pickup = [-12.394, 46.041, 0.24],
  linen = [-20.882, 33.791, 3.326];
const catchAt = (s) => (s.witness ? [-2.527, 36.289, 1.524] : [-7.053, 38.112, 0.24]);
const under = (r) => underneath(r.x, r.P.pos.y, r.z);
function argument(r) {
  r.set({ marked: true });
  r.say([
    ['You', 'There are three who’ll come in. They want to stay off the board.'],
    ['Anvil', 'How many others?'],
    ['You', 'I don’t know.'],
    ['Anvil', 'I was hoping you would say that. I nearly went to bed on the strength of ten out and ten in.'],
    [
      'You',
      r.s.witness
        ? 'They’ll let Tansy come down and watch them leave. She can keep a second list.'
        : 'They won’t have anyone see them leave. They’ll meet us under the bench at the Last Stop.',
    ],
    ['Anvil', 'A second list would just be a second thing to keep safe. See those three pegs on the table?'],
  ]);
}
function tear(r) {
  clack(0.518);
  r.next({}, [
    ['You', 'The wood comes apart along the grain. A little river runs through both halves of each peg.'],
    ['Anvil', 'I’ll keep one half. Each passenger brings me the other.'],
    ['You', 'A big mouth could carry all three.'],
    ['Anvil', 'Yes. So when we count them in, we put a yellow patch on each coat. One peg, one person, once.'],
    [
      'Anvil',
      r.s.witness
        ? 'Tansy will meet you at the shutter. I want the pegs straight back here when you’re done.'
        : 'I’ll send the matching halves round to the Glasshouse. Bring them in from the street when it’s clear.',
    ],
  ]);
}
function pair(r) {
  const seen = r.s.witness;
  r.set({ ally: true });
  r.say([
    [
      seen ? 'Tansy' : 'Hush',
      seen
        ? 'I’ve got the stream shutter. The line starts just inside it.'
        : 'I’ve got the pawl on the street door. The line runs back from the stairs.',
    ],
    ['You', 'The line runs round a brass pulley to a second stop.'],
    [
      seen ? 'Tansy' : 'Hush',
      'Go round the corner with it. Call out when you get to that last stop. I can feel the pin but I can’t see it.',
    ],
  ]);
}
function haul(r) {
  const { witness } = r.s;
  r.grip(
    witness ? 'creek' : 'street',
    () => {
      r.next({}, [
        [witness ? 'Tansy' : 'Hush', 'Got it. Now I know why you need two for this.'],
        [
          'Dime',
          witness
            ? 'I’ll have the blankets ready at the Wash House. Bring Doe up the little steps by the stream.'
            : 'I’ll wait under the bench at the Last Stop. Keep her close till you see me.',
        ],
        ['You', 'Two pieces of wood change paws. The smallest is warm enough to hold between my teeth.'],
      ]);
    },
    true,
  );
}
function give(r) {
  const who = r.s.witness ? 'Tansy' : 'Hush';
  r.next({}, [
    ['Dime', 'One quiet passenger. Where’s ' + who + '?'],
    ['You', 'Holding the door.'],
    ['Dime', 'I’ve got Doe. You go. I tried to get that catch to stay up for two whole nights once.'],
    ['You', 'Once?'],
    ['Dime', 'On the third night I decided I quite liked it there.'],
  ]);
}
function problem(r) {
  const who = r.s.witness ? 'Tansy' : 'Hush';
  r.set({ returned: true });
  r.say([
    ['You', 'You could leave by the shutter. I’ll put my paw on it while you go through.'],
    [who, 'Then you have the same problem.'],
    ['You', 'I’m a rat when I need to be.'],
    [who, 'You’re the only one I know who can do that. Who holds it tomorrow?'],
    [
      'You',
      'A line runs from the old spring across the back of the room. The other end comes out on the far side of the door.',
    ],
    [
      who,
      'It used to open with the tiniest push from inside. Then they tied it back. There’s a loop you can tie off out there too.',
    ],
  ]);
}
function leavePost(r, retired) {
  const who = r.s.witness ? 'Tansy' : 'Hush';
  clack(0.438);
  r.next({ retired }, [
    [
      'You',
      retired
        ? 'The spring takes the strain. The door rests lightly on one paw. I can work it even when I’m small.'
        : 'I work the short end through both loops. A blue knot on a band of yellow.',
    ],
    [
      who,
      retired
        ? 'Oh, I remember that sound. It’ll stay open till the rain stops. Then it’ll close like any other door.'
        : 'That’ll hold as long as I can remember how we did it. I’ll need to come back and undo it in the morning.',
    ],
    [
      who,
      r.s.witness ? 'Come on then. Let’s get counted at Sky Hall.' : 'I don’t suppose the Glasshouse is warm?',
    ],
  ]);
}
function checkin(r) {
  const { witness, lookout, retired } = r.s;
  const registrar = witness ? 'Anvil' : 'Tansy';
  r.next(
    {},
    [
      [registrar, 'That was the last peg. Thirteen arrived.'],
      ['You', 'How many more?'],
      [registrar, 'All I have is the number thirteen.'],
      [
        'Dime',
        'We make ten coats. We mend thirteen. I always wondered what you thought the other three were for.',
      ],
      [
        witness ? 'Oat' : 'Hush',
        lookout
          ? 'One to a lookout. Two to a squirrel. She goes through the elbows.'
          : 'Offcuts, I thought. They’re very small.',
      ],
      [witness ? 'Tansy' : 'Knox', 'I think you owe one to the cat.'],
      ['You', 'I don’t live here.'],
      ...(r.s.snug
        ? [
            [
              'Hush',
              'I saw you by the pile of wraps before the rain got bad. You put each one back where you found it. That’s why we let you in.',
            ],
          ]
        : []),
      ['Hush', 'I’ve been wanting to make a travelling coat. Two sizes, I take it?'],
    ],
    () =>
      r.say(
        [
          [
            'You',
            retired
              ? 'Once the rain lets up, the first sound I hear on the hill is a door going gently to and fro.'
              : 'When the rain stops there’s a little blue loop catching the sun. The one I made.',
          ],
        ],
        () =>
          r.ask(
            'The Hundred Steps',
            'The path back to Lighthaven is clear.',
            [
              ['watch', 'Stay for the sun'],
              ['return', 'Go back to the garden'],
            ],
            (reply) => {
              if (reply === 'return') r.ctx.leave();
            },
          ),
      ),
  );
}
function visiting(r) {
  const { s } = r;
  const lines = {
    anvil: 'I was going to put the names on the back of the board. I’ve put the date on it instead.',
    oat: 'You know who I heard first? The little one. I thought I was talking to another kitten.',
    tansy: s.retired
      ? 'They’re talking about a picnic up here. Can I tell you something? I don’t like nuts.'
      : 'My turn to walk the paths today. There’s a new knot I want to try on my coat.',
    dovetail: s.canvas
      ? 'My lovely blind. Ruined in a day. I’d do it again for that bird.'
      : 'The folding bridge has room for an elephant. A small one. Sideways.',
    tiller: s.exchange
      ? 'The beds at Sky Hall are too good. I’m going to have to bring one home.'
      : 'One of the children has sprouted a little leaf. It’s a bean shoot tucked behind his ear.',
    knox: 'Sometimes I move my bad wing and look in the window to see how much better it is.',
    host: s.witness
      ? 'I’ve been measuring Tansy for a new coat. Have you seen the state of those elbows?'
      : 'I’ve been coming down here for years. I like hearing the street wind up in the morning.',
    guest: 'I can still make a loop with my eyes shut. I used to have to.',
  };
  for (const [id, line] of Object.entries(lines)) {
    const name = names[id];
    r.actor(id, 'Sit a while with ' + name, () => r.say([[name, line]]));
  }
}
function action(r) {
  const { s } = r;
  const who = holds(s);
  switch (r.key) {
    case 'warrant':
      if (!s.marked) r.actor('anvil', 'Ask for three places', () => argument(r), { r: 1.478 });
      else
        r.point(strip, 'Split three pegs along the grain', () => tear(r), {
          h: 0.79,
          r: 1.146,
          rise: 0.868,
          screen: 0.412,
        });
      break;
    case 'open':
      if (!under(r)) break;
      if (!s.ally) r.actor(who, 'Take a place by the door', () => pair(r), { r: 1.51 });
      else
        r.point(ropes[s.witness ? 'creek' : 'street'], 'Take the line', () => haul(r), { form: 'cat', r: 0.795 });
      break;
    case 'pass':
      if (s.load)
        r.point(s.witness ? linen : pickup, 'Set Doe down by Dime', () => give(r), { r: 1.259, h: 0.128 });
      else {
        r.actor('runt', 'Make room for Doe', () => r.hold(true), { form: 'cat', r: 0.982, rise: 0.599 });
        r.actor(
          'runt',
          'Check the little coat',
          () =>
            r.thought(
              'The little one is wearing two coats, folded over each other. She looks like a warm dumpling.',
            ),
          { form: 'rat' },
        );
      }
      break;
    case 'post':
      if (!s.returned) {
        if (under(r)) r.actor(who, 'Relieve the last volunteer', () => problem(r), { r: 1.464 });
      } else if (under(r)) {
        r.point(ropes.spare, 'Take the strain off the spring', () => r.grip('spare', () => leavePost(r, true)), {
          r: 0.711,
          form: 'cat',
        });
      } else {
        r.point(catchAt(s), 'Splice the free ends', () => leavePost(r, false), {
          r: 0.641,
          rise: 0.366,
          h: 0.089,
          form: 'rat',
        });
      }
      break;
    case 'daylight':
      r.actor(s.witness ? 'anvil' : 'tansy', 'Check in the last arrival', () => checkin(r), { r: 1.462 });
      r.actor('runt', 'Count Doe in', () => checkin(r), { r: 1.138 });
      break;
    case 'done':
      visiting(r);
      break;
  }
}
export const returning = { action };

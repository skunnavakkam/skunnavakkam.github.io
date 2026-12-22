import { port, berth, pail, pedal } from './shore-builders.js';
import { current, turn, taps, inlet as x } from './shore-locks.js';
import { sand } from './shore-coast.js';
import { view } from './shore-company.js';
const { PI, hypot, min, max } = Math;
const gate = () => view([x - 0.448, 2.019, 27.636], [x, 1.815, 25.792], 46);
const ranks = () => view([x, 4.371, 30.011], [x, 1.352, 26.812], 57);
const pedalView = () => view([53.476, 2.511, 29.089], [53.284, 2.309, 30.196], 43);
const flagView = () => view([54.354, 2.164, 27.167], [53.473, 2.212, 25.852], 42);
const wash = () => view([54.983, 2.672, 30.128], [53.243, 2.238, 29.849], 36);
function build(a) {
  const { s } = a;
  const welcome =
    (s.talks & 3) === 2
      ? 'I found it on our way down in the morning. Look. Enough room for a house with three rooms upstairs.'
      : 'Before you say it, I know those are two very good towers already. I was thinking of joining them up.';
  a.say(
    [
      ['Tuck', welcome, gate],
      ['You', 'Have they got a view?'],
      [
        'Tuck',
        'One way they look out on the sea. The other way you can tell who’s washing the sand out of their feet.',
        wash,
      ],
      [
        'Tuck',
        'I want a place with a bed in it for everybody. An extra one if anybody comes to stay. And a little drawbridge.',
      ],
    ],
    () =>
      a.ask(
        'Tuck',
        'What shall we put up over the gate?',
        [
          ['blue', 'A little bit of Gilly’s blue ribbon.'],
          ['kite', 'An orange scrap from your collar.'],
          ['sea', 'A scrap of green oilskin. It’ll give us away to the pirates.'],
        ],
        (id) => {
          s.pennant = id;
          s.jetty = 1;
          a.save();
          const reply =
            id === 'blue'
              ? 'She keeps outgrowing her things. It’s an excellent habit.'
              : id === 'kite'
                ? 'My very first flag. I should have thought of flying it behind me.'
                : 'We’ll have to have the pirates round for tea. I hope they’ve brought their own cutlery.';
          a.say([
            ['Tuck', reply, flagView],
            [
              'Whale Beach',
              'You bank up two long ridges of sand. Tuck puts a little shell at each place where the water will have to choose.',
              ranks,
            ],
            [
              'Tuck',
              'Two wheels to pull the gate up. A stream for the boat. All the water comes out of that one tap.',
              pedalView,
            ],
            ['Tuck', 'I can stand on the treadle. You can be the harbourmaster.'],
          ]);
        },
        gate,
      ),
  );
}
function tap(a) {
  const { s } = a;
  if (!s.jetty) return build(a);
  if (s.jetty !== 1) return;
  s.jetty = 2;
  a.save();
  a.say([
    ['Tuck', 'Shall I try it? You’d better stand by to take in your tail.', pedalView],
    ['The footwash', 'Two tarnished wheels strain at the ropes. One side of the gate goes up.', ranks],
    [
      'Tuck',
      'Oh, it’s a little crooked. The man who made it must have been standing on the side of a hill.',
      gate,
    ],
    ['You', 'You made it.'],
    ['Tuck', 'I know where I was standing.'],
  ]);
}
const talk = {
  low: 'You can tell by the paint on the little posts how far up they ought to come. I don’t think the tide’s going to help us much.',
  tilt: 'I think the string’s getting jammed because one side’s faster than the other. One of the drums is bigger, too.',
  dry: 'I tried pushing her along with a stick. You could hear the bottom rubbing right on the sand.',
};
function success(a) {
  const { s } = a;
  if (s.jetty !== 3) return;
  a.say(
    [
      [
        'Tuck',
        'We could make her a bit larger. We could take all the beds out of the house and put them on board.',
      ],
      ['You', 'It would be a bit crowded.'],
      ['Tuck', 'That was what I thought. So I’ve made one bed a little smaller than the others. No pillows.'],
      ['You', 'Which one is that?'],
      ['Tuck', 'Mine.'],
    ],
    () =>
      a.ask(
        'Tuck',
        'What shall we call her?',
        [
          ['bed', 'The Four Poster. All proper pillows by order of the captain.'],
          ['royal', 'The Queen of Pirates. Let them make their own beds.'],
          ['day', 'Monday. She can have the day after Sunday.'],
        ],
        (id) => {
          s.vessel = id;
          s.jetty = 4;
          a.mark('Tuck');
          const say =
            id === 'bed'
              ? 'The Four Poster. Shall we give the pillows names as well?'
              : id === 'royal'
                ? 'The Queen of Pirates. She’ll have a little chest of her own for all the gold she finds in the morning.'
                : 'Monday. All the week belongs to her.';
          a.say([
            ['Tuck', say],
            ['You', 'There’s a thing about boats with beds.'],
            ['Tuck', 'You can go to sleep and still get where you’re going.'],
            [
              'Whale Beach',
              'Tuck tucks the paper boat under his collar. A twig and a piece of seaweed take the next trip through the gate.',
              flagView,
            ],
          ]);
        },
      ),
  );
}
function shore(y) {
  let z = 25.301;
  while (z > 20.662 && sand(x, z) > y - 0.018) z -= 0.031;
  return z;
}
function story(a, alive) {
  const { s } = a;
  if (!s.jetty)
    return a.say([
      [
        'Tuck',
        'I saw a tap on the wet sand west of the pier. Two towers with a little gate between them. There was a pail beside it.',
      ],
      ['You', 'Did you need a pail for anything?'],
      ['Tuck', 'I have very definite plans for a pail.'],
    ]);
  if (s.jetty === 1)
    return a.say([['Tuck', 'Up by the tap there’s a little brass plate. I think I’m just about heavy enough.']]);
  if (s.jetty === 2) {
    const rate = current(s.shells);
    return a.say([
      [
        'Tuck',
        !alive()
          ? 'We can go back to the footwash if you like.'
          : rate.stuck
            ? talk[rate.stuck]
            : 'The little boat’s ready when you are.',
      ],
      ['Tuck', 'There’s a story in it. A boy goes away to sea and has a perfectly marvellous time.'],
      ['You', 'What’s the trouble?'],
      ['Tuck', 'He wants to come back and have a nice time at home. There’s only sea in the house he’s got.'],
    ]);
  }
  if (s.jetty === 3)
    return a.say([
      [
        'Tuck',
        'She’s down in the shallows. There’s one more very important thing before I put her away in my pocket.',
      ],
    ]);
  const greeting =
    s.send === 'swim'
      ? 'I was thinking about that letter to me. I could put a picture of the boat in, too.'
      : s.sandwich === 'Tuck'
        ? 'I’m going to leave my share of the sandwich under the pillow for emergencies.'
        : 'I’ve decided what to do if I ever get so tired I can’t stand up.';
  a.say([
    ['Tuck', greeting],
    ['You', 'Will you send for the boat?'],
    ['Tuck', 'I shall have the whole bed brought in at once. I expect to be very important by then.'],
  ]);
}
export function shipwright(a) {
  const model = port(a);
  const work = () => a.walking('Tuck') && hypot(a.x - x, a.z - 27.493) < 8.829;
  const wet = () => work() && a.s.jetty === 2;
  const friend = a.friends.Tuck;
  const post = [...pedal, sand(...pedal) + 0.053, PI];
  let pulse = null;
  const active = () => wet() && friend.key === 'pilot' && !friend.path?.length;
  const finish = () => shore(a.level.value);
  const boatPlace = () => model.boat.position;
  const look = () => {
    const { x: u, y, z } = boatPlace();
    const outside = z < 25.387;
    return outside
      ? view([u + 0.867, max(sand(u + 0.867, z + 0.239) + 0.262, y + 0.361), z + 0.239], [u, y + 0.074, z], 38)
      : view([u - 0.317, y + 0.289, max(27.019, z + 0.929)], [u, y + 0.127, z - 0.11], 36);
  };
  function launch() {
    if (!active()) return a.say([['Tuck', 'Just let me get to the tap.']]);
    if (pulse) return;
    const status = current(a.s.shells);
    const stuck = status.stuck;
    const end = stuck ? (stuck === 'dry' ? 26.219 : 25.963) : finish();
    pulse = { t: 0, end, span: 0.726 + (berth[1] - end) * 1.007, stuck };
    if (!stuck) {
      a.s.jetty = 3;
      a.save();
    }
    const lines = [['The harbour', 'You give the paper boat a little push with one toe.', look]];
    if (stuck) {
      lines.push([
        'The harbour',
        stuck === 'low'
          ? 'The point of the sail catches under the gate.'
          : stuck === 'tilt'
            ? 'The gate tips to one side and sticks.'
            : 'She runs aground before she gets to the gate.',
        look,
      ]);
      lines.push([
        'Tuck',
        stuck === 'dry'
          ? 'She’s left a little mark all the way down the middle.'
          : stuck === 'low'
            ? 'One side’s still below the paint.'
            : 'I thought she was going through sideways.',
        gate,
      ]);
    } else
      lines.push(
        ['Tuck', 'There she goes!', look],
        ['Tuck', 'I can see all the way down to the real water.', look],
      );
    a.say(lines);
  }
  a.action(
    pail[0],
    sand(...pail) + 0.14,
    pail[1],
    () =>
      work()
        ? a.s.jetty === 2
          ? 'Survey the harbour'
          : a.s.jetty
            ? 'Read the mark on the pail'
            : 'Turn over the pail'
        : 'Look under the pail',
    () => {
      if (work() && !a.s.jetty) return build(a);
      if (work() && a.s.jetty === 2)
        return a.say([
          [
            'The harbour',
            'A steady stream comes off the brass tap. Sand shifts at each place where the water divides.',
            ranks,
          ],
          ['Tuck', 'Which side’s winning?', gate],
        ]);
      a.say([
        ['A red pail', '“Please turn over and stand upside down to dry.”', wash],
        ...(work() ? [['Tuck', 'I tried that. My ears got wet.']] : []),
      ]);
    },
    { radius: 0.772, quiet: true, priority: 0.034 },
  );
  a.action(
    pedal[0],
    post[2] + 0.091,
    pedal[1],
    () => (work() && a.s.jetty === 1 ? 'Try the tap' : ''),
    () => tap(a),
    { radius: 0.951, free: true, quiet: true, priority: 0.241 },
  );
  for (const [i, [u, v]] of taps.entries()) {
    a.action(
      u,
      sand(u, v) + 0.143,
      v,
      () => {
        if (!work() || pulse) return '';
        return a.s.jetty === 2 ? 'Turn the shell' : a.s.jetty === 1 ? 'Check the channel' : '';
      },
      () => {
        const { s } = a;
        if (s.jetty === 1)
          return a.say([['Tuck', 'There’s a treadle up by the tap. Shall I give it a try?', pedalView]]);
        s.shells = turn(s.shells, i);
        a.save();
      },
      { radius: 0.722, free: true, quiet: true, priority: 0.194 },
    );
  }
  a.action(
    berth[0],
    sand(...berth) + 0.093,
    berth[1],
    () => (!pulse && wet() ? 'Launch the paper boat' : ''),
    launch,
    { radius: 0.658, free: true, quiet: true, priority: 0.187 },
  );
  const pull = a.action(
    x,
    1,
    24,
    () => (!pulse && work() && a.s.jetty === 3 ? 'Fish out the boat' : ''),
    () => success(a),
    { radius: 1.187, free: true, quiet: true, priority: 0.149, swim: true },
  );
  a.reset(() => {
    pulse = null;
  });
  a.onExit(() => {
    pulse = null;
  });
  a.on((dt, t, reset) => {
    const { s } = a;
    if (!reset && hypot(x - a.x, 27 - a.z) > 33) {
      pulse = null;
      return;
    }
    const end = finish();
    pull.z = end;
    pull.y = a.level.value + 0.107;
    let z = s.jetty === 3 ? end : berth[1];
    const running = pulse || active();
    if (pulse) {
      pulse.t += dt;
      const k = clamp01((pulse.t - 0.448) / pulse.span);
      z = berth[1] + (pulse.end - berth[1]) * k;
      if (k >= 1 && (!pulse.stuck || (!a.talking() && pulse.t >= pulse.span + 0.963))) pulse = null;
    }
    model.update(dt, t, reset, !!running, z);
  });
  a.walks.Tuck = {
    invite: (done, old) =>
      done
        ? 'The captain’s going ashore. Want to come?'
        : old
          ? 'Back to the beach?'
          : 'Are we going to do anything that needs a pail?',
    reply: () => saying(a.s),
    begin: (done, old) => {
      if (done || old) return story(a, active);
      const line =
        (a.s.talks & 3) === 2
          ? 'The house with three rooms upstairs. I’ve been thinking about it all day.'
          : 'I’ve got a job for two people. It’s mostly digging.';
      a.say([
        ['Tuck', line],
        ['You', 'Whose pail?'],
        ['Tuck', 'Whale Beach has one. I saw it by the tap, downhill from the red boat.'],
      ]);
    },
    now: () => (a.s.jetty === 2 ? 'I could watch the wheels all day.' : 'Shall we go a little farther?'),
    question: () => (a.s.jetty === 2 ? 'How does she look?' : 'What’s on your mind?'),
    talk: () => story(a, active),
    place(r) {
      if (!wet() && !pulse) return false;
      if (r.key !== 'pilot') {
        r.place('pilot', post, (was) => {
          if (!was || !r.nearby(8.69)) return;
          const path = a.planWalk(pedal[0] + 1200, pedal[1], r.obj.g.position, 'cat', post[2]);
          return path.map(([u, v, h]) => [u - 1200, v, h]);
        });
        r.pace = 1.317;
        r.tailing = false;
      }
      r.fixed = true;
      return true;
    },
  };
}
const clamp01 = (n) => max(0, min(1, n));
const saying = (s) =>
  s.jetty ? 'Let’s go down to the water.' : (s.talks & 3) === 2 ? 'I’m ready to dig.' : 'I expect we are now.';

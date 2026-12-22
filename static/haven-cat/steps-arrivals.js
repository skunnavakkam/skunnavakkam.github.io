import { clack } from './sound.js';
import { pad, ropes } from './steps-rigging.js';

const release = [-21.184, 36.285, 3.24];
function hello(r) {
  r.next({}, [
    [
      'Anvil',
      'That white line in the street used to be a path. They put the road across it and then painted the path back on.',
    ],
    ['You', 'I came for a kitten.'],
    [
      'Anvil',
      'Oat. She was with us when the garage shutter came down. Last I heard she was answering a cat over there.',
    ],
    ['Tansy', 'You were the only cat on the street.'],
    ['Anvil', 'Well. Find out who she was answering.'],
  ]);
}
function find(r) {
  r.cast.voice('oat');
  if (!r.rat && !r.s.heard) {
    r.say([
      ['Oat', 'You look big from here.'],
      ['You', 'Her ears come up every time a cat calls from below.'],
    ]);
    return;
  }
  r.next({}, [
    [
      'Oat',
      r.rat
        ? 'How did you get so far up? I had to start when I was three months old.'
        : 'That was you? You sounded smaller.',
    ],
    ['You', 'Who were you calling to?'],
    [
      'Oat',
      'Someone was crying inside the hill. Every time I tried to hear them better my feet slid further down.',
    ],
    ['You', 'There’s a yellow sling by her feet. The strap is new. The little blue stitches are old.'],
    ['Oat', 'It goes round a big cat. Promise you’ll put your feet down on something on the way.'],
  ]);
}
function recover(r) {
  if (!r.s.load) {
    r.actor('oat', 'Tuck Oat into the sling', () => r.hold(true), { form: 'cat', r: 0.962 });
    r.actor(
      'oat',
      'Check the strap',
      () => r.thought('Too big. Both my front feet fit through a single stitch.'),
      { form: 'rat' },
    );
    return;
  }
  r.actor(
    'anvil',
    'Set Oat down next to Anvil',
    () =>
      r.next({}, [
        [
          'Anvil',
          'Count her in. Ten on the hill, including the crew. I want ten departures and ten arrivals in our dry rooms.',
        ],
        ['Oat', 'Eleven.'],
        ['Anvil', 'If you count the cat who came to help.'],
        ['Oat', 'I didn’t.'],
      ]),
    { r: 1.413 },
  );
}
function first(r) {
  r.ask(
    'Oat',
    'Anvil says I can choose a patch. Which would you take?',
    [
      ['apron', 'An apron. Go help the carpenter.'],
      ['watch', 'A lookout’s coat. Keep an eye on the glen.'],
    ],
    (choice) => {
      const lookout = choice === 'watch';
      r.next({ lookout }, [
        [
          'Oat',
          lookout
            ? 'Good. No one ever thinks to look down a waterfall.'
            : 'Good. I want the job where you get to stick your paws in glue.',
        ],
        [
          'Tansy',
          'Dovetail is shut inside the Wash House. Up the pink steps, on your left. The laundry door has swollen tight.',
        ],
        ['Oat', 'If you go round the side you can get clean towels out before anyone notices.'],
      ]);
    },
  );
}
function plate(r) {
  if (r.s.brake) return;
  if (r.rat && !r.cast.near('oat', pad[0], pad[1], 0.863)) {
    r.say([
      [
        'Dovetail',
        'It’ll take two little people. Listen. I think I can hear Oat coming through the laundry chute.',
      ],
    ]);
    return;
  }
  clack(0.432);
  r.set({ brake: true });
  r.say([
    [
      'Dovetail',
      r.rat ? 'Good girl, Oat. Both feet. All four if you like.' : 'Hold that weight. There, I’ve got the pin.',
    ],
    [
      'Dovetail',
      'The long cord on the floor goes straight back along the runner. It takes a whole cat to draw that bolt.',
    ],
  ]);
}
function action(r) {
  const { s } = r;
  switch (r.key) {
    case 'desk':
      r.actor('anvil', 'Meet Anvil', () => hello(r), { r: 1.53 });
      r.actor('tansy', 'Join the path crew', () => hello(r));
      break;
    case 'awning':
      r.actor('oat', 'Get low beside Oat', () => find(r));
      r.point(
        [10.809, 39.968, 0.24],
        'Listen under the awning',
        () => {
          r.cast.voice('oat');
          r.thought('Little claws in the cloth above me. Three steps, a slide, then three steps back.');
        },
        { r: 1.758 },
      );
      r.actor('anvil', 'Ask about Oat', () =>
        r.say([['Anvil', 'She always answers. Even when I only clear my throat.']]),
      );
      break;
    case 'sling':
      recover(r);
      break;
    case 'first':
      r.actor('oat', 'Pick a patch with Oat', () => first(r), { r: 1.383 });
      r.actor('anvil', 'Find a place for Oat', () => first(r), { r: 1.129 });
      break;
    case 'wash':
      r.point(
        release,
        'Nudge the laundry door',
        () =>
          r.say([
            ['A muffled voice', 'It opens out. You and the weather are pushing the same way.'],
            ['You', 'A row of towels rattles in a low opening round the corner.'],
          ]),
        { h: 0.251, r: 1.121, rise: 0.161 },
      );
      r.actor(
        'dovetail',
        'Meet Dovetail',
        () =>
          r.next({}, [
            ['Dovetail', 'Stand clear of the broken spindle. Got me years ago.'],
            ['You', 'You’ve put the bolt on the wrong side.'],
            [
              'Dovetail',
              'I’ve put it where I can reach it. The striped pedal takes more than my weight. Call when it’s down and I’ll slip the pin.',
            ],
          ]),
        { r: 1.37 },
      );
      break;
    case 'bolt':
      if (!s.brake) {
        r.point(
          pad,
          'Press the brake',
          () => {
            if (r.rat) {
              if (!s.lookout) return plate(r);
              r.thought('It hasn’t moved. I can hear Dovetail shifting his weight in sympathy.');
            } else plate(r);
          },
          { r: 0.345, rise: 0.19 },
        );
        r.actor(
          'dovetail',
          'Look at the pin',
          () => r.say([['Dovetail', 'The brass stripes are meant to lie flat when the pedal goes down.']]),
          { r: 0.813 },
        );
      } else {
        r.point(
          ropes.wash,
          'Take the door cord in your teeth',
          () =>
            r.grip('wash', () =>
              r.next({}, [
                ['Dovetail', 'Ah. That’s a lovely sound.'],
                [
                  'You',
                  'Four little rolls of yellow cloth sit on the shelf. No. Three are just brown paper with yellow ends.',
                ],
              ]),
            ),
          { form: 'cat', r: 0.721 },
        );
      }
      break;
    case 'cloth':
      r.actor(
        'dovetail',
        'Unroll the last strip',
        () => {
          r.say(
            [
              [
                'Dovetail',
                'Only enough oilcloth for one job. Knox asked for a blind at Grand View. Won’t say why.',
              ],
              [
                'Dovetail',
                'Or I can keep it for the folding bridge by Sky Hall. I need a new strap to let the two leaves down.',
              ],
            ],
            () =>
              r.ask(
                'Dovetail',
                'Where do you want it?',
                [
                  ['view', 'Give Knox the blind'],
                  ['span', 'Keep it for the bridge'],
                ],
                (reply) => {
                  const canvas = reply === 'view';
                  r.next({ canvas }, [
                    [
                      'Dovetail',
                      canvas
                        ? 'I’ll get it on the roller. We still have a crossing up at the very top.'
                        : 'I’ll fit it myself. The old veranda still has shutters if Knox can get at the brass clips.',
                    ],
                    [
                      'Tansy',
                      'We’ve had word from Tiller. Four children, and only room for three on her back. Look for the ivy across Rose Arch.',
                    ],
                  ]);
                },
              ),
          );
        },
        { r: 1.433 },
      );
      break;
  }
}
function call(r) {
  if (r.key === 'awning' && Math.hypot(r.x - 10.613, r.z - 39.523) < 6.33) {
    r.cast.voice('oat');
    if (!r.rat && !r.s.heard) r.set({ heard: true });
  } else if (r.key === 'bolt' && r.near(pad, 0.389, 0.213) && (!r.rat || !r.s.lookout)) plate(r);
}
export const openings = { action, call };

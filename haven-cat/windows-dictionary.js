import { storyPage as day, found, meet, field, bond, during, trial, either, wager, signal } from './chapters.js';
import { beside, yours, atHome } from './windows-address.js';
import { streetPoint, flatFloor } from './street-chart.js';
import { performance, twoShot } from './companions.js';
import { contactTime } from './street-ticker.js';
import { cutKeys } from './house-keys.js';
import { operator } from './talking-case.js';
import { exhibit } from './casework.js';
import { poof } from './magic.js';
import { sfx } from './engine.js';
const point = (x, y, z) => streetPoint('attic', x, z, flatFloor + y);
const detail = (...args) => ({ ...twoShot(...args), detail: true });
const mouth = () => detail(point(18.821, 0.435, 7.585), point(18.532, 0.094, 6.97), 42);
const ear = () => detail(point(18.672, 0.188, 7.357), point(18.685, 0.058, 6.968), 38);
const teacher = (r, where = 'caseTip', towards = 'caseMic') =>
  performance(r, 'Briar', where, (i) => ({ look: towards, glance: i === 1 ? -0.51 : 0.068 }));
const present = (r, seq = {}, where = 'caseTip') => [
  operator(r, seq),
  teacher(r, where),
  performance(r, 'Ash', 'caseAsh', () => ({ look: 'caseTip', rest: true })),
  ...(beside(r) ? [performance(r, beside(r), 'caseEnd', () => ({ look: 'caseTip' }))] : []),
];
const visitor = (r) => beside(r) || 'Ash';
const said = (r) => r.d.askSoon === 'door';
const welcome = {
  radius: 1.442,
  cast: (r) => present(r, { 3: 0, 5: 1, 7: 0 }),
  frame: mouth,
};
const gateView = () => detail(point(19.872, 0.561, 5.07), point(21.758, 0.682, 5.109), 56);
const gateFoot = () => detail(point(20.912, 0.192, 5.357), point(21.79, 0.183, 5.114), 50);
const gateResult = (r, s, position, text) => {
  r.city.b.trial.prepareTest(position);
  r.say(text, () => r.done(s.i));
};
const witness = (r) => [
  performance(r, 'Ash', point(20.853, 0.003, 4.145), () => ({ look: 'trialSash' })),
  ...(beside(r) ? [performance(r, beside(r), point(20.726, 0.01, 5.962), () => ({ look: 'trialSash' }))] : []),
];
const lever = { cast: witness, gleam: [0, 0.583, -0.201], frame: gateView, radius: 1.014 };
function falsify() {
  return {
    sites: [
      found(
        'pressHandle',
        'Try to send word with the door still shut',
        (r) => (r.w.dry ? 'Try the red handle again' : 'Pull the red handle'),
        'glimmer',
        'With a pencil through the guides I could set the flag to SENT and leave the door firmly shut.',
        null,
        { ...lever, settle: 0, radius: 0.716 },
      ),
      found(
        'braceWeight',
        '',
        (r) => (r.w.jam ? 'Take the pencil out' : 'Slip a pencil through the guides'),
        'glimmer',
        null,
        null,
        { frame: gateView, radius: 0.753, gleam: [0, 0.704, -0.129] },
      ),
      found(
        'catchPin',
        '',
        (r) => (r.w.pin ? 'Put the spring back' : 'Unhook the red spring'),
        'glimmer',
        null,
        null,
        { frame: gateFoot, radius: 0.552, gleam: [0, 0.134, 0.205] },
      ),
    ],
    need: 1,
    problem: {
      rig: true,
      use(r, s) {
        const rig = r.city.b.trial;
        function keep(lines, state) {
          rig.prepareTest(state);
          r.say(lines, () => r.save());
        }
        if (s.i === 1) {
          r.w.jam = !r.w.jam;
          return keep(
            [
              r.w.jam
                ? [
                    'The guides',
                    'The pencil fits neatly through both holes. It rests just above the upper edge of the door.',
                  ]
                : ['The guides', 'You draw it out by the pink end.'],
            ],
            r.w.jam ? 'braced' : 'shut',
          );
        }
        if (s.i === 2) {
          r.w.pin = !r.w.pin;
          return keep(
            [
              [
                'The spring',
                r.w.pin
                  ? 'The red hook comes loose. The little return lever drops.'
                  : 'A sharp tug. The red hook is back on.',
              ],
            ],
            r.w.jam ? 'braced' : 'shut',
          );
        }
        if (r.w.pin) {
          r.w.dry = true;
          return keep(
            [
              ['Under your paw', 'The handle has no weight at all. It turns loosely on its pin.'],
              ['Ash', 'Oh, I see. You’ve taken the handle out of gear.'],
            ],
            r.w.jam ? 'braced' : 'shut',
          );
        }
        if (r.w.jam)
          return gateResult(r, s, 'jammed', [
            ['The letter box', 'A sharp click. SENT.'],
            ['The pencil', 'The middle of the pencil bends a very little. The door hasn’t moved.'],
            ['Ash', 'You could be sitting in there half the day. The man gets the message and goes home.'],
            ['You', 'How often does that happen?'],
            ['Ash', 'I know of one occasion.'],
          ]);
        r.w.dry = true;
        rig.prepareTest('raised');
        r.say(
          [
            ['The letter box', 'The word SENT. A rattle of wheels and the door goes all the way up.'],
            ['You', 'It worked.'],
            ['Ash', 'How terribly inconvenient.'],
          ],
          () => {
            rig.prepareTest('shut');
            r.save();
          },
        );
      },
    },
  };
}
const brassVoice = () => detail(point(21.754, 1.256, 17.222), point(21.587, 1.014, 17.748), 41);
const catMark = () => point(10.089, 0.018, 15.688);
const afternoon = () => detail(point(9.661, 0.527, 16.363), point(10.799, 0.122, 15.903), 36);
const knee = () => detail(point(10.136, 0.247, 16.223), point(10.811, 0.057, 15.888), 37);
const withGuest = (r) => (beside(r) ? [performance(r, beside(r), 'redFoot', () => ({ look: 'lowFoot' }))] : []);
const byCup = () => detail(point(7.399, 0.954, 16.542), point(7.269, 0.464, 16.29), 42);
const supper = () => detail(point(19.553, 0.262, 15.996), point(19.521, 0.062, 15.521), 55);
function visit(r, beat) {
  // A's coat and a second set of whiskers share one mark. A's departure
  // cannot leave a lingering bystander next to the new arrival.
  let changed = false;
  return [
    {
      at: 'lowFoot',
      prop: 'Ash',
      noLinger: true,
      perform(pos) {
        if (r.beat >= beat && !changed) {
          changed = true;
          poof(pos.x, pos.y + 0.148, pos.z, 0.764);
          sfx.poof('cat');
        }
        return { vanish: changed, target: catMark(), speak: r.speaker === 'Ash' && r.beat === beat - 1 };
      },
    },
    {
      at: 'lowFoot',
      prop: 'Rye',
      perform() {
        return { vanish: !changed, target: catMark(), glance: r.beat === beat ? 0.424 : 0 };
      },
    },
    { at: 'rightFoot', prop: 'daybook' },
    ...withGuest(r),
  ];
}
export const dictionary = [
  day(
    'A Conversation in Six Words',
    null,
    bond(
      'askSoon',
      'ashNear',
      'Ash',
      'Find out about the rat',
      'I can tell you what I think happened. Or you could go to the workshop and ask her.',
      [
        [
          'door',
          'Is she still shut in there?',
          [
            [
              'Ash',
              'No! Oh, I’m sorry. I had the lid off in half a second. She’s been living in a breakfast basket ever since. She turned down the bed.',
            ],
            ['You', 'Whose bed?'],
            ['Ash', 'Mine. She likes a bit more privacy.'],
            ['You', 'But I thought you said she was me.'],
            ['Ash', 'I did think that. I’ve since been obliged to give the matter a little more thought.'],
          ],
        ],
        [
          'words',
          'Tell me the exact words before I meet her.',
          [
            [
              'Ash',
              'I asked her whether she was in pain and she said no. I asked if she could breathe all right. She said yes.',
            ],
            ['You', 'Were you looking at her?'],
            [
              'Ash',
              'I was watching you scramble down the tree. I asked her why she didn’t come over to the window.',
            ],
            ['Ash', '“I can’t get out.” In your voice. The bit of a squeak on “out” and everything.'],
            ['You', 'And then?'],
            ['Ash', 'I took the lid off the hamper. I had a very good look at her. And I took her home.'],
          ],
        ],
        [
          'test',
          'Let me meet her before you tell me anything else.',
          [
            ['Ash', 'Excellent. I’d like somebody else to experience this.'],
            ['You', 'You did let her out?'],
            ['Ash', 'Of course I let her out. I got quite a scratch. I think it was intended for the lid.'],
          ],
        ],
      ],
      'Ash brought the rat home on Monday. She’s in Kit’s workshop, two doors along from May’s.',
      atHome,
    ),
    either(
      found(
        'crossingBoard',
        'Look for a shorter way to Kit’s room',
        'Duck under the curl of paper',
        'note',
        'A draught in the skirting board runs under two walls.',
        [
          [
            'The skirting board',
            'The paper is worn shiny underneath, as if a great many furry backs had rubbed against it.',
          ],
          ['You', 'There’s another one just through here. I can smell oil.'],
        ],
        {
          mark: 'thinWay',
          form: 'rat',
          radius: 0.766,
          wrongForm: 'A draught comes through the skirting board and stirs the fur between my toes.',
        },
      ),
      found(
        'printDoor',
        'Pass the darkroom on the way to Kit’s workshop',
        'Step round the tray',
        null,
        'I heard my own voice coming through the door on the right.',
        [
          [
            'Behind the red door',
            'Something is counting very quietly. One, two, three. A scrape. One, two, three.',
          ],
          ['You', 'That’s my voice.'],
        ],
        { mark: 'hallWay', radius: 1.729 },
      ),
    ),
    found(
      'caseEnd',
      'Meet the occupant of the breakfast basket',
      'Wait for her to finish',
      null,
      'An elderly rat has a scarlet thread round her neck. She replied in my voice.',
      (r) => [
        [
          'By the tool chest',
          yours(
            r,
            'Sable, who is generally very good at walking up to people, stops short.',
            'Nettle walks straight into my leg. She sits down.',
            'There is a small movement at the corner of the rug.',
          ),
        ],
        [
          'A rat',
          'An old rat winds a silver handle. A flat strip of black leather falls away from six white keys.',
        ],
        ['You', said(r) ? 'Are you all right?' : 'Can you hear me?'],
        ['Your voice', 'Yes.'],
        ['You', 'Did you just say that?'],
        ['Your voice', 'No.'],
        ['You', 'I don’t think I’m going to be very good at this.'],
        ['Your voice', 'Yes.'],
        [
          'By the tool chest',
          'She puts her paw over her nose. You recognise the action. Kite does it whenever he’s trying not to laugh.',
        ],
      ],
      welcome,
    ),
    field(
      found(
        'caseMic',
        'Listen to the little horn',
        'Press the long white key',
        'talkingCase',
        'One of the keys says GET OUT. The tiny catch in my voice is on the wax.',
        [
          ['The long key', 'A brown cylinder turns. The point of a needle drops into a pale groove.'],
          ['Your voice', 'Get out.'],
          ['The long key', 'Again.'],
          ['Your voice', 'Get out.'],
          ['You', 'That second little squeak. Exactly the same in both.'],
          ['On the lid', 'ALDER & ALDER    ·    FOR A FRIEND    ·    No. 6'],
        ],
        {
          radius: 1.141,
          frame: mouth,
          cast: (r) => [teacher(r)],
        },
      ),
      found(
        'wireBench',
        'Read the packet of needles on the workbench',
        'Unfold the packet',
        'note',
        'A bill for six cuts of my voice. I asked Kit to make a seventh.',
        [
          [
            'The bill',
            '“Six masters. Voice supplied by the client. Payment received in full, one very dead beetle.”',
          ],
          ['The other side', '“Would you mind doing one more? It would make such a difference.”'],
          ['You', 'Kit has drawn round my paw in pencil. I must have stood here and held the page flat for him.'],
        ],
        { radius: 1.166, shot: [0.173, 0.406, 0.243, 0, 44] },
      ),
      found(
        'toolbox',
        'Trace the lock above the trunk',
        'Stand on the upper box',
        null,
        'The night latch has an inside handle. At rat height I can’t reach it.',
        [
          [
            'On the back of the lock',
            'A comfortable little handhold nine inches up. A brass label says EASY EXIT.',
          ],
          ['You', 'I’ve used one of these before. You lift it and turn it.'],
          ['Under your paws', 'The top of this crate is smooth. There are deep scratches in the side.'],
        ],
        {
          perch: true,
          reachHeight: 0.229,
          high: 'Someone’s scratched a ladder into the side of the taller crate.',
          radius: 0.891,
          frame: () => detail(point(18.451, 1.854, 7.562), point(18.154, 1.672, 8.642), 42),
        },
      ),
    ),
    meet(
      'caseAsh',
      'Ash',
      'Ask Ash about the other end of the conversation',
      (r) => [
        ['You', 'How long did it take you to work out how she was doing it?'],
        [
          'Ash',
          'Until yesterday at lunch. She leant on “get out” for about thirty seconds. In the end I just left the room.',
        ],
        ['You', 'She might have been asking you to do that.'],
        ['Ash', 'I do wish I’d thought of that.'],
        [
          visitor(r),
          yours(
            r,
            'Could she ask for water?',
            'The sixth volume stops in the middle of a word.',
            'You know what she wants from us, I suppose?',
          ),
        ],
        ['You', 'What did she have to say to you when you took the lid off the basket?'],
        ['Ash', '“You.” She said it over and over again until the spring ran down. I thought she meant me.'],
      ],
      'The keys explain the voice. The rat chose what to say. She kept asking for “you”.',
      {
        perform: () => ({ target: point(18.63, 0, 6.914) }),
        cast: (r) => [
          operator(r),
          teacher(r),
          ...(beside(r) ? [performance(r, beside(r), 'caseEnd', () => ({ look: 'caseAsh' }))] : []),
        ],
        frame: () => detail(point(19.881, 0.612, 7.064), point(18.834, 0.168, 7.332), 43),
      },
    ),
    bond(
      'firstPerson',
      'caseTip',
      'The old rat',
      'Give her time to ask',
      'She rests her chin on the word YOU. Her eyes travel to one of the other five keys.',
      [
        [
          'ask',
          'Is it all right if I ask you some questions?',
          [
            ['Your voice', 'Yes.'],
            ['You', 'Do you want to ask me one first?'],
            ['Your voice', 'Yes.'],
            ['You', 'I’ll shut up.'],
          ],
        ],
        [
          'wait',
          'Lie down on the rug and listen.',
          [
            [
              'On the rug',
              'A good long while passes. The rat climbs over your front paws and sits in the space between them.',
            ],
            [
              'On the rug',
              'With the tip of her tail she draws a question mark in the dust. She hands you the end of it.',
            ],
          ],
        ],
        [
          'give',
          'Turn the spring for her.',
          [
            ['The spring', 'A slow heavy clicking. She lets you do it all the way up.'],
            ['Your voice', 'You.'],
            ['You', 'You’re welcome.'],
            ['Your voice', 'YOU.'],
          ],
        ],
      ],
      'She has a question for me.',
      {
        prop: 'Briar',
        label: 'Sit beside her',
        frame: ear,
        cast: (r) => [operator(r)],
        perform: () => ({ target: point(18.432, 0, 7.044) }),
      },
    ),
    found(
      'caseMic',
      'Follow her finger',
      'Read the writing on the lid',
      'talkingCase',
      'Before the basket, I made her a promise. A key on the workshop wall will open her box.',
      [
        ['On the lining', 'A sentence stitched into the underside of the flap. The last few letters are cramped.'],
        ['In your hand', '“If I have forgotten you, will you please let me keep my promise anyway?”'],
        ['Your voice', 'Yes.'],
        [
          'On the rug',
          'She points to a small tin box under the tool bench. Then to the keys hanging on the wall.',
        ],
        ['You', 'Do you know which one?'],
        ['Your voice', 'Yes.'],
        ['You', 'I’d like to point out a difficulty.'],
        ['On the rug', 'She reaches under a fold of leather and produces a bell.'],
      ],
      { frame: mouth, cast: (r) => [teacher(r)] },
    ),
  ),
  day(
    'Four Things About a Key',
    null,
    found(
      'caseEnd',
      'Come to an arrangement about the bell',
      'Lay the bell between you',
      null,
      'She’ll ring once for each thing my key has in common with hers. Metal, shape of the head, length, teeth. If nothing matches she’ll say no.',
      [
        ['The old rat', 'Beside the bell she lays a drawing of a key. In the margin, four little pictures.'],
        ['You', 'It’s brass or silver. The head is round or it’s a diamond. Long or short. One tooth or two.'],
        ['The old rat', 'She hides the key with her foot and gives you a very encouraging look.'],
        ['You', 'I point at a key. Ring once for each thing I’ve got right. Can you see the wall from there?'],
        ['Your voice', 'Yes.'],
        ['You', 'If I get all four wrong, what will you say?'],
        ['Your voice', 'No.'],
        ['You', 'I’m beginning to see why you were having trouble with Ash.'],
      ],
      { frame: ear, cast: (r) => present(r).slice(0, 3) },
    ),
    cutKeys((r) => present(r)),
    found(
      'letterTin',
      'Try the key under the long workbench',
      'Turn the key',
      null,
      'The teacher before mine is still alive. Her name is Briar. She resigned.',
      (r) => [
        ['The keyhole', 'The key turns very sweetly.'],
        ['Under the bench', 'A faint, busy rustle. Sheets of paper spring apart like the leaves of a cabbage.'],
        [
          'Under the bench',
          'Inside the lid is a piece of familiar paper. There’s the red line at the edge where the bookbinder nicked his thumb.',
        ],
        ['You', 'She’s Nettle.'],
        [visitor(r), yours(r, 'Our Nettle?', 'Was.', 'She was. And a very good one too.')],
        ['You', 'I thought the next one took over when the last one died.'],
        [
          visitor(r),
          yours(
            r,
            'At school I asked what had happened to the one I remembered. They said I could go and see her whenever I liked. In the library.',
            'I was asked to finish the line. She was in the room when they asked me.',
            'I’m afraid that’s exactly the sort of thing they’d let you think.',
          ),
        ],
      ],
      {
        mark: 'openTin',
        radius: 1.17,
        frame: () => detail(point(19.357, 0.333, 4.026), point(19.224, 0.222, 3.396), 48),
        cast: (r) => [
          teacher(r, 'underBench', 'letterTin'),
          ...(beside(r)
            ? [performance(r, beside(r), point(18.499, 0.01, 4.131), () => ({ look: 'letterTin' }))]
            : []),
        ],
      },
    ),
    meet(
      'underBench',
      'Briar',
      'Ask how to address her',
      (r) => [
        ['You', 'Briar?'],
        [
          'Under the bench',
          'At the sound of her name her ears go up so fast that the right one turns inside out.',
        ],
        ['You', 'Have I made you a promise I can keep?'],
        ['Under the bench', 'She extracts the top sheet and turns it over.'],
        ['Your writing', '“Before we do it I promise to ask you again. Even if there isn’t much time.”'],
        ['You', 'Before we do what?'],
        ['Briar', 'A brisk wave at the bottom of the page.'],
        ['Your writing', '“Shall we put you back in the book?”'],
        ['Under the bench', 'The bell is very still.'],
        [
          visitor(r),
          yours(r, 'You have to ask her.', 'That isn’t the same as asking.', 'I think she’d like you to ask.'),
        ],
      ],
      'I promised to ask Briar whether we could write about her.',
      {
        label: 'Look under the bench',
        frame: () => detail(point(19.915, 0.185, 3.826), point(19.573, 0.064, 3.448), 36),
        perform: () => ({ target: point(19.892, 0, 3.756) }),
      },
    ),
    ...during(
      (r) => r.d.teaReply === 'teacher',
      meet(
        'keyRug',
        'Nettle',
        'Unwrap the teacher’s parcel',
        (r) => [
          ['Nettle', 'Now, if you could keep the crust still.'],
          [
            'On the wrapper',
            'A sandwich made with two very thick slices of bread. The filling appears to consist entirely of cream.',
          ],
          ['You', 'All that way.'],
          ['Nettle', 'Yes. It was the only thing she ate at the end.'],
          ['You', 'At the end of what?'],
          [
            'Nettle',
            'That’s just it. There’s a sentence about her in my book and none of the words can be said to be untrue.',
          ],
          ['Nettle', '“She had a last meal with her pupils and did not wake before the change of watch.”'],
          [
            'Nettle',
            'I woke her up myself the next morning. She bit me on the thumb precisely as she’d always done.',
          ],
          [r.d.seventh === 'name' ? 'Bee' : 'Nettle', 'I’ve been a dreadful coward. I’m so glad you came.'],
        ],
        'My teacher brought her own teacher a cream sandwich and something to say.',
        { cast: (r) => [teacher(r), operator(r)] },
      ),
    ),
    ...during(
      (r) => r.d.teaReply === 'sable',
      meet(
        'caseAsh',
        'Ash',
        'Sit down with Sable and Ash',
        [
          ['Sable', 'I went down to the library and read every word of her. I tried to smell the pages.'],
          ['Ash', 'She asked me not to tell the school.'],
          ['Sable', 'I wasn’t the school.'],
          ['By the tool chest', 'He tries to say something rather long. The first word comes out three times.'],
          ['Ash', 'No. I’m sorry.'],
          ['Sable', 'Do you suppose she’d like me to read to her?'],
          ['Ash', 'Something very vulgar, I think. You don’t happen to know any?'],
          ['Sable', 'I’ve got three years’ worth.'],
        ],
        'Sable remembers being sent to the library to visit a friend who was still alive.',
        { cast: (r) => [teacher(r), operator(r), performance(r, 'Sable', 'keyRug', () => ({ look: 'caseAsh' }))] },
      ),
    ),
    ...during(
      (r) => !beside(r),
      meet(
        'caseAsh',
        'Ash',
        'Find out who else knows',
        [
          ['Ash', 'May. Me. The little chap at Number Eighteen. I haven’t had occasion to ask anybody else.'],
          ['You', 'Does Sable know?'],
          [
            'Ash',
            'When she was little, I used to go through the day with her before bed. What would you do if we had that to do again?',
          ],
          [
            'Ash',
            'She did use to work on the answers. I felt quite a beast about it the day she asked me when we were going to do yesterday again.',
          ],
          ['You', 'What would you do if we had yesterday to do again?'],
          ['Ash', 'I’d have mentioned something to my daughter.'],
        ],
        'Ash thinks Sable ought to hear about Briar.',
        { cast: (r) => [teacher(r), operator(r)] },
      ),
    ),
    bond(
      'firstQuestion',
      'caseTip',
      'Briar',
      'Keep your promise',
      'The little white keys come up, one by one. She is ready.',
      [
        [
          'book',
          'Shall we put you back in the book?',
          [
            ['Your voice', 'Yes.'],
            ['You', 'The book for the next Nettle?'],
            ['Your voice', 'No.'],
            ['You', 'Ah.'],
            ['Your voice', 'I.'],
            ['Your voice', 'I.'],
          ],
        ],
        [
          'author',
          'Would you like to put yourself in the book?',
          [
            ['Your voice', 'Yes.'],
            ['Your voice', 'I.'],
            ['Your voice', 'I.'],
            ['You', 'You’ll write it yourself.'],
            ['Your voice', 'Yes.'],
          ],
        ],
        [
          'leave',
          'Do you still want us to leave you out of the book?',
          [
            ['Your voice', 'No.'],
            ['You', 'Have you changed your mind?'],
            ['Your voice', 'No.'],
            ['Briar', 'She picks up a stub of pencil and makes a very fair drawing of a rat holding a pencil.'],
            ['You', 'Oh. You’d like to do it yourself.'],
            ['Your voice', 'Yes.'],
          ],
        ],
      ],
      'Briar wants to write her own account.',
      {
        frame: ear,
        cast: (r) => [operator(r)],
        label: 'Ask Briar',
        perform: () => ({ target: point(18.472, 0, 7.151) }),
      },
    ),
    found(
      'caseSleeve',
      'Make room on the rug for Briar’s first sentence',
      'Ease the paper flat',
      null,
      'Briar asked for the photographs to be put in order. Two clocks in the flat stopped on Monday.',
      [
        [
          'Briar',
          'She rests her chin on the end of the pencil and holds it between her front feet. The line is very wobbly.',
        ],
        ['Her first sentence', '“On Monday morning I got a cat out of a box.”'],
        ['You', 'You got me out?'],
        ['Your voice', 'Yes.'],
        ['You', 'But you needed Ash to let you out.'],
        ['Her second sentence', '“I should be obliged if somebody would sort the photographs.”'],
        [
          'Ash',
          'You could take those clocks down while you’re at it. One of them gives me my dinner twice an hour.',
        ],
        ['You', 'What’s the other one do?'],
        ['Ash', 'Twenty-four hours to wait for breakfast. It’s been the same since Monday.'],
      ],
      {
        cast: (r) => [teacher(r), operator(r), performance(r, 'Ash', 'caseAsh', () => ({ look: 'caseSleeve' }))],
        frame: mouth,
      },
    ),
  ),
  day(
    'One Tune in Three Places',
    null,
    meet(
      'workMat',
      'Ash',
      'Ask what the boy was timing',
      [
        [
          'Ash',
          'A tradesman has designed a little door and insists on being paid on Friday. I arranged a trial of it.',
        ],
        ['You', 'Here?'],
        [
          'Ash',
          'He’d left a spare one in the workshop. Same model as the one we had in the loft. I took the precaution of clearing the building of human beings.',
        ],
        ['You', 'How?'],
        ['Ash', 'Monday morning is a very good time to do that.'],
        [
          'Ash',
          'You pull the red handle. The door goes up. It sends a little tin animal on a wire down to the porch across the street. That means the door has opened.',
        ],
        ['You', 'Except you were at school with me on Monday.'],
        [
          'Ash',
          'We used the alarm clock. I’m sorry, it was a very beautiful experiment and I’m describing it all wrong.',
        ],
      ],
      'Ash used a spare door and a length of line from the Lanterns to Number 18. The tin animal carried word that the door had opened.',
      { cast: (r) => [operator(r), teacher(r)] },
    ),
    field(
      found(
        'kitClock',
        'Read the clock on Kit’s cabinet',
        'Check the little hand',
        null,
        'The upstairs shutter stopped Kit’s clock at 7.19. The dial could have been wrong to start with.',
        [
          [
            'On Kit’s clock',
            'A thin wick of paper dangles from a comb on the back. There’s a red rubber stamp on the loose end.',
          ],
          ['You', 'Seven nineteen. “DOOR.”'],
          ['Underneath', 'A line of very small shapes. Part of it has been torn off across the middle.'],
        ],
        { radius: 1.13, frame: () => detail(point(17.737, 1.379, 3.474), point(17.582, 1.239, 2.912), 41) },
      ),
      found(
        'mayClock',
        'Find the other clock in May’s room',
        'Read the tag on the back',
        null,
        'The one from Number 18 stopped at 6.43. It was due for repair.',
        [
          ['Pencil on a luggage tag', '“Rent clock to Number 18. Ten minutes slow. Charge half.”'],
          ['The other side', '“Possibly twenty minutes. Do not charge.”'],
          ['You', 'Six forty-three. “PORCH.”'],
          [
            'In the brass comb',
            'More little shapes. Round holes, square holes and triangles. Half of them didn’t go all the way through.',
          ],
        ],
        { radius: 1.38, frame: () => detail(point(8.917, 1.996, 3.169), point(8.987, 1.876, 2.462), 44) },
      ),
    ),
    found(
      'printPegs',
      'Compare the two prints in the middle of the line',
      'Lift the edge of the photograph',
      null,
      'One camera went off when the tin cat reached the porch. The other opened at the first light under the door. Neither clock gives the interval.',
      [
        [
          'Under the string',
          'The photograph of the fall. Next to it, a picture of a door no more than a whisker off the floor.',
        ],
        [
          'On the peg',
          '“Trip the left shutter where the line touches the paper flower. Right shutter on the first crack of light.”',
        ],
        ['You', 'In the one on the right the sign has already changed. It says SENT.'],
        [
          'Below the photographs',
          'Two short, dirty pieces of paper. The marks on the ends are exactly the shape of the teeth on the clocks.',
        ],
      ],
      { frame: () => detail(point(14.19, 1.789, 4.167), point(14.18, 1.791, 3.351), 43), radius: 1.511 },
    ),
    found(
      'redShade',
      'Look under the red lamp',
      'Draw the third strip through the light',
      'note',
      'PULL is the long strip. The red marks record the handle and both shutters. Above them, the three keys of a piano.',
      [
        [
          'Against the light',
          'A much longer strip. At the fifth beat someone has pricked a little red arrow. “PULL.”',
        ],
        [
          'In Kit’s writing',
          '“My dear lad, I can give you both the clocks or one piano. Are you quite sure you want both clocks?”',
        ],
        ['On the back', '“Deliver to the slot at Odd Volumes. Set it playing when the alarm goes off.”'],
        ['You', 'What’s a piano got to do with the time?'],
      ],
      { radius: 1.232 },
    ),
    meet(
      'redCarpet',
      'Ash',
      'Ask about the piano downstairs',
      (r) => [
        [
          'Ash',
          'A beautiful thing. Three keys left on it. The bookshop used to encourage people to practise until a serious musician moved in.',
        ],
        [
          'Ash',
          'It punches a hole for each note. Round, triangle, square. We ran wires to both clocks so the same tune would come out in all three places.',
        ],
        ['You', 'And quite a few holes didn’t punch.'],
        ['Ash', 'I’d planned on one small flaw in my experiment. I’m afraid they’ve been taking it in turns.'],
        [
          visitor(r),
          yours(
            r,
            'Couldn’t we put the strips in the reader like a piano roll?',
            'There’s a reader here with three spindles.',
            'I had every confidence the reader would put it right.',
          ),
        ],
        ['Ash', 'Each column is a beat. There’s only ever one note at a time. Blank spaces play anything at all.'],
        [
          'You',
          'We can slide the two shutter strips along until the reader plays through. Then see which red arrow comes first.',
        ],
      ],
      'Fit the two short strips to the same tune. Every mark in a column must be the same shape. Ignore blank spaces.',
      {
        cast: (r) =>
          beside(r) ? [performance(r, beside(r), point(13.532, 0.006, 7.121), () => ({ look: 'redCarpet' }))] : [],
      },
    ),
    contactTime((r) => [performance(r, 'Ash', 'redCarpet', () => ({ look: 'proofFrame' }))]),
    meet(
      'redCarpet',
      'Ash',
      'Find out why the boy apologised',
      (r) => [
        [
          'Ash',
          'I explained to him that an announcement couldn’t very well arrive before the thing it announced. I suggested he go back to his room and have a little think.',
        ],
        ['You', 'Did he?'],
        ['Ash', 'He went back to his room and had a little cry.'],
        [visitor(r), yours(r, 'Dad.', 'Ash.', 'I know.')],
        ['Ash', 'Yes. I rather think I owe the child a letter.'],
        ['You', 'Could I have the back of it?'],
      ],
      'Ash has made a mistake about the message. I asked for room on his letter to the boy.',
    ),
    bond(
      'postscript',
      'printDoor',
      'You',
      'Decide what to add to Ash’s apology',
      'There’s the whole back of the page. What would you want to find inside the envelope?',
      [
        [
          'tune',
          'Pin the three strips down in the right places.',
          [
            ['On the page', 'Three folds. A dab of sticky marmalade. A small orange hair caught in it.'],
            ['You', 'Now you can check my work. And tell me if I got it wrong.'],
          ],
        ],
        [
          'new',
          'Ask him what he thinks happened.',
          [
            ['You', '“I have no idea what the thing is for. What do you think?”'],
            ['Ash', 'You do have an idea, though.'],
            ['You', 'Strike the first sentence, then.'],
          ],
        ],
        [
          'proud',
          'Tell him he caught a professor making a mistake.',
          [
            [
              'You',
              '“It took me three days to catch this gentleman out. You appear to have done it before breakfast.”',
            ],
            ['Ash', 'I’m not a professor.'],
            ['You', '“Two mistakes.”'],
          ],
        ],
      ],
      'I helped Ash write to the boy at Number 18.',
      { label: 'Turn the letter over', prop: 'sealed' },
    ),
  ),
  day(
    'The Difficult Part of Getting Out',
    null,
    found(
      'trialSash',
      'Inspect the little door in Kit’s workshop',
      'Look at the guarantee',
      'glimmer',
      'Kit’s spare door has a flag above it. It says AT REST. In the photograph the flag reads SENT.',
      [
        [
          'The guarantee',
          '“You need never leave a guest behind. For every door safely opened the indicator will send one token to the desk.”',
        ],
        ['You', 'Look at the word “safely”.'],
        ['Ash', 'I have been thinking very hard about the word “opened”.'],
        ['You', 'Why did you make the token look like me?'],
        ['Ash', 'I missed you. I had a paintbrush. Is that the sort of thing you’re asking?'],
      ],
      { ...lever, gleam: [0, 0.369, 0] },
    ),
    found(
      'pressHandle',
      'Find out what happens when you pull',
      'Try the red handle',
      'glimmer',
      'The handle sends the signal almost at once. The door takes longer.',
      null,
      {
        ...lever,
        use: (r, s) =>
          gateResult(r, s, 'raised', [
            ['The handle', 'It comes down smoothly on a spring. A little green flag turns over.'],
            ['Under the bench', 'The striped floor appears.'],
            ['Ash', 'Time for the postman to have his breakfast.'],
            ['You', 'Do you think it’s the handle that sends the message?'],
          ]),
      },
    ),
    found(
      'braceWeight',
      'Check the brass weight at the right',
      'Lift the brass weight',
      'glimmer',
      'The two tin animals were set to the same weight so either could trip the catch.',
      null,
      {
        gleam: [0, 0.264, -0.057],
        radius: 0.967,
        frame: gateView,
        use: (r, s) =>
          gateResult(r, s, 'shut', [
            ['Stamped into the side', '12 d.'],
            ['You', 'Twelve pennies. Exactly the weight of the little cat.'],
            [
              'Ash',
              'Also the weight of the little rat. I wanted to change one thing on Monday. The way we jointed the handle.',
            ],
            [
              'You',
              'When you called that child in to weigh the letters you wanted to know if he could tell which one he’d received.',
            ],
            [
              'Ash',
              'Suppose you were blind and we sent you one at night. You’d know somebody had got out. You wouldn’t know who.',
            ],
          ]),
      },
    ),
    wager(
      'workMat',
      'Ash',
      'Decide if Kit should trust this particular door',
      'Would it be possible to send the token with the door jammed shut?',
      ['Yes. The handle can send it.', 'No. It has to get at least partway up.'],
      {
        after: [
          [
            'Ash',
            'I’d be ever so grateful if you could try to prove him wrong. I’d be even more grateful if you couldn’t.',
          ],
        ],
      },
    ),
    falsify(),
    found(
      'braceWeight',
      'Take the pencil out',
      'Free the guides',
      'glimmer',
      'Even with the lever down the door stuck at the height of my ankles. There was a piece of string inside.',
      null,
      {
        ...lever,
        gleam: [0, 0.735, -0.117],
        use: (r, s) =>
          gateResult(r, s, 'small', [
            ['The pencil', 'There are two deep dents in the wood.'],
            [
              'As you watch',
              'The door rises a little way. In the red wood at the back, past the line of black marks, a small loop of string.',
            ],
            ['Ash', 'It’s the very devil trying to reach round the back. I had to enlist assistance last time.'],
          ]),
      },
    ),
    found(
      'underSash',
      'Investigate the back of the door',
      'Tug the little loop',
      'glimmer',
      'A loop inside releases the door. Someone has tied a knot in the end for a rat to stand on.',
      null,
      {
        form: 'rat',
        gleam: [0, 0.152, -0.266],
        radius: 0.391,
        height: 0.289,
        frame: () => detail(point(22.002, 0.25, 4.971), point(22.367, 0.211, 4.803), 57),
        use: (r, s) =>
          gateResult(r, s, 'raised', [
            ['The little loop', 'You put your whole weight on the string. A bolt slams back over your head.'],
            [
              'Above you',
              'A small square of paper flutters down. On it, in your handwriting, the words “PLEASE LEAVE THIS ONE WHERE SHE CAN REACH IT.”',
            ],
            ['You', 'You did this for Briar.'],
            ['Ash', 'Briar did that for you.'],
          ]),
      },
    ),
    meet(
      'caseEnd',
      'Ash',
      'Hear Ash out',
      (r) => [
        [
          'Ash',
          'After dark the fellow rounds up anyone he can catch, for their own good. In the morning he lets everyone go.',
        ],
        ['You', 'He’s the one changing the windows?'],
        [
          'Ash',
          'The contractor. Kit has to install the windows. Our friend counts the little tokens in the morning and writes it all up.',
        ],
        [
          'Ash',
          'On Monday, in the loft, I watched the flag on your box go round and I put my nose to the window to see where you’d gone.',
        ],
        ['You', 'But I hadn’t got out yet.'],
        [
          'Ash',
          'Briar was hanging on the inside release. You came flying past my nose. Then I heard you say you couldn’t get out.',
        ],
        [
          visitor(r),
          yours(
            r,
            'You brought her home in that box?',
            'She fitted the second one herself.',
            'I took the whole affair to pieces. It was the only way I could get her out.',
          ),
        ],
        ['You', 'What was I doing in the box?'],
        ['Ash', 'It was your experiment. You went in of your own accord. I have regretted it every day since.'],
      ],
      'Briar freed me on Monday morning. Ash mistook her for me. The contractor’s count of releases is a count of messages.',
      {
        cast: (r) => [
          teacher(r),
          operator(r),
          ...(beside(r) ? [performance(r, beside(r), 'caseFoot', () => ({ look: 'caseEnd' }))] : []),
        ],
      },
    ),
  ),
  day(
    'One More Answer',
    1,
    meet(
      'caseTip',
      'Briar',
      'Wait for Briar to finish writing',
      (r) => [
        ['Her third sentence', '“The cat was trying to find out what happens to a rat when a cat goes to sleep.”'],
        ['Your voice', 'I.'],
        ['Your voice', 'Can’t.'],
        ['On the rug', 'She makes a small exasperated noise in the back of her throat.'],
        [
          visitor(r),
          yours(
            r,
            'Have you finished your sentence?',
            'Do you need me to take down the rest?',
            'You haven’t got the right word, have you?',
          ),
        ],
        ['Briar', 'The end of her pencil taps on the bill, on the request for a seventh cylinder.'],
        ['You', 'He made it?'],
        ['Your voice', 'Yes.'],
        [
          'Ash',
          'It came this morning with the tea. She got up to the table all right. It’s a devil of a thing to get down the other side of a chair carrying a gramophone.',
        ],
      ],
      'Kit sent up the last cylinder with the tea. Briar last saw it in the kitchen.',
      { frame: ear, cast: (r) => present(r).filter((o) => o.prop !== 'Briar'), label: 'Read over her shoulder' },
    ),
    either(
      found(
        'lateMeal',
        'Look for Kit’s parcel at breakfast',
        'Look behind the mug',
        'sealed',
        'Kit says to keep the wax in the coolest spot on the counter.',
        [
          ['Kit’s note', '“I’ve put it safe out of the sun and for God’s sake leave the gas off.”'],
          ['You', 'There’s a ring in the butter. About the size of a tobacco tin.'],
          [
            'Behind the mug',
            'The outline of two small hands on the handle. Evidently somebody’s already tried to make tea.',
          ],
        ],
        { perch: true, height: 0.595, form: 'cat', mark: 'topSide', shot: [-0.146, 0.391, 0.392, 0, 49] },
      ),
      found(
        'tableLeg',
        'See what came down from the kitchen table',
        'Put a paw in the little tin',
        'brass',
        'The tin is empty. There are flecks of amber wax under the edge of the far counter.',
        [
          ['Under the chair', 'One little tin lid lies on its side, spinning.'],
          ['Inside it', 'A damp list in two columns. Butter. Milk. Tea. Spare voice for B.'],
          ['You', 'I can smell wax over by the stove.'],
        ],
        { form: 'rat', height: 0.415, mark: 'underSide', frame: supper },
      ),
    ),
    found(
      'byTin',
      'Find the last cut on the kitchen counter',
      'Wind the handle',
      'lastWord',
      'The seventh cylinder gives Briar a third possible answer to a yes or no question.',
      [
        ['Beside the unlit stove', 'You wind until the little key is pointing straight up. A slight hiss.'],
        ['Your voice', 'I don’t know.'],
        ['The tiny horn', 'A gap long enough to get another question in.'],
        ['Your voice', 'I don’t know.'],
        ['You', 'I didn’t know he could get three words on one.'],
        ['Your voice', 'I don’t know.'],
        ['You', 'I’d better get this down to her.'],
      ],
      {
        perch: true,
        reachHeight: 0.202,
        frame: brassVoice,
        radius: 1.24,
        high: 'There’s a tobacco tin just out of sight beside the unlit stove.',
      },
    ),
    found(
      'tableLeg',
      'Try it with Briar under the table',
      'Pass it to Briar',
      'lastWord',
      'I was finding out if the animal that only wakes up for a minute gets to go on living.',
      [
        ['Briar', 'She winds it twice, backwards the first time.'],
        ['You', 'Would you like to come back to school with us?'],
        ['Your voice', 'I don’t know.'],
        ['Under the table', 'She rests her head on the machine for some time.'],
        ['Your voice', 'I don’t know.'],
        ['You', 'We could find you a seat on the way home. You wouldn’t have to use it.'],
        ['Your voice', 'Yes.'],
        ['Her fourth sentence', '“She was worried about the one who only wakes up for a minute at a time.”'],
        ['You', 'I can remember all the way back to breakfast on Monday. No matter how often I change.'],
        ['Her fifth sentence', '“In your case, yes.”'],
      ],
      {
        form: 'rat',
        radius: 0.871,
        frame: supper,
        cast: (r) => [performance(r, 'Briar', point(19.659, 0.014, 15.474), () => ({ look: 'tableLeg' }))],
      },
    ),
    bond(
      'lunch',
      'seatSide',
      'You',
      'Have what’s left of breakfast with her',
      'A small piece of toast goes round. Briar is happy to let you read the rest of the page.',
      [
        [
          'read',
          'Find out what she says about me.',
          [
            [
              'The page',
              '“There are three things I should have said that afternoon. I did manage to say I was glad to see her.”',
            ],
            ['You', 'Were we friends?'],
            ['Briar', 'A very decided shake of the head. She writes “Family” on the back of the toast.'],
          ],
        ],
        [
          'lend',
          'Offer to put your own bit in.',
          [
            ['You', 'I could write it down so you’d have somebody else who remembered.'],
            [
              'Briar',
              'She puts her hand very gently on one of your claws and pulls it along the edge of the paper, cutting off a strip.',
            ],
            ['Your bit of paper', '“I am glad to see you too.”'],
          ],
        ],
        [
          'sit',
          'Let her get on with her toast.',
          [
            ['In the kitchen', 'A tea towel stirs in the warm air. There is a smell of oranges and gas.'],
            ['In the kitchen', 'You manage a good long time without saying anything. Briar sneezes twice.'],
            ['On your napkin', '“You can come for breakfast again.”'],
          ],
        ],
      ],
      (r) =>
        r.d.lunch === 'read'
          ? 'Briar says we were family.'
          : r.d.lunch === 'lend'
            ? 'Briar gave me a strip for my own bit of the book.'
            : 'I’ve an invitation to breakfast.',
      { prop: 'Briar', label: 'Share the toast', cast: (r) => [{ at: 'pauseBench', prop: 'daybook' }] },
    ),
    meet(
      'hallClock',
      'Ash',
      'Catch Ash under the hall clock',
      (r) => [
        ['Ash', 'Look at that. Five to four. Must be at least a quarter past by now.'],
        [
          visitor(r) || 'You',
          yours(
            r,
            'Are you going somewhere?',
            'He’ll be expecting us any minute.',
            'I’m about to be rather rude to you.',
          ),
        ],
        ['You', 'Are you going to turn into a rat?'],
        ['Ash', 'Oh, have I kept you in the dark about that as well?'],
        ['You', 'The third Nettle wrote down that you did it twice.'],
        [
          'Ash',
          'About nine thousand times, give or take. First to get out through a letter box. Second, to get back in.',
        ],
        ['You', 'Do you know what happens while you’re a rat?'],
        [
          'Ash',
          'Would you mind bringing me the picture of the bay? In point of fact it’s nailed down. Let me bring you instead.',
        ],
      ],
      'Ash changes too. He wanted me to see a picture in the front room before it happened again.',
      { cast: (r) => (beside(r) ? [performance(r, beside(r), 'hallFoot', () => ({ look: 'hallClock' }))] : []) },
    ),
    found(
      'seaWall',
      'Look at the swimmers in the sitting room',
      'Count the heads',
      'glimmer',
      'May painted two swimmers, herself and Kit. Ash added a third. He has no memory of the sea.',
      (r) => [
        ['By the sofa', 'Two dark heads in a line of light. Behind them, a small one in vermilion.'],
        ['Ash', 'May and Kit. That third one took me the best part of a day to put in.'],
        ['You', 'That’s you?'],
        [
          'Ash',
          'I’ve never been within ten miles of the sea. In here I’ve got the most extraordinary account of a day I spent swimming in it.',
        ],
        ['At his feet', 'The green book, open again.'],
        [
          visitor(r),
          yours(
            r,
            'You always told me you hated getting wet.',
            'I’d like you to take particular notice of the way he says “I”.',
            'I do, incidentally, detest being wet.',
          ),
        ],
        ['Ash', 'I have an appointment at half past. Would you stay for it? As a personal kindness.'],
      ],
      {
        gleam: [0, 1.413, -0.698],
        frame: () => detail(point(15.19, 1.617, 14.627), point(15.193, 1.52, 13.207), 42),
        cast: (r) => [
          performance(r, 'Ash', point(14.57, 0.011, 14.209), () => ({ look: 'seaWall' })),
          { at: point(14.985, 0.016, 14.254), prop: 'guestBook' },
        ],
      },
    ),
  ),
  day(
    'An Appointment at Half Past Four',
    null,
    meet(
      'lowFoot',
      'Ash',
      'Sit down at the short end of the tea table',
      (r) => [
        [
          'Ash',
          'If all goes well, you’re about to meet a friend of mine. He’ll be here until eight. Tea at five, supper at seven, wash behind the ears and hand back to me.',
        ],
        ['You', 'How do you know you’ll be back?'],
        ['Ash', 'He’s always been very good about it. Except one day when he fell off a pier.'],
        ['You', 'And you can’t remember a single thing he does?'],
        [
          'Ash',
          'There are some phrases in Portuguese I haven’t the slightest business knowing. We’re both rather good at the guitar.',
        ],
        ['You', 'So was I born knowing how to lift that little brass handle?'],
        ['Ash', 'That was what you hoped to find out.'],
        [
          beside(r) || 'You',
          yours(r, 'Dad? Will he know me?', 'Has he finished my crossword?', 'Does he know me?'),
        ],
        [
          'Ash',
          yours(
            r,
            'Of course he will. He can never have enough of you.',
            'There’s a note about four across. You’ll have to ask.',
            'He leaves you half the milk on Thursdays.',
          ),
        ],
      ],
      'Ash has long gaps in his memory. Another animal keeps a book for him and leaves at eight.',
      {
        frame: afternoon,
        cast: (r) => [{ at: 'rightFoot', prop: 'daybook' }, ...withGuest(r)],
        perform: () => ({ target: catMark() }),
      },
    ),
    bond(
      'entrusted',
      'rightFoot',
      'Ash',
      'Leave the next reader a message',
      'There’s a clean page at the back. You could always write something for him. Or we could keep something between ourselves.',
      [
        [
          'word',
          'Whisper a word and ask Ash to leave it out.',
          [
            ['Ash', 'In my good ear, if you please.'],
            ['You', 'Thimble.'],
            [
              'Ash',
              'I could use one. You know, I don’t think he’s ever read the word thimble. He keeps calling it a hat for your thumb.',
            ],
          ],
        ],
        [
          'table',
          'Write down everything we found with the door.',
          [
            [
              'The page',
              'Three little drawings. A pencil with two dents. SENT above the shut door. A rat standing on the loop.',
            ],
            ['Ash', 'I’m sorry I said he was a nuisance. He’s a much better draughtsman than either of us.'],
            ['You', 'You didn’t say that.'],
            ['Ash', 'Are you sure?'],
          ],
        ],
        [
          'hello',
          'Leave a pawprint and the price of a bun.',
          [
            ['On the page', 'You do your best to miss the inkpot with your tail.'],
            ['Ash', 'He prefers the one with icing all down the side. Just so you know.'],
            ['You', 'What’s yours?'],
            ['Ash', 'His other half.'],
          ],
        ],
      ],
      (r) =>
        r.d.entrusted === 'word'
          ? 'Ash knows a word I whispered.'
          : r.d.entrusted === 'table'
            ? 'I drew the test for Ash’s friend.'
            : 'I left Ash’s friend something for tea.',
      {
        prop: 'daybook',
        label: 'Turn to a blank page',
        cast: (r) => [performance(r, 'Ash', 'lowFoot', () => ({ look: 'rightFoot' })), ...withGuest(r)],
        frame: () => detail(point(10.818, 0.525, 16.219), point(11.187, -0.014, 16.096), 38),
      },
    ),
    found(
      'redFoot',
      'Stay for the appointment',
      'Listen for the half hour',
      null,
      'At half past four Ash became a rat. The first thing the rat did was look at the book.',
      (r) => [
        ['From the town', 'Somewhere a clock strikes once. In the street below the bookshop a bus changes gear.'],
        ['Ash', 'Look after him, will you?'],
        ['You', 'What should I say when he comes?'],
        ['Ash', 'Just what you said to me.'],
        ['On the rug', 'A corner of the book turns over.'],
        ['A rat', 'Oh, I say!'],
        ['On the rug', 'Two neat black hands smooth out the crumpled corner.'],
        [
          'A rat',
          yours(
            r,
            'Oh, Sable. You’re so big.',
            'Four across is an emu. I looked it up.',
            'Good afternoon. Did we agree on an examination today?',
          ),
        ],
      ],
      { frame: afternoon, cast: (r) => visit(r, 4), radius: 1.463 },
    ),
    meet(
      'lowFoot',
      'Rye',
      'Meet the other reader',
      (r) => [
        ['You', 'Do you know who I am?'],
        [
          'A rat',
          r.d.nameAsk === 'keep'
            ? 'It says here I’m not to mention your name. A considerable relief. I was almost certain I’d forgotten it.'
            : r.d.nameAsk === 'name'
              ? 'Friday. Are we still doing days of the week?'
              : 'House, according to today’s entry. How splendid.',
        ],
        ['You', 'Who are you?'],
        ['Rye', 'Rye. As in bread. I did ask them not to do it.'],
        ...(r.d.entrusted === 'word'
          ? [
              ['You', 'I’ve told Ash a word. Could you tell me what it was?'],
              ['Rye', 'Very much doubt it. Try me.'],
              ['You', 'Have a go.'],
              ['Rye', 'Well. Umbrella?'],
            ]
          : r.d.entrusted === 'table'
            ? [
                ['Rye', 'Are you quite sure about the second picture?'],
                ['You', 'What’s wrong with it?'],
                [
                  'Rye',
                  'Nothing at all. It makes the last three years of my work perfectly useless. Which would be nice to know for certain.',
                ],
              ]
            : [
                ['Rye', 'This is going to make a very material difference to my plans for the afternoon.'],
                ['You', 'You know what I meant it for?'],
                ['Rye', 'The one with the icing down the side. Shall we?'],
              ]),
        ['You', 'I’ve a lot of questions about a certain Monday morning.'],
        [
          'Rye',
          'Then there’s something you absolutely must see. Come and have a look at the cup near the guitar.',
        ],
      ],
      (r) =>
        r.d.entrusted === 'word'
          ? 'He calls himself Rye. He didn’t tell me the word I gave Ash.'
          : 'He calls himself Rye. He knows what I wrote.',
      {
        frame: knee,
        label: 'Say hello',
        cast: (r) => [{ at: 'rightFoot', prop: 'daybook' }, ...withGuest(r)],
        perform: () => ({ target: catMark() }),
      },
    ),
    found(
      'wrongCup',
      'Look inside the cup by the guitar',
      'Turn the handle towards you',
      'glimmer',
      'The cup has a notch inside. Each day Ash and Rye share it out. On Monday nobody drank the second half.',
      [
        ['Inside', 'A little line of pencil. It goes all the way round the middle of the cup.'],
        [
          'Rye',
          'We take turns. He goes up from the bottom on Tuesdays and I go down from the top. On Wednesdays we do it the other way.',
        ],
        ['You', 'Who drinks the first half on Mondays?'],
        ['Rye', 'He does. I’m delighted you asked. Look what I found in my book on Tuesday.'],
        [
          'A small square of paper',
          '“Came in at eight. Found it to the mark. It’s the first time he’s missed a day. Have asked May to stay home tomorrow.”',
        ],
      ],
      {
        frame: byCup,
        gleam: [0, 0.071, 0],
        cast: (r) => [performance(r, 'Rye', point(7.467, 0.406, 16.146), () => ({ look: 'wrongCup' }))],
      },
    ),
    trial(
      'fireSide',
      'Work out who wrote the entry',
      'Read it again',
      '“Came in at eight. Found it to the mark. It’s the first time he’s missed a day.” What happened to Rye’s share of Monday?',
      [
        [
          'Rye was at the pier.',
          [['Rye', 'I do hope we’ll go again. I went that first time when May was still in pigtails.']],
        ],
        [
          'Somebody drank Rye’s half.',
          [
            [
              'You',
              'Ash goes first on Mondays. If someone had come in and had the rest it would have been empty.',
            ],
          ],
        ],
        [
          'Ash came back at eight. Rye never got his turn.',
          [
            [
              'Rye',
              'I lost three hours and a half. Under the terms of our agreement I get twice that back on Saturday.',
            ],
            ['You', 'Ash went away. And you didn’t come.'],
            ['Rye', 'Lucky thing that glass of milk was there, isn’t it? I might never have noticed.'],
          ],
          true,
        ],
        [
          'Rye was there all afternoon. He left Ash half.',
          [
            [
              'Rye',
              'I’m the one who comes at half past four. If I’d left him that note I’d have been three and a half hours late for tea.',
            ],
          ],
        ],
      ],
      'Ash describes coming back at eight. No one remembers Rye’s turn on Monday.',
      {
        who: 'You',
        prop: 'missedDay',
        frame: () => detail(point(7.324, 0.482, 16.934), point(6.705, -0.034, 16.781), 36),
        cast: (r) => [performance(r, 'Rye', 'songSeat', () => ({ look: 'fireSide' }))],
      },
    ),
    meet(
      'songSeat',
      'Rye',
      'Ask for his account of Monday',
      (r) => [
        ['Rye', 'My last memory before the gap is of getting awfully hot in that box.'],
        ['You', 'You were in it too?'],
        [
          'Rye',
          'On Sunday. The alarm was to wake us on either side of a change. One of us to each compartment. I was your comparison.',
        ],
        ['You', 'Eight nights we’d only gone to sleep. This time we were going to change while we were asleep.'],
        [
          'Rye',
          'I couldn’t get the buckle done up. We left it. At eight I put Ash in my place. He was to wake up and hand back to me when the lamp went out.',
        ],
        ['You', 'And then?'],
        [
          'Rye',
          'A different shirt on May. A day torn off the calendar. By the time I’d found out it was Tuesday I’d eaten both suppers.',
        ],
        [
          beside(r) || 'You',
          yours(
            r,
            'Why didn’t you tell anybody?',
            'I put you down as present.',
            'He said the alarm clock was here. In the flat.',
          ),
        ],
        [
          'Rye',
          yours(
            r,
            'You can hardly miss time you’ve never had.',
            'I know. I was going to speak to you about that.',
            'That one was for the photographs. We used the school bell.',
          ),
        ],
        [
          'Rye',
          'If you go back to the bed in the loft you’ll find a little strip of paper tucked down by the head. Have you got it?',
        ],
      ],
      'I was asleep for the change. Ash was supposed to wake up as Rye when the lamp went out. He remembers coming back at eight.',
      { cast: (r) => (beside(r) ? [performance(r, beside(r), 'fireSide', () => ({ look: 'songSeat' }))] : []) },
    ),
    found(
      'bookFoot',
      'Find the ninth strip on the shelf below the picture',
      'Check the creases',
      'pass',
      'One long slit followed by three short ones. My ninth strip is a punch card for the bell, with a blank reverse.',
      [
        ['Inside a paper cover', 'The same slit at the end. The same three short cuts along one edge.'],
        ['You', 'At last. They asked me in the loft if I could remember the tune. We had only half of this.'],
        ['Rye', 'You weren’t supposed to remember the tune. You were supposed to wake me up.'],
        ['You', 'The school bell.'],
        ['Rye', 'And here’s the thing. I must have woken up. Look what I’ve written on the front.'],
        [
          'In a round and extremely legible hand',
          '“I should like my friend to have the rest of my Monday. Signed, Rye.”',
        ],
      ],
      {
        frame: () => detail(point(11.466, 0.527, 17.266), point(11.434, -0.01, 17.73), 39),
        cast: (r) => [performance(r, 'Rye', point(11.184, 0.02, 17.627), () => ({ look: 'bookFoot' }))],
      },
    ),
  ),
  day(
    'Tomorrow in the Past Tense',
    null,
    meet(
      'lowFoot',
      'Rye',
      'Ask what a day is worth',
      (r) => [
        [
          'Rye',
          'When you’re little, you think they’ll find some more. A fortnight in the back of a cupboard perhaps. Then a birthday goes by and you begin looking rather seriously.',
        ],
        ['You', 'Did you give me three hours and a half?'],
        ['Rye', 'Well, I would. You taught me to swim.'],
        ['You', 'At the pier?'],
        ['Rye', 'In a bowl by the sink. The pier was something of a graduation.'],
        [
          beside(r) || 'You',
          yours(
            r,
            'If it’s his writing, and he was awake on Monday, why doesn’t he remember it?',
            'I’d be interested in the date of the signature.',
            'When did you write it?',
          ),
        ],
        [
          'Rye',
          'I’ve no idea. But it seems to have been torn off something. You can see half of a round mark in the corner.',
        ],
        ['You', '“Here’s the other half.” That little boy. I’ve an apology to deliver.'],
      ],
      'The note giving away Rye’s Monday is torn across a stamp. The boy at Number 18 had the other half of a letter.',
      {
        frame: knee,
        perform: () => ({ target: catMark() }),
        cast: (r) => [{ at: 'rightFoot', prop: 'pass' }, ...withGuest(r)],
      },
    ),
    bond(
      'chair',
      'ironEntry',
      'Rye',
      'Say goodbye by the iron stair',
      'When you go to the school, how much of this are you going to tell them?',
      [
        [
          'open',
          'I’d like you to testify. Could I use your name?',
          [
            ['Rye', 'Put it before his. I’m older by fourteen minutes and he’s had a very good run.'],
            ['You', 'You’ll come?'],
            ['Rye', 'If it’s half past four or after. At eight I’ve got to be quite literally somebody else.'],
          ],
        ],
        [
          'private',
          'I’ll leave your name off the paper.',
          [
            ['Rye', 'If they ask why I’ve done it, I’d better leave you something they can look at.'],
            ['You', 'There’s your signature.'],
            ['Rye', 'My swim certificate will have to do. You can put your foot over the name.'],
          ],
        ],
        [
          'pair',
          'I want to ask you both. I’ll wait for two answers.',
          [
            ['Rye', 'I should think the easiest way would be a postcard with two spaces for YES and NO.'],
            ['You', 'And two for “I don’t know”.'],
            ['Rye', 'Now I’m certainly coming.'],
          ],
        ],
      ],
      (r) =>
        r.d.chair === 'open'
          ? 'Rye will testify after half past four.'
          : r.d.chair === 'pair'
            ? 'I promised to ask each of them before speaking.'
            : 'I promised to keep Rye’s name out of the hearing.',
      {
        cast: (r) => [
          performance(r, 'Briar', point(9.969, 0.013, 17.938), () => ({ look: 'ironEntry' })),
          ...(beside(r)
            ? [performance(r, beside(r), point(9.247, 0.019, 17.43), () => ({ look: 'ironEntry' }))]
            : []),
        ],
        text: [
          [
            'At the iron stair',
            'The air coming in is much cooler. Something powerful is carrying it, all the way from the sea.',
          ],
          [
            'Briar',
            'She takes the return ticket with both paws, breathes on the stamp and rubs the ink off. She holds it out to you.',
          ],
          ['You', 'You want me to keep the seat?'],
          ['Briar', 'A nod. Another attempt at a word. Then she picks up her pencil and writes “Saturday”.'],
        ],
      },
    ),
    found(
      'newBell',
      'Deliver Ash’s letter to Number 18',
      'Slide the letter under the door',
      'sealed',
      (r) =>
        r.d.postscript === 'tune'
          ? 'The boy wants another go at the clocks. He took his papers out to show us.'
          : r.d.postscript === 'proud'
            ? 'The boy wants to be a professor.'
            : 'He made a drawing of what he thinks is inside our box.',
      (r) => [
        ['Behind the door', 'The sound of someone reading very slowly, with great attention to the punctuation.'],
        ['The boy', 'HE IS sorry. He’s put “really” in twice.'],
        ...(r.d.postscript === 'tune'
          ? [
              [
                'The boy',
                'I can hear the bit where the wheels got stuck. It’s at ' +
                  (5 + r.d.porchDelay) +
                  '! Try it with a ruler over the top.',
              ],
              ['You', 'He’s checked the whole thing.'],
            ]
          : r.d.postscript === 'new'
            ? [
                ['The boy', 'Wait.'],
                [
                  'On the step',
                  'A little drawing of a dark box. An animal outside the box is pushing very hard. The animal inside it has a question mark for a head.',
                ],
                ['The boy', 'Do you know which way it’s going?'],
              ]
            : [
                [
                  'The boy',
                  'When I’m a professor I’m going to write MY mistakes on cards. And give them to the children with the good questions.',
                ],
                ['You', 'I think you should ask him for yours.'],
              ]),
        [
          'On the step',
          'A little spotted nose appears. It recognises the paper in your mouth and vanishes. There is an enormous noise like the end of a cupboard.',
        ],
        ['Clary', 'Are we here in a professional capacity?'],
      ],
      { cast: (r) => [performance(r, 'Clary', 'porchRail', () => ({ look: 'newBell' }))] },
    ),
    meet(
      'porchRail',
      'Clary',
      'See what Clary printed',
      (r) => [
        ...(r.d.correction === 'picture'
          ? [
              [
                'Clary',
                'The photograph will be in the evening edition. His mother agreed on the condition that she could draw eyes on the end of the wire.',
              ],
              ['You', 'Did she?'],
              ['Clary', 'She’s made it look rather like my editor.'],
            ]
          : r.d.correction === 'admit'
            ? [
                [
                  'Clary',
                  'I’ve signed it. I should like you to know that the paper has sold fourteen more copies than on the night I won my prize.',
                ],
                ['You', 'And everyone knows you made a mistake?'],
                ['Clary', 'I am considering doing it every other Thursday.'],
              ]
            : [
                [
                  'Clary',
                  'A retraction the size of a postage stamp. My own feeling is still that it would do more good as a postage stamp.',
                ],
                ['You', 'And my obituary?'],
                ['Clary', 'I’m putting it back by one day every day.'],
              ]),
        [
          'You',
          'I want to know if my friend could have made a promise on Monday. He might have made it on Sunday instead.',
        ],
        [
          'Clary',
          'The boy has given us everything he’s ever owned. My editor would like two independent things we can put in the paper.',
        ],
        ['You', 'Do you mean two people have to have seen it?'],
        ['Clary', 'Two facts. And you’ll have to show me where you got them.'],
      ],
      'Can I put the promise before Monday morning? Clary wants something to date the paper and something to date the words.',
    ),
    exhibit({
      title: 'Date the promise with two of the boy’s things',
      clues: [
        [
          'porchShade',
          'a Sunday wrapper',
          'stub',
          [
            [
              'The torn edge',
              'One long slit and three short ones. Half a wheel of red ink right on the tear. The tear fits.',
            ],
            ['In pencil', '“Slipped in the Sunday bag by the small passenger.”'],
            [
              'You',
              'A strip from Sunday, then. But you can write on a strip of paper later. I need something that was on it when it went in the bag.',
            ],
          ],
          'This is the other half. The boy received it on Sunday and says it hasn’t left his room.',
        ],
        [
          'toyBox',
          'the blotting sheet',
          'cloth',
          [
            ['The sheet', 'Rough paper like a quilt. An island of ink, dotted with rivers.'],
            ['You', 'You can just make out the back of the word “friend”.'],
          ],
          'The word “friend” came through wet. The blotter has no date.',
        ],
        [
          'doorstep',
          'the join',
          'join',
          [
            [
              'On the two edges',
              'The tail of the y in “Monday” sweeps out across the tear and back. The tip of the loop is on the boy’s half.',
            ],
            [
              'You',
              'Both parts of the hook are the same blue. You can follow the little scratches the split point made in the paper.',
            ],
          ],
          'The nib dragged right across the join. This promise was written before the paper was torn.',
          {
            frame: () =>
              detail(streetPoint('court', 7.634, 38.241, 1.158), streetPoint('court', 7.622, 38.644, 0.507), 47),
          },
        ],
        [
          'firstPot',
          'a pair of clippings',
          'note',
          [
            [
              'The clippings',
              'A Sunday afternoon headline about the bookshop. On the second clipping, in the same type, the name of the ship due in on Monday.',
            ],
            ['You', 'The bird’s made off with the dates.'],
          ],
          'A Sunday story. The shipping forecast for Monday.',
        ],
        [
          'porchNoteBox',
          'the toy scales',
          'balance',
          [
            [
              'On the scale',
              'Twelve little coins. On the other side, a dozen pale round dents in a scrap of paper.',
            ],
            ['You', 'I can still see daylight under the heavy end.'],
          ],
          'The boy weighed both deliveries. No lettering on the weights.',
        ],
      ],
      judge: [
        'porchRail',
        'Clary',
        'Show Clary why the promise can’t account for Monday afternoon',
        'Go over it with Clary',
      ],
      question:
        'Was the promise already written when the boy got his delivery on Sunday? Mark two things on the porch.',
      take: 2,
      accept: (a) => a.includes(0) && a.includes(2),
      decline: (a) => [
        [
          'Clary',
          a.includes(0)
            ? 'Fine. We’ve got the paper. Was it blank when he got it?'
            : a.includes(2)
              ? 'We need a day for the tear. Put that down next to something that tells us when they came apart.'
              : 'I’d be entirely happy to print this on a page marked “Things which were found on a porch”.',
        ],
        ['You', 'I’ll have another look.'],
      ],
      success: [
        ['Clary', 'He put the boy’s half in the tin rat. It arrived on Sunday, already written on.'],
        ['You', 'It’s a promise about what he was going to do with his Monday.'],
        ['Clary', 'People have been known to promise things without doing them.'],
        [
          'You',
          'He offered me his afternoon the day before I lost mine. I don’t know whether either of us got it.',
        ],
      ],
      note: 'Rye signed his note by Sunday. It doesn’t tell us who was awake on Monday.',
    }),
    found(
      'porchShade',
      'Look at the underside of the two halves',
      'Open the fold',
      'join',
      'A question in the boy’s hand. At 4.30 on Monday, who reported a cat at school?',
      [
        [
          'The boy',
          'I copied my half and posted it back with a QUESTION. I know he got it because he sent it back with the ANSWER.',
        ],
        ['You', 'What question?'],
        ['On the paper', '“Did your cat get out at half past four?”'],
        ['Underneath', 'One word, hastily scrawled. “Again?”'],
        [
          'The boy',
          'That was the second one. The first one was in the morning. You know the clinky little thing that tells them at the front desk when the door’s open?',
        ],
        [
          'The boy',
          'Two on Monday. Mum took me to the desk at your school in the truck. I put the wheels on both your little cats.',
        ],
      ],
    ),
    bond(
      'postRide',
      'postCheck',
      'Clary',
      'Decide what to take back in the post',
      'I’ll be happy to do one thing while you’re away. I’ve got the evening off. What shall it be?',
      [
        [
          'print',
          'Run a picture of the release flag.',
          [
            ['Clary', 'There’s just about room on page one. Don’t worry, I’m leaving all names off.'],
            ['You', 'And “What happens if you put a pencil through the guides?”'],
            ['Clary', 'You’re giving away a perfectly good second issue.'],
          ],
        ],
        [
          'child',
          'Take him up to the flat. Let him meet Briar.',
          [
            [
              'Clary',
              'She knows how to play snap. If I can get him out of the house he’s going to enjoy himself enormously.',
            ],
            ['You', 'What about Briar?'],
            ['Clary', 'She cheats.'],
          ],
        ],
        [
          'quiet',
          'Come to school. Sit at the back. Listen.',
          [
            ['Clary', 'I’ll bring a spare pencil.'],
            ['You', 'The kind you can hold a door shut with.'],
            ['Clary', 'A very different sort of pencil from the one I generally use.'],
          ],
        ],
      ],
      (r) =>
        r.d.postRide === 'print'
          ? 'Clary will print the flag.'
          : r.d.postRide === 'child'
            ? 'Clary will take the boy to meet Briar.'
            : 'I asked Clary to sit in on the hearing.',
    ),
    found(
      'mailbag',
      'Catch the evening post by the old post office',
      'Climb in for the ride home',
      null,
      'Back at Lighthaven. The boy says there are two tin cats in the office at the inn.',
      (r) => [
        ['In the pocket', 'The soft criss-cross of the leather handles settles across your back.'],
        [
          beside(r) || 'You',
          yours(
            r,
            'He’ll probably want to know about the other ten tries.',
            'You’ve still got Sable’s letter?',
            'Two cats at the front desk. Two cats at the front desk.',
          ),
        ],
        ...(r.d.returnLetter ? [['You', 'Here. “Go on.”']] : []),
        [
          'On the way home',
          'There is a small tree growing out of the chimney of a factory. You can see it for less than a second each way.',
        ],
        ['At the inn', 'Somebody calls out. There’s a great deal of noise and the bag turns upside down.'],
      ],
      { doneWith: (r) => r.ride(false) },
    ),
  ),
];

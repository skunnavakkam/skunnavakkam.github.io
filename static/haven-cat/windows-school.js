import { storyPage as day, field, bond, found, meet, trial, wager, either, during, signal } from './chapters.js';

import { postRack, printed, copyLine, routeSlip } from './letter-stand.js';
import { fiveCups, putToBed, songName } from './lullaby.js';
import { registration, screening } from './lantern.js';
const teacher = (r) => (r.d.seventh === 'name' ? 'Bee' : r.d.seventh === 'teach' ? 'Madam' : 'Nettle');
import { windlass } from './windlass.js';
import { parallax, stars, intruder } from './parallax.js';
export const nightSchool = [
  day(
    'The High School',
    3,
    meet(
      'highSeat',
      'Nettle',
      'Climb the service stair above the Darwin balcony',
      (r) => [
        ['The roof', 'An old rat in a green muffler is carefully drawing an extra point on the compass rose.'],
        'Stand over there, please. I’ve spent an hour getting west to come out in the right place.',
        [
          'You',
          r.d.apprentice === 'me'
            ? 'Did you do this to me?'
            : r.d.apprentice === 'ash'
              ? 'What happened to Sable’s father?'
              : 'What do you want me to do for you?',
        ],
        r.d.apprentice === 'me'
          ? 'I’d have kept the receipt if I had. I taught you one trick. For the rest I ought to be asking you.'
          : r.d.apprentice === 'ash'
            ? 'He asked me for a way home. I gave him one. He took it, and he’s been trying to undo my favour ever since.'
            : 'I want you to burgle a house for me. I looked into doing it myself. The window is sixty feet off the ground.',
        ['You', 'You said you used to keep school. Where are all the desks?'],
        'There was a stool here once. People kept sitting on it to look through the telescope. You see the difficulty.',
        'There’s a letter here for you. I suggest reading it before you accept anything I offer. Especially the sandwiches.',
      ],
      'Nettle keeps school on the ridge of Darwin. She says there’s a letter here for me.',
    ),
    field(
      found(
        'nightBox',
        'Read the letter at the north rail',
        'Break the seal',
        'sealed',
        'The note warns that Nettle can predict my answers. She says she hasn’t opened it.',
        [
          [
            'A paw in green ink',
            'Dear me. She will know which animal you’re going to choose before you do. Do something you’ve never done. Yours, you.',
          ],
          ['You', 'That’s my print. That tiny bare spot on the right pad.'],
          ['Nettle', 'Is that what you got? I’ve always wanted to know what was in it.'],
        ],
      ),
      found(
        'roofBed',
        'Look under the little pillow',
        'Lift the pillow',
        'cloth',
        'The bed has my own smell. There’s a piece of blue ribbon under the pillow.',
        [
          [
            'The pillow',
            'Under the smell of warm cedar there is a smell so familiar that it takes a minute to notice.',
          ],
          ['You', 'I sleep here. Or I did.'],
          ['The pillow', 'A last scrap of blue ribbon. Three small holes and one large one.'],
        ],
      ),
    ),
    bond(
      'certain',
      'highSeat',
      'Nettle',
      'Hear Nettle’s offer',
      'I have written a prediction on the brass weight at the far end of the ridge. I say I know which animal will pick it up. Do you think I do?',
      [
        ['yes', 'You’ve had me here before. Yes.', 'And I’m beginning to wish I’d written more of that down.'],
        ['no', 'I can do something new.', 'Excellent. Please don’t jump.'],
        [
          'test',
          'Show me how you sealed it.',
          'The lid snaps shut. I gave the key to the one animal who ought to have it.',
        ],
      ],
      'There’s a prediction about me inside a weight at the east end of the roof walk.',
    ),
    found(
      'attic',
      'Take the weight on the east end of the roof walk',
      'Lift the weight',
      'trickWeight',
      (r) =>
        r.d.picker === 'cat'
          ? 'As a cat I could read “cat” on the bronze lid.'
          : 'As a rat I could read “rat” on the ivory foot.',
      (r) =>
        r.p.form === 'cat'
          ? [
              ['The weight', 'A word scratched into the bronze lid beneath the handle. “Cat.”'],
              ['You', 'That was a quite deliberate choice. I was there when I made it.'],
            ]
          : [
              [
                'The weight',
                'A word in brown ink under the lip of the weight, exactly level with your eyes. “Rat.”',
              ],
              ['You', 'Surely I didn’t do that last time as well.'],
            ],
      { mark: 'picker', value: (r) => r.p.form },
    ),
    trial(
      'highSeat',
      'Give Nettle your verdict',
      'Challenge Nettle',
      'Did I know?',
      [
        [
          'You knew me. You expected the same choice twice.',
          'I can’t even remember which side I got out of bed on. Tell me how to catch me if I’m cheating.',
        ],
        [
          'I’ll ask somebody else what they see.',
          [
            [
              'Nettle',
              'Very sound. Mind you, the time it takes to find somebody is plenty of time to change the writing.',
            ],
            ['You', 'Then I know just whom to ask.'],
          ],
          true,
        ],
        [
          'You heard me coming and switched the weight.',
          'From here? These are very dashing legs but they have their limitations.',
        ],
      ],
      'I want a second pair of eyes on the same weight.',
      { who: 'Nettle', prop: 'Nettle' },
    ),
    found(
      'attic',
      'Get another look at the weight',
      'Check the other face',
      'trickWeight',
      'Both predictions were there. Which one I could see depended on my height.',
      [
        [
          'The weight',
          '“Cat” on the top. “Rat” beneath the rim. Two inscriptions and the same little scratch running round the side of both.',
        ],
        ['You', 'You didn’t know. You just knew what I’d see.'],
      ],
      {
        form: (r) => (r.d.picker === 'cat' ? 'rat' : 'cat'),
        wrongForm: 'The same little word, in the same little scratches.',
      },
    ),
    meet(
      'highSeat',
      'Nettle',
      'Collect your first mark',
      [
        'Full marks. Your predecessor took two days, disassembled the weight and spent an afternoon looking for a secret compartment.',
        ['You', 'Ash?'],
        'You. You always took things to bits. Even when you were very small.',
        ['You', 'Why don’t I remember you?'],
        'That’s a good question. I came up here to ask it of the star over Aumann Hall. Last night it blinked back.',
      ],
      'I’ve had this lesson before. The star over Aumann Hall blinks at Nettle.',
    ),
  ),
  day(
    'A Star at Paw’s Length',
    3,
    meet(
      'compassRose',
      'Nettle',
      'Find out why Nettle watches the sky',
      [
        'There. Just over the Hall. Four very bright stars in a crooked W. One of them started blinking in time with the bell at supper.',
        ['You', 'How far away is it?'],
        'An excellent question to ask a star. Rather a personal one to ask an unknown number of things you’ve decided to call a star.',
        'I can lend you two matched glasses. Both face east. Each one has a plate ruled in degrees. Line the four lights up with the crosshairs, one at a time, and mark their places.',
        ['You', 'Two glasses less than three yards apart?'],
        'I don’t fancy moving the roof.',
      ],
      'The two roof glasses each measure the same four bright lights. The first number is the angle round from north, the second is the angle above the horizon.',
    ),
    found(
      'needle',
      'Find the old sighting card along the south rail',
      'Unfold the sighting card',
      'note',
      'Twenty years ago the sextant at the north end recorded the same positions these four lights now occupy. The old plate is gone.',
      [
        [
          'A sighting card',
          'The burning coal is called Cinder, the straw one Flax. Ice is a blue pinhead low down. The last is a lilac colour and the last person to name a star here was very tired.',
        ],
        [
          'May, in green ink',
          'At the north end, after supper, they are exactly where they were twenty years ago. But I can’t find the old plate.',
        ],
      ],
    ),
    parallax(),
    trial(
      'highSeat',
      'Tell Nettle which light you could visit',
      'Compare the two plates',
      'If you had to send Lumen to one of them before breakfast, which would you choose?',
      stars.map((n, i) => [
        n,
        (r) =>
          i === intruder(r)
            ? [
                [
                  'You',
                  'The two glasses point in different directions to put ' +
                    n +
                    ' in the middle. The other three look the same from either end.',
                ],
                ['Nettle', 'How considerate of the universe to put a local address on a star.'],
              ]
            : [
                ['Nettle', 'Let’s have both observations of ' + n + ' read into the record.'],
                ['You', 'The readings agree to a tenth of a degree.'],
                ['Nettle', 'It’s going to be a very hungry moth.'],
              ],
        (r) => i === intruder(r),
      ]),
      (r) => stars[intruder(r)] + ' moves against the other three. It’s much nearer.',
      { prop: 'Nettle', who: 'Nettle' },
    ),
    wager(
      'compassRose',
      'Nettle',
      'Put a prediction in the chart',
      'If I put a piece of black paper over both glasses, will the light vanish from the sky?',
      ['Yes. It’s a reflection in the glass.', 'No. It’s up there.'],
      { after: 'Put the caps on from the front so I can’t see your face.' },
    ),
    found(
      'rodEnd',
      'Cover both lenses from the walkway',
      'Cap the glasses',
      'cloth',
      'The light is real. It blinks in time with the clock at Aumann.',
      (r) => [
        [
          'The roof',
          'A tug on a thread. Both lens caps fall into place. At the top of the Hall a faint spot of ' +
            stars[intruder(r)].toLowerCase() +
            ' winks twice.',
        ],
        ['Nettle', 'That’s one way to get a star at paw’s length. Tie it to a kite.'],
        ['You', 'Whose kite?'],
        ['Nettle', 'Ideally yours. Go and look at the name on the string.'],
      ],
      { settle: 1 },
    ),
  ),
  day(
    'String Theory',
    null,
    meet(
      'wireStep',
      'Kite',
      'Find the end of the roof walk facing Aumann',
      (r) => [
        ['You', 'I have to tell you something important about a kite.'],
        'I accept no responsibility for what my namesakes are doing at this hour.',
        ['You', 'There’s one over the Hall with my name on it.'],
        'Then you can help me with a small embarrassment. Somebody has strung a footbridge between these houses on the lines I ran for the fitter. I had it rolled up.',
        ['You', 'Why?'],
        r.d.replacement === 'self'
          ? 'I thought someone who had offered to take a whole night’s watch might use it to go to the Hall.'
          : 'Tuck takes his watch very seriously. Most nights he’d patrol the whole world to make sure nobody fell off.',
        'I’ve let it down for you. Keep low. You can creep close to an edge without going over.',
      ],
      'Kite has lowered the narrow footbridge. The other end comes down on the slates of Aumann.',
    ),
    found(
      'northStake',
      'Cross to the west edge of Aumann',
      'Read the new tag',
      'note',
      'The tag on the landing carries the name “May Alder” on one side and “Mrs Alder” on the other.',
      [
        [
          'A luggage tag',
          '“If found, return to May Alder.” Turn it over. “If found, return to Mrs Alder.” The same child’s hand on both sides.',
        ],
        ['You', 'An optimistic guess at the future?'],
      ],
    ),
    field(
      found(
        'kiteEntry',
        'Look for the other end of the string on the roof of the Hall',
        'Test the red cord',
        'spool',
        'The red rope can take the weight of a cat. The three teeth of the pawl are on the east side of the drum.',
        [
          [
            'The red cord',
            'The cord is knotted at regular intervals all the way to the drum. A cat’s paw has been stamped into the leather grip.',
          ],
          ['You', 'The knots are oily. And so is that big brass catch.'],
        ],
      ),
      found(
        'kiteSpoke',
        'Find the broken lead on the upper platform',
        'Test the blue thread',
        'ribbon',
        'The blue silk is too delicate for a cat. There’s a harness here for two.',
        [
          [
            'The silk',
            'A thread of strong blue silk for weighing very small things. It’s been spliced to the rope with a long joint.',
          ],
          ['You', 'A loop for a rat and a loop for a cat. I’ve worn one of these.'],
        ],
      ),
      found(
        'flue',
        'Check the slates by the chimney',
        'Listen at the flue',
        'horn',
        'The voice at the other end of the chimney is May’s. She expected a reply yesterday.',
        [
          [
            'May, far below',
            '“…do I renew the fee, then? The red one has answered, but he hasn’t said if he’s coming.”',
          ],
          ['Kit', '“Gosh, May, have you tried asking in person?”'],
          ['May', '“All right. You tell me how to talk to a cat.”'],
        ],
      ),
    ),
    meet(
      'kiteKnot',
      'Sable',
      'Look for the watcher at the far side',
      (r) => [
        r.d.stayed
          ? 'For a moment I thought you weren’t coming back. Which is ridiculous. You only went up some stairs.'
          : 'I came to take the last part of the watch. Good thing, too.',
        'I saw the light go up just before six. Two loops of blue. I recognise that splice. I used to sit next to him on the floor and tangle up the ends.',
        ['You', 'Could you get it down?'],
        'I can do one part. The little blue silk would never take my weight. You’ll have to make three turns around that drum. Stand on the brass mark and walk with the arrows.',
        ['You', 'What if I let go?'],
        'The catch will hold at the last letter you passed. Somehow I don’t think the people below would appreciate a visit from a flying cat.',
      ],
      'Three clockwise turns of the roof drum. It catches on each compass point. The broad strands are for a cat. The silk is for a rat.',
    ),
    windlass(),
    found(
      'kiteCloth',
      'Read the name on the kite',
      'Look behind the paper',
      'sealed',
      'The kite is addressed to two different animals. Both of them are me.',
      [
        [
          'The kite',
          'Two addresses in green ink. “The red cat who interrupted the concert.” “The little rat who enters by the wall.”',
        ],
        ['You', 'That’s… a pretty good description.'],
        [
          'The kite',
          'In very small letters. “If you can both read this, hide the key. If there’s only one of you, I’m sorry.”',
        ],
      ],
    ),
    bond(
      'trustKey',
      'kiteKnot',
      'Sable',
      'Decide what to do with the key',
      'I know that hair. There used to be a tuft just inside his ear. Will you let me keep it?',
      [
        [
          'both',
          'Give her the hair and key.',
          [
            ['Sable', 'You know I’m going to try it in every door in Berkeley.'],
            ['You', 'That’s what I’m counting on.'],
          ],
        ],
        [
          'lock',
          'Keep the key. Give Sable the hair.',
          'Oh. You’ve tied it to my bell. Now I’ll know when he’s near.',
        ],
        [
          'proof',
          'Keep them together for the time being.',
          'Did you know I can smell him from here? If you’re going to keep it, at least let me stand close for a while.',
        ],
      ],
      (r, c) =>
        c === 'both'
          ? 'Sable has her father’s hair and the key.'
          : c === 'lock'
            ? 'I have the key. Sable has the lock of hair.'
            : 'I kept the lock and key together. Sable recognised the smell.',
    ),
  ),
  day(
    'The House Key',
    null,
    meet(
      'kiteEntry',
      'Sable',
      'Catch up with Sable by the kite',
      (r) => [
        r.d.trustKey === 'both'
          ? 'I didn’t get as far as Berkeley. I tried it in the padlock set in the roof. You can tell nobody’s used it in ages.'
          : r.d.trustKey === 'proof'
            ? 'I want you to do something for me before you take that to the school.'
            : 'The hair has a kink in it, exactly like the hairs in my ear. I keep having to stop and feel it.',
        ['You', 'What were you going to do if you found him?'],
        'Demand an explanation. Stamp about. Make my opinion of him very clear.',
        ['The roof', 'One of the slates shifts a little in its bed.'],
        'I’ve thought about it for so long. I don’t remember how I used to say hello.',
      ],
      'Sable wants to be with me when the key turns.',
    ),
    ...during(
      (r) => r.d.trustKey === 'both',
      found(
        'brassLid',
        'Look at the lock Sable tried',
        'Smell the keyhole',
        'key',
        'Sable stopped halfway through opening the roof. There was a voice below the boards.',
        [
          [
            'The catch',
            'Fresh brass shavings and the smell of Sable. She’s actually got the bolt most of the way out.',
          ],
          ['Sable', 'There was a sound just as it began to move. I didn’t want to go in alone.'],
          ['You', 'Then we’ll go in together.'],
        ],
      ),
    ),
    ...during(
      (r) => r.d.trustKey !== 'both',
      found(
        'brassLid',
        'Look for a matching lock in the roof',
        'Try the house key',
        'key',
        'There’s a little brass lid on the south side of the winding platform.',
        [
          [
            'The catch',
            'Something gives under a brass strip. The key goes in upside down. It takes your whole weight to turn it.',
          ],
          ['Sable', 'I thought you’d try the front door.'],
          ['You', 'There’s a great deal to be said for trying the closest thing first.'],
        ],
      ),
    ),
    found(
      'brassLid',
      'Open the roof with Sable',
      'Pull the bolt',
      'pull',
      'The key from the sky opened a stair into the loft over Aumann.',
      [
        [
          'The hatch',
          'The well smells of paper. A hinged stair folds out with a clatter. Just for a moment you think you can smell cut grass.',
        ],
        ['Sable', 'Can I go first?'],
      ],
      { mark: 'trapOpen' },
    ),
    found(
      'garretDoor',
      'Follow Sable down into the loft',
      'Trace the moons',
      'note',
      'The seven moons over the stairs are labelled with different sets of initials. Three of them say N.',
      [
        [
          'The painting',
          'Someone has scratched initials into the varnish under each moon. Two in a child’s round hand. Three in a rat’s fine, hooked script. The rest are paw prints.',
        ],
        ['You', 'Three Ns. I wonder if you get to sign it every year.'],
      ],
      { height: 0.348 },
    ),
    either(
      found(
        'garretCot',
        'Follow the scent to the bed',
        'Sniff under the blankets',
        'ribbon',
        'Sable’s blanket is up here. Two sizes of print and a little blue thread.',
        [
          ['Sable', 'I thought we’d lost this in the move. My mother made two. One under me and one on top.'],
          ['You', 'You must have been very small.'],
          ['Sable', 'Do you mind if I take a little time here?'],
        ],
        { mark: 'blanket' },
      ),
      found(
        'garretLocker',
        'Follow the scrape marks into the shadows',
        'Pull the stiff handle',
        'clip',
        'The old tin under the stairs holds a drawing of Sable as a kitten. No one knew where she’d got to.',
        [
          [
            'The tin',
            'An extraordinarily bad drawing of a cat, with a tail coming out of the wrong end. “Missing. Answers to Sable. Please check your suitcases.”',
          ],
          ['Sable', 'I slept all day in a sleeve. When I got out he only said “Did you have a good trip?”'],
          ['You', 'I’m sure he was very worried.'],
        ],
        { mark: 'sleeveDrawing' },
      ),
    ),
    bond(
      'hello',
      'garretCorners',
      'Sable',
      'Find Sable in the loft',
      (r) =>
        r.d.blanket
          ? 'Do you think I can remember it if I lie here long enough?'
          : 'What did he use to say to you when he got home?',
      [
        [
          'sing',
          'Try a very small meow.',
          [
            ['You', 'It barely gets out past my nose.'],
            ['Sable', 'Oh, that’s very good. If he doesn’t answer we’ll do a very large one.'],
          ],
        ],
        [
          'wait',
          'Settle down on the rug beside her.',
          [
            [
              'The loft',
              'For a while you breathe in time with her. A bit of down comes out of the blanket and floats across the floor.',
            ],
            ['Sable', 'He was always waiting for me to say it first.'],
          ],
        ],
        [
          'trip',
          '“Did you have a good trip?”',
          [
            ['Sable', 'Do you think I can say that very fiercely?'],
            ['You', 'I’ve heard you say “milk” very fiercely.'],
          ],
          (r) => r.d.sleeveDrawing,
        ],
      ],
      (r, c) =>
        c === 'wait'
          ? 'I sat quietly with Sable.'
          : c === 'trip'
            ? 'We rehearsed what Sable might say to her father.'
            : 'We agreed on a very small meow.',
    ),
    found(
      'garretRug',
      'Look under the round rug',
      'Lift one corner',
      'book',
      'The rug was made to cover a rolled-up school register. The first name on it is Nettle.',
      [
        [
          'The register',
          '“Founding member. Admitted at the age of four months. Retired at eighteen months.” There is an N below it.',
        ],
        ['You', 'A lot of trouble to take for fourteen months of school.'],
        ['Sable', 'Turn the page.'],
      ],
    ),
  ),
  day(
    'Nettle the Third',
    null,
    field(
      found(
        'garretStacks',
        'Find the earliest reader by the bookcase',
        'Read the first primer',
        'book',
        'The first Nettle had a white toe and four daughters. She fell asleep at the beginning of her second winter and never woke.',
        [
          [
            'In May’s hand',
            '“We put the box under the little plum tree. We shall let it stay there because when we dug up the goldfish it was a big mistake.”',
          ],
          ['You', 'Nettle. That white toe is marked on all four of her prints.'],
        ],
      ),
      found(
        'garretDesk',
        'Read the later entries at the desk',
        'Follow the hooked writing',
        'note',
        'A second Nettle taught the children. She was still learning to read when the first Nettle died.',
        [
          [
            'Kit’s handwriting',
            '“The new Nettle reads very slowly and sometimes eats the bottom of the page. But she knows about the hole in the chimney, so it seems to have worked.”',
          ],
          ['You', 'It’s the same N. You can see where he put a piece of tracing paper over it.'],
        ],
      ),
      found(
        'garretStar',
        'Look behind the gold stars',
        'Read the back of a star',
        'sealed',
        'A third Nettle wrote about teaching Ash. She put dates on facts and question marks on memories.',
        [
          [
            'On the paper star',
            '“A. has done it twice. The second time at will. I expect to see him tomorrow on the roof. Don’t forget to be astonished.”',
          ],
          ['You', 'Initial N again. The signature’s printed. Her own paw must have hurt.'],
        ],
      ),
    ),
    meet(
      'garretRug',
      'Nettle',
      'Ask which teacher you met on the roof',
      [
        'I’m the seventh. Did you get as far as the third? She had a turn of phrase.',
        ['You', 'Then you didn’t teach Ash.'],
        'I did. For six months before he went away again. I learn from the book in the morning and add to it at night. It’s a very good book.',
        ['You', 'You sound exactly like the woman who wrote the first one.'],
        'In the beginning the children cried every time. I have no intention of dying on them again if I can help it.',
      ],
      'Seven rats have held the name Nettle. They learn the book by heart. This Nettle says she met Ash recently.',
    ),
    trial(
      'garretRug',
      'Find out what Nettle remembers',
      'Ask about the book',
      'Suppose I can tell you exactly what you said to me last week. What would you learn?',
      [
        [
          'You were here last week.',
          'I can tell you just what the first Nettle said when she met the children. You’ve read what happened to her.',
        ],
        [
          'The book is truthful.',
          'Even the first two lines? I haven’t yet found two pupils who saw the same cat come up the stair.',
        ],
        [
          'Someone kept a record. I’d need a private memory to test yours.',
          [
            [
              'Nettle',
              'Oh, that’s a much better question. I’ve a memory I’ve never put on paper. You can ask me in a minute.',
            ],
          ],
          true,
        ],
      ],
      'What could I ask Nettle that the other six would never know?',
      { who: 'Nettle', prop: 'Nettle' },
    ),
    either(
      found(
        'garretPrint',
        'Look for something too awkward to print',
        'Read the crossed-out words',
        'feather',
        'The school rules forbid putting a friend’s fears on paper.',
        [
          ['A school rule', '“You may record a pupil’s mistake with their permission. Never a pupil’s fear.”'],
          ['A later addition', '“This includes the fear of being wrong.”'],
        ],
        { mark: 'fears' },
      ),
      found(
        'garretBrick',
        'Look by the chimney for an exception',
        'Open the little coat',
        'ribbon',
        'The school coat carries a sewn-in list of terrible jokes. Each one names the teacher who told it.',
        [
          [
            'A scrap sewn into a hem',
            '“How many cats does it take to turn a key? One to turn it and six to put it back in the door.”',
          ],
          ['You', 'I think there’s an exception to the record for things better left forgotten.'],
        ],
        { mark: 'jokes' },
      ),
    ),
    meet(
      'garretGate',
      'Nettle',
      'Ask for the unrecorded memory',
      (r) => [
        [
          'You',
          r.d.fears ? 'What did I tell you I was afraid of?' : 'What was the very worst joke I ever told you?',
        ],
        r.d.fears
          ? 'That you were using up somebody else’s time.'
          : '“If there are two of me, can I apply for a little more time?” You laughed. I didn’t.',
        ['You', 'I remember a bell ringing somewhere. I asked you what would happen if I went to sleep.'],
        'You asked what would happen to the other one. We rigged the lantern to find out.',
        ['You', 'Why can’t I remember doing it?'],
        'There’s a label on the lantern in your handwriting. “Nobody is to tell me how it ends.” It took a while to persuade me you meant that.',
      ],
      'I asked for the outcome of an experiment to be kept from me. The glass plates should still be in the loft.',
    ),
    bond(
      'seventh',
      'garretGate',
      'Nettle',
      'Decide how to address your teacher',
      'I can go on answering to Nettle. Or I can give you the name my sisters use. I can’t put it in the book.',
      [
        [
          'name',
          'I’d like to know who you are.',
          [
            ['Nettle', 'Bee. It’s a horrible name in a garden.'],
            ['You', 'Hello, Bee.'],
            ['Bee', 'Hello again.'],
          ],
        ],
        ['title', 'I like Nettle. Can I call you that?', 'Please do. She’s grown on me.'],
        [
          'teach',
          'What do you call yourself?',
          [
            [
              'Nettle',
              'When I’m trying to be brave I call myself Madam. You could be the first to do it out loud.',
            ],
            ['You', 'Thank you, Madam.'],
          ],
        ],
      ],
      (r, c) =>
        c === 'name'
          ? 'Nettle gave me her own name in confidence.'
          : c === 'title'
            ? 'I’ll go on calling her Nettle.'
            : 'Madam is what she calls herself when she’s afraid.',
    ),
  ),
  day(
    'An Audience of Two',
    null,
    found(
      'garretLamp',
      'Read the rest of the label on the lantern',
      'Unwrap the wick',
      'sealed',
      'There are two plates. I put them somewhere I could find them by smell, even in the dark.',
      [
        [
          'The label',
          '“The cat likes a cup of something hot. The rat eats the corners of books. If I keep the plates apart I can always tell them apart.”',
        ],
        ['Sable', 'You do keep trying to make this easy for yourself.'],
        ['You', 'If that’s me, I’m going to have a word with myself about what rats eat.'],
      ],
    ),
    field(
      found(
        'garretDesk',
        'Follow the smell of cold tea',
        'Lift the saucer',
        'mirror',
        'A blue positive under the kettle. There are three small punched holes in the brass frame.',
        [
          [
            'The slide',
            'You see the small dark shape of a cat against the milky glass. One ear has collected some jam.',
          ],
          ['You', 'Someone tried to hide this in a hurry.'],
        ],
      ),
      found(
        'garretShelf',
        'Look for a well-chewed binding',
        'Shake out the pages',
        'mirror',
        'A red positive in a book. One large hole in the mount. The red plate slides in front of the blue.',
        [
          [
            'The book',
            'The last third of the dictionary has been hollowed out. A square of red glass falls out onto a little velvet pad.',
          ],
          ['Sable', 'That’s a very elegant way of eating a book.'],
          ['You', 'I’ll be sure to tell them you approve.'],
        ],
        { form: 'rat' },
      ),
    ),
    registration(),
    screening(
      meet(
        'garretToken',
        'Sable',
        'Join Sable by the picture',
        [
          'We could take it down to the hall. Everyone who says they’ve seen one of you at a time can come and see you together.',
          ['You', 'I’d like to look at the picture a little longer.'],
          'All right. I can stay until the candle goes out.',
        ],
        'Sable thinks the picture might prove there are two of me.',
      ),
    ),
    screening(
      trial(
        'garretWall',
        'Examine the light on the sheet',
        'Read the two shadows',
        'What can I tell Sable for certain?',
        [
          [
            'We were together. See how the window fits?',
            [
              [
                'You',
                'I can leave a camera on this desk all night. I could take a thousand pictures without moving the window.',
              ],
            ],
          ],
          [
            'The rat posed first. The candle was taller then.',
            [['Sable', 'Pass me the blue plate a moment. Yes, that’s definitely a cat on the blue one.']],
          ],
          [
            'The plates disagree about the time. The cat has the taller candle.',
            [
              [
                'You',
                'Two six. Two twenty-one. If the clock was going and the candle was burning, we’ve got a quarter of an hour to account for.',
              ],
              ['Sable', 'So we could have taken both pictures of you while I went to fetch the milk.'],
              ['You', 'I can’t count heads in a picture that took fifteen minutes to make.'],
            ],
            true,
          ],
          [
            'There’s only one of me. You can see the moment I changed.',
            [['Sable', 'Which one shows you changing? I only see you sitting very still.']],
          ],
        ],
        'The clock reads 2:06 on blue and 2:21 on red. The candle is shorter on red. Both pictures could be of me.',
        { prop: null, who: 'You', radius: 1.347 },
      ),
    ),
    found(
      'garretNorth',
      'See who was winding the camera',
      'Smell the handle',
      'camera',
      'There’s a silver hair in the winding gear. Neither the cat nor the rat held the camera.',
      (r) => [
        ['You', 'Silver. Soft to the touch. A little sandalwood.'],
        ['Sable', 'Oh.'],
        ['You', 'You were here. You took these.'],
        [
          'Sable',
          r.d.hello === 'wait'
            ? 'How long would you have waited for me to tell you?'
            : 'I’d got rather attached to the idea that you’d work it out for yourself.',
        ],
      ],
    ),
    bond(
      'forget',
      'garretRug',
      'Sable',
      'Ask why Sable kept this from you',
      'You made me promise. You said it would have to be new or you’d see what you hoped to see.',
      [
        [
          'trust',
          'Tell me exactly what I asked you to do.',
          [
            [
              'Sable',
              'When you woke up, make you find the way back here all on your own. Give you this if you did.',
            ],
            ['You', 'A bit of wool?'],
            ['Sable', 'The last thing you were playing with before you fell asleep.'],
          ],
        ],
        [
          'angry',
          'I’ve been frightened. I wish you’d broken that promise.',
          [
            [
              'Sable',
              'I thought about it every morning. And then you’d start purring when I came by and I thought you were all right.',
            ],
            ['You', 'I purr when I’m afraid.'],
            ['Sable', 'Oh, I am sorry. I do too. Here. It’s the last thing you were playing with.'],
          ],
        ],
        [
          'new',
          'Can I release you from it now?',
          [
            ['Sable', 'You can. I thought about whether you could for a long time.'],
            ['You', 'What changed your mind?'],
            ['Sable', 'You asked. Hold out your paw.'],
          ],
        ],
      ],
      (r, c) =>
        c === 'angry'
          ? 'I told Sable that purring can mean fear. She’ll ask next time.'
          : c === 'new'
            ? 'Sable thinks I can let her out of promises I don’t remember making.'
            : 'I’m trusting Sable to keep the rest of the promise.',
    ),
    found(
      'garretPillow',
      'Bury your nose in the old wool',
      'Lie down with the thread',
      'ribbon',
      'The only thing that came back was a rule. Before going to sleep, tell the other one a secret.',
      (r) => [
        ['The wool', 'You know this smell. Your paws remember pushing, one and then the other.'],
        ['A voice', '“Before you go to sleep, tell the other one a secret.”'],
        ['You', 'Whose voice is that?'],
        [teacher(r), 'Yours. You used to say it every night. Once at each end of the bed.'],
      ],
    ),
  ),
  day(
    'The Secret With No Words',
    null,
    meet(
      'garretCorners',
      'Nettle',
      'Ask how to leave a secret',
      (r) => [
        ['You', 'Do you know what my secret was, ' + teacher(r) + '?'],
        'I should hope not. A child showed me how to make a perfectly good secret without having to keep it inside anybody’s head.',
        ['You', 'Even mine?'],
        'You used to bet your breakfast on it. Go and see if you can find her invention. I’ve kept it in the loft. It came with its own little hammer.',
      ],
      'A child kept a secret without trusting it to a person. She used a hammer.',
    ),
    field(
      found(
        'garretCrate',
        'Find the hammer behind the chair',
        'Work the catch',
        'spool',
        'The box holds a spring hammer on a brass arm and five matching cups in a ring. Each has its own note.',
        [
          [
            'A note under the lid',
            '“Do not use these for tea. Especially do not try to pour off the water. It took an entire holiday to get the iris right.”',
          ],
          ['You', 'A different amount of water sealed into the bottom of each cup.'],
          ['Sable', 'What would it cost a person to write “do not drop”?'],
        ],
      ),
      found(
        'garretFiles',
        'Look for the other half in the files',
        'Thread a strip of paper',
        'clip',
        'Each tap punches a hole in a rolling strip. It curls up inside a little box. Only opening the box breaks the seal.',
        [
          [
            'The brass box',
            'Five needles. One for each cup. There’s no lid on the outside, only a mouth with a row of teeth.',
          ],
          ['You', 'Once it goes in I can’t read it again. I could play something that only I knew.'],
        ],
      ),
    ),
    found(
      'garretBench',
      'Read the child’s rules by the chalkboard',
      'Read the experiment book',
      'book',
      'The cat must make up a tune with five different notes before bed. The rat must play it on waking. Then open the box.',
      [
        ['May at nine', '“Kit says a rat is poor at music. I say he should hear himself on the recorder.”'],
        ['A second hand', '“Kit is going to be extremely rich if she lets him take the other side of this.”'],
        [
          'May at nine',
          '“One song as the cat. Each cup once. Seal the box. Sleep. Make the same song as the rat. One try, and then open both boxes.”',
        ],
      ],
    ),
    bond(
      'nightGuard',
      'garretGate',
      'Sable',
      'Decide where Sable should spend the night',
      'I used to stand behind the smallest one and tremble a bit when you went the wrong way. Sometimes it helped.',
      [
        [
          'outside',
          'Wait for me on the other side of the door.',
          [
            ['Sable', 'All right. Leave me a bit of rug.'],
            ['You', 'You can have the blanket.'],
            ['Sable', 'I’m going to look very dignified.'],
          ],
        ],
        [
          'inside',
          'Stay with me. I’ll need to know if I talk in my sleep.',
          [
            ['Sable', 'You do. It makes a sound like two little birds fighting over a bit of straw.'],
            ['You', 'I would still rather have you here.'],
          ],
        ],
        [
          'check',
          'Could you make up a tune of your own in the next room?',
          [
            [
              'Sable',
              'And we can see how often we both think of the same thing? Good. I’ll look after the other set.',
            ],
            ['You', 'We’ll see if we can hear each other through that door.'],
          ],
        ],
      ],
      (r, c) =>
        c === 'outside'
          ? 'Sable will spend the night outside the door.'
          : c === 'inside'
            ? 'I asked Sable to stay. She can tell me what I do in my sleep.'
            : 'Sable is making up a tune in the next room.',
    ),
    trial(
      'garretRug',
      'Set the cups out on the carpet',
      'Set out the china',
      'What would make it harder to pass without remembering the notes?',
      [
        [
          'I’ll sing the tune to Sable first.',
          [['Sable', 'I know that trick. You’ll be watching my ears like a hawk.']],
        ],
        [
          'I’ll leave the cups exactly where they were.',
          [['You', 'I can follow my own scent for hours. I might get it right with my eyes shut.']],
        ],
        [
          'We’ll swap in clean cups and move them round.',
          [['Nettle', 'That’ll be a job for the school while you’re asleep. We’ll roll the rug up too.']],
          true,
        ],
        [
          'Put the recording by my pillow so I can check it.',
          [['You', 'And if I do, I’ll have to explain where I learnt the tune.']],
        ],
      ],
      'In the morning the cups will be in new places. The school will change the rug and put out clean china.',
      { who: 'You', prop: 'measure' },
    ),
    fiveCups(false),
    found(
      'garretCot',
      'Seal the first recording by the bed',
      'Close the lid',
      'sealed',
      'The first tune is sealed in the tin. If I hear it again, I’ll know where to start.',
      (r) => [
        ['The tin', 'The paper slips beyond the teeth. You test it once, with a claw. It won’t come back.'],
        [
          teacher(r),
          'There are a hundred and twenty tunes. I bet my breakfast that tomorrow you’ll give us yours.',
        ],
        ['You', 'What are you having?'],
        [teacher(r), 'Porridge. I’m hoping to do very well out of this.'],
        [
          'Sable',
          r.d.nightGuard === 'inside'
            ? 'I’ll take the end nearest the door. Leave me a little room.'
            : r.d.nightGuard === 'outside'
              ? 'I shall be right outside with a blanket. Call if you need me.'
              : 'I’m taking the other set outside. Give me a good loud meow if you can hear me.',
        ],
      ],
    ),
    putToBed(),
  ),
  day(
    'In the Other Hand',
    5,
    fiveCups(true),
    found(
      'garretNorth',
      'Break the seal on both boxes',
      'Unroll the strips',
      'spool',
      (r) => 'Cat · ' + songName(r.d.eveningSong) + '. Rat · ' + songName(r.d.morningSong) + '.',
      (r) => [
        ['Under the first seal', 'The cat played ' + songName(r.d.eveningSong) + '.'],
        ['Under the second seal', 'The rat played ' + songName(r.d.morningSong) + '.'],
        [
          'You',
          r.d.eveningSong === r.d.morningSong
            ? 'I remember the tiny wobble in the last note. It sounded exactly like that.'
            : 'This morning I put ' +
              songName(r.d.morningSong?.slice(0, 2)) +
              ' first. Somewhere along the way I made a different tune.',
        ],
        [
          teacher(r),
          r.d.eveningSong === r.d.morningSong
            ? 'One hundred and nineteen possible breakfasts and I’ve won the porridge.'
            : 'I don’t suppose there’s a chance you’ll want to trade? I put quite a lot of work into that porridge.',
        ],
      ],
    ),
    ...during(
      (r) => r.d.nightGuard === 'inside',
      meet(
        'garretCot',
        'Sable',
        'Ask the witness by the bed',
        [
          'Nothing for hours. Then you stood up and said, very clearly, “I’m going to the door.”',
          ['You', 'Did I?'],
          'You turned round three times and lay straight back down on my head. So I should say you told me a lie.',
          ['You', 'Was I a rat?'],
          'I know what a cat feels like when it sits on my head.',
        ],
        'Sable saw a cat rise and lie down. I spoke in my sleep. She remembers no rat going to the door.',
        { mark: 'roseAsCat' },
      ),
    ),
    ...during(
      (r) => r.d.nightGuard === 'outside',
      found(
        'garretDoor',
        'Examine the blanket under the door',
        'Feel the worn hem',
        'cloth',
        'A long crease on my side of the door ends in a single large pawprint. The latch is still bolted.',
        [
          [
            'The blanket',
            'From one end of the folded edge to the other runs a narrow, hard crease. At the very end, in the shadow of the doorpost, is the print of a large paw.',
          ],
          [
            'Sable',
            'I felt someone lean on this side of the door. I called out to you. I assumed you’d gone back to sleep.',
          ],
          ['You', 'I don’t remember getting out of bed.'],
        ],
        { mark: 'walkedAsCat' },
      ),
    ),
    ...during(
      (r) => r.d.nightGuard === 'check' || !r.d.nightGuard,
      meet(
        'garretDoor',
        'Sable',
        'Open the door for Sable',
        (r) => [
          'I could hear your footsteps. The notes I heard were too soft to pick out.',
          ['Sable’s strip', 'Jade · poppy · lilac · lemon · iris.'],
          [
            'You',
            r.d.eveningSong === '30421'
              ? 'That’s exactly what I played. You think I’d better start worrying now?'
              : 'Different. I didn’t hear a thing until the door rattled.',
          ],
          'I didn’t touch the door. I thought that was you.',
        ],
        'Sable heard footsteps near the door, even with a second tune playing outside.',
        { mark: 'checkedAsCat' },
      ),
    ),
    bond(
      'result',
      'garretBench',
      'Nettle',
      'Tell Nettle what you remember',
      (r) =>
        r.d.eveningSong === r.d.morningSong
          ? 'When did you first remember the tune?'
          : 'When did you decide on the second tune?',
      [
        [
          'knew',
          'I knew before I touched the first cup.',
          [['Nettle', 'In which case you knew at least one thing that neither Sable nor I could have told you.']],
        ],
        [
          'led',
          'My paws went there all by themselves.',
          [['Nettle', 'It happens. I can still climb into my mother’s arms when I close my eyes.']],
        ],
        [
          'guessed',
          'I guessed.',
          [['Nettle', 'Thank you. It’s a tremendous nuisance, people who say they knew the answer all along.']],
        ],
        [
          'different',
          'I played something else on purpose.',
          [
            [
              'Nettle',
              'Oh, well played. Your predecessor tried that too. Got very annoyed when I ate the porridge anyway.',
            ],
            ['You', 'My predecessor?'],
          ],
          (r) => r.d.eveningSong !== r.d.morningSong,
        ],
      ],
      (r, c) =>
        c === 'different'
          ? 'I chose to play something else. Nettle took that as a compliment.'
          : c === 'knew'
            ? 'I was sure of my song before I began.'
            : c === 'led'
              ? 'I followed a memory in my paws.'
              : 'I didn’t pretend I knew the tune.',
    ),
    field(
      found(
        'garretFiles',
        'Count the old strips in the box file',
        'Sort the pairs',
        'ribbon',
        'Nine previous pairs. Eight pairs match. The ninth is missing the second strip. One long slot and three short ones.',
        [
          [
            'The file',
            'You can put one strip over the other and see every hole go dark. Eight times. In the last folder there is only a single strip.',
          ],
          ['You', 'I know this. I slept on a piece of this up on Darwin.'],
        ],
      ),
      found(
        'garretDesk',
        'Look at the dates in the little book',
        'Open the back cover',
        'book',
        'Each morning after the test I repeated my name and address. On the ninth morning the next page is blank.',
        [
          [
            'The ledger',
            'Eight rows in two columns. Each line has the address of the loft in perfectly legible rat writing.',
          ],
          ['You', 'The dates are weeks apart. It looks like we kept coming back.'],
          ['The next page', 'A day before the blackout. Two names at the top of the page. No address.'],
        ],
      ),
      found(
        'garretBrick',
        'Find the carbon under the coat',
        'Read the faint writing',
        'note',
        'Two names. One is mine. The other is written as a description. “Old cat. One white ear.”',
        [
          [
            'In the carbon paper',
            'A ghost of two names. You can still see the little dot in the middle of your own print. Beside it an old cat with a single white ear.',
          ],
          ['You', 'He was here when it happened.'],
        ],
        { form: 'rat' },
      ),
    ),
    meet(
      'garretCorners',
      'Nettle',
      'Ask why the last row is empty',
      (r) => [
        r.d.result === 'different'
          ? 'By your predecessor I meant the you who used to live here. I’ve been trying very hard to stop treating you as if you were her.'
          : 'When you came up the first time, you asked me to be as stubborn about this as you were.',
        'For eight mornings you were quite yourself. On the ninth night you asked me to leave you alone with an old friend.',
        ['You', 'On the ninth morning I didn’t know the way home.'],
        'On the ninth morning there was no one here. No you. No Ash. Two empty beds. That was the morning they turned the lights off.',
        ['You', 'Where was Sable?'],
        'Downstairs with the woman from the inn. Where she’s asked you to meet her now.',
      ],
      'The last night in the loft Ash and I were together. On the morning of the blackout the loft was empty.',
    ),
    found(
      'garretDoor',
      'Pick up the note Sable left on the door',
      'Lift the corner',
      'sealed',
      (r) =>
        r.d.sat
          ? 'It’s Thursday. I promised Sable the voice of someone who knew Ash. She’s gone to wait at Registration.'
          : 'Sable has gone to Registration to hear the morning greeting.',
      (r) => [
        [
          'Sable',
          r.d.sat
            ? '“It’s tomorrow. I’m holding you to one impossible thing.”'
            : '“I think I can get May to talk to the house. Please come.”',
        ],
        ['You', 'She’s drawn herself at the front desk with a very severe expression.'],
        [teacher(r), 'You can take the stair the way you came. Or you can come and help me with a window.'],
      ],
    ),
  ),
  day(
    'One Impossible Thing',
    null,
    found(
      'garretLatch',
      'Free the shutter by the file boxes',
      'Pull the bolt',
      'key',
      'There’s a linen basket at the north end of the loft. Stand on the lining and tug the cord to ride down. A brass bell calls it back.',
      (r) => [
        [
          'The linen window',
          'A little bolt flies out. The shutters fold flat, letting in the smell of the first hot bread of the morning.',
        ],
        [
          teacher(r),
          'The linen goes down to the alley behind the hall. If you could see to it that the linen got itself to Registration in good time?',
        ],
        ['You', 'I see. I’m the linen.'],
        [teacher(r), 'Stand on the blue lining and give the cord a pull. You can ring for it from either end.'],
      ],
      { mark: 'linen' },
    ),
    meet(
      'reception',
      'Sable',
      (r) =>
        r.d.sat ? 'Keep your appointment with Sable at Registration' : 'Join Sable at the Registration desk',
      (r) => [
        r.d.sat
          ? 'It’s Thursday. What did you get me?'
          : 'I nearly went and got you. She’s been talking to the telephone all morning.',
        [
          'You',
          r.d.sat
            ? 'A woman who knew your father. She’ll be here in a minute. Are you ready?'
            : 'How do you feel about talking to someone who knew him?',
        ],
        'I would rather like to be the only person she talks to for a minute. I don’t suppose you can arrange that.',
        ['You', 'I can arrange to go under the desk.'],
        'Thank you. While you’re down there, have a look for something quite small that she might remember. You’ll know whose it is.',
      ],
      (r) =>
        r.d.sat
          ? 'I made it in time to keep my promise. Sable wants to be the first one May sees.'
          : 'Sable wants to meet May on her own.',
    ),
    either(
      found(
        'desk',
        'Look under the desk for a keepsake',
        'Pry up the loose board',
        'paw',
        'A cast of a small paw. The little toe is missing. Someone impressed the same foot in three different sizes.',
        [
          [
            'The floorboard',
            'A pawprint in a round of salt dough. Someone has baked a piece of string right into it. The smallest toe never touched the dough.',
          ],
          ['You', 'Tiny. A kitten’s. I can roll it right up to her.'],
        ],
        { mark: 'saltPrint', form: 'rat' },
      ),
      found(
        'bell',
        'Try the little drawer under the bell',
        'Catch the hanging thread',
        'ribbon',
        'A scrap of grey blanket embroidered with two names. The last word has been sewn in with whiskers.',
        [
          [
            'The cash drawer',
            'At the back is a little mat made out of a grey blanket. In blue thread somebody wrote “Ash and”. The next word is very hard to see.',
          ],
          ['You', 'There are whiskers sewn into it. I can just put it down in front of her.'],
        ],
        { mark: 'whiskerMat', form: 'cat' },
      ),
    ),
    ...during(
      (r) => r.d.saltPrint,
      found(
        'reception',
        'Roll the print into the light',
        'Roll it to Sable',
        'paw',
        'May made the print the first day she met Sable. Ash fetched her from a suitcase.',
        [
          [
            'Morning shift',
            'A trolley wheel squeals. A small cat walks out from behind a heavy wooden leg. The dough rolls lazily through the sunlight and falls over.',
          ],
          ['May', '“Oh. That’s mine. You must be very, very gentle with that.”'],
          [
            'May',
            '“There was this little grey scrap we lost in a suitcase. Her father sat on the lid and howled until I opened it.”',
          ],
          ['May', '“She used to do that with her foot. Just like that.”'],
        ],
      ),
    ),
    ...during(
      (r) => r.d.whiskerMat,
      found(
        'reception',
        'Put the mat down in the light',
        'Spread it out for Sable',
        'cloth',
        'May taught Kit to sew on the blanket and wrote Sable’s name with Ash’s whiskers.',
        [
          [
            'Morning shift',
            'The laundry trolley creaks to a stop. A woman in very soft shoes crouches beside a very small grey cat.',
          ],
          ['May', '“Well, you have made a mess of this, haven’t you? Let’s get this right way up.”'],
          ['May', '“Ash and Sable. Kit made the A. We saved every whisker we could find for when the baby came.”'],
          ['May', '“Goodness. You’ve got his eyes.”'],
        ],
      ),
    ),
    found(
      'desk',
      'Give Sable a moment alone with May',
      'Keep still under the desk',
      null,
      (r) =>
        r.d.sat
          ? 'Sable got to hear about the day her father managed to shut a door on his own tail twice.'
          : 'May made Sable laugh with a story about her father’s tail.',
      (r) => [
        ['You', 'You stay very still. Above you there’s a quiet squeak as someone sits down on a chair.'],
        ['Sable', r.d.hello === 'sing' ? 'Mrrp.' : r.d.hello === 'trip' ? 'Did you have a good trip?' : '…'],
        [
          'May',
          '“I’m afraid I did laugh at him. Once, when he caught his tail in the door. The second time I actually had to sit down.”',
        ],
        ['May', '“You see, he was trying to show me how he’d done it.”'],
        [
          'Under the desk',
          'From the other side of the board you hear a little choking sound. Then the sound of two people laughing.',
        ],
        ['May', '“I wish I’d brought him with me this morning. If I’d known you were here.”'],
      ],
    ),
    bond(
      'breakfast',
      'chalk',
      'Sable',
      'Find Sable in the quiet end of the hall',
      'What was the last thing she said? I wanted to hear it so badly that I’m not sure I did.',
      [
        [
          'direct',
          '“I wish I’d brought him with me this morning.”',
          [
            ['Sable', 'Oh, thank you.'],
            ['You', 'I know we have to find out what she meant.'],
            ['Sable', 'You may wait about twenty seconds before saying anything else you know.'],
          ],
        ],
        [
          'quiet',
          'Put your forehead against hers.',
          [
            ['Sable', 'All right. You heard it too.'],
            ['At the window', 'The edge of one silver ear ticks very gently against your own.'],
            ['Sable', 'Do you think I could have about a minute to believe he’s all right?'],
          ],
        ],
        [
          'record',
          'Write down every word while we both remember.',
          [
            ['Sable', 'Can I keep the paper?'],
            ['You', 'Of course.'],
            [
              'Sable',
              'I’ve never really understood about the book before. It’s like getting an extra minute of this morning when I thought it was all over.',
            ],
          ],
        ],
      ],
      (r, c) =>
        c === 'record'
          ? 'Sable kept a copy of what May said.'
          : c === 'quiet'
            ? 'Sable asked for a minute to believe her father was all right.'
            : 'I repeated May’s words exactly.',
    ),
    found(
      'bell',
      'See what May left at the bell',
      'Turn over the brass tag',
      'sealed',
      'Thursday. May has invited the house to take tea at her flat. Someone on four feet has already accepted.',
      [
        [
          'A new tag',
          '“To House, care of the front desk. Tea, Thursday at four. I’m on the top floor. The postman will know where.”',
        ],
        ['You', 'Her flat. Sixty feet in the air.'],
        [
          'On the back',
          'In a large brisk paw, underneath a little crown of ink, someone has written “We accept.”',
        ],
      ],
    ),
  ),
  day(
    'His Majesty the Postman',
    null,
    found(
      'desk',
      'Check the address on the envelope',
      'Check the postmark',
      'sealed',
      (r) => 'The invitation came to the ' + printed(routeSlip(r)) + '. Someone signed with a little crown.',
      (r) => [
        [
          'The flap',
          'Under the gum is a ' + printed(routeSlip(r)) + '. The address has been neatly cut out of the front.',
        ],
        ['You', '“The postman will know where.” I wonder how I’m supposed to ask him.'],
        ['A tiny voice', 'His Majesty never grants an audience before lunch.'],
      ],
    ),
    meet(
      'rose',
      'Tuck',
      'Look for a king at the rose window',
      (r) => [
        ['Tuck', 'You’re supposed to laugh at that bit.'],
        ['You', 'I was wondering what a king was doing stealing our letters.'],
        [
          'Tuck',
          'He’s a sorter. You put your answer in his mouth, under the right flag, and he makes a lovely sound. Kit made him out of an organ.',
        ],
        ['You', r.d.tuckJob === 'child' ? 'Are you having a good day off?' : 'And what do you do?'],
        [
          'Tuck',
          'I’m His Majesty’s Stationery. I look after the paper. And I said yes to the tea for you. I thought if I said it before she changed her mind it might be all right.',
        ],
      ],
      'Tuck drew the crown. The postman is Kit’s sorting machine, out at the gate.',
      { label: 'Speak through the sill' },
    ),
    found(
      'bell',
      'See how the dispatch book works',
      'Read Tuck’s receipts',
      'book',
      (r) =>
        'May’s route to Lighthaven · ' +
        copyLine(r) +
        '. Each stop trades two kinds of mail. Everything else goes straight through.',
      (r) => [
        [
          'His Majesty’s Stationery',
          '“From May to the house today. ' + copyLine(r) + '. Mark the bags as they change hands.”',
        ],
        ['Tuck', 'The bags change at every stop. A letter can arrive under quite a different flag.'],
        ['You', 'Which means I have the mark where it came out. What I want is the flag where it went in.'],
        [
          'Tuck',
          'You can try out a flag on the test strip first. It’s the narrow mouth below each flag. I promised I wouldn’t put a paw in it again.',
        ],
      ],
    ),
    field(
      found(
        'piano',
        'Look up the organ stop in the parlour',
        'Read the card on the keyboard',
        'note',
        'Organ · Bags wearing two bands exchange sun and moon. The others go straight through.',
        [
          ['Organ', '“Exchange the suns and moons on all bags with two bands. Leave single bands alone.”'],
          [
            'In pencil',
            '“Kit, if you take another one of these keys for the sorter I’m going to post you through it.”',
          ],
        ],
      ),
      found(
        'stacks',
        'Find the bindery stamp in the stacks',
        'Lift the blotter',
        'paw',
        'Bindery · Every red bag trades one band for two or two for one. Blue bags go straight through.',
        [
          ['Bindery', '“Red only. Exchange the one-band and two-band bags. Don’t disturb their suns and moons.”'],
          [
            'You',
            'There are two wet bands of red across the blotter. Someone else needed to know this in a hurry.',
          ],
        ],
      ),
      found(
        'study',
        'Check the glasshouse list by the reading lamp',
        'Turn the glass',
        'mirror',
        'Glasshouse · Every moon exchanges red and blue. The suns go straight through.',
        [
          ['Glasshouse', '“Sort the moon bags again. Exchange red and blue. Leave the suns where they are.”'],
          ['Under the glass', 'A note of an unpaid fine for the return of a single damp kitten.'],
        ],
      ),
    ),
    meet(
      'inn',
      'Finch',
      'Meet the morning post outside the hall',
      (r) => [
        'A house at the top of a hill. A private invitation. And a rat under a cup in the first-class dining room trying to stop me opening my own mail.',
        ['You', 'What did Kite say?'],
        'That I ought to ask you. I can test a flag before we commit. You’ll find eight by the gate. Each belongs to a different house.',
        ['You', 'I need to send from the house that would land a letter in the ' + printed(routeSlip(r)) + '.'],
        'That’s right. You know, when I made him get under the cup I thought I’d feel a lot better about it than I do.',
      ],
      'There are eight house flags at the gate. Each test runs a letter from that house to Lighthaven.',
    ),
    postRack(),
    bond(
      'teaReply',
      'walk',
      'Finch',
      'Write a reply while the post waits',
      'Tuck said “we accept.” Good. But she might not have room for all of us. Who am I putting down?',
      [
        [
          'sable',
          'Me and Sable. It’s her father.',
          [
            ['Finch', 'I’ll tell her to pack. She’s folded a very large blanket into a very small square.'],
            ['You', 'Will she know what to do if she finds him?'],
            ['Finch', 'No. See you don’t try to tell her.'],
          ],
        ],
        [
          'teacher',
          'Me and the teacher. May should know who’s coming.',
          [
            ['Finch', 'I’ll book a seat for a lady with an extremely long tail.'],
            ['You', 'I’ll need to explain it to Sable.'],
            ['Finch', 'I should say. You’ll probably only get to do it once.'],
          ],
        ],
        [
          'one',
          'Write down one. I’m going to find out who we can trust.',
          [
            ['Finch', 'I’ve never known anybody who was good at that on an empty stomach.'],
            ['You', 'The invitation said tea.'],
            ['Finch', 'A great deal can happen between breakfast and tea.'],
          ],
        ],
      ],
      (r, c) =>
        c === 'sable'
          ? 'I booked places for Sable and myself.'
          : c === 'teacher'
            ? 'I booked a second place for Nettle.'
            : 'I asked to go alone.',
    ),
    found(
      'gateFloor',
      'Catch the return before it curls up',
      'Catch the slip',
      'ribbon',
      (r) =>
        'Two houses share a stop called the Lanterns. Our ticket says ' +
        (r.d.teaReply === 'one' ? 'one passenger.' : 'two passengers.'),
      (r) => [
        [
          'The printer',
          'A little red tongue comes out with a thin strip of paper on it. “The Lanterns. Last collection at three.”',
        ],
        ['Finch', 'You’re going to be someone’s parcel.'],
        ['You', r.d.stamps ? 'I’m glad I tested the address first.' : 'How much do I owe you?'],
        ['Finch', 'You can get me my cup back. It’s at Bayes.'],
      ],
    ),
  ),
  day(
    'Company for Lunch',
    0,
    signal(
      'underTable',
      'Answer the scratching under the Bayes table',
      'rat',
      'The rat under Finch’s cup is Kite. He went in of his own accord.',
      [
        ['The china', 'At the first little squeak the handle turns very slowly towards you.'],
        ['Kite', 'You may put me down as “out”.'],
        ['You', 'How long have you been hiding under a teacup?'],
        ['Kite', 'I got under it for a perfectly good reason. While I was down here I thought of another.'],
      ],
      {
        prop: 'china',
        label: 'Listen to the cup',
        inspect: 'There’s a tail sticking out. A very small voice might get under the rim.',
      },
    ),
    found(
      'underTable',
      'Get Finch’s cup back',
      'Lift the handle',
      'china',
      'Kite has been repairing a child’s paper train. It’s a surprise. He also wants to avoid talking to me.',
      [
        ['Kite', 'Mind the engine. There’s a bit of sugar drying on the back axle.'],
        ['You', 'Where did you get a train?'],
        [
          'Kite',
          'A friend. The friend gave me two days to fix it and I was down to about forty minutes when Finch caught me at the glue.',
        ],
        ['You', 'And the other reason?'],
        ['Kite', 'I was hoping you’d go away.'],
      ],
      { form: 'cat' },
    ),
    meet(
      'bayes',
      'Kite',
      'Catch up with Kite by the stairs',
      (r) => [
        'You met my teacher. Found out about the two animals and the photographs.',
        ['You', 'I found out what I sound like when I ask people to lie to me.'],
        r.d.forget === 'angry'
          ? 'I should have told you even if it meant you never trusted me again. I am sorry.'
          : 'I’d rather have my tail trodden on than do that again.',
        ['You', 'Tell me what you know about the night I left the loft.'],
        'You came down here to see me. You wanted to know whether a school could issue a receipt in the name of someone who couldn’t collect it yet.',
        ['You', 'What was I paying for?'],
        'A place in the school. You had one already. I’ll let you work out the rest without me under a cup.',
      ],
      'The night before the blackout I wanted a receipt for a school place. It was meant for someone who couldn’t yet collect it.',
    ),
    found(
      'lampRoom',
      'Look in the new admissions book',
      'Read yesterday’s accounts',
      'book',
      (r) =>
        r.d.bookOrder === 'execute'
          ? 'There’s a claim for ' +
            (r.d.futureDebt || 1) +
            ' mana against the Future Guests Fund. It’s in my own name.'
          : r.d.bookOrder === 'appeal'
            ? 'The school returned the tickets for the sea. A place for one new pupil remains paid up.'
            : 'The school accepted my guarantee. There was already a deposit in my own name.',
      (r) => [
        ['Admissions', 'A receipt dated the night before the blackout. The handwriting is familiar.'],
        [
          'Admissions',
          '“Reserve one place for the next student to open the linen window. Fees paid in full. Ask their name on arrival.”',
        ],
        [
          'You',
          r.d.tookLift
            ? 'I took the linen basket down. That’s me.'
            : 'I came down the long way. The old me would have been very surprised.',
        ],
        [
          'You',
          r.d.bookOrder === 'execute'
            ? 'My own name. I’ve borrowed ' + (r.d.futureDebt || 1) + ' mana from myself.'
            : r.d.bookOrder === 'appeal'
              ? 'Right below the line where they gave back the tickets for the sea.'
              : 'That’s my name under the guarantee. And that’s my name in the older book.',
        ],
        ['In the margin', '“If they give you my name, please ask them to stay.”'],
      ],
    ),
    ...during(
      (r) => r.d.bookOrder === 'execute',
      meet(
        'clock',
        'Finch',
        'Settle the account with Finch',
        [
          'A debt to every animal who’ll ever turn up, and you’re the first in the queue. Would you like me to cancel it?',
          ['You', 'There might be someone behind me. They weren’t there when we made the bet either.'],
          'I’m delighted to hear it. I’ve just lent your full share to a little girl in the garden. She’s very anxious to get her father home.',
          ['You', 'If she can’t pay?'],
          'She promised me a ride on a train. I’ve never been on a train.',
        ],
        'I left the money I owed in the fund. Finch has made a loan to a girl building a railway.',
        { mark: 'fundRide' },
      ),
    ),
    ...during(
      (r) => r.d.bookOrder === 'guarantee',
      meet(
        'counter',
        'Gilly',
        'Find out what became of your guarantee',
        (r) => [
          r.d.change
            ? 'Finch says she gave you back four. You could have bought most of a pudding with that.'
            : 'Finch says you let them keep all five. That’s a whole pudding.',
          ['You', 'Not all by myself.'],
          'I put your name on the tin. If somebody wants a place at school and hasn’t got five, I’m going to let them put their name on the tin too.',
          ['You', 'What’s in the tin?'],
          'So far just our names. And the pudding.',
        ],
        'Gilly will share her pudding with the next pupil who comes in short of the fee.',
        { mark: 'pudding' },
      ),
    ),
    ...during(
      (r) => r.d.bookOrder === 'appeal',
      meet(
        'stair',
        'Tuck',
        'Hear what the class decided about the sea',
        [
          'We’re still going. We put on a vote. You may be interested to learn we voted for the sea by five to one.',
          ['You', 'Who voted against?'],
          'I did. Somebody has to do it or what’s the point of voting? I’ve found another train. A friend of mine’s got one small enough to fit through a window.',
        ],
        'Tuck says the class is looking for a cheaper way to the sea.',
        { mark: 'seaVote' },
      ),
    ),
    either(
      found(
        'kitchen',
        'Take a long lunch with the children',
        'Pull up a saucer',
        'cheese',
        'I had lunch in the kitchen with the three of them. Minnow said I could practice what to do if I woke up far from home.',
        (r) => [
          ['Gilly', 'It’s a cheese sandwich. There were going to be two, but somebody ate all the cheese.'],
          ['Minnow', 'We’ve got a theory about who. It’s a secret until we’ve smelt your breath.'],
          ['You', r.d.pudding ? 'I thought there was pudding.' : 'This school has got much too clever.'],
          [
            'Tuck',
            'If you end up in the wrong parcel, you can always write back. Put a nice thing in with the letter so we’ll know it’s you.',
          ],
        ],
        { mark: 'tookLunch' },
      ),
      found(
        'newel',
        'Have a quiet word with Kite on the landing',
        'Share the shade',
        'Kite',
        'Kite asked me what I’d like somebody to tell me if I lost my memory again.',
        [
          ['Kite', 'If we have to do this again, what would you like me to say to you?'],
          ['You', 'Say “We’ve met before.” Before I do something stupid.'],
          ['Kite', 'It’s not going to leave me an awful lot of time.'],
          ['You', 'Do try.'],
        ],
        { mark: 'sawKite', who: 'Kite' },
      ),
    ),
    ...during(
      (r) => r.d.teaReply === 'sable',
      meet(
        'terrace',
        'Sable',
        'Help Sable with her packing',
        (r) => [
          r.d.blanket
            ? 'I got it down to the size of a pocket handkerchief and then I sneezed.'
            : 'Do you suppose they’ll let me take a picture in an envelope? I don’t want him thinking I’ve forgotten.',
          ['You', 'I’ve got room.'],
          'I’ve changed my mind about what to say when I see him. I think I’m going to tell him something I’ve done that I’m proud of.',
          ['You', 'What?'],
          'I really did get that woman to open a window.',
        ],
        'Sable wants to tell Ash about a window in Aumann Hall.',
      ),
    ),
    ...during(
      (r) => r.d.teaReply === 'teacher',
      meet(
        'terrace',
        'Sable',
        'Tell Sable about the second ticket',
        [
          'I would have liked you to ask me. You ought to know that.',
          ['You', 'I thought he might need somebody who knew what had happened.'],
          'I’ve been trying to decide whether I’m the sort of person who sulks. I think the evidence is quite strong.',
          ['At the gate', 'She prods a folded letter with one claw.'],
          'Please let him read it on his own. Even if he takes a very long time.',
        ],
        'Sable has asked me to carry a private letter for Ash.',
        { mark: 'carryLetter' },
      ),
      meet(
        'market',
        'Nettle',
        'Collect your passenger',
        (r) => [
          r.d.seventh === 'name'
            ? 'Bee will travel. Nettle will stay at school, if I can manage it.'
            : 'I’m bringing a stamp, several hundred feet of twine and the last three pages of a book.',
          ['You', 'I take it you’ve got room for a sandwich?'],
          'I’ve brought a sandwich for a very particular purpose. Please don’t eat it.',
        ],
        'My teacher has a plan for getting into the top flat.',
      ),
    ),
    ...during(
      (r) => r.d.teaReply === 'one' || !r.d.teaReply,
      meet(
        'terrace',
        'Sable',
        'Say goodbye to Sable at the terrace',
        [
          'You were afraid that when May said “him”, she meant somebody else.',
          ['You', 'Yes. You’re allowed to be angry about it.'],
          'I’m getting quite good at that. While you’re out I’m going to have a look at the place where I first met you.',
          ['You', 'The betting board?'],
          'Much earlier. Be careful, please.',
        ],
        'While I travel alone, Sable will investigate where we first met.',
        { mark: 'sabSearch' },
      ),
    ),
    meet(
      'back',
      'Finch',
      'Return the cup to Finch',
      (r) => [
        ['You', 'One cup, with thanks from the children. There’s a bit of sugar on the handle.'],
        'I was trying to give Kite a reason to stay for lunch. What he does with my good china is his own affair.',
        ['You', 'Is that the bag?'],
        'That is the bag. Do you know how to get home?',
        [
          'You',
          r.d.teaReply === 'sable'
            ? 'Between the two of us I think so.'
            : r.d.teaReply === 'teacher'
              ? 'I’ve got help.'
              : 'I can write back.',
        ],
        'Good. Tie the other half of your ticket round the handle. I’ll keep it here. You can ask to come home any time.',
      ],
      'Finch has my return ticket. There’s a bag by the inn, bound for the Lanterns.',
    ),
  ),
];

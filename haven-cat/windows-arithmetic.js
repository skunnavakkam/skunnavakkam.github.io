import {
  storyPage as day,
  found,
  meet,
  field,
  during,
  either,
  trial,
  bond,
  wager,
  signal,
  hop,
} from './chapters.js';
import { arrange, argue, witness, pattern } from './experiments.js';
import { trail } from './traces.js';
import { exchange } from './bell-wire.js';
import { counting } from './counting.js';

export const arithmetic = [
  day(
    'One Guest, Two Entrances',
    5,
    meet(
      'lumen',
      'Lumen',
      'Give Lumen the other half of the feather',
      [
        'She really said I could keep it? Oh, lovely. I’ve always wanted a decent pair of wings.',
        ['You', 'You have four.'],
        'These are for my niece. She’s doing a play about an eagle.',
        'There’s a package for the class at the front desk. I took the liberty of opening it. Then I mended it. Then I remembered I can’t read, so I took the label to Pip.',
        ['Pip', 'She brought me the stamp.'],
      ],
      'May left a package for the class at Registration.',
    ),
    found(
      'reception',
      'Find the delivery behind Registration',
      'Slip the green string off',
      'spool',
      'May sent the old counting carpet. Every opening they leave for an animal costs money. She wants to know how many to ask for.',
      [
        [
          'May',
          '“Dear House, I can ask for brass catches to hold the new windows open a crack. I need a number. The fitter is coming on Friday.”',
        ],
        ['May', '“I know of one cat. Are there any other guests who need a way in?”'],
        [
          'On the wrapping',
          'There’s a second address beneath the string. “Departures. Live animals. One basket.”',
        ],
        [
          'Sable',
          'She’s given us the counting carpet. A splendid opportunity for dishonesty. Let’s take it to class.',
        ],
      ],
    ),
    field(
      found(
        'eigen',
        'Unroll the carpet in Eigenspace',
        'Examine the paper backing',
        'cloth',
        'The fitted counters total red cat prints along each edge. A small green print means rat. All the paper squares have to be used.',
        [
          [
            'From the makers',
            '“Every animal one mark. Large paws in vermilion. Small paws in green. Stamp each square. On each edge the left number counts red marks. The right number gives the old total.”',
          ],
          [
            'Sable',
            'When you step on a square you can press a paw into the paper or lift your own print off. The brass staples hold the old prints in place.',
          ],
        ],
      ),
      meet(
        'aisle',
        'Kite',
        'Join the class between the banks of seats',
        [
          'This is the admissions examination. Nine pupils signed the register. Somebody spilled the ink and we lost six of the signatures.',
          ['Pip', 'You spilled the ink.'],
          'Thank you, Pip. The counters survived. Reconstruct a possible register on the carpet in the lobby. I’ll give you exactly as long as you like.',
        ],
        'Six signatures washed away. One animal of either size belongs in each empty square.',
      ),
    ),
    counting({
      at: 'classFloor',
      title: 'Reconstruct the register on the carpet',
      layout: ['c..', '.r.', '..c'],
      rows: [2, 1, 2],
      cols: [2, 1, 2],
      rule: 'Every square held one signature. Only the number of cat prints in each line matters.',
      note: 'The paper looks like the work of nine animals. One of us made all six new prints.',
      record: 'signatures',
      success: [
        ['Pip', 'Five cats, four rats. Nine voices.'],
        ['Kite', 'Who watched the door?'],
        ['Dot', 'I did. Nobody came in.'],
        [
          'Kite',
          'Very good. A single animal can sign six times. Even if we put a guard at the cat door, it might come back through the rat door.',
        ],
        ['Sable', 'What I like about this class is how quickly it rewards dishonesty.'],
      ],
    }),
    meet(
      'lectern',
      'Kite',
      'Find the teacher by the lectern',
      (r) => [
        r.d.credit === 'shared'
          ? 'I signed the book beside you. You can sign for me just this once.'
          : r.d.credit === 'may'
            ? 'How kind of you to put May’s name in my book. How would you feel if she put yours in hers?'
            : 'Sable kept you out of the book. That was wise.',
        'At dawn someone signed for two beds. A large bed in the inn. A small one in the wall of Darwin Den. Both guests paid with a chip of the same blue mug.',
        ['You', 'Did I?'],
        'I was hoping you could tell me.',
      ],
      'Two guests paid with pieces of a broken blue mug, one at the inn and one in Darwin.',
    ),
    field(
      found(
        'inn',
        'Find the signature at the inn',
        'Lift the chip',
        'mug',
        'The cat paid with a blue handle. Its print has five toes on the left forepaw.',
        [
          [
            'Inn book',
            'One warm bed. Payment received. A blue handle the shape of a question mark. Five little red ovals around a pad.',
          ],
          ['You', 'A thumb. How useful.'],
        ],
      ),
      found(
        'bed',
        'Look in the sleeping room in Darwin',
        'Smell the blue china',
        'mug',
        'The rat paid with the foot of a mug. Its left thumb left a faint green mark. Both pieces have old glue on them.',
        [
          [
            'Darwin Den',
            'One dry place in the wall. Payment received. The bottom of a blue mug with a ring of dried brown glue.',
          ],
          [
            'Pip',
            'See that faint little dab on the left side? You can hardly call that a thumb. You can’t even hook it round a pencil.',
          ],
        ],
        {
          form: 'rat',
          wrongForm: 'There’s something hard inside a tiny pocket of the quilt. My paw just pushes it farther in.',
        },
      ),
    ),
    trial(
      'guitar',
      'Compare the two signatures in Darwin',
      'Lay out both chips',
      'Kite thinks a guest has claimed two beds. Which test would actually rule that out?',
      [
        [
          'Fit the two pieces back together.',
          [['Pip', 'A houseful of rats can share a single mug. Especially once it’s broken.']],
        ],
        [
          'Count the toes on my own paw.',
          [['Pip', 'Suppose you’re innocent. Do you have a list of everyone else who can change?']],
        ],
        [
          'Ask both guests to stand in the same room at once.',
          [['Pip', 'You could even ask each to bring their half of the mug. Shall we?']],
          true,
        ],
        [
          'Compare the handwriting on both receipts.',
          [['Pip', 'I wrote both receipts. I’m delighted you think I can pass for a cat.']],
        ],
      ],
      'Pip can invite the two guests to the same room. She wrote both receipts.',
      { prop: 'book', who: 'Pip' },
    ),
    found(
      'screens',
      'Look behind the screens in Darwin',
      'Greet the guests',
      'Family',
      'Two kittens came to claim the beds. One of them was carrying a rat.',
      [
        [
          'Darwin Den',
          'Two small grey kittens stand shoulder to shoulder. As you approach, the one on the left puts down a rat.',
        ],
        ['Sable', 'Gently, Tuck. That’s the third time today I’ve had to tell you.'],
        [
          'The rat',
          'My sister and I booked places to sleep. Our nurse came along for the walk. He gets upset if you leave him at home.',
        ],
        ['Sable', 'That’s Minnow. Do not, on any account, offer to look after her.'],
      ],
    ),
  ),
  day(
    'A Room for Two',
    0,
    meet(
      'screens',
      'Minnow',
      'Let Minnow explain the two beds',
      [
        'Gilly’s my sister. She grew out of the hole in the wall. I didn’t. She’s very decent about it.',
        ['You', 'And Tuck?'],
        'Tuck grew out of three sisters. He’s an orphan with a tremendous sense of duty.',
        'We have to be inside before the doors close in the evening. If you tell the porter I need a little door in Darwin, she’ll give me one.',
        'Please don’t.',
      ],
      'Minnow, a rat, and Gilly, a cat, sleep in different buildings. Minnow doesn’t want a new door.',
    ),
    meet(
      'den',
      'Gilly',
      'Ask Gilly in the next room',
      [
        'Minnow runs a hospital. She makes me stand by while she gives the injections. One time I was the entire hospital.',
        ['Tuck', 'There is a rule. You only call the hospital when you really need it.'],
        'The new doors have a little pedal. It’s supposed to let the right animals in at bedtime. Go straight out of the biggest window in this room. There’s a sample hanging off the sill.',
      ],
      'Gilly wants to be able to call Minnow in the night. The new cat doors only open for a heavy paw.',
    ),
    hop(
      'denSill',
      'Take the south window in the big room',
      'From outside, the only visible catch is a copper footplate.',
      [
        [
          'The sample door',
          'A footplate nearly the size of your head rocks under the catch. It pivots on a brass pin.',
        ],
        ['You', 'How hard can it be to let a rat in?'],
      ],
      1,
      { inspect: 'The sample is fixed to the outside. Tuck wants me to jump out beside it.' },
    ),
    field(
      found(
        'brick',
        'Try the new pedal by the brick path',
        'Step on the sample',
        'balance',
        'A cat trips the little door easily. A strong spring slams it shut as soon as a paw leaves the pedal.',
        [
          [
            'The pedal',
            'Under one front paw, the door swings open. Before you can poke your nose in, the spring snaps it shut.',
          ],
          ['Tuck', 'That’s the cat setting. The kitten setting keeps the door open for three heartbeats.'],
        ],
        {
          form: 'cat',
          wrongForm: 'The needle barely trembles. Tuck says it’s supposed to work for a full-grown cat.',
        },
      ),
      found(
        'path',
        'Try the little pedal closer to Darwin',
        'Test the small spring',
        'brass',
        'A rat can work the small spring. The little door opens just two fingers wide. The big spring can haul a big door.',
        [
          [
            'The sample',
            'The brass under your wet nose is cold. You throw your weight against the lever and a mouse-sized crack opens.',
          ],
          ['Minnow', 'Usually I don’t even have to jump. But on the way home I’ll be carrying my bag.'],
        ],
        { form: 'rat', wrongForm: 'My paw covers both sides of the rocker.' },
      ),
      found(
        'lane',
        'Inspect the crate on the bend',
        'Read the packing slip',
        'clip',
        'The long arm doubles the lift. A stop halfway up will catch a heavy door and keep it open, but that leaves the brass pin exposed.',
        [
          [
            'Inside the crate',
            'Three little diagrams. A long lever labelled “Double”. A stop halfway up marked “Hold”. A loose pin with a small hook at one end.',
          ],
          [
            'An apprentice',
            '“For a full door on a light spring, move the pin out to the long arm. Hang the hook on the door if you can. It won’t do much good in your pocket.”',
          ],
        ],
      ),
    ),
    arrange({
      title: 'Fit a door to the sample in Cantor',
      items: [
        ['cantor', 'Spring', ['stiff', 'light'], 'balance', 'rat'],
        ['brass', 'Arm', ['short', 'middle', 'long'], 'dial', 'cat'],
        ['cabinet', 'Hook', ['pocket', 'stop', 'door'], 'clip'],
      ],
      end: ['denBed', 'Try the full door beside the bed', 'green'],
      open: 'A small paw must be able to open a full door, carry a bag through and leave the door shut.',
      control: 'Push the full door',
      works: ([spring, arm, pin]) => spring === 1 && arm === 2 && pin === 2,
      fail: ([s, a, h]) =>
        !s
          ? 'Minnow plants both feet against the spring. She can’t move it.'
          : a < 2
            ? 'The door lifts far enough for a patient, thin rat without a bag.'
            : h === 1
              ? 'It catches on the stop and stays open. There goes the warm air.'
              : 'By the time Minnow gets her bag through, the door has dropped on the strap.',
      success: [
        [
          'The full door',
          'It takes her three tries to get the bag balanced. The door lifts, hooks briefly on its own hinge and settles softly behind her.',
        ],
        ['Minnow', 'Lovely work. Now, do you understand why I don’t want one?'],
      ],
      note: 'A light spring, long arm and a hook on the door let Minnow carry her bag. She still says a door isn’t what she needs.',
    }),
    meet(
      'denBed',
      'Minnow',
      'Hear Minnow out',
      [
        'If I have a door here and Gilly has a door a mile away, who comes to get me?',
        ['You', 'Tuck?'],
        'Down through the dark when he should be asleep? I love him. I wish he’d let somebody else be brave.',
        'Will you walk over to the inn and stand outside? I’m going to make a noise. See if I can reach you.',
      ],
      'What matters to Minnow is whether Gilly can call for help from the inn.',
    ),
    found(
      'inn',
      'Listen outside the inn',
      'Put an ear to the drainpipe',
      'brass',
      'Three very soft clicks arrive at the inn. The gutters on the two sides of the court carry sound.',
      [
        [
          'The pipe',
          'For quite a long time, nothing but the slow scrape of leaves. Then three clear, tiny ticks against the back of your ear.',
        ],
        ['Tuck', 'I got here first.'],
        ['You', 'Of course you did.'],
      ],
    ),
    bond(
      'tuckJob',
      'inn',
      'Tuck',
      'Give Tuck a job',
      'What do I do when the three clicks come?',
      [
        [
          'stay',
          'Go to Gilly. Stay with her until the doctor comes.',
          'I can do that. I can even stay awake. Sometimes.',
        ],
        ['ring', 'Call back so Minnow knows you heard.', 'I’ll knock with the big toe. It’s what it’s for.'],
        [
          'child',
          'Go to sleep. We’ll take the night watch.',
          'Do you promise? Because I haven’t had a whole night in absolutely ages.',
        ],
      ],
      (r, c) =>
        c === 'child'
          ? 'I promised Tuck a whole night off.'
          : c === 'stay'
            ? 'I asked Tuck to keep Gilly company.'
            : 'I asked Tuck to answer the call.',
    ),
  ),
  day(
    'The Test Nobody Failed',
    1,
    meet(
      'inn',
      'Sable',
      'Meet Sable outside the inn',
      [
        'Three out of three. Minnow sent three distress calls down a gutter last week and Tuck answered all three.',
        ['You', 'And in the other direction? Can Minnow hear Gilly?'],
        'Tuck says so. Where do you want me?',
      ],
      'Tuck remembers three successful trials of the hospital call. He says the sound goes both ways.',
    ),
    either(
      found(
        'walk',
        'Arrange a test in the east garden',
        'Give Sable the watch',
        'dial',
        'Sable stood watch with me. Only Pip knew when Gilly had been asked to call.',
        [
          [
            'Sable',
            'Pip will give Gilly the order to knock. We’ll stay together in the garden. No one here will know the schedule.',
          ],
        ],
        { mark: 'observer', value: 'sable' },
      ),
      found(
        'gap',
        'Ask Pip to keep watch near Darwin',
        'Leave Pip the watch',
        'dial',
        'Pip stood watch at Darwin. Only Sable knew when Gilly had been asked to call.',
        [
          [
            'Pip',
            'Sable will signal Gilly from the inn. I’ll be here. The fellow taking the notes shouldn’t know when a signal’s due.',
          ],
        ],
        { mark: 'observer', value: 'pip' },
      ),
    ),
    wager(
      'ivy',
      'Kite',
      'Place your prediction in the passage',
      'Suppose we mark eight intervals. Four calls. How often will Minnow run to the inn during those four?',
      ['All four times.', 'At most three times.'],
      {
        after:
          'I made my prediction in advance and folded it in half. It’s in my pocket. Kindly don’t ask me to produce the pocket.',
      },
    ),
    field(
      found(
        'rose',
        'Collect the signal card at the front desk window',
        'Look at the red ticks',
        'note',
        'Gilly sent calls in intervals one, three, four and seven. Two, five, six and eight were silent.',
        [
          ['Signal card', 'One, three, four, seven in red. The rest of the paper is white.'],
          [
            'Gilly',
            'Tuck helped me make one of the knocks. The end of my tail was itching. I don’t think he’ll ever tell you which one.',
          ],
        ],
      ),
      found(
        'den',
        'Get the return card in Darwin Den',
        'Read the green ticks',
        'note',
        'Minnow left Darwin in intervals one, two, three, four, five, six, seven and eight.',
        (r) => [
          [
            r.d.observer === 'sable' ? 'Sable' : 'Pip',
            'She left on one. Two, three, four, five… She ran to the inn in every interval.',
          ],
          ['You', 'Did she bring her bag?'],
          [r.d.observer === 'sable' ? 'Sable' : 'Pip', 'Yes. Every single time.'],
        ],
      ),
    ),
    meet(
      'ivy',
      'Kite',
      'Open Kite’s forecast in the passage',
      [
        'I expected her to miss two calls. I owe you my congratulations or my condolences.',
        ['You', 'You knew something.'],
        'She didn’t hesitate. I don’t know many people who are never in doubt about a faint noise.',
      ],
      'Kite expected Minnow to miss two calls. She didn’t miss a single one.',
      { settle: 0 },
    ),
    argue({
      at: 'stepsMeet',
      who: 'Sable',
      title: 'Weigh both cards beside the stairs',
      prompt: 'Have we shown that Minnow can hear Gilly?',
      proofs: [
        ['Yes. Minnow heard every call.', 'Is there anything else that could have produced the same card?'],
        ['No. Minnow can’t hear her at all.', 'I’d be awfully careful telling somebody she can’t hear a thing.'],
        ['The cards tell us nothing about her hearing.', 'What else might make a rat run?'],
      ],
      lines: [
        ['Kite lost his bet.'],
        ['The silent intervals led to the same response.'],
        ['Gilly let Tuck make one knock.'],
        ['Minnow brought the bag.'],
      ],
      fit: (i, j) => i === 2 && j === 1,
      failure: (i, j) =>
        i === 2 && j !== 1
          ? 'That detail could change a few results. I want to know what happened over the entire test.'
          : i === 0
            ? 'Suppose I told you now I would run to the inn eight times tomorrow. How many calls would I miss?'
            : 'A doctor can hear a call and still run when she’s worried.',
      success: [['Sable', 'Let’s stop experimenting on my friend and try asking her.']],
      note: 'Minnow ran in all four silent intervals. Our test couldn’t tell whether she heard the calls.',
    }),
    meet(
      'bench',
      'Minnow',
      'Find the doctor in the cedar garden',
      [
        'I can hear the gutter from the end of my bed. I can also hear every apple that lands on an iron roof. I can’t tell them apart.',
        ['You', 'You made eight trips in a row.'],
        'If I get it wrong one way I run an extra lap. The other way, I leave a kitten in trouble.',
        'I’m beginning to think I’ll wear out before the gutters do. If you happen to have an idea, I’d like to hear it.',
      ],
      'Apples on the roof sound like the alarm. The cost of ignoring a real emergency is far greater than that of an unnecessary trip.',
    ),
    found(
      'trough',
      'Look where the apples fall',
      'Fish the brass disk out',
      'brass',
      'A tarnished disk reads “House calls. Two ends, one wire. Ask for a demonstration at the piano.”',
      [
        [
          'By the trough',
          'An apple bobs against a small brass disk. There’s a tiny perforated stave on the back of it.',
        ],
        ['On the disk', '“House calls. Two ends, one wire. Ask for a demonstration at the piano.”'],
        ['Minnow', 'My teacher used to wear one of those. I thought it was for showing off.'],
      ],
    ),
  ),
  day(
    'An Unreasonable Patient',
    null,
    found(
      'piano',
      'Take the brass disk to the piano',
      'Rest the disk on a string',
      'brass',
      'The piano carried signals through its wire. A short pulse closes a contact. A long pulse opens it. The contacts are the notes of a chord.',
      [
        ['The pianist', '“I wondered where that got to.”'],
        [
          'At the piano',
          'The disk shivers against a bass string. Two little wires disappear under the pedals. The felt on one is worn through.',
        ],
        [
          'The pianist',
          '“Four notes for the bedrooms. Four for the kitchen. And this terrible noise meant my brother wanted me to come and see what he’d just invented.”',
        ],
        [
          'Pip',
          'See the marks on the disk? A short pulse closes a contact. A long one opens it. Four brass contacts, one for each string of the chord.',
        ],
      ],
    ),
    field(
      found(
        'door',
        'Examine the marks by the parlor door',
        'Trace the old score',
        'clip',
        'The left contact rings with the third. The right must be different from its neighbour. The two middle contacts must be different.',
        [
          [
            'Carved into the wood',
            'An arch joins the first contact to the third. Two crosses separate the second from the third and the third from the fourth.',
          ],
          [
            'Pip',
            'An arch means alike. A cross means different. Remember how you found those marks in the balcony railing? Long means cat, short means rat.',
          ],
        ],
      ),
      found(
        'pianoRug',
        'Read the drum under the piano roll',
        'Turn the little drum',
        'spool',
        'The second contact must be open when the hammer falls. Long means cat, short means rat. Read left to right.',
        [
          [
            'Inside the drum',
            'There are catches on three of the contacts. The second has a glass flea glued to it. If it closes it will crush the flea.',
          ],
          ['Gilly', 'A very unreasonable patient. There’s a tiny cast on one of its legs.'],
        ],
      ),
    ),
    pattern({
      title: 'Sound the patient’s chord at the piano',
      items: [
        [
          'piano',
          'Listen to the bass wire',
          'pull',
          'rat',
          'A short sound closes a contact. A long sound opens it.',
        ],
        ['piano', 'Listen to the treble wire', null, 'cat', 'The patient is waiting.'],
      ],
      score: '0101',
      rule: 'First and third alike. Second and third unlike. Third and fourth unlike. The second stays open. Send a long call as a cat or a short one as a rat.',
      note: 'The patient’s chord makes the glass flea jump clear and sends a signal to the other end of the wire.',
      success: [
        ['The piano', 'A soft descending twang. The flea jumps clear of the hammer.'],
        ['Gilly', 'You cured him!'],
        ['From the next room', '“Ow!”'],
      ],
    }),
    found(
      'study',
      'Trace the wire to the fireside room',
      'Look under the blotter',
      'sealed',
      'May’s brother Kit is the fitter. The wire reaches his desk. He wrote a prescription when he was eight years old.',
      [
        ['From the desk', '“Good grief. That still works?”'],
        ['Pip', 'He’s gone. Under the blotter, quickly.'],
        [
          'A prescription',
          '“One wireless wire for a kitten in another house. Ask me how.” Signed Kit, aged eight and a quarter.',
        ],
        ['Underneath', '“Two days older than May. A permanent advantage.”'],
        ['A current invoice', 'Kit Alder. Glazing repairs. Friday, nine o’clock.'],
      ],
    ),
    meet(
      'hearth',
      'Sable',
      'Find Sable by the hearth',
      (r) => [
        'May’s brother. I met him the day he came to collect Ash. He held the basket for her.',
        ...(r.d.ashRecord === 'names'
          ? [
              ['You', 'Was there room in it for Also Ash?'],
              'Oh. You’ve seen the names. Kit set out two bowls that night, just in case.',
            ]
          : r.d.ashRecord === 'both'
            ? [
                'I saw the pictures Kite put in the book. That latch was a devil to open. Kit had to use his teeth.',
              ]
            : r.d.ashRecord === 'original'
              ? ['Kite showed me the print he kept. She got the colour of the ear exactly right.']
              : []),
        ['You', 'Could we ask him how the wire works?'],
        'Tell him there’s a houseful of curious animals? Might as well give him a bag of cats. Speak to his sister first. You know where she waits.',
      ],
      'Sable remembers Kit carrying the basket the day Ash disappeared.',
    ),
    bond(
      'message',
      'rose',
      'May',
      'Send one question to May at Registration',
      'Only a few words fit on the back of the prescription. What will you ask?',
      [
        ['brother', 'Can we trust Kit with a secret?', '“He kept mine even when I asked him not to.”'],
        ['basket', 'Was Kit the one who took Ash?', '“He brought the basket back. Please tell me who’s asking.”'],
        [
          'hospital',
          'How can a doctor in Darwin hear the inn?',
          '“There’s an old call system in the lane. My brother could fix it in a minute.”',
        ],
      ],
      (r, c) =>
        c === 'brother'
          ? 'May says her brother kept a secret against her wishes.'
          : c === 'basket'
            ? 'Kit brought the basket back. May wants to know who asked.'
            : 'Kit could repair an old call system in the lane.',
      {
        prop: 'sealed',
        label: 'Push the prescription through',
        text: [['May', '“Little one? I’ve got the other end of your wire. I’m listening.”']],
      },
    ),
    found(
      'bell',
      'Wait beside the little brass bell',
      'Turn over the prescription',
      'note',
      'May asks for help with a call from the inn to Darwin. She has written the address of a disused bell cabinet.',
      (r) => [
        [
          'May',
          r.d.message === 'hospital'
            ? '“I went upstairs and looked up the old plans for you.”'
            : '“If you’re asking about Kit, you should know what he built with a broken piano.”',
        ],
        [
          'May',
          '“He used to call me down to supper. It worked until the spring I turned eight. I think he might be glad to have it back.”',
        ],
        ['May', '“The cabinet is under the first flight of stairs in the court.”'],
      ],
    ),
  ),
  day(
    'The Six O’Clock Bell',
    2,
    found(
      'stairs',
      'Open the cabinet under the courtyard steps',
      'Turn the brass key',
      'key',
      'Five old call bells are scattered between the passage, the gazebo and the steps. A lever reverses the flags on every bell it controls. The test pull is on the balcony.',
      [
        [
          'A little map',
          'An ink trail runs out from the stairs to the passage beside Darwin, around the gazebo and back. A bell at every bend. Five in all.',
        ],
        [
          'Dot',
          'I used to play with these. Pull a lever and every little flag on its wire flips over. Green side up means it will ring.',
        ],
        ['You', 'Which wire?'],
        ['Dot', 'I used to know that too. The test pull is upstairs on the balcony.'],
      ],
    ),
    meet(
      'stepsMeet',
      'Minnow',
      'Ask Minnow who should be on the line',
      (r) => [
        'The line I want is Darwin to the inn. Everything else has to stay off. Especially the Hall. Nothing ruins a lecture like a doctor arriving with a bag of needles.',
        r.d.tuckJob === 'child'
          ? 'Tuck says he can have the night off. Can you do that for me too? Sometime?'
          : r.d.tuckJob === 'ring'
            ? 'Tuck’s been practising a reply. He’s gone through two brass thimbles.'
            : 'Tuck’s made Gilly up a bed on top of his own. We’re going to have to explain bunks to him.',
      ],
      'Only the Inn and Darwin bells may ring. Test from the balcony.',
    ),
    exchange({
      title: 'Trace the five bells around the court',
      rule: 'Turn up only Inn and Darwin. Every lever reverses all the flags attached to it. The five bells stretch from the passage near Darwin to the far side of the gazebo.',
      stations: [
        ['stairs', 'Desk', [0, 1]],
        ['grass', 'Inn', [1, 2, 4]],
        ['ivy', 'Darwin', [0, 2]],
        ['plant', 'Hall', [0, 3, 4]],
        ['cushion', 'Kitchen', [0, 4]],
      ],
      send: ['balcony', 'Try the pull on the balcony', 'Sound the line', 'pull'],
      start: 8,
      goal: 6,
      record: 'linePulls',
      feedback: (bits) =>
        bits & 8
          ? 'The Hall’s still on. Someone just dropped an entire stack of lecture notes.'
          : (bits & 6) !== 6
            ? 'I ought to hear one note from Darwin and one from the inn.'
            : 'Someone else can hear the call too.',
      success: [
        ['From the balcony', 'Two voices answer. A high clear note from the inn. A lower one from Darwin.'],
        ['From the next house', '“May? Are you playing with that old thing again?”'],
      ],
      note: 'The line rings only in Darwin and the inn. A man in the next house recognised the sound.',
    }),
    found(
      'balconyRat',
      'Follow the vibration on the balcony',
      'Put a paw to the boards',
      'brass',
      'A loose copper return wire taps against a board on the balcony. It carries a voice even when every flag is down.',
      [
        ['The copper return', 'A sound passes through the wire like a bee in a tightly closed fist.'],
        ['Kit', '“Yes, I’ve got your list. No pets registered in Darwin. No, there’s certainly a cat here.”'],
        ['Kit', '“You don’t have to send anybody. I can handle it.”'],
      ],
      {
        form: 'rat',
        wrongForm: 'There’s a grating over the return wire. My whiskers are still too short to reach through.',
      },
    ),
    bond(
      'intercept',
      'balconyRat',
      'Minnow',
      'A voice on the line',
      'If you hold it still we could hear the other end.',
      [
        ['withdraw', 'Let go. He thinks this is private.', 'The wire curls away. I don’t think he heard you.'],
        [
          'announce',
          'Knock first. Give him a choice.',
          ['One tap. Two. The bee falls silent.', ['Kit', '“Just one moment, please.”']],
        ],
        [
          'listen',
          'Keep listening.',
          [
            [
              'On the line',
              '“The children have booked the Darwin room. We can’t have animals loose. Both you and your sister agreed.”',
            ],
            ['Minnow', 'Who’s “we”?'],
          ],
        ],
      ],
      (r, c) =>
        c === 'listen'
          ? 'There are children coming to Darwin. Kit and May have both promised somebody to keep it clear of animals.'
          : c === 'announce'
            ? 'Kit heard my knock.'
            : 'I dropped the wire before the other voice came on.',
    ),
    meet(
      'deck',
      'Sable',
      'Speak privately with Sable on the deck',
      (r) => [
        r.d.intercept === 'listen'
          ? 'Children in the den. Good thing you stayed on the line. I’d have stayed anyway.'
          : r.d.intercept === 'announce'
            ? 'You knocked? Well. That was unexpectedly polite of you.'
            : 'I hope one day I can afford scruples like yours.',
        'A man with no reason to collect you and a basket he says he won’t use. I think I’ll hide the kittens.',
        ['You', 'But what if he just wants to keep them safe?'],
        'Then we can find a place where being kept safe never involves a lid.',
      ],
      'Kit has called off a visit for now. Sable wants the kittens hidden.',
    ),
    found(
      'rail',
      'Look where Sable has been scratching',
      'Lift the loose board',
      'sealed',
      'An old certificate names one animal as the property of the Alder children. It was issued the day Ash disappeared.',
      [
        [
          'A damp envelope',
          'A little certificate with ornate, red corners. “Recipient of the Campus Kindness Award.”',
        ],
        [
          'The back',
          '“Ownership of one domestic animal transferred to the Alder children, effective immediately.”',
        ],
        ['Sable', 'That’s the day they took him. I’ve looked at it a hundred times. What did they own, exactly?'],
      ],
    ),
  ),
  day(
    'Dust on the Envelope',
    3,
    meet(
      'rail',
      'Kite',
      'Ask Kite to date the certificate',
      [
        'Old paper. New dust. Somebody put this here while we were all in class.',
        ['You', 'Could it have been you?'],
        'A fine question. I suggest you make a list of all the things I couldn’t fake, starting with my general air of disapproval.',
        'Have a look by the fern at the foot of the deck. Somebody put a front paw in the flour Tuck spilled. See if our gentleman with the extra thumb went that way.',
      ],
      'The paper is old. The flour on it is fresh. Tuck has an extra toe on his left forepaw.',
    ),
    trail({
      title: 'Follow Tuck’s prints from the back of the deck',
      start: 'fern',
      rule: 'Tracks in flour start beside the fern at the back of the deck. A left front paw with an extra toe is Tuck’s.',
      paths: [
        {
          kind: 'thumb',
          scale: 1.07,
          path: [
            'fern',
            [-5.61, 26.44],
            [-7.43, 26.8],
            [-9.67, 29.44],
            [-9.84, 32.92],
            [-10.15, 33.41],
            [-13.01, 34.2],
            [-14.0, 34.85],
            [-13.78, 36.93],
            'parkTable',
          ],
        },
        {
          kind: 'cat',
          scale: 1.02,
          path: [
            [-5.07, 25.88],
            [-6.24, 26.23],
            [-7.58, 26.42],
            [-9.67, 29.44],
            [-8.2, 31.1],
            [-7.4, 34.32],
            [-8.4, 40.45],
            [-8, 43.83],
            [-9.39, 44.65],
            'backFence',
          ],
        },
        { kind: 'rat', path: [[-7.27, 27.3], [-9.67, 29.44], [-11.14, 29.7], [-13.97, 27.22], 'brick'] },
      ],
      ends: [
        [
          'backFence',
          'Look in the hedge',
          'cloth',
          'A soft blue ribbon. Four toes on the left. Gilly came this way.',
        ],
        [
          'parkTable',
          'Look behind the little table',
          'Tuck',
          [
            ['Tuck', 'I would have handed it to you, only I couldn’t find you. I’m sorry I spoiled the flour.'],
            ['You', 'Where did you get it?'],
            [
              'Tuck',
              'A man gave it to me in the park. He was scraping the name off it with the side of a coin. He said, “Let’s see how the clever one does with this.”',
            ],
            ['Tuck', 'Did he mean me?'],
          ],
          true,
        ],
        [
          'brick',
          'Smell the wrapping',
          'sealed',
          'Pip’s pencil has been here. It smells of the inside of a pencil sharpener.',
        ],
      ],
      note: 'Tuck delivered the certificate. A man scraped off the name with the edge of a coin before handing it to him.',
    }),
    bond(
      'clever',
      'parkTable',
      'Tuck',
      'Answer Tuck’s question',
      'Did he mean me?',
      [
        ['yes', 'What did he look at when he said it?', 'Me. He was looking right into my eyes.'],
        [
          'both',
          'We could find out together.',
          'I’d like that. I know a few things about getting things off paper.',
        ],
        ['me', 'I think he meant me.', 'Oh. Well then. I’ve done what he asked.'],
      ],
      (r, c) =>
        c === 'me'
          ? 'I told Tuck the man probably meant me. He went very quiet.'
          : 'I asked Tuck to help me think about the message.',
    ),
    field(
      found(
        'stage',
        'Test the coins beside the stage',
        'Rub a coin edge on scrap paper',
        'silver',
        'The grooved edge of a coin ploughs through the top fibres. Marks made by pressure survive underneath.',
        [
          [
            'On the stage',
            'A slight rasp. The ink and two layers of paper peel off in small white rolls. The page underneath still bears the same words in shallow dents.',
          ],
        ],
      ),
      found(
        'speaker',
        'Search the ground by the speaker',
        'Check the sheet beneath the program',
        'note',
        'The certificate rested on a concert program. Sharp dents are visible near the bottom, too faint to read in the dark.',
        (r) => [
          [
            'The program',
            r.d.clever === 'me'
              ? 'A whole stack of programs. One of them has a bite taken out of a corner. Beneath the date there’s a row of shallow dents.'
              : 'One sheet, laid out neatly. A note in large letters. “THIS ONE.” Beneath the date there’s a row of shallow dents.',
          ],
        ],
      ),
      found(
        'teak',
        'Check the old bench behind Rat Park',
        'Run a claw through the soot',
        'paw',
        'The old singed bench sheds fine soot. It clings to the high parts of the grain.',
        [
          [
            'The back of the bench',
            'There’s a little burned place on the underside where somebody set down a hot pan. Your paw comes away grey.',
          ],
          ['You', 'I could do a very good rubbing with this. I’d have to be the brush.'],
        ],
      ),
    ),
    witness(
      'quilt',
      'Lay the program on the Rat Park daybed',
      'note',
      (r) => r.p.form === 'cat' && r.p.onGround && r.p.pos.y > 0.45,
      'A rubbing of the concert program reveals a transfer of “one domestic animal, known as … House”.',
      [
        [
          'The rubbing',
          'In the soot, a few white letters. “One domestic animal, known as … House.” The ink came off the certificate before the other letters could make a dent.',
        ],
        ['Sable', 'My father had quite a lot of names. None of them was House.'],
      ],
      'I can see the program spread out above me. It’ll take the flat of a big paw to bring up the dents.',
      { form: 'cat' },
    ),
    meet(
      'teak',
      'Sable',
      'Find Sable by the old bench',
      (r) => [
        r.d.film === 'keep'
          ? 'I can put the old photograph of his paw beside the rubbing. The ring on the notebook is the same one on the program.'
          : r.d.film === 'cut'
            ? 'On the very corner of the photograph we saved there’s a picture of this bench. Just a little less charred.'
            : 'I want very much to tell you you were wrong to destroy the film. I know you could say the same about plenty of things I’ve done.',
        'My mother used to say, “You only live in this house. Your father thinks he IS the house.”',
        ['You', 'May’s been talking to the house every morning.'],
        'Yes. I’ve rather suddenly decided I want to hear what she says.',
      ],
      'May spoke to the house every morning. Sable wonders which animal she thought was listening.',
    ),
  ),
  day(
    'What May Said to the House',
    4,
    found(
      'desk',
      'Be at Registration for the dawn shift',
      'Listen under the counter',
      'mug',
      'May remembers a grey animal taking the sugar from her tea. She says the first of the old shutters is coming down today.',
      (r) => [
        [
          'May',
          '“Good morning, House. It’s Wednesday. The fog has lifted and my silly brother has come without his sandwiches.”',
        ],
        [
          'May',
          '“They’re taking one of the old shutters off today to measure for the rest. I left the sugar where you like it. Don’t get your grey tail caught.”',
        ],
        [
          'May',
          r.d.message === 'basket'
            ? '“And if you know who’s asking about that basket, tell them I’m sorry.”'
            : '“I wish you could tell me what I ought to do.”',
        ],
      ],
    ),
    meet(
      'reception',
      'Kite',
      'Compare notes with Kite',
      [
        'There’s our first real deadline. On Friday the fitter replaces the windows. Today we can still take a look inside the old frame before he cuts it down.',
        'You can borrow my key. I’m holding you to your project.',
      ],
      (r) =>
        r.d.fellow === 'home'
          ? 'My project is a home for the school.'
          : r.d.fellow === 'safe'
            ? 'My project is to protect the secret of my two shapes.'
            : 'My project is to find Ash.',
    ),
    found(
      (r) => (r.d.fellow === 'safe' ? 'studio' : r.d.fellow === 'home' ? 'lectern' : 'bookend'),
      (r) =>
        r.d.fellow === 'safe'
          ? 'Unlock the darkroom cupboard'
          : r.d.fellow === 'home'
            ? 'Unlock the drawer at the lectern'
            : 'Unlock the case by the Aumann shelves',
      'Turn Kite’s key',
      'key',
      (r) =>
        r.d.fellow === 'safe'
          ? 'The only camera on the contractor’s list is still in its unopened box. Someone else owned the one that watched me.'
          : r.d.fellow === 'home'
            ? 'The school has been paying to hire the hall for years. The payments come from a guest listed as House.'
            : 'Ash left instructions for a letter to be delivered the day the first shutter came off.',
      (r) =>
        r.d.fellow === 'safe'
          ? [
              [
                'In the cupboard',
                'One camera. One continuous strip of paper across the lid and down both sides. The fitter’s initials on the seal.',
              ],
              ['You', 'Somebody else took those pictures. I want to know who.'],
            ]
          : r.d.fellow === 'home'
            ? [
                ['In the drawer', 'Dozens of receipts. “Hall hire, Wednesday morning. Paid in full by House.”'],
                ['You', 'We’re paying rent. Does Kite know?'],
              ]
            : [
                [
                  'In the little case',
                  '“If they take the shutters down, please deliver to the first one who asks.”',
                ],
                ['You', 'There is a stamp but no envelope. Tuck really did beat me to it.'],
              ],
    ),
    found(
      'rose',
      'Examine the old frame at Registration',
      'Look into the hinge',
      'clip',
      'The shutter has a little room inside it. A wire, wound in a coil, runs from the bed through a gap in the wall.',
      [
        [
          'Inside the hinge',
          'A tiny bed, lined in soft grey fur. A twist of blue paper for a pillow. A copper coil runs out through a hole in the plaster.',
        ],
        ['Inside the hinge', 'Half a lump of sugar. It’s still warm from May’s tea.'],
      ],
      { form: 'rat', wrongForm: 'A smell of tea, very strong. I can get a whisker through the gap.' },
    ),
    signal(
      'rose',
      'Try the wire in a small voice',
      'rat',
      'A voice answered from somewhere behind the desk. It repeated the question in my own voice.',
      [
        ['The coil', 'A faint hiss. The wire carries your squeak away and brings it back a moment later.'],
        ['The coil', 'Again. The second time it’s deeper. Halfway between a squeak and a meow.'],
      ],
      { prop: 'spool', inspect: 'I hear my own breath humming in the copper.' },
    ),
    found(
      'bell',
      'Follow the wire to the desk bell',
      'Look under the bell',
      'green',
      'Under the bell a private notebook lists “House” as the first cat admitted to the Society. Beside it, in pencil, “one of two”.',
      [
        ['May’s book', '“House. First cat admitted. One of two.”'],
        ['In pencil', '“When I can’t tell which of you it is, run round to the window and show me your ear.”'],
      ],
      { perch: true, high: 'The edge of the green book sticks out under the desk bell.' },
    ),
    trial(
      'desk',
      'Consider the second cat',
      'Compare the notebook with the rubbing',
      'What do we actually know about the pair?',
      [
        [
          'One of them was Ash’s brother.',
          [['Kite', 'We know a child pretended to have two cats. We have a picture with a painted ear.']],
        ],
        [
          'May expected to need a way to tell two visitors apart.',
          [['Kite', 'Yes. We should probably ask whether it worked.']],
          true,
        ],
        ['The same animal signed twice.', [['Kite', 'Possible. Were you here when they signed?']]],
        [
          'The grey fur settles it. House was Sable.',
          [['Kite', 'Sable’s far too young to have been there when May was seven.']],
        ],
      ],
      'May expected she might need to tell two visitors apart.',
      { who: 'Kite', prop: 'Kite' },
    ),
    found(
      'foyer',
      'Find the fitter’s lunch in the lobby',
      'Read the paper round the sandwiches',
      'sealed',
      'A message from Kit asks for the blue fragment missing from the certificate. He thinks his sister is in trouble.',
      [
        [
          'Kit',
          '“I have no idea if any of you can read. One of you can certainly count. For my sister’s sake, find the bit of blue paper I took off the certificate.”',
        ],
        ['Kit', '“I hid it from my employer. I made the mistake of telling a small grey kitten where.”'],
        ['You', 'Tuck.'],
      ],
    ),
  ),
  day(
    'An Eye for Blue',
    5,
    meet(
      'mat',
      'Tuck',
      'Find Tuck on the lawn by the garden deck',
      (r) => [
        r.d.clever === 'me'
          ? 'You’re the clever one. I’m sure you can find it yourself.'
          : 'I thought I’d leave you something difficult. Something even cleverer than the thing he gave me.',
        ['You', 'I need that scrap of blue paper.'],
        'There are three things I like about it. It was soft and it was warm and it made a little crackly noise when you turned over. Those are clues.',
        ['You', 'How did you get up there?'],
        'I didn’t say it was up anywhere.',
      ],
      'Soft, warm and crackly when you turn over. Tuck hid the paper somewhere high.',
    ),
    either(
      found(
        'rose',
        'Find the scrap Tuck hid',
        'Unroll the pillow',
        'clip',
        'On the back, in old ink, are the words “Mouse House”. Someone was making a house for a mouse.',
        [
          ['Tuck', 'You did it! Did you go straight there? I did. I went straight there when I hid it.'],
          ['On the torn scrap', '“…ouse House.” A careful little sketch of a box with a wheel and a spout.'],
        ],
        {
          form: 'rat',
          wrongForm: 'Something in that bed smells strongly of Tuck. The hole in the wood is tiny.',
          mark: 'pillow',
          value: 'fast',
        },
      ),
      found(
        'quilt',
        'Check his sister’s old pillow at Rat Park',
        'Turn over the blue pillow',
        'cloth',
        'Tuck put a scrap of blue paper in a tiny bed. Gilly brought it out of the shutter in her mouth.',
        [
          ['Gilly', 'I was going to bring this to my brother. Did he send you?'],
          ['You', 'He’s looking after something for Kit.'],
          [
            'Gilly',
            'Then you’d better have it. I’m going to put the sugar back. It’s all over the inside of that shutter.',
          ],
          ['On the torn scrap', '“…ouse House.” A careful little sketch of a box with a wheel and a spout.'],
        ],
        { perch: true, high: 'Something dark blue is tucked into the pillowcase.', mark: 'pillow', value: 'slow' },
      ),
    ),
    found(
      'rail',
      'Fit the scrap to the certificate on the deck',
      'Join the torn edges',
      'sealed',
      'The joined certificate reads “One domestic animal, known as Mouse House”. Kit hid the species because he had never seen the animal.',
      [
        [
          'The two pieces',
          'The fibres match. “One domestic animal, known as Mouse House.” Below, a small drawing of a mouse inside a larger drawing of a cat.',
        ],
        [
          'On the back',
          '“I, Kit Alder, can swear that I have seen this animal myself.” A thick line runs through the entire sentence.',
        ],
      ],
    ),
    field(
      meet(
        'cane',
        'Kite',
        'Take the certificate to Kite in the sunroom',
        [
          'Well, that’s the name of our first teacher. Mouse House. She lived inside the shutter and spoke only to children. Nobody can tell me what sort of animal she was.',
          ['You', 'I thought Ash was your first teacher.'],
          'He was. There was a school here before there was a Society. I have a faculty for ignoring things I wish weren’t true.',
        ],
        'Kite knew the name Mouse House. She taught children before the Window Society existed.',
      ),
      found(
        'kitchen',
        'Check the biscuit tin in Bayes House',
        'Look under the old label',
        'book',
        'A tin of teaching materials includes accounts signed by Ash in his own name, a week after the transfer.',
        [
          [
            'Under the chipped enamel',
            'A tidy account. “Collected. Three buttons. One milk bottle top. Two dry matches.” Signed with a tiny black paw.',
          ],
          [
            'Under the chipped enamel',
            '“For the attention of the new Keeper. From Ash.” Dated a full week after Kit carried away the basket.',
          ],
          ['You', 'He wrote this to Kite.'],
        ],
      ),
      found(
        'pod',
        'Read the inscription on the reading pod',
        'Lean over the little plaque',
        'brass',
        'Kit paid for the reading pod. The inscription remembers a teacher who lived in a sleeve.',
        [
          ['On the pod', '“To a very patient teacher who lived in my sleeve. Kit, aged eight and seven eighths.”'],
          ['On the pod', 'Someone has recently scratched out “lived” and written “hid”.'],
        ],
      ),
    ),
    meet(
      'stone',
      'Sable',
      'Find Sable at the west side of the fountain',
      [
        'A week. For an entire week after he left he could have come home. Could have written to me. He brought in the accounts.',
        ['You', 'We don’t know where he wrote them. Or when.'],
        'Of course we don’t. May I feel rotten about it anyway?',
        ['You', 'I’ll sit with you.'],
      ],
      'Sable wants to know what her father meant to leave behind.',
    ),
    either(
      found(
        'stone',
        'Stay a little longer',
        'Stay with Sable',
        'Sable',
        'I stayed with Sable by the water. Ash used to play a game with her where they’d tell each other the impossible things they wanted.',
        [
          [
            'Sable',
            'We had a game. One of us would name an impossible thing. The other had to find the smallest part of it we could get by tomorrow.',
          ],
          ['You', 'Try me.'],
          ['Sable', 'I want all the time with him back.'],
          ['You', 'Tomorrow I can give you the voice of someone who knew him then. If May will talk to me.'],
          ['Sable', 'Good. I was afraid you’d say I ought to want something possible.'],
        ],
        { who: 'Sable', mark: 'sat', value: true },
      ),
      found(
        'fountain',
        'Leave her some room',
        'Take the things she brought',
        'cloth',
        'Sable asked for a moment alone. She left the account and the certificate with me.',
        [['Sable', 'Thank you for letting me get on with it. I’ll be ready by supper.']],
        { mark: 'sat', value: false },
      ),
    ),
  ),
  day(
    'A Figure for the Fitter',
    0,
    meet(
      'lumen',
      'Lumen',
      'Hear the news at the gazebo',
      (r) => [
        'Kit is standing in the lobby counting on his fingers. He’s up to his elbows.',
        r.d.pillow === 'fast'
          ? 'Tuck says you beat him to the shutter. He’s very proud to have been defeated so thoroughly.'
          : 'Gilly’s been bringing him things. He’s been slipping them into his pocket without looking at them.',
        'He’s got a piece of glass cut to the shape of a kitten. I wouldn’t inquire, personally, but I rather hope you will.',
      ],
      'Kit has cut a model to the dimensions of a kitten. He’s in Aumann Hall.',
    ),
    found(
      'foyer',
      'Examine Kit’s model',
      'Touch the cool glass',
      'mirror',
      'Kit can install three catches. Each must serve two destinations. A catch can serve a whole household, no matter how many sleepers.',
      [
        ['Kit', '“Ah, you. Are you the one who’s been working the bells? Here, you can play with this.”'],
        [
          'The model',
          'The little cat is made of green safety glass polished smooth at the edges. It fits neatly into each slot in a strip of wood.',
        ],
        [
          'Kit',
          '“I can give you three passages through the windows. Each connects two parts of the house. I need to know which parts. You’ll have to tell me before I cut the wood.”',
        ],
        ['You', 'I wish I knew how much of that you think I understood.'],
      ],
    ),
    field(
      meet(
        'piano',
        'Gilly',
        'Speak to Gilly by the piano',
        [
          'The inn needs a passage right into the hall. Everyone can get through the hall. I don’t want to crawl through the wet grass any more.',
        ],
        'Connect the inn to the hall.',
      ),
      meet(
        'hall',
        'Minnow',
        'Find Minnow in the wide hall',
        [
          'I have to reach the hall from Darwin. I can go through the kitchen on the way. I can’t go through the inn. We’ll be swimming in the first heavy rain.',
        ],
        'Darwin must reach the hall, directly or through the kitchen. No doctor’s route through the inn.',
      ),
      meet(
        'hearth',
        'Kite',
        'Ask Kite by the hearth',
        [
          'The kitchen is where we teach the babies to find their way out. It needs two independent doors. Two different neighbours. Do not build me any more cupboards with only one way out.',
        ],
        'The kitchen needs two different neighbours. All four places must be connected.',
      ),
    ),
    arrange({
      title: 'Set Kit’s three wooden strips in the lobby',
      items: [
        ['board', 'Oak', ['hall and kitchen', 'inn and Darwin', 'inn and hall'], 'brass'],
        ['red', 'Pine', ['inn and kitchen', 'hall and Darwin', 'Darwin and kitchen'], 'silver'],
        ['east', 'Cedar', ['hall and Darwin', 'kitchen and hall', 'inn and kitchen'], 'green'],
      ],
      end: ['foyer', 'Test the glass kitten on the wood', 'mirror'],
      control: 'Slide the kitten',
      open: 'Give the four places three passages. The oak is by the board. Pine and cedar are at the windows.',
      works: ([a, b, c]) => a === 2 && b === 2 && c === 1,
      fail: ([a, b, c]) => {
        if (a !== 2)
          return 'Gilly tries to reach the hall directly from the inn. The little model has to stop and turn round.';
        if (b === 0 && c === 2)
          return 'Two strips run between the same pair of rooms. One place is entirely cut off.';
        if (b === 1 && c === 0) return 'The kitchen has no door at all.';
        if (b === 0 && c === 1) return 'Darwin is the only place the doctor can’t reach.';
        if (b === 2 && c === 2) return 'Minnow’s only way to the hall goes through the inn.';
        return 'The kittens can’t find a second door out of the kitchen.';
      },
      success: [
        [
          'The model',
          'Inn to hall. Hall to kitchen. Kitchen to Darwin. The kitten slides the entire length of the strip.',
        ],
        ['Kit', '“Oh, very good. Do it again.”'],
      ],
      note: 'Inn, hall, kitchen, Darwin in a line. Three passages for four places.',
    }),
    found(
      'foyer',
      'Watch what Kit does next',
      'Keep a paw on the kitten',
      'mirror',
      'Kit copied the route onto a work order. He offered his own wages for a fourth passage.',
      [
        [
          'Kit',
          '“I’m prepared to give you one more. It’s my money. I’d like the last one to lead to the wall next to my sister’s desk.”',
        ],
        ['You', 'Your sister thinks something still lives in there.'],
        ['Kit', '“Don’t answer too quickly. I’m not sure I should be asking you to do this.”'],
      ],
    ),
    bond(
      'fourth',
      'rose',
      'Sable',
      'Choose what to do about the fourth passage',
      'If he opens up the wall he’ll see the whole room in there. I don’t know if anyone’s living in it.',
      [
        ['yes', 'Let him fit the passage. I’ll take responsibility.', 'I hope you remember saying that.'],
        ['no', 'Leave the room alone until we can ask.', 'He’ll keep the money. Maybe the room can wait.'],
        [
          'test',
          'Send in a question on the wire and wait outside.',
          'Good. You might have to be prepared to get no answer.',
        ],
      ],
      (r, c) =>
        c === 'test'
          ? 'We’ll ask before opening the shutter.'
          : c === 'yes'
            ? 'I gave Kit permission to open the shutter.'
            : 'I asked Kit to leave the room alone.',
    ),
  ),
  day(
    'The Fourth Passage',
    1,
    meet(
      'reception',
      'Kite',
      'Take Kite to the desk',
      (r) => [
        r.d.promise === 'guard'
          ? 'You agreed nobody should be named without consent. Remember that when they ask who’s been living in the wall.'
          : r.d.promise === 'own'
            ? 'Your promise was to Sable. Mine was to a cat who might be listening to us even now.'
            : 'There’s no immediate danger to life. I’m curious how much latitude that leaves you.',
        'I’ll stay outside with May. If she starts to come in before you’re ready, I shall do something scandalous.',
      ],
      'Kite is standing guard while Kit deals with the fourth passage.',
    ),
    ...during(
      (r) => r.d.fourth === 'yes',
      found(
        'rose',
        'Go inside before Kit opens the wall',
        'Slip under the frame',
        'clip',
        'Kit opened the shutter. He cut through the wire by mistake. The little bed was empty.',
        [
          [
            'Behind the shutter',
            'Dust pours from the joint. The copper wire goes taut, sings a high note and parts right above your head.',
          ],
          ['Kit', '“Sorry, Mouse. I thought you’d moved out years ago.”'],
          [
            'The room',
            'An empty bed. Kit makes a hole the width of his hand beneath it. Something made of paper falls out.',
          ],
        ],
        { form: 'rat' },
      ),
      field(
        found(
          'desk',
          'Catch the loose end of the wire',
          'Hold the bright end',
          'spool',
          'The wire was already green and broken in another place. One end runs to the writing desk.',
          [
            [
              'The broken wire',
              'The fresh break is bright copper. Farther down you find a second break, green all the way through. This length hasn’t carried a sound in years.',
            ],
          ],
        ),
        found(
          'walk',
          'Find the scrap outside the inn',
          'Lift it out of the dust',
          'green',
          'An old claim from the betting board fell out of the shutter. Someone has been paying the residence fees out of the returns.',
          [
            [
              'A claim slip',
              '“Please pay all proceeds to the holder of the room in the wall.” The signature is a black paw by a white ear.',
            ],
          ],
        ),
      ),
      meet(
        'inn',
        'Sable',
        'Tell Sable what you disturbed',
        [
          'No one’s hurt. I was afraid you’d find somebody very old, very astounded, standing in the middle of a ruin.',
          'I know you made a promise. I’m going to make Kit keep his, too. He can finish that door.',
        ],
        'The fourth passage was cut into the wall. Sable will make sure Kit finishes it.',
      ),
    ),
    ...during(
      (r) => r.d.fourth === 'no',
      found(
        'rose',
        'Get Kit’s attention from outside the frame',
        'Hook the brass catch shut',
        'clip',
        'Kit stopped work. The room and the old return wire are intact. He left a key beside the bell.',
        [
          ['Kit', '“No? Afraid I’ll break it? Fair enough. There’s another way. Have a look in the safe.”'],
          ['You', 'You really do think I understand you.'],
        ],
        { side: 1 },
      ),
      found(
        'bell',
        'Take the key from the desk',
        'Slide the key off the hook',
        'key',
        'A little safe in the fireside room bears the same star as the key. The safe has a star on the lid. The key has one long tooth, a gap and two long teeth.',
        [
          ['The key', 'A star on its bow. One long tooth, a gap, two long teeth.'],
          [
            'Pip',
            'I know that mark. I’ve seen it on the little safe by the fireplace. The teeth look like the old meeting call.',
          ],
        ],
      ),
      pattern({
        title: 'Give the key’s answer in the fireside room',
        items: [
          ['study', 'Listen at the star', 'brass', 'cat'],
          ['study', 'Listen at the star', null, 'rat'],
        ],
        score: '0100',
        rule: 'A long tooth is a cat’s call. A gap is a rat’s. The key has one tooth, a gap and two teeth.',
        note: 'An old claim from the betting board sends all proceeds to the tenant behind the shutter. Signed with a black paw and a white ear.',
        success: [
          [
            'In the safe',
            'A single betting slip. “Please pay all proceeds to the holder of the room in the wall.” A black paw by a white ear.',
          ],
          ['Pip', 'Someone’s been paying rent on the inside of a window.'],
        ],
      }),
    ),
    ...during(
      (r) => r.d.fourth === 'test',
      signal(
        'rose',
        'Put the question to the shutter',
        'rat',
        'No reply came to a small voice. Two minutes later a paper flag went up in Darwin Den.',
        [
          [
            'Through the hinge',
            'The softest question you know. No reply. A little while later, a flash of green from the direction of Darwin.',
          ],
          ['Kite', 'Well. I may have achieved something quite extraordinary by doing absolutely nothing.'],
        ],
        { prop: 'brass', inspect: 'There’s a narrow hole just large enough to whisper through.' },
      ),
      found(
        'den',
        'Follow the answer into Darwin',
        'Look behind the raised flag',
        'bellBox',
        'The flag went up for a guest at Registration. The attached book shows that the guest is paid for by “House”.',
        [
          ['In the guest book', '“One place in the west room. No charge. Paid for in perpetuity by House.”'],
          [
            'Gilly',
            'An entire old lady came into my room last night. She gave me a ticket and said I ought to keep it with the deeds. What are the deeds?',
          ],
        ],
        { indicator: { name: 'WEST', on: true } },
      ),
      meet(
        'bed',
        'Gilly',
        'Ask Gilly about her visitor',
        [
          'She was smaller than Minnow and she had a shiny bit on the end of her tail. I let her sleep on my ear. Here’s the ticket.',
          [
            'On the ticket',
            '“Please pay all proceeds to the holder of the room in the wall.” A black paw by a white ear.',
          ],
          'She asked me to tell the man in the sandy trousers to leave her shutters alone. Is that a deed?',
        ],
        'Gilly met a little old animal with a shiny tail. She wants the shutter left alone. The ticket is signed with a black paw and a white ear.',
      ),
    ),
    meet(
      'board',
      'Sable',
      'Take the claim to the board',
      (r) => [
        r.d.fourth === 'test'
          ? 'Gilly met her. You got an answer because you let somebody else give it.'
          : r.d.fourth === 'no'
            ? 'I hope she’s still in there. I hope she can hear us.'
            : 'It’s strange seeing right through the place where a secret used to be.',
        'A slip from the odds board, signed by my father. No date. No amount. Somebody’s been adding it up every week for years.',
        ['You', 'What did he bet on?'],
        'Turn it over.',
      ],
      'The claim still earns money every week.',
    ),
    found(
      'board',
      'Read the other side',
      'Turn the ticket over',
      'sealed',
      'Ash bet that a single animal would occupy two places at supper. Someone has challenged it this Wednesday.',
      [
        [
          'In a very certain hand',
          '“I will pay rent on one room in perpetuity if a single animal can occupy two separate places at supper. Signed, House.”',
        ],
        ['Underneath', '“Accepted. I will bring the animal on Wednesday.” Signed with a black paw.'],
        [
          'The board',
          'At six this evening the bet comes due again. A small green chalk mark reads, “Challenged.”',
        ],
      ],
    ),
    meet(
      'foyer',
      'Kite',
      'Find out who challenged the claim',
      [
        'I did.',
        ['Sable', 'That’s how she pays for her room. You can’t.'],
        'I know. The stakes are dreadful.',
        ['You', 'Then why?'],
        'Because you found me a way to lose.',
      ],
      'Kite has challenged the claim that shelters the tenant of the shutter. He says he intends to lose.',
    ),
  ),
];

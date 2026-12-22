import { storyPage as day, found, meet, bond, during, field, trial, either, wager, signal } from './chapters.js';
import { negatives } from './stereoscope.js';
import { performance, twoShot } from './companions.js';
import { streetPoint, flatFloor } from './street-chart.js';
const point = (x, y, z) => streetPoint('north', x, z, flatFloor + y);
const reunionShot = () => twoShot(point(6.651, 0.744, 7.788), point(7.462, 0.087, 6.26), 46);
function reunion(r) {
  const first = r.d.familyFirst === 'before';
  const after = r.d.familyFirst === 'after';
  const people = [
    { at: 'ashCard', prop: 'guestBook' },
    performance(r, 'Ash', 'ashAsleep', (i) => ({
      to: i < 2 ? 'ashAsleep' : 'ashNear',
      look: i > 3 && beside(r) === 'Sable' ? 'ashVisitor' : 'ashCard',
      rest: i < 1,
    })),
  ];
  if (beside(r))
    people.push(
      performance(r, beside(r), first ? 'ashVisitor' : 'ashArrive', (i) => ({
        to: i < (after ? 5 : 0) && !first ? 'ashArrive' : 'ashVisitor',
        look: 'ashNear',
        speed: first ? 0.326 : 0.529,
      })),
    );
  return people;
}
const familyCast = (r) => [
  { at: 'ashCard', prop: 'guestBook' },
  ...(beside(r) ? [performance(r, beside(r), 'ashVisitor', () => ({ look: 'ashNear' }))] : []),
];
function closeAsh(r) {
  const p = r.p.pos,
    corner = point(7.511, 0.519, 7.199);
  if (Math.hypot(p.x - corner.x, p.z - corner.z) < 0.53) return reunionShot();
  return twoShot(corner, point(7.187, 0.172, 6.214), 39);
}
const sinusoid = (t) => Math.sin(t * 1.041);
export const atHome = {
  cast: familyCast,
  frame: closeAsh,
  radius: 1.628,
  perform(pos, dt, t, p) {
    return { target: { x: pos.x + 0.613, z: pos.z + 0.529 }, glance: 0.206 * sinusoid(t) };
  },
};
import { exhibit } from './casework.js';
export const beside = (r) => (r.d.teaReply === 'sable' ? 'Sable' : r.d.teaReply === 'teacher' ? 'Nettle' : '');
export const yours = (r, sable, nettle, alone) =>
  beside(r) === 'Sable' ? sable : beside(r) === 'Nettle' ? nettle : alone;
const receipt = (n, at, title, note, quote, detail) =>
  found(
    at,
    title,
    'Read the delivery tag',
    n === 2 ? 'sealed' : 'note',
    note,
    (r) => [
      ['In May’s handwriting', '“Please sign to say what you saw. Don’t look inside yet.”'],
      ...quote,
      [
        r.w.done0 || r.w.done1 || r.w.done2 ? 'You' : 'The reverse',
        !r.w.done0 && !r.w.done1 && !r.w.done2
          ? 'All of the string is on the outside. You could open it. There’s a kid’s drawing of scissors with a line through them.'
          : detail,
      ],
      ['The return address', 'Miss M. Alder, top floor, The Lanterns.'],
    ],
    {
      mark: ['breadDecl', 'bookDecl', 'roseDecl'][n],
      doneWith(r) {
        r.d.orderSlips = (r.d.orderSlips || '') + String(n);
      },
    },
  );
export const address = [
  day(
    'Travelling Light',
    0,
    meet(
      'inn',
      'Finch',
      'Meet Finch by the afternoon post',
      (r) => [
        [
          'At the inn',
          'The driver is inside. From behind the curtains somebody is explaining the difference between a power failure and a mystery.',
        ],
        'That gives you another minute. I’ve got a request.',
        ['You', 'You’re not coming too.'],
        'When you meet Ash, watch what he does before you say anything. What he knows about you may matter a great deal.',
        [
          'You',
          yours(
            r,
            'Sable will run straight up to him.',
            'Which is why I’ve brought an expert.',
            'We could be two strangers.',
          ),
        ],
        'I do hope so.',
        ['Finch', 'I’ve made you something. It’s in the side pocket.'],
      ],
      'Finch wants me to watch what Ash does when we first meet.',
    ),
    found(
      'homeBag',
      'Look in the side pocket',
      'Open the buckle',
      null,
      'The handle holds a return ticket. There’s a little button in the pocket for me.',
      [
        ['The mailbag', 'A brass button has been engraved on both sides. On one side a cat, on the other a rat.'],
        ['You', 'A coin for tossing.'],
        ['Finch', 'Pick a side. I’ll tell you what you’re going to get.'],
      ],
    ),
    bond(
      'coin',
      'inn',
      'Finch',
      'Choose what to do with the button',
      'Which side will it land on?',
      [
        ['cat', 'Cat.', 'Yes. I intend to lay it down very carefully.'],
        ['rat', 'Rat.', 'Of course. I wasn’t going to let it fall.'],
        [
          'edge',
          'Stand it on edge.',
          [
            ['Finch', 'The driver will be here in half a minute. I suspect I’d better help you.'],
            ['The post', 'It balances for a whole three seconds.'],
          ],
        ],
      ],
      (r, a) => (a === 'edge' ? 'Finch and I set the button on edge together.' : 'Finch let me call the outcome.'),
    ),
    found(
      'homeBag',
      'Catch the post to Linden Street',
      'Climb into the mailbag',
      null,
      'I can travel either way in the post. The Linden stop is across the street from the café.',
      (r) => [
        ['Finch', 'It’s a present. You’re allowed to choose because you want something.'],
        [
          'The post',
          yours(
            r,
            'Two tails and a blue blanket. Sable’s heart is running like a motor.',
            'The corner of a sandwich. A piece of twine. A small, emphatic elbow.',
            'Your own warm smell. You tuck the return stub under a paw.',
          ),
        ],
        ['The post', 'One long hill, three loud stops, and for a minute the delicious smell of bread.'],
      ],
      { mark: 'rideReady', doneWith: (r) => r.ride(true) },
    ),
    found(
      'postCheck',
      'Find the delivery slip on the pavement',
      'Read the torn corner',
      'note',
      'Three parcels for a single address. The driver has left them with different neighbours.',
      (r) => [
        [
          'The pavement',
          'At first you think you’ve got off at a fair. Rows of coloured flags stretch between the shops. The road is closed to traffic.',
        ],
        [
          'Delivery slip',
          'THE LANTERNS · Miss M. Alder. Left parcels with baker, bookseller and florist. Nobody home.',
        ],
        [
          beside(r) || 'You',
          yours(
            r,
            'No, there’s someone in the top window. I can see the curtain moving.',
            'That was written yesterday. The glue has had time to go yellow.',
            'The driver’s ticked “nobody home” on the other side, too.',
          ),
        ],
        ['Upstairs', 'You count the windows all the way up. Somewhere near the top, a dark face vanishes.'],
      ],
    ),
    ...during((r) => !!beside(r), {
      ...meet(
        'crossing',
        'Sable',
        'Catch up with your passenger by the crossing',
        (r) =>
          yours(
            r,
            [
              ['Sable', 'I thought I knew how I’d feel when I saw him.'],
              ['You', 'Did you recognise him?'],
              ['Sable', 'I didn’t recognise how I felt.'],
            ],
            [
              ['Nettle', 'Three parcels left with three neighbours. A splendid precaution.'],
              ['You', 'Against theft?'],
              ['Nettle', 'Against getting exactly what you asked for when there’s no one there to receive it.'],
            ],
            [],
          ),
        'My passenger saw something else.',
      ),
      prop: beside,
      label: (r) => 'Talk to ' + beside(r),
    }),
    ...during(
      (r) => !beside(r),
      found(
        'crossing',
        'Look up from the crossing',
        'Check the top window',
        null,
        'A hand in the top window saw me arriving.',
        [
          ['Linden Street', 'A hand opens the top window and sets a little milk jug on the ledge.'],
          ['You', 'I wish I knew if that was meant for me.'],
          ['Linden Street', 'The hand waves.'],
        ],
      ),
    ),
  ),
  day(
    'From Three Reliable Sources',
    null,
    meet(
      'kiosk',
      'Clary',
      'Find the newspaper stall at the west end',
      [
        ['A cat in an orange collar', 'Will you please stand a little to the left?'],
        ['The newsstand', 'She tilts her head. Looks down at the front page. Looks up at you again.'],
        ['A cat in an orange collar', 'What a dreadful shame.'],
        ['You', 'What is?'],
        ['The newsstand', 'She flips the corner of the page over with one neat white toe.'],
        ['A cat in an orange collar', 'I’ve just finished writing a very good obituary for you.'],
      ],
      'A cat is selling the news of my death.',
      { label: 'Talk to the cat behind the stack' },
    ),
    found(
      'edition',
      'See what’s on the front page',
      'Turn back the corner',
      null,
      'A ginger cat fell six floors from the Lanterns the morning of the blackout. A photograph shows the bell on my collar.',
      [
        [
          'Evening Light',
          'LAST LEAP. A little traveller fell from a sixth-floor window early on Monday. If you have news for his friends at Lighthaven, leave it at this office.',
        ],
        ['You', 'The white patch reaches right back up my chin, see? I was here on Monday. I think.'],
        [
          'Clary',
          'You’ve no idea how often I have to change “fell” to “jumped”. I left two lines blank for the landing.',
        ],
        ['You', 'Then why the obituary?'],
        [
          'Clary',
          'There was a very large space beside the advertisement for hats. I wanted to say somebody would miss you.',
        ],
        [
          'The paper',
          'The picture has been cut to a circle. A little shape against the sky above a row of windows. You recognise the bell.',
        ],
      ],
    ),
    meet(
      'kiosk',
      'Clary',
      'Ask how she knows which window',
      (r) => [
        'Three statements. Came in separately. All three saw you go. The woman upstairs sent a parcel to each of the people who signed.',
        ['You', 'May? She’s written her own name on all three parcels.'],
        ['Clary', 'The label peels off. It’s a trick she uses to get answers out of people.'],
        [
          beside(r) || 'You',
          yours(
            r,
            'What colour was the other cat?',
            'How many of the three saw the landing?',
            'Do the witnesses remember where I went?',
          ),
        ],
        ['Clary', beside(r) === 'Sable' ? 'The other cat?' : 'You’d better go and look.'],
        [
          'Clary',
          'They’re all close. The bread shop, the bookshop and the flower shop. If it was somebody else, I don’t want his people to keep looking either.',
        ],
      ],
      'Each shop has a signed statement. The labels peel off.',
    ),
    field(
      receipt(
        0,
        'firstBag',
        'Check the baker’s counter',
        'The baker saw an orange cat go past the little window beside a yellow moon. The bread was cooling.',
        [
          [
            'The Little Kettle',
            'The parcel is barely as big as one of the buns. A thumbprint of flour obscures a whole line.',
          ],
          [
            'The baker',
            '“Orange, falling to the left. Window on the end, with the little yellow moon by it. Just getting my hands out of the dough.”',
          ],
          ['In the margin', '“Correction, I’d put the bread out to cool.”'],
        ],
        'A yellow moon. Again.',
      ),
      receipt(
        1,
        'leftBooks',
        'Look beside the bookshop till',
        'The bookseller saw a yellow crescent by the last window. She was looking up at the sign.',
        [
          [
            'Odd Volumes',
            'A length of pale cotton traps the label under a second label. You wet a corner with your tongue.',
          ],
          [
            'The bookseller',
            '“One cat. Red or orange. Going left at a fair rate. Last window by the little yellow crescent.”',
          ],
          ['The margin', '“Had my head tipped back to look at my sign. It squeaks.”'],
        ],
        'It’s the same moon. Even the colour.',
      ),
      receipt(
        2,
        'leftRoses',
        'Read the florist’s parcel at the back',
        'The florist saw a cat dropping to the left past a little yellow moon. Her view was in a mirror.',
        [
          ['Two Stems', 'There is a damp star of ink where a drop of water has come through the glass.'],
          [
            'The florist',
            '“He went down on the left, by the yellow moon in the end window. I was turned away, putting up my hair.”',
          ],
          ['Below the signature', '“Saw the whole thing in the looking glass.”'],
        ],
        'Left in a looking glass. The window stays put. Which way would I go?',
      ),
    ),
    meet(
      'kiosk',
      'Clary',
      'Bring the statements to Clary',
      (r) => [
        'You were quick. You can see why I ran it.',
        ['You', 'How many yellow moons do we have on Linden Street?'],
        ['Clary', 'There’s one on the shirt of the boy at the fruit stall. There was one on a cake last week.'],
        [
          'You',
          r.d.orderSlips[0] === '2'
            ? 'The first thing I found out was that the florist had her back to the window.'
            : 'Only the florist says she saw the fall in a mirror.',
        ],
        [
          'Clary',
          'You’ve got the strips in your mouth the wrong way round. Why have they all got my picture on the back?',
        ],
      ],
      'Three names, three signatures, the same photograph on the back of every strip.',
    ),
    bond(
      'fallPaper',
      'kiosk',
      'Clary',
      'Decide what to do about the story',
      'I could send the boy with a correction. What do I tell him?',
      [
        [
          'alive',
          'Tell them you’ve seen me here.',
          [
            ['Clary', '“An animal resembling the deceased has called at this office.”'],
            ['You', 'Tell them I intend to complain in person about the hats.'],
            ['Clary', 'You can have the space under the hats.'],
          ],
        ],
        [
          'hold',
          'Hold the paper until we know who fell.',
          [
            ['Clary', 'It’s a good thing I haven’t let them leave the stall.'],
            ['You', 'How many did you sell?'],
            ['Clary', 'One. To the boy who can’t read yet. He likes the hats.'],
          ],
        ],
        [
          'ask',
          'Ask who else saw the moon. Leave out its colour.',
          [
            ['Clary', 'We’ll get five hundred answers from people who saw it in the sky.'],
            ['You', 'And maybe one that mentions a window.'],
            ['Clary', 'Do I like you? I can’t decide. I’ll give you half a column.'],
          ],
        ],
      ],
      (r, s) =>
        s === 'alive'
          ? 'Clary has sent out word I’m alive.'
          : s === 'hold'
            ? 'Clary will keep the papers back.'
            : 'I asked Clary to look for another witness to the moon.',
    ),
  ),
  day(
    'The Fourth Witness',
    null,
    found(
      'proofs',
      'Read the proofs on the paper bundle',
      'Unclip the page',
      'clip',
      'May sent the paper a photograph on Tuesday. Clary sent the witnesses the picture to help them remember.',
      (r) => [
        [
          'The bundle',
          r.d.fallPaper === 'ask'
            ? 'A boy has made one very thorough alteration. Every moon has been cut out with his little scissors.'
            : r.d.fallPaper === 'alive'
              ? 'A new headline over a very old notice about hats. “LATE VISITOR AT OUR OFFICE.”'
              : 'The boy has put a pear on the last bundle to stop it blowing away.',
        ],
        [
          'In pencil',
          '“Tuesday morning. Negative from Miss Alder, left in the night box. Ask neighbours if they saw anything like this on Monday.”',
        ],
        ['Clary', 'I gave them time to think. The baker was terribly kind about it. He got out his diary.'],
        ['You', 'Did he see the picture before he got out his diary?'],
        ['Clary', 'Of course. He wouldn’t have known which cat we were talking about.'],
      ],
    ),
    meet(
      'compositor',
      'Clary',
      'Hear how the newspaper was made',
      [
        'I carry things upstairs in a basket. The editor pays me by the inch. When he reads a letter out loud I can make him stop at a word I don’t like.',
        ['You', 'You actually get a person to print things?'],
        [
          'Clary',
          'He thinks it’s a game. Some nights we play until morning. No one reads the paper who ever sees him do it. He wears his wife’s hat.',
        ],
        ['You', 'What did he do to the photograph?'],
        [
          'Clary',
          'There’s a glass in this morning’s junk. We keep all the rejects until we need them to wrap pears. Pick out the three things you’d show my editor.',
        ],
      ],
      'The editor keeps the original and the spoiled copies. Three marked items can go upstairs.',
    ),
    exhibit({
      title: 'Examine the printing scraps around the newsstand',
      take: 3,
      question:
        'Can you show me where the moon came from, how it got into our paper, and that the signers saw it before they wrote? Three pieces of evidence.',
      clues: [
        [
          'mirrorTin',
          'the brown glass',
          'mirror',
          [
            [
              'A contact print',
              'There is a row of top windows in the background and a cat with its feet stretched out. Between them, plain blue sky.',
            ],
            [
              'Clary',
              'That’s how it was when we got it. The edges are still sharp. I thought the dots on the ground were seeds.',
            ],
          ],
          'The original print has a cat and windows. Plain sky between.',
        ],
        [
          'paperBike',
          'the brass bell',
          'bell',
          [
            ['A bicycle bell', 'Below the hammer, a patch of shiny gold exactly the shape of a crescent.'],
            ['Clary', 'The boy leans his handlebars against the newspaper when he goes in for stamps.'],
          ],
          'The bell has a bright crescent under its hammer.',
        ],
        [
          'typecase',
          'the yellow block',
          'brass',
          [
            [
              'The second colour',
              'A crescent-shaped gouge on a block of pears. There is a tiny round pit immediately above the upper horn of the crescent.',
            ],
            ['In yellow ink', '“Use old block from fruit advertisement for highlights. Clean bottom edge again.”'],
          ],
          'The advertising block carries a crescent with a tiny pit above the upper horn.',
        ],
        [
          'posterStaple',
          'the thin paper',
          'note',
          [
            [
              'In blue carbon',
              'Three strips of different handwriting. The indentations have gone right through the yellow ink. None of the ink has spread into them.',
            ],
            ['You', 'One thumbprint in yellow at the start of the baker’s sentence. A line underneath in flour.'],
          ],
          'The signatures were pressed into dry yellow ink.',
        ],
        [
          'punchTin',
          'the allowance',
          'book',
          [
            [
              'A sheet of figures',
              'A box of four yellow pencils was issued to May at noon on Tuesday. One pencil was replaced. The end had been bitten off.',
            ],
            ['You', 'I’ve seen a lot of excellent teeth in that family.'],
          ],
          'May had four yellow pencils.',
        ],
        [
          'paperBoy',
          'the long proof',
          'ribbon',
          [
            [
              'Register marks',
              'A line of six pictures of the falling cat. From left to right, the blue sky stays put. The crescent and a dot above its top point walk into the sky from the edge of the frame.',
            ],
            ['The print room', 'First pass in blue. Second pass in yellow. On the last copy the colours agree.'],
          ],
          'On the press proofs the crescent and its dot move together. Only yellow moves.',
        ],
      ],
      judge: ['compositor', 'Clary', 'Put three pieces in Clary’s basket', 'Send three pieces'],
      accept: (ids) => ids.includes(2) && ids.includes(5) && ids.includes(3),
      decline: (ids) =>
        ids.includes(1)
          ? [
              ['Clary', 'My editor will want to know why I’ve left him a bicycle bell.'],
              ['You', 'It’s a very good crescent.'],
              ['Clary', 'It is. Show me the mark it left.'],
            ]
          : ids.includes(4)
            ? 'I can see who got the pencils. I can’t tell you whether she drew anything with them.'
            : !ids.includes(3)
              ? 'They might have added their names to an earlier copy. Did anyone write on a yellow moon?'
              : !ids.includes(5)
                ? 'Perhaps two things in the world have that shape. Does your mark travel with the printing ink?'
                : 'And now, which piece of my press am I supposed to fix?',
      success: [
        ['Clary', 'Oh, my goodness. The tooth marks on this block. I did that when I was little.'],
        ['You', 'You put the moon in the picture on Tuesday. All three of them remember seeing it on Monday.'],
        ['Clary', 'The florist wasn’t telling a lie. She said she could see it with her eyes shut.'],
        ['You', 'I can too.'],
      ],
      note: 'A faulty printing block added the moon. It appeared in the paper before all three shopkeepers wrote their reports.',
      record: 'moonProof',
    }),
    meet(
      'compositor',
      'Clary',
      'Wait for a reply from upstairs',
      (r) => [
        [
          'The basket',
          'Clary disappears through a slot in the shutter. A moment later a pencil sails out, followed by a shoe.',
        ],
        ['Clary', 'He’s very much obliged. He wants to know if you’d mind visiting your own grave.'],
        ['You', 'I would, a bit.'],
        [
          'Clary',
          'Only a collection of flowers. Somebody’s been bringing the same kind of flower to the same doorstep every morning. It’s starting to worry the people at Number 18.',
        ],
        [
          'Clary',
          r.d.fallPaper === 'alive'
            ? 'The boy went there with your correction. Whoever it was had left already.'
            : r.d.fallPaper === 'hold'
              ? 'No one’s had a copy of the story there. That’s what bothers me.'
              : 'Here’s the answer to your question, by the way. The same address. “At our house the moon is white.”',
        ],
      ],
      'There are flowers at Number 18. Someone there has independent news.',
    ),
  ),
  day(
    'No Flowers, Please',
    null,
    found(
      'doorstep',
      'Look for the flowers at Number 18',
      'Smell the flowers',
      null,
      'Three paper flowers, one for each morning since the blackout. A pinhole through the heart of each.',
      [
        [
          'On the porch',
          'There are three white flowers. The stems are a little bent. They smell of paste and pennies.',
        ],
        ['You', 'Ah.'],
        [
          'On the porch',
          'It takes you a moment to admit how disappointed you are. You would have liked somebody to bring you real flowers.',
        ],
        [
          'The petals',
          'Tuesday. Wednesday. Thursday. With a little square hole in the heart of each, as if someone had pushed them onto a spindle.',
        ],
        [
          'Beyond the door',
          'Scratch, scratch. A small shriek. A voice with the best of intentions and a very poor grasp of volume.',
        ],
      ],
      { shot: [0.188, 0.79, -0.221, 0.018, 39] },
    ),
    signal(
      'newBell',
      'Answer the voice behind the door',
      true,
      'The boy at Number 18 was away on Monday. He has two pictures of the fall.',
      (r) => [
        ['The boy', 'Mum! The cat in the paper is here!'],
        ['From the kitchen', 'Tell it I’m busy.'],
        ['The boy', 'WE’RE BUSY.'],
        ['You', r.p.form === 'cat' ? 'Mrrr.' : 'Squeak.'],
        ['The boy', r.p.form === 'cat' ? 'Do it again?' : 'Oh, sorry. Mum thinks you’re a cat now.'],
        ['The kitchen', 'Ask about the flowers.'],
        [
          'The boy',
          'I wasn’t even here on Monday. I only know what’s in the pictures. There’s two. Mum, what if he’s a ghost?',
        ],
        ['The kitchen', 'Don’t let him in then, darling. He’ll spoil the carpet.'],
        [
          'On the porch',
          'A long pair of scissors appears under the door. The handles are shaped like a pair of rabbits. Between the blades, a single scrap of card.',
        ],
      ],
      { prop: null, inspect: 'Someone is waiting for a sound.' },
    ),
    found(
      'porchRail',
      'Read the card on the porch',
      'Turn the card over',
      'note',
      'The boy knows the clockwork camera. A flower came out of its workings before he got home.',
      [
        [
          'In crayon',
          'DEAR GHOST. If you see who keeps leaving the flowers can you say thank you. I need one every day.',
        ],
        [
          'On the back',
          'I will get the pictures. Do not go away. The star is in the box if you would like to see it.',
        ],
        ['You', 'I may be haunting this house for some time.'],
      ],
    ),
    field(
      found(
        'toyBox',
        'Look in the box by the porch bench',
        'Inspect the star',
        null,
        'A star hangs from each cherry tree at the fair. The white paper flowers go on the line just above the steps.',
        [
          [
            'The box',
            'A red star wound in a great coil of silvery thread. A pin at the top and a paper tassel below.',
          ],
          [
            'A painted diagram',
            'Four stars in the cherry trees by the kerb. A nearer line of white paper flowers runs from porch post to porch post, above the steps.',
          ],
          [
            'The box',
            'Across the bottom of the picture, last year’s crop of first graders have been invited to sign their names. One of them has signed several trees.',
          ],
        ],
        { shot: [0.103, 0.602, -0.187, 0.011, 46] },
      ),
      found(
        'footCamera',
        'Find the camera on the steps',
        'Look along the barrels',
        null,
        'Two matched lenses point up at the windows. A paper flower on a gear takes one pair of pictures a morning.',
        [
          [
            'The bottom step',
            'A wooden camera with two round eyes. A thin square shaft sticks out of the side. A white petal is still caught between two of its teeth.',
          ],
          [
            'A brass plate',
            'ALDER & ALDER. For a photograph every morning, set the clock with the key. Replace the flower.',
          ],
          ['You', 'So the flowers were for the camera.'],
          [
            'The clock',
            'The little hand reaches a mark. Some time later it leaves it. You have lost track of why you are watching.',
          ],
        ],
        { mark: 'sawClockwork', shot: [-0.611, 0.309, -0.489, -0.065, 49] },
      ),
    ),
    meet(
      'porchShade',
      'Clary',
      'Meet Clary in the shade by the bench',
      (r) => [
        'I came to apologise to your family. How are they taking it?',
        ['You', 'I think they’re getting me some photographs.'],
        ['The door', 'Two envelopes skid under the door, followed by an unsolicited drawing of a rocket.'],
        [
          'Clary',
          'Our paper only got the little picture in the middle. My goodness, there’s a whole house around it.',
        ],
        [
          beside(r) || 'You',
          yours(
            r,
            'One eye sees him here. The other eye sees him over there.',
            'Say he was falling. How long between exposures?',
            'Did I move?',
          ),
        ],
        ['The boy', 'SAME TIME. I CAN HEAR YOU PURRING THROUGH THE LETTER BOX.'],
        ['Clary', 'That was me.'],
      ],
      'The clock opened both eyes at the same instant. The cat has moved between the pictures.',
    ),
    bond(
      'ghost',
      'porchShade',
      'Clary',
      'Answer the boy',
      'I could put a message under the door. What should I write?',
      [
        ['proof', 'Ask him for the rest of that rocket.', 'An editor after my own heart.'],
        [
          'honest',
          'Tell him we still don’t know what happened.',
          [
            ['Clary', 'He’s going to ask again in ten seconds.'],
            ['You', 'I hope he does.'],
          ],
        ],
        [
          'thanks',
          'Say thanks for the drawing. Sign it “A Ghost”.',
          [
            ['The door', 'A fresh set of scissors. Very deliberate snipping.'],
            ['The boy', 'MUM. HE CAN WRITE.'],
          ],
        ],
      ],
      'We have the whole picture. Both of them.',
    ),
  ),
  day(
    'Closing One Eye',
    null,
    meet(
      'porchShade',
      'Clary',
      'Compare notes with Clary',
      [
        'Shut one eye. Put a paw in front of your nose. Look at the rail across the street. Now switch eyes.',
        ['You', 'I’ve lost my paw.'],
        ['Clary', 'Well, put it a little further away.'],
        ['You', 'It jumps across the rail. And the further I hold it, the less it jumps.'],
        [
          'Clary',
          'The boy’s set both prints on his bench. Look in the round glass. Slide one picture until you get a single sharp outline, then scratch the scale. Try the top rail first.',
        ],
        ['You', 'If I really was up there, I should move as much as the rail.'],
      ],
      'A pair of eyes, a single instant. A close object jumps further between the two views.',
    ),

    negatives(),
    trial(
      'toyBox',
      'Work out where the cat was',
      'Compare the measurements',
      (r) => {
        const [rail, f, star, cat] = r.d.notches.split(',');
        return (
          'The rail moved ' +
          rail +
          ' marks. The flower moved ' +
          f +
          ', the star ' +
          star +
          ' and the cat ' +
          cat +
          '. Where would you look for something that fell out of this picture?'
        );
      },
      [
        [
          'At the foot of the fire escape.',
          [
            [
              'Clary',
              'From here the rail might as well be painted on the sky. The cat moves quite a bit, doesn’t he?',
            ],
          ],
          false,
        ],
        [
          'Under the line of paper flowers.',
          [
            [
              'You',
              'In the print he’s high enough to clear the building. In the street he’s practically on my nose.',
            ],
            ['Clary', 'I might have saved myself a day’s work if I’d stood where he landed.'],
          ],
          true,
        ],
        [
          'Among the stars in the cherry trees.',
          [
            [
              'Clary',
              'Look at how far the stars move. Even with a little slip of my paw, I can’t get the cat to move that much. Or that little.',
            ],
          ],
          false,
        ],
        [
          'I need to know where he was going.',
          [
            [
              'Clary',
              'I’m sorry to say that a great deal of my writing depends on not knowing this about anyone.',
            ],
          ],
          false,
        ],
      ],
      'The cat and the paper flower are at the same distance. I’ll look below the line that crossed the steps.',
      { prop: null, who: 'Your figures' },
    ),
    found(
      'wireFeet',
      'Look below the line in front of the steps',
      'Follow the shiny thread',
      null,
      'A length of fishing line leads from the front steps towards the bushes on the right.',
      [
        [
          'Underfoot',
          'One loose end is still nailed to the step. The other has tangled itself in the little white fence on the right.',
        ],
        ['Clary', 'I can pull quite hard. Stand out of the way.'],
        ['The fence', 'A rattle of dry leaves. Something turns over in the sun.'],
      ],
      { mark: 'tinFound' },
    ),
    found(
      'hotTin',
      'Find what came down with the thread',
      'Touch the little bell',
      null,
      'The cat on the front page was a piece of painted tin. On the back, a little handle and a pocket just big enough for a message.',
      [
        [
          'Linden Street',
          'A tin cat scarcely bigger than your head. It has a bell like yours and four white feet, one clumsily repainted.',
        ],
        ['Clary', 'To think I used the word “beloved”.'],
        [
          'You',
          'I think you might have got that bit right. Someone went to a great deal of trouble with the white.',
        ],
        ['The other side', 'A sliding door in the cat’s back. Too stiff for the claws of a cat.'],
        ['Clary', 'Who would build something nobody could open?'],
      ],
      { shot: [0.014, 0.549, 0.169, 0.004, 37] },
    ),
    found(
      'hotTin',
      'Open the door in the tin cat',
      'Work the catch',
      null,
      'The message in the cat is addressed to the boy. “Here is the other half. Will you please teach me how much it weighs?”',
      [
        [
          'The little door',
          'One tooth fits precisely in the slot. The tin gives way with a quiet sigh. On a scrap of blue paper, the print of a black paw.',
        ],
        [
          'The letter',
          '“To the boy at Number 18. Here is the other half. Will you please teach me how much it weighs?”',
        ],
        ['You', 'There’s nothing in here but a note.'],
        ['Clary', 'There is one other thing.'],
        [
          'The letter',
          'The careful, dry smell of a cat who has been keeping his paws out of the rain. You know it even before you see the white hair.',
        ],
      ],
      {
        shot: [0.014, 0.549, 0.169, 0.004, 37],
        form: 'rat',
        wrongForm: 'My claws slide over the slot. There’s a notch about the width of a very small tooth.',
      },
    ),
  ),
  day(
    'The Other Passenger',
    null,
    meet(
      'underWire',
      'Clary',
      'Compare the tin cat with the original',
      (r) => [
        'Can I see that side again?',
        ['You', 'You’re very sure this was the thing in the photograph.'],
        [
          'Clary',
          'Have a look at the far hind foot. There’s a raised bit of white on the edge where someone’s gone over with the brush. I spent all morning drawing round it.',
        ],
        ['You', 'The letter says there’s another half.'],
        ['Clary', 'So it does.'],
        [
          'Above the street',
          yours(
            r,
            'Sable goes round the little tin cat twice. She puts her nose to the patch of white.',
            'Nettle puts a foot in the cat’s mouth and heaves. None of the teeth give way.',
            'A passing pigeon takes a dry leaf in its beak, thinks better of it and selects the same leaf again.',
          ),
        ],
        [
          'Clary',
          'I would like it on record that I think I know what the other half looks like. I’ll put four mana on it.',
        ],
      ],
      'The white paint matches. Clary has a theory about the other half.',
    ),
    wager(
      'underWire',
      'Clary',
      'Put your guess on the record',
      'If he brings out the other half, what do you expect to see?',
      ['A cat with a white ear.', 'A rat.', 'The other side of this cat.'],
      {
        after: [
          ['Clary', 'Thank you. I’ve folded mine up. Mind if I keep the bell for a minute?'],
          ['Linden Street', 'She walks back to Number 18 and gives it one sharp shake.'],
        ],
      },
    ),
    found(
      'newBell',
      'Bring the tin passenger to the boy',
      'Roll the tin under the door',
      null,
      'The boy got a tin rat on Sunday. Ash’s cat reached him on Monday. Both tins weighed twelve pennies, empty.',
      (r) => [
        ['On the doorstep', 'Two fingers come out. One withdraws very quickly. The other takes the cat.'],
        [
          'The boy',
          r.d.ghost === 'proof'
            ? 'HERE’S THE MOON BIT OF THE ROCKET.'
            : r.d.ghost === 'honest'
              ? 'DO YOU KNOW YET?'
              : 'GHOST, I MADE A BOX FOR YOUR LETTER.',
        ],
        [
          'The boy',
          'I’ve been looking and looking. The other one got here on Sunday. I’d better DO THE WEIGHING now.',
        ],
        [
          'On the doorstep',
          'A little tin rat on wheels emerges backwards. Someone has been over the black feet very carefully, with a very small brush.',
        ],
        [
          'The boy',
          'Twelve pennies for the cat. Twelve pennies for the mouse. It didn’t make ANY difference when I took the letter out.',
        ],
        ['Clary', 'How much does a letter weigh?'],
        ['The boy', 'The last one didn’t weigh anything either. That’s what I wrote down for him.'],
      ],
      { settle: 1 },
    ),
    found(
      'porchRail',
      'Open Clary’s prediction',
      'Unfold the paper',
      'note',
      'Clary guessed another cat. The boy weighed the whole letter to the nearest penny.',
      (r) => [
        [
          'Clary’s prediction',
          'ANOTHER SIDE TO THIS CAT. I could join the halves up, sit him in the window of the stall and tell people where they can buy one.',
        ],
        [
          'Clary',
          r.bet?.side === 1
            ? 'Tell me how you knew. Did he show you?'
            : 'Ah. Well. We ought to make something of our terrible mistake.',
        ],
        ['You', 'I’d like to know why anyone would ask how much a picture of a cat weighs.'],
        ['Clary', 'Perhaps he wanted to know if the boy could tell what was in the mail by weighing it.'],
        ['You', 'Can he?'],
        [
          'Clary',
          'When I send a birthday card to my editor he makes a great show of feeling the envelope for cash.',
        ],
      ],
    ),
    signal(
      'newBell',
      'Hear the boy’s reply through the letter box',
      'rat',
      'The cat asked the boy to put the pictures in order. One camera up here and another across the street. Both clocks stopped.',
      [
        ['Through the letter box', 'The boy is whispering to someone. There’s a smell of lead and marmalade.'],
        [
          'The boy',
          '“Dear Ash. Your cat was late. I got your pictures though. I stuck them up like you asked. I got THEM the wrong way round.”',
        ],
        [
          'The boy',
          '“I used the times on the clocks but our clock stopped and yours had stopped and I didn’t know. I’m sorry.”',
        ],
        [
          'The boy',
          '“P.S. I didn’t know the editor would cut it up. Tell Miss Alder it’s still in the bottom tray if she wants to look at it with both eyes.”',
        ],
        ['On the doorstep', 'When the letter comes out you know it from the smell of the sticky yellow corner.'],
        ['You', 'I think I’m the postman.'],
      ],
      {
        prop: null,
        inspect:
          'The reply is so quiet you can barely hear it through the wood. A whisker would fit under this door.',
      },
    ),
    bond(
      'correction',
      'porchShade',
      'Clary',
      'Give Clary her story',
      'What shall I tell people happened on Monday morning?',
      [
        [
          'picture',
          'Run the whole photograph. Let them see the wires.',
          [
            ['Clary', 'His address is in the picture. I’ll ask the boy and his mother if it’s all right.'],
            ['You', 'She won’t be pleased about talking to ghosts.'],
            [
              'Clary',
              'In my professional experience, people are very pleased indeed if a journalist is listening to them. Very briefly.',
            ],
          ],
        ],
        [
          'admit',
          'Tell them exactly how the three of them got it wrong.',
          [
            ['Clary', 'And how I got it wrong.'],
            ['You', 'Without any names?'],
            ['Clary', 'You can have mine. Put it in big letters.'],
          ],
        ],
        [
          'open',
          'Just withdraw it. Leave the rest to the people upstairs.',
          [
            ['Clary', 'I’ll get my editor to print the retraction. Shall I keep the obituary?'],
            ['You', 'I would like to read it someday.'],
            ['Clary', 'Tell me a better story before then. I left a lot out.'],
          ],
        ],
      ],
      (r, c) =>
        c === 'picture'
          ? 'Clary will ask to print the uncropped view.'
          : c === 'admit'
            ? 'Clary will sign her account of the error.'
            : 'Clary is keeping the obituary for me.',
    ),
    meet(
      'wireFeet',
      'Clary',
      'Say goodbye on the pavement',
      (r) => [
        'That’s the building. Look for the iron stairs over the bookshop. The top door is always open in the daytime.',
        ['You', 'How many steps?'],
        [
          'Clary',
          'There’s a goods lift on the far side of the building if you’re suddenly feeling less immortal. Ring for the cage from the alley.',
        ],
        [
          'You',
          r.d.ghost === 'thanks'
            ? 'Can you tell the boy the ghost said thank you again?'
            : 'Can you ask the boy how he knew what to do with his letter?',
        ],
        ['Clary', 'Oh, him. He leaves a biscuit on the step every day for the postman.'],
        [
          'The steps',
          'In the place where the flowers were, a small round biscuit. It has been cut carefully in half.',
        ],
      ],
      'Two ways up. The iron stairs above Odd Volumes and the goods lift in the east alley.',
    ),
  ),
  day(
    'Tea for Three',
    null,
    found(
      'bookEntry',
      'Cross to the Lanterns, above the bookshop',
      'Check the list of tenants',
      'note',
      'The Alders rent the whole top floor. The last stop in the lift. Their sitting room faces the street.',
      [
        [
          'Under the stairs',
          'Six little bells beside a board of names. The very top bell has had its clapper neatly removed.',
        ],
        [
          'In careful print',
          'ALDER, M. & K. After 3 p.m. please come straight up. Take the iron stairs here or walk round to the right and use the goods lift at the back.',
        ],
        ['In much smaller print', 'The big table in the sitting room. Milk on the sill if you prefer.'],
        ['You', 'It’s a very long way up to carry half a biscuit.'],
      ],
      {
        doneWith: (r) => {
          r.d.goodsLift = false;
        },
      },
    ),
    either(
      found(
        'teaTable',
        'Reach the top floor and deliver the boy’s letter',
        'Tuck the letter under May’s cup',
        null,
        'I left the letter with the afternoon paper. There’s a note in each saucer.',
        (r) => [
          [
            'At the top',
            r.d.goodsLift
              ? 'You have been able to see down through the floor for rather too long. It’s a great relief to walk on a rug.'
              : 'The metal of the steps has left a faint crosshatch on the pads of your feet.',
          ],
          [
            'Tea',
            'Three cups, three little white saucers, three biscuits. A newspaper has been folded so you can read your obituary without getting up.',
          ],
          ['You', 'The other half of that biscuit might come in handy after all.'],
        ],
        { mark: 'teaFirst' },
      ),
      found(
        'windowMilk',
        'Or look for milk on the sitting-room sill',
        'Drink from the lip of the jug',
        null,
        'There was milk on the sill as promised. I slid the letter under the jug and looked down at Number 18.',
        (r) => [
          [
            'At the top',
            r.d.goodsLift
              ? 'The lift chains go still. Your whiskers have yet to receive the news.'
              : 'You have an extremely good idea of how high above the pavement you are.',
          ],
          [
            'The window',
            'The spout of the jug is just the right size to drink from. On the pavement sixty feet below you can see a flower of white paper.',
          ],
          ['You', 'From here I could believe that fell out of the sky too.'],
          ['The sitting room', 'Three cups and saucers on the table. Something is written under each cup.'],
        ],
        {
          perch: true,
          reachHeight: 0.349,
          high: 'The lip is out of reach. The little footstool creaks.',
          mark: 'milkFirst',
        },
      ),
    ),
    found(
      'teaCup',
      'Read the three saucers',
      'Slide back the cup',
      null,
      '“Hello.” “Just a moment.” “I can’t remember.” The cups have messages underneath, written by a child.',
      (r) => [
        ['First saucer', 'HELLO. The letters have been fired into the china.'],
        ['Second saucer', 'JUST A MOMENT.'],
        ['Third saucer', 'I CAN’T REMEMBER. The jagged edge of a break has been carefully joined in gold.'],
        ['A woman in the hall', '“House?”'],
        [
          beside(r) || 'You',
          yours(
            r,
            'Sable crouches. A very small purr starts up in her chest.',
            'There’s a polite cough from the far side of your cup.',
            'The hair on your back rises. It has recognised her an instant before you do.',
          ),
        ],
        ['May', '“I hope I did that right. You can choose whichever you like.”'],
      ],
    ),
    bond(
      'saucer',
      'teaCup',
      'May',
      'Choose a saucer for May',
      'Which shall I put your tea in?',
      [
        [
          'hello',
          'Hello.',
          [
            ['May', '“Hello.”'],
            ['May', '“I’m May. You used to come straight in through the bedroom door and try to eat my pencil.”'],
            ['You', 'It would depend very much on the pencil.'],
          ],
        ],
        [
          'moment',
          'Just a moment.',
          [
            [
              'In the hall',
              'The footfalls go away. The house creaks in three different places. A very small amount of tea goes missing.',
            ],
            ['May', '“There’s quite a bit of afternoon left. You can have another moment if you like.”'],
          ],
        ],
        [
          'memory',
          'I can’t remember.',
          [
            ['May', '“That’s the one Kit mended. He said it didn’t matter if I used it all the time.”'],
            [
              'May',
              '“Can you see the flower on the edge? We used to make paper ones. I’ve been leaving them for the boy over the road.”',
            ],
            ['You', 'So somebody did remember.'],
          ],
        ],
      ],
      (r, c) =>
        c === 'hello'
          ? 'May remembers me eating her pencil.'
          : c === 'moment'
            ? 'May gave me the room for a minute.'
            : 'The third saucer was the one Kit mended for May.',
      { label: 'Choose your cup' },
    ),
    found(
      'hallFoot',
      'Follow May’s voice into the hall',
      'Listen by the carpet',
      null,
      'Ash is resting on May’s blue rug. The saucers were made for him. He is allowed to decline visitors.',
      (r) => [
        ['May', '“My brother wanted to know you’d come. I’ll see if I can get him on the telephone.”'],
        [
          'A pause',
          'A finger strokes the crown of your head as though indicating the top of a building on a map.',
        ],
        [
          'May',
          '“He’s in my room. He’s allowed not to want visitors. If he gets up and goes under the bed, leave him under the bed.”',
        ],
        [
          'May',
          '“We made him those cups the summer I was eight. I was sure he could read. Kit said I was just pouring more milk into the ones I wanted.”',
        ],
        ['You', r.d.saucer === 'memory' ? 'How much milk was in the last one?' : 'I’ll have to check the cups.'],
        ['May', '“He won’t have the milk anymore.”'],
      ],
    ),
    ...during(
      (r) => r.d.teaReply === 'sable',
      bond(
        'familyFirst',
        'mayDoor',
        'Sable',
        'Wait for Sable at May’s door',
        'Do you want your minute to watch him? I could wait in the hall.',
        [
          [
            'before',
            'You go in first. I’ll watch from here.',
            (r) => [
              [
                'Sable',
                r.d.breakfast === 'quiet' ? 'My whole minute? Thank you.' : 'Just keep the door open behind me.',
              ],
            ],
          ],
          [
            'after',
            'Yes. I promised Finch I’d look first.',
            [
              ['Sable', 'Then I’m going to start counting now.'],
              ['The door', 'She does, out loud, at half speed.'],
            ],
          ],
          [
            'with',
            'Let’s go in together.',
            [
              ['Sable', 'You have to step with your left foot first or we’ll both fall over.'],
              ['You', 'We might both fall over anyway.'],
            ],
          ],
        ],
        (r, c) =>
          c === 'before'
            ? 'I gave Sable the first minute.'
            : c === 'after'
              ? 'Sable is counting for me in the hall.'
              : 'Sable and I are doing this together.',
      ),
    ),
    ...during(
      (r) => r.d.teaReply === 'teacher',
      meet(
        'mayDoor',
        'Nettle',
        'Join Nettle at May’s door',
        (r) => [
          ['You', r.d.seventh === 'name' ? 'Bee?' : 'Are you all right?'],
          [
            'Nettle',
            'When he took his first lesson we had a perfectly splendid fight over whether to write down the instructions.',
          ],
          ['You', 'Who won?'],
          ['Nettle', 'I did. I’ve been trying to lose it ever since.'],
          ['At the door', 'She gives you the letter from Sable, folded so many times it has become quite hard.'],
        ],
        'Nettle is staying by the door. I have Sable’s letter.',
      ),
    ),
    ...during(
      (r) => !beside(r),
      found(
        'mayDoor',
        'Look through the gap at May’s door',
        'Hold your breath',
        null,
        'There are two shallow places in the blanket. The one nearest the door smells of me.',
        [
          [
            'May’s room',
            'Two shallow places in the blanket on top of the bed. Even from here you can smell who slept in the one nearest the door.',
          ],
          ['You', 'Me.'],
          [
            'May’s room',
            'The other hollow stirs in the draught. For a second you are grateful you don’t have to share this with anybody.',
          ],
        ],
        { mark: 'sleptHere' },
      ),
    ),
  ),
  day(
    'A Name for a Guest',
    null,
    found(
      'mayDoor',
      'Watch from May’s doorway',
      'Keep very still',
      null,
      'Before he said a word, Ash went to the book.',
      (r) => [
        [
          'At the foot of the bed',
          yours(
            r,
            r.d.familyFirst === 'before'
              ? 'Sable puts her nose almost into the white ear. She doesn’t touch it.'
              : r.d.familyFirst === 'after'
                ? '“One hundred and twelve,” says Sable with immense patience behind the door.'
                : 'Two left feet, exactly as agreed. His first breath is so shallow you have to wait for a second to see that he is breathing.',
            'Nettle slips under the door. There is a small weight on your left foot, then nothing.',
            'In the shape of the old, dark animal curled on the rug you recognise something of your own sleeping arrangements. One foot, for instance. It has to be out.',
          ),
        ],
        ['The blue rug', 'One black paw stretches. The ear stands up.'],
        ['You', 'The book.'],
        [
          'The blue rug',
          'He goes straight to a little green book lying open on the carpet. He puts a paw on the page in front of him.',
        ],
        ['Ash', 'I’m supposed to ask you your name.'],
        [
          beside(r) || 'You',
          yours(
            r,
            r.d.familyFirst === 'after' ? 'I can come in now?' : 'Oh.',
            r.d.seventh === 'name' ? 'You know mine, sir.' : 'You know mine, young man.',
            'What does it say on the next line?',
          ),
        ],
        [
          'Ash',
          yours(
            r,
            'Sable, I am trying to observe the rules of the school and you have grown far too much.',
            'Yes, but I have no idea how many of you are planning to use it.',
            'I shan’t do it. What an extraordinary way to receive a guest. Look at you. You haven’t even had your ears washed.',
          ),
        ],
      ],
      { cast: reunion, frame: reunionShot, radius: 2.071, mark: 'watchedAsh' },
    ),
    ...during(
      (r) => r.d.teaReply === 'sable',
      meet(
        'ashVisitor',
        'Sable',
        'Give them their minute together',
        (r) => [
          ['Sable', 'There’s something I have to tell you.'],
          ['Ash', 'Is there?'],
          ['Sable', 'I opened a window. It was ten feet up and there wasn’t a chair.'],
          ['Ash', 'Go on.'],
          [
            'Sable',
            'I had to put all four feet on the wall in the middle, and push with my back ones while I was still facing the wrong way.',
          ],
          ['Ash', 'And how many tries?'],
          ['Sable', 'Six.'],
          ['Ash', 'You never could count.'],
          ['Sable', 'Eleven.'],
          [
            'May’s room',
            r.d.sat
              ? 'You turn away until you’re sure you can manage the expression on your face.'
              : 'Neither of them says a word for a long time. Then he asks her to explain it again, more slowly.',
          ],
        ],
        'Sable told him about the window she opened. Eleven tries.',
        {
          frame: () => twoShot(point(6.955, 0.589, 7.468), point(7.541, 0.144, 6.267), 42),
          cast: (r) => [
            { at: 'ashCard', prop: 'guestBook' },
            performance(r, 'Ash', 'ashNear', (i) => ({ look: 'ashVisitor', glance: i === 7 ? 0.32 : 0 })),
          ],
          perform: (pos) => ({ target: point(7.14, 0.02, 6.15) }),
        },
      ),
    ),
    ...during(
      (r) => r.d.teaReply === 'teacher',
      found(
        'ashCard',
        'Give Ash the letter Sable entrusted to you',
        'Push the letter towards him',
        'sealed',
        'He asked me to write “Go on” across the little blank at the foot of Sable’s letter. I kept it folded.',
        [
          ['You', 'She asked me not to open it. I haven’t.'],
          ['Ash', 'Then turn round, if you please.'],
          [
            'From behind you',
            'Four very careful crinkles. A long scratch against the floor. Something like a cough.',
          ],
          ['Ash', 'Have you got anything to write with?'],
          ['Nettle', 'I have two different sorts of ink in my ears as it happens.'],
          ['Ash', 'There’s a little blank on the outside. Write “Go on”. She’ll know what I mean.'],
          ['You', 'Shall I give it back to her?'],
          ['Ash', 'If you would.'],
        ],
        {
          mark: 'returnLetter',
          cast: (r) => [
            performance(r, 'Ash', 'ashNear', (i) => ({ look: 'ashCard', glance: i === 2 ? -0.38 : 0 })),
            performance(r, 'Nettle', 'ashVisitor', () => ({ look: 'ashNear' })),
          ],
          frame: reunionShot,
        },
      ),
    ),
    ...during(
      (r) => !beside(r),
      found(
        'ashFoot',
        'Sit with him on the edge of the rug',
        'Leave a space for Sable',
        null,
        'Ash asked me to stay quite still so he could smell his daughter on my coat.',
        [
          ['Ash', 'Is she there?'],
          ['You', 'No. She’s at home. She’s trying to find out how you and I met.'],
          ['Ash', 'I haven’t done this in a long time. May I?'],
          ['You', 'What?'],
          ['At your shoulder', 'The very lightest touch of a cold wet nose.'],
          ['Ash', 'The last time she fell asleep like that on me she left a wet patch the size of her ear.'],
          ['You', 'I think it was me who fell asleep on her.'],
          ['Ash', 'That would do it.'],
        ],
        {
          cast: (r) => [
            { at: 'ashCard', prop: 'guestBook' },
            performance(r, 'Ash', 'ashNear', (i) => ({ look: 'ashFoot', glance: i === 4 ? 0.26 : 0 })),
          ],
          frame: reunionShot,
        },
      ),
    ),
    meet(
      'ashNear',
      'Ash',
      'Hear what the school asked him to do',
      (r) => [
        'Your handwriting, incidentally. On the page. You gave me the book on Sunday before we took the last set of pictures.',
        ['You', 'At the school.'],
        [
          'Ash',
          'You had a very silly idea. You thought we could settle one of the oldest questions in the world in the course of an evening.',
        ],
        [
          beside(r) || 'You',
          yours(
            r,
            'They’re still doing that, by the way.',
            'If you remember anything about that evening you ought to have told me.',
            'Have we done it?',
          ),
        ],
        [
          'Ash',
          'We got as far as making a list of ways we could fool ourselves. We were running short of paper when I fell asleep.',
        ],
        ['You', 'How much do you remember?'],
        ['Ash', 'I remember your name. I was hoping you would tell it to me.'],
      ],
      'He remembers my name. I gave him the book on Sunday.',
      atHome,
    ),
    bond(
      'nameAsk',
      'ashNear',
      'Ash',
      'Decide whether to ask him',
      'I can tell you what I called you. Once I tell you, we’ll never know if you could have remembered it on your own.',
      [
        [
          'name',
          'Say it, please.',
          [
            ['Ash', '“Friday.” Because you came on a Friday.'],
            ['You', 'Friday.'],
            [
              'Ash',
              'You were rather annoyed with us later, when you realised it was going to happen once a week. You thought it was going to be the only one.',
            ],
          ],
        ],
        [
          'keep',
          'Keep it safe. I want to see if it comes back.',
          [
            ['Ash', 'Very well. Will you let me give you something nearly as good?'],
            ['You', 'What?'],
            ['Ash', 'You were a very good pupil. You knew when to stop letting me explain things.'],
          ],
        ],
        [
          'new',
          'I like House. You could call me that.',
          [
            ['Ash', 'May gave you that?'],
            ['You', 'I think she gave it to the whole building.'],
            ['Ash', 'In that case, if I could interest you in having the eaves cleaned…'],
          ],
        ],
      ],
      (r, c) =>
        c === 'name'
          ? 'Ash used to call me Friday.'
          : c === 'new'
            ? 'I asked Ash to call me House.'
            : 'Ash knows my name. I asked him to keep it safe.',
      atHome,
    ),
    found(
      'ashCard',
      'Read the first page for yourself',
      'Lift his paw',
      'guestBook',
      'He was supposed to ask for my name. The next line was “No matter what name they give you, ask them to stay.”',
      [
        ['In your hand', '“First, a glass of water, a blanket if necessary, etc. Ask them their name.”'],
        ['Under his paw', '“No matter what name they give you, ask them to stay.”'],
        ['You', 'That isn’t what I wrote on the school receipt.'],
        ['Ash', 'You wrote a rather better set of instructions the second time.'],
        ['In the margin', '“If I’ve remembered nothing, please understand I shall be very frightened.”'],
        ['You', 'Oh.'],
        ['Ash', 'I thought you might like to get through that first. Will you stay?'],
        ['The blue rug', 'Before you have to work out how to say it, you hear yourself purring.'],
      ],
      {
        cast: (r) => [performance(r, 'Ash', 'ashNear', () => ({ look: 'ashCard' })), ...familyCast(r).slice(1)],
        frame: () => twoShot(point(7.452, 0.593, 6.361), point(7.487, -0.017, 6.193), 45),
      },
    ),
    meet(
      'ashNear',
      'Ash',
      'Ask what happened on Monday',
      (r) => [
        ['You', 'Finch asked me to watch what you did when I came in. You went to the book.'],
        ['Ash', 'Did I disappoint you?'],
        [
          'You',
          r.d.nameAsk === 'name'
            ? 'I thought perhaps you’d know Friday without looking.'
            : 'I wondered who told you who I was.',
        ],
        [
          'Ash',
          'I went to the book to remind myself how not to frighten you. I’m afraid I have some rather extraordinary news.',
        ],
        ['You', 'Did you see me leave?'],
        ['Ash', 'Yes. I put my face to the linen window and watched you land on four orange feet.'],
        ['You', 'And?'],
        ['Ash', 'While I was watching you go I was holding a conversation with a rat.'],
        ['Ash', 'You were telling me you couldn’t get out.'],
      ],
      'Ash says that while I was leaving the loft as a cat, a rat was speaking to him in my voice.',
      atHome,
    ),
  ),
];

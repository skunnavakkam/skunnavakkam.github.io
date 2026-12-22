import { argue, arrange, pattern, witness } from './experiments.js';
import { cantorMirror, sawFrame } from './cantor-mirror.js';
import { contactView } from './cantor-paper.js';
import { blindView } from './sun-blind.js';
import { secondFlight } from './pearl.js';
import { storyPage as day, found, meet, field, trial, wager, hop, signal, bond } from './chapters.js';

// No one claims to speak for the people. At first all the animals have
// to go on is the order in which very ordinary things happened.
export const opening = [
  day(
    'The Other Half',
    5,
    meet(
      'lumen',
      'Lumen',
      'Meet Lumen by the gazebo',
      [
        'Someone paid me to give you this. A white feather, cut down the middle.',
        'She kept the other half. Said you’d understand.',
        ['You', 'I don’t.'],
        'Oh, good. I’ve been pretending for twenty minutes.',
        'She went in through a red window in Aumann. Right by the odds board. No collar tag. Terrible manners.',
      ],
      'Lumen saw a cat with the other half of my feather at the red window by the odds board in Aumann.',
    ),
    field(
      found(
        'board',
        'Read the new wager in Aumann',
        'Read the fine print',
        'note',
        'The bet pays if someone on four paws can get the night porter to open a window. The porter must be free to refuse.',
        [
          [
            'In the margin',
            '“I can get the night porter to open this window without touching it. No food. No string. The porter is free to refuse.”',
          ],
          ['In the margin', '“I need a witness who can be on both sides of a locked door. Fee enclosed.”'],
          ['You', 'An entire half of one feather.'],
        ],
      ),
      found(
        'red',
        'The red window by the board',
        'Smell the white feather',
        'feather',
        'There is lavender soap on the outside of the feather. Three short scratches on the inside of the sill.',
        [
          [
            'The red sill',
            'The two halves fit. One face smells of cat. The other smells of the lavender soap at Registration.',
          ],
          [
            'The red sill',
            'On the inside edge, three little scratches. You run a claw along the deepest one. Something below you answers.',
          ],
        ],
        {
          perch: true,
          high: 'Something white moves in the draught overhead.',
        },
      ),
    ),
    found(
      'bell',
      'The scent of lavender at Registration',
      'Inspect the desk bell',
      'bell',
      'The same scrape on the bell. Three entries for a grey cat at the inn.',
      [
        ['Registration', 'Same soap. Same three little scratches. Under the bell is the night log from the inn.'],
        [
          'The night porter',
          '“19.06, let the grey cat in. 19.11, let the grey cat out. 19.14, let the grey cat in. Spoke sternly to the grey cat.”',
        ],
      ],
    ),
    meet(
      'inn',
      'Sable',
      'Look for the grey cat outside the inn',
      [
        'I know what you’re going to say. Three times in eight minutes is rotten experimental design.',
        ['You', 'Why the feather?'],
        'So you could tell me apart from any other grey cat claiming to owe you a feather. It hasn’t been a problem so far.',
        'When the little brass bell rang, May lifted the sash. When I cried, she lifted it too. Tomorrow she’ll do a lot more than that, if I’m right.',
      ],
      'The grey cat calls herself Sable. She wants to put a bet in writing.',
    ),
    wager(
      'inn',
      'Sable',
      'Make Sable put it in writing',
      'If a rat rings the same bell out of sight, will May come to the window?',
      ['Yes. She comes for the bell.', 'No. She comes for a cat.'],
      {
        after:
          'She’s gone round to the courtyard. I’ll take the bell to the far side of the red sill. No peeking.',
      },
    ),
    found(
      'red',
      'Sable’s bet in the courtyard',
      'Pull the fine thread',
      'pull',
      'The porter came to the sound of the bell. The latch stayed down. Sable tied her ribbon to the east window.',
      [
        ['The red sill', 'The thread gives under your weight. One clear note. A shadow crosses the floor inside.'],
        ['May', '“Just a minute, sweetheart.”'],
        ['The red sill', 'A hand rests on the catch. Waits. Moves away.'],
        ['You', 'Around the corner, on the east side of the lobby, Sable’s ribbon flicks out through a gap.'],
      ],
      {
        form: 'rat',
        side: 1,
        wrongForm: 'I catch the thread between my claws. It slips loose again.',
        settle: 0,
      },
    ),
    signal(
      'east',
      'The ribbon at the east window',
      'cat',
      'The catch slid back when I called. May pushed a note through the lobby window.',
      [
        ['May', '“There you are.”'],
        [
          'The lobby',
          'A catch scrapes. The air smells of soap again. A hand pushes a folded square of paper into the gap.',
        ],
      ],
      { prop: 'ribbon', inspect: 'A voice on the other side. “Is that you, sweetheart?”' },
    ),
    found(
      'foyer',
      'May’s reply in the lobby',
      'Unfold the paper',
      'note',
      'May has been keeping her own records. Sable took the note out to the wooden deck.',
      [
        ['May’s writing', '“Same time tomorrow, please. I need one more entry for Friday.”'],
        ['You', 'Friday?'],
        ['Sable', 'Give me that.'],
        [
          'The lobby',
          'She races across the grass, one corner of the paper between her teeth. I hear her land on the wooden deck.',
        ],
      ],
    ),
  ),
  day(
    'The Witness',
    0,
    meet(
      'deck',
      'Sable',
      'Meet Sable on top of the deck',
      [
        'She’s been writing down the times I come in. I’ve been writing down the times she lets me in.',
        'What I can’t get is a promise. I need her to promise that the next time they find a rat in the kitchen, they’ll let me talk first.',
        ['A voice below', 'And then explain what a promise is. In fluent Milk.'],
        'My teacher. He rents a knot in the wood just below my left paw.',
      ],
      'Sable wants the night porter to consult her before removing any more animals.',
    ),
    meet(
      'tin',
      'Kite',
      'Meet the voice under the garden deck',
      [
        'I’m Kite. You’ve just been recruited to play both halves of a bad experiment.',
        'The cat calls, the woman comes. The rat calls, the woman doesn’t. Sable says May knows the difference.',
        'I say the woman sees the shadow of two pointed ears through the glass. My student and I must part company on the question of ears.',
        'Can you produce the sound of a cat without showing its shadow? There’s a blind in the sunroom at Bayes.',
      ],
      'Sable bets on sound. Kite bets on the shape of two ears. Bayes sunroom looks out on May’s roses.',
      { form: 'rat' },
    ),
    field(
      found(
        'cane',
        'Test the blind in the sunroom',
        'Look through the weave',
        'glimmer',
        'One layer of linen showed the outline of my paw. Two layers hid it.',
        [
          [
            'The sunroom',
            'Through the linen I can count my claws. I tug the tassel. A second layer slips down. My paw disappears.',
          ],
        ],
        {
          frame: blindView,
          gleam: [-0.6, 0.389, -0.084],
          echo: (r) =>
            r.p.form === 'cat'
              ? [['May', '“Hello, ginger. I can see your ears from here.”']]
              : [['The sunroom', 'The keys outside keep jingling.']],
          use(r, s) {
            r.d.blind = true;
            r.say(s.text, () => r.done(s.i));
          },
        },
      ),
      found(
        'gold',
        'Test what carries through the south sash',
        'Whisk the dry thread',
        'ribbon',
        'Even a quiet scratch carries through the open south sash. May is sorting keys in the rose garden.',
        [
          [
            'The sunroom',
            'You brush the thread with one whisker. The woman sorting keys by the roses turns around.',
          ],
        ],
        {
          optional: true,
          mark: 'heardKeys',
          echo: (r) =>
            r.p.form === 'cat'
              ? [['May', '“Careful with the geraniums, sweetheart. I can see that tail.”']]
              : [['The sunroom', 'The woman by the roses goes on sorting her keys.']],
        },
      ),
    ),
    signal(
      'cane',
      'A voice behind the blind',
      'cat',
      'No shadow on the blind. May answered my meow. Kite was in the roses.',
      [
        ['May', '“Yes. I did say I’d come. You don’t have to shout.”'],
        [
          'The sunroom',
          'A key clinks on the outside sill. The blind never moves. From the roses comes a tiny, furious squeak.',
        ],
      ],
      {
        prop: 'glimmer',
        frame: blindView,
        gleam: [-0.6, 0.389, -0.084],
        echo: [['Kite, outside', 'I heard you. I don’t think she did.']],
        inspect: 'A thin strip of daylight under the linen. May’s keys jingle out by the roses.',
      },
    ),
    meet(
      'roses',
      'Kite',
      'Find Kite in the rose garden',
      [
        'I’ve been wrong since breakfast. What a waste of a morning.',
        ['You', 'You just learned something.'],
        'At the cost of a belief I liked very much. Save the congratulations for Sable.',
        'Sable’s gone to tell the fish. Before she tells the whole garden, what have we learned about how May treats rats?',
      ],
      'Kite has conceded the point about ears. Sable is spreading the news at the fountain.',
    ),
    bond(
      'credit',
      'stone',
      'Sable',
      'Decide what to say by the fountain',
      'They’re going to ask me who got a human to answer. Whose name goes in the book?',
      [
        [
          'shared',
          'Both of ours. And Kite’s.',
          [
            'He’ll protest. Leave enough space for him to protest in writing.',
            'The book lives on top of the case by the long sofa in Aumann. See what he wrote about you.',
          ],
        ],
        [
          'private',
          'Leave me out. I want to watch what May does next.',
          [
            'A witness. Fair enough. You should see what’s already in there. The bookcase beside the long sofa in Aumann.',
          ],
        ],
        [
          'may',
          'May’s. She asked for the experiment.',
          [
            'I was hoping you’d say that. Go and look in the book, on top of the shelves by the long sofa in Aumann.',
          ],
        ],
      ],
      (r, c) =>
        c === 'private'
          ? 'I asked Sable to keep my part private.'
          : c === 'may'
            ? 'I gave May the credit.'
            : 'We signed together. Kite too.',
    ),
    found(
      'book',
      'Reach the old book above the sofa',
      'Read the first entry',
      'book',
      'Ten years ago a porter asked a cat named Ash for a repeat. May was a child then.',
      [
        ['The first entry', '“A woman asked a cat to repeat an experiment. The cat, who was called Ash, did.”'],
        ['The first entry', '“For the next ten years no one spoke of the result.”'],
        ['You', 'Underneath, in a child’s handwriting, the same long tail on the last letter. May.'],
      ],
      { perch: true },
    ),
  ),
  day(
    'No Such Cat',
    0,
    meet(
      'stacks',
      'Kite',
      'Ask Kite about the first page',
      [
        'Ash was born here. My mother knew him. Black socks, one white ear. Best listener I ever met.',
        ['You', 'Where is he now?'],
        'Two people took him away in a basket. One of them came back and grew up to be a night porter.',
        'I remember the click of the shutter. Twice. Both prints went to Cantor Cottage.',
        'When May fell asleep on the sofa with a picture in her hand, I knew what she was dreaming about.',
      ],
      'Kite remembers two clicks of the shutter. Both prints ended up in Cantor Cottage.',
    ),
    ...cantorMirror(
      found(
        'cabinet',
        'The print on the desk',
        'Turn the photograph over',
        'cantorPhoto',
        'No. 17. A child wrote “I was there. I only saw one.”',
        [
          ['A child’s pencil', '“I was there. I only saw one.”'],
          ['You', 'The paper’s gone thin where somebody rubbed out the word “one”. Then they wrote it back in.'],
        ],
        { frame: contactView, indicator: (r) => r.data.seed },
      ),
      found(
        'brass',
        'The print by the sofa',
        'Examine the brass frame',
        'cantorFrame',
        'No. 16. The basket is open. A receipt inside the frame mentions three retouches on No. 17.',
        [
          ['Behind the frame', '“One enlargement of No. 17. Three retouches. Paid in stamps.”'],
          ['You', 'A little brass hinge, the same as the one on the glass on the rug.'],
        ],
        { frame: contactView, indicator: (r) => r.data.seed },
      ),
      witness(
        'cabinet',
        'The original on the desk',
        'cantorPhoto',
        (r) => r.p.form === 'cat' && r.p.onGround && r.p.pos.y > 0.71,
        'A brush hair on the print. White at one end, green at the other. May kept her brushes with the guitars in Darwin Den.',
        [
          ['The print', 'A wiry hair sticks to your wet nose. The tip is white. The other end is green.'],
          ['Kite', 'May kept her green brushes with the guitars in Darwin. I helped her lose three of them.'],
        ],
        'Something on the desk smells like the inside of a paint box.',
        { indicator: (r) => r.data.seed, frame: contactView },
      ),
      found(
        'guitar',
        'Look among the guitars in Darwin',
        'Read inside the paint tin',
        'green',
        'A rule about keeping brothers together. Two names in May’s hand, one just a little smaller than the other.',
        [
          [
            'Inside the lid',
            '“Rules for the kittens. One basket per cat. Brothers and sisters MUST travel together.”',
          ],
          [
            'You',
            'Two names in pencil, both in May’s hand. Ash. And underneath, in very small letters, Also Ash.',
          ],
          ['Kite, outside', 'Did you find my green brush?'],
        ],
      ),
      bond(
        'ashRecord',
        'gap',
        'Kite',
        'Kite outside Darwin',
        'I have to put something in the book. What do we keep?',
        [
          [
            'original',
            'The photograph as May left it.',
            [
              'Even the second ear?',
              ['You', 'Especially the second ear. She was trying to get him a seat on the way home.'],
              'All these years I’ve been keeping that print as proof she lied to me. I never asked who the lie was for.',
            ],
          ],
          [
            'both',
            'Both prints, side by side.',
            [
              'I’ll need another page.',
              ['You', 'And the rule about keeping brothers together.'],
              'Right. Otherwise the next rat who reads it might make the same mistake I did.',
            ],
            sawFrame,
          ],
          [
            'names',
            'The two names in the paint box.',
            [
              'Ash and Also Ash. I rather like him.',
              ['You', 'Me too.'],
              'May must have thought very hard about that second name. She was seven.',
            ],
          ],
        ].map(([key, choice, lines, available]) => [
          key,
          choice,
          [
            ...lines,
            'May kept a room for us when she grew up. I’d like to show it to you. Eigenspace, at sunset.',
          ],
          available,
        ]),
        (r, c) =>
          c === 'names'
            ? 'Kite copied both names out in his best handwriting.'
            : c === 'original'
              ? 'I asked Kite to keep May’s version of the photograph.'
              : c === 'both'
                ? 'Kite put the two photographs together in the book.'
                : 'May tried to keep Ash here. The adults wouldn’t split up a pair.',
        { label: 'Confer with Kite' },
      ),
    ),
  ),
  day(
    'A School With No Door',
    1,
    meet(
      'eigen',
      'Kite',
      'Go to Eigenspace at sunset',
      [
        'Welcome to the Window Society. We meet in the rooms between one human booking and the next.',
        'Your first lecturer is a moth. Your second is a koi. The koi has never been late to a lecture.',
        ['You', 'Where’s the classroom?'],
        'Precisely.',
      ],
      'The school borrows rooms between human bookings. Lumen and the koi are teaching tonight.',
    ),
    // Two distant questions can be answered in either order.
    field(
      meet(
        'lumen',
        'Lumen',
        'Find the first lecturer at the gazebo',
        [
          'I used to think my cousins were in love with lamps. My cousin Pearl is quite certain she isn’t.',
          'Give me two identical little lights in different places. We’ll find out whether her wings care WHERE the light is.',
        ],
        'Lumen needs two identical lights with different positions.',
      ),
      meet(
        'koi',
        'The koi',
        'Attend the lecture at the fountain',
        [
          'There’s an enormous cat that lives under the fountain. It hangs upside down. Every time you look in, it comes to the surface.',
          ['You', 'That’s me.'],
          'Good. How would you prove it to a fish? I will accept a demonstration.',
        ],
        'The koi wants evidence that the image under the water is mine.',
      ),
    ),
    meet(
      'stone',
      'Sable',
      'Ask Sable to help at the fountain',
      [
        'Two things move together. One might control the other. Or something else controls both.',
        'I can watch the cat in the water. I’ll ask you for something that neither of us could have predicted.',
        ['The koi', 'Ask for a currant bun.'],
        'Stand on the lip. I’ll flip a coin.',
      ],
      'Sable will choose an action only after the upside-down animal is in place.',
    ),
    witness(
      'pondRim',
      'Stand on the north lip of the fountain',
      'silver',
      (r) => r.p.onGround && !r.p.swimming && r.p.pos.y > 0.216,
      'Tails. Change shape in view of the water.',
      [['Sable', 'Tails! Turn into the other you. Stay up on the rim so I can watch.']],
      'A silver coin lies on the stone lip. The koi is watching it with an unhealthy degree of interest.',
      {
        rangeOfTest: 0.875,
        doneWith: (r) => {
          r.d.coinBody = r.p.form;
        },
      },
    ),
    witness(
      'pondRim',
      'Show the koi a change of shape',
      'silver',
      (r) => r.p.form !== r.d.coinBody && r.p.onGround && r.p.pos.y > 0.2,
      'The image changed at the same instant. The coin ruled out a routine the two animals had rehearsed in advance.',
      [
        ['Sable', 'I was looking straight at both of you. Even the puff of fur was there.'],
        ['The koi', 'I withdraw the claim that he’s a cat. My position on the bun is unchanged.'],
        ['Sable', 'Look at Lumen. She’s been flying round the same two roses all evening.'],
      ],
      'The coin chose a change of shape. Sable needs to see both of us while it happens.',
      { rangeOfTest: 0.932 },
    ),
    found(
      'roses',
      'Lumen’s field notes in the rose garden',
      'Read Lumen’s field notes',
      'note',
      'Brass high, straight. Green low, a roll. Lumen hung both lamps on the garden pod.',
      [
        [
          'Lumen',
          'Pearl flew straight past the old brass lamp. She turned upside down for the green one. It must be the new bulb.',
        ],
        ['You', 'Why was one of them on the ground?'],
        ['Lumen', 'The green one? Short of string. Brass was up high.'],
        [
          'Pearl',
          'They’re on the wooden pod. I’ll do the flying. You get me a record with each lamp up high and down low. Then perhaps she’ll let me go home.',
        ],
      ],
    ),
    secondFlight(),
    bond(
      'fellow',
      'roses',
      'Kite',
      'Choose a project with Kite',
      'What would you most like to do with a human who can answer questions?',
      [
        ['truth', 'Ask where Ash is.', 'A question after my own heart. I’d like evidence we could show a human.'],
        ['home', 'Get a permanent place for the school.', 'We’ll need to make the case that we can keep it.'],
        [
          'safe',
          'Make sure they never see me change.',
          'The hardest sort of promise. A promise you have to keep for someone else.',
        ],
      ].map(([key, choice, line]) => [
        key,
        choice,
        [line, 'Pip sent you an invitation. It’s under a lump of red wax in Aumann Hall.'],
      ]),
      (r, c) =>
        ({
          truth: 'I promised to find out what happened to Ash.',
          home: 'I want the society to have a home of its own.',
          safe: 'I want to keep my changes of shape private.',
        })[c],
    ),
  ),
  day(
    'Three Small Knocks',
    2,
    found(
      'salon',
      'Read the invitation in Aumann’s central room',
      'Break the wax seal',
      'sealed',
      'Pip’s invitation bears a drawing of three bells beside the long sofa in Aumann.',
      [
        [
          'The invitation',
          '“An invitation to the first debate. You can’t come in until you’ve introduced yourself.”',
        ],
        [
          'On the reverse',
          '“Five knocks. Window comes first. A book is always followed by a cup. No two neighbours are alike. End with a cup.”',
        ],
        ['Pip’s writing', '“I forgot. There are TWO books. Sorry.”'],
        ['The invitation', 'Across the bottom, a sketch of a long sofa and three small bells.'],
      ],
    ),
    pattern({
      title: 'Introduce yourself in Aumann Hall',
      items: [
        ['north', 'Ring the window bell'],
        ['stacks', 'Ring the cup bell'],
        ['bookend', 'Ring the book bell'],
      ],
      score: '02121',
      rule: 'Five knocks. Start at the window, use book twice, cup after every book. No neighbours alike. End with cup.',
      mark: 'broughtIn',
      miss: 'The echoes cancel. A paw quietly replaces the clapper.',
      note: 'Pip’s introduction is the old call the animals used to leave a sign on the window.',
      success: [
        ['Pip', 'I heard that all the way through the heating duct. You can come in.'],
        ['You', 'I’m already in.'],
        ['Pip', 'I know. There’s a committee looking into that. Kite’s waiting under the arch.'],
      ],
    }),
    meet(
      'hall',
      'Kite',
      'Listen to the motion by the arch',
      [
        'The motion is to tell May that the animals of this campus can read.',
        'If she believes us, she may be able to keep the school open. If she tells anyone, we might never see the outside of a basket again.',
        'Sable is arguing for. You’ll be arguing against. Don’t agree with her until you can argue her side better than she can.',
      ],
      'The society is deciding whether to reveal that we can read. I’m meant to argue both sides.',
    ),
    field(
      meet(
        'hearth',
        'Sable',
        'Hear the case for speaking',
        [
          'While we were silent, they had ladders against the deck. They didn’t have to hate Quorum. They only had to think no one lived there.',
          'You had the loudest voice on campus. What did you use it for?',
        ],
        'Sable thinks hiding leaves us at the mercy of someone who assumes there is no one here.',
      ),
      found(
        'bell',
        'Look for May’s instructions at the desk',
        'Read the new staff card',
        'note',
        'Staff must record unusual animal behaviour. The form is sent to a contractor on Friday.',
        [
          [
            'Staff notice',
            '“Note any unusual animal behaviour in the daily report. On Friday, forward copies of the report to the contractor.”',
          ],
          ['In green pencil', '“The cat has learned to type. I am not filling this box in again.”'],
        ],
      ),
      found(
        'book',
        'Read the rest of the basket story',
        'Turn the next page',
        'book',
        'The contractor returned an empty basket and a paid receipt. Neither said where Ash went.',
        [
          [
            'The old record',
            '“The basket came back on a bicycle. It was empty. The person with the bicycle brought a receipt for eighty dollars.”',
          ],
          ['Pip’s writing', '“This isn’t proof he died. Stop writing it.”'],
        ],
        { perch: true },
      ),
    ),
    argue({
      at: 'salon',
      who: 'Kite',
      title: 'Make the strongest case for Sable',
      prompt: 'Why take the risk?',
      proofs: [
        ['Because we can be harmed without being noticed.'],
        ['Because May can keep any secret.'],
        ['Because it’s easy to teach a human to give milk.'],
      ],
      lines: [
        ['The contractor was paid.'],
        ['The deck was nearly sealed.'],
        ['A bell brought May to the window.'],
      ],
      fit: (i, j) => i === 0 && j === 1,
      failure: (i) =>
        i === 1
          ? 'The person you trust can be obliged to tell someone you don’t.'
          : 'Would Sable prefer this argument to her own?',
      note: 'Silence has a cost even before we speak.',
      success: 'Yes. Silence is already a decision. Now convince Sable she might be wrong.',
    }),
    argue({
      at: 'hearth',
      who: 'Sable',
      title: 'Explain the risk to Sable',
      prompt: 'Assume I’m right about May. What could still go wrong?',
      proofs: [
        ['She might be lying.'],
        ['She might have to pass the evidence on.'],
        ['No one would understand her.'],
      ],
      lines: [['The copied staff form.'], ['The receipt for the basket.'], ['Pip’s objection in the book.']],
      fit: (i, j) => i === 1 && j === 0,
      failure: (i) =>
        i === 0
          ? 'I asked you to assume she was telling the truth.'
          : 'How does that reach anyone outside this room?',
      note: 'An honest ally may still have to pass our secret on.',
      success: [
        'I was going to send a very long letter. Probably just as well you stopped me.',
        'Can you make a message that May understands, but which looks completely normal in a report?',
      ],
    }),
  ),
  day(
    'A Draught',
    2,
    meet(
      'bayes',
      'Kite',
      'Find Kite near the stairs at Bayes',
      [
        'May wrote one thing on the daily report on the night she took Ash away. “Opened windows. Three. Draught in hall.”',
        'What she tells a contractor is up to her. The order in which we open the windows is up to us.',
        'At dusk I fixed a ribbon at each end of the sunroom and one in the west wall. Give me a breeze through that room without blowing over the lamp.',
      ],
      'Kite copied a line from May’s report. “Opened windows. Three. Draught in hall.” He’s left a model in the sunroom.',
    ),
    found(
      'sunroom',
      'Examine the lamp in the sunroom',
      'Read the paper collar',
      'note',
      'Lamp rule. One wide, one half open, one shut. Air enters at the widest gap and leaves at the narrowest open one.',
      [
        [
          'Kite’s diagram',
          '“North in. West out. One wide, one half open, the rest shut. The larger open gap is the inlet.”',
        ],
        [
          'A postscript',
          '“This is a drawing of a model of a house. Kindly don’t try to explain real houses to me.”',
        ],
      ],
    ),
    arrange({
      title: 'Send air through the sunroom',
      items: [
        ['sillNorth', 'North', ['shut', 'half', 'wide'], 'ribbon'],
        ['pepper', 'West', ['shut', 'half', 'wide'], 'ribbon'],
        ['gold', 'South', ['shut', 'half', 'wide'], 'ribbon'],
      ],
      end: ['sunroom', 'Observe the lamp', 'brass'],
      control: 'Shield the wick and watch',
      open: 'The north ribbon should point in, the west one out. Look at the lamp to see the result.',
      works: ([n, w, s]) => n === 2 && w === 1 && s === 0,
      fail: ([n, w, s]) =>
        [n, w, s].filter(Boolean).length !== 2
          ? 'The little paper house needs a way in and a way out. Exactly two ribbons should stir.'
          : n === w || w === s || s === n
            ? 'Two equal gaps. The flame flutters both ways.'
            : 'The smoke curls toward the wrong side of the house.',
      success: [
        [
          'The sunroom',
          'The northern ribbon bends in. The western one snakes out into the dark. A long shadow appears on the other side of the glass.',
        ],
      ],
      note: 'A shadow appeared outside the west window when the air moved.',
    }),
    hop(
      'pepper',
      'Follow the shadow out of the west sash',
      'The shadow was Sable’s. She was carrying a letter written by someone else.',
      [
        ['Sable', 'Don’t say anything. I know how this looks. I found a letter in my bed.'],
        ['Sable', 'It’s addressed to you. In your handwriting.'],
      ],
      1,
    ),
    found(
      'lane',
      'Open the letter in the passage',
      'Uncurl the paper',
      'note',
      'A print in green ink exactly matches my forepaw. A second rat print sits inside it.',
      [
        ['Green ink', '“I put a question to the house. The house answered with a cat.”'],
        [
          'You',
          'The signature is an exact print of your left forepaw. Inside it, perfectly centred on the pad, is an equally familiar rat’s foot.',
        ],
      ],
    ),
    bond(
      'showPrint',
      'brick',
      'Sable',
      'Decide who can see the letter',
      'I can take it to Kite. Or you can keep it.',
      [
        [
          'tell',
          'Let him see both prints.',
          'Then I’ll go with you. You won’t be the only one in the room with a secret.',
        ],
        [
          'ask',
          'Cover the rat’s print and ask about the ink.',
          'I have a sandwich wrapper. Sorry about the mustard.',
        ],
        [
          'hide',
          'Hide the original. We’ll find another way.',
          'I know just the place. The back of the notice saying not to leave things here.',
        ],
      ],
      (r, c) =>
        c === 'tell'
          ? 'I trusted Kite with both prints.'
          : c === 'ask'
            ? 'We covered one print to learn what Kite already knew.'
            : 'Sable hid the original.',
    ),
  ),
  day(
    'How to Forge a Cat',
    3,
    meet(
      'cantor',
      'Kite',
      'Meet Kite in Cantor Cottage',
      (r) => [
        r.d.showPrint === 'tell'
          ? 'Oh dear. There’s a very small foot inside the large one. You do have a talent for attracting attention.'
          : r.d.showPrint === 'ask'
            ? 'Green ink. Sandwich paper. And you’ve covered the little footprint. Yes, I’ve seen one before.'
            : 'Sable has been watching that notice for an hour. Something interesting on the back, I gather.',
        'I used to be the only member of the school who knew how to make a proper forgery.',
        ['You', 'How did you know you were the only one?'],
        'Excellent. I retract the claim. Meet me by the water. I need a print of each of your front feet.',
      ],
      (r) =>
        r.d.showPrint === 'ask'
          ? 'Kite knew what was under the wrapper without seeing it.'
          : 'Kite says a forgery can be very good indeed.',
    ),
    found(
      'stone',
      'Find Kite’s supplies beside the koi',
      'Read the blotter',
      'note',
      'Kite spread blotting paper west and east of the fountain. Cat print on the west side. Rat on the east. Both need wet feet.',
      [
        [
          'Kite’s notebook',
          '“Cat on the west. Rat on the east. Each walks straight out of the water onto the paper. Don’t let your paws dry.”',
        ],
        ['The koi', 'Every member of this institution except me treats my house as an inkwell.'],
      ],
    ),
    field(
      witness(
        'stone',
        'Leave a cat print west of the water',
        'cloth',
        (r) => r.p.wet > 0.01 && r.p.onGround && r.p.form === 'cat',
        'A nick on the outer pad makes a little white crescent in my cat print.',
        [['The blotter', 'You leave a perfect wet impression. A little white crescent cuts the outer pad.']],
        'The west cloth is too dry to take a print. The large outline has four toes.',
        { rangeOfTest: 0.836, wet: 'cat' },
      ),
      witness(
        'fountain',
        'Leave a rat print east of the water',
        'cloth',
        (r) => r.p.wet > 0.01 && r.p.onGround && r.p.form === 'rat',
        'My rat print has the same nick. The little crescent points the same way.',
        [['The blotter', 'The same crescent appears on your small paw. The gap faces exactly the same way.']],
        'The east cloth has a tiny outline in the corner. A damp rat foot would fit.',
        { rangeOfTest: 0.751, wet: 'rat' },
      ),
    ),
    wager(
      'kerb',
      'Kite',
      'Back a theory on the south path',
      'We’ll hold the green prints up to the light. Are the two little crescents going to agree?',
      ['Yes. They’re both mine.', 'No. Someone transferred one print.'],
    ),
    found(
      'koi',
      'Examine the green prints by the water',
      'Hold them against the fountain',
      'paw',
      'The smaller print faces the wrong way. It came from a transfer. The white crescent is too large for a real rat.',
      [
        [
          'The page',
          'The little crescent opens outwards in one print and inwards in the other. The white patch is the same size in both.',
        ],
        [
          'Kite',
          'A large paw shrinks. A paper cutout doesn’t. I’d know my own work anywhere. Except I didn’t do this.',
        ],
      ],
      { settle: 1 },
    ),
    field(
      found(
        'nook',
        'Look inside the eastern garden pod',
        'Check the cutting mat',
        'clip',
        'A paw stamp was cut from old bicycle rubber. The stamp itself is missing.',
        [
          [
            'The mat',
            'Bits of green rubber. A bicycle inner tube with a paw-shaped hole. The air smells of orange peel.',
          ],
        ],
        { perch: true },
      ),
      found(
        'gate',
        'Investigate the street side of the rose garden',
        'Unpick the knot',
        'spool',
        'A thread on the fence passes outside campus. Its knot has been pulled tight from the street.',
        [
          [
            'The street fence',
            'A loop just large enough for a rolled-up letter. The loose end disappears into the street.',
          ],
        ],
      ),
    ),
    argue({
      at: 'stone',
      who: 'Kite',
      title: 'Tell Kite how the letter was made',
      prompt: 'Suppose our correspondent knew about both your shapes. Which part still had to be copied?',
      proofs: [['The small print.'], ['The large print.'], ['Nothing. Both could be ordinary wet footprints.']],
      lines: [
        ['There’s a thread at the fence.'],
        ['The letter arrived before I got here.'],
        ['Only the small crescent reverses.'],
      ],
      fit: (i, j) => i === 0 && j === 2,
      failure: (i, j) =>
        j === 0
          ? 'That tells us how to get paper into the garden.'
          : 'Compare each print with the one you made yourself.',
      note: 'The letter writer has handled a real cat print, but manufactured the little one.',
      success: [
        'Someone knows you’re a cat. Someone suspected you might be a rat.',
        'And we very helpfully went to the open fountain and showed them. Twice.',
        ['Sable', 'There’s a light in the garden pod. And it’s pointed at us.'],
      ],
    }),
  ),
  day(
    'The Price of a Secret',
    3,
    found(
      'pod',
      'Investigate the light by the garden pod',
      'Look behind the lens',
      'camera',
      'A camera overlooks the cloths. The film compartment is empty. Two fresh lines on the dust lead in different directions.',
      [
        [
          'The lens',
          'A little clockwork camera. No film. A trail through the dust leads into the pod and another out toward the terrace.',
        ],
        ['You', 'There is a piece of orange peel under the lens.'],
      ],
    ),
    field(
      found(
        'nook',
        'Search above the pod table',
        'Tilt the looking glass',
        'mirror',
        'The glass has been catching the reflection from the desk lamp through the east door of Bayes.',
        [
          [
            'The pod',
            'A second reflection winks on and off as you tip the mirror. For an instant you can see straight into Bayes.',
          ],
        ],
        { perch: true },
      ),
      found(
        'patio',
        'Follow the dust to the terrace',
        'Inspect the line',
        'spool',
        'The trail on the terrace is a drag mark. No footprints. A thread has been drawing something along on the ground.',
        [['The terrace', 'One continuous line. Nothing has walked this way since the ground was swept.']],
      ),
    ),
    meet(
      'terrace',
      'Sable',
      'Find Sable by the Bayes door',
      [
        'I’ve got the film. I stole it before Kite could get a decent look at the camera.',
        'The film was wound up inside a little orange tube. Same kind we used when Ash was still here.',
        ['You', 'You knew him?'],
        'He was my father. If I’d told you earlier you might have taken pity on me. I wanted you to be very, very suspicious.',
      ],
      'Ash was Sable’s father. She took the film before Kite arrived.',
    ),
    bond(
      'film',
      'terrace',
      'Sable',
      'Decide what to do with the film',
      'There might be a picture of the person who put the camera there. And there might be a picture of you. What do we do?',
      [
        [
          'keep',
          'Develop it. I’ll take the risk.',
          ['Then we do it together. In the little room by the gym. Only the red light.'],
        ],
        [
          'cut',
          'Cut away the end exposed tonight.',
          [
            'If we cut in the wrong place we’ll lose the photograph. Go on then. I’ll meet you in the little room by the gym.',
          ],
        ],
        [
          'ruin',
          'Open the tube now. Protect the others.',
          [
            'There. Every picture on it gone. I rather wish I felt worse about that.',
            'There’s still the tube. Let’s look at it in the little room by the gym.',
          ],
        ],
      ],
      (r, c) =>
        ({
          keep: 'We kept the film. There could be a picture of my change of shape.',
          cut: 'We cut the newest part of the film off in the dark.',
          ruin: 'We exposed the film to protect the school.',
        })[c],
    ),
    found(
      'studio',
      'Examine the tube next to the gym',
      'Roll the tube under the lamp',
      'red',
      (r) =>
        r.d.film === 'keep'
          ? 'There is a picture of an old paw on May’s notebook. The last frame shows me changing.'
          : r.d.film === 'cut'
            ? 'Half a picture survived. A white ear and the edge of an old notebook.'
            : 'No pictures survived. The tube carries the sign of the school.',
      (r) => [
        [
          'The darkroom',
          r.d.film === 'keep'
            ? 'The first picture is of an old black paw on May’s exercise book. The last is of a damp cat with a rat’s tail.'
            : r.d.film === 'cut'
              ? 'Half of one useful picture. A white ear. The edge of a child’s exercise book. The rest is darkness.'
              : 'A strip of perfect black. When you breathe on the brass lid an inscription briefly appears.',
        ],
        [
          'On the canister',
          '“Window Society. Return to the Keeper.” Under the words, three marks. A long scratch, a nick, a long scratch.',
        ],
        [
          'Sable',
          'We used to knock that on the old balcony to call a meeting. A meow for a long one. A squeak for a short.',
        ],
      ],
    ),
    pattern({
      title: 'Give the meeting call on the balcony',
      items: [
        ['balcony', 'Listen at the brass ear', 'brass', 'cat', 'The brass ear is engraved with a long line.'],
        [
          'balconyRat',
          'Listen at the small ear',
          'silver',
          'rat',
          'The little silver ear has a nick instead of a line.',
        ],
      ],
      score: '010',
      rule: 'Brass hears a meow. Silver hears a squeak. The canister says long, short, long.',
      note: 'The day porter brought a reply to the balcony. Someone wants to meet before breakfast.',
      success: [
        ['The balcony', 'A folded place card slides under the door.'],
        ['On the card', '“I am the Keeper. Before breakfast. Bring the daughter.”'],
      ],
    }),
  ),
  day(
    'Breakfast With the Enemy',
    4,
    meet(
      'stepsMeet',
      'Sable',
      'Catch Sable on the way downstairs',
      [
        'I have spent ten years working out what to say to the animal who let them take my father away.',
        ['You', 'What are you going to say?'],
        'I seem to have forgotten. Hold on. I need to wash my face.',
      ],
      'Sable thinks the Keeper gave her father up.',
    ),
    found(
      'dining',
      'Check the places at the Bayes table',
      'Read the five place cards',
      'sealed',
      'Four place cards show a moth, a rat, a cat and a woman. The fifth is blank on both sides.',
      [
        [
          'The breakfast table',
          'At one end, a moth. At the other, a woman. Between them, a rat and a cat. A fifth place has been set under the table.',
        ],
        ['A small voice', 'The seat at the head of the table is under it.'],
      ],
    ),
    found(
      'underTable',
      'Find the fifth place',
      'Look under the cloth',
      'key',
      'Kite has two offices. The Keeper safeguards the names of the pupils. The first Keeper was Ash.',
      [
        [
          'Kite',
          'I’m sorry. I have two jobs. The other one is to keep a book of names that nobody else may read.',
        ],
        ['Sable', 'You let them take him.'],
        ['Kite', 'He let them take him. He was my teacher too.'],
        [
          'Kite',
          'On the morning of the basket he sent me to the bicycle shop with a key. When I came back, I was the Keeper.',
        ],
      ],
      {
        form: 'rat',
        height: 0.32,
        wrongForm: 'The key is inside the folded card. I need a finer claw to get it out.',
      },
    ),
    meet(
      'rug',
      'Kite',
      'Ask about the key beside the fireplace',
      [
        'The key opens the box that holds our first promise to a human. It’s where all the animals can see it.',
        'I have one condition. If you open it you must be prepared to keep that promise or say out loud why you won’t.',
        [
          'Sable',
          'My father used to sit on the low wooden stage and watch lectures with me. There was a box under the left speaker.',
        ],
      ],
      'The key opens a promise left in Rat Park. The box is on the left of the stage.',
    ),
    found(
      'stageLeft',
      'Try the key at the Rat Park stage',
      'Unlock the little case',
      'book',
      'Ash promised never to show one animal’s intelligence by giving away another’s. May promised to keep speaking to the house.',
      [
        ['Ash', '“I will never prove I can speak by making someone else answer.”'],
        [
          'May, aged seven',
          '“I will talk to the house every morning even if it goes on pretending it can’t hear.”',
        ],
        [
          'Below the signatures',
          'A calendar for this week. On Friday the old windows are to be replaced. There’s a second appointment at the same time. “Pest exclusion survey.”',
        ],
      ],
    ),
    bond(
      'promise',
      'speaker',
      'Sable',
      'Answer Ash’s promise',
      'Do we owe my father a promise because he wrote it down?',
      [
        [
          'own',
          'No. But I’ll make that promise to you.',
          ['I accept. You can tell anyone about me who asks. I’ll answer for myself.'],
        ],
        [
          'guard',
          'Yes. No one gets named without permission.',
          ['I’m giving my permission now. Get it from the others too. Even Kite.'],
        ],
        [
          'except',
          'If someone’s life is at stake I’ll decide then.',
          ['That’s honest. Don’t assume it’s always the easiest answer to live with.'],
        ],
      ],
      (r, c) =>
        c === 'except'
          ? 'I reserved the right to break the promise if a life is at stake.'
          : 'I will ask each animal before using their name. Sable has already agreed.',
    ),
    meet(
      'park',
      'Kite',
      'Set a course with Kite in Rat Park',
      [
        'You’re in the school. Not because you found the box. Because you noticed the second appointment.',
        'On Friday a contractor will ask how many animals live here. The answer we give has consequences for every single one of them.',
        'There is a way to get a message to May, through the front desk. She’ll be there tomorrow. For now, I’d like you to meet the class.',
        [
          'Sable',
          'If you’re going back to the gazebo, take the other half of that feather to Lumen. Tell her she can keep it.',
        ],
      ],
      'The window replacement and the animal survey are both on Friday. Kite wants help with the count.',
    ),
  ),
];

// Questions in the open journal. Keep discoveries out of the chapter titles and HUD.
opening[0].question = (r) => (r.s < 4 ? 'Who sent half a feather?' : 'What will May do when the bell rings?');
opening[1].question = 'What did May notice from the garden?';
opening[2].question = (r) =>
  r.s < 2
    ? 'What happened to Ash?'
    : r.s === 2
      ? 'How many cats sat for the photograph?'
      : 'Who was the second cat for?';
opening[3].question = (r) => (r.s < 5 ? 'Where does a school go between classes?' : 'What makes Pearl turn over?');
opening[4].question = 'What can you say with three bells?';
opening[5].question = 'What was hidden in May’s report?';
opening[6].question = 'How much of a cat can be forged?';
opening[7].question = (r) => (r.s ? 'Who took the film?' : 'Who has been watching the pod?');
opening[8].question = 'Who let them take Ash?';

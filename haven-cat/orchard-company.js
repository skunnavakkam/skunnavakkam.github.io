// Life around the edges of an inquiry. A neighbour off duty has an opinion
// about what happened, and an invitation still works in a very lean year.
import { finale } from './orchard-state.js';
import { bit, harvest, names, count } from './orchard-year.js';
const home = {
  Hob: [0, [31.203, 33.201, 0.134, 0.087]],
  Anise: [0, [12.17, 22.144, 0.02, 0.38]],
  Mica: [1, [13.194, 15.195, 0.012, 0.097]],
  Velvet: [2, [21.713, 20.95, 0.621, 0.295]],
  Plover: [3, [28.871, 37.067, 0.108, -0.431]],
};
const seating = {
  Hob: [0, [14.532, 18.306, 0.025, 1.452]],
  Anise: [0, [15.438, 17.771, 0.017, 0.546]],
  Mica: [0, [16.621, 17.776, 0.016, -0.474]],
  Velvet: [0, [15.293, 18.802, 0.419, 1.144]],
  Plover: [0, [17.547, 18.412, 0.024, -1.888]],
};
const evenings = [
  'It’s bright enough to see every leaf. I never saw the point of mist until I tried to draw a tree.',
  'I believe this is the warmest end of the bench. If I get up to try the other end I’ll be conducting a very poor experiment.',
  'I can hear the fruit car from my bed. I used to think I was afraid I’d miss it. Takes a bit of getting used to, being allowed to be late.',
];
const idle = {
  Hob(s, n) {
    if (n === finale)
      return s.cycle >= 2
        ? 'We used to take a cloth down to the cider house. You rang the bell once. People who said they weren’t hungry always knew when to arrive.'
        : evenings[s.cycle];
    if (n >= 31) return 'I’ve packed for the road. Two socks, one buckle and all my good excuses.';
    if (n >= 24)
      return s.cut === 2
        ? 'Plover put the old rope under the bough. My first road had a rule about cutting ropes I didn’t use. I’m glad nobody read the rules.'
        : 'I can tell how much water’s in the pond from here. All through the night I’ve been able to hear the end of the frogs’ sentences.';
    if (n >= 18)
      return s.first.total >= s.first.bet
        ? 'One of the guests took the stalk home. You’ve no idea how very happy I was to see him bring it back with a sail on it.'
        : 'I telephoned my aunt about the shortfall. She said there was a pie in the oven. There’s been a pie in that oven since I was three.';
    if (n >= 12)
      return 'Lots of blossom this year. Last year too. The bees and I used to sit here and make quite extravagant promises.';
    if (n >= 6)
      return 'Time was I could get three different sorts of fruit off the tree by the steps. One of the branches used to belong to the hill across the bay.';
    return 'I miss the water from the top of the hill. The shadier it gets here, the better I remember it.';
  },
  Anise(s, n) {
    if (n === finale)
      return s.marker === 1
        ? 'I sent my brother a cutting of Second Breakfast. He has a good appetite, I doubt the name will trouble him.'
        : 'My brother has sent six suggestions for a name. I’ve kept them well away from your tree.';
    if (n >= 31)
      return bit(s.credit, 3)
        ? 'I almost gave my name away once. That’s how I got this one.'
        : 'It’s quite a long way to go to help somebody prune his trees. I shall be furious if he’s done it wrong.';
    if (n >= 27) return 'We used to be the same height. Then he learned to stand on things.';
    if (n >= 24)
      return bit(s.credit, 1)
        ? 'A little summer house in the reeds. My end of the bargain was carrying the first stick. The tenant has moved it three times.'
        : 'Mica’s crew are remarkably well organised. They’ve dug a lavatory for the shovels.';
    if (n >= 20)
      return s.pest === 2
        ? 'We took our basket of apples. I opened one for the little ones and there were two grubs inside. It was my birthday after all.'
        : 'Your net is very good. It’s also rather a nuisance when a little green thing starts eating my lunch from the other side.';
    if (n >= 12)
      return 'I tried to count one tree’s flowers when I was small. The sun went down. I had to go round tasting them to find out where I’d got to.';
    return s.planted
      ? 'Your little tree is still standing. I checked. I didn’t dig it up to make sure.'
      : 'Do you think you could remember the one under the lime for me? I’m busy remembering the rest.';
  },
  Mica(s, n) {
    if (n === finale)
      return s.cycle === 3
        ? 'I count the cracks in the bottom of the pond every summer. I can still recognise a few of the old ones.'
        : 'I had a letter from the far shore. They’ve got one of our springs. Or we’ve got one of theirs. We shall have to dig a little further.';
    if (n >= 32)
      return count(s.survey) > 1
        ? 'There’s a gorgeous puddle on the other side of the wall. All that water had to go somewhere.'
        : 'People do ask about those other two crossings. I keep telling them we didn’t put either of them to the test.';
    if (n >= 26)
      return bit(s.hollow, 0)
        ? 'That trickle you left over is in excellent voice tonight. One of the frogs can sing two notes at once.'
        : 'I can get down to the bottom of the pond in my good coat. I’d be happier if I couldn’t.';
    if (n >= 24) return 'I have never met an empty hole. Full of air, usually. Or badgers.';
    if (n >= 10)
      return s.dead === 2
        ? 'You’d be surprised how little a family of bees weighs. I was afraid I’d left some of it behind.'
        : 'A dead tree and a busy street. They look awfully alike from my end of the tunnel.';
    if (n >= 8)
      return bit(s.spring, 0)
        ? 'I deliberately took my bath in plain sight today. A surprising number of people have views about a gopher’s elbows.'
        : 'I kept the tub. It’s quite roomy once I’ve removed the pebbles and the other gopher.';
    return 'A good ditch is one where you can see the other end from inside it.';
  },
  Velvet(s, n) {
    if (n === finale)
      return s.bridge
        ? 'I’ve been using the flowering rope for flying lessons. Nobody likes going first. The trick is to put breakfast at the other end.'
        : 'If you look up very early you’ll see how many of us still try to follow the old rope. You could draw it from the ground.';
    if (n >= 27)
      return bit(s.hollow, 2)
        ? 'I woke early enough to see my relief come home. Very fine antennae. I pretended I wasn’t staring.'
        : 'I sleep very well these nights. I’m the only one I know who does.';
    if (n >= 16)
      return 'I see you’ve met the sweet peas. They do a lot of good here and almost all of it by accident.';
    if (n >= 10)
      return s.dead === 2
        ? 'The new neighbours at Red Row are very considerate. They give us one side of every apple.'
        : 'I’ve heard my youngest sharpening her teeth inside the branch. She starts very early.';
    return 'I measure a woodpile from the inside. I wish that were a more common practice.';
  },
  Plover(s, n) {
    if (n === finale)
      return 'Hob sent me a drawing of the view from the spring. It was the back of his own head. He says it’s the first thing he’s seen in that particular spot for years.';
    if (n >= 32)
      return 'There’s a piece of white chalk on every wheel. My first drawing had a driver at the front. Hob rubbed it out.';
    if (n >= 23)
      return s.cut === 1
        ? 'The passenger can sit up straight through the gap. I’ve got a tiny apple in my pocket off the last bit of branch.'
        : 'I put a cushion in the car. It was my good one.';
    if (n >= 13)
      return s.log[12].out === s.log[11].out + 1
        ? 'I had every intention of winning that button back. I’m so pleased you were right it’s embarrassing.'
        : 'I’ve been polishing a button. One of these days there will be a coat.';
    if (n >= 4)
      return 'I timed all three roads. Then I found out how long it takes Hob to get up three steps. Now I’m drawing all three roads again.';
    return 'Try and tell me what I’m thinking. I’ll give you a minute. It’s brakes.';
  },
};
function company(name, s) {
  const kinds = s.spread.filter(Boolean).length;
  if (name === 'Hob')
    return [
      [
        'Hob',
        'I once spent a day having a great deal of trouble with a wheel, so Plover would have time to take her lunch.',
      ],
      ['You', 'Did she notice?'],
      ['Hob', 'She showed me the nut she’d taken out so I could catch my breath.'],
      ['Hob', 'At any rate we had a very nice lunch.'],
    ];
  if (name === 'Mica')
    return [
      [
        'Mica',
        s.cycle === 3
          ? 'Dry as a bone up at the spill today. I’ve lined the cups.'
          : 'The grass has come all the way up between the stones of the new road. Extremely rude of it.',
      ],
      ['You', 'Are you going to pull it up?'],
      ['Mica', 'Are you mad? It took me hours to put it in.'],
    ];
  if (name === 'Plover')
    return [
      [
        'Plover',
        'I have a new bet. I bet you can’t tell from the marks on the road which way a cart has been going.',
      ],
      ['You', 'Up.'],
      ['Plover', 'That’s a very quick answer.'],
      ['You', 'You left it up there.'],
      ['Plover', 'That was going to be my point. It really was.'],
    ];
  if (name === 'Velvet')
    return [
      [
        'Velvet',
        kinds === 4
          ? 'All four on the same cloth. Don’t eat the little purple one, it’s holding the table down.'
          : kinds
            ? 'I make a mark for each sort on the cloth. I’ll keep a little paper place for the ones that didn’t come.'
            : 'We could make a fortune selling the smell of blossom. We’d never have to worry about what came after it.',
      ],
      ['Velvet', 'One place for me, a hundred and forty for my sisters. I’ve brought my own spoons.'],
    ];
  return [
    ['Anise', 'I did go across, in the end. Do you remember me saying I was going to?'],
    ['You', 'Did he show you the trees?'],
    [
      'Anise',
      'He wanted me to guess which was which. I knew every one of them. He’d tied a ribbon the wrong way round every graft.',
    ],
    ['You', 'Did you argue?'],
    ['Anise', 'Both ways. I stayed another week.'],
  ];
}
const calls = {
  Hob: 'I can hear you very well. I’m waiting for the other ear to catch up.',
  Velvet: 'Some of us are using that part of the air.',
  Plover: 'Oh! I felt the hairs on my ears go right up. What do you suppose it would take to make them come down?',
  Anise: 'Did you need me? I can fly a little way ahead and pretend I was there all along.',
  Mica: 'You ought to hear that from inside a tunnel. Comes out sounding like a choir.',
};
export function visitors(k) {
  const { s, n } = k;
  for (const [name, base] of Object.entries(home)) {
    if (k.has(name) || k.has('alone' + name)) continue;
    if ((n < 2 && name === 'Hob') || (n < 1 && name === 'Plover')) continue;
    const [d, at] = s.company
      ? seating[name]
      : name === 'Velvet' && s.dead === 2
        ? [0, [34.169, 13.457, 0.581, 0.843]]
        : base;
    k.actor(name, d, at, () => k.tell(s.company ? company(name, s) : [[name, idle[name](s, n)]]));
    k.contact(name, () => k.tell([[name, calls[name]]]));
  }
}
export function picnic(k) {
  const { s } = k;
  if (!k.season.fruit) return;
  const road = names[s.path - 1] ?? 'the road';
  const ring = () => {
    if (s.company) return k.tell(['The little school bell is still warm from everybody taking it in turns.']);
    s.company = 1;
    s.spread = harvest(s).yield;
    const empty = s.spread.every((n) => !n);
    k.say(
      [
        'The first ring goes as far as the spill. A second ring comes back.',
        ['Plover', 'I left the cart on ' + road + '. I had to run the last bit.'],
        ['Anise', 'I’ve got the cloth. Whose turn is it to ask who’s coming?'],
        ['Hob', 'Too late. I think we’re all here.'],
        empty
          ? 'There isn’t a single apple on the cloth. Hob opens a little tin of biscuits and the whole hill sits down to eat.'
          : 'Every row that bore is here, in its own little dish. There’s an extra saucer at the edge of the cloth.',
      ],
      'catch',
    );
  };
  k.site(
    'picnic',
    0,
    [15.914, 19.601, 0.021],
    'bell',
    s.company ? 'Feel the little bell' : 'Ring the picnic bell',
    ring,
    { yes: !!s.company, radius: 0.71, bank: 0.322 },
  );
  k.contact('picnic', ring);
  if (!s.company) return;
  k.site('cloth', 0, [16, 18.299, 0.023], 'party', null, null, { yield: s.spread });
  k.site(
    'extra',
    0,
    [16.387, 18.811, 0.061],
    'extraPlate',
    s.company === 1 ? 'Smell the extra saucer' : 'Watch the last place',
    () => {
      if (s.company === 2)
        return k.tell(['A few biscuit crumbs. Under the saucer, a tiny paw print in purple juice.']);
      s.company = 2;
      k.say([
        ['You', 'Are we waiting for somebody?'],
        ['Hob', 'Possibly. I missed the early car once. They’d saved me the stalk.'],
        'He breaks his biscuit very precisely in two and puts the larger part on the saucer.',
        ['Hob', 'We can always eat it later. It’s terribly difficult to eat it earlier.'],
      ]);
    },
    { extra: s.company === 2, radius: 0.627 },
  );
}

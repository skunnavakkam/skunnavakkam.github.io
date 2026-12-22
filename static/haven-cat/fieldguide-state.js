// Only authored checkpoint names and bounded observations go in a slot.
// Physical actions, portraits, clock samples and animation curves never do.
export const sites = {
  book: [-5.25, 47],
  pool: [4, 44, 5.8],
  west: [-0.1, 44.2],
  stump: [-17, 44],
  daybed: [-13.18, 45.38, 3.5],
  sail: [-18.2, 42.9],
  gazebo: [-3.4, 12],
  roses: [24.4, 12],
  reed: [25.05, 6.52, 5.2],
  bench: [26.7, 9.6],
  sun: [24.6, 5.9],
  palm: [26, 17.8],
  path: [26.6, 15.7],
  hedge: [16.5, 44.5],
  quiet: [-19.3, 18.2],
  stage: [-21.14, 40.1],
  seats: [-15.5, 40.5],
  beds: [3.4, 47.2],
  rose: [8.45, 43.5],
  linden: [22.84, 3.14],
};
const sections = ['Two dawns', 'The leaf thief', 'An empty bed', 'Last year’s garden', 'A place to leave out'];
export const stages = [];
const check = {};
let act = 0,
  chapter = 0;
function part(name, ...beats) {
  for (const [id, task, area, note] of beats) {
    check[id] = stages.length;
    stages.push({ id, name, task, area, act, chapter, note });
  }
  chapter++;
}
part(
  'The folding bird',
  ['open', 'Meet the illustrator of the Rose Garden', 'book'],
  [
    'visit',
    'Find the visitor to the red flowers around the pool',
    'pool',
    'Pearl’s grandmother drew a bird that could roll up its bill.',
  ],
  ['answer', 'Can I get the bird to answer me?', 'pool', 'He darts away at the sound of running feet.'],
  [
    'bill',
    'Watch him drink without driving him off',
    'west',
    'Sorrel owns a patch of red flowers. He takes a great interest in cats.',
  ],
  [
    'terms',
    'Meet Pearl at the west end of the pool',
    'west',
    'Sorrel’s bill goes in straight and comes out the same way.',
  ],
);
part(
  'A table for one',
  [
    'bet',
    'Leave a paw print by the next flower he’ll visit',
    'pool',
    'Sorrel has three patches of salvia. I can watch as many rounds as I like.',
  ],
  ['settle', 'Will he drink at my flower?', 'pool', 'The paw print is my prediction.'],
  ['interview', 'Catch Sorrel at his lookout on the rim', 'pool'],
  [
    'turn',
    'Keep Sorrel out of Pearl’s patch for one visit',
    'pool',
    'Pearl has picked a flower and told me which one. Sorrel knows which one too.',
  ],
  ['rumour', 'Find out who was here at supper', 'pool'],
);
part(
  'The late sitting',
  [
    'table',
    'Look for the second visitor near the stumps in Rat Park',
    'stump',
    'A bird with a folding bill was seen as the lanterns came on. Sorrel says he was asleep.',
  ],
  [
    'stalk',
    'See what the late visitor leaves behind',
    'sail',
    'Something hovers at the flowers when the light begins to go.',
  ],
  ['dust', 'Follow the trail on the ground under the flower', 'sail'],
  [
    'tongue',
    'See what becomes of that long beak after a drink',
    'sail',
    'The pink dust comes off in tiny scales.',
  ],
);
part(
  'Two in one drawing',
  ['theory', 'Tell Pearl what belongs in the drawing', 'stump', 'The visitor carries a coil under its chin.'],
  [
    'rival',
    'Find a vantage point for two portraits in Rat Park',
    'stump',
    'A drawing of one animal can always be retouched. Pearl wants both in the same sitting.',
  ],
  ['pair', 'Bring both visitors into view at once', 'sail'],
  ['introduction', 'Meet the visitor at the pale flowers', 'sail'],
);
part(
  'The first plate',
  [
    'byline',
    'Choose who signs the picture in the Rose Garden',
    'book',
    'Fennel is a white-lined sphinx moth. She and Sorrel drink side by side.',
  ],
  ['absence', 'Look at the family register under the picture', 'book'],
);
act++;
part(
  'The summer register',
  [
    'ask',
    'Ask Lumen about the missing names',
    'gazebo',
    'In the old register twelve relatives have no date of departure. They never signed out.',
  ],
  [
    'edges',
    'Compare the ragged and round cuts outside Aumann',
    'roses',
    'Lumen’s family used to count children by the leaves they ate.',
  ],
  ['cut', 'Wait for a fresh cut in the rose leaves', 'roses'],
  ['disc', 'Follow the missing piece', 'reed', 'The cutter went off with a green wafer under her belly.'],
);
part(
  'Green coins',
  [
    'reeds',
    'Find the mouth of the reed she chose',
    'reed',
    'There is more than one bundle of dry stems in front of Aumann.',
  ],
  ['wait', 'Be there to see what she does with the leaf', 'reed'],
  ['defend', 'Settle a dispute over the dry stems', 'reed'],
  [
    'leaf',
    'Look for whoever is eating the untidy holes',
    'roses',
    'A leafcutter bee lines a nest with discs. She leaves the ragged edges to someone else.',
  ],
);
part(
  'The mouth at the other end',
  ['sound', 'Find a moving leaf among the evening primroses', 'roses'],
  [
    'face',
    'Which end should I introduce myself to?',
    'roses',
    'The green animal under the primrose wears one orange point.',
  ],
  ['burr', 'Meet Burr without looming over him', 'roses'],
  [
    'track',
    'Follow the second trail to the bench',
    'bench',
    'Burr says he can hear somebody chewing from the far side of the bench.',
  ],
);
part(
  'Black sheep',
  ['dark', 'Study the animal that shares Burr’s table', 'bench'],
  [
    'pairing',
    'Look at both sides of the family resemblance',
    'bench',
    'Burr’s neighbour wears a black coat and carries a yellow horn.',
  ],
  ['choice', 'Where will the black one feed when disturbed?', 'bench'],
  ['feed', 'See whether the diner agrees with me', 'bench'],
  ['sibling', 'Introduce the two of them', 'bench'],
);
part(
  'The best address',
  [
    'ground',
    'Compare the soil under the flowers and the palm',
    'path',
    'One family can come in several colours. The old census counted two families.',
  ],
  ['count', 'Choose a place to watch with Pearl', 'path'],
  ['morning', 'Whose patch will be busiest in the morning?', 'path'],
);
act++;
part(
  'A very good hiding place',
  [
    'empty',
    'Take the morning watch at my chosen patch',
    'watch',
    'Pearl and I each picked a place where we expected to see young animals.',
  ],
  ['tracks', 'Identify the five-toed tracks', 'watch'],
  [
    'other',
    'See what Pearl found at the other patch',
    'other',
    'There are fresh tracks in my patch but no one will show a face.',
  ],
  ['blue', 'Find the owner of the blue throat', 'path'],
);
part(
  'Count the cat',
  [
    'small',
    'Get a good look at the basker’s display',
    'path',
    'Pearl saw a blue belly flash. I saw a tail vanishing under a leaf.',
  ],
  ['large', 'Can I make the same animal vanish on cue?', 'path'],
  [
    'shade',
    'How far away can he tell I’m here?',
    'path',
    'A fence lizard dives for cover when a cat turns up. A rat gets a good view.',
  ],
  ['compare', 'Look again at Pearl’s count', 'path'],
);
part(
  'The long walk',
  ['grounded', 'Follow Burr away from the plant', 'path', 'Burr is too big to live on that leaf any longer.'],
  ['obstacle', 'What’s between Burr and the soft ground?', 'path'],
  ['cross', 'Get Burr past the basking stone', 'path', 'He stops if he sees the lizard or a cat in his way.'],
  ['after', 'Find him at the far end', 'palm'],
);
part(
  'The second crossing',
  [
    'return',
    'Find the black one at the edge of the path',
    'path',
    'Burr called once from the far bank. His sibling answered.',
  ],
  ['detour', 'Watch which way the lizard turns this time', 'path'],
  [
    'second',
    'Make a safe crossing for Burr’s sibling',
    'path',
    'The lizard has learnt something from our last crossing.',
  ],
  ['dig', 'See where the family goes to sleep', 'palm'],
);
part(
  'The empty bed',
  [
    'earth',
    'Investigate the ground, very gently',
    'palm',
    'Two caterpillars went into a bed of loose soil. No one came out.',
  ],
  ['ink', 'See what Pearl writes on the empty line', 'palm'],
  [
    'home',
    'Take the question of the blank line to Lumen',
    'gazebo',
    'The place with the fewest sightings was the safest place to sleep.',
  ],
);
act++;
part(
  'A year underfoot',
  [
    'husk',
    'Look for last year’s shells at the east end of the Rose Garden',
    'hedge',
    'Lumen remembers an empty brown jacket from the previous spring.',
  ],
  ['jacket', 'Compare the shell with the remains in the fenced nook', 'quiet'],
  [
    'seam',
    'Look into the split at the top',
    'quiet',
    'An empty seed pod still had a few seeds inside. This jacket has room for wings.',
  ],
  ['origin', 'What left an empty shell at the daybed?', 'daybed'],
);
part(
  'Open for supper',
  [
    'forecast',
    'Find out what opens near the stage at dusk',
    'stage',
    'Fennel agreed to show us an evening round.',
  ],
  ['promise', 'Take a position by the flower that will open next', 'stage'],
  ['bloom', 'See who comes to the first open flower', 'stage'],
  ['dinner', 'Follow the diner under the sails', 'seats'],
);
part(
  'Three witnesses',
  [
    'first',
    'Look closely at the moth by the hanging chairs',
    'seats',
    'Three cousins say they saw three moths. Pearl needs a separate drawing for each.',
  ],
  ['race', 'Find the moth at the stumps on its next visit', 'stump'],
  ['last', 'Observe the visitor by the stage', 'stage'],
  ['numbers', 'Which visitor did we see twice?', 'seats'],
);
part(
  'The unmarked garden',
  [
    'eggs',
    'Follow Fennel when she has finished eating',
    'stump',
    'Three sightings, two different visitors. A notch in one wing told them apart.',
  ],
  ['trail', 'Follow her along the south fence', 'beds'],
  ['host', 'Find what she left among the lower leaves', 'beds'],
  ['palmprint', 'Compare its leaves with the soil under the hedge', 'beds'],
  ['paper', 'What was scraped off the page?', 'book'],
);
part(
  'An honest omission',
  [
    'quarrel',
    'Hear Lumen’s side of the argument',
    'gazebo',
    'The family knew about the nursery. Someone took a knife to the drawing.',
  ],
  ['word', 'Decide what belongs in a public field guide', 'gazebo'],
  ['deal', 'Make Pearl an offer at the garden book', 'book'],
);
act++;
part(
  'A place to leave out',
  [
    'plot',
    'Pick a nursery for our last observation',
    'plots',
    'Pearl has given up the first line of the census. We’ll watch a single family instead.',
  ],
  ['inspect', 'Inspect my chosen garden', 'plot'],
  ['nearby', 'Find the late caterpillar in this patch', 'plot'],
  ['problem', 'See what’s keeping him here', 'plot'],
);
part(
  'An unexpected guest',
  [
    'fix',
    'Change his chances in this patch',
    'plot',
    'The last diner needs to reach soft ground without crossing an open space.',
  ],
  ['secure', 'Make the passage safe', 'plot'],
  ['late', 'Let him choose his own way across', 'plot'],
  ['skin', 'Look where the old earth is moving', 'plot'],
  ['crack', 'Find the pupa from last season', 'plot', 'A case we passed on the way in has begun to move.'],
);
part(
  'The shape of wings',
  ['wake', 'Witness the old case opening', 'plot'],
  ['hold', 'See what a moth does before it can fly', 'plot'],
  ['room', 'Leave room for the wings to open', 'plot'],
  ['test', 'See where the new moth wants to go', 'plot'],
);
part(
  'First flight',
  [
    'forecastHome',
    'Stand where I expect her to feed first',
    'plot',
    'After a long sleep she wants her first meal.',
  ],
  ['fly', 'Watch her test the evening air', 'plot'],
  ['guest', 'Meet our last guest at the flowers', 'plot'],
  ['family', 'Take our guest to meet Lumen', 'gazebo'],
);
part(
  'The second signature',
  [
    'final',
    'Read the finished drawing at the garden gate',
    'book',
    'The new moth was already asleep here last year. Burr still has a long wait ahead.',
  ],
  ['print', 'Leave my signature beside Pearl’s', 'book'],
  ['end', 'Take one last look at our book', 'book'],
);
export const done = stages.length;
stages.push({
  id: 'done',
  name: 'The second signature',
  act: 4,
  chapter: chapter - 1,
  note: 'The book lies open at the garden gate. Our two signatures sit beneath the first plate.',
});
check.done = done;
export const stepOf = (id) => (typeof id === 'string' && Object.hasOwn(check, id) ? check[id] : -1);
export const status = (state) => stages[state.step] ?? stages[0];
const bounds = {
  seed: 0x7fffffff,
  step: done,
  byline: 3,
  theory: 3,
  defend: 2,
  watch: 2,
  first: 4,
  second: 4,
  word: 3,
  site: 3,
  direction: 2,
  signal: 3,
  flower: 2,
  arrange: 3,
  bark: 5,
  visitor: 3,
  offer: 3,
  guess: 3,
  from: 3,
  proof: 15,
  mistakes: 12,
  firstFlight: 2,
  print: 2,
};
export function readThread(raw) {
  const state = {};
  for (const [k, limit] of Object.entries(bounds)) {
    const value = raw?.[k];
    state[k] = Number.isSafeInteger(value) && value >= 0 && value <= limit ? value : 0;
  }
  return state;
}
const plots = ['rose', 'stump', 'linden'];
export const plotIndex = (state) => Math.max(0, state.site - 1);
export function info(state) {
  const current = status(state),
    { name, area, id } = current;
  const attempt =
    state.guess === 0
      ? {
          settle: 'Try a new paw print at the pool',
          wait: 'Find the bundle she visits',
          feed: 'Which leaf will the diner accept?',
        }[id]
      : null;
  const gardens = {
    fix: [
      'Shelter the broad leaf from the wind',
      'Find an empty reed that will bear the weight',
      'Keep Sorrel off the low flowers',
    ],
    secure: ['Tuck in the leaf from underneath', 'Prop the sagging roof', 'Look for a gap in Sorrel’s new route'],
  };
  const task = attempt ?? gardens[id]?.[plotIndex(state)] ?? current.task;
  const watch = state.watch === 2 ? 'palm' : 'path',
    other = watch === 'path' ? 'palm' : 'path';
  const keys =
    area === 'plots'
      ? plots
      : area === 'plot'
        ? [plots[plotIndex(state)]]
        : area === 'watch'
          ? [watch]
          : area === 'other'
            ? [other]
            : [area];
  const completed = state.step === done,
    notes = [];
  for (let i = state.step; i >= 0 && notes.length < 4; i--) if (stages[i].note) notes.unshift(stages[i].note);
  if (!notes.length) notes.push('A moth at the garden gate has taken up drawing.');
  return {
    title: name,
    progress: completed ? 'The finished guide' : sections[current.act],
    notes,
    tasks: completed
      ? []
      : keys.map((k, i) => {
          const [x, z, search] = sites[k];
          return {
            id: id + (i || ''),
            title:
              area === 'plots'
                ? [
                    'Inspect the rose walk',
                    'Inspect the ground by the stumps',
                    'Inspect the garden outside Aumann',
                  ][i]
                : task,
            at: [x, z],
            search: search || 4.5,
          };
        }),
    complete: completed,
  };
}

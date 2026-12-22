import { anchors, hook, positions, world } from './observatory-plan.js';
// Page headings and public questions only. The evidence is supplied by
// the performances, and retained as it happens in the player's own book.
export const credits = {
  maker: 'Moth and the Sea Gate class',
  story: 'A story told under row C',
  separate: 'Trolley by Moth. Pilot wanted.',
};
const pages = [
  ['porch', 'An empty case', 'Who called the van up here?', 'Oona'],
  ['staff', 'Once for the house', 'Find the projectionist inside Sea Gate', 'Brindle'],
  ['focus', 'A ferry in two pieces', 'Get the two lamps working together', 'pair'],
  ['seats', 'The sixty-first minute', 'Whose account fits row C?', 'large'],
  ['pilot', 'A ticket for the floor', 'Where did the last light go?', 'mirror'],
  ['wing', 'The other operator', 'Follow the thread to the east aisle', 'Oona'],
  ['test', 'The last witness', 'Hear the teacher’s account', 'Kestrel'],
  ['slit', 'Turn the north dome', 'Bring the old sight into the open', 'drum'],
  ['sight', 'A star for finding home', 'Try the transit instrument', 'scope'],
  ['machine', 'When the light goes out', 'Recreate the missing ferry at the orrery', 'orrery'],
  ['return', 'The way back', 'Where will the pilot come out?', 'Kestrel'],
  ['listen', 'A noise like applause', 'Who rang before the crossing?', 'pilot'],
  ['room', 'The late bell', 'Give the house just one reply', 'echo'],
  ['proof', 'What an owl heard', 'Try to run the pilot without the stars', 'light'],
  ['garden', 'The first lesson', 'Tell Kestrel what survived the dark', 'Kestrel'],
  ['follower', 'A pair of small paws', 'Find Oona by the carriage', 'Oona'],
  ['teach', 'Where to leave the light', 'Let Oona see how you work', 'rail'],
  ['cross', 'Across the water', 'See what Oona learnt at the pool', 'Oona'],
  ['matinee', 'A house of three', 'Try your first showing', 'wheel'],
  ['class', 'The missing class', 'Find out who made the ending', 'Kestrel'],
  ['making', 'A mark of your own', 'Draw the pupils a sky', 'slide'],
  ['sound', 'The sound of going home', 'Make the pilot’s song in the sound room', 'pilot'],
  ['moon', 'The hill turns under you', 'Make a return passage at the orrery', 'orrery'],
  ['roomful', 'Where to sit', 'Try the whisper seats with Oona', 'whisper'],
  ['trouble', 'Understudy', 'Put Oona on the hard crossing', 'rail'],
  ['offer', 'The price of a room', 'What will fit in the last van?', 'Brindle'],
  ['choice', 'What goes down the hill', 'Make a place for the next show', 'rack'],
  ['credit', 'Who made the stars?', 'Decide what goes on the door', 'badges'],
  ['finale', 'The Last Showing', 'Give Sea Gate its last full house', 'theatre'],
  ['morning', 'The front of the queue', 'Find them by the van at dawn', 'Oona'],
  ['again', 'First night', 'See what they kept', 'trunk'],
];
export const chapters = pages.map(([id, title, question, target], index) => ({
  id,
  title,
  question,
  target,
  index,
}));
export const ids = Object.fromEntries(chapters.map(({ id, index }) => [id, index]));
export const end = ids.again;
const locations = {
  Brindle: {
    porch: 'foyer',
    focus: 'house',
    test: 'booth',
    machine: 'shop',
    listen: 'booth',
    matinee: 'matinee',
    class: 'booth',
    offer: 'lookout',
    choice: 'shop',
    credit: 'foyer',
    finale: 'matinee',
    morning: 'van',
  },
  Oona: {
    porch: 'porch',
    staff: 'seat',
    pilot: 'wing',
    test: 'shop',
    listen: 'orchestra',
    proof: 'wing',
    garden: 'garden',
    follower: 'booth',
    cross: 'pool',
    matinee: 'matinee',
    class: 'garden',
    making: 'booth',
    sound: 'orchestra',
    moon: 'shop',
    roomful: 'garden',
    trouble: 'booth',
    offer: 'work',
    finale: 'booth',
    morning: 'end',
    again: 'work',
  },
  Kestrel: {
    porch: 'garden',
    slit: 'dome',
    machine: 'shop',
    listen: 'orchestra',
    proof: 'house',
    garden: 'garden',
    cross: 'pool',
    matinee: 'house',
    class: 'garden',
    making: 'booth',
    sound: 'orchestra',
    moon: 'shop',
    roomful: 'garden',
    offer: 'lookout',
    credit: 'house',
    morning: 'end',
    again: 'garden',
  },
};
export const animals = Object.keys(locations);
export function station(s, name) {
  if (!Object.hasOwn(locations, name)) return anchors[name];
  let spot;
  for (const [id, key] of Object.entries(locations[name])) if (s.step >= ids[id]) spot = key;
  if (s.step === end) {
    if (name === 'Oona') spot = s.inherit === 'travelling' ? 'work' : s.inherit === 'museum' ? 'booth' : 'pool';
    if (name === 'Brindle')
      spot = s.inherit === 'travelling' ? 'van' : s.inherit === 'museum' ? 'shop' : 'lookout';
  }
  return positions[name][spot];
}
const sections = [
  [0, 'Up the hill'],
  [6, 'Witnesses'],
  [14, 'The apprentice'],
  [19, 'A new ending'],
  [25, 'Last night'],
  [end, 'Sea Gate'],
];
export function pageInfo(s, notes) {
  const { id, title, question, target } = chapters[s.step];
  const done = s.step === end;
  const tasks = [];
  const add = (name, word, search = 4.1) =>
    tasks.push({ id: name, title: word, at: world(station(s, name)), search });
  if (!done) {
    if (!s.inside)
      tasks.push({ id: 'visit', title: 'Join the hill van at registration', at: hook.slice(0, 2), search: 3.8 });
    else if (id === 'seats') {
      if (!s.upper) add('large', 'What can you see from a seat?');
      if (!s.lower) add('small', 'What did the small ones see?');
    } else if (id === 'proof') {
      add('light', 'Isolate the lights in the theatre', 5.1);
    } else if (id === 'choice') {
      add('rack', 'Visit the packing room', 6.2);
      add('trunk', 'Check the hill van’s other case', 5.1);
      add('pier', 'Look at the old moorings', 4.1);
    } else if (id === 'room') {
      add('pilot', 'Try the sound stops');
      add('echo', 'Listen to the response in row C');
    } else if (id === 'return' && s.promise) add('orrery', 'Turn the clock past the eclipse');
    else if (id === 'trouble' && s.dress) add('Oona', 'Agree who will take the rail');
    else if (id === 'slit' && s.shutter) add('drum', 'Turn the opening to the old bearing');
    else add(target, question);
  }
  const section = sections.filter(([n]) => s.step >= n).at(-1)[1];
  const history = [];
  let here = notes(s.step);
  for (let i = s.step - 1; i >= 0; i--) {
    const lines = notes(i);
    if (lines.length) history.push({ title: chapters[i].title, lines });
  }
  if (!here.length && history.length) here = history[0].lines.slice(-1);
  return { title, tasks, notes: here, history, progress: done ? 'An open house' : section, complete: done };
}

// Carry the earlier choices into each new field exercise.
// For a pursuit, arrive behind the moving character as the exercise starts.
import { stories } from './quiet-story.js';
import { readThread } from './quiet-state.js';

const opens = [
  ['Eigenspace', -14.68, -17.92],
  ['Lecture hall', -15.81, -17.67, { entry: 'school' }],
  ['Orange bench', -12.174, -4.333, { report: 'share' }],
  ['Darwin lawn', -9.91, 3.93, { forecast: 'lawn', door: 'porch' }, 'rat'],
  ['Darwin whiteboard', -13.58, 11.99, { ink: 'blur' }],
  ['Cantor sofa', -23.684, 22.171, {}, 'cat', 0.468],
  ['The stage', -20.93, 38.66],
  ['Hanging chairs', -16.6, 39.82, { runner: 'rat', race: 'street' }],
  ['Bayes dining room', 3.504, 33.723, { snare: 'rail', note: 'copy' }],
  ['Terrace tables', 16.04, 35.91, { kitchen: 'string' }],
  ['Rose Garden', 7.38, 43.49],
  ['South terrace', 14.91, 45.82, { hand: 'sign' }, 'rat'],
  ['Inn path', 25.58, 12.91, { copy: 'private' }],
  ['Aumann entrance', 24.32, 11.13, { teacher: 'rook' }],
  ['Aumann Hall', 17.46, 4.84, { side: 'garden' }, 'rat'],
  ['Beanbags', 6.63, 13.25],
  ['Long whiteboard', 9.04, -0.132, { prediction: 'star', bet: 'gate', second: 'moon' }],
  ['Little lawn', -12.48, 1.05, { trick: 'both' }],
  ['Lecture hall', -14.68, -17.92, { night: 'refuse' }],
  ['Eigenspace lawn', -11.36, -3.04, { scarf: 'red' }],
  ['Darwin Den', -9.39, 10.51, { sacrifice: 'cover' }, 'rat'],
  ['Gazebo stairs', -5.84, 9.64, { passage: 'short' }],
  ['The deck', -8.13, 20.04, { judge: 'cress' }],
  ['Cantor', -17.89, 21.77, { carrier: 'both' }],
  ['Rat Park', -20.33, 38.73, { truth: 'full' }],
  ['Sunroom', -8.41, 35.04, { watch: 'street' }],
  ['Bayes', 6.82, 33.46, { witness: 'red' }],
  ['Terrace', 17.697, 40.09, { favor: 'ask' }],
  ['Gazebo', -3.69, 11.11, { lead: 'slow', rescue: 'lift' }],
  ['Eigenspace', -14.68, -17.92, { writ: 'face' }],
];
const decisions = {};
export const scenes = opens.map(([place, x, z, news, form = 'cat', y = 0], index) => {
  Object.assign(decisions, news);
  const data = readThread({
    index,
    seed: 46,
    decisions,
    clean: 2 ** index - 1,
    habits: {
      cat: Math.round(index * 1.156),
      rat: Math.min(6, Math.round(index * 0.249)),
      meow: Math.floor(index / 4),
      squeak: Math.floor(index / 6),
      changed: Math.floor(index / 3),
    },
  });
  const story = stories[index];
  const items = story.beats[0](data).items;
  const [u, v] = (items.find((item) => item.label) ?? items[0]).at;
  const pose = [x, y, z, Math.atan2(u - x, v - z), form];
  return { title: story.title, place, data, pose, phase: index < 17 ? 5 : index === 17 ? 2 : index < 29 ? 3 : 4 };
});

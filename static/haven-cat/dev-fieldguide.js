// Each new opening keeps the observations and promises from earlier
// plates of one edition. The next observation is still up to the player.
import { stepOf, readThread, status } from './fieldguide-state.js';
import {
  book,
  poolRoses,
  log,
  lumen,
  reeds,
  young,
  verge,
  far,
  bask,
  husk,
  opening,
  chairs,
  evening,
  plot,
  face,
} from './fieldguide-habitat.js';

const garden = plot(1);
const openings = [
  ['open', 'Garden gate', -6.166, 46.431, book, 5],
  ['bet', 'South bank', 4.184, 46.526, poolRoses[1], 5],
  ['table', 'Rat Park', -17.191, 44.578, log, 1, { signal: 3 }],
  ['theory', 'Rat Park', -18.083, 44.865, log, 1, {}, 'rat'],
  ['byline', 'Garden gate', -6.177, 46.878, book, 1, { theory: 3 }],
  ['ask', 'Gazebo', -3.167, 10.819, lumen, 5, { byline: 3 }],
  ['reeds', 'Aumann', 22.223, 4.616, reeds[0], 5],
  ['sound', 'Primroses', 24.09, 12.057, young[0], 5, { defend: 2 }],
  ['dark', 'Bench', 27.985, 9.026, [27.665, 8.93], 5, {}, 'rat'],
  ['ground', 'East path', 25.979, 15.425, verge, 5, { offer: 1 }],
  ['empty', 'Palm', 28.104, 16.942, far, 5, { watch: 2 }],
  ['small', 'Basking stone', 27.297, 16.791, bask, 5, {}, 'rat'],
  ['grounded', 'East path', 25.815, 15.804, verge, 5],
  ['return', 'East path', 25.91, 15.894, verge, 5, { first: 1, direction: 2 }],
  ['earth', 'Palm', 27.754, 17.932, far, 5, { second: 1 }, 'rat'],
  ['husk', 'Rose Garden', 17.029, 44.869, husk, 0],
  ['forecast', 'Stage', -20.65, 40.348, opening[1], 1],
  ['first', 'Hanging chairs', -15.945, 42.868, chairs, 2, { flower: 1 }],
  ['eggs', 'Rat Park', -18.122, 43.618, evening[0], 2, { visitor: 1 }, 'rat'],
  ['quarrel', 'Gazebo', -3.167, 10.819, lumen, 4],
  ['plot', 'Rose walk', 8.437, 44.507, garden.origin, 5, { word: 3 }],
  ['fix', 'Rose walk', 8.795, 43.879, garden.centre, 5, { site: 1 }],
  ['wake', 'Rose walk', 9.147, 43.118, garden.coat, 1, { arrange: 2 }, 'rat'],
  ['forecastHome', 'Rose walk', 9.526, 44.632, garden.centre, 2, {}, 'rat'],
  ['final', 'Garden gate', -5.868, 46.586, book, 4, { firstFlight: 1 }, 'rat'],
];
const recorded = { seed: 17 };
export const scenes = openings.map(([key, place, x, z, target, phase, observations, form = 'cat']) => {
  Object.assign(recorded, observations);
  const data = readThread({ ...recorded, step: stepOf(key) });
  const pose = [x, 0, z, face([x, z], target), form];
  return { title: status(data).name, place, data, pose, phase };
});

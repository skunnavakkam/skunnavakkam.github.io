// Independent points along one route. Prior letters keep the order of
// delivery and the proceeds of earlier wagers. The next apparatus is fresh.
import { history } from './letters-history.js';
import { rounds, readThread } from './letters-state.js';

const parcels = [
  ['Darwin Den', 1, 2, [-12.689, 0, 15.82, -1.5708]],
  ['Cantor Cottage', 1, 3, [-20.8977, 0, 22.6603, -1.5016]],
  ['Eigenspace', 1, 2, [-14.178, 0, -12.1645, -1.1616]],
  ['Darwin Den', 1, 0, [-12.689, 0, 15.82, -1.5708]],
  ['Bayes sunroom', 1, 3, [-5.2511, 0, 30.1268, -1.7453]],
  ['Eigenspace', 1, 0, [-14.92, 0, -18.8672, -2.7316]],
  ['Aumann library', 1, 3, [6.2786, 0, -0.53, 2.7216]],
  ['Eigenspace lobby', 2, 3, [-12.7521, 0, -7.33, -3.1316]],
  ['Rat Park stage', 1, 3, [-23.3901, 0.3, 39.2613, -1.5916]],
  ['Bayes House', 1, 0, [1.8539, 0, 29.149, 1.9416]],
  ['Telegraph gate', 1, 2, [27.528, 0, 6.4161, -2.1216]],
  ['Aumann Hall', 1, 0, [13.8267, 0, 13.6252, -0.6816]],
  ['Fire tables', 1, 2, [19.587, 0, 32.0382, 3.0516]],
  ['Eigenspace gym', 1, 3, [-18.213, 0, -0.5223, -2.3416]],
  ['Darwin Den', 1, 2, [-15.0054, 0, 15.6986, -0.3316]],
  ['Cottage lane', 1, 2, [-9.9103, 0, 19.2012, -1.6016]],
  ['Rat Park', 2, 3, [-21.6998, 0, 46.1649, -2.9886]],
  ['Eigenspace lawn', 2, 3, [-11.692, 0, 1.4744, -1.8716]],
  ['Telegraph gate', 2, 2, [25.7052, 0, 6.9861, 1.7516]],
  ['Cottage lane', 1, 0, [-9.9103, 0, 19.2012, -1.6016]],
  ['Cantor Cottage', 1, 3, [-18.0294, 0, 20.8849, 2.8936]],
  ['Eigenspace', 1, 2, [-14.92, 0, -18.8672, -2.7316]],
  ['Rose garden', 1, 2, [-1.2902, 0, 44.6477, 2.3116]],
  ['Darwin Den', 3, 0, [-12.689, 0, 15.82, -1.5708]],
];
const ids = rounds.flatMap((row) => row.slice(1));
export const scenes = parcels.map(([place, , , [x, y, z, yaw]], i) => {
  const book = {};
  for (let j = 0; j < i; j++) {
    const [, end, wager] = parcels[j];
    book[ids[j]] = { end, wager, truth: wager ? wager - 1 : 0, time: j + 1 };
  }
  const title = history({ [ids[i]]: { end: 1 } })[0].title;
  return {
    title,
    place,
    pose: [x, y, z, yaw, 'cat'],
    phase: i < 7 ? 5 : i < 14 ? 0 : i < 20 ? 1 : 4,
    data: readThread({ version: 1, begun: i > 0, book }),
  };
});

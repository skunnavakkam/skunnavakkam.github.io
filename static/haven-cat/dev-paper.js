// A cold save for each of Penny’s chapters. Local coordinates run from
// the north edge of the sheet toward the ticket booth in the south.
import { ids, beats, end } from './paper-book.js';
import { runway } from './paper-air.js';
import { readThread } from './paper-state.js';
import { X, Z, yaw } from './paper-plan.js';
const bench = [-1.611, 7.537, 0, -1.097, 7.878];
const depot = [-2.137, 12.38, 0.089, -3, 12.526];
const archive = [
  ['penny', 'Waiting room', [-3.39, 17.616, 0, -3.972, 17.402]],
  ['ledger', 'Library', [-8.954, 5.9, 0, -8.539, 6.51], { line: 'bay', trail: ['start', 'west'] }],
  ['bevel', 'Bevel Works', bench],
  ['startBelt', 'Bevel Works', [0.777, 6.494, 0, 1.513, 6.416, 1]],
  ['back', 'Behind the works', [4.477, 6.833, 0, 3.98, 6.535, 1]],
  ['maker', 'Bevel Works', bench],
  ['bench', 'Foundry', [-18.552, -19.178, 0, -18.492, -19.859]],
  [
    'glisten',
    'Foundry',
    [-13.993, -19.472, 0, -13.978, -20.336],
    { line: 'northside', trail: ['north', 'coast'] },
  ],
  ['weigh', 'Pier', [-21.061, -7.134, 0, -21.42, -7.544]],
  ['loft', 'Crane shed', [-16.171, -9.103, 3.152, -15.835, -9.637, 1], { line: 'coast', s: 7.574, lifts: 1 }],
  ['film', 'The Fold', [-4.887, 17.982, 0, -5.483, 17.816]],
  ['button', 'Cinema roof', [-7.099, 14.817, 3.458, -7.684, 14.878]],
  ['ramp', 'The hills', [18.12, -6.554, 0, 18.353, -7.145]],
  ['feel', 'Berkeley Air', [21.275, -13.723, 4.165, 21.756, -13.41]],
  ['clutch', 'Campanile', [8.403, -8.152, 6.42, 7.81, -8.234, 1]],
  ['arch', 'Clock balcony', [7.439, -8.099, 6.42, 6.247, -2.548]],
  ['vent', 'Greek Theatre', [18.379, 9.88, 0, 18.114, 10.352]],
  ['count', 'Depot', depot, { line: 'start', s: 0, trail: [] }],
  ['chart', 'Foundry', [-16.154, -19.279, 0, -16.173, -20.24]],
  ['forkA', 'First turnout', [-4.629, 9.238, 0, -4.47, 8.57], { drums: [0, 1, 0, 0] }],
  ['chalk', 'Type and Ink', [-8.537, -0.743, 0, -8.365, -1.37], { drums: [2, 3, 3, 0] }],
  ['price', 'Foundry', [-17.435, -19.268, 0, -17.492, -20], { drums: [2, 3, 3, 5] }],
  ['post', 'Depot', depot, { rig: 'bag' }],
  ['other', 'Tilden', [4.707, -19.341, 0, 4.711, -19.939], { line: 'copper' }],
  ['reserve', 'Market', [-12.133, -4.093, 0.089, -12, -5]],
  ['windUp', 'Winding Yard', [0.276, 3.376, 0, 0.268, 2.854]],
  ['send', 'Depot', depot, { line: 'start' }],
  ['coins', 'Greek Theatre', [17.267, 9.616, 0, 17.614, 10.106]],
];
const history = { inside: true };
export const scenes = archive.map(([key, place, [x, z, y, u, v, small = 0], updates]) => {
  Object.assign(history, updates);
  const angle = yaw([x, z], [u, v]);
  const data = readThread({ ...history, step: ids[key], perch: [x, z, y, angle, small] });
  return {
    title: beats[data.step].title,
    place,
    data,
    pose: [X + x, y, Z + z, angle, small ? 'rat' : 'cat'],
    phase: 5,
  };
});
export const free = [
  ['tram', 'Drive the tram', 'Night Fair · Depot', [-2.137, 12.38, 0.089, -Math.PI / 2]],
  ['air', 'Fly over Berkeley', 'Night Fair · Hillside', runway],
].map(([id, title, place, [x, z, y, angle]]) => ({
  key: 'places/' + id,
  title,
  place,
  pose: [X + x, y, Z + z, angle, 'cat', 0.18],
  data: readThread({ inside: true, step: end, perch: [x, z, y, angle, 0], lifts: 0 }),
}));

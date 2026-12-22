// Rehearsals only. The normal outing can take a different path through the
// three morning investigations and the islands. No future gifts travel back.
import { EAST, DECK, sand } from './shore-coast.js';
import { marks, slots } from './shore-strip.js';

const pier = {
  met: true,
  away: true,
  hello: true,
  ran: true,
  order: 'appeal',
  shift: 'split',
  job: 'child',
  pudding: true,
  vote: true,
};
const morning = { ...pier, found: true, bet: 'copies', tide: 1 };
const point = { ...morning, tuck: 2, angles: 1 };
const pools = { ...morning, tuck: 4, angles: 7, whale: 3, talks: 2 };
const wash = { ...pools, gilly: 1, forecast: 'two', markings: 5, rubbings: true };
const wharf = { ...wash, tide: 2, gilly: 4, crabs: 5, loose: true, first: 1, reed: 5, hoods: 2, talks: 6 };
const silk = { ...wharf, minnow: 1 };
const dark = { ...silk, minnow: 2, peg: true, aperture: [2, 2, 3] };
const slit = { ...dark, panes: [0, 1, 2, 3, 4, 5, 6] };
const noon = { ...slit, minnow: 4, release: true, gears: 15, talks: 22 };
const ebb = { ...noon, lunch: true, sandwich: 'Gilly', tide: 3 };
const crew = { ...ebb, iris: 1, weekend: 'work' };
const sail = { ...crew, shipWish: 'pal', player: 'Tuck', crew: 1 };
const rock = { ...sail, moored: 1, visit: 2 };
const mill = { ...rock, moored: 2, visit: 6, bottle: 6, reel: [2, 5, 1, 4], inscription: 'best' };
const loft = { ...mill, mill: 3, lift: 5, bags: 7 };
const out = { ...loft, mill: 6, settings: [1, 1, 1, 2], runs: 9, foreman: 'crank' };
const gull = { ...out, moored: 3, visit: 14 };
const post = { ...gull, mail: 1 };
const tin = { ...post, airport: 2, stamps: 1, scene: 4 };
const end = { ...tin, airport: 3, stamps: 3 };
const returned = { ...end, airport: 0, stamps: 7, kite: 1 };
const clock = { ...out, moored: 0, visit: 7 };
const bell = { ...clock, iris: 2, forsake: 'still' };
const water = { ...bell, iris: 3, tray: 3, glass: 4 };
const rest = { ...water, iris: 4, spoilt: 'ask', tide: 4 };
const posed = { ...rest, iris: 5, waved: true };
const negative = Array(slots).fill(null);
for (const [i, [x, z, y, dir]] of marks.entries()) negative[i * (slots - 1)] = [x, y, z, dir, i];
const print = { ...posed, iris: 6, negative };
const sunset = { ...print, iris: 8, tide: 5, caption: 'together' };

function visit(title, place, data, x, z, h = DECK, dir = Math.PI, form = 'cat', pitch = 0.196) {
  return { title, place, data, pose: [EAST + x, h, z, dir, form, pitch], phase: 5 };
}
function beach(title, place, data, x, z, dir, form) {
  return visit(title, place, data, x, z, sand(x, z), dir, form);
}
export const scenes = [
  {
    title: 'The Saturday van',
    place: 'Telegraph · Lighthaven',
    data: {},
    pose: [25.143, 0, 21.684, 1.863, 'cat', 0.152],
    phase: 5,
  },
  visit('First sight of the sea', 'Apricot Pier', pier, 77.994, 7.877),
  visit('A bite of sun', 'Pavilion · Tuck', morning, 80.675, 6.081, DECK, -2.961, 'cat', 0.292),
  visit('Breakfast for a gull', 'Pavilion · The frame', { ...morning, tuck: 1 }, 81.174, 5.613),
  visit('Whale, served whole', 'Whale Point · Kite Hill', point, 44.451, 35.83, 3.623),
  visit(
    'The ferryman’s job',
    'Old Ferry · Far landing',
    { ...point, whale: 1 },
    42.063,
    11.118,
    1.843,
    Math.PI / 2,
  ),
  visit('Lighthouse tea', 'Terminus Tea', { ...point, angles: 3, whale: 3 }, 19.155, 31.388, 2.727),
  visit('The second drawing', 'Rock Pools · Gilly', pools, 26.443, 24.814, 1.838, 2.889, 'cat', 0.39),
  visit('A shell in reserve', 'Rock Pools · Wash house', wash, 25.88, 16.495, 1.838, 0.347, 'rat'),
  visit(
    'The empty house',
    'Rock Pools · Reed screens',
    { ...wash, gilly: 2, loose: true },
    21.868,
    22.535,
    1.838,
    1.916,
    'cat',
    0.518,
  ),
  visit('The great camera', 'Sun Rooms · Minnow', wharf, 130.438, 38.409, DECK + 0.022, -3.118, 'cat', 0.413),
  visit('A parcel of light', 'Sun Rooms · Post slot', silk, 131.863, 30.526, 2.71, Math.PI / 2, 'rat'),
  visit('Projection on silk', 'Sun Rooms · Brass sights', { ...silk, peg: true }, 133.608, 31.461, 2.71, 2.939),
  visit('Seven pieces of glass', 'Red room · Drying rack', dark, 122.644, 31.262, 2.71),
  visit('The longest ferry', 'Red room · Clockwork model', slit, 124.571, 34.71, 2.71, -2.817, 'cat', 0.276),
  visit('The cheese sandwich', 'Tea Garden · Picnic', noon, 88.863, 31.864, DECK, 2.243),
  visit('The morning off', 'The Daymark · Iris', ebb, 10.531, 9.783, 8.037, -1.949, 'cat', 0.412),
  visit('Room for two', 'The Float · Tuck', crew, 60.777, 14.915, 0.598, 2.636, 'cat', 0.312),
  visit('Sunday', 'The Float · Green boat', sail, 60.649, 12.732, 0.598, -1.57),
  visit('A ticket for two', 'Bottle Rock · Little Lantern', rock, 28.328, -17.999, 2.917, 1.471),
  visit('The projection booth', 'Bottle Rock · Feed reel', { ...rock, bottle: 1 }, 25.729, -12.417, 5.53, 1.182),
  visit(
    'A minute of film',
    'Bottle Rock · Four reels',
    { ...rock, bottle: 3 },
    24.279,
    -15.89,
    2.917,
    -2.81,
    'cat',
    0.114,
  ),
  visit('The miller’s letter', 'Salt Mill · Quay', mill, 107.432, -14.784, 2.796, 2.991),
  visit(
    'Weights and measures',
    'Salt Mill · Cargo lift',
    { ...mill, mill: 1 },
    109.174,
    -14.691,
    2.796,
    2.843,
    'cat',
    0.276,
  ),
  visit('Table salt in three winds', 'Salt Mill · Governor', loft, 113.232, -14.329, 2.796, 3.114, 'cat', 0.17),
  visit('A vacancy by the sea', 'Gull’s Tooth · Post office', gull, 144.192, -16.717, 2.279, 1.437),
  visit('The Coronation', 'Gull Post · Balloon', post, 143.76, -18.463, 2.31, -2.876, 'rat', -0.198),
  visit(
    'The understudy',
    'Red Ark · Theatre',
    { ...post, airport: 1 },
    125.116,
    15.419,
    2.492,
    2.951,
    'rat',
    0.324,
  ),
  visit('The last watch', 'Tin Light · Lower landing', tin, 61.722, -22.696, 2.872, 1.604),
  visit('The outward mail', 'Westbound · Telegraph wire', end, 9.623, -3.515, 2.718, 1.482, 'rat'),
  visit('Return to sender', 'Gull’s Tooth · Captain Plover', returned, 144.192, -16.717, 2.279, 1.437),
  visit('The second bell', 'Pavilion · Camera', clock, 77.991, 7.831),
  visit('The returns room', 'Below the pavilion · Gallery', bell, 81.302, 4.817, 1.447, -1.57, 'rat'),
  visit('The next best thing', 'Pavilion · Class picture', water, 77.965, 7.829),
  visit('The long afternoon', 'Apricot Pier · Free time', rest, 79.572, 9.176, DECK, 2.22),
  beach('An inland harbour', 'Whale Beach · Tuck', { ...rest, buddy: 'Tuck', outings: 1 }, 54.611, 29.643, -2.664),
  beach(
    'Bird on six legs',
    'Tea Garden sands · Gilly',
    { ...rest, buddy: 'Gilly', outings: 2 },
    88.829,
    24.938,
    1.281,
  ),
  visit('All the people in the picture', 'Pavilion · Minnow', rest, 75.427, 7.943, DECK, -2.867, 'cat', 0.417),
  visit(
    'The Minute Cup',
    'Daymark Baths · Kite',
    { ...rest, buddy: 'Kite', outings: 8 },
    11.746,
    25.591,
    1.964,
    -2.617,
    'cat',
    0.041,
  ),
  visit('The red handkerchief', 'Pavilion · Signal flag', rest, 77.994, 7.877),
  visit('Seven places', 'Pavilion · End stool', posed, ...marks[0]),
  visit('The class at the sea', 'Pavilion · The print', print, 77.994, 7.877),
  visit('One inch of sea', 'Apricot Walk · Basket', sunset, 76.712, 40.392, DECK + 0.022, 0),
];

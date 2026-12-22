// Each room opens at an actual stopping point in a playthrough. Apply the
// changes in walking order, so earlier rooms never inherit later discoveries.
import { readThread } from './annex-state.js';
import { floors, origin } from './annex-layout.js';
const walk = [
  // Post Office
  [0, 5, -0.866, 0.412, -3.087, { met: true, rooms: 32 }],
  [0, 4, -2.933, 2.486, 1.682, { wager: 3, rooms: 48 }],
  [0, 0, -0.567, -3.849, -0.243, { fern: true, portraits: 1, fernry: 13, rooms: 49 }],
  [0, 1, -2.356, 1.773, 0.171, { image: true, portraits: 3, shutter: 38, rooms: 51 }],
  [0, 6, -0.387, -3.513, -1.321, { sun: true, shortcut: true, iris: 157, rooms: 115 }],
  [0, 2, -2.16, -1.667, -0.218, { post: true, parcel: 61, rooms: 119 }],
  [0, 3, -3.238, -0.18, 0.032, { mercury: true, bottles: [4, 4, 0], rooms: 127 }],
  [0, 7, -3.364, -0.955, -1.518, { linen: true, balance: 27, rooms: 255 }],
  [0, 9, -0.564, -1.928, 1.468, { tare: true, tareBar: 5, rooms: 767 }],
  [0, 8, 2.422, 0.299, -1.595, { relay: true, horn: 3, wires: [4, 6, 5, 1, 3, 2], rooms: 2047 }],
  [0, 10, -2.273, -1.127, 2.252, { safelight: true, portraits: 7, dark: [3, 2, 1] }, 'rat', 0.864],
  [0, 11, -0.021, -0.375, 0.05, { brake: true, stylus: true, live: true, spool: 9, rooms: 4095 }, 'rat', 0],
  // Waterworks
  [1, 5, -3.494, 4.033, -0.117, { descent: true, bet: 1, rooms: 32 }],
  [1, 4, 0.189, -1.516, -1.476, { survey: true, rooms: 48 }, 'rat', 0.419],
  [1, 0, -1.273, -1.897, -0.208, { keel: true, hull: true, tide: 2, rooms: 49 }],
  [1, 1, -3.178, -2.851, -2.204, { dew: true, tiles: [8, 6, 3, 7, 0, 2, 1, 5, 4], rooms: 51 }, 'rat', 1.894],
  [1, 2, -1.355, -0.64, 3.024, { wind: true, vents: 15, rooms: 55 }],
  [1, 3, -3.392, -5.443, 0, { lock: true, hauls: [3, 5, 6, 4, 2, 1, 3, 5, 7, 6, 4, 2, 3, 5, 4], rooms: 63 }],
  [1, 9, 3.051, -2.909, 3.015, { span: true, rooms: 639 }],
  [
    1,
    8,
    4.973,
    0.889,
    0,
    { forecast: true, dye: true, tincture: 34, trial: 3, samples: [127, 0, 0, 0, 0, 0], rooms: 895 },
  ],
  [
    1,
    10,
    3.031,
    1.182,
    1.539,
    {
      under: true,
      portraits: 15,
      caps: [15, 20, 25, 24, 19, 18, 23, 22, 21, 16, 17, 12, 13, 8, 9, 4, 3, 2, 7, 6, 11],
      rooms: 1919,
    },
  ],
  [1, 6, -3.302, -0.026, 1.571, { weave: true, weft: [3, 2, 2, 1, 6, 1] }, 'cat', 0.676],
  [1, 7, -2.56, -0.106, 1.421, { drum: true, goods: 7, rooms: 2047 }],
  [1, 11, -1.442, 0.144, 1.782, { pump: true, chamber: 2, rooms: 4095 }],
  // Printworks
  [2, 5, -0.525, -0.983, -2.945, { charged: true, partial: true, clear: true, landing: true, head: 2, rooms: 32 }],
  [2, 6, -4.405, -3.609, 3.126, { ledger: true, rooms: 96 }],
  [2, 4, -1.212, 1.113, 3.091, { catalogue: true, edges: [2, 3, 0, 2, 3, 7, 5, 1], rooms: 240 }],
  [2, 8, 0.043, 0.013, -0.065, { seed: true, weighings: [521802, 474294, 103714], rooms: 496 }],
  [2, 9, -2.803, -2.945, -1.339, { proof: true, keys: 3, type: [14, 13, 12, 11, 10, 9, 8], rooms: 1008 }],
  [
    2,
    10,
    -4.056,
    3.827,
    0.031,
    {
      chart: true,
      axes: 4095,
      echoes: [
        1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
      ],
      plugs: [
        0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1,
      ],
      rooms: 2032,
    },
    'cat',
    1.529,
  ],
  [2, 0, 4.938, 0.766, 0.947, { binding: true, lace: 8, rooms: 4081 }],
  [
    2,
    1,
    -2.942,
    -1.52,
    -1.674,
    { refuge: true, plates: true, portrait: true, likeness: 3, album: [4, 2, 1, 3], rooms: 4083 },
  ],
  [
    2,
    2,
    -2.876,
    -2.198,
    -3.096,
    { root: true, leaves: 63, hymn: [1, 2, 3, 7, 8, 6, 7, 4, 3, 2, 1, 7, 5, 1], rooms: 4087 },
  ],
  [2, 3, -4.15, 0.487, 3.103, { glass: true, glasses: [1, 0, 1, 1, 2, 1, 2, 1, 0, 2], rooms: 4095 }],
  [2, 7, -3.507, -0.472, -1.559, { seal: true, heat: [7, 4, 3, 2], cool: [7, 5, 2, 2] }, 'cat', 0.498],
  [2, 11, 2.964, -4.061, 3.028, { ferry: true, knots: 8 }],
  // Rain Office
  [
    3,
    5,
    -0.269,
    1.047,
    -0.172,
    {
      witness: true,
      sling: true,
      safe: true,
      saved: true,
      reunion: true,
      settled: true,
      print: true,
      opened: true,
      impressions: 3,
      end: 1,
      ballast: [0, 2, 0],
      rooms: 32,
    },
  ],
  [3, 6, 0, -1.738, -1.578, { bureau: true, forecastRain: 2, rooms: 96 }, 'cat', 0.932],
  [
    3,
    4,
    -0.922,
    0.653,
    3.065,
    { inquiry: true, observed: true, lostRain: true, heldRain: true, observations: [5, 39], rooms: 112 },
    'cat',
    0.514,
  ],
  [3, 0, -2.36, -1.274, -3.129, { spinning: true, kite: true, line: [5, 3, 4, 2, 1, 8, 7, 6], rooms: 113 }],
  [3, 1, 1.448, 4.257, 1.617, { almanac: true, orrery: 2927, rooms: 115 }],
  [
    3,
    2,
    -3.751,
    -0.947,
    3.037,
    {
      sedge: true,
      salt: true,
      plants: [28, 29, 10],
      pruning: [3, 2, 9, 9, 2, 2, 10, 3, 10, 9, 1, 10, 4, 4, 4, 7, 3, 6, 6, 6, 11],
      rooms: 119,
    },
    'cat',
    0.126,
  ],
  [3, 3, -3.539, -3.577, 2.603, { cloud: true, draught: 63, rooms: 127 }],
  [3, 8, -2.217, -1.352, -1.902, { header: true, census: true, outside: true, unlisted: 1, rooms: 511 }],
  [3, 9, 1.446, 0.653, 0.089, { reverse: true, tape: [3, 0, 0, 3, 3, 3, 2, 1], rooms: 1023 }],
  [
    3,
    10,
    2.767,
    -2.16,
    1.584,
    { remote: true, emptyTrial: true, experiment: true, cargo: 3, observations: [427, 11, 5, 39], rooms: 2047 },
    'cat',
    0.118,
  ],
  [3, 7, -2.439, 0.025, 1.743, { brace: true, shunts: 11 }],
  [
    3,
    11,
    -3.429,
    -3.315,
    3.131,
    {
      coupled: true,
      bypass: true,
      verified: true,
      winding: 16,
      pins: 3,
      cargo: 0,
      charge: 1,
      observations: [123, 427, 11, 5, 39],
      rooms: 4095,
    },
  ],
];
function stops() {
  let previous = readThread();
  return walk.map(([floor, i, u, v, yaw, change, form = 'cat', height = 0]) => {
    const seen = previous.seen.slice();
    if (change.rooms != null) seen[floor] = change.rooms;
    const data = readThread({ ...previous, ...change, floor, seen });
    previous = data;
    const [x, z] = origin(floor, i);
    const level = floors[floor];
    return { title: level.rooms[i], place: level.name, data, pose: [x + u, height, z + v, yaw, form], phase: 5 };
  });
}
export const scenes = stops();

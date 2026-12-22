// The actual orchard supplies the ground, camera and safe form transition.
import { readThread, chapters } from './orchard-state.js';
import { survey, districts } from './orchard-land.js';
import { harvest } from './orchard-year.js';
const path = [
  // District, local paws, and the thing to look at.
  [0, 11.58, 38.941, 11.22, 38.35],
  [0, 14.934, 17.197, 14.43, 16.87, 0, 0.047],
  [0, 31.336, 32.599, 31.604, 33.266, 0, 0.113],
  [3, 29.723, 37.712, 29.451, 37.294, 0, 0.083],
  [0, 35.296, 12.239, 35.79, 11.54],
  [0, 9.034, 10.863, 8.624, 10.273],
  [2, 12.787, 33.212, 12.517, 32.599],
  [1, 13.668, 15.954, 13.182, 15.309],
  [1, 30.631, 10.963, 30.031, 10.281],
  [2, 21.794, 22.331, 21.846, 21.62],
  [2, 37.647, 20.16, 37.147, 19.687],
  [3, 42.516, 8.988, 42.529, 8.15],
  [2, 12.862, 34.643, 12.469, 35.267],
  [0, 40.068, 13.47, 39.514, 12.982],
  [0, 35.991, 12.904, 35.934, 12.189],
  [3, 27.781, 35.959, 27.223, 35.413, 0, 0.083],
  [1, 13.893, 38.524, 14.221, 37.824],
  [0, 31.536, 32.645, 31.641, 33.236, 0, 0.113],
  [0, 17.472, 16.858, 16.944, 16.363, 0, 0.047],
  [0, 38.223, 17.099, 38.181, 16.421],
  [3, 29.991, 37.117, 29.756, 36.291, 0, 0.083],
  [3, 29.893, 37.67, 29.514, 37.198, 0, 0.083],
  [3, 28.95, 26.616, 29.086, 25.911],
  [1, 39.655, 19.072, 39.938, 18.378],
  [1, 26.362, 26.198, 25.554, 26.216, 0, 1.421],
  [1, 30.249, 11.21, 30.267, 10.483],
  [2, 12.564, 33.829, 12.026, 33.489],
  [0, 27.998, 31.331, 27.396, 31.069],
  [3, 25.902, 38.366, 25.471, 38.913],
  [2, 39.171, 36.028, 39.433, 35.316],
  [0, 31.821, 32.652, 31.736, 33.062, 0, 0.113],
  [3, 26.965, 37.813, 27.168, 37.134, 0, 0.083],
  [3, 29.226, 38.211, 28.69, 37.814, 0, 0.083],
  [3, 29.286, 37.366, 28.822, 36.851, 0, 0.083],
  [0, 27.923, 31.481, 27.396, 31.069],
  [3, 43.069, 8.993, 43, 8.11],
];
const hills = [0, 1, 2, 3].map(survey);
const marks = [
  0, 0, 4, 3, 3, 1, 3, 2, 150, 31, 2, 0x4134, 5, 0x4c6c, 15, 2, 0, 111, 7, 3, 2, 1, 6, 0, 1, 73, 121, 3, 4, 5, 9,
  7, 2, 1, 1,
];
const results = [
  1, 1, 2, 1, 2, 1, 4, 1, 1, 1, 1, 3, 4, 4, 1, 2, 4, 9, 2, 2, 1, 1, 2, 1, 3, 1, 3, 1, 15, 6, 1, 7, 2, 2, 1,
];
const raw = { version: 1, begun: true, away: true, entries: 15, log: [], step: 0, arrival: 4 };
export const scenes = path.map(([district, x, z, u, v, rat = 0, floor = 0], i) => {
  if (i) raw.log.push({ out: results[i - 1] ?? 1, mark: marks[i - 1] ?? 0, paid: 2 });
  if (i === 6) Object.assign(raw, { seed: 4, planted: 1 });
  if (i === 7) raw.hold = 4;
  if (i === 8) raw.spring = 1;
  if (i === 9) raw.slats = [2, 0, 1, 2];
  if (i === 10) raw.dead = 1;
  if (i === 11) raw.vent = 1;
  if (i === 12)
    Object.assign(raw, { hold: 0, legacy: 3, graft: [4, 0, 0, 0], tubes: 9, winds: [0, 1, 2, 1], strips: 3 });
  if (i === 14) raw.fed = [4, 0, 0, 0];
  if (i === 16) raw.bridge = 2;
  if (i === 18) {
    raw.pledge = 9;
    raw.first = harvest(readThread({ ...raw, step: 17, log: raw.log.slice(0, 17) }));
    raw.fed = [0, 0, 0, 0];
  }
  if (i === 19) raw.means = 1;
  if (i === 20) raw.pest = 2;
  if (i === 21) raw.winch = 1;
  if (i === 23) {
    raw.cut = 2;
    raw.winch = 3;
  }
  if (i === 24) Object.assign(raw, { credit: 2, refuge: 2, legacy: 0, pledge: 0 });
  if (i === 25) Object.assign(raw, { spring: 3 });
  if (i === 26) Object.assign(raw, { slats: [1, 0, 1, 2], mats: 6, thirst: 1, hollow: 1 });
  if (i === 27) Object.assign(raw, { hollow: 7, glass: 121 });
  if (i === 28) Object.assign(raw, { marker: 1, refuge: 3 });
  if (i === 29) Object.assign(raw, { owned: 15, tread: 1, hedge: 1, fence: 2, spring: 7 });
  if (i === 30) {
    raw.pledge = 6;
    raw.last = harvest(readThread({ ...raw, step: 29, log: raw.log.slice(0, 29) }));
  }
  if (i === 31) raw.means = 3;
  if (i === 32) raw.survey = 7;
  if (i === 33) raw.path = 2;
  if (i === 35) raw.cycle = 2;
  const yaw = Math.atan2(u - x, v - z);
  // Keep a small animal visible over the player's shoulder in portrait view.
  const lens = yaw + ([1, 2, 7, 10, 11, 14, 16, 20, 23, 25, 26, 28, 29, 30, 31, 32].includes(i) ? -0.497 : 0.51);
  const perch = [
    x,
    z,
    hills[district].ground(x, z) + floor,
    yaw,
    Math.atan2(-Math.sin(lens), -Math.cos(lens)),
    rat,
  ];
  return {
    title: chapters[i],
    place: districts[district],
    data: readThread({ ...raw, step: i, district, perch }),
    pose: null,
    phase: 5,
  };
});

// Each scene is a complete, independent visit to Sea Gate. The hill's
// own sync restores its saved perch after the player has been reset.
import { chapters, station, ids } from './observatory-book.js';
import { X, Z, bearing, wrap, zone, districts } from './observatory-plan.js';
import { readThread } from './observatory-state.js';
const porch = [0.714, 16.348];
const classSeat = [-14.643, -13.517];
const landing = [13.305, 1.924];
const teacher = [-1.592, -9.004];
const example = [-2.578, -8.85];
const dial = [17.011, -14.256];
const openings = {
  porch,
  staff: [-1.021, 11.039],
  focus: [0, 1.844],
  seats: [2.481, 4.872, 0.452],
  pilot: [6.292, 2.814],
  wing: [4.416, 1.693],
  test: classSeat,
  slit: dial,
  sight: [14.918, -11.131],
  machine: landing,
  return: [15.229, 2.309],
  listen: [-13.969, -0.094],
  room: [-15.468, 2.618],
  proof: [1.757, 0],
  garden: classSeat,
  follower: teacher,
  teach: example,
  cross: [-12.693, 8.471],
  matinee: [-0.593, -5.052],
  class: classSeat,
  making: [2.573, -8.843],
  sound: [-11.536, 2.065],
  moon: landing,
  roomful: [-15.732, -12.998],
  trouble: example,
  offer: [1.312, -16.686],
  choice: [9.772, 2.319],
  credit: [5.785, 9.965],
  finale: [0, -1.91],
  morning: [-4.027, 16.426],
  again: [-14.544, 7.706],
};
const target = { room: 'cloth', proof: 'cross', sound: 'horn', again: 'pier' };
const advances = {
  focus: { account: 'both' },
  seats: { focus: [0, 0] },
  pilot: { upper: true, lower: true },
  wing: { thread: 'rope' },
  sight: { shutter: true, slit: 1 },
  machine: { heading: 0.5726, altitude: 0.7471 },
  return: { gear: [6, 6] },
  listen: { gear: [8, 5], promise: 'west', driver: 'drive' },
  room: { wager: 'different' },
  proof: { brakes: [1, 2, 1, 2], heard: true },
  garden: { experiments: 14 },
  cross: { lessons: [[0, 1, 1]], firstMark: true, lesson: 1 },
  matinee: { pool: 'caught' },
  sound: { drawing: [0, 1, 5, 7, 10] },
  moon: { pattern: [0, 2, 1, 3], heardSong: true, gear: [3, 8] },
  roomful: { gear: [6, 6] },
  trouble: { turns: [2, 2] },
  offer: {
    tutor: 'trust',
    lessons: [
      [0, 1, 1],
      [5, 3, 1],
    ],
    dress: 'caught',
  },
  credit: { inherit: 'terrace', shipping: 4 },
  finale: { credit: 'separate' },
  morning: { showPart: 3, arrival: 'caught' },
};
const progress = { inside: true };
export const scenes = chapters.map(({ title, id, target: main }) => {
  Object.assign(progress, advances[id]);
  const [x, z, y = 0, small = 0] = openings[id];
  const step = ids[id],
    face = id === 'seats' ? Math.PI : bearing([x, z], station({ ...progress, step }, target[id] || main));
  const perch = [X + x, y, Z + z, small, face, wrap(face - Math.PI), 0.187];
  const place = districts[zone([x, z])][0];
  const data = readThread({ ...progress, step, perch });
  return { title, place, data, pose: null, phase: 5 };
});

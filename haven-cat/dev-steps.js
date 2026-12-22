import { X } from './steps-chart.js';
import { chapters, index, readThread } from './steps-state.js';

const ivy = [6.158, 36.71, 3.24, 6.567, 35.879];
const anvil = [-18.241, 14.224, 9.326, -18.817, 13.602];
const study = [-4.796, 33.843, 1.524, -5.328, 33.539, 1];
const P = {
  desk: ['Tram stop', [-12.972, 45.136, 0.143, -13.282, 46.074]],
  awning: ['Garage', [9.806, 39.471, 2.425, 10.621, 39.318], { heard: true }],
  sling: ['Garage', [10.013, 39.514, 2.425, 10.621, 39.318]],
  first: ['Tram stop', [-11.919, 45.162, 0.143, -12.12, 45.979]],
  wash: ['Wash House', [-21.917, 32.815, 3.326, -22.758, 32.459, 1]],
  bolt: ['Wash House', [-21.663, 34.726, 3.395, -21.471, 34.694]],
  cloth: ['Wash House', [-21.461, 33.768, 3.326, -22.078, 34.422]],
  ivy: ['Ivy Cottage', ivy],
  porch: ['Ivy Cottage', [9.433, 36.374, 3.24, 9.394, 35.736, 1]],
  view: ['Grand View', [19.424, 26.268, 6.622, 18.794, 26.023]],
  shade: ['Grand View', [17.136, 26.006, 6.622, 17.349, 26.057]],
  span: ['Red Bridge', [-0.53, 23.707, 6.24, 0.005, 24.476]],
  banks: ['Red Bridge', [-4.716, 24.131, 6.24, -4.215, 23.389]],
  trail: ['Ivy Cottage', ivy],
  cut: ['Sky Hall', [-18.664, 12.078, 9.326, -19.217, 12.719]],
  sweep: ['Stream steps', [2.153, 21.56, 4.5679, 1.805, 22.238]],
  ridge: ['Lantern Bridge', [1.958, 1.546, 12.24, 2.183, 1.937, 1]],
  count: ['Sky Hall', anvil],
  twine: ['Plum Court', [-12.049, 22.372, 6.24, -12.175, 21.52]],
  loft: ['The Starling', [18.859, -0.679, 14.701, 19.211, -1.478]],
  below: ['Blue Shutter', study],
  compact: ['Blue Shutter', study],
  warrant: ['Sky Hall', anvil],
  open: ['Blue Shutter', [-4.33, 34.721, 1.524, -4.263, 35.273]],
  pass: ['Blue Shutter', [-5.086, 34.355, 1.524, -5.667, 34.491]],
  post: ['Blue Shutter', [-4.443, 35.598, 1.524, -3.679, 36.064]],
  daylight: ['Sky Hall', anvil],
  done: ['The Outcrop', [-8.108, 5.47, 12.24, -9.049, 5.827]],
};
export const scenes = chapters.map(([key, title], chapter) => {
  const [place, [x, z, y, u, v, small = 0], extra] = P[key];
  const yaw = Math.atan2(u - x, v - z);
  const pitch = { porch: 0.019, view: 0.117, sweep: 0.247 }[key] ?? 0.226;
  const camera = Math.atan2(Math.sin(yaw - Math.PI), Math.cos(yaw - Math.PI));
  return {
    title,
    place,
    phase: 5,
    data: readThread({
      chapter,
      away: true,
      perch: [X + x, y, z, small, yaw, camera, pitch],
      canvas: true,
      exchange: true,
      lookout: true,
      witness: true,
      retired: true,
      curtain: chapter > index.shade,
      west: chapter > index.ridge,
      east: chapter > index.ridge,
      traces: chapter > index.twine ? 5 : chapter === index.twine ? 1 : 0,
      ...extra,
    }),
    pose: [X + x, y, z, yaw, small ? 'rat' : 'cat', pitch],
  };
});

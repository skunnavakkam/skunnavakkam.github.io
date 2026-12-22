// A berth is [x,z,foot height,heading] on the hill. These are duties, not
// teleports. The path crew walk between them while the player works.
import { index, passenger, holds } from './steps-state.js';
const place = {
  anvil: [-13.282, 46.074, 0.24, 2.613],
  tansy: [-10.92, 46.139, 0.24, -2.948],
  oat: [10.621, 39.318, 2.425, -0.605],
  joey: [9.062, 35.736, 3.24, 0.264],
  tiller: [6.567, 35.879, 3.24, 0.995],
  knox: [18.783, 26.143, 6.622, 0.47],
  dovetail: [-22.758, 32.459, 3.326, 0.894],
  host: [-5.328, 33.539, 1.524, 0.719],
  guest: [-6.745, 32.704, 1.524, 0.247],
  runt: [-4.263, 34.846, 1.524, -0.986],
};
export function duties(s) {
  const c = s.chapter,
    at = (k) => c === index[k],
    from = (k) => c >= index[k],
    west = s.exchange;
  const load = passenger(s);
  const v = { ...place };
  if (from('first')) v.oat = [-12.12, 45.979, 0.24, -1.967];
  if (from('wash')) {
    v.oat = s.lookout ? [-5.333, 24.864, 6.24, 1.824] : [-21.936, 34.857, 3.326, 1.907];
    v.anvil = [-13.071, 45.976, 0.24, 2.11];
  }
  if (from('bolt')) {
    if (!s.lookout && from('cloth')) v.oat = [-19.875, 34.224, 3.326, -1.551];
    v.dovetail = [-22.078, 34.422, 3.326, 1.125];
  }
  if (from('ivy')) {
    v.tansy = [-18.568, 36.578, 3.24, 1.356];
  }
  if (from('view')) {
    v.joey = [6.919, 36.226, 3.24, -1.174];
    v.dovetail = [-11.031, 21.233, 6.24, -1.406];
    v.anvil = [-4.215, 23.389, 6.24, 1.92];
  }
  if (from('span')) {
    v.tansy = [4.356, 24.048, 6.24, -1.751];
    if (!s.lookout) v.oat = [-12.461, 21.819, 6.24, 1.089];
  }
  if (from('trail')) {
    v.dovetail = west ? [10.122, 13.265, 9.326, 0.648] : [-19.2, 11.532, 9.326, 0.297];
    v.anvil = [-18.817, 13.602, 9.326, 0.935];
    v.oat = [-17.217, 13.284, 9.326, -0.625];
    v.knox = west ? [11.093, 11.884, 9.326, -1.474] : [3.547, 23.965, 6.24, -1.369];
    if (!west) v.tansy = [10.432, 14.229, 9.326, 0.716];
  }
  if (from('cut')) {
    v.tiller = west ? [-19.217, 12.719, 9.326, 1.34] : [11.627, 14.094, 9.326, -0.468];
    v.joey = west ? [-19.187, 12.332, 9.326, 1.562] : [12.203, 14.043, 9.326, -0.267];
  }
  if (from('sweep')) {
    v.knox = [11.093, 11.884, 9.326, -1.474];
    v.tansy = [10.432, 14.229, 9.326, 0.716];
    if (at('sweep')) v[load] = [2.236, 22.238, 4.122, -1.609];
  }
  if (!from('below')) {
    v.host = v.guest = v.runt = null;
  }
  if (from('open') && s.witness) v.tansy = [-4.263, 35.273, 1.524, 1.978];
  if (from('pass')) {
    if (s.witness) {
      v.guest = [-20.784, 33.296, 3.326, 0.492];
      v.host = [-21.872, 33.454, 3.326, -0.358];
    } else v.guest = [-12.514, 46.389, 0.24, 2.06];
    v[holds(s)] = s.witness ? [-3.679, 36.064, 1.524, -1.383] : [-7.67, 35.028, 1.524, 1.924];
    v.runt = [-5.667, 34.491, 1.524, 0.918];
  }
  if (from('post')) v.runt = s.witness ? [-21.084, 33.633, 3.326, 1.591] : [-12.938, 46.416, 0.24, 2.972];
  if (from('daylight')) {
    if (s.witness) {
      v.host = [-17.259, 12.386, 9.326, -1.233];
      v.guest = [-17.047, 11.941, 9.326, -0.936];
      v.runt = [-17.889, 12.625, 9.326, -0.145];
      v.tansy = [-18.337, 12.333, 9.326, -0.422];
    } else {
      v.host = [11.436, 12.716, 9.326, 1.213];
      v.guest = [11.126, 12.903, 9.326, 2.685];
      v.runt = [11.629, 13.032, 9.326, 0.416];
      v.tansy = [10.446, 12.637, 9.326, 1.217];
    }
  }
  if (from('done')) {
    v.oat = [-9.049, 5.827, 12.24, 1.519];
    v.anvil = [-9.296, 6.342, 12.24, 0.293];
    v.tansy = s.retired ? [-8.32, 5.708, 12.24, -1.143] : place.tansy;
    if (!s.witness) v.host = [-12.456, 46.087, 0.24, 2.309];
  }
  if (load && s.drop) v[load] = s.drop;
  return v;
}
export const names = {
  anvil: 'Anvil',
  tansy: 'Tansy',
  oat: 'Oat',
  tiller: 'Tiller',
  joey: 'The little one',
  knox: 'Knox',
  dovetail: 'Dovetail',
  host: 'Hush',
  guest: 'Dime',
  runt: 'Doe',
};

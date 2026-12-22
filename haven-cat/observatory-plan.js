// Sea Gate, a fictional observatory on a ridge. Plan coordinates are
// (east, south, height). Altitudes and bearings use the centre of the dome.
export const X = 2100,
  Z = 21,
  width = 50,
  depth = 44;
export const hook = [14.13, 3.026, 0.38];
export const gate = [0, 18.24, 0, Math.PI];
export const tau = 2 * Math.PI;
export const local = (p) => [p.x - X, p.z - Z, p.y];
export const world = ([x, z]) => [X + x, Z + z];
export const bearing = ([x, z], [u, v]) => Math.atan2(u - x, v - z);
export const span = ([x, z], [u, v]) => Math.hypot(x - u, z - v);
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export const districts = {
  house: ['Star theatre', 0, 0, 1],
  foyer: ['Ticket hall', 0, 11.15, 2],
  machine: ['Orrery', 12.62, 0, 2],
  wings: ['Sound room', -12.61, 0, 2],
  meridian: ['North dome', 14.86, -13.459, 2],
  booth: ['Booth', 0, -10.34, 2],
  garden: ['Whisper garden', -14.679, -12.94, 2],
  lookout: ['Sea wall', -1.121, -18.381, 3],
  arrival: ['Hill road', -7.335, 17.92, 3],
  dial: ['Sun court', 15.645, 10.862, 3],
  pool: ['Pool', -14.259, 10.777, 3],
};
export function zone([x, z]) {
  if (Math.abs(x) < 7.78 && Math.abs(z) < 7.78) return 'house';
  if (Math.abs(x) < 7.78 && z >= 7.77 && z < 14.14) return 'foyer';
  if (Math.abs(x) < 5 && z <= -7.77 && z > -12.59) return 'booth';
  if (Math.abs(z) < 5.35 && Math.abs(x) < 17.99) return x < 0 ? 'wings' : 'machine';
  if (z < -5.37 && x > 8.6) return 'meridian';
  if (z < -5.37 && x < -6.62) return 'garden';
  if (z < -5.37) return 'lookout';
  if (z < 15.766 && Math.abs(x) > 7.76) return x > 0 ? 'dial' : 'pool';
  return 'arrival';
}
// Each point marks a tangible control. References to a station have no
// implicit effect on navigation. Objects of interest still have to be found.
export const anchors = {
  van: [-6.035, 17.965, 0.625],
  trunk: [3.07, 11.954, 0.43],
  ticket: [-2.713, 11.115, 0.715],
  programme: [-5.782, 9.352, 0.663],
  badges: [5.782, 9.368, 0.691],
  pair: [0, 1.187, 0.534],
  cross: [1.172, 0, 0.521],
  small: [2.481, 4.876, 0.131],
  large: [2.481, 4.936, 0.566],
  echo: [-2.481, 4.864, 0.535],
  bench: [-4.706, -3.801, 0.544],
  wheel: [-0.593, -5.684, 0.543],
  curtain: [5.628, -3.127, 0.663],
  bell: [-5.622, 3.108, 0.667],
  light: [4.921, 3.135, 0.122],
  mirror: [6.927, 2.813, 0.26],
  rail: [-2.576, -9.478, 0.645],
  slide: [2.543, -9.481, 0.654],
  iris: [0, -11.554, 0.55],
  pilot: [-14.867, -0.096, 0.684],
  horn: [-11.531, 2.741, 0.555],
  cloth: [-15.479, 3.259, 0.497],
  gong: [-15.421, -3.185, 0.542],
  sea: [-11.514, -2.723, 0.622],
  tell: [-9.39, 0.083, 0.667],
  orrery: [13.305, 1.416, 0.637],
  drive: [11.827, 0, 0.622],
  moon: [14.782, 0, 0.622],
  clock: [12.488, -3.186, 0.63],
  voyage: [16.541, -3.764, 0.682],
  lamp: [16.535, 3.688, 0.663],
  rack: [9.773, 2.864, 0.511],
  scope: [14.918, -11.789, 0.703],
  drum: [17.516, -14.215, 0.573],
  pendulum: [12.35, -14.3, 0.713],
  wind: [15.672, 10.773, 0.557],
  pier: [-14.421, 8.245, 0.44],
  tide: [-12.323, 10.548, 0.137],
  mirrorPool: [-14.371, 13.192, 0.441],
  whisper: [-16.423, -12.986, 0.564],
  ear: [-12.639, -12.991, 0.655],
  compass: [-3.348, -17.87, 0.405],
  truss: [4.025, -17.59, 0.556],
  theatre: [0, -1.269, 0.372],
};
// The seats are individual, with a broad aisle, and a second row at a
// different angle. A rat can hear the world below the folding cushions.
export const seats = [];
for (const [z, n, w] of [
  [4.876, 5, 1.08],
  [3.133, 3, 1.29],
  [-3.801, 4, 1.348],
]) {
  for (const side of [-1, 1])
    for (let i = 0; i < n; i++) {
      const x = side * (2.481 + (i - 1) * w);
      if ((z === 4.876 && i === 4) || (z === 3.133 && (i === 2 || i === 0))) continue;
      seats.push([x, z, z < 0 ? 0 : Math.PI]);
    }
}
export const positions = {
  Brindle: {
    foyer: [-1.447, 10.481, 0, 0.4],
    house: [-1.319, 1.59, 0, -0.2],
    booth: [1.336, -9.737, 0, -1.313],
    shop: [11.413, 1.553, 0, -0.681],
    matinee: [0.927, -4.992, 0, -0.416],
    lookout: [1.307, -17.373, 0, -0.739],
    van: [-4.489, 17.155, 0, 2.217],
  },
  Oona: {
    porch: [0.713, 15.667, 0, -0.65],
    seat: [1.958, 4.074, 0, 2.664],
    wing: [4.381, 2.315, 0, -0.689],
    foyer: [-1.447, 10.108, 0, -1.089],
    shop: [12.192, 1.447, 0, -1.02],
    booth: [-1.626, -9.687, 0, 0.886],
    orchestra: [-13.836, 0.628, 0, 1.116],
    pool: [-12.815, 9.177, 0, 0.19],
    garden: [-13.823, -12.235, 0, -1.148],
    matinee: [0.721, -5.933, 0, 0.533],
    end: [-4.685, 16.767, 0, 1.684],
    work: [2.376, 11.538, 0, -1.226],
  },
  Kestrel: {
    garden: [-14.64, -14.194, 0, -0.077],
    dome: [13.219, -12.279, 0, -0.79],
    shop: [15.701, 1.774, 0, -1.3],
    booth: [-2.663, -11.228, 0, 0.34],
    orchestra: [-11.041, -1.082, 0, 1.472],
    pool: [-14.614, 7.154, 0, 0.76],
    house: [-2.341, -2.611, 0, 0.225],
    lookout: [-1.416, -17.335, 0, 1.835],
    end: [-2.818, 16.878, 0, -0.352],
  },
};

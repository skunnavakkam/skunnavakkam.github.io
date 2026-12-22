// The field book remembers a place to stand and a direction, never an
// image in local storage. A view can be drawn again in the evening light.
const { PI, cos, sin, min, hypot, tan, abs } = Math;
export const ratio = 1.74;
export const things = [
  null,
  ['The Daymark', 9, 5.512, 10, 8, 'You can see the skin of an apricot turn into a sail from up there.'],
  [
    'Red Pavilion',
    71.43,
    4.071,
    5.926,
    4.03,
    'A patch of shade all to yourself, with half a mile of sea at the end.',
  ],
  ['Green Pavilion', 84.58, 4.066, 5.926, 4.04, 'Room to get the children back under one roof if it rains.'],
  [
    'The whale',
    43.017,
    3.337,
    20.813,
    3.446,
    'A long animal with a very short temper. We have a witness to the sneeze.',
  ],
  ['The rock gardens', 26.096, 2.113, 21.081, 4.73, 'One pool of clear water, with at least three addresses.'],
  [
    'The shore birds',
    91.676,
    1.597,
    25.812,
    1.841,
    'A letter could get from here to the far end of the bay without ever getting its feet wet.',
  ],
  ['The great camera', 78, 3.158, 6.912, 0.967, 'You can be a spectator with a picture to take away.'],
  [
    'Salt Mill',
    110.876,
    6.078,
    -17.14,
    9.416,
    'Just where the sea gets its salt from. Scientifically very unlikely.',
  ],
  [
    'The Tea Garden',
    94.119,
    4.186,
    35.61,
    5.322,
    'They have china here that fits your paw and follows it round in a circle.',
  ],
  [
    'Bottle Rock',
    26.173,
    4.357,
    -15.922,
    8.281,
    'There’s a dark little theatre round the far side with room for two.',
  ],
  ['Gull’s Tooth', 145.332, 4.141, -17.541, 6.476, 'The post office that goes to sea.'],
  ['A red boat', 51.224, 2.444, 30.74, 2.337, 'A boat with the whole beach under it.'],
  ['The beach huts', 63.279, 3.711, 34.049, 4.515, 'A place to leave your coat until it turns out you wanted it.'],
  [
    'The little harbour',
    53.114,
    1.819,
    25.883,
    2.127,
    'Somebody has gone to great trouble to fit the entire pier into a pail.',
  ],
  ['The lantern', 9.362, 8.512, 10.172, 2.14, 'The light at the very top, where they put it for company.'],
];
export const ways = [
  null,
  [
    'A van',
    77.143,
    3.886,
    44.581,
    3.982,
    'You need the fare and a seat. There were friends who had one without the other.',
  ],
  [
    'The basket',
    76.788,
    2.918,
    41.108,
    0.927,
    'You have to fit. None of us looks especially large until we’re all inside.',
  ],
  [
    'West steps',
    74.578,
    2.194,
    29.915,
    2.264,
    'Someone who couldn’t get down here might like us to run a rope along the side.',
  ],
  [
    'East steps',
    81.379,
    2.095,
    27.711,
    2.138,
    'Imagine getting three kittens and all the lunch down this in the rain.',
  ],
  [
    'The gangway',
    67.106,
    2.184,
    18.49,
    5.061,
    'The slope changes. I forgot the sea would keep going out while you were on the way down.',
  ],
  [
    'Sunday',
    60.384,
    2.079,
    12.789,
    2.523,
    'Not a boat in sight until you ask someone who knows whose turn it is.',
  ],
  [
    'The old ferry',
    43.418,
    2.086,
    16.293,
    4.417,
    'This way used to work. You can still pay for it on some of the maps.',
  ],
  ['Under the pier', 72.307, 1.102, 21.739, 2.066, 'Here there’s a way that goes away when you want it most.'],
  [
    'Apricot gate',
    78,
    4.321,
    35.48,
    4.428,
    'Everybody on one side came through. Anybody counting on the other side?',
  ],
  ['The sea wall', 93.413, 2.246, 28.019, 6.367, 'It’s a short way by the map, almost straight up in person.'],
  [
    'The day boat',
    104.78,
    2.122,
    27.956,
    3.793,
    'You can get out at the wharf if somebody will meet you with the steps.',
  ],
  ['The cart', 91.616, 1.815, 27.141, 1.717, 'It would carry three people or a very large amount of wet sand.'],
  ['The red landing', 39.038, 2.124, 22.104, 2.831, 'Some people come a different way every time.'],
];
export function readDrawing(d) {
  if (!Array.isArray(d) || d.length !== 8 || !Array.from(d).every(Number.isFinite)) return null;
  const [a, b, x, y, z, bearing, pitch, fov] = d;
  if (
    !Number.isInteger(a) ||
    a < 0 ||
    a >= things.length ||
    !Number.isInteger(b) ||
    b < 0 ||
    b >= ways.length ||
    x < 0.01 ||
    x > 156 ||
    z < -32 ||
    z > 48 ||
    y < 0.14 ||
    y > 12 ||
    abs(bearing) > PI + 0.001 ||
    abs(pitch) > 1.39 ||
    fov < 14 ||
    fov > 76
  )
    return null;
  return d.slice();
}
export const readAlbum = (raw) => (Array.isArray(raw) ? raw.slice(0, 6).map(readDrawing).filter(Boolean) : []);
export function pictureOf(pose, open = () => true) {
  const [x, y, z, bearing, pitch, fov] = pose;
  const f = tan((fov * PI) / 360);
  function subject(list) {
    let best = 0,
      id = 0;
    for (let i = 1; i < list.length; i++) {
      const [, u, h, v, span] = list[i];
      const dx = u - x,
        dy = h - y,
        dz = v - z;
      const ahead = -sin(bearing) * dx - cos(bearing) * dz;
      const d = ahead * cos(pitch) - dy * sin(pitch);
      if (d < 0.173) continue;
      const right = (dx * cos(bearing) - dz * sin(bearing)) / (d * f * ratio);
      const high = (dy * cos(pitch) + ahead * sin(pitch)) / (d * f);
      if (abs(right) > 0.891 || abs(high) > 0.923) continue;
      const size = span / (2 * d * f);
      const bias = 1 - 0.421 * hypot(right, high);
      const q = min(1, size) * bias;
      if (q < 0.201 || q < best) continue;
      if (!open(dx, dy, dz, span, i, list === ways)) continue;
      best = q;
      id = i;
    }
    return id;
  }
  return [subject(things), subject(ways), ...pose].map((n) => +n.toFixed(4));
}
export function member(album, d) {
  const next = album.filter((p) => d[0] !== p[0] || d[1] !== p[1]);
  if (next.length >= 6) {
    const a = next.find((p) => p[0]),
      b = next.find((p) => p[1]);
    const i = next.findLastIndex((p) => p !== a && p !== b);
    next.splice(i, 1);
  }
  return [d, ...next];
}
export const pages = (album) => [album.find((d) => d[0]), album.find((d) => d[1])];

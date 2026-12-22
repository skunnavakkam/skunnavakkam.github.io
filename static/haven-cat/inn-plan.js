// Second floor of the inn. This side of the story and these rooms are
// fictional. The laundry opening lines up with the original second window
// in the north wall. All door centres are also used by the paper map.
export const sill = { x: (19.7 * 1.5) / 7, z: -2.5, half: 0.624, deck: 3.8, head: 5.36 };
export const floor = 3.158,
  ceiling = 6.064;
export function boarders(s) {
  return s && (s.episode > 58 || (s.episode === 58 && s.decisions?.linenStop === true));
}
export function inInn(x, y, z) {
  return (
    y >= floor - 0.049 &&
    y <= ceiling + 0.01 &&
    ((x > 0 && x < 19.7 && z > -2.5 && z < 16) || (x > 3.1 && x < 4.956 && z >= -4.67 && z <= -2.5 && y < 4.9))
  );
}
export function roomName(x, z) {
  if (z < 3.6) return x < 6.4 ? 'Linen room' : x < 12.4 ? 'Mending room' : 'Staff kitchen';
  if (z < 6.41) return 'The long landing';
  if (x < 8.15) return z < 10.476 ? 'The nursery' : 'Room 2';
  if (x < 11.5) return 'Lighthouse passage';
  return z < 10.54 ? 'Room 4' : 'Room 0';
}
// axis, constant, start, end, [centre, width, door sign, low passage]
export const partitions = [
  [
    'z',
    3.6,
    0.15,
    19.55,
    [
      [5.195, 1.18, 'Linen'],
      [9.678, 1.2, 'Mending'],
      [15.736, 1.42, 'Kitchen'],
    ],
  ],
  ['x', 6.4, -2.35, 3.6, [[0.258, 0.371, '', true]]],
  ['x', 12.4, -2.35, 3.6, []],
  ['z', 6.41, 0.15, 8.15, [[3.117, 1.48, 'Nursery']]],
  ['z', 6.41, 11.5, 19.55, [[14.072, 1.24, '4']]],
  ['x', 8.15, 6.41, 15.85, [[12.753, 1.138, '2']]],
  ['x', 11.5, 6.41, 15.85, [[12.752, 1.128, '0']]],
  ['z', 10.476, 0.15, 8.15, [[5.525, 1.374, '']]],
  ['z', 10.54, 11.5, 19.55, [[17.004, 0.322, '', true]]],
];
export function divide([axis, c, a, b, gaps], span, door) {
  let start = a;
  for (const [u, w, sign, crawl] of gaps) {
    span(axis, c, start, u - w / 2);
    door?.(axis, c, u, w, sign, crawl);
    start = u + w / 2;
  }
  span(axis, c, start, b);
}
export const roomLabels = [
  ['Linen', 3.5, 0.944, 0, 9],
  ['Mending', 9.486, 0.436, 0, 10],
  ['Kitchen', 15.907, 0.62, 0, 9],
  ['Nursery', 4.126, 8.191, 0, 9],
  ['Room 2', 4.219, 13.173, 0, 11],
  ['Room 4', 15.761, 8.254, 0, 11],
  ['Room 0', 15.627, 13.127, 0, 11],
  ['Inn rooms', 9.825, 5, 1],
  ['Basket', 4.15, -3.926, 2, 13],
];

import { spell } from './chorus-music.js';

export const masks = [3, 6, 12, 7];
export const bits = (mask, n = 4) => Array.from({ length: n }, (_, i) => Number(!!(mask & (1 << i))));
export const soundMask = (mask) =>
  bits(mask)
    .map((on, i) => (on ? i : ''))
    .join('');
export function seats(mask) {
  return masks.reduce((heard, n, i) => (mask & (1 << i) ? heard ^ n : heard), 0);
}
export function critique(line) {
  const alternate = [0, 2, 4, 6].map((i) => line[i]).join('');
  const late = line.slice(4);
  return {
    alternate,
    late,
    complete: new Set(alternate).size === 4 && new Set(late).size === 4,
    apart: [...alternate].every((v, i) => v !== late[i]),
  };
}
export const clips = ['310', '213', '023', '102', '021', '131'];
export function splice(order) {
  const rows = [...order].map((n) => clips[n]);
  let line = rows[0] ?? '';
  for (let i = 1; i < rows.length; i++) {
    if (line.slice(-2) !== rows[i].slice(0, 2)) return { line, jam: i };
    line += rows[i][2];
  }
  return { line, jam: 0 };
}
export const treads = '121301230';
export function weight(index) {
  return index < 3 || index >= 7 ? 'cat' : 'rat';
}
export const catches = (num) => (num < 3 ? 0 : num < 7 ? 3 : 7);
export function stepOn(order, index, animal) {
  if (index !== +treads[order.length] || weight(order.length) !== animal)
    return { slipped: true, order: order.slice(0, catches(order.length)) };
  return { slipped: false, order: order + index };
}

export const firstGlass = [2, 1, 1, 4],
  lastGlass = [1, 4, 3, 0];
export const glassScale = [72, 69, 66, 64, 62];
export function jars(code) {
  const v = Array.from({ length: 4 }, (_, i) => Math.floor(code / 5 ** i) % 5);
  return v.reduce((a, b) => a + b) === 8 ? v : firstGlass.slice();
}
export function pour(code, source, rat) {
  const v = jars(code);
  const delta = rat ? 1 : 2;
  const target = (source + (rat ? 3 : 1)) % 4;
  if (v[source] < delta || v[target] + delta > 4) return null;
  v[source] -= delta;
  v[target] += delta;
  return v.reduce((n, v, i) => n + v * 5 ** i, 0);
}
export function pulse(mask) {
  const pins = bits(mask, 5);
  return pins.map((v, i) => 2 * v + pins[(i + 4) % 5]).join('');
}
export const vibration = '12123';

export const cast = ['Tess', 'Nibs', 'Frida', 'Ozzie'];
export const corners = ['door', 'hearth', 'window', 'sofa'];
// The room runs clockwise. Neighbours share a foot rail. The bird needs
// to see both sets of feet. The bass has to clear the door.
export function objection(order) {
  if (order.length !== 4) return 'There’s still a player standing.';
  const [t, n, f] = [...order].map(Number);
  if (n === 0 || n === 2)
    return 'The bass sticks across the opening. Nibs has to get up every time somebody comes in.';
  if (Math.abs(t - n) !== 2) return 'Tess can’t see the bottom of the bass. The back of the chair is in the way.';
  if ((f + 1) % 4 !== n) return 'The bass is too far from Frida’s right foot. The sound dies in the corner joint.';
  if (f === 0) return 'A draught catches Frida’s mallets. She sets both of them down on the far side of the room.';
  return '';
}

export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const players = ['Tess', 'Nibs', 'Frida'];
export const choices = ['01', '23', '05'];
const list = '250413';
export function takeNight(order, day) {
  if (order.includes(String(day)) || order.length >= 6) return order;
  const draft = order + day;
  return draft + [...list].find((v) => !draft.includes(v));
}
export function allowed(order) {
  if (order.length !== 6) return -2;
  return choices.findIndex((letters, i) => !letters.includes(order[i * 2]));
}

export const ledger = ['023', '312', '120', '203', '132', '210'];
// The long bar under the forks flexes away from the paw. A smaller paw
// fits under the other end. Both moves are their own inverses.
export function flex(mask, i, small) {
  return mask ^ (small ? (1 << (i + 1)) - 1 : 63 & (63 << i));
}
export function pluck(mask) {
  return ledger.map((piece, i) => piece[(mask >> i) & 1 ? 2 : 0]).join('');
}
// Each wheel turns the following wheel two teeth back. The rack engages
// either side, depending on which shape is pushing it.
export const circumference = [5, 7, 8];
export function wheel(code) {
  if (!code) return [1, 2, 3];
  return circumference.map((size, i) => (((code - 1) >> (i * 3)) % 8) % size);
}
export function turn(code, index, rat) {
  const row = wheel(code);
  const move = (i, n) => {
    row[i] = (row[i] + n + circumference[i]) % circumference[i];
  };
  const sign = rat ? -1 : 1;
  move(index, sign);
  move((index + 1) % 3, -2 * sign);
  return row.reduce((n, v, i) => n + (v << (i * 3)), 0) + 1;
}

export function emptyRoom(mask) {
  const [bench, door, reed] = bits(mask, 3);
  const cue = bench && !door;
  const melody = cue && reed;
  return { cue, melody, sound: melody ? '0231' : cue ? '0' : door ? '3' : '' };
}
// Any one variable may be decisive. Only comparisons that changed a
// single part of the arrangement count as controlled demonstrations.
export function evidence(notes) {
  const observed = (i) => !!(notes & (1 << i));
  return [4, 7, 1].map((i) => observed(5) && observed(i));
}

export const wards = ['Outside', 'Ozzie', 'Nibs', 'Tess', 'Frida', 'Guest'];
export function lock(mask) {
  // The outside catch releases everyone. A guest has no permanent room key.
  if (mask & 32) return 0;
  const owners = bits(mask, 5)
    .slice(1)
    .reduce((a, b) => a + b);
  if (mask & 1) return owners === 4 ? 3 : 0;
  return owners === 1 ? 1 : owners === 4 ? 2 : 0;
}

export function composeAnswer(line) {
  const low = line.slice(0, 4),
    high = line.slice(4);
  if (new Set(low).size !== 4 || new Set(high).size !== 4)
    return 'Play all four treads once on each side of the hinge.';
  if (low[3] === high[0]) return 'Frida’s two mallets meet on the hinge. She needs a change of foot there.';
  if ([...low].some((n, i) => high[i] === n)) return 'Two voices land on the same tread across the hinge.';
  if (high[3] !== '0')
    return 'The last string is still pulling upwards. It wants to come home to the lowest tread.';
  return '';
}
export const signature = (phrase) =>
  phrase ? spell(phrase.slice(0, 4)) + '   /   ' + spell(phrase.slice(4)) : '';

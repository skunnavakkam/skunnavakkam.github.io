// A play consists of fields in the real campus. Each field has one open
// question, a set of things present and any number of physical solutions.
export const hook = [-14.33, -18.78, 0.16];
export const room = {
  screen: [-14.5, -17.3],
  aisle: [-14.7, -14.6],
  lobby: [-14, -8.2],
  lawn: [-11.1, -1.4],
  gate: [-8.6, 4.6],
  arch: [-2.2, 7.6],
  gazebo: [-4.3, 12.2],
  deck: [-4.6, 20.8],
  den: [-12.7, 13.7],
  beds: [-17.3, 13.2],
  cantor: [-19.1, 23.1],
  nook: [-21.5, 29.3],
  stage: [-21.9, 40.2],
  park: [-15.1, 40.4],
  nets: [-12.3, 45.3],
  foyer: [5, 16.2],
  aumann: [8.9, 7],
  desk: [16.3, 5.3],
  shelves: [4.5, 1.3],
  path: [12.3, 19.2],
  green: [11.4, 23.1],
  lane: [23.7, 6.5],
  inn: [24, 18.5],
  stair: [8.4, 30.1],
  kitchen: [3.1, 36.1],
  table: [4.8, 32.4],
  sunroom: [-3.8, 34.1],
  terrace: [18.4, 32.2],
  rose: [6.2, 43.4],
  pond: [3.5, 42.4],
  pod: [13.8, 44.4],
};
export const R = 'Rook',
  C = 'Cress',
  P = 'Picket',
  B = 'Button';
export const names = { m: 'Moon', g: 'Gate', l: 'Leaf', s: 'Star' };
export const signs = Object.keys(names);
export const team = { Rook: 'g', Cress: 'm', Picket: 's', Button: 'l' };
export const display = (code) => Array.from(code, (c) => names[c]).join(' · ');
export const reverse = (code) => Array.from(code).reverse().join('');
export const held = (s, n) => !!(s.marks & (1 << n));
export const favorite = (s) => (s.habits.rat > s.habits.cat ? 'rat' : 'cat');
export const noise = (s) => (s.habits.squeak > s.habits.meow ? 'squeak' : 'meow');
export const seed = (s, n, k = 0) => (((s.seed + 79 * (k + 1)) * (7919 + 13 * k)) % 65521) % n;
export const count = (n) => (n ? 1 + count(n & (n - 1)) : 0);

export function chapter(title, note, ...beats) {
  return { title, note, beats };
}
export function field(task, area, ...items) {
  return { task, area, items: items.flat().filter(Boolean) };
}
export function prop(kind, at, label, options = {}) {
  return { kind, at, label, ...options };
}
export function friend(name, at, label, options = {}) {
  return prop('rat', at, label, { name, role: 'friend', crest: team[name], ...options });
}
export function sentry(name, path, options = {}) {
  return friend(name, path[0], null, { role: 'watch', path, ...options });
}
export function escort(name, at, options = {}) {
  return friend(name, at, 'Wait here', { role: 'escort', priority: 0.26, range: 1.13, keep: true, ...options });
}
export function flag(at, crest, label, options = {}) {
  return prop('flag', at, label, { crest, ...options });
}
export function bell(at, label, options = {}) {
  return prop('bell', at, label, { crest: 'g', ...options });
}
export function book(at, label, options = {}) {
  return prop('book', at, label, { crest: 'm', ...options });
}
export function spool(at, label, options = {}) {
  return prop('spool', at, label, { crest: 'l', ...options });
}
export function seal(at, crest, label, options = {}) {
  return prop('seal', at, label, { crest, ...options });
}
export function ribbon(at, crest, label, options = {}) {
  return prop('ribbon', at, label, { crest, ...options });
}
export function post(at, crest, answer, options = {}) {
  return flag(at, crest, 'Raise ' + names[crest], { signal: crest, answer, ...options });
}
export function stakes(places, code, options = {}) {
  return places.map((spot, i) => post(spot, signs[i], code, options));
}
// A wrong or cancelled reply never commits a later action.
export function choose(who, question, ...replies) {
  return { ask: [who, question, replies] };
}
export function reply(label, lines, options = {}) {
  return [label, { lines, ...options }];
}
export function say(who, ...lines) {
  return lines.map((text) => [who, text]);
}
export function report(s, field) {
  const notes = [];
  if (field?.note) notes.push(field.note);
  if (field?.trail && s.marks) {
    const seen = field.trail.stops.filter((stop) => held(s, stop.id)).map((stop) => stop.detail);
    if (seen.length) notes.push(seen.join(' '));
  }
  if (s.answer) notes.push('Flags raised so far • ' + display(s.answer));
  return notes;
}

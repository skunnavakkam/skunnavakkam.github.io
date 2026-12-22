// The completed sleeves, in order, are the only record of progress.
// Never import prompts, arbitrary strings, actor positions or note times.
export const validLoop = (line) =>
  typeof line === 'string' && line.length === 16 && /^[0-3.]+$/.test(line) && /[0-3]/.test(line) ? line : '';
export const chapters = [
  'A little treadle',
  'Counting hands',
  'The starling tax',
  'Two on a String',
  'A groove runs both ways',
  'Shuffle in stocking feet',
  'Half a Floorboard',
  'Glasses of water',
  'Five Empty Glasses',
  'Three invitations',
  'The soft part of a knock',
  'Heel of the Boot',
  'A promise in a coat pocket',
  'Seats with a view',
  'The Swallowtail Reel',
  'Six good evenings',
  'An old key',
  'Her Room in June',
  'Five minutes to the train',
  'Last Local to Berkeley',
  'One more chair',
  'A lock of our own',
  'The answer',
  'After You',
  'Open rehearsal',
];
export const last = chapters.length - 1;
export const journals = [
  'A little treadle',
  'The last dance',
  'Under the room',
  'Six good evenings',
  'Come in',
  'The last guest',
  'Open rehearsal',
];
const bounded = (n, max = 255, otherwise = 0) => (Number.isSafeInteger(n) && n >= 0 && n <= max ? n : otherwise);
const digits = (v, max, n) =>
  typeof v === 'string' && v.length <= n && /^[0-9]*$/.test(v) && [...v].every((x) => +x <= max) ? v : '';
const phrase = (v) => (digits(v, 3, 8).length === 8 ? v : '');
const options = [
  {},
  { mask: 15 },
  { choice: 2 },
  {},
  { order: [5, 6] },
  { order: [3, 9] },
  {},
  { water: 624 },
  {},
  { choice: 3, offer: 3 },
  { mask: 31 },
  {},
  { choice: 3, order: [3, 6] },
  { order: [3, 4] },
  {},
  { order: [5, 6] },
  { mask: 63, order: [3, 6] },
  {},
  { teeth: 4095 },
  {},
  { mask: 7, notes: 255 },
  { mask: 63, choice: 3 },
  {},
  {},
  {},
];
export function scratch(index, raw) {
  const p = {
    seen: bounded(raw?.seen, 65535),
    kept: bounded(raw?.kept, 14),
    slips: bounded(raw?.slips),
  };
  for (const [name, limit] of Object.entries(options[index])) {
    p[name] = Array.isArray(limit) ? digits(raw?.[name], ...limit) : bounded(raw?.[name], limit);
  }
  if (index === 4 && new Set(p.order).size !== p.order.length) p.order = '';
  if (index === 5 && (!'121301230'.startsWith(p.order) || p.order.length === 9)) p.order = '';
  if (index === 13 && new Set(p.order).size !== p.order.length) p.order = '';
  if (index === 15 && (new Set(p.order).size !== p.order.length || p.order.length % 2)) p.order = '';
  return p;
}
export function readThread(raw) {
  const sleeves = [];
  if (Array.isArray(raw?.sleeves))
    for (const item of raw.sleeves.slice(0, last)) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) break;
      sleeves.push({ choice: bounded(item.choice, 15), extra: bounded(item.extra, 127), line: phrase(item.line) });
    }
  const step = sleeves.length;
  return {
    begun: raw?.begun === true || step > 0,
    step,
    sleeves,
    bench: scratch(step, step === raw?.step ? raw.bench : null),
    hidden: step === last ? bounded(raw?.hidden, 2) : 0,
    coda: step === last ? phrase(raw?.coda) : '',
    round: step === last ? validLoop(raw?.round) : '',
  };
}

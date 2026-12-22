import { ids, end } from './observatory-book.js';
import { X, Z } from './observatory-plan.js';
import { stars } from './observatory-motion.js';
const number = (n, lo, hi, fallback = lo) => (Number.isInteger(n) && n >= lo && n <= hi ? n : fallback);
const real = (n, lo, hi, fallback) => (Number.isFinite(n) && n >= lo && n <= hi ? n : fallback);
const of = (v, ...choices) => (choices.includes(v) ? v : choices[0]);
const list = (a, n) => (Array.isArray(a) ? a.slice(0, n) : []);
const pair = (a, defaults, max) => defaults.map((v, i) => number(a?.[i], 0, max, v));
function perch(p) {
  if (!Array.isArray(p) || p.length !== 7 || !Array.from(p).every(Number.isFinite)) return null;
  const [x, y, z, small, facing, yaw, pitch] = p;
  if (
    Math.abs(x - X) > 24 ||
    Math.abs(z - Z) > 21 ||
    y < -0.02 ||
    y > 3.12 ||
    ![0, 1].includes(small) ||
    Math.max(Math.abs(facing), Math.abs(yaw)) > 3.15 ||
    Math.abs(pitch) > 1.29
  )
    return null;
  return p.slice();
}
// Only raw marks made by the player survive between visits. The apprentice
// is fitted afresh and the sky, book and choices are reconstructed locally.
export function readThread(raw = {}) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const step = number(r.step, 0, end);
  const log = [];
  for (const t of list(r.lessons, 6)) {
    if (
      !Array.isArray(t) ||
      t.length !== 3 ||
      number(t[0], 0, 7, -1) === -1 ||
      ![0, 1, 2, 3, 5, 7].includes(t[0]) ||
      log.some((l) => l[0] === t[0]) ||
      !Number.isInteger(t[1]) ||
      Math.abs(t[1]) > 8 ||
      !Number.isInteger(t[2]) ||
      Math.abs(t[2]) > 5
    )
      continue;
    log.push(t.slice());
  }
  const drawing = [];
  for (const n of list(r.drawing, 10)) {
    if (number(n, 0, stars.length - 1, -1) === -1) break;
    const again = drawing.includes(n);
    if ((!again && drawing.length === 9) || (again && (drawing.length < 4 || drawing[0] !== n))) break;
    drawing.push(n);
    if (again) break;
  }
  const pattern = list(r.pattern, 7).filter((v) => Number.isInteger(v) && v >= 0 && v < 4);
  const brakes = pair(r.brakes, [0, 1, 2, 0], 2);
  if (brakes.reduce((a, b) => a + b, 0) % 3) brakes.splice(0, 4, 0, 1, 2, 0);
  return {
    step,
    inside: r.inside === true,
    perch: perch(r.perch),
    account: of(r.account, '', 'high', 'low', 'both'),
    focus: [
      real(r.focus?.[0], -1, 1, step > ids.focus ? 0 : -0.73),
      real(r.focus?.[1], -1, 1, step > ids.focus ? 0 : 0.48),
    ],
    upper: r.upper === true,
    lower: r.lower === true && (step !== ids.seats || r.upper !== true),
    thread: of(r.thread, '', 'rope', 'glass', 'under'),
    shutter: step >= ids.sight || r.shutter === true,
    slit: step >= ids.sight ? 1 : number(r.slit, 0, 11, 10),
    altitude: real(r.altitude, 0.15, 1.25, 0.42),
    heading: real(r.heading, -1.56, 1.56, 0.247),
    gear: step === ids.return ? [6, 6] : pair(r.gear, [11, 2], 11),
    promise: of(r.promise, '', 'east', 'west'),
    driver: of(r.driver, '', 'drive', 'moon'),
    brakes,
    heard: r.heard === true,
    circuit: number(r.circuit, 0, 3, 3),
    experiments: number(r.experiments, 0, 15),
    wager: of(r.wager, '', 'same', 'different', 'neither'),
    lessons: log,
    pool: of(r.pool, '', 'caught', 'missed'),
    firstMark: r.firstMark === true,
    dress: of(r.dress, '', 'caught', 'missed'),
    tutor: of(r.tutor, '', 'self', 'trust', 'pair'),
    drawing,
    pattern,
    turns: pair(r.turns, [0, 3], 4),
    inherit: of(r.inherit, '', 'museum', 'travelling', 'terrace'),
    credit: of(r.credit, '', 'maker', 'story', 'separate'),
    shipping: number(r.shipping, 0, 7),
    lesson: number(r.lesson, 0, 3),
    arrival: of(r.arrival, '', 'caught', 'strayed', 'solo', 'rescued', 'together'),
    showPart: number(r.showPart, 0, 3),
    heardSong: r.heardSong === true,
    ticket: of(r.ticket, '', 'seat', 'crew'),
    visits: number(r.visits, 0, 255),
    curios: number(r.curios, 0, 32767),
    theatre: of(r.theatre, '', 'warm', 'dark'),
  };
}

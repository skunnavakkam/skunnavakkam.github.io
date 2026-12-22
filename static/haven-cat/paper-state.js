// Only the outcomes of actions go into the book. Timetables, dialogue,
// geometry and the coordinates of other characters stay in the game.
import { lines, width, depth } from './paper-plan.js';
import { fixTrip } from './paper-run.js';
import { past } from './paper-drive.js';
import { end, ids } from './paper-book.js';
import { readDrum, timetable, punched } from './paper-program.js';
import { startCogs } from './paper-spring.js';
const number = (x, max, alt = 0) => (Number.isSafeInteger(x) && x >= 0 && x <= max ? x : alt);
function perch(p) {
  if (!Array.isArray(p) || p.length !== 5 || !Array.from(p).every(Number.isFinite)) return null;
  const [x, z, y, yaw, rat] = p;
  if (
    Math.abs(x) > width / 2 ||
    Math.abs(z) > depth / 2 ||
    y < 0 ||
    y > 19 ||
    Math.abs(yaw) > Math.PI + 0.001 ||
    ![0, 1].includes(rat)
  )
    return null;
  return p.slice();
}
export function readThread(raw) {
  const step = number(raw?.step, end);
  const stationed = step <= ids.board || (step >= ids.choose && step <= ids.send) || step === ids.endRun;
  const line = !stationed && typeof raw?.line === 'string' && Object.hasOwn(lines, raw.line) ? raw.line : 'start';
  const checkLimit =
    step === ids.coast ? 3 : step === ids.forks || step === ids.measure ? 2 : step === ids.windUp ? 1 : 0;
  const choose = (v, options) => (options.includes(v) ? v : options[0]);
  const triple = (v) =>
    Array.isArray(v) && v.length === 3 && Array.from(v).every((x) => Number.isInteger(x) && x >= 0 && x < 7);
  const cogs =
    step > ids.shoes ? [0, 0, 0] : step === ids.shoes && triple(raw?.cogs) ? raw.cogs.slice() : startCogs.slice();
  const wager = choose(raw?.wager, ['market', 'hall']),
    rig = choose(raw?.rig, ['sail', 'bag']);
  const live = step >= ids.paperRun;
  let drums = readDrum(raw?.drums, live);
  if (step > ids.testStrip && !timetable({ drums, wager, rig }).ready) drums = punched({ wager, rig });
  return fixTrip({
    inside: raw?.inside === true,
    step,
    checks: number(raw?.checks, checkLimit),
    perch: perch(raw?.perch),
    word: choose(raw?.word, ['open', 'quiet']),
    wager,
    rig,
    drums,
    cogs,
    paperWing: number(raw?.paperWing, 3, 1),
    notch: number(raw?.notch, 2, 1),
    nudge: raw?.nudge === true,
    folds: number(raw?.folds, 7, 2),
    vane: step > ids.vanes ? 2 : number(raw?.vane, 7, 4),
    lifts: number(raw?.lifts, 31),
    bridge: step > ids.latch,
    forks: number(raw?.forks, 15, 8),
    front: raw?.front !== false,
    cheers: step >= ids.tour ? number(raw?.cheers, 15) : 0,
    sent: raw?.sent === true,
    visit: number(raw?.visit, 11),
    rider: choose(raw?.rider, [null, 'cat', 'rat']),
    line,
    trail: past(line, raw?.trail),
    s: !stationed && Number.isFinite(raw?.s) && raw.s >= 0 && raw.s <= lines[line].length ? raw.s : 0,
  });
}

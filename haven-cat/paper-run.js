// Each circuit calls at a different corner, one of the two gardens,
// and finally the Depot. Progress lives in track coordinates. The car
// can be left to run in an empty street, or walked on while it moves.
import { lines, inside, locate } from './paper-plan.js';
import { advance, past, ahead } from './paper-drive.js';
import { timetable } from './paper-program.js';
import { end, ids } from './paper-book.js';

export function nextStop(sheet, visit) {
  const row = sheet.rides[Math.floor(visit / 3)];
  return [row.corner, row.garden, 'depot'][visit % 3];
}
export function fixTrip(s) {
  if (s.step === ids.tour) s.sent = true;
  if (!s.sent || ![ids.tour, ids.rehearse, end].includes(s.step)) {
    s.sent = false;
    s.visit = 0;
    s.rider = null;
    return s;
  }
  if (s.step === ids.rehearse) {
    s.visit = 0;
    s.rider = null;
  }
  const sheet = timetable(s);
  const journey = sheet.rides[Math.floor(s.visit / 3)];
  const { path } = journey;
  s.forks = journey.mask;
  const after = s.visit % 3 ? nextStop(sheet, s.visit - 1) : 'depot';
  const from = path.findIndex((edge) => lines[edge].from === after);
  const until = path.findIndex((edge) => lines[edge].to === nextStop(sheet, s.visit));
  if (!path.slice(from, until + 1).includes(s.line)) {
    s.line = path[from];
    s.s = 0;
  }
  s.trail = past(s.line, s.trail);
  return s;
}
const clear = (pos, place) => {
  const [u, v] = inside(pos, place);
  const d = Math.max(0, Math.abs(v) - 0.797);
  return u * u + d * d;
};
// An animal on the rails holds the empty car at a stand. Walking off
// the line releases it. Someone already on the roof moves with it.
export function blocked(state, pos, place, delta, radius) {
  if (pos[2] >= 0.922) return false;
  const before = clear(pos, place);
  if (before > 1.226) return false;
  const copy = { line: state.line, s: state.s, forks: state.forks, trail: [] };
  advance(copy, delta);
  const next = clear(pos, locate(copy.line, copy.s));
  return next < before && next < (0.542 + radius) ** 2;
}
export function automaticStep(state, target, speed, dt, throttle = 0) {
  const remaining = ahead(state, (id) => id === target, 512)?.distance ?? 0;
  const rate = 4.413 + Math.max(0, throttle) * 1.733 + Math.min(0, throttle) * 2.311;
  const limit = Math.min(rate, Math.sqrt(10.97 * remaining));
  const next = Math.min(limit, speed + dt * 3.863);
  const dv = (speed + next) * 0.5 * dt;
  const last = remaining - dv < 0.003;
  return { velocity: last ? 0 : next, distance: last ? remaining + 0.000001 : dv, last };
}

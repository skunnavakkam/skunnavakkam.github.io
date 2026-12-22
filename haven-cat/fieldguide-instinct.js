// A small continuous model of a crossing. Positions, distance from the
// moving animal, shelter, and the last place the lizard saw danger decide
// the outcome. No hidden rolls or fixed script for the two crossings.
import { smooth, unit, bask, cover, far, verge, arc, shift, range, max, min, sin } from './fieldguide-habitat.js';

const lane = [26.44, 27.4],
  floor = 0.014;
export const gravel = [26.92, 16.724, 0.015];
export const spare = [26.041, 16.481, 0.023];
export const bank = (i) => [25.96 + 0.48 * i, gravel[1], floor];
export const indexOfBark = (state) => (state.bark ? state.bark - 1 : 2);
export const side = (state, second) => ((state.seed >> 1) & 1) ^ Number(second);
export const shelterIndex = (state, second) => 1 + 2 * side(state, second);
export function crossingSpot(index, t) {
  // A hornworm takes one of two routes round the warm stone. Both have
  // a short stretch with no leaves, and cross the same shallow groove.
  const x = lane[index],
    f = unit(t);
  const path = [
    shift(verge, -0.104 + 0.273 * index, 0.097, 0.013),
    [x, 15.927, floor],
    [x, 16.45, floor],
    [x, 16.974, floor],
    [x * 0.82 + far[0] * 0.18, 17.19, floor],
    shift(far, -0.198 + 0.195 * index, -0.13, 0.019),
  ];
  const lengths = [0, 0.186, 0.355, 0.588, 0.708, 1];
  const k = Math.max(0, lengths.findIndex((v) => v >= f) - 1);
  return arc(path[k], path[k + 1], (f - lengths[k]) / (lengths[k + 1] - lengths[k]), 0, 0.016);
}
export function shelterBetween(pos, b) {
  return Math.abs(pos[0] - b[0]) < 0.145 && Math.abs(pos[1] - b[1]) < 0.244;
}
export function nerves(p, cat, call, prior = 0, remembered = 0) {
  const d = range(p, bask),
    familiar = prior === 1 || prior === 3;
  const meets = remembered === 0 || remembered === Number(p[0] >= bask[0]) + 1;
  const seen = cat && d < (familiar && meets ? 0.747 : 1.754);
  const ring = call && range(call.p, bask);
  const song = cat && call?.cat && ring < 4.57 && call.age < (familiar && meets ? 1.19 : 4.41);
  const echo = !cat && !call?.cat && ring > 0.48 && ring < 2.66 && call.age < (prior === 4 ? 1.66 : 4.761);
  return { seen, song: !!song, echo: !!echo, alarms: !!song || seen };
}
export function crossingFrame(sim, state, body, dt, second = false) {
  const { p, cat, call, noise } = body,
    index = side(state, second);
  const alert = nerves(p, cat, call, second ? state.first : 0, state.direction);
  const shelter = indexOfBark(state) === shelterIndex(state, second) && !body.pushing;
  const covered = shelter && (!second || state.first !== 2);
  const before = sim.walk ?? 0;
  const from = crossingSpot(index, before),
    ahead = crossingSpot(index, before + 0.093);
  const under = covered && shelterBetween(from, bank(indexOfBark(state)));
  const paw =
    cat && (range(p, ahead) < 0.62 || range(p, from) < 0.578 || (noise > 0.613 && range(p, from) < 1.274));
  const crowd = !cat && range(p, from) < 0.146;
  const caller = alert.echo && range(body.call.p, from) > 0.71;
  const available = alert.alarms || caller;
  const drift = range(p, gravel) > 4.215;
  const stay = (paw || crowd) && !under;
  const left = before > 0.704;
  const opening = second && state.first === 2 ? 0.598 : 0.332;
  const risk = !left && before > opening && (!covered || (second && state.first === 2 && before > 0.598));
  const exposure = risk && !available;
  let tactic = 0;
  if (!left && before > 0.331) {
    if (covered) tactic = 2;
    else if (alert.seen) tactic = 1;
    else if (alert.song) tactic = 3;
    else if (caller) tactic = 4;
    if (tactic) {
      sim.success = tactic;
      sim.direction = p[0] >= bask[0] ? 2 : 1;
    }
  }
  let failed = false;
  if (sim.retreat) {
    sim.walk = max(0, before - dt * 0.431);
    if (sim.walk === 0) {
      sim.retreat = false;
      sim.alert = 0;
      sim.rest = 1.451;
      sim.success = 0;
    }
  } else if (!drift) {
    sim.rest = max(0, (sim.rest || 0) - dt);
    sim.alert = exposure ? (sim.alert || 0) + dt : max(0, (sim.alert || 0) - dt * 2.598);
    if (sim.alert > 1.831) {
      failed = true;
      sim.retreat = true;
    }
    const hesitate = exposure && before > opening + 0.063;
    const advance = !(stay || hesitate || sim.retreat || sim.rest > 0);
    const cadence = 0.069 + 0.012 * sin((sim.pulse ?? 0) * 3.161);
    sim.walk = min(1, before + (advance ? dt * cadence : 0));
    sim.pulse = (sim.pulse || 0) + dt;
  } else sim.walk = before;
  const at = crossingSpot(index, sim.walk);
  const point = crossingSpot(index, sim.walk < 0.999 ? sim.walk + 0.037 : sim.walk - 0.044);
  const threshold = sim.alert || 0;
  const threat = arc(bask, from, 0.66 * smooth(threshold / 1.333));
  const coverSpot = range(p, spare) > range(p, cover) ? spare : cover;
  const ignore = second && state.first === 2 && !left;
  const watching = ignore ? [lane[index] + (index ? 0.28 : -0.27), 17.118, floor] : bask;
  const toward = alert.alarms ? coverSpot : caller ? arc(bask, call.p, 0.468) : threshold > 0 ? threat : watching;
  return {
    at,
    point,
    toward,
    tactic: sim.success || 0,
    direction: sim.direction || 0,
    under,
    covered,
    failed,
    stay,
    walk: sim.walk,
    retreat: !!sim.retreat,
    halt: sim.walk === before,
    ready: sim.walk === 1,
    interested: caller,
    dive: alert.alarms,
    alarmed: threshold > 0.37,
  };
}
// Segment with the median height of a low, irregular stone slab.
export function footing(p) {
  const x = (p[0] - bask[0]) / 0.33,
    z = (p[1] - bask[1]) / 0.284;
  const f = Math.hypot(x, z);
  return 0.013 + 0.059 * (1 - smooth((f - 0.71) * 3.4));
}

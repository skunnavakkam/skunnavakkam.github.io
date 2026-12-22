// Path decisions belong to the ironwork. Neither a driver nor a clockwork
// car can turn anywhere except a real switch, even during a reverse move.
import { lines, follow, points, stops, switches } from './paper-plan.js';

const incoming = {};
for (const { key, to } of Object.values(lines)) (incoming[to] ??= []).push(key);
export function past(line, raw) {
  if (!Array.isArray(raw)) return [];
  const chain = [];
  let next = line;
  for (let i = raw.length - 1; i >= 0 && chain.length < 36; i--) {
    const edge = raw[i];
    if (typeof edge !== 'string' || !Object.hasOwn(lines, edge) || lines[edge].to !== lines[next].from) break;
    chain.unshift(edge);
    next = edge;
  }
  return chain;
}
export function lean(state, id, right) {
  const k = points.indexOf(id);
  if (k < 0) return;
  const before = state.forks;
  state.forks = right ? before | (1 << k) : before & ~(1 << k);
  return state.forks !== before;
}
export function ahead(s, test, limit) {
  let edge = lines[s.line],
    distance = edge.length - s.s;
  for (let i = 0; i < 20 && distance <= limit; i++) {
    if (test(edge.to)) return { id: edge.to, distance };
    edge = lines[follow(edge.to, s.forks)];
    distance += edge.length;
  }
  return null;
}
export function fork(s, limit = 9.66) {
  return ahead(s, (id) => !!switches[id], limit);
}
export function platform(s, limit = 1.36) {
  const line = lines[s.line];
  if (s.s <= limit && stops[line.from]) return { id: line.from, distance: -s.s };
  return ahead(s, (id) => !!stops[id], limit);
}
export function advance(s, metres, meet = null) {
  if (!Number.isFinite(metres) || Math.abs(metres) > 512) return;
  let left = s.s + metres;
  for (let i = 0; i < 90; i++) {
    const edge = lines[s.line];
    if (left >= edge.length) {
      left -= edge.length;
      const id = edge.to,
        chosen = follow(id, s.forks);
      s.trail.push(edge.key);
      if (s.trail.length > 36) s.trail.shift();
      s.line = chosen;
      s.s = 0;
      if (meet?.(id, 1, chosen)) return;
    } else if (left < 0) {
      const id = edge.from,
        chosen = s.trail.pop() || incoming[id][0];
      left += lines[chosen].length;
      s.line = chosen;
      s.s = lines[chosen].length;
      if (meet?.(id, -1, edge.key)) return;
    } else {
      s.s = left;
      return;
    }
  }
}

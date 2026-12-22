// This route has its own Friday. A gust can end a crossing, but walking
// back to campus or closing the browser never advances the weather.
import { X } from './steps-chart.js';
export const chapters = [
  ['desk', 'The Last Stop'],
  ['awning', 'A voice in the rain'],
  ['sling', 'No hands'],
  ['first', 'A job for Oat'],
  ['wash', 'Through the linen chute'],
  ['bolt', 'An extra pair of paws'],
  ['cloth', 'One good strip'],
  ['ivy', 'The fifth passenger'],
  ['porch', 'Following a stranger'],
  ['view', 'A bird on foot'],
  ['shade', 'The other pigeon'],
  ['span', 'The limit of a bridge'],
  ['banks', 'Two dry rooms'],
  ['trail', 'Walk with me'],
  ['cut', 'Second crest'],
  ['sweep', 'Against the current'],
  ['ridge', 'The long way round'],
  ['count', 'Ten out, ten in'],
  ['twine', 'Somebody mended it'],
  ['loft', 'The night shift'],
  ['below', 'Behind the steps'],
  ['compact', 'No forwarding address'],
  ['warrant', 'An empty line'],
  ['open', 'Either end of the rope'],
  ['pass', 'Folded in half'],
  ['post', 'Who takes the last one?'],
  ['daylight', 'The thirteenth mark'],
  ['done', 'A public path'],
];
export const index = Object.fromEntries(chapters.map(([id], j) => [id, j]));
export const act = (s) => chapters[s.chapter][0];
export const cast = ['anvil', 'oat', 'tansy', 'tiller', 'joey', 'knox', 'dovetail', 'host', 'guest', 'runt'];
const inRange = (n, a, b) => Number.isFinite(n) && n >= a && n <= b;
const integer = (n, b) => (Number.isInteger(n) && inRange(n, 0, b) ? n : 0);
function point(a) {
  if (
    !Array.isArray(a) ||
    a.length !== 4 ||
    !inRange(a[0], -27, 27) ||
    !inRange(a[1], -4, 47.5) ||
    !inRange(a[2], 0, 19) ||
    !inRange(a[3], -3.15, 3.15)
  )
    return null;
  return a.slice();
}
function perch(a) {
  if (!Array.isArray(a) || a.length !== 7 || !a.every(Number.isFinite)) return null;
  if (!inRange(a[0] - X, -27, 27) || !inRange(a[1], 0.08, 23) || !inRange(a[2], -4, 47.5)) return null;
  if ((a[3] !== 0 && a[3] !== 1) || Math.abs(a[4]) > 3.15 || Math.abs(a[5]) > 3.15 || Math.abs(a[6]) > 1.29)
    return null;
  return a.slice();
}
export function readThread(raw) {
  const chapter = integer(raw?.chapter, index.done);
  const past = (k) => chapter > index[k],
    at = (k) => chapter === index[k];
  const yes = (k) => raw?.[k] === true;
  const spar = past('ridge') && !yes('canvas') && yes('spar');
  const completeGates = past('ridge') && !spar;
  // The second release ends this chapter. A partial or corrupt record
  // must never load the crossing with both catches already released.
  const east = completeGates || (chapter >= index.ridge && yes('east'));
  const west = completeGates || (chapter >= index.ridge && yes('west') && (!east || past('ridge')));
  const body = {
    chapter,
    away: yes('away'),
    perch: perch(raw?.perch),
    // Durable decisions and the resulting changes to the paths.
    lookout: past('first') && yes('lookout'),
    canvas: past('cloth') && yes('canvas'),
    exchange: past('banks') && yes('exchange'),
    witness: past('compact') && yes('witness'),
    wash: past('bolt'),
    broken: past('cut'),
    west,
    east,
    spar,
    valley: past('open') && !yes('witness'),
    screen: past('open') && yes('witness'),
    complete: at('done'),
    retired: past('post') && yes('retired'),
    // Evidence can be collected early in any order.
    traces: integer(raw?.traces, 15),
    snug: yes('snug'),
    visits: integer(raw?.visits, 255),
    curtain: past('shade'),
    // Local mechanics. A grip itself is never persisted. A freed pawl is.
    brake: at('bolt') && yes('brake'),
    clips: at('shade') ? integer(raw?.clips, 2) : 0,
    tested: at('span') && yes('tested'),
    trail: at('trail') && yes('trail'),
    wait: at('trail') && yes('trail') && yes('exchange') && yes('wait') && !yes('passed'),
    passed: at('trail') && yes('trail') && yes('exchange') && yes('passed'),
    heard: at('awning') && yes('heard'),
    confessed: at('below') && yes('confessed'),
    ally: at('open') && yes('ally'),
    returned: at('post') && yes('returned'),
    marked: at('warrant') && yes('marked'),
    load: ['sling', 'sweep', 'pass'].some(at) && yes('load'),
    drop: ['sling', 'sweep', 'pass'].some(at) && !yes('load') ? point(raw?.drop) : null,
    moving: {},
  };
  for (const n of cast) {
    const p = point(raw?.moving?.[n]);
    if (!p || n === passenger(body)) continue;
    if (
      n === 'joey' &&
      at('porch') &&
      (!inRange(p[0], 6.41, 10.12) || !inRange(p[1], 35.48, 37.5) || Math.abs(p[2] - 3.24) > 0.07)
    )
      continue;
    if (n === 'tiller' && at('trail') && !body.trail) continue;
    body.moving[n] = p;
  }
  const where = body.moving.tiller;
  if (
    body.wait &&
    (!where ||
      !inRange(where[0], 2.676, 3.491) ||
      !inRange(where[1], 23.065, 24.617) ||
      Math.abs(where[2] - 6.24) > 0.34)
  )
    body.wait = false;
  return body;
}
export function progress(s, changes = {}) {
  if (s.chapter === index.done) return;
  Object.assign(s, readThread({ ...s, load: false, drop: null, ...changes, chapter: s.chapter + 1 }));
}
export function clueCount(s) {
  const mask = s.traces;
  return (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1) + ((mask >> 3) & 1);
}
export const stranded = (s) => (s.exchange ? 'tansy' : 'knox');
export const passenger = (s) => ({ sling: 'oat', sweep: stranded(s), pass: 'runt' })[act(s)];
export const holds = (s) => (s.witness ? 'tansy' : 'host');

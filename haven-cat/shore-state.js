import { readNegative } from './shore-strip.js';
import { readAlbum } from './shore-atlas.js';
import { sluices } from './shore-locks.js';
import { readAir } from './shore-currents.js';
import { governor } from './shore-governor.js';
import { spools } from './shore-reel.js';
import { readPanes } from './shore-film.js';
import { holes } from './shore-aperture.js';
// Only observations, choices and physical settings survive a trip. Character
// rigs, tide interpolation and moving pieces are rebuilt from them on arrival.
export const bounded = (v, limit = 255) => (Number.isSafeInteger(v) && v >= 0 && v <= limit ? v : 0);
export const named = (v, values) => (typeof v === 'string' && values.includes(v) ? v : '');
export const bets = ['kin', 'glass', 'copies', 'run'];
export const diners = ['Tuck', 'Gilly', 'Minnow', 'Kite'];
export const guests = [...diners, 'Iris'];
export const stage = (s) => Number(s.tuck >= 4) + Number(s.gilly >= 4) + Number(s.minnow >= 4);
export function readLanding(raw) {
  if (!Array.isArray(raw) || raw.length !== 7 || !Array.from(raw).every(Number.isFinite)) return null;
  const [x, y, z, rat, heading, yaw, pitch] = raw;
  if (
    x < 0.04 ||
    x > 155.96 ||
    z < -31.96 ||
    z > 47.96 ||
    y < 0.12 ||
    y > 12 ||
    (rat !== 0 && rat !== 1) ||
    Math.abs(heading) > 3.142 ||
    Math.abs(yaw) > 3.142 ||
    Math.abs(pitch) > 1.29
  )
    return null;
  return raw.slice();
}
export function readCourse(raw) {
  if (!Array.isArray(raw) || raw.length !== 3 || !Array.from(raw).every(Number.isFinite)) return null;
  const [x, z, heading] = raw;
  if (x < 1.37 || x > 154.63 || z < -30.63 || z > 27 || Math.abs(heading) > 3.142) return null;
  return [x, z, heading];
}
export function readThread(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const valid = {
    order: named(s.order, ['appeal', 'execute', 'guarantee']),
    shift: named(s.shift, ['self', 'split', 'refuse']),
    job: named(s.job, ['child', 'ring', 'stay']),
    panes: readPanes(s.panes),
    reel: spools(s.reel),
    shells: sluices(s.shells),
    pennant: named(s.pennant, ['blue', 'kite', 'sea']),
    album: readAlbum(s.album),
    published: readAlbum(s.published).slice(0, 2),
    headline: named(s.headline, ['can', 'who', 'ask']),
    stroke: named(s.stroke, ['long', 'slow', 'plan']),
    pause: named(s.pause, ['watch', 'stop', 'wait']),
    negative: readNegative(s.negative),
    ink: named(s.ink, ['sure', 'bad', 'which']),
    vessel: named(s.vessel, ['bed', 'royal', 'day']),
    settings: governor(s.settings),
    gears: bounded(s.gears, 19),
    aperture: holes.map((n, i) => bounded(s.aperture?.[i], n - 1)),
    landing: readLanding(s.landing),
    course: readCourse(s.course),
    air: readAir(s.air),
    bet: named(s.bet, bets),
    sandwich: named(s.sandwich, diners),
    wager: named(s.wager, ['one', 'two', 'three']),
    outside: named(s.outside, ['home', 'away', 'still']),
    buddy: named(s.buddy, diners),
    player: named(s.player, guests),
    dispatch: named(s.dispatch, ['post', 'home', 'keep']),
    send: named(s.send, ['swim', 'fear', 'birthday']),
    forsake: named(s.forsake, ['still', 'marks', 'faces']),
    spoilt: named(s.spoilt, ['yes', 'no', 'ask']),
    foreman: named(s.foreman, ['balls', 'crank', 'brake']),
    inscription: named(s.inscription, ['here', 'best', 'guess']),
    caption: named(s.caption, ['water', 'debt', 'together']),
    shipWish: named(s.shipWish, ['helm', 'snack', 'pal']),
    weekend: named(s.weekend, ['alone', 'work', 'time']),
    forecast: named(s.forecast, ['one', 'two', 'three']),
  };
  const fields = {
    dip: 3,
    foretime: 122,
    half: 36000,
    lap: 36000,
    bird: 7,
    roost: 2,
    brood: 3,
    jetty: 4,
    outings: 15,
    tray: 4,
    glass: 15,
    bottle: 6,
    airport: 3,
    mail: 5,
    stamps: 7,
    scene: 7,
    signal: 7,
    kite: 3,
    mill: 6,
    bags: 7,
    lift: 5,
    runs: 63,
    iris: 8,
    moored: 3,
    visit: 127,
    crew: 31,
    tide: 5,
    crabs: 5,
    first: 2,
    hoods: 7,
    gilly: 4,
    tuck: 4,
    minnow: 4,
    angles: 7,
    markings: 7,
    signals: 7,
    reef: 7,
    reed: 7,
    views: 7,
    talks: 0xfffff,
    walks: 255,
    whale: 3,
    print: 31,
  };
  for (const [k, n] of Object.entries(fields)) valid[k] = bounded(s[k], n);
  for (const k of [
    'met',
    'away',
    'pudding',
    'fare',
    'vote',
    'ran',
    'hello',
    'found',
    'loose',
    'lunch',
    'complete',
    'pin',
    'rubbings',
    'peg',
    'release',
    'borrowed',
    'tea',
    'vigil',
    'ballast',
    'clockwork',
    'medal',
    'crossed',
    'waved',
  ])
    valid[k] = s[k] === true;
  return valid;
}
export function remember(s, d = {}) {
  s.order = named(d.bookOrder, ['appeal', 'execute', 'guarantee']);
  s.shift = named(d.replacement, ['self', 'split', 'refuse']);
  s.job = named(d.tuckJob, ['child', 'ring', 'stay']);
  s.pudding = d.pudding === true;
  s.fare = d.fundRide === true;
  s.vote = d.seaVote === true;
  s.met = true;
}

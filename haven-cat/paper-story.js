// Only the present investigation can advance. Devices, once made, stay
// available to use for their own sake. A passenger may always put down
// the controls, step off a lift or take their return ticket home.
import { dialog } from './hud.js';
import { at, door, locate, stops } from './paper-plan.js';
import { acts, after, reached, beats, end, page } from './paper-book.js';
import { cast } from './paper-people.js';
import { weather } from './paper-weather.js';
import { pictures } from './paper-pictures.js';
import { foundry } from './paper-foundry.js';
import { finale } from './paper-finale.js';
import { nextStop } from './paper-run.js';
import { timetable } from './paper-program.js';
import { driveBelt } from './paper-drivebelt.js';
import { ponies } from './paper-pony.js';
import { rehearsal } from './paper-cab.js';
import { fares } from './paper-fares.js';
import { tickets } from './paper-tickets.js';

const districts = {
  depot: [-2.75, 15.847, 5.78],
  library: [-9.554, 5.477, 4.037],
  works: [1.426, 6.663, 3.867],
  under: [1.421, 6.25, 2.91],
  hall: [-5.796, -7.231, 4.41],
  coast: [-19.114, -12.941, 3.246],
  foundry: [-15.461, -18.887, 5.36],
  ballast: [-20, -7.387, 4.217],
  quay: [-23.178, -7.614, 3.351],
  bridge: [-20.125, -8.663, 3.613],
  loft: [-15.569, -8.663, 3.581],
  cinema: [-6.441, 16.453, 4.319],
  pictures: [-7.743, 16.316, 3.851],
  square: [0.485, 11.242, 3.81],
  hills: [18.449, -10.629, 5.65],
  hilltop: [20.014, -14.896, 4.231],
  tower: [7.824, -9.137, 3.994],
  gate: [6.112, -3.615, 4.126],
  greek: [18.042, 12.594, 4.394],
  garden: [19.811, 16.491, 5.514],
  market: [-11.91, -3.04, 5.711],
  tilden: [5.853, -20.265, 4.911],
  junction: [-3, 8, 3.741],
  campus: [14, 3, 3.744],
  ticket: [-2.11, 20.181, 3.674],
  cord: [0.743, 1.687, 3.632],
};
export function information(ctx, area) {
  const s = ctx.state,
    q = page(s);
  const complete = s.step === end;
  const locateCar = () => locate(s.line, s.s).slice(0, 2);
  const idsAt = (place) => {
    if (place === 'car') return [...locateCar(), 3.67];
    if (place === 'branches')
      return s.checks & 1 ? [-18.791, -1, 3.821] : s.checks & 2 ? [-2.169, -1, 3.821] : [-10, -1, 10.114];
    return districts[place] || [...stops[place].at.slice(0, 2), 4.446];
  };
  const tasks = [];
  if (!complete) {
    if (!area)
      tasks.push({
        id: 'invitation',
        title: 'Return to the paper city in Eigenspace',
        at: door.slice(0, 2),
        search: 2.86,
      });
    else {
      // A moving tram has a live symbol on the map. The ring belongs to
      // the next stop, not the location where the car last wrote a save.
      const call = s.sent ? nextStop(timetable(s), s.visit) : null;
      const d = call ? [...stops[call].at.slice(0, 2), 3.326] : idsAt(q.place);
      const title = call ? (q.key === 'tour' ? 'Car seven to ' : 'The empty car to ') + stops[call].name : q.goal;
      tasks.push({ id: q.key, title, at: at(d), search: d[2] });
    }
  }
  const notes = [];
  for (const entry of beats.slice(0, s.step)) if (entry.note) notes.push(entry.note);
  if (reached(s, 'judgeOrder') && !after(s, 'recount'))
    notes.push('First seats for ' + (s.wager === 'hall' ? 'City Hall.' : 'the Market.'));
  if (reached(s, 'testStrip') && !after(s, 'recount'))
    notes.push('Fitted with ' + (s.rig === 'sail' ? 'Bevel’s long sail.' : 'Penny’s silk bag.'));
  if (complete) notes.push('Car seven still runs at the Night Fair. The window seat is usually taken.');
  return {
    title: q.title,
    tasks,
    notes: notes.slice(-10),
    progress: complete ? 'After the fair' : acts[q.act],
    complete,
  };
}
const value = (x) => (typeof x === 'function' ? x() : x);
export function story(a) {
  const { ctx } = a;
  const events = {};
  let inScene = -1;
  const r = {
    get s() {
      return ctx.state;
    },
    get id() {
      return page(ctx.state).key;
    },
    get scene() {
      return dialog.open && inScene >= 0 ? inScene : ctx.state.step;
    },
    is(key) {
      return typeof key === 'function' ? key() : page(ctx.state).key === key;
    },
    before(id) {
      return !reached(ctx.state, id);
    },
    reached(id) {
      return reached(ctx.state, id);
    },
    after(id) {
      return after(ctx.state, id);
    },
    driving() {
      return !a.s.sent && r.after('cab') && (!r.after('lineUp') || r.after('endRun'));
    },
    enabled(device) {
      const start = {
        pier: 'rise',
        hills: 'hill',
        pictures: 'strip',
        foundry: 'high',
        trim: 'tailor',
        flight: 'launch',
        freeFlight: 'arch',
        bridge: 'ballast',
        clock: 'clutch',
      };
      return r.reached(start[device]);
    },
    on(type, key, fn) {
      (events[type] ??= []).push({ key, fn });
    },
    event(type, ...args) {
      if (!ctx.active) return;
      const old = r.id;
      for (const { key, fn } of events[type] || []) {
        if (r.is(key)) fn(...args);
        if (r.id !== old) break;
      }
    },
    speak(lines, done) {
      ctx.clear();
      if (!dialog.open && inScene < 0) inScene = r.s.step;
      ctx.say(value(lines), done);
    },
    choice(who, question, options, reply) {
      ctx.clear();
      if (!dialog.open && inScene < 0) inScene = r.s.step;
      ctx.ask(who, question, options, reply);
    },
    next(key, lines, done) {
      if (!ctx.active || !r.is(key) || r.s.step === end) return false;
      const s = r.s;
      const old = page(s);
      inScene = s.step;
      s.step++;
      s.checks = 0;
      if (s.step === end) ctx.earn(14);
      else if (page(s).act !== old.act) ctx.earn(7);
      else ctx.save();
      if (lines) r.speak(lines, done);
      else done?.();
      return true;
    },
    near(key, pos, label, use, settings = {}) {
      return a.point(
        () => (r.is(key) ? value(pos) : null),
        () => (r.is(key) ? value(label) : null),
        use,
        { priority: 0.39, ...settings },
      );
    },
    inspect(key, pos, label, lines, settings = {}) {
      return r.near(
        key,
        pos,
        label,
        () => {
          const q = value(pos);
          if (settings.eye) settings.eye(q);
          r.next(key, lines);
        },
        settings,
      );
    },
    talk(key, name, label, fn, settings = {}) {
      const actor = r.people[name];
      return r.near(
        key,
        actor.lookAt,
        label,
        () => {
          actor.portrait();
          fn();
        },
        { size: 0.324, radius: 1.078, ...settings },
      );
    },
    meet(key, name, lines, label = 'Talk to ' + name, settings = {}) {
      return r.talk(key, name, label, () => r.next(key, lines), settings);
    },
  };
  r.people = cast(a, r);
  a.animate(() => {
    if (!dialog.open) inScene = -1;
  });
  tickets(a, r);
  foundry(a, r);
  pictures(a, r);
  weather(a, r);
  fares(a, r);
  rehearsal(a, r);
  ponies(a, r);
  driveBelt(a, r);
  finale(a, r);
  a.actor({
    reset() {
      inScene = -1;
    },
  });
  return r;
}

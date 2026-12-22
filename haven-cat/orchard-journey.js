// Pure story and physical rules. The browser supplies the current paws and
// draws a single district, and the tests can exercise every fork directly.
import { chapters, work, finale } from './orchard-state.js';
import { stage, harvest, CROP, DRY, SECOND, bit } from './orchard-year.js';
import { HOME, gates, left, LOW, districts, landmarks } from './orchard-land.js';
import { visitors } from './orchard-company.js';
import { tend, retirement } from './orchard-care.js';
import { windfalls } from './orchard-fall.js';
import { frost } from './orchard-frost.js';
import { blossom } from './orchard-blossom.js';
import { cutting } from './orchard-cutting.js';
import { drought } from './orchard-dry.js';
import { legacy } from './orchard-legacy.js';

export const tales = [...windfalls, ...frost, ...blossom, ...cutting, ...drought, ...legacy];
function memories(s) {
  return s.log
    .map((r, n) => {
      const value = tales[n].past(r, s);
      return { title: chapters[n], lines: Array.isArray(value) ? value : [value] };
    })
    .reverse();
}
const acts = [
  'Windfalls',
  'First frost',
  'A cloud of blossom',
  'The first crop',
  'The dry year',
  'The right of way',
];
const { PI, hypot } = Math;
const noteLine = [
  ['Anise', 'Please keep your paw on that corner. I’ve been holding it shut for nearly a mile.'],
  ['You', 'Somebody’s eaten half your apple.'],
  ['Anise', 'I eat the bruises first. I thought there’d be another.'],
  ['You', 'In the whole crate?'],
  ['Anise', 'On the whole hill.'],
];
const tuple = (line) => (typeof line === 'string' ? ['You', line] : line);
export function journey(ctx, hooks = {}) {
  let page,
    nodes = [],
    rev = 0,
    walk = [],
    district = -1,
    current = null,
    water = null;
  function sync(effect = 'sync') {
    const s = ctx.state,
      w = s.work,
      n = s.step,
      season = stage(s);
    const token = ++rev,
      live = () => token === rev && s === ctx.state;
    const here = ctx.active && s.away && s.begun;
    district = here ? s.district : -1;
    nodes = [];
    walk = [];
    water = null;
    page = {
      title: s.begun ? chapters[n] : 'The Borrowed Orchard',
      notes: [],
      tasks: [],
      history: memories(s),
      progress: n === finale ? 'The hill is open' : s.begun ? acts[Math.floor(n / 6)] : 'A crate from the hills',
      complete: n === finale,
    };
    function pos() {
      const { x, y, z } = ctx.P.pos;
      return here ? [x - left(district), z - LOW, y] : [x, z, y];
    }
    const near = (d, x, z, r) => district === d && hypot(pos()[0] - x, pos()[1] - z) < r;
    const guard =
      (fn) =>
      (...args) => {
        if (live()) return fn(...args);
      };
    function save(kind = 'touch', pay = 0) {
      if (!live()) return false;
      sync(kind);
      if (pay) ctx.earn(pay);
      else ctx.save();
      return true;
    }
    function tell(lines, done) {
      if (live()) ctx.say(lines.map(tuple), done ? guard(done) : undefined);
    }
    function say(lines, kind = 'touch') {
      if (save(kind)) ctx.say(lines.map(tuple));
    }
    function toast(label, detail = '', kind = 'touch') {
      if (save(kind)) ctx.toast(label, detail, 3.18);
    }
    function ask(who, question, options, done, back = 'Step away') {
      if (live())
        ctx.ask(
          who,
          question,
          [...options, ['back', back]],
          guard((id) => {
            if (id !== 'back' && options.some(([key]) => key === id)) done(id);
          }),
        );
    }
    function visit(where, origin) {
      if (!live()) return;
      s.perch = null;
      s.district = where;
      s.arrival = origin;
      s.entries |= 1 << where;
      s.away = true;
      save('travel');
    }
    function leave() {
      if (!live()) return;
      s.perch = null;
      s.away = false;
      if (save('leave')) ctx.leave();
    }
    function finish(lines, out = 1, mark = 0, extra = 0) {
      if (!live() || n >= finale) return;
      const payout = 2 + extra;
      if (n + 1 === CROP || n + 1 === SECOND) {
        s[n + 1 === CROP ? 'first' : 'last'] = harvest(s, season);
        s.fed = [0, 0, 0, 0];
        s.pollen = 0;
      }
      if (n + 1 === DRY) {
        s.pledge = 0;
        s.legacy = 0;
        s.dusk = 0;
        s.shelter = 0;
      }
      if (n + 1 === finale) {
        s.cycle = 2;
        s.dusk = 0;
        s.hold = 0;
      }
      s.log.push({ out, mark, paid: payout });
      s.step++;
      s.work = work();
      if (!save('turn', payout)) return;
      const status = rev;
      ctx.say(
        lines.map(tuple),
        n + 1 === finale
          ? () => {
              if (rev !== status || s !== ctx.state || !ctx.active) return;
              ctx.ask(
                'Anise',
                'Walk back down to the roses with me? The car keeps running.',
                [
                  ['home', 'Go back to Lighthaven'],
                  ['stay', 'Stay on the hill'],
                ],
                (id) => {
                  if (rev !== status || s !== ctx.state || id !== 'home') return;
                  s.away = false;
                  s.perch = null;
                  ctx.leave();
                },
              );
            }
          : undefined,
      );
    }
    function site(key, d, at, kind, label, use, paint = {}) {
      const node = {
        key,
        d,
        at,
        kind,
        paint,
        get label() {
          return typeof label === 'function' ? label() : label;
        },
        use:
          use &&
          guard(() => {
            ctx.clear();
            current = key;
            use();
          }),
      };
      nodes.push(node);
      return node;
    }
    function actor(name, d, at, use, label = 'Talk to ' + name, paint = {}) {
      return site(name, d, at, name, label, use, { speaker: true, ...paint });
    }
    function goal(key, title, d, area = 0, r = 4.66) {
      if (page.complete) return;
      if (!here) return;
      const away = d !== district;
      const [x, z] = away ? gates[district][d] : Array.isArray(area) ? area : landmarks[d][area].slice(1);
      page.tasks.push({
        id: key,
        title: away ? title + ' · ' + districts[d] : title,
        at: [left(district) + x, LOW + z],
        search: away ? 2.76 : r,
      });
    }
    function check(i, lines, kind = 'touch') {
      w.seen |= 1 << i;
      say(lines, kind);
    }
    function note(line) {
      if (line && !page.notes.includes(line)) page.notes.push(line);
    }
    function trigger(d, x, z, r, test, fn) {
      if (district !== d) return;
      walk.push(
        guard(() => {
          if (near(d, x, z, r) && test(pos())) {
            fn();
            return true;
          }
          return false;
        }),
      );
    }
    function heard(i) {
      return bit(w.seen, i);
    }
    function contact(key, fn) {
      const site = nodes.find((o) => o.key === key);
      if (site) site.call = guard(fn);
    }
    const k = {
      s,
      w,
      n,
      season,
      district,
      actor,
      site,
      near,
      pos,
      save,
      say,
      tell,
      toast,
      ask,
      goal,
      note,
      finish,
      leave,
      trigger,
      check,
      heard,
      contact,
      has: (key) => nodes.some((n) => n.key === key),
      get rat() {
        return ctx.P.form === 'rat';
      },
      get P() {
        return ctx.P;
      },
      get wet() {
        return !!ctx.P.wet;
      },
      soak(fn) {
        water = guard(fn);
      },
      old: (i) => s.log[i] ?? { out: 1, mark: 0 },
      guard,
    };
    if (here) {
      if (n === finale) retirement(k);
      else tales[n].play(k);
      tend(k);
      visitors(k);
      for (let i = 0; i < 4; i++)
        if (i !== district) {
          const [x, z, yaw] = gates[district][i];
          site(
            'trail' + i,
            district,
            [x, z, 0, yaw],
            'trail',
            'Take the path to ' + districts[i],
            () => visit(i, district),
            { radius: 1.54 },
          );
        }
      site(
        'lower',
        0,
        [12, 42.553, 0.303, PI],
        'lift',
        'Ride down to Lighthaven',
        () => {
          ask(
            'The fruit car',
            'Go down? The hill will be as you left it.',
            [['ride', 'Ride down']],
            leave,
            'Stay up here',
          );
        },
        { radius: 1.32 },
      );
    } else {
      if (!page.complete)
        page.tasks.push({
          id: 'crate',
          title: 'Find the uphill car among the roses',
          at: [-2.98, 42.99],
          search: 4.054,
        });
      const prompt = () => {
        if (!live()) return;
        ask(
          'Anise',
          s.begun
            ? 'Ride up? Your other business can wait.'
            : 'Come up with me? You can take the car down again whenever you like.',
          [['ride', 'Climb into the fruit car']],
          () => {
            const target = ctx.state.begun ? ctx.state.district : 0;
            if (!ctx.active) ctx.follow();
            const next = ctx.state;
            if (!ctx.active) return;
            next.begun = true;
            next.away = true;
            next.district = target;
            next.arrival = 4;
            next.perch = null;
            next.entries |= 1 << target;
            sync('travel');
            ctx.save();
          },
          'Stay in the garden',
        );
      };
      site(
        'crate',
        -1,
        [...HOME, 0.024, -0.418],
        'crate',
        s.begun ? 'Go back to the hill' : 'Look in the apple crate',
        () => (s.begun ? prompt() : tell(noteLine, prompt)),
        { radius: 1.077 },
      );
    }
    hooks.build?.(
      nodes.filter((o) => o.d === district),
      { season, district, current, effect },
    );
    current = null;
  }
  return {
    sync,
    get nodes() {
      return nodes;
    },
    get district() {
      return district;
    },
    info: () => page,
    walk() {
      if (district < 0) return;
      if (ctx.P.inWater && water && water()) return;
      if (!ctx.P.onGround || ctx.P.busy || ctx.P.resting) return;
      for (const fn of walk) if (fn()) return;
    },
  };
}

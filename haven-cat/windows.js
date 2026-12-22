// The Window Society. The story, its open questions and the locations of
// the evidence all live here. Decisions are written to the current slot.
import { places } from './sills.js';
import { gallery, portrait, inspection } from './society-art.js';
import { resolve, lines } from './chapters.js';
import { chime } from './sound.js';
import { sfx, rayColliders } from './engine.js';
import { dialog } from './hud.js';
import { chapterPay, stakes } from './mana.js';
import { opening } from './windows-open.js';

import { arithmetic } from './windows-arithmetic.js';
import { terms } from './windows-terms.js';
import { nightSchool } from './windows-school.js';
import { travel } from './post-road.js';
import { address } from './windows-address.js';
import { dictionary } from './windows-dictionary.js';
import { innBook } from './inn-book.js';
import { supperBook } from './inn-supper.js';
import { between } from './windows-between.js';
export const volumes = [
  ['The Open Window', opening],
  ['The Arithmetic of Guests', arithmetic],
  ['The Price of a Promise', terms],
  ['The Night School', nightSchool],
  ['The Address in the Sky', [...address, ...dictionary]],
  ['The Half Day', [...between, ...innBook, ...supperBook]],
];
export const episodes = volumes.flatMap(([series, chapters], volume) =>
  chapters.map((chapter, index) => ({ ...chapter, series, volume, index })),
);
import { registerChapters } from './windows-state.js';
registerChapters(episodes);
const { hypot, abs } = Math;
const key = (n) => 'done' + n;
function completed(step, work) {
  const need = step.need ?? step.sites.filter((s) => !s.optional).length;
  return step.sites.filter((s, i) => !s.optional && work[key(i)]).length >= need;
}
const getPoint = (at) => (typeof at === 'string' ? places[at] : at);

export function createThread(ctx) {
  const art = gallery(ctx.group, ctx.P),
    P = ctx.P;
  const route = travel(ctx);
  const run = {
    ctx,
    ride: route.ride,
    get city() {
      return route.away ? route.city : null;
    },
    get p() {
      return P;
    },
    get data() {
      return ctx.state;
    },
    get e() {
      return ctx.state.episode;
    },
    get s() {
      return ctx.state.stage;
    },
    get chapter() {
      return episodes[this.e];
    },
    get step() {
      return this.chapter?.stages[this.s];
    },
    get d() {
      return ctx.state.decisions;
    },
    get w() {
      return ctx.state.work;
    },
    get bet() {
      return ctx.state.bets.find((b) => b.episode === this.e);
    },
    get sites() {
      return sites;
    },
    get beat() {
      return dialog.open && !dialog.options ? dialog.index : -1;
    },
    get speaker() {
      return dialog.open && !dialog.options ? dialog.lines[dialog.index]?.[0] : null;
    },
    get here() {
      return busy;
    },
    say(t, done, who) {
      say(t, done, who);
    },
    ask(who, prompt, replies, done) {
      ctx.ask(who, resolve(prompt, run), replies, done);
    },
    tell: ctx.toast,
    save: () => {
      setScene();
      ctx.save();
    },
    note: (n, variant = '') => remember(n, variant),
    done: (i, variant = '') => finish(i, variant),
    advance: () => advance(),
    settle,
  };
  let sites = [],
    busy = null,
    close = null,
    viewpoint = null,
    activity = null;
  const val = (v) => resolve(v, run);
  function setScene() {
    if (!ctx.active || !run.step) {
      sites = [];
      art.arrange([]);
      return;
    }
    sites = run.step.sites
      .map((source, i) => {
        const point = getPoint(val(source.at));
        if (!point) throw Error('Missing location for ' + source.title);
        return {
          ...source,
          at: val(source.at),
          point,
          i,
          prop: val(source.prop),
          form: val(source.form),
          indicator: val(source.indicator),
          label: val(source.label),
          perform: source.motion?.(run) ?? source.perform,
          title: val(source.title),
          done: !!run.w[key(i)],
        };
      })
      .filter((s) => !s.done && (!s.when || s.when(run)));
    // Supporting cast share the same meshes, animation and exit routes.
    // Only the actual interaction gets a prompt and a journal entry.
    const cast = sites
      .flatMap((s) => val(s.cast) || [])
      .map((actor) => ({
        ...actor,
        point: getPoint(val(actor.at)),
        prop: val(actor.prop),
      }));
    art.arrange(sites.concat(cast));
    if (activity?.layout) activity.layout(run);
  }
  function newStage() {
    activity?.stop?.(run);
    activity = null;
    if (ctx.active && run.step?.problem) activity = run.step.problem;
    setScene();
    if (activity?.begin) activity.begin(run);
  }
  function sync() {
    route.sync();
    art.clear();
    busy = viewpoint = close = null;
    if (ctx.active) {
      if (run.s >= (run.chapter?.stages.length ?? 1) || (run.step && completed(run.step, run.w))) {
        run.data.stage = 0;
        run.data.work = {};
      }
    }
    newStage();
  }
  function say(content, done, who) {
    const list = lines(val(content), who ?? busy?.who ?? 'Lighthaven')
      .map(([a, b]) => [a, val(b)])
      .filter((a) => !!a[1]);
    if (list.length) ctx.say(list, done);
    else done?.();
  }
  const stepCode = () => run.e + '.' + run.s + '.';
  function remember(index, variant = '') {
    const id = stepCode() + index + (variant !== '' ? '.' + variant : '');
    if (!run.data.notes.includes(id)) run.data.notes.push(id);
  }
  function settle(value) {
    const b = run.bet;
    if (!b || b.win !== null) return '';
    b.win = b.side === value;
    if (b.cost && b.win) ctx.earn(b.cost * 2);
    else ctx.save();
    return b.cost
      ? b.win
        ? 'You won ' + b.cost + ' mana.'
        : 'You lost ' + b.cost + ' mana.'
      : b.win
        ? 'Your prediction held.'
        : 'That wasn’t what you expected.';
  }
  function finish(i, variant = '') {
    if (!run.step || run.w[key(i)]) return;
    const s = run.step.sites[i];
    if (s.note) remember(i, variant);
    run.w[key(i)] = true;
    if (s.mark) run.d[s.mark] = s.value === undefined ? true : val(s.value);
    if (s.doneWith) s.doneWith(run);
    if (s.settle !== undefined) {
      const line = settle(val(s.settle));
      if (line) ctx.toast('Prediction settled', line, 3.73);
    }
    if (s.phase != null) ctx.sun(s.phase);
    if (completed(run.step, run.w)) {
      advance();
    } else {
      setScene();
      ctx.save();
    }
  }
  function advance() {
    const data = run.data;
    busy = null;
    const prev = run.chapter;
    if (!prev) return;
    let ended = false;
    data.stage++;
    data.work = {};
    while (run.step?.only && !run.step.only(run)) data.stage++;
    if (!run.step) {
      ended = true;
      data.stage = 0;
      data.episode++;
    }
    newStage();
    if (ended) {
      if (run.chapter && run.chapter.day != null) ctx.sun(run.chapter.day);
      ctx.earn(chapterPay);
      if (!run.chapter) {
        sfx.quest();
        ctx.toast('The last train home', 'You step off at Lighthaven. The gates are still open.', 4);
      } else {
        sfx.page();
        ctx.toast(run.chapter.title, run.chapter.series, 2.8);
      }
    } else ctx.save();
  }
  function forecast(s) {
    const { prompt, sides } = s.prediction;
    function pick() {
      ctx.ask(
        s.who,
        val(prompt),
        sides.map((choice, i) => ['side' + i, val(choice)]),
        (answer) => {
          const side = Number(answer.slice(4));
          ctx.ask(
            s.who,
            '“' + val(sides[side]) + '”  ·  ' + ctx.cash + ' mana',
            [
              ['none', 'Just write it down.'],
              ...stakes
                .filter((n) => n <= ctx.cash)
                .map((n) => ['bet' + n, n + ' mana', n * 2 + ' back if right']),
              ['back', 'Change the prediction.'],
            ],
            (reply) => {
              if (reply === 'back') return pick();
              const cost = reply === 'none' ? 0 : Number(reply.slice(3));
              if (run.bet || !ctx.spend(cost)) return;
              run.data.bets.unshift({ episode: run.e, side, cost, win: null });
              sfx.page();
              say(s.after, () => finish(s.i, side));
            },
          );
        },
      );
    }
    if (run.bet) return finish(s.i, run.bet.side);
    say(s.text, pick);
  }
  function branch(s) {
    const { id, prompt, options } = s.branch;
    const replies = options.filter((o) => !o[3] || o[3](run));
    say(s.text, () =>
      ctx.ask(
        s.who,
        val(prompt),
        replies.map(([key, answer]) => [key, val(answer)]),
        (a) => {
          const option = replies.find((o) => o[0] === a);
          run.d[id] = a;
          say(option[2], () => finish(s.i, a));
        },
      ),
    );
  }
  function trial(s) {
    const { prompt, answers } = s.trial;
    const replies = answers.map((a, i) => ({ i, a })).filter(({ a }) => !a[3] || a[3](run));
    // A question has no permanent answer position. The order on the first
    // visit is kept for the life of that save, including failed attempts.
    const offset = ((run.data.seed + run.e * 7 + run.s * 3) >>> 0) % replies.length;
    replies.push(...replies.splice(0, offset));
    say(s.text, () =>
      ctx.ask(
        s.who || 'Your move',
        val(prompt),
        replies.map(({ a, i }) => ['try' + i, val(a[0])]),
        (id) => {
          const i = +id.slice(3),
            a = answers[i];
          const valid = val(a[2]);
          if (valid) {
            if (s.record) run.d[s.record] = typeof valid === 'string' ? valid : i;
            say(a[1], () => finish(s.i, i));
          } else {
            run.w.mistakes = (run.w.mistakes || 0) + 1;
            run.d.errors = (run.d.errors || 0) + 1;
            if (s.miss) s.miss(run, i);
            ctx.save();
            say(a[1]);
          }
        },
      ),
    );
  }
  function use(s) {
    ctx.clear();
    busy = s;
    const isActor = s.obj?.animal;
    if (s.frame) viewpoint = val(s.frame);
    else if (isActor) viewpoint = portrait(s.point, s.prop, P.pos);
    else if (s.shot || (s.prop && !s.high && !s.test && (!activity || s.view)))
      viewpoint = inspection(s, P.pos, P.form);
    if (s.form && s.form !== P.form)
      return say(
        s.wrongForm ||
          (s.form === 'rat' ? 'My paws are too wide for the gap.' : 'There’s no weight behind this little paw.'),
      );
    if (s.perch && abs(s.point.y - P.pos.y) > (s.reachHeight ?? 0.245))
      return say(s.high || 'It’s just out of reach from the floor.');
    if (s.high && !s.frame) viewpoint = inspection(s, P.pos);
    if (s.use) return s.use(run, s);
    if (activity?.use) return activity.use(run, s);
    if (s.prediction) return forecast(s);
    if (s.branch) return branch(s);
    if (s.trial) return trial(s);
    if (s.hop) return say(s.inspect || 'A wisp of thread hangs from the catch. It just brushes the opening.');
    if (s.call) return say(s.inspect || 'It’s very quiet. A voice would carry from here.');
    if (s.prop === 'bell' || s.prop === 'pull') chime(1, true);
    else if (s.prop === 'note' || s.prop === 'sealed') sfx.page();
    else if (s.prop && !isActor) sfx.pick();
    say(s.text, () => finish(s.i));
  }
  function check(s) {
    const { x, y, z, below, sash } = s.point,
      p = P.pos;
    const r =
      s.radius ??
      (s.prop === 'Sable' ? 1.633 : s.obj?.animal ? 1.23 : below ? 0.774 : sash ? 1.15 : s.prop ? 1.082 : 1.325);
    const d = hypot(p.x - x, p.z - z);
    if (s.side && (p.x - x) * s.point.nx * s.side + (p.z - z) * s.point.nz * s.side < 0.145) return Infinity;
    if (
      d > r ||
      (below ? p.y > 0.2 : abs(p.y - y) > (s.height ?? 1.09)) ||
      (!below && p.y < 0.2 && s.at === 'deck')
    )
      return Infinity;
    if (!sash && !below) {
      const eye = p.y + (P.form === 'cat' ? 0.288 : 0.081);
      const target = y + (s.obj?.animal ? 0.087 : 0.077);
      const raised = abs(p.y - y) >= 0.42;
      if (raised) {
        // Reach over a counter from its edge. A wall or the underside of
        // a table still separates the two points at different heights.
        const low = target > eye ? p : s.point;
        const rise = abs(target - eye);
        if (rayColliders(low.x, Math.min(eye, target), low.z, 0, 1, 0, rise) < rise) return Infinity;
      }
      if (d > 0.25) {
        const start = raised ? Math.max(eye, target) : eye;
        const dy = raised ? 0 : target - eye;
        const dist = hypot(d, dy);
        if (rayColliders(p.x, start, p.z, (x - p.x) / dist, dy / dist, (z - p.z) / dist, dist) < dist - 0.225)
          return Infinity;
      }
    }
    return d / r;
  }
  function action() {
    if (!ctx.active) return;
    if (!close) return route.action();
    if (!P.onGround && !(P.swimming && close.swim)) return;
    const s = close;
    return {
      label: activity?.prompt?.(run, s) ?? s.label,
      use: () => use(s),
      highlight(t) {
        const lamp = s.obj?.glint;
        if (
          !lamp ||
          ((s.prop === 'glimmer' || s.prop === 'cantorGlass' || activity?.flight) && activity?.frame?.(run))
        )
          return;
        lamp.material.opacity = 0.53 + sinusoid(t);
        lamp.visible = true;
      },
    };
  }
  function sinusoid(t) {
    return 0.17 * Math.sin(2.6 * t);
  }
  function automatic(s) {
    if (s.hop) {
      const { x, z, nx, nz } = s.point;
      const u = (P.pos.x - x) * nx + (P.pos.z - z) * nz;
      const lateral = abs((P.pos.x - x) * nz - (P.pos.z - z) * nx);
      if (lateral > 0.54) {
        s.side = null;
        return false;
      }
      if (abs(u) > 0.265) {
        if (s.side === -Math.sign(u) && s.touched && (!s.dir || s.dir === Math.sign(u))) return true;
        s.side = Math.sign(u);
        s.touched = false;
      }
      if (abs(u) < 0.26 && P.pos.y > 0.82 && P.pos.y < 1.7) s.touched = true;
    }
    return s.test?.(run, s);
  }
  function update(dt, t) {
    if (!ctx.active) return;
    route.update(dt, t);
    art.update(dt, t, P.pos);
    if (dialog.open) return;
    busy = viewpoint = close = null;
    if (!run.step) return;
    if (activity?.update) activity.update(run, dt, t);
    let best = Infinity;
    for (const s of sites) {
      const d = check(s);
      if (d < best || (d === best && d < Infinity && s.byVoice === P.form)) {
        best = d;
        close = s;
      }
      if ((s.hop || s.test) && !P.busy && automatic(s)) {
        busy = s;
        if (s.frame) viewpoint = val(s.frame);
        ctx.clear();
        say(s.text, () => finish(s.i));
        return;
      }
    }
  }
  function call() {
    if (!ctx.active || dialog.open) return;
    if (activity?.call) activity.call(run, close);
    const answered = close?.call && (close.call === P.form || close.call === true);
    if (answered || close?.echo) {
      busy = close;
      ctx.clear();
      if (busy.frame) viewpoint = val(busy.frame);
      else if (busy.point.sash) viewpoint = inspection(busy, P.pos);
      if (answered) say(busy.text, () => finish(busy.i));
      else say(busy.echo);
    }
  }
  function trace() {
    const history = new Map(),
      notes = [];
    for (const entry of run.data.notes) {
      const [e, s, i, choice] = entry.split('.');
      const chapter = episodes[+e];
      const item = chapter?.stages[+s]?.sites[+i];
      if (!item?.note) continue;
      const value = typeof item.note === 'function' ? item.note(run, choice) : item.note;
      if (!value) continue;
      if (+e === run.e) notes.push(value);
      else {
        const record = history.get(e) || { series: chapter.series, title: chapter.title, lines: [] };
        record.lines.push(value);
        history.set(e, record);
      }
    }
    return { notes, history: [...history.values()].reverse() };
  }
  function info() {
    const predictions = run.data.bets.flatMap((b) => {
      const chapter = episodes[b.episode];
      const sight = chapter?.stages.flatMap((s) => s.sites).find((o) => o.prediction);
      if (!sight || !b.cost) return [];
      return [
        {
          title: chapter.title,
          side: val(sight.prediction.sides[b.side]),
          wager: b.cost,
          net: b.win === null ? null : (b.win ? 1 : -1) * b.cost,
        },
      ];
    });
    const { notes, history } = trace();
    if (!run.chapter)
      return {
        title: episodes.at(-1).title,
        progress: 'Free roam',
        tasks: [],
        notes,
        history,
        predictions,
        complete: true,
      };
    const list = ctx.active ? sites : [];
    const tasks = list
      .filter((s) => s.title)
      .map((s) => ({
        id: run.e + '-' + run.s + '-' + s.i,
        title: s.title,
        at: s.area || s.point.at,
        search: s.range || s.point.search,
        level: s.point.town
          ? s.point.y > 16.422
            ? 1
            : 0
          : run.e >= 30 && s.point.x < 120
            ? s.point.district?.startsWith('inn')
              ? 3
              : s.point.district?.startsWith('loft')
                ? 2
                : ['slate', 'high', 'edgeEast', 'flue'].includes(s.point.district)
                  ? 1
                  : 0
            : undefined,
        other: s.other,
        town: s.point.town,
      }));
    if (ctx.active && activity?.notes) notes.push(...activity.notes(run));
    return {
      title: run.chapter.title,
      tasks: route.tasks(sites, tasks),
      question: val(run.chapter.question),
      notes,
      history,
      predictions,
      held: val(run.step?.held),
      progress: run.chapter.series + '  ·  ' + (run.chapter.index + 1),
      complete: false,
    };
  }
  return {
    sync,
    info,
    update,
    action,
    call,
    indoor: () => route.away,
    goHome: route.home,
    start() {
      if (sites.length) use(sites[0]);
    },
    get frame() {
      return ctx.active ? (dialog.open && viewpoint) || activity?.frame?.(run) || null : null;
    },
    get run() {
      return run;
    },
  };
}

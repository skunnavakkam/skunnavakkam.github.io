import { site, field, resolve, member } from './chapters.js';
import { chime, sfx } from './sound.js';

const tag = (i) => 'knob' + i;
const read = (r, i) => r.w[tag(i)] ?? 0;
const set = (r, i, v) => (r.w[tag(i)] = v);
const show = (q, r) => (typeof q === 'function' ? q(r) : q);

// Latched physical objects. Move from one to another and change the
// arrangement in any order. Investigating a partial solution is always free.
// The last site is a real place to inspect the result, not a submit button.
export function arrange({
  title,
  items,
  end,
  works,
  fail,
  success,
  note,
  keep,
  feedback,
  open,
  init,
  control = 'Try it',
  remember,
  area,
}) {
  function get(r) {
    return items.map((o, i) => read(r, i));
  }
  function report(r) {
    return items.map((item, i) => item[1] + ' · ' + item[2][read(r, i)]).join('   /   ');
  }
  function display(r) {
    const log = [report(r)];
    if (open) log.unshift(open);
    if (r.w.tries > 0 && r.w.last) {
      const v = r.w.last.split(',').map(Number);
      log.push('Last test · ' + items.map((item, i) => item[2][v[i]]).join(' / '));
      const line = fail(v, r);
      if (typeof line === 'string') log.push(line);
    }
    return log;
  }
  const entries = items.map(([at, object, positions, prop = 'dial', restriction, areaTitle], i) =>
    site(
      at,
      areaTitle ?? (i === 0 ? title : null),
      (r) => object + ' · ' + positions[read(r, i)] + ' → ' + positions[(read(r, i) + 1) % positions.length],
      prop,
      null,
      null,
      { radius: 0.845, form: restriction, indicator: (r) => read(r, i), area: i === 0 ? area : null },
    ),
  );
  const problem = {
    begin(r) {
      if (init && !r.w.ready) {
        init.forEach((v, i) => set(r, i, v));
        r.w.ready = true;
        r.save();
      }
    },
    notes: display,
    use(r, s) {
      if (s.i !== items.length) {
        const n = items[s.i][2].length;
        set(r, s.i, (read(r, s.i) + 1) % n);
        chime(s.i % 4);
        const changed = feedback?.(get(r), r, s.i);
        r.save();
        if (changed) r.tell(items[s.i][1], changed, 2.58);
        return;
      }
      const state = get(r);
      if (!works(state, r)) {
        r.w.tries = (r.w.tries ?? 0) + 1;
        r.w.last = state.join(',');
        r.save();
        sfx.move();
        r.say(fail(state, r));
        return;
      }
      if (keep) r.d[keep] = state.join(',');
      if (remember) remember(state, r);
      sfx.ok();
      r.say(typeof success === 'function' ? success(state, r) : success, () => {
        r.note(items.length);
        r.advance();
      });
    },
    items,
    works,
    get,
    result: items.length,
  };
  const endpoint = site(end[0], end[1] || null, control, end[2] ?? 'bell', note, null, { radius: end[3] || 1.05 });
  return { ...field(...entries, endpoint), problem };
}

// Score a whole phrase. A bell rings for a real paw even when it is
// the wrong bell. The next note must not be discoverable by trial taps.
export function pattern({ title, items, score, rule, success, note, held, mark, miss, lead, free }) {
  const sequence = (r) => show(score, r);
  const prefix = (r) => {
    const line = r.w.prefix;
    return typeof line === 'string' && line.length < sequence(r).length && [...line].every((c) => items[c])
      ? line
      : '';
  };
  const transcript = (line) =>
    [...line]
      .map((d) => items[d]?.[1])
      .filter(Boolean)
      .join(' · ');
  const action = (r, s, voice = false) => {
    const item = items[s.i];
    if (!!item[3] !== voice || (voice && item[3] !== true && r.p.form !== item[3])) {
      if (item[3]) r.say(item[4] || 'There’s no button. There’s a little picture of an ear.');
      return;
    }
    const code = String(s.i);
    const all = sequence(r);
    const old = prefix(r),
      trial = old + code;
    if (!voice) chime(s.i % 4, true);
    if (trial === all) {
      if (mark) r.d[mark] = true;
      r.say(success, () => {
        r.note(0);
        r.advance();
      });
      return;
    }
    const complete = trial.length === all.length;
    if (complete) r.w.lastPhrase = trial;
    r.w.prefix = complete ? '' : trial;
    r.save();
    if (complete) r.tell(item[1], miss || 'A low click. The spring unwinds.', 2.14);
    else if (lead) r.tell(item[1], lead(trial, r), 1.59);
  };
  const sites = items.map(([at, label, prop, call, reason, objective], i) =>
    site(
      at,
      objective || (free || i === 0 ? title : null),
      label,
      items.findIndex((o) => o[0] === at) < i ? null : prop || 'bell',
      note,
      reason,
      {
        byVoice: call,
        radius: 0.79,
        indicator: (r) => (prefix(r).at(-1) === String(i) ? 1 : 0),
      },
    ),
  );
  return {
    ...field(...sites),
    held,
    problem: {
      score: sequence,
      notes: (r) => [
        rule,
        ...(typeof r.w.lastPhrase === 'string' ? ['Last call · ' + transcript(r.w.lastPhrase)] : []),
        ...(prefix(r) ? [transcript(prefix(r))] : []),
      ],
      use(r, s) {
        action(r, s);
      },
      call(r, s) {
        if (s && items[s.i]?.[3]) action(r, s, true);
      },
    },
  };
}

// Each claim has independent evidence for and against it. A player can
// interview in any order and set out the proof without exhausting the room.
export function argue({
  at,
  who,
  title,
  prompt,
  lines,
  proofs,
  fit,
  note,
  mark,
  opening,
  prop,
  success,
  failure,
}) {
  const choices = proofs;
  const stage = site(
    at,
    title,
    who ? 'Confer with ' + who : 'Review the evidence',
    prop || (member(who) ? who : 'note'),
    note,
    opening,
    {
      who,
      use(r, s) {
        const first = () => {
          r.ask(
            who || 'The evidence',
            prompt,
            choices.map(([text], i) => ['claim' + i, resolve(text, r)]),
            (a) => {
              const i = +a.slice(5);
              const replies = lines.map(([text], j) => ['proof' + j, resolve(text, r)]);
              r.ask(who || 'The evidence', resolve(choices[i][0], r) + '  ·  What supports it?', replies, (b) => {
                const j = +b.slice(5);
                if (fit(i, j, r)) {
                  if (mark) r.d[mark] = i * 10 + j;
                  r.say(typeof success === 'function' ? success(i, j, r) : success, () => r.done(s.i, i * 10 + j));
                } else {
                  r.w.tries = (r.w.tries || 0) + 1;
                  r.save();
                  r.say(failure?.(i, j, r) || resolve(choices[i][1], r) || resolve(lines[j][1], r));
                }
              });
            },
          );
        };
        r.say(opening, first);
      },
      proof: { choices, lines, fit },
    },
  );
  return stage;
}

// Track a change of state while exploring. These sites need no E press
// when the cat is already doing the thing the characters agreed on.
export function witness(at, title, prop, test, note, text, inspect, extra = {}) {
  return site(at, title, extra.label || 'Take a closer look', prop, note, text, {
    test: (r, s) =>
      Math.hypot(r.p.pos.x - s.point.x, r.p.pos.z - s.point.z) < (extra.rangeOfTest || 0.64) && test(r, s),
    use: (r) => r.say(inspect),
    ...extra,
  });
}

// An experiment can distinguish how two alternatives differ. Mark the
// prediction before an intervention or leave the stake at zero.
export function study({
  at,
  title,
  label,
  prop,
  who,
  rule,
  actions,
  outcomes,
  require,
  goal,
  note,
  result,
  mark,
  answer,
  wrong,
}) {
  const seen = (r) => r.w.seen || 0;
  const notes = (r) => [
    rule,
    ...actions.flatMap(([name], i) => (seen(r) & (1 << i) ? [name + ' · ' + show(outcomes[i], r)] : [])),
  ];
  const specimen = site(at, title, label, prop ?? 'balance', note, null, { who, indicator: (r) => r.w.turn ?? 0 });
  const problem = {
    require,
    actions,
    answer,
    notes,
    use(r, s) {
      const options = actions.map(([name], i) => ['set' + i, name, seen(r) & (1 << i) ? 'observed' : '']);
      if (require(seen(r), r)) options.push(['result', goal]);
      r.ask(who, rule, options, (id) => {
        if (id === 'result') {
          if (!answer) return finish(r, s);
          r.ask(
            who,
            answer[0],
            answer[1].map((line, i) => ['test' + i, line]),
            (response) => {
              const ix = +response.slice(4);
              if (ix === show(answer[2], r)) finish(r, s);
              else {
                r.w.missed = (r.w.missed || 0) + 1;
                r.save();
                r.say(wrong[ix]);
              }
            },
          );
          return;
        }
        const ix = +id.slice(3);
        r.w.seen = seen(r) | (1 << ix);
        r.w.turn = ix + 1;
        chime(ix % 4);
        actions[ix][1]?.(r);
        r.save();
        r.say(outcomes[ix]);
      });
    },
  };
  function finish(r, s) {
    if (mark) r.d[mark] = seen(r);
    r.say(result, () => r.done(s.i));
  }
  return { ...field(specimen), problem };
}
export function distinct(mask) {
  let n = 0;
  while (mask) {
    mask &= mask - 1;
    n++;
  }
  return n;
}

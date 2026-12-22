// May's counting carpet. Work with your feet, leaving impressions on the
// actual floor. The machine accepts every consistent reconstruction.
import { field, site } from './chapters.js';
import { chime, sfx } from './sound.js';
import { printTray } from './print-tray.js';
import { fieldView } from './field-view.js';

const catCount = (s) => s.split('c').length - 1;
export function counting({
  at,
  title,
  layout,
  rows,
  cols,
  rule,
  check,
  success,
  note,
  record,
  tail,
  cell = 0.608,
}) {
  const n = layout.length,
    initial = layout.join('');
  if (initial.length !== n * n || rows.length !== n || cols.length !== n) throw Error('Bad plate dimensions');
  const grid = (s) => Array.from({ length: n }, (_, i) => s.slice(i * n, i * n + n));
  const lines = (s) => [
    ...grid(s),
    ...grid(s).map((_, i) =>
      grid(s)
        .map((t) => t[i])
        .join(''),
    ),
  ];
  const targets = rows.concat(cols);
  const count = (s) => lines(s).map((str, i) => [targets[i], catCount(str), !str.includes('.')]);
  const valid = (s) =>
    !s.includes('.') && count(s).every(([k, v]) => k === v) && (!check || check(grid(s), lines(s)));
  const state = (r) =>
    r.w.ink?.length === initial.length && typeof r.w.ink === 'string' && /^[cr.]+$/.test(r.w.ink)
      ? r.w.ink
      : initial;
  const half = (n * cell) / 2;
  let tray, view;
  function position(r) {
    const { x, z } = r.sites[0].point;
    const i = Math.floor((r.p.pos.x - x + half) / cell),
      j = Math.floor((r.p.pos.z - z + half) / cell);
    return i < 0 || j < 0 || i >= n || j >= n ? -1 : i + j * n;
  }
  const mark = (r) => (r.p.form === 'cat' ? 'c' : 'r');
  const instructions =
    'Fill the paper with both sizes of print. Each edge shows red cat prints so far and the number wanted in that line. Brass staples hold the original prints.';
  const control =
    'Step on a square and press it. Press with the same paw to lift the ink, or use the other one to stamp over it.';
  const action = site(at, title, 'Read the counting carpet', null, note, null, {
    height: 0.5,
    radius: (half + 0.53) * 1.415,
  });
  const problem = {
    carpet: { n, initial, cell, valid, position },
    notes: (r) =>
      [
        instructions,
        control,
        rule,
        'Rows · ' + rows.join('  ') + '    Columns · ' + cols.join('  '),
        'On the paper · ' +
          grid(state(r))
            .map((row) => [...row].map((k) => (k === 'c' ? '●' : k === 'r' ? '○' : '–')).join(''))
            .join(' / '),
      ].filter(Boolean),
    begin(r) {
      const p = r.sites[0].point;
      tray = printTray(r.ctx.group, p, n, cell, initial);
      view = fieldView(p, tray.side);
      tray.draw(state(r), count(state(r)));
    },
    stop() {
      tray?.dispose();
      tray = null;
      view?.clear();
      view = null;
    },
    update(r, dt, t) {
      tray.update(position(r), t);
    },
    frame: (r) => view?.get(r.p),
    prompt(r) {
      const k = position(r);
      if (valid(state(r))) return 'Lift the paper';
      if (k < 0) return 'Read the counting carpet';
      if (initial[k] !== '.') return 'Inspect the staple';
      return state(r)[k] === mark(r)
        ? 'Lift this print'
        : r.p.form === 'cat'
          ? 'Stamp a red cat paw'
          : 'Stamp a green rat paw';
    },
    use(r) {
      const k = position(r),
        s = state(r);
      const finish = () => {
        if (record) r.d[record] = state(r);
        sfx.ok();
        r.say(success, () => r.done(0));
      };
      if (valid(s)) return finish();
      if (k < 0 || initial[k] !== '.')
        return r.say([instructions, control, rule].filter(Boolean), null, 'On the carpet');
      const m = mark(r),
        v = s[k] === m ? '.' : m;
      const next = s.slice(0, k) + v + s.slice(k + 1);
      r.w.ink = next;
      if (v === '.') sfx.move();
      else chime(v === 'c' ? 0 : 2);
      tray.draw(next, count(next));
      r.save();
      if (valid(next)) return finish();
      if (!next.includes('.')) {
        if (count(next).some(([t, a]) => t !== a))
          r.tell('A knot in the ribbon', 'The counters still disagree.', 2.5);
        else r.tell('A crease in the paper', tail || rule, 3);
      }
    },
  };
  return { ...field(action), problem };
}

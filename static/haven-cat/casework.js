// Put a case to a witness. Examining an object and offering it as
// evidence are separate actions, so reading everything is always safe.
import { site, field, resolve, member } from './chapters.js';
import { sfx } from './sound.js';
import { at } from './details.js';
import { box, flat } from './engine.js';
import { releaseModel } from './field-view.js';

const bit = (i) => 1 << i;
function pin(parent, s) {
  const g = at(s.point.x + 0.112, s.point.y + 0.017, s.point.z + 0.086, -0.27, parent);
  const brass = flat(0xeabc69, { metalness: 0.5, roughness: 0.44 });
  const ribbon = flat(0x167358);
  box(g, 0.031, 0.004, 0.113, ribbon, 0, 0.003, 0.012);
  box(g, 0.027, 0.009, 0.123, brass, 0, 0.008, 0.014);
  box(g, 0.043, 0.008, 0.019, brass, 0, 0.012, -0.039);
  return g;
}
export function exhibit({ title, clues, take = 2, judge, question, accept, decline, success, note, record }) {
  const [where, who, task, action, prop] = judge;
  const mask = (r) => r.w.tags || 0;
  const indices = (r) => clues.flatMap((_, i) => (mask(r) & bit(i) ? [i] : []));
  const selected = (r) => indices(r).map((i) => clues[i][1]);
  const seen = (r, i) => (r.w.seen || 0) & bit(i);
  const objects = clues.map(([spot, name, prop, text, entry, opts], i) =>
    site(
      spot,
      opts?.title ?? (i ? null : title),
      (r) => (!seen(r, i) ? 'Inspect ' + name : mask(r) & bit(i) ? 'Unmark ' + name : 'Mark ' + name),
      prop,
      entry,
      text,
      { radius: 0.819, view: true, ...opts },
    ),
  );
  const closer = site(where, task, action ?? 'Put your case', prop ?? (member(who) ? who : 'book'), note, null, {
    who,
  });
  let pins = [];
  return {
    ...field(...objects, closer),
    need: 1,
    held: (r) => (indices(r).length ? 'Marked · ' + selected(r).join(' + ') : ''),
    problem: {
      case: { clues, take, accept },
      layout(r) {
        for (const p of pins) releaseModel(p);
        pins = indices(r).map((i) => pin(r.ctx.group, r.sites[i]));
      },
      stop() {
        for (const p of pins) releaseModel(p);
        pins = [];
      },
      notes(r) {
        return [
          resolve(question, r),
          'After inspecting a piece, touch it again to mark or unmark it.',
          ...clues.flatMap((c, i) =>
            seen(r, i) ? [(mask(r) & bit(i) ? '◆ ' : '') + c[1] + ' · ' + resolve(c[4], r)] : [],
          ),
        ];
      },
      use(r, s) {
        const i = s.i,
          chosen = indices(r);
        if (i === clues.length) {
          if (chosen.length !== take) return r.say(question);
          if (accept(chosen, r)) {
            if (record) r.d[record] = chosen.join(',');
            for (const j of chosen) r.note(j);
            sfx.ok();
            r.say(typeof success === 'function' ? success(chosen, r) : success, () => r.done(i));
          } else {
            r.w.doubts = (r.w.doubts || 0) + 1;
            r.save();
            r.say(decline(chosen, r));
          }
          return;
        }
        if (!seen(r, i)) {
          sfx.page();
          r.say(s.text, () => {
            r.w.seen = (r.w.seen || 0) | bit(i);
            r.save();
          });
          return;
        }
        if (chosen.length >= take && !(mask(r) & bit(i)))
          return r.tell('Already marked', selected(r).join(' · '), 2);
        r.w.tags = mask(r) ^ bit(i);
        sfx.pick();
        r.save();
        const newest = selected(r);
        r.tell(newest.length ? 'Marked ' + newest.length + ' of ' + take : 'Marks removed', newest.join(' · '), 2);
      },
    },
  };
}

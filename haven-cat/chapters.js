// Tools for writing the society's field investigations. A page can be
// worked from both ends. Stage boundaries are changes to the world, not
// screens, score checks or places the animal must go to advance a clock.
export const site = (at, title, label, prop, note, text, options = {}) => ({
  at,
  title,
  label,
  prop,
  note,
  text,
  ...options,
});
export const found = (at, title, label, prop, note, text, options) =>
  site(at, title, label, prop, note, text, options);
export const member = (name) =>
  [
    'Sable',
    'Kite',
    'Finch',
    'Minnow',
    'Tuck',
    'Gilly',
    'Family',
    'Nettle',
    'Briar',
    'Rye',
    'Ash',
    'Clary',
    'Marl',
  ].includes(name);
export const meet = (at, who, title, text, note, options) =>
  site(at, title, 'Talk to ' + who, member(who) ? who : null, note, text, { who, ...options });
export const storyPage = (title, day, ...stages) => ({
  title,
  day,
  stages: stages.map((s) => (s.sites ? s : field(s))),
});
export const field = (...sites) => ({ sites });
// Distinct playable scenes for the consequences of a decision. Keep
// their indices stable so old notebooks can still quote the right scene.
export const during = (only, ...steps) => steps.map((s) => ({ ...(s.sites ? s : field(s)), only }));
export const either = (...sites) => ({ sites, need: 1 });
export const bond = (id, at, who, title, prompt, options, note, extra = {}) => ({
  ...meet(at, who, title, null, note),
  label: extra.label || 'Answer ' + who,
  branch: { id, prompt, options },
  ...extra,
});
export const trial = (at, title, label, prompt, answers, note, options = {}) => ({
  ...site(at, title, label, 'note', note, null),
  trial: { prompt, answers },
  ...options,
});
export function wager(at, who, title, prompt, sides, extra = {}) {
  return {
    ...meet(at, who, title, null, null),
    label: 'Make a prediction',
    prediction: { prompt, sides },
    ...extra,
  };
}
export const hop = (at, title, note, text, dir = 0, options = {}) =>
  site(at, title, 'Examine the sill', 'ribbon', note, text, { hop: true, dir, ...options });
export const signal = (at, title, form, note, text, options = {}) =>
  site(at, title, 'Listen', 'bell', note, text, { call: form, ...options });
export const work = (title, at, prop, problem, options = {}) => ({
  ...field(
    site(at, title, problem.label || 'Inspect the mechanism', prop, problem.note, problem.opening, options),
  ),
  problem,
});
export const line = (who, text) => [who, text];
// Text may depend on a previous promise, bet, or demonstration.
export const resolve = (val, run) => (typeof val === 'function' ? val(run) : val);
export const lines = (text, who = 'Lighthaven') => {
  if (!text) return [];
  if (typeof text === 'string') return [[who, text]];
  return text.map((t) => (typeof t === 'string' ? [who, t] : t)).filter((a) => !!a[1]);
};
export const colour = (id, yes, no) => (r) => (r.d[id] ? yes : no);

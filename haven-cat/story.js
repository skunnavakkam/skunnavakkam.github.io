// The journal gives places to investigate, not a list of things to play.
import { W } from './world.js';
import { P } from './player.js';
import { blankets } from './rooms.js';
import { createSaveFiles } from './saves.js';
import { readWallet } from './mana.js';
import { readBook } from './after-state.js';
export const flags = {},
  inv = { cheese: 0, delivered: 0 };
export const story = {
  book: null,
  landing: null,
  burrow: null,
  seconds: 0,
  chapter: 0,
  wallet: readWallet(),
  selected: null,
  ending: false,
  writing: true,
  slot: 0,
};
// Destinations are neighbourhoods. Never send a player straight to a cache,
// the way into the deck, or a switch. Once there the tools are their own.
const deck = [-3.115, 24.92],
  terrace = [15.442, 32.548],
  stage = [-20.25, 41.48];
const task = (id, title, at, after = '', search = 4.55, other = null) => ({ id, title, at, after, search, other });
export const chapters = [
  {
    title: 'Two Blackouts',
    tasks: [
      task('met', 'Meet Lumen by the gazebo', 'lumen', '', 1.25),
      task('notice', 'Read the odds in Aumann Hall', [2.987, 16.979], 'met', 2.81),
      task('visit', 'Find Quorum at the garden deck', deck, 'notice'),
    ],
    end: [
      ['Quorum', 'The panel is common property. Three votes to open it. My nieces have two of them.'],
      ['Quorum', 'We were going to vote over supper, but they hid all the cheese when the ladders came out.'],
      [
        'Quorum',
        'Pip left hers with a book. Dot took hers to Rat Park for a nap. Mine was in Bayes. Somewhere cold.',
      ],
      ['Quorum', 'Bring back supper and we’ll have our meeting. Save the sharp one for me.'],
    ],
  },
  {
    title: 'Cheese for the Quorum',
    tasks: [
      task('cheese1', 'Pip’s share · Aumann Hall', [5.05, 1]),
      task('cheese2', 'Dot’s share · Rat Park', [-10.705, 43.435]),
      task('cheese3', 'Quorum’s share · Bayes House', [1.945, 35.845]),
      task('quorum', 'Bring supper back to Quorum', deck, 'supper'),
    ],
    end: [
      ['Quorum', 'Three votes for opening the panel. Three against any further business until we finish chewing.'],
      ['Quorum', 'They put a new lock on the cover after the first outage. Dot thinks she can open it.'],
      ['Dot', 'Already did.'],
    ],
  },
  {
    title: 'The Tea Break',
    tasks: [
      task('paid', 'Inspect the panel under the deck', deck),
      task('tested', 'Recreate tea at Bayes and on the terrace', [4.13, 34.695], 'paid', 4.55, [18.39, 32.165]),
      task('account', 'Compare notes with Lumen on the terrace', terrace, 'tested'),
    ],
    end: [
      ['Lumen', 'I was so sure about Quorum. All I saw was a rat by a switch. I never asked which came first.'],
      ['Lumen', 'There’s another tea break tonight. People will want a warm place to sit.'],
      ['Lumen', 'I remember when the tables out here had flames in the middle. I lost a perfectly good eyebrow.'],
    ],
  },
  {
    title: 'The Night Shift',
    tasks: [
      task('valve', 'Trace the old pipes on the terrace', [18.505, 30.67]),
      task('fire', 'Light the garden fire tables', [18.045, 34.58], 'valve'),
    ],
    end: [
      ['Lumen', 'There’s the tea bell. And look up. Every bulb is still lit.'],
      ['Lumen', 'They’re bringing the ladders over after the morning meeting in Rat Park. It’s our last chance.'],
      [
        'Lumen',
        'They put the day’s corrections up on that big screen before breakfast. There’s still room for one more.',
      ],
    ],
  },
  {
    title: 'The Morning Update',
    tasks: [
      task('climb', 'Reach the screen in Rat Park', stage),
      task('stage', 'Tell the room what happened', stage, 'climb'),
    ],
    end: [
      [
        'Quorum',
        'The ladders are going back in the shed. Pip and Dot have already started a club under the deck.',
      ],
      ['Lumen', 'Someone’s rubbed out the odds on the whiteboard. They’ve written one more question.'],
      ['Lumen', '“Who keeps leaving the windows open?”'],
    ],
  },
];
export function introduction() {
  return [
    [
      'Lumen',
      'You’re up. Good. The garden went dark twice yesterday. They’ve left it off. Both times I saw a rat by the switch.',
    ],
    [
      'Lumen',
      'I told the people at the front desk. This morning they measured the gaps under the deck. They’re sealing it tomorrow morning.',
    ],
    ['Lumen', 'Quorum lives down there with his nieces. I didn’t think they’d lose their home over this.'],
    ['Lumen', 'Everyone in Aumann Hall has a theory. They’re taking bets on a whiteboard by the south door.'],
  ];
}
export const cheese = ['cheese1', 'cheese2', 'cheese3'];
const extras = [
  'metBobbin',
  'freedPost',
  'bobbinHome',
  'bobbinTea',
  'mouseBook',
  'sleptUntilMorning',
  'relay',
  'ribbon',
  'rhythm',
  'pantry',
  'echo',
  'bowling',
  'cups',
  'transformed',
  'backToCat',
  'koi',
  'betRat',
  'betLoad',
  'betOpen',
  'single',
  'heater',
  'pair',
  'retract',
  'report',
  'wrongTheory',
  'heardSong',
  ...cheese.map((k) => 'gave' + k),
];
const all = chapters.flatMap((c) => c.tasks);
const keep = new Set([...all.map((t) => t.id), ...extras, ...blankets.map((_, i) => 'nap' + i)]);
export const current = () => chapters[story.chapter];
export const pastDawn = () => story.chapter === chapters.length && !!flags.stage;
export const journal = { page: null, routes: [], follow: null };
export const page = () => (pastDawn() ? journal.page : null);
export const visible = () =>
  (current()?.tasks || page()?.tasks || []).filter(
    (t) => !t.after || (t.after === 'supper' ? cheese.every((id) => flags[id]) : flags[t.after]),
  );
export const active = () => visible().filter((t) => !flags[t.id]);
export function destination(t) {
  if (!t?.at) return null;
  return Array.isArray(t.at) ? t.at : W.spots[t.at];
}
export function searchAreas(t) {
  const at = destination(t);
  if (!at) return [];
  return t.other ? [at, t.other] : [at];
}
export function distance(t) {
  const a = destination(t);
  return a ? Math.hypot(a[0] - P.pos.x, a.at(-1) - P.pos.z) : 0;
}
// Society investigations follow only the lead the player chose. Opening a
// map or reading the journal alone should never pin the next clue.
export function investigating() {
  const entry = page();
  return !!story.book && entry?.focus === 'windows' && !entry.complete;
}
export function tracked(request = false) {
  const tasks = active(),
    pinned = tasks.find((t) => t.id === story.selected);
  if (pinned) return pinned;
  if (!request && investigating()) return null;
  const next = tasks.reduce((a, b) => (!a || distance(b) < distance(a) ? b : a), null);
  story.selected = next?.id ?? null;
  return next;
}
export function inventory() {
  inv.delivered = cheese.filter((id) => flags['gave' + id]).length;
  inv.cheese = cheese.filter((id) => flags[id] && !flags['gave' + id]).length;
}
export function observations() {
  if (page()) return page().notes.slice();
  const notes = [];
  if (flags.notice)
    notes.push('The garden went dark at 4:03 and 8:02. They want to seal the deck in the morning.');
  if (flags.betRat) notes.push('I put my paw print beside “chewed cable”.');
  else if (flags.betLoad) notes.push('I put my paw print beside “overload”.');
  else if (flags.betOpen) notes.push('I kept my mana. Two sightings are thin evidence.');
  if (flags.visit) notes.push('Quorum says he ran to the switch after the garden went dark.');
  if (story.chapter === 1)
    notes.push(
      '“Pip left hers with a book. Dot took hers to Rat Park for a nap. Mine was in Bayes. Somewhere cold.”',
    );
  if (flags.ribbon) notes.push('The loose program puts both blackouts at the start of a tea break.');
  if (flags.rhythm) notes.push('The pianist played through both blackouts.');
  if (flags.bowling) notes.push('The gym clock kept time. Only the garden lost power.');
  if (flags.echo) notes.push('The night clerk logged a call from Quorum one minute after the lights went out.');
  if (flags.cups) notes.push('The patio heater was out for both tea breaks.');
  if (flags.paid)
    notes.push(
      'Under the deck, the cables are intact. Both failures happened at tea. The kitchen and terrace share a circuit.',
    );
  if (flags.single) notes.push('Kettle alone → lights stay on.');
  if (flags.heater) notes.push('Patio heater alone → lights stay on.');
  if (flags.pair) notes.push('Kettle and heater together → lights go out.');
  if (flags.fire) notes.push('Fire tables and tea → the garden stays lit.');
  if (flags.stage) notes.push('The gap stays open. Quorum’s family can stay.');
  return notes;
}
function valid(s) {
  return (
    s &&
    Number.isInteger(s.chapter) &&
    s.chapter >= 0 &&
    s.chapter <= chapters.length &&
    s.flags &&
    typeof s.flags === 'object' &&
    !Array.isArray(s.flags)
  );
}
function migrate(old, original = false) {
  if (!valid(old)) return null;
  if (old.edition === 4) {
    if (!old.book?.routes?.windows || old.chapter !== chapters.length || old.flags.stage !== true) return null;
    return old;
  }
  if (old.book) return null;
  if (old.edition === 3) return old;
  const f = { ...old.flags };
  // Keep saved afternoons, optional accomplishments and completed chapters.
  // Old pantry progress covered a whole supper in one visit.
  if (f.pantry || f.paid || (!original && f.quorum)) for (const id of cheese) f[id] = true;
  if (f.paid || f.quorum || old.chapter > 1) {
    f.quorum = true;
    for (const id of cheese) {
      f[id] = true;
      f['gave' + id] = true;
    }
  }
  if (original) {
    if (f.b1) f.bowling = true;
    if (f.b2 || f.b3) f.echo = true;
    if (f.b4 || f.b5) f.cups = true;
    if (f.stage) f.climb = true;
  }
  for (const t of chapters.slice(0, old.chapter).flatMap((c) => c.tasks)) f[t.id] = true;
  if (f.tested) f.pair = f.heater = f.single = true;
  if (f.paid) f.relay = true;
  return { chapter: old.chapter, flags: f, edition: 3 };
}
function apply(state) {
  for (const k of Object.keys(flags)) delete flags[k];
  story.chapter = state?.chapter || 0;
  story.wallet = readWallet(state?.wallet);
  story.book = state?.book ? readBook(state.book) : null;
  story.landing = state?.landing ?? null;
  story.burrow = state?.burrow ?? null;
  story.seconds = state?.seconds ?? 0;
  story.selected = null;
  story.ending = false;
  for (const id of keep) if (state?.flags[id] === true) flags[id] = true;
  inventory();
}

export const { save, checkpoint, restore, switchStory, newGame, titleFiles, beginFile, listSaves, renameSave, exportSave, importSave, rehearse } =
  createSaveFiles({ story, flags, chapters, keep, migrate, apply });

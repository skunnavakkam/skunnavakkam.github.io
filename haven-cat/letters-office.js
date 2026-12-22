// The post office is independent of the renderer. A delivered letter changes
// the playable scene, the diary and the save together. No cutscene queue can
// carry an old reply across a change of file.
import { history } from './letters-history.js';
import { mailbag, record } from './letters-state.js';
import { districts, places } from './letters-places.js';
import { press, cup, draft, answer } from './letters-morning.js';
import { weight, chairs, carbon, count } from './letters-guests.js';
import { courier, exchange, echo, compact } from './letters-price.js';
import { spill, hoist, string, channel } from './letters-rain.js';
import { boat, bell, blind, rescue } from './letters-harbor.js';
import { chairsLeft, proof, promise, home, epilogue } from './letters-home.js';

const cases = {
  press,
  cup,
  draft,
  answer,
  weight,
  chairs,
  carbon,
  count,
  courier,
  exchange,
  echo,
  compact,
  spill,
  hoist,
  string,
  channel,
  boat,
  bell,
  blind,
  rescue,
  chairsLeft,
  proof,
  promise,
  home,
};
const opening = [
  [
    'Pencil, very hard',
    'To whoever found my aunt. If she’s too heavy, could you at least bring me the part that answers questions?',
  ],
  [
    'Marzipan',
    'My daughter Pica believes this box can find people. Please don’t tell her it can’t. I’m down to trying it myself.',
  ],
  ['Marzipan', 'My sister Mallow ran the post. Three mornings ago she missed breakfast. Nobody’s seen her since.'],
  ['Marzipan', 'Her letters keep coming. The first one was dated a day ahead. It’s still jammed in the press.'],
  [
    'Marzipan',
    'One told Pica about an accident in Cantor Cottage before it happened. Another came flying down the aisle in Eigenspace.',
  ],
  [
    'Marzipan',
    'Three spare stamps. They buy favors. If anyone offers you a bet, you can afford to be wrong three times.',
  ],
];
const dispatch = [
  'Mallow vanished three mornings ago. Her letters still arrive on time.',
  'Storm seats go to tenants. One return address gets one seat. Mallow was disputing the count.',
  'The new mail goes to the Window Room. Nobody will say where that is.',
  'Two incompatible weather reports. The lower route might flood before the main drain.',
  'Mallow is alive. Her bad foot won’t hold her. The post is carrying people now.',
  'The last dry seats are unassigned. The room has to outlive the secret.',
];

const speech = (rows) =>
  !rows?.length
    ? []
    : (typeof rows[0] === 'string' ? [rows] : rows).flatMap(([who, ...text]) =>
        text.filter(Boolean).map((line) => [who, line]),
      );
const plural = (count) => count + (count === 1 ? ' stamp' : ' stamps');

export function openPost(ctx, paint = () => {}, sound = () => {}) {
  let journal,
    sites,
    revision = 0;
  function sync() {
    const generation = ++revision;
    const { total, stamps, wins, round, complete, leads, title } = mailbag(ctx.state);
    const begun = ctx.state.begun;
    const valid = () => generation === revision;
    const notes = [],
      tasks = [],
      props = [];
    const status = total + ' of 24 letters · ' + plural(stamps);
    const past = (key) => ({ ...ctx.state.book[key] });
    const say = (lines, after) => {
      if (!valid()) return;
      const dialogue = speech(lines);
      const done =
        after &&
        (() => {
          if (valid()) after();
        });
      if (dialogue.length) ctx.say(dialogue, done);
      else done?.();
    };
    // Every choice can be left without making it. Critical information is
    // either on the surface again, or in the journal, after a reload.
    const ask = (who, prompt, choices, back = 'Step away') => {
      if (!valid()) return;
      const buttons = choices.filter(Boolean);
      const replies = buttons.map(([text, , tag], i) => ['letter' + i, text, tag]);
      replies.push(['later', back]);
      ctx.ask(who, prompt, replies, (choice) => {
        if (!valid()) return;
        const i = replies.findIndex(([name]) => name === choice);
        buttons[i]?.[1]();
      });
    };
    const note = (...values) => notes.push(...values.filter(Boolean));
    const put = (where, kind, label, use, attrs = {}) => {
      if (!places[where]) throw Error('Missing postal stop ' + where);
      props.push({ where, kind, label, use, ...attrs, point: places[where] });
    };
    const invite = () => {
      const start = () => {
        if (!valid()) return;
        // On the very first visit follow() creates the route in the book.
        // Its fresh state replaces the temporary state used for the hook.
        if (!ctx.active) ctx.follow();
        if (!ctx.active) return;
        if (!ctx.state.begun) {
          ctx.state.begun = true;
          sync();
          ctx.save();
          ctx.say(speech(opening));
        } else ctx.toast('Dead Letters', journal.title);
      };
      if (complete)
        return ask(
          'Marzipan',
          'The new post is open. Will you stay for the first collection?',
          [['Visit the post again', start]],
          'Keep walking',
        );
      ask(
        'The night post',
        begun
          ? 'Pick up the correspondence here? Your other trail will keep.'
          : 'A red envelope reads “Please return my aunt.” Follow this letter? Your other trail will keep.',
        [[begun ? 'Return to Dead Letters' : 'Open the envelope', start]],
        'Leave it for now',
      );
    };
    const ledger = () =>
      ask(
        'Marzipan',
        plural(stamps) +
          ' left. ' +
          (wins
            ? wins + (wins === 1 ? ' good prediction.' : ' good predictions.')
            : 'A stamp lost is cheaper than a bad decision.'),
        [
          ['Read Pica’s first letter', () => say(opening.slice(0, 3))],
          ['Go back to my other trail', () => ctx.leave()],
        ],
        'Stay on the case',
      );
    const author = (id) => {
      const s = past(id);
      const goal = (area, text) => {
        const [x, z, search] = districts[area];
        tasks.push({ id, title: text, at: [x, z], search });
      };
      function change(delta, dialogue, effect = 'page') {
        if (!valid() || !ctx.active || s.end) return;
        const next = record(id, { ...s, ...delta, time: delta.end ? total + 1 : 0 });
        for (const [field, value] of Object.entries(delta))
          if (next[field] !== value) throw Error('Unknown post setting ' + id + '.' + field + ' ' + value);
        if (s.truth) next.truth = s.truth;
        const lines = speech(dialogue);
        if (next.truth && !s.truth && s.wager > 1) {
          lines.push([
            'Postage',
            s.wager - 1 === next.truth
              ? 'The clerk gives back your stamp and one of her own.'
              : 'Your stamp goes into the relief fund.',
          ]);
        }
        ctx.state.book[id] = next;
        sync();
        if (next.end) ctx.earn(id === 'home' ? 8 : 2);
        else ctx.save();
        if (effect) sound(effect);
        if (id === 'home' && next.end) {
          return ctx.say(lines, () => askAfterDelivery());
        }
        if (lines.length) ctx.say(lines);
      }
      const finish = (end, lines, delta = {}) => change({ ...delta, end }, lines, 'ok');
      function wager(who, prompt, first, second) {
        if (s.wager || s.truth || !stamps) return false;
        const bet = (n) => () =>
          change(
            { wager: n },
            n === 1 ? null : [who, 'One stamp held. Two back if you’re right.'],
            n === 1 ? null : 'move',
          );
        ask(who, prompt, [
          [first, bet(2), '1 stamp'],
          [second, bet(3), '1 stamp'],
          ['Just watch', bet(1)],
        ]);
        return true;
      }
      cases[id]({
        s,
        goal,
        note,
        put,
        ask,
        say,
        change,
        finish,
        wager,
        past,
        stamps,
        wins,
        rat: () => ctx.P.form === 'rat',
        position: () => ctx.P.pos,
      });
    };
    if (!begun) {
      const [x, z, search] = districts.den;
      tasks.push({ id: 'post', title: 'A red letterbox in Darwin Den', at: [x, z], search });
    } else if (complete) {
      epilogue({ put, past, note, stamps, wins, say, ask, leave: () => ctx.leave() });
    } else {
      note(dispatch[round]);
      for (const id of leads) author(id);
    }
    if (!ctx.active || !begun) {
      props.length = 0;
      put('post', 'post', begun ? 'Visit the night post' : 'Read the red envelope', invite);
    } else if (!props.some((entry) => entry.where === 'post')) {
      put('post', 'post', 'Check the postage ledger', ledger);
    }
    journal = {
      title: begun ? title : 'Dead Letters',
      tasks,
      notes,
      history: history(ctx.state.book),
      progress: begun ? status : 'An undelivered letter',
      complete,
    };
    sites = props;
    paint(props);
  }
  function askAfterDelivery() {
    if (!ctx.active || !ctx.state.book.home.end) return;
    ctx.ask(
      'Marzipan',
      'We can take it from here. Will you stay to read the morning post?',
      [
        ['stay', 'Stay for the letters'],
        ['go', 'Return to my other trail'],
      ],
      (reply) => {
        if (reply === 'go') ctx.leave();
      },
    );
  }
  function run(stop, type = 'use') {
    if (!stop || !sites.includes(stop) || !stop[type]) return;
    ctx.clear();
    stop[type]();
  }
  return { sync, run, info: () => journal, stops: () => sites };
}

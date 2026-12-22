import { breakfast } from './supper-breakfast.js';
import { finale, finalNotes } from './supper-feast.js';
import { chairs, chairNotes } from './supper-chair.js';
import { baking, bakeNotes } from './supper-fire.js';
import { contests, cupNotes } from './supper-cup.js';
import { cleanPan, dishes, last } from './supper-state.js';
import { angle, rooms, spot } from './supper-places.js';
import { first, firstNotes } from './supper-rinds.js';

const cooks = [...first, ...contests, ...baking, ...chairs, ...finale, breakfast];
const memories = [...firstNotes, ...cupNotes, ...bakeNotes, ...chairNotes, ...finalNotes];
const acts = ['Three pieces', 'The Cheese Cup', 'A recipe in butter', 'A place for the cook', 'The Long Table'];

function archive(meals) {
  return meals
    .map((meal, i) => ({
      title: dishes[i][0],
      lines: memories[i](meal, meals),
    }))
    .reverse();
}

const welcome = [
  ['Pip', 'When you came under the deck with our supper, how many pieces of cheese did you have?'],
  ['Pip', 'Three. I counted twice. You gave us all three.'],
  ['Dot', 'Our new school starts with a feast. Uncle wants us to cook for everybody. You’re everybody too.'],
  ['Pip', 'We’re practising on this bit of cheddar. Dot gets very cross if you cut it in half.'],
  ['Dot', 'Because YOU get all the good bits.'],
];
export function openKitchen(ctx, render = () => {}) {
  let nodes = [],
    page,
    tick = 0;
  function sync(movement) {
    const s = ctx.state;
    const { pan: p, round, meals } = s;
    const token = ++tick;
    const live = () => s === ctx.state && token === tick;
    const active = ctx.active;
    nodes = [];
    page = {
      title: s.begun ? dishes[round][0] : 'The Long Table',
      tasks: [],
      notes: [],
      history: archive(meals),
      progress: round === last ? 'Supper served' : acts[Math.floor(round / 4)],
      complete: round === last,
    };
    function changed(motion = 'touch', reward = 0) {
      if (!live()) return false;
      sync(motion);
      if (reward) ctx.earn(reward);
      else ctx.save();
      return true;
    }
    function ask(who, question, options, done, back = 'Step away') {
      if (!live()) return;
      ctx.ask(who, question, [...options, ['back', back]], (id) => {
        if (live() && id !== 'back' && options.some(([key]) => key === id)) done(id);
      });
    }
    function add(key, where, kind, label, use, paint = {}) {
      const node = {
        key,
        at: spot(where),
        kind,
        paint,
        get label() {
          return typeof label === 'function' ? label() : label;
        },
        use:
          use &&
          (() => {
            if (!live()) return;
            ctx.clear();
            use();
          }),
      };
      nodes.push(node);
      return node;
    }
    const k = {
      p,
      get rat() {
        return ctx.P.form === 'rat';
      },
      past: (i) => meals[i] ?? { style: 0, grade: 1, salt: 0, faults: 0 },
      side: (at, n = 4) => angle(at, ctx.P.pos, n),
      add,
      ask,
      note(...lines) {
        page.notes.push(...lines.filter(Boolean));
      },
      task(id, title, where) {
        const [name, at, search] = rooms[where];
        page.tasks.push({ id: 'supper' + round + '_' + id, title: title + ' · ' + name, at, search });
      },
      say(lines, motion = 'touch') {
        if (changed(motion)) ctx.say(lines);
      },
      tell(lines) {
        if (live()) ctx.say(lines);
      },
      tellToast(title, line) {
        if (live()) ctx.toast(title, line, 3.15);
      },
      bump(title, line, motion = 'touch') {
        if (changed(motion)) ctx.toast(title, line, 3.35);
      },
      sour() {
        p.faults = Math.min(255, p.faults + 1);
      },
      serve(style, grade, lines, salt = 0) {
        if (!live() || round === last) return;
        meals.push({ style, grade, salt, faults: p.faults });
        s.pan = cleanPan(++s.round);
        if (changed('plateReady', s.round === last ? 8 : 2)) {
          const ready = tick;
          // Retain the family's current position for the last lines. The
          // next chapter is already safe on disk if the player closes the tab.
          ctx.say(lines, () => {
            if (ctx.state !== s || ready !== tick || !ctx.active) return;
            render(nodes, 'serve');
            if (s.round === last)
              ctx.ask(
                'Pip',
                'There’s breakfast here tomorrow. And after that, too.',
                [
                  ['stay', 'Stay for seconds'],
                  ['leave', 'Go back to the school'],
                ],
                (id) => {
                  if (id === 'leave' && ctx.state === s && ready === tick && ctx.active) ctx.leave();
                },
              );
          });
        }
      },
    };
    if (!s.begun) {
      k.task('pantry', 'Why is there a place set for me?', 'pantry');
    } else if (active) {
      cooks[round](k);
      if (round >= 4) {
        // Quiet changes at the original hiding places, never marked as work.
        add(
          'bookmark',
          'shelf',
          'speck',
          'Feel along page ninety-four',
          () =>
            k.tell([
              [
                'Aumann Hall',
                'Same page. Two little buttery half moons by the bottom line. Pip has found someone to read the top half.',
              ],
            ]),
          { scale: 0.747 },
        );
        add(
          'blanket',
          'pocket',
          'pocket',
          'Feel the warm seam',
          () =>
            k.tell([
              [
                'Rat Park',
                'One clasp undone, a second pocket stitched alongside the first. Exactly the size of a sleeping rat.',
              ],
            ]),
          { under: true, scale: 0.76 },
        );
      }
      if (round >= 8)
        k.add(
          'keepsake',
          'rack',
          'cup',
          'Look inside the silver cup',
          () => {
            const cup = meals[4];
            k.tell([
              [
                'The Cheese Cup',
                [
                  'A leaf of mint has worked its way inside the silver rim.',
                  'A short dry thread of cheese still joins two handles.',
                  'The sharpest crumb in the house. Nobody’s had the heart to lick it off.',
                  'Three handles, three sets of teeth marks. The cooks shared this one.',
                ][cup.style % 4],
              ],
            ]);
          },
          { wins: meals[4].style === 3 ? 7 : 1 << (meals[4].style % 3), scale: 0.76 },
        );
    }
    if (!active || !s.begun) {
      add('kitchenHost', [-0.263, 0.043, 36.392], 'Pip', null, null, { range: 5.2 });
      add('offer', 'pantry', 'offer', s.begun ? 'Find Pip' : 'Look under the little hat', () => {
        const line = s.begun
          ? 'Sit down with us again? You can go back to the others whenever you like.'
          : 'That was a hat until Dot filled it with custard. Have a bite? You can pick up where you left off later.';
        ask(
          'Pip',
          line,
          [['yes', s.begun ? 'Sit down again' : 'Share the custard']],
          () => {
            // follow() allocates this route on first contact. The preview object
            // used before that is temporary and must never receive the first save.
            if (!active) ctx.follow();
            const joined = ctx.state;
            if (!ctx.active || joined.begun) return;
            joined.begun = true;
            sync();
            ctx.save();
            ctx.say(welcome);
          },
          'Maybe later',
        );
      });
    }
    if (movement !== 'plateReady') render(nodes, movement);
  }
  return {
    sync,
    get nodes() {
      return nodes;
    },
    info() {
      return page;
    },
  };
}

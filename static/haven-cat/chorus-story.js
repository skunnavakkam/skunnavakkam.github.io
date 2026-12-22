import { chapters, journals, last, scratch } from './chorus-state.js';
import { songs } from './chorus-music.js';
import { comeback, nextPassage } from './chorus-take.js';
import { areas, homes, path, spot } from './chorus-places.js';
import { overture, sleeveOne } from './chorus-audience.js';
import { wood, sleeveTwo } from './chorus-wood.js';
import { feet, sleeveThree } from './chorus-feet.js';
import { promises, sleeveFour } from './chorus-promises.js';
import { after, sleeveFive } from './chorus-after.js';

const acts = [...overture, ...wood, ...feet, ...promises, ...after];
const memories = [...sleeveOne, ...sleeveTwo, ...sleeveThree, ...sleeveFour, ...sleeveFive];
const opening = [
  [
    'Ozzie',
    'Easy. Those four ivory bits are strong enough for a cat. The little hammers on the back are absolutely delicious and mustn’t be eaten.',
  ],
  [
    'Ozzie',
    'I run the band over in Rat Park. I put this treadle out here because I’m down a musician. Several, if we’re being exact.',
  ],
  ['Ozzie', 'I’ll give you four taps. The bass comes in on five. Hit each tread as its note touches the brass.'],
  ['The treadle', 'D, F, J, K, from the tail to the whiskers. Each plate plays a different note.'],
];
const stumbles = {
  crossed: 'I can hear two different dances. Leave a little air between the steps.',
  short: 'I heard the start of the long notes. I lost the ends.',
  lost: 'I lost the tune. Let me count us back in.',
  early: 'You’re getting ahead of my feet.',
  space: 'Somewhere in there we came apart.',
  next: 'That part’s safe. One more seam to mend.',
};

export function concert(ctx, hooks) {
  let page,
    nodes = [],
    stamp = 0,
    walk,
    call,
    foot = -1;
  function sync(motion) {
    const s = ctx.state;
    if (!motion) foot = -1;
    const { step, sleeves: r, bench: p } = s;
    const connected = ctx.active;
    const rev = ++stamp;
    const live = () => rev === stamp && ctx.state === s;
    page = {
      title: s.begun ? chapters[step] : 'The Back Row',
      complete: step === last,
      progress: journals[Math.floor(step / 4)],
      tasks: [],
      notes: [],
      history: r.map((entry, i) => ({ title: chapters[i], lines: memories[i](entry, r) })).reverse(),
    };
    nodes = [];
    walk = call = null;
    function update(kind = 'touch', reward = 0) {
      if (!live()) return false;
      sync(kind);
      if (reward) ctx.earn(reward);
      else ctx.save();
      return true;
    }
    function tell(lines) {
      if (live()) ctx.say(lines);
    }
    function say(lines) {
      if (update()) ctx.say(lines);
    }
    function toast(title, detail, apply = false) {
      if (apply ? update() : live()) ctx.toast(title, detail, 3.11);
    }
    function ask(who, text, options, done, back = 'Step away') {
      if (live())
        ctx.ask(who, text, [...options, ['back', back]], (choice) => {
          if (live() && choice !== 'back' && options.some(([k]) => k === choice)) done(choice);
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
    function actor(key, where, who, use, label = 'Talk to ' + who, appearance = {}) {
      return add(key, where, who, label, use, appearance);
    }
    function end(lines, choice = 0, extra = 0, line = '') {
      if (!live() || step >= last) return;
      r.push({ choice, extra, line });
      s.bench = scratch(++s.step);
      if (update('end', s.step === last ? 9 : path.includes(step) ? 3 : 2)) {
        const phase = stamp;
        if (s.step === last) hooks.curtain?.();
        ctx.say(lines, () => {
          if (ctx.state !== s || stamp !== phase || !ctx.active) return;
          hooks.build(nodes);
          if (s.step === last)
            ctx.ask(
              'Frida',
              'I’ll stay for one more, if you are.',
              [
                ['yes', 'Stay with the band'],
                ['school', 'Head back to school'],
              ],
              (id) => {
                if (id === 'school' && ctx.state === s && stamp === phase && ctx.active) ctx.leave();
              },
            );
        });
      }
    }
    function task(id, area, what) {
      const [place, x, z, search] = areas[area];
      page.tasks.push({ id: 'br' + step + id, title: what + ' · ' + place, at: [x, z], search });
    }
    function note(text) {
      if (text) page.notes.push(text);
    }
    const cat = () => ctx.P.form === 'cat';
    const playLabel = () => (cat() ? '' : 'The treadle needs four bigger paws');
    function sing(key, spec, done) {
      if (!live()) return;
      if (!cat())
        return tell([['Four treads', 'The keys are too far apart for a rat to stand on all four at once.']]);
      hooks.sing(key, spec, (outcome) => {
        if (live()) done(outcome);
      });
    }
    function compose(key, where, title, voice, subtitle, length, keep, done, scale) {
      const spec = { title, voice, subtitle, length, keep, scale };
      add(
        key,
        where,
        'console',
        () => playLabel() || title,
        () => sing(key, spec, ({ played }) => done(played)),
        { voice },
      );
    }
    function perform(key, where, index, who, label, done, replay = false) {
      const song = songs[index],
        repair = !replay && p.slips > 0;
      const phrase = s.coda || r[22]?.line || r[2]?.line || undefined;
      const reply = {
        access: r[21]?.choice,
        owner: r[21]?.extra,
        offer: r[9]?.choice,
        recommended: !!r[9]?.extra,
      };
      const spec = { song: index, kept: p.kept, repair, reply, phrase, replay, question: r[2]?.line || undefined };
      if (repair) note(who + ' wants to pick up ' + comeback(index, p.kept) + '. The other passages will keep.');
      add(
        key,
        where,
        'console',
        () => playLabel() || (repair ? 'Pick up ' + comeback(index, p.kept) : label),
        () =>
          sing(key, spec, (result) => {
            if (replay || result.ready) return done(result);
            p.kept = result.kept;
            p.slips = Math.min(255, p.slips + 1);
            const again = nextPassage(p.kept) === result.start / song.fold;
            const seam = again ? ' From this bit again?' : ' Shall we go ' + comeback(index, p.kept) + '?';
            const n = stumbles[result.stumble] ?? stumbles.space;
            if (
              result.stumble === 'next' &&
              result.kept !== 7 &&
              result.kept !== 11 &&
              result.kept !== 13 &&
              result.kept !== 14
            )
              say([[who, 'That worked. The next bit we lost is ' + comeback(index, p.kept) + '.']]);
            else say([[who, n + seam]]);
          }),
        { voice: song.voice, song: index },
      );
    }
    const k = {
      p,
      r,
      step,
      s,
      add,
      actor,
      end,
      task,
      note,
      ask,
      tell,
      say,
      toast,
      update,
      compose,
      perform,
      sing,
      get rat() {
        return !cat();
      },
      get pos() {
        return ctx.P.pos;
      },
      get grounded() {
        return ctx.P.onGround && !ctx.P.busy && !ctx.P.hot && !ctx.P.resting && !ctx.P.swimming;
      },
      hear(seq, voice, scale, gap) {
        if (live()) hooks.listen(seq, voice, scale, gap);
      },
      pluck(voice, pitch, lane) {
        if (live()) hooks.pluck(voice, pitch, lane);
      },
      move(fn) {
        walk = fn;
      },
      stepOn(id) {
        const changed = id !== foot;
        foot = id;
        return changed && id !== -1;
      },
      call(fn) {
        call = fn;
      },
      look(bit, lines) {
        p.seen |= bit;
        say(lines);
      },
      sun(n) {
        if (live()) ctx.sun?.(n);
      },
    };
    if (!s.begun) task('case', 'terrace', 'Who left the instrument here?');
    else if (connected) {
      acts[step](k);
      // Old instruments stay at their real stops. They never replace a
      // current clue, pay out twice or appear in a song picker.
      for (let i = 0; i < 9; i++) {
        if (path[i] >= step) continue;
        const where = homes[i],
          [x, , z] = spot(where);
        if (nodes.some((n) => Math.hypot(x - n.at[0], z - n.at[2]) < (n.key.startsWith('again') ? 0.979 : 1.53)))
          continue;
        perform(
          'again' + i,
          where,
          i,
          'Ozzie',
          'Play ' + songs[i].title,
          (result) => {
            const who = ['Ozzie', 'Tess', 'Nibs', 'Frida'][i % 4];
            const response = [
              'I swear there’s still a little woodsmoke in this one.',
              'A starling whistles the last two notes back.',
              'Somebody crosses the floor in their socks.',
              'A drop jumps out of the deepest glass.',
              'Two heels at the far side of the lawn keep time.',
              'The strings keep moving after the last note.',
              'You feel a long, low note in the boards.',
              'A passing tyre hisses on the last offbeat.',
              'The song has an ending. And a very familiar middle.',
            ][i];
            if (result.ready && result.flourish) toast(who + ' joins in', response);
            else toast(songs[i].title, result.ready ? response : 'The tune waits here if you’d like another go.');
          },
          true,
        );
      }
    }
    if (!connected || !s.begun) {
      const title = s.begun ? 'Find the band again' : 'Try the little instrument';
      add(
        'hook',
        'coals',
        'console',
        title,
        () => {
          hooks.listen('0231', 'rose', [62, 66, 69, 71], 0.269);
          ask(
            'A rat in a bow tie',
            s.begun
              ? 'We saved your part. Coming back for it?'
              : 'I was hoping somebody would find that. Want to sit in with us? You can pick up your other business any time.',
            [['join', s.begun ? 'Come back to the band' : 'Try a few notes']],
            () => {
              if (!connected) ctx.follow();
              if (!ctx.active || ctx.state.begun) return;
              ctx.state.begun = true;
              sync();
              ctx.save();
              ctx.say(opening);
            },
            'Maybe later',
          );
        },
        { voice: 'rose', range: 7.682 },
      );
    }
    if (motion !== 'end') hooks.build(nodes, !!motion);
  }
  return {
    sync,
    info: () => page,
    get nodes() {
      return nodes;
    },
    walk(dt) {
      walk?.(dt);
    },
    call() {
      call?.();
    },
  };
}

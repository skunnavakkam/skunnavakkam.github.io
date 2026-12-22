// The Field Guide. An optional story played in the same garden and save
// as the school, with no separate interface or rules screen.
import { sfx } from './engine.js';
import { dialog } from './hud.js';
import { route } from './paths.js';
import { done, status, info } from './fieldguide-state.js';
import { cast } from './fieldguide-staging.js';
import { voices } from './fieldguide-voices.js';
import { study, unblocked } from './fieldguide-view.js';
import { book, home, bookAngle, face, range, shift, sin, min, max, abs, cos } from './fieldguide-habitat.js';
import { dawns } from './fieldguide-dawns.js';
import { cuttings } from './fieldguide-cuttings.js';
import { crossing } from './fieldguide-crossing.js';
import { seasons } from './fieldguide-seasons.js';
import { signature } from './fieldguide-signature.js';
import { residents } from './fieldguide-residents.js';
export { readThread } from './fieldguide-state.js';

const stories = [dawns, cuttings, crossing, seasons, signature];
const gate = shift(book, 0, 0, 0.068);
const bookView = { width: 0.61, angle: bookAngle, elevation: 1.196, wide: true };
const lines = (arr) => arr.map((line) => (typeof line === 'string' ? ['You', line] : line));
const speaking = () => dialog.open;
function randomSeed() {
  const bits = new Uint32Array(1);
  crypto.getRandomValues(bits);
  return bits[0] >>> 1 || 1;
}

function gateScene(x) {
  const { state, ctx } = x;
  const finished = state.step === done;
  const atHome = !ctx.awake || state.step === 0 || finished;
  if (atHome) x.pearl(home);
  if (x.d(book) > 1.28) return;
  const label = finished ? 'Open our field guide' : ctx.awake ? 'Take up the field guide' : 'Meet the illustrator';
  x.act(
    gate,
    label,
    () => {
      if (ctx.awake && finished) {
        sfx.page();
        x.say([
          ['Pearl', 'It opens at our page every time. It must be the most popular one.'],
          'Or you could take the pencil out.',
          ['Pearl', 'I could.'],
        ]);
        return;
      }
      const who = ctx.awake ? 'The Field Guide' : 'Pearl';
      x.ask(
        who,
        ctx.awake
          ? 'Shall we go on from where we stopped?'
          : 'My grandmother drew a bird with a bill that rolls up. You can have the first page if you can draw it from life. Care to try?',
        [
          [
            'yes',
            ctx.awake ? 'Keep watching' : 'I want to see the drawing',
            'I can return to my other work in the journal.',
          ],
          ['no', ctx.awake ? 'Leave it for now' : 'I’m just passing through'],
        ],
        (answer) => {
          if (answer !== 'yes') return;
          ctx.follow();
          sfx.page();
        },
      );
    },
    { range: 1.27, glow: 0.42, ...bookView },
  );
}
function beginBook(x) {
  x.pearl(home);
  x.act(
    gate,
    'Look at the drawing',
    () => {
      sfx.page();
      x.pass(
        [
          ['Pearl', 'There. See the little curl?'],
          'That’s a hummingbird.',
          [
            'Pearl',
            'At breakfast he has a straight bill and at supper he puts it away in a roll. Gran watched him for a whole summer.',
          ],
          'Did she see him roll it up?',
          ['Pearl', 'That is exactly the sort of objection that gets a cat invited to illustrate a book.'],
          [
            'Pearl',
            'First good likeness gets the first page. He eats at the red flowers by the pool. Walk softly.',
          ],
        ],
        {},
        { sun: 5 },
      );
    },
    { range: 1.33, glow: 0.41, ...bookView },
  );
}

export function createThread(ctx) {
  const scene = cast(ctx),
    sound = voices();
  let generation = 0,
    local = {},
    work = {},
    elapsed = 0,
    still = 0,
    noise = 0,
    call = null,
    turn = null;
  let portrait = null,
    watch = null,
    clock = 0,
    slice = 0,
    interval = 0;
  const player = ctx.P;
  const coords = () => [player.pos.x, player.pos.z, player.pos.y];
  function sync() {
    generation++;
    local = {};
    work = {};
    turn = watch = portrait = call = null;
    elapsed = still = noise = clock = slice = interval = 0;
    sound.stop();
    scene.begin();
    if (ctx.active && !ctx.state.seed) ctx.state.seed = randomSeed();
  }
  // Build offers afresh from the current pose. The caller draws a glow
  // only for the selected offer, after higher priority interactions.
  function runtime(dt, t) {
    const s = ctx.state,
      current = status(s),
      step = s.step,
      stamp = generation;
    const cat = player.form === 'cat',
      p = coords();
    const eye = shift(p, 0, 0, cat ? 0.239 : 0.08);
    const available =
      !dialog.open &&
      !route.points.length &&
      player.onGround &&
      !player.resting &&
      !player.busy &&
      !player.kick &&
      !player.inWater &&
      !player.hot;
    const valid = () => generation === stamp && ctx.state === s && s.step === step;
    function d(at) {
      return range(p, at);
    }
    function clear(at, r = 0.048) {
      return unblocked(eye, at, r);
    }
    function facing(at, half = 1.753) {
      return d(at) < 0.55 || cos(face(p, at) - player.yaw) > cos(half);
    }
    function draw(id, kind, at, angle, settings) {
      scene.draw(p, t, id, kind, at, angle, settings);
    }
    function pearl(at, params = {}) {
      const h = shift(at, 0.019 * cos(t * 2.37), 0.022 * sin(t * 2.67), 0.023 * sin(t * 3.161));
      draw('Pearl', 'pearl', h, face(at, p), { land: 0.21, ...params });
      return h;
    }
    function listen(name, at) {
      if (ctx.active && d(at) < 6.32 && clear(at)) sound.play(name, at, p, t);
    }
    function look(at, setting = {}) {
      portrait = study(at, p, setting);
      return portrait;
    }
    function act(at, label, use, opts = {}) {
      if (
        !available ||
        (opts.form && opts.form !== player.form) ||
        (opts.calm && still < opts.calm) ||
        d(at) > (opts.range ?? 1.014) ||
        abs(p[2] - at[2]) > (opts.reach ?? 1.189)
      )
        return;
      if ((opts.face && !facing(at, opts.face)) || !clear(at, opts.tolerance)) return;
      // A close-up from directly above a cat on a book is a portrait of
      // the cat's back. Let Pearl notice the obstruction in the world.
      const underfoot = opts.wide && ctx.active && d(book) < (cat ? 0.418 : 0.286);
      if (underfoot && local.askedToMove) return;
      if (underfoot) label = 'Read between my paws';
      const price = d(at) - (opts.priority ?? 0);
      if (turn && turn.price <= price) return;
      turn = {
        price,
        label,
        use() {
          if (!valid() || speaking() || player.busy || !player.onGround) return;
          ctx.clear();
          watch = null;
          if (underfoot) {
            local.askedToMove = true;
            say([
              ['Pearl', 'There’s someone standing on the illustration.'],
              'Oh.',
              ['Pearl', 'A very good likeness, though.'],
            ]);
            return;
          }
          if (opts.width) look(opts.pic ?? at, opts);
          use();
        },
        highlight(time) {
          scene.highlight(at, time, opts.glow);
        },
      };
    }
    function say(text, after) {
      if (!valid()) return;
      ctx.clear();
      if (!text?.length) {
        after?.();
        return;
      }
      ctx.say(lines(text), () => {
        if (valid()) after?.();
      });
    }
    function ask(who, prompt, answers, respond) {
      if (!valid()) return;
      ctx.clear();
      ctx.ask(who, prompt, answers, (reply) => {
        if (valid()) respond(reply);
      });
    }
    function edit(patch) {
      if (!valid() || !ctx.active) return;
      Object.assign(s, patch);
      ctx.save();
    }
    function pass(text = [], fields = {}, settings = {}) {
      if (!valid() || !ctx.active || step >= done) return;
      say(text, () => {
        if (!valid() || !ctx.active) return;
        const old = current.act;
        Object.assign(s, { step: step + 1, proof: 0, guess: 0, from: 0, mistakes: 0 }, fields);
        local = {};
        elapsed = 0;
        turn = watch = portrait = null;
        generation++;
        call = null;
        const next = status(s);
        if (old !== next.act) work = {};
        if (settings.sun != null) ctx.sun(settings.sun);
        if (s.step === done || old !== next.act) ctx.earn(7);
        else ctx.save();
        if (s.step === done) ctx.leave();
      });
    }
    function mark(at, label, text, opts = {}) {
      act(at, label, () => pass(text, opts.set, opts), opts);
    }
    function aside(at, label, text, opts = {}) {
      act(at, label, () => say(text), opts);
    }
    function wager(at, label, who, prompt, choices, respond, opts = {}) {
      act(at, label, () => ask(who, prompt, choices, respond), opts);
    }
    function pause(at, opts = {}) {
      if (!valid()) return;
      watch = { point: [...at], opts, origin: p, form: player.form, limit: clock + (opts.hold ?? 10) };
      look(at, opts);
    }
    function miss(text, patch = {}) {
      if (!valid()) return;
      edit({ mistakes: min(12, s.mistakes + 1), ...patch });
      watch = null;
      say(text);
    }
    const told = (id, title, copy, seconds = 3.12) => {
      if (!available || local[id]) return;
      local[id] = true;
      ctx.toast(title, copy, seconds);
    };
    return {
      ctx,
      p,
      P: player,
      step,
      state: s,
      current,
      id: current.id,
      chapter: current.chapter,
      actNo: current.act,
      cat,
      dt,
      t,
      clock,
      local,
      work,
      call,
      still,
      noise,
      elapsed,
      available,
      watching: watch !== null,
      d,
      clear,
      draw,
      pearl,
      listen,
      look,
      act,
      mark,
      aside,
      say,
      wager,
      ask,
      edit,
      pass,
      pause,
      miss,
      told,
    };
  }

  function update(dt, t) {
    if (!ctx.active && !ctx.awake && range(coords(), book) > 10) {
      if (slice !== 0) scene.begin();
      turn = null;
      slice = 0;
      return;
    }
    if ((dialog.open && portrait) || (ctx.active && dialog.open)) {
      scene.hold(t);
      turn = null;
      return;
    }
    if (!ctx.active && ctx.awake && range(coords(), book) > 3) {
      interval += dt;
      if (interval < 0.049) {
        scene.hold(t);
        return;
      }
      dt = interval;
      interval = 0;
    }
    scene.begin();
    turn = portrait = null;
    clock += dt;
    elapsed += dt;
    slice++;
    const stopped = player.speed < 0.087 && player.onGround && !player.busy && !player.resting;
    still = stopped ? still + dt : 0;
    const loud = player.form === 'cat' ? 1 : 0.49;
    noise = max(0, noise - dt, player.speed * 0.27 * loud, player.onGround ? 0 : loud * 0.77);
    if (call) {
      call.age += dt;
      if (call.age > 5.3) call = null;
    }
    if (
      watch &&
      (watch.form !== player.form ||
        range(watch.origin, coords()) > 0.13 ||
        !player.onGround ||
        player.busy ||
        clock > watch.limit)
    )
      watch = null;
    const x = runtime(dt, t);
    if (watch) portrait = study(watch.point, x.p, watch.opts);
    scene.book(x.p, t, x.state, x.current);
    if (ctx.awake) residents(x);
    if (!ctx.active || x.step === done) gateScene(x);
    else if (!x.step) beginBook(x);
    else stories[x.actNo](x);
    if (dialog.open) turn = null;
  }
  return {
    sync,
    update,
    action: () => turn,
    call() {
      if (!ctx.active || player.busy || dialog.open) return;
      call = { p: coords(), age: 0, cat: player.form === 'cat' };
      noise = call.cat ? 1 : 0.36;
      watch = null;
    },
    get frame() {
      return portrait;
    },
    info: () => info(ctx.state),
    dispose() {
      generation++;
      sound.stop();
      scene.dispose();
    },
  };
}

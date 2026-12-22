import { camera, colliders, segs, floors, rayColliders, sfx } from './engine.js';
import { chime, clack, knockTwice } from './sound.js';
import { dialog } from './hud.js';
import { portrait } from './society-art.js';
import { route } from './paths.js';
import { outings } from './quiet-state.js';
import { room, hook, R, report, field, friend, flag, bell, book, B, C, P } from './quiet-kit.js';
import { alleys } from './quiet-route.js';
import { playingField } from './quiet-field.js';
import { costumeShop } from './quiet-art.js';
import { inspectDesk } from './quiet-desk.js';
import { reconcile, nextStage, resolve } from './quiet-rules.js';
import { stories } from './quiet-story.js';
import { buttonDesk } from './quiet-first.js';
export { readThread } from './quiet-state.js';

const celebration = () =>
  [-18.048, -15.804, -13.564, -11.32].map((x, i) =>
    flag([x, -12.76, 0.485], 'l', null, { scale: 0.81, yaw: Math.PI, celebrate: true, wait: i * 0.14 }),
  );
function school() {
  return field(
    'A place near the front',
    room.screen,
    friend(R, hook, 'Sit with Rook', { hook: true }),
    book([-14.33, -18.78], null, { scale: 1.3, yaw: -0.25 }),
    friend(C, [-13.16, -18.83]),
    friend(P, [-13.87, -11.38]),
    friend(B, [-15.02, -11.49]),
    bell([-14.04, -18.39]),
    celebration(),
  );
}
function invitation(returning, complete) {
  const label = complete ? 'Sit with Rook' : returning ? 'Return to Rook' : 'Meet the street captain';
  return field(
    'A rat at the lectern',
    room.screen,
    friend(R, hook, label, { hook: true }),
    flag([-15.27, -19.04], 'g', null, { scale: 1.34 }),
    bell([-13.86, -18.67]),
    book([-14.33, -18.78], null, { scale: 1.3, yaw: -0.25 }),
    complete && celebration(),
  );
}

export function createThread(ctx) {
  const board = playingField(alleys(colliders, segs, floors), rayColliders, ctx.W.openWindows);
  let art,
    models = [],
    closeUp = null,
    scene,
    epoch = 0,
    silent = false;
  function place(reset, custom) {
    epoch++;
    closeUp = null;
    scene =
      custom ||
      (ctx.active && (nextStage(stories, ctx.state) ?? school())) ||
      invitation(ctx.awake, ctx.state.index === outings);
    // The writing stays after the discovery. Reading it again is a
    // local interaction, independent of whatever the watch is doing.
    if (ctx.active && ctx.state.index > 3 && !scene.items.some((i) => i.revisit))
      scene = { ...scene, items: [...scene.items, buttonDesk(true)] };
    board.deploy(scene, reset);
    art ??= costumeShop(ctx.group);
    models = art.cast(scene.items);
    pose(0, 0);
  }
  function sync() {
    reconcile(stories, ctx.state);
    place(true);
  }
  function pose(dt, t, frozen = false) {
    art.wear(scene.sash, ctx.P);
    board.actors.forEach((actor, i) =>
      art.pose(models[i], actor, t, frozen && !actor.def.celebrate ? 0 : dt, ctx.state.answer),
    );
  }
  function part() {
    const version = epoch;
    ctx.ask(
      R,
      'Keep me company a bit longer?',
      [
        ['out', 'Go back to my other business.'],
        ['stay', 'I’ll stay a little.'],
      ],
      (choice) => {
        if (choice === 'out' && epoch === version && ctx.active) ctx.leave();
      },
    );
  }
  function visit() {
    if (ctx.state.index === outings) {
      const open = ctx.state.decisions.law === 'open';
      ctx.say(
        [
          [
            R,
            open
              ? 'Third lesson today. How to tie a knot without thumbs.'
              : 'Third lesson today. How to find the school if you’ve eaten the directions.',
          ],
          [R, 'You can sit next to me. I saved you a warm chair.'],
        ],
        ctx.active ? farewell() : undefined,
      );
      return;
    }
    const returning = ctx.awake;
    const version = epoch;
    ctx.ask(
      R,
      returning
        ? 'An ear for the Bell War? Your other business will keep.'
        : 'Are those paws available? I need an opponent for the Bell War. I’ll keep your place if you have to go.',
      [
        ['yes', returning ? 'I’m back.' : 'I’m listening.'],
        ['later', 'Another time.'],
      ],
      (choice) => {
        if (choice !== 'yes' || version !== epoch) return;
        if (!ctx.state.seed) ctx.state.seed = 1 + Math.floor(Math.random() * 65535);
        ctx.follow();
        if (!returning && ctx.active && ctx.state.index === 0 && ctx.state.beat === 0) {
          const intro = scene.items.find((i) => i.name === R);
          if (intro) use(intro);
        }
      },
    );
  }
  function farewell() {
    const version = epoch;
    return () => {
      if (epoch === version && ctx.active && ctx.state.index === outings) part();
    };
  }
  function commit(def) {
    const result = resolve(stories, ctx.state, def, ctx.P.form);
    // Save the result now. Keep the speaker in the room until the last
    // subtitle closes. At roll call the four flags go up during the line.
    const speaking = result.deploy && result.lines?.length;
    // Keep the conversation where the ribbon was actually caught.
    // The flag remains the rendezvous if a player resumes an old file.
    let conversation;
    if (def.handoff && result.deploy) {
      const at = board.actorBy(def.name).pos.slice();
      ctx.state.meeting = def.handoff(at);
      const next = nextStage(stories, ctx.state);
      const speaker = next.items.find((i) => i.name === def.name && i.ask);
      speaker.at = at;
      speaker.yaw = Math.atan2(ctx.P.pos.x - speaker.at[0], ctx.P.pos.z - speaker.at[1]);
      next.meetingPoint = speaker.at;
      place(false, next);
      conversation = speaker;
    } else if (result.finished) place(false, { ...scene, items: [...scene.items, ...celebration()] });
    else if (result.deploy && !speaking) place(false);
    const version = epoch;
    const done = speaking
      ? () => {
          if (version !== epoch || !ctx.active) return;
          place(false);
          if (result.finished) part();
        }
      : undefined;
    if (def.sun != null) ctx.sun(def.sun);
    if (result.pay) ctx.earn(result.pay);
    else ctx.save();
    if (result.wood) clack(0.7);
    if (result.feedback) ctx.toast(...result.feedback);
    if (conversation) use(conversation);
    else if (result.lines?.length) ctx.say(result.lines, done);
    else if (result.finished) part();
  }
  function use(def) {
    if (def.hook) {
      ctx.clear();
      return visit();
    }
    if (!ctx.active) return;
    if (!def.fly) ctx.clear();
    if (def.play) {
      board.play(def);
      return;
    }
    if (def.ask) {
      const version = epoch;
      const [who, question, replies] = def.ask;
      if (def.interview) {
        const {
          pos: [x, z],
          y,
        } = board.actorBy(def.name);
        closeUp = portrait({ x, y, z }, def.name, ctx.P.pos);
      }
      ctx.ask(
        who,
        question,
        replies.map(([label], i) => [String(i + 1), label]),
        (key) => {
          if (version !== epoch || !ctx.active) return;
          const choice = replies[Number(key) - 1];
          if (choice) commit({ ...def, ...choice[1] });
        },
      );
      return;
    }
    if (def.kind === 'carving') {
      closeUp = inspectDesk(
        board.actors.find((a) => a.def === def),
        camera,
      );
      sfx.page();
      if (def.revisit) return ctx.say(def.lines);
    } else if (def.cargo === 'pen') clack(0.56);
    else if (def.cargo || def.kind === 'book' || def.kind === 'seal') sfx.page();
    else if (def.ring != null) chime(def.ring);
    else if (def.kind !== 'rat' && !def.signal) sfx.pick();
    commit(def);
  }
  function action() {
    if (!scene || silent || dialog.open || route.points.length) return null;
    const chosen = board.nearest(ctx.P);
    if (!chosen) return null;
    const model = models[board.actors.indexOf(chosen)];
    const version = epoch;
    return {
      label: chosen.stop && chosen.def.role === 'escort' ? 'Come with me' : chosen.def.label,
      highlight: (t) => art?.highlight(model, t),
      use() {
        if (version !== epoch || dialog.open || board.nearest(ctx.P) !== chosen) return;
        if (chosen.def.role === 'escort') {
          ctx.clear();
          return outcome(board.hold(chosen));
        }
        use(chosen.def);
      },
    };
  }
  function outcome(event) {
    if (!event || !ctx.active) return;
    if (event.taps) {
      const { at, reply } = event.taps;
      const x = at[0] - ctx.P.pos.x,
        z = at[1] - ctx.P.pos.z;
      const distance = Math.hypot(x, z);
      const right = camera.matrixWorld.elements;
      knockTwice(reply, (right[0] * x + right[2] * z) / (distance + 0.8), distance);
    }
    if (event.act) {
      // Noticing something shouldn't interrupt a walk or play a pickup cue.
      if (event.act.passive) commit(event.act);
      else use(event.act);
      return;
    }
    if (event.voice) ctx.toast(event.voice, event.detail, event.duration);
    if (event.wood) clack(0.45);
    if (event.alarm) {
      clack(0.79);
      commit(event);
    } else if (event.mark != null) commit({ ...scene.trail.complete, ...event });
    else if (event.noise || event.changed) commit(event);
  }
  function call() {
    if (ctx.active && scene && !silent && !dialog.open && ctx.state.index < outings)
      outcome(board.call(ctx.P, ctx.state));
  }
  function update(dt, t) {
    if (!scene) return;
    const p = ctx.P.pos;
    silent = !board.actors.some((a) => Math.abs(a.pos[0] - p.x) < 27 && Math.abs(a.pos[1] - p.z) < 27);
    ctx.group.visible = !silent || !!scene.sash;
    if (silent) {
      if (scene.sash) art.wear(scene.sash, ctx.P);
      return;
    }
    const frozen = dialog.open || ctx.P.resting;
    if (!dialog.open) closeUp = null;
    if (!frozen) outcome(board.update(dt, ctx.P, ctx.state));
    pose(dt, t, frozen);
  }
  function info() {
    const s = ctx.state;
    const complete = s.index >= outings;
    const story = stories[s.index];
    const current = nextStage(stories, s);
    const notes = [];
    if (current) notes.push(...report(s, current));
    for (let i = s.index - 1; i >= 0 && notes.length < 5; i--) {
      const note = stories[i].note;
      notes.push(typeof note === 'function' ? note(s) : note);
    }
    return {
      title: story?.title ?? 'The Bell War',
      tasks: complete
        ? []
        : [
            {
              id: 'field' + s.index + '-' + s.beat,
              title: current.task,
              at: scene?.meetingPoint ?? current.area,
              search: current.search ?? 4.5,
            },
          ],
      notes,
      progress: complete ? 'School is in session' : 'The Bell War · ' + (s.index + 1) + ' of ' + outings,
      complete,
    };
  }
  function dispose() {
    art?.dispose();
    art = null;
    models = [];
    scene = null;
    epoch++;
  }
  return {
    sync,
    update,
    call,
    action,
    info,
    dispose,
    get frame() {
      return ctx.active && dialog.open ? closeUp : null;
    },
  };
}

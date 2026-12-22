// Run against the local game in an isolated page. All campaign writes belong
// to the tiny context below, never to a visitor’s active thread or file.
import { pathToFileURL } from 'node:url';
import { launch, url, manualTime } from './browser.mjs';

export async function quietBrowserTests() {
  const { createThread, readThread } = await import('./quiet.js');
  const { stories } = await import('./quiet-story.js');
  const { nextStage } = await import('./quiet-rules.js');
  const { alleys, distance } = await import('./quiet-route.js');
  const { THREE, scene, colliders, segs, floors } = await import('./engine.js');
  const { route, stopWalk, walkTo } = await import('./paths.js');
  const game = window.__game,
    { P, W, cam } = game;
  const check = (ok, reason) => {
    if (!ok) throw new Error(reason);
  };
  const group = new THREE.Group();
  scene.add(group);
  let writeCount = 0,
    award = 0,
    prompt = null,
    clock = 0;
  let pause = false,
    unpause;
  const ctx = {
    P,
    W,
    group,
    state: readThread(),
    active: false,
    awake: false,
    clear: stopWalk,
    toast() {},
    sun() {},
    say(lines, end) {
      if (pause) unpause = end;
      else end?.();
    },
    ask(who, line, choices, done) {
      prompt = { who, line, choices, done };
    },
    follow() {
      this.awake = this.active = true;
      thread.sync();
    },
    leave() {
      this.active = false;
      thread.sync();
    },
    save() {
      writeCount++;
    },
    earn(n) {
      award += n;
      this.save();
    },
  };
  const thread = createThread(ctx);
  function restart(raw) {
    stopWalk();
    ctx.state = readThread({ seed: 752, ...raw });
    ctx.follow();
  }
  function tick(n = 1, dt = 0.05) {
    for (let i = 0; i < n; i++) {
      game.step(1, dt, false);
      thread.update(dt, (clock += dt));
    }
  }
  function key(code, down = true) {
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
    );
  }
  function place(x, z, yaw = 0, y = 0) {
    stopWalk();
    P.pos.set(x, y, z);
    P.yaw = yaw;
    P.stanceHeight = null;
    P.loadJump = P.pounce = null;
    P.crouch = P.jumpQueue = 0;
    P.vel.set(0, 0, 0);
    P.onGround = true;
    P.vy = 0;
    cam.tgt.copy(P.pos);
    cam.yaw = yaw - Math.PI;
    tick(10);
  }
  function run(places) {
    key('ShiftLeft');
    for (const [i, [x, z]] of places.entries()) {
      check(walkTo(x, z), 'Could not approach ' + [x, z]);
      let n = 560;
      while (n-- && route.points.length) {
        tick();
        if (i !== places.length - 1 && Math.hypot(x - P.pos.x, z - P.pos.z) < 1.01) break;
      }
      check(n > 0, 'Walking stalled');
    }
    key('ShiftLeft', false);
    tick(2);
  }
  function use(text) {
    const action = thread.action();
    check(action?.label === text, JSON.stringify([text, action?.label, P.pos.toArray(), thread.info().tasks[0]]));
    action.highlight(clock);
    action.use();
    return action;
  }
  try {
    const nav = alleys(colliders, segs, floors);
    const checked = new Set();
    let stages = 0,
      tours = 0;
    for (const [index, story] of stories.entries())
      for (let beat = 0; beat < story.beats.length; beat++) {
        stages++;
        for (const data of [
          {},
          {
            seed: 17,
            habits: { rat: 3, squeak: 4 },
            decisions: {
              door: 'porch',
              runner: 'rat',
              side: 'court',
              snare: 'rail',
              scarf: 'blue',
              kitchen: 'weight',
              prediction: 'leaf',
              watch: 'street',
              writ: 'face',
              sacrifice: 'cover',
              carrier: 'both',
            },
          },
          {
            seed: 122,
            decisions: {
              scarf: 'red',
              snare: 'ivy',
              side: 'garden',
              carrier: 'one',
              prediction: 'gate',
              writ: 'join',
              favor: 'ask',
              judge: 'picket',
            },
          },
        ]) {
          const snapshot = readThread({ index, beat, ...data }),
            stage = nextStage(stories, snapshot);
          restart(snapshot);
          thread.update(0.01, (clock += 0.01));
          const info = thread.info();
          check(info.tasks.length === 1 && info.tasks[0].search >= 4, stage.task + ' has no search area');
          for (const piece of stage.items) {
            const path = piece.path ?? [piece.at];
            const id = JSON.stringify(path);
            if (checked.has(id)) continue;
            checked.add(id);
            for (const [i, from] of path.entries()) {
              if (from[2] == null) check(nav.canStand(from), stage.task + ' blocked at ' + from);
              if (path.length < 2) continue;
              const to = path[(i + 1) % path.length];
              const leg = nav.route(from, to);
              check(
                leg.length && distance(leg.at(-1), to) < 0.16,
                stage.task + ' patrol from ' + from + ' to ' + to,
              );
            }
            if (path.length > 1) tours++;
          }
        }
      }
    ctx.active = ctx.awake = false;
    ctx.state = readThread();
    thread.sync();
    place(-14.68, -17.92, Math.PI);
    use('Meet the street captain');
    prompt.done('later');
    check(!ctx.active && !ctx.awake, 'Declining accepted a thread');
    pause = true;
    use('Meet the street captain');
    prompt.done('yes');
    check(ctx.active && ctx.awake && ctx.state.index === 0 && ctx.state.beat === 1, 'Opening stalled');
    check(
      group.children.some((g) => g.visible && g.name === 'Rook'),
      'The captain walked away mid-sentence',
    );
    check(!group.children.some((g) => g.visible && g.name === 'Cress'), 'The next scene arrived before the reply');
    pause = false;
    unpause();
    tick();
    place(-18.67, -11.07, Math.PI);
    use('Meet Cress');
    const stale = prompt;
    restart({ index: 2, beat: 1 });
    stale.done('1');
    check(!ctx.state.decisions.entry && ctx.state.beat === 1, 'A stale choice crossed slots');
    // The bell is bound even when a nearby sentry has its back turned.
    // The same loop without a call never draws Picket far enough away.
    place(-6.54, 2.21);
    game.action('KeyF');
    thread.call();
    run([
      [-6.71, -2.73],
      [-9, -3.48],
      [-10.42, -1.76],
    ]);
    use('Untie the bell');
    run([
      [-11.53, -3.53],
      [-11.49, -6.11],
      [-12.36, -6.24],
    ]);
    use('Hang it on the porch flag');
    check(ctx.state.index === 3 && ctx.state.decisions.door === 'porch', 'Delivery failed');
    // Approach the actual moving rat with the keyboard. A clean grab
    // is enough, with no invisible timer or second trip to a marker.
    place(-9.91, 3.93, -0.78);
    tick(13);
    const picket = () => group.children.find((g) => g.visible && g.name === 'Picket');
    key('KeyW');
    key('ShiftLeft');
    let frames = 0;
    for (; frames < 90; frames++) {
      const { x, z } = picket().position;
      cam.yaw = Math.atan2(P.pos.x - x, P.pos.z - z);
      tick(1, 1 / 30);
      if (thread.action()?.label === 'Snatch the gold ribbon') break;
    }
    key('KeyW', false);
    key('ShiftLeft', false);
    const caughtAt = picket().position.clone();
    const grab = use('Snatch the gold ribbon');
    check(ctx.state.beat === 1 && prompt.choices.length === 2, 'A clean theft did not open the interview');
    check(caughtAt.distanceTo(picket().position) < 0.02, 'Picket vanished at the catch');
    check(frames < 66, 'The ribbon still requires following Picket');
    grab.use();
    check(ctx.state.beat === 1 && !ctx.state.decisions.ink, 'A repeated grab spent the question');
    tick(3);
    use('Claim an honest answer');
    prompt.done('2');
    check(ctx.state.beat === 2 && ctx.state.decisions.ink === 'blur', 'The question was lost on reopening');
    // Wait along the route and observe the exchange. Walking towards
    // the window must remain possible while it happens.
    restart({ index: 3, decisions: { door: 'lawn' } });
    place(-12.62, 7.56);
    for (let i = 0; i < 230 && !ctx.state.decisions.knocks; i++) tick();
    check(ctx.state.decisions.knocks === 'seen', 'The window exchange could not be witnessed');
    run([[-12.62, 8.65]]);
    use('Snatch the gold ribbon');
    check(prompt.choices.length === 3, 'Watching did not open a new question');
    const oldPrompt = prompt;
    restart(ctx.state);
    oldPrompt.done('3');
    check(ctx.state.beat === 1 && ctx.state.decisions.knocks === 'seen', 'An old interview leaked across saves');
    tick(2);
    use('Claim an honest answer');
    check(prompt.choices.length === 3, 'The extra question did not survive reloading');
    prompt.done('3');
    check(
      ctx.state.beat === 2 && ctx.state.decisions.knocks === 'asked' && !ctx.state.meeting,
      'Could not ask about the taps',
    );
    // The discovery must carry all the way across the threshold to
    // the inscription under a real desk, with no warp into the house.
    key('KeyT');
    key('KeyT', false);
    tick(24);
    check(P.form === 'rat', 'Could not become small at the window');
    run([[-11.46, 10.86]]);
    use('Read the small writing');
    check(ctx.state.index === 4 && ctx.state.decisions.knocks === 'asked', 'Failed to reach the whiteboard');
    const beforeReading = JSON.stringify(ctx.state);
    tick(2);
    use('Look at Button’s drawing');
    check(JSON.stringify(ctx.state) === beforeReading, 'Rereading the sketch advanced the current task');
    // The other patrol is beatable too. Start a walk before the reply
    // and make sure observing it doesn't grab the controls.
    restart({ index: 3, decisions: { door: 'porch' } });
    place(-11.2, 8.16);
    for (let i = 0; i < 230 && picket().position.x > -12.69; i++) tick();
    key('ShiftLeft');
    check(walkTo(-12.23, 8.9), 'No walk to Picket from the other side');
    for (let i = 0; i < 24 && !ctx.state.decisions.knocks; i++) tick();
    check(ctx.state.decisions.knocks === 'seen' && route.points.length, 'Watching stopped the approach');
    for (let i = 0; i < 70 && route.points.length; i++) tick();
    key('ShiftLeft', false);
    use('Snatch the gold ribbon');
    check(prompt.choices.length === 3, 'A small visitor missed the exchange');
    prompt.done('1');
    key('KeyT');
    key('KeyT', false);
    tick(34);
    check(P.form === 'cat', 'Could not return to the cat');
    // Legacy files without a catch stop still meet Picket at the flag.
    restart({ index: 3, beat: 1 });
    place(-14.91, 8.51);
    use('Claim an honest answer');
    check(prompt.choices.length === 2, 'Legacy save lost Picket');
    // The porch, each path segment and the flag are real, walkable meeting places.
    for (let meeting = 1; meeting <= 128; meeting++) {
      const stop = nextStage(stories, readThread({ index: 3, beat: 1, meeting })).area;
      check(nav.canStand(stop), 'Invalid pickup stop ' + meeting);
    }
    // The two other couriers use the same rule. An ambush counts
    // immediately, but a second guard can spoil a clean approach.
    restart({ index: 11, beat: 0, habits: { cat: 4 } });
    place(15.37, 45.206, -2.5);
    use('Slip the pen out');
    check(ctx.state.beat === 1, 'Rook kept the pen');
    restart({ index: 27, beat: 3, decisions: { lead: 'slow' }, habits: { cat: 4 } });
    place(11.37, 44.046, 2.6);
    for (let i = 0; i < 540 && !thread.action(); i++) tick();
    use('Unhook the envelope');
    check(ctx.state.beat === 4 && ctx.state.decisions.lead === 'slow', 'Losing the race lost the letter');
    restart({ index: 15, beat: 1, decisions: { prediction: 'leaf' } });
    place(0.76, 1.45);
    game.action('KeyF');
    thread.call();
    run([
      [6.88, 3.5],
      [6.8, 8.43],
      [1.96, 6.97],
    ]);
    use('Unwind the unguarded Leaf');
    check(ctx.state.decisions.bet === 'leaf', 'Rook’s counter cannot be beaten');
    // The open-window solution is an actual crossing at sill height.
    const sashes = W.openWindows.filter((w) => w.room === 'Darwin Den');
    check(sashes.length, 'No opening in Darwin');
    for (const { x, z, nx, nz } of sashes) {
      const yaw = Math.atan2(-nx, -nz);
      for (const offset of [0, -0.268, 0.268]) {
        restart({ index: 20, beat: 0 });
        place(x + nx * 0.88 - nz * offset, z + nz * 0.88 + nx * offset, yaw);
        cam.yaw = yaw - Math.PI;
        cam.pitch = 0.274;
        key('KeyW');
        tick(3, 1 / 30);
        key('Space');
        key('Space', false);
        tick(85, 1 / 30);
        key('KeyW', false);
        tick(4, 1 / 30);
        if (ctx.state.decisions.passage === 'short') break;
      }
      check(
        ctx.state.decisions.passage === 'short',
        'A real jump did not register at Darwin ' + [x, z, P.pos.x, P.pos.y, P.pos.z],
      );
    }
    // The signed invitation at the school has two very different routes.
    // Follow the long one through its final guard. This must require Button.
    restart({ index: 13, beat: 3, decisions: { side: 'court' }, habits: { rat: 7 } });
    place(11.51, 18.62);
    key('KeyT');
    key('KeyT', false);
    tick(33);
    check(P.form === 'rat', 'Could not change forms');
    run([[5.16, 17.46]]);
    for (let n = 0; n < 70 && thread.action()?.label !== 'Sign in together'; n++) tick();
    use('Sign in together');
    check(ctx.state.beat === 4, 'A companion could not cross the porch');
    // Saving partway through a signed word must preserve the partial reply.
    restart({ index: 12, beat: 1 });
    const spell = nextStage(stories, ctx.state);
    const answer = spell.items.find((i) => i.signal).answer;
    for (const letter of answer) {
      const post = spell.items.find((i) => i.signal === letter);
      place(post.at[0], post.at[1] + 0.37, Math.PI);
      use(post.label);
      restart(ctx.state);
    }
    check(ctx.state.beat === 2 && !ctx.state.answer, 'A signed reply was lost on resume');
    // One final award. Repeating an old click cannot pay it again.
    restart({ index: 29, beat: 7, decisions: { law: 'open' } });
    place(-14.08, -18.09, Math.PI);
    const last = use('Sound the new roll');
    last.use();
    check(
      group.children.filter((node) => node.visible && node.name === 'Leaf flag').length === 4,
      'The four new desks are missing their flags',
    );
    check(award === 8 && thread.info().complete && !thread.info().tasks.length, 'Bad ending');
    check(
      prompt.choices.some(([id]) => id === 'out'),
      'No return to the main quest',
    );
    prompt.done('out');
    check(!ctx.active, 'Could not leave');
    return { stages, placements: checked.size, tours, windows: sashes.length, writeCount, award };
  } finally {
    stopWalk();
    thread.dispose();
    group.removeFromParent();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1120, height: 680 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await manualTime(page);
    await page.goto(url);
    await page.waitForFunction(() => !!window.__game, null, { timeout: 90000 });
    const result = await page.evaluate(quietBrowserTests);
    if (errors.length) throw Error(errors.join('\n'));
    console.log(result);
  } finally {
    await browser.close();
  }
}

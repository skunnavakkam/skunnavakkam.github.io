// Run with a throwaway morning save. The only placement in this walk
// is at the invitation in the lecture hall. Every trip inside the model
// uses the game's actual input, navigation, collision and save paths.
import assert from 'node:assert/strict';
import { launch, url, manualTime } from './browser.mjs';
import { dawn } from './windows-tests.mjs';

export async function paperWalk(verbose) {
  const { episodes } = await import('./windows.js');
  const plan = await import('./paper-plan.js'),
    rail = await import('./paper-drive.js');
  const { readThread } = await import('./paper-state.js');
  const { end, beats } = await import('./paper-book.js');
  const { annexFloor: area } = await import('./annex-space.js');
  const { journal, exportSave } = await import('./story.js');
  const { walkTo, route } = await import('./paths.js');
  const game = window.__game,
    { P: hero, cam: lens, dialog, story, continuation } = game;
  const book = () => story.book.routes.paper;
  const record = new Set(),
    stops = [];
  let actions = 0;
  const detail = () =>
    [
      area()?.story.id,
      game.near,
      hero.form,
      ...hero.pos.toArray().map((n) => +n.toFixed(3)),
      dialog.open ? dialog.lines?.[dialog.index]?.[0] : '',
      book()?.line,
    ].join(' / ');
  function check(ok, label) {
    if (!ok) throw Error(label + ' at ' + detail());
  }
  function tick(n = 1, draw = false) {
    game.step(n, 1 / 30, draw);
    const state = book();
    if (!state || record.has(state.step)) return;
    record.add(state.step);
    if (verbose) console.log(state.step + ' ' + detail());
    check(area() || state.step === end, 'Left the table');
    check(
      JSON.stringify(readThread(state)) === JSON.stringify(state),
      'Noncanonical state ' + JSON.stringify(state),
    );
  }
  function idle(n, condition) {
    for (let i = 0; i < n && !condition(); i++) tick();
    return condition();
  }
  function key(code, down = true) {
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
    );
  }
  function press(code) {
    key(code);
    key(code, false);
    tick(2);
  }
  function chat(choice = 0) {
    for (let i = 0; i < 73 && dialog.open; i++) {
      if (dialog.options) {
        check(choice > 0 && choice <= dialog.options.length, 'Missing reply');
        press('Digit' + choice);
        choice = 0;
      } else press('KeyE');
    }
    check(!dialog.open, 'Still talking');
    tick(3);
  }
  function use(label, choice = 0) {
    check(game.near && (!label || label === game.near), 'Missing prompt ' + label);
    actions++;
    press('KeyE');
    const shot = continuation.active.frame;
    if (shot) {
      check([...shot.eye.toArray(), ...shot.focus.toArray(), shot.fov].every(Number.isFinite), 'Bad framing');
      if (actions % 10 === 1) tick(2, true);
    }
    chat(choice);
  }
  function expect(id) {
    check(area()?.story.id === id, 'Expected ' + id);
  }
  function walk(x, z) {
    check(walkTo(plan.X + x, plan.Z + z), 'Route to ' + x + ',' + z);
    key('ShiftLeft');
    const ok = idle(2400, () => !route.points.length || dialog.open);
    key('ShiftLeft', false);
    tick(6);
    check(ok, 'Still walking to ' + x + ',' + z);
  }
  function run(id, x, z, choice = 0) {
    expect(id);
    if (x !== undefined) walk(x, z);
    use(null, choice);
    tick(26);
    check(area()?.story.id !== id, 'No change at ' + id);
  }
  function shape(form = 'rat') {
    if (hero.form !== form) {
      press('KeyT');
      tick(25);
      check(hero.form === form, 'Expected ' + form);
    }
  }
  function tap(code, n, run = true) {
    if (run) key('ShiftLeft');
    key(code);
    tick(n);
    key(code, false);
    if (run) key('ShiftLeft', false);
    tick(9);
  }
  function face(angle) {
    lens.yaw = angle - Math.PI;
    lens.follow = false;
  }
  function ahead(angle, n) {
    face(angle);
    tap('KeyW', n);
  }
  function hop(x, z) {
    face(plan.yaw(area().pos, [x, z]));
    key('KeyW');
    press('Space');
    key('KeyW', false);
    tick(42);
    if (verbose) console.log('jump', detail());
  }
  function walkRoof(x, z) {
    const pos = area().pos,
      heading = plan.yaw(pos, [x, z]);
    let d = plan.span(pos, [x, z]);
    lens.yaw = 0;
    lens.follow = false;
    const keys = [];
    if (Math.abs(Math.sin(heading)) > 0.328) keys.push(x > pos[0] ? 'KeyD' : 'KeyA');
    if (Math.abs(Math.cos(heading)) > 0.328) keys.push(z > pos[1] ? 'KeyS' : 'KeyW');
    for (const code of keys) key(code);
    const speed = hero.form === 'cat' ? 0.68 : 0.574;
    const limit = Math.ceil((30 * (d + 0.241)) / speed);
    for (let i = 0; i < limit; i++) {
      tick();
      const next = plan.span(area().pos, [x, z]);
      if (next < 0.083 || next > d + 0.001) break;
      d = next;
    }
    for (const code of keys) key(code, false);
    tick(11);
  }
  function drive(to, mask = 8, leave = true, reverse = false) {
    if (!area().rail.driving) {
      check(game.near === 'Take the controls', 'Cannot board');
      press('KeyE');
      tick(39);
      check(area().rail.driving, 'Boarding');
    }
    const code = reverse ? 'KeyS' : 'KeyW';
    key(code);
    key('ShiftLeft');
    let last = null;
    for (let i = 0; i < 1681; i++) {
      const s = book();
      if (typeof to === 'function' ? to(s) : rail.platform(s, reverse ? 0.449 : 2.126)?.id === to) break;
      const point = rail.fork(s, 4.149);
      const lever = point ? (mask & (1 << plan.points.indexOf(point.id)) ? 'KeyD' : 'KeyA') : null;
      if (lever !== last) {
        if (last) key(last, false);
        if (lever) key(lever);
        last = lever;
      }
      tick();
    }
    key(code, false);
    if (last) key(last, false);
    key('ShiftLeft', false);
    tick(89);
    chat();
    if (leave) {
      press('KeyE');
      tick(15);
    }
  }
  // Use the actual invitation and choose to enter. The local developer
  // scenes are checked independently below, after completing this walk.
  story.book.routes.windows.episode = episodes.length;
  continuation.sync();
  const [u, v] = plan.curb;
  hero.pos.set(u, 0, v);
  hero.onGround = true;
  hero.vel.set(0, 0, 0);
  hero.vy = 0;
  tick(24);
  const cash = story.wallet.cash;
  use('Inspect the paper tram', 1);
  tick(33, true);
  check(continuation.indoor, 'Failed to enter');
  run('penny', -3.435, 17.656);
  run('tickets');
  run('cab', -3.815, 13.355);
  expect('board');
  drive('library');
  run('ledger', -8.934, 6.095);
  run('claim', -11.501, 5.684);
  run('axle', -11.54, 4.746);
  run('bevel', -1.582, 7.516);
  run('slot', -1.109, 6.471);
  shape();
  walk(1.287, 6.44);
  run('kin', 2.376, 7.327);
  expect('startBelt');
  walk(1.186, 6.551);
  shape('cat');
  chat();
  if (area().story.id === 'startBelt') {
    walk(0.886, 6.454);
    chat();
  }
  expect('belt');
  shape();
  ahead(Math.PI * 0.5, 146);
  chat();
  run('lunch', 2.64, 7.282);
  run('promise', 2.485, 7.32);
  run('back', 4.214, 6.589);
  run('word', undefined, undefined, 1);
  run('maker', -1.551, 7.688);
  shape('cat');
  run('judge', -4.844, -8.416);
  run('definition', -5.294, -9.261);
  run('terms', -4.893, -8.474, 1);
  run('bench', -18.64, -19.262);
  run('gauge', -21.173, -11.718);
  walk(-11.64, 4.911);
  drive('pier', 8, false);
  expect('coast');
  key('KeyW');
  key('ShiftLeft');
  idle(263, () => book().line === 'coast' && book().s > 11.211);
  key('KeyW', false);
  key('ShiftLeft', false);
  tick(200);
  chat();
  expect('glisten');
  press('KeyE');
  tick(12);
  run('glisten', -14.444, -19.918);
  run('teeth', 1.623, 9.61);
  expect('shoes');
  shape();
  walk(0.207, 9.59);
  for (const n of [0, 1, 2]) {
    if (n === 2) shape('cat');
    walk(0.204 + n * 1.239, 9.731);
    for (let j = 0; j < [3, 2, 3][n]; j++) {
      use();
      tick(17);
    }
  }
  run('spring', -1.551, 7.688);
  run('weigh', -21.089, -7.084);
  walk(-11.56, -17.926);
  drive((b) => b.line === 'coast' && b.s < 8.197, 8, true, true);
  expect('rise');
  walk(-23.741, -6.762);
  use('Ride the lift');
  tick(130);
  expect('chain');
  ahead(Math.PI, 22);
  run('chain');
  ahead(Math.PI * 0.5, 38);
  shape();
  expect('latch');
  ahead(Math.PI * 0.5, 49);
  run('latch');
  ahead(2.02, 22);
  run('loft');
  run('signature');
  run('permission');
  ahead(Math.PI / 2, 78);
  tick(43);
  shape('cat');
  run('film', -5.001, 17.802);
  run('poster', -5.029, 15.153);
  expect('awning');
  walk(-4.611, 14.177);
  hop(-5.055, 14.664);
  hop(-5.686, 14.219);
  hop(-5.24, 15.487);
  hop(-5.446, 15.091);
  hop(-5.826, 14.523);
  hop(-6.272, 14.535);
  expect('strip');
  ahead(-1.32, 15);
  run('strip');
  expect('button');
  use();
  tick(172);
  expect('trim');
  walkRoof(-8.653, 14.926);
  walkRoof(-8.653, 16.462);
  use('Flatten the left fold');
  tick(9);
  walkRoof(-7.803, 16.44);
  use('Slide the brass button');
  tick(11);
  walkRoof(-7.028, 16.423);
  use('Lift the right fold');
  tick(11);
  walkRoof(-6.382, 16.335);
  use('Bat the glider');
  tick(139);
  expect('retrieve');
  ahead(0, 54);
  run('retrieve', 0.638, 11.669);
  run('secret', 1.563, 11.811);
  run('ramp', 18.223, -6.581);
  expect('hill');
  walk(17.376, -14.188);
  use('Ride the lift');
  tick(127);
  expect('table');
  walkRoof(19.25, -14.18);
  walkRoof(19.353, -15.635);
  run('table');
  use('Flatten the tail');
  tick(8);
  use('Raise the tail');
  tick(8);
  expect('feel');
  walkRoof(19.372, -13.728);
  walkRoof(21.313, -13.686);
  run('feel');
  walkRoof(19.269, -13.271);
  shape();
  use('Launch glider');
  idle(91, () => false);
  press('KeyE');
  tick(86);
  expect('clutch');
  ahead(0, 12);
  ahead(-Math.PI / 2, 19);
  run('clutch');
  expect('teethTop');
  ahead(Math.PI / 2, 19);
  ahead(Math.PI, 56);
  ahead(-Math.PI / 2, 23);
  run('teethTop');
  expect('vanes');
  use('Take the line');
  tick(23);
  tap('KeyD', 37);
  tap('KeyS', 36);
  run('vanes');
  expect('seat');
  ahead(0, 24);
  ahead(-Math.PI / 2, 49);
  run('seat');
  expect('arch');
  shape('cat');
  ahead(Math.PI / 2, 16);
  use('Launch glider');
  tick(8);
  key('KeyA');
  tick(110);
  key('KeyA', false);
  key('KeyW');
  tick(62);
  key('KeyW', false);
  if (area().device) press('KeyE');
  tick(29);
  run('linen', 8.288, -1.81);
  run('trouble', 19.666, 12.348);
  expect('wings');
  walk(4.521, 16.127);
  ahead(Math.PI, 47);
  ahead(Math.PI / 2, 19);
  use('Launch glider');
  key('KeyD');
  tick(5);
  key('KeyD', false);
  tick(73);
  press('KeyE');
  tick(35);
  chat();
  tick(18);
  run('vent', 18.261, 9.846);
  run('valve', 18.814, 18.314);
  walk(17.52, 17.87);
  if (!game.near) ahead(Math.PI, 10);
  shape();
  use('Ride the warm air');
  key('KeyA');
  tick(3);
  key('KeyA', false);
  tick(119);
  press('KeyE');
  tick(26);
  expect('plans');
  shape('cat');
  run('plans', -1.112, 8.469);
  const byEngine = () => {
    const [x, z] = area().rail.location;
    walk(x + 0.813, z + 0.236);
  };
  byEngine();
  run('count');
  run('neighbours', -15.638, -1.434);
  run('reach', -10.183, -8.635);
  run('hour', 4.728, -19.507);
  // Follow the drum shelf in short steps. A reaches a left-hand dial,
  // D a right-hand dial, E turns whatever is in front of the animal.
  function shelf(i) {
    const x = -16.173 + (i - 2) * 0.635;
    const [u, v] = area().pos;
    if (v > -18.813 || v < -19.9 || Math.abs(u + 16.173) > 2.139) {
      walk(x, -19.384);
    } else {
      const code = x < u ? 'KeyA' : 'KeyD';
      lens.yaw = 0;
      lens.follow = false;
      key(code);
      let d = Math.abs(x - u);
      for (let i = 0; i < 186 && d > 0.046; i++) {
        tick();
        const next = Math.abs(x - area().pos[0]);
        if (next > d + 0.0005) break;
        d = next;
      }
      key(code, false);
      tick(13);
    }
  }
  function set(v) {
    const s = book();
    for (let i = 0; i < 4; i++) {
      if (s.drums[i] === v[i]) continue;
      shelf(i);
      for (let k = 0; k < 10 && s.drums[i] !== v[i]; k++) {
        use();
        tick(11);
      }
      check(s.drums[i] === v[i], 'Bad brass dial ' + i);
    }
  }
  function trial() {
    shelf(4);
    use('Run the model');
    tick(158);
    chat();
    tick(17);
  }
  function attack(id) {
    const [x, z] = plan.corner[id];
    walk(x, z);
    press('Space');
    tick(56);
  }
  shelf(2);
  run('chart');
  trial();
  expect('pair');
  set([0, 1, 0, 0]);
  trial();
  run('wick', -5.124, 9.765);
  run('forkA', -4.539, 9.051);
  expect('forks');
  attack('B');
  attack('C');
  expect('forkE');
  walk(15.54, 2.814);
  shape();
  run('forkE');
  shape('cat');
  expect('paperRun');
  shelf(0);
  set([2, 3, 3, 0]);
  trial();
  run('chalk', -8.483, -0.746);
  run('cards', -6.437, -1.243);
  expect('judgeOrder');
  shelf(2);
  set([2, 3, 3, 2]);
  trial();
  expect('slip');
  use('Take the red handle');
  shelf(0);
  run('price');
  expect('measure');
  walk(19.869, 18.072);
  use();
  tick(27);
  walk(20.739, 18.099);
  use();
  tick(27);
  run('termsTwo', 17.307, 12.32, 1);
  expect('testStrip');
  shelf(3);
  trial();
  byEngine();
  run('post');
  drive('depot', 8, false);
  expect('rehearse');
  press('KeyE');
  tick(17);
  walk(-2.137, 12.419);
  use('Send the empty car');
  idle(700, () => !book().sent);
  expect('recount');
  const [x, z] = area().rail.location;
  walk(x, z + 0.839);
  run('recount');
  run('rival', -5.028, 18.137);
  run('other', 4.741, -19.391);
  run('watch', 6.651, -19.816);
  expect('sleigh');
  shape();
  walk(5.852, -20.578);
  ahead(Math.PI, 13);
  use('Mount the horse');
  tick(17);
  key('KeyW');
  tick(45);
  key('KeyW', false);
  const { wheel } = area();
  let low = false;
  for (let i = 0; i < 1137 && wheel.rider; i++) {
    const [u, v, h] = area().pos;
    if (u > 5.455 && u < 5.963 && v > -21.109 && h > 1.183) press('KeyE');
    if (u > 5.401 && u < 5.951 && v > -21.068 && h < 1.094) {
      key('KeyS');
      low = true;
    } else if (low) {
      key('KeyS', false);
      low = false;
    }
    tick();
  }
  key('KeyS', false);
  tick(17);
  chat();
  tick(41);
  run('bargain', 4.77, -19.521);
  run('reserve', -12.212, -4.101);
  expect('invitation');
  walk(-1.234, 6.467);
  shape();
  walk(1.307, 6.434);
  run('invitation', 2.211, 7.378);
  run('coat', 2.846, 4.757);
  run('decision', 2.351, 7.417);
  expect('windUp');
  walk(4.317, 7.749);
  shape('cat');
  walk(0.267, 2.861);
  use('Take the end of the cord');
  tick(27);
  walk(-1.716, 2.643);
  walk(-1.741, -0.186);
  walk(-0.271, -0.214);
  walk(-0.295, 0.553);
  lens.yaw = 0;
  key('KeyD');
  tap('KeyS', 10);
  key('KeyD', false);
  walk(2.107, 2.443);
  walk(2.014, -0.024);
  walk(0.883, -0.159);
  walk(0.848, 0.568);
  lens.yaw = 0;
  key('KeyA');
  tap('KeyS', 10);
  key('KeyA', false);
  walk(0.263, 2.837);
  use('Tie off the cord');
  tick(19);
  expect('lineUp');
  walk(-12.08, -4.039);
  drive('depot', 8, false);
  run('choose', -2.096, 12.322, 1);
  run('seatTwo');
  tick(14);
  run('send');
  tick(83);
  expect('tour');
  let flag = 0;
  key('KeyW');
  for (let i = 0; i < 5000 && book().sent; i++) {
    const { visit } = book(),
      a = area();
    if (stops.length === visit) stops.push(a.rail.goal);
    if (
      visit % 3 === 0 &&
      (flag & (1 << (visit / 3))) === 0 &&
      plan.span(plan.stops[a.rail.goal].at, a.pos) < 2.041
    ) {
      flag |= 1 << (visit / 3);
      press('KeyF');
    }
    tick();
  }
  key('KeyW', false);
  expect('endRun');
  tick(22);
  check(book().cheers === 15, 'Missed a platform');
  run('endRun');
  run('prize', 18.593, 12.459);
  run('coins', 17.27, 9.817);
  run('proof', 16.811, 9.661);
  expect('return');
  walk(-1.539, 20.426);
  use('Ask for your ticket', 2);
  expect('done');
  check(journal.page.complete, 'Final page');
  use('Return to Lighthaven', 1);
  tick(38);
  check(!continuation.indoor && Math.hypot(hero.pos.x - u, hero.pos.z - v) < 1, 'Still on the table');
  check(record.size === end + 1, 'Missing saves ' + beats.filter((b, i) => !record.has(i)).map((b) => b.key));
  return {
    actions,
    steps: record.size - 1,
    stops,
    paid: story.wallet.cash - cash,
    saved: JSON.parse(exportSave()).book.routes.paper,
  };
}
const browser = await launch();
try {
  const p = await browser.newPage({ viewport: { width: 1080, height: 660 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  if (process.env.VERBOSE) p.on('console', (m) => console.log(m.text()));
  await manualTime(p);
  await p.addInitScript(
    (s) => {
      if (!localStorage.length) localStorage.setItem('haven-cat.lights.v2', JSON.stringify(s));
    },
    {
      ...dawn,
      edition: 4,
      book: { phase: 5, focus: 'windows', routes: { windows: { episode: 12, stage: 0, seed: 17 } } },
    },
  );
  await p.goto(url);
  await p.waitForFunction(() => window.__game, null, { timeout: 90000 });
  const { actions, steps, paid, saved, stops } = await p.evaluate(paperWalk, !!process.env.VERBOSE);
  assert.equal(paid, 49);
  assert.equal(stops.length, 12);
  await p.reload();
  await p.waitForFunction(() => window.__game, null, { timeout: 90000 });
  const resumed = await p.evaluate(() => window.__game.story.book.routes.paper);
  assert.deepEqual(resumed, saved);
  assert.deepEqual(errors, []);
  console.log(
    'Completed ' +
      steps +
      ' beats in ' +
      actions +
      ' interactions and ' +
      stops.length +
      ' scheduled stops. The save resumed in Eigenspace.',
  );
} finally {
  await browser.close();
}

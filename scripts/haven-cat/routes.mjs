// Follow walkable paths using the actual key handlers and player physics.
// The camera aims at each waypoint. Progress must come from the game itself.
export async function journey({ hz, naps = false }) {
  const game = window.__game;
  const { P, cam, flags, step, dialog } = game;
  const now = () => [P.form, ...P.pos.toArray().map((n) => n.toFixed(2))].join(' ');
  const press = (code, down) =>
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
    );
  const wait = (s) => step(Math.ceil(hz * s), 1 / hz, false);
  const tap = (k) => {
    press(k, true);
    press(k, false);
    wait(0.046);
  };
  const check = (condition, reason) => {
    if (!condition) throw Error(reason + ' at ' + now() + ' in chapter ' + game.questIdx);
  };
  function chat() {
    let n = 0;
    while (dialog.open && !dialog.options && n++ < 48) tap('KeyE');
    wait(0.113);
    check(!dialog.open || dialog.options, 'dialog stuck');
  }
  function call(label) {
    check(game.near?.includes(label), 'Expected ' + label + ' got ' + game.near);
    tap('KeyE');
    chat();
  }
  function finish(i) {
    wait(3.6);
    chat();
    check(game.questIdx === i, 'Chapter ' + i + ' failed');
  }
  function shift(form) {
    if (P.form !== form) {
      tap('KeyT');
      wait(0.64);
    }
    check(P.form === form, 'Cannot become ' + form);
  }
  function walk(x, z, opt = '') {
    const jump = opt === 'jump';
    const radius = 0.064;
    const dist = () => Math.hypot(x - P.pos.x, z - P.pos.z);
    const aim = () => (cam.yaw = Math.atan2(P.pos.x - x, P.pos.z - z));
    const duration = dist() / 0.49 + 2.25;
    if (dialog.open) throw Error('Dialog open');
    press('KeyW', true);
    let elapsed = 0,
      leapt = false;
    while (dist() > radius && elapsed < duration && !dialog.open) {
      aim();
      // Let the animal turn to face the target before leaping.
      if (jump && !leapt && Math.cos(P.yaw - cam.yaw) < -0.89) {
        press('Space', true);
        press('Space', false);
        leapt = true;
      }
      if (!jump && dist() < 0.273) press('KeyC', true);
      if (jump && dist() < 0.328 && P.onGround) press('KeyC', true);
      wait(1 / hz);
      elapsed += 1 / hz;
      if (jump && !P.onGround && dist() <= 0.262) break;
    }
    press('KeyW', false);
    press('KeyC', false);
    wait(jump ? 0.684 : 0.193);
    check(dist() < (jump ? 0.488 : 0.319), 'Blocked heading to ' + x + ' ' + z + ' ' + opt);
  }
  const route = (...path) => path.forEach((a) => walk(...a));
  wait(0.3);
  if (naps) {
    function nap(i) {
      wait(0.5);
      check(game.near?.includes('nap'), 'No nap ' + i);
      tap('KeyE');
      wait(0.9);
      check(flags['nap' + i] && P.resting, 'Did not fall asleep at ' + i);
      tap('KeyE');
      wait(0.4);
      check(!P.resting, 'Did not wake at ' + i);
    }

    route(
      [-4.697, 9.548],
      [-5.511, 10.354],
      [-5.511, 13.513],
      [-6.627, 13.518],
      [-6.625, 16.53],
      [-7.221, 16.674],
    );
    nap(0);
    route(
      [-6.625, 16.53],
      [-6.627, 13.518],
      [-5.511, 13.513],
      [-5.511, 10.354],
      [-4.697, 9.548],
      [-2, 8],
      [1.774, 7.98],
      [7.26, 8.117],
      [8.652, 9.566],
      [13.862, 8.226],
      [12.125, 10.376],
      [12.115, 12.937],
      [13.986, 14.66],
    );
    nap(1);
    route(
      [12.115, 12.937],
      [12.125, 10.376],
      [8.636, 10.247],
      [8.393, 11.032],
      [7.201, 15.853],
      [6.922, 16.924],
      [5.122, 17.361],
      [5.125, 20.818],
      [5.134, 23.628],
      [2.95, 25.442],
      [3.01, 27.08],
      [3.16, 29.494],
      [5.031, 29.694],
      [7.942, 30.43],
      [7.942, 28.042],
    );
    check(P.pos.y > 0.7, 'Bayes stairs');
    route(
      [7.942, 30.43],
      [5.031, 29.694],
      [2.33, 31.3],
      [-0.74, 33.52],
      [-3.323, 33.479],
      [-3.72, 35.428],
      [-4.89, 36.366],
    );
    nap(2);
    route(
      [-5.586, 35.45],
      [-7.68, 35.547],
      [-8.22, 38.36],
      [-8.655, 45.041],
      [-11.86, 46.061],
      [-11.86, 46.999, 'jump'],
    );
    nap(3);
    route([-11.86, 45.675], [-8.701, 44.25], [-7.491, 43.55], [-4.384, 43.612], [-4.401, 44.688, 'jump']);
    nap(4);

    return Object.keys(flags);
  }
  const { walkTo, route: guided } = await import('./paths.js');
  function go(x, z, close = 0.41) {
    check(walkTo(x, z), 'No ground route for ' + x + ',' + z);
    press('ShiftLeft', true);
    for (let i = 0; guided.points.length && i < 90 * hz; i++) wait(1 / hz);
    press('ShiftLeft', false);
    wait(0.178);
    check(Math.hypot(P.pos.x - x, P.pos.z - z) < close, 'Ground route blocked to ' + x + ',' + z);
  }
  async function round(id, label) {
    check(game.near?.includes(label), 'Expected ' + id + ', got ' + game.near);
    tap('KeyE');
    await window.playRound(id, hz);
    wait(0.181);
    check(flags[id === 'breaker' ? 'paid' : id], id + ' did not advance the story');
  }
  function reply(id) {
    check(dialog.options, 'No question');
    const index = dialog.options.findIndex(([key]) => key === id);
    check(index >= 0, 'No answer ' + id);
    tap('Digit' + (index + 1));
    chat();
  }
  tap('KeyJ');
  check(document.querySelector('#events').hidden, 'Replay menu spoiled an activity');
  tap('KeyQ');
  wait(9);
  call('Lumen');
  check(flags.met, 'No introduction');
  go(3.201, 17.068);
  call('board');
  tap('Escape');
  check(!flags.notice && !dialog.open, 'Did not cancel');
  call('board');
  reply('betRat');
  reply('stake20');
  check(game.story.wallet.cash === 80, 'Stake not deducted');
  go(-4.898, 25.055);
  shift('rat');
  const enter = () => route([-4.901, 23.932], [-5.366, 21.666]);
  const leave = () => route([-4.899, 24.127], [-4.899, 25.121]);
  enter();
  tap('KeyT');
  wait(0.65);
  check(P.form === 'rat', 'became a cat inside the deck');
  call('Quorum');
  finish(1);
  leave();
  // No menus or side activities are needed to feed the family.
  go(-12.002, 45.625);
  walk(-12, 47.262);
  call('cheese');
  check(flags.cheese2 && game.inv.cheese === 1, 'Dot’s cheese');
  walk(-12, 45.348);
  go(-4.898, 25.055);
  enter();
  call('Quorum');
  check(game.inv.delivered === 1 && !game.inv.cheese && !flags.quorum, 'Partial delivery');
  leave();
  shift('cat');
  go(2, 1.105);
  route([3.409, -0.814], [3.675, -1.749, 'jump'], [3.646, -1.986], [2.461, -1.976, 'jump']);
  call('cheese');
  check(flags.cheese1, 'Pip’s cheese');
  route([2.654, -0.72], [1.98, 1.46]);
  go(0.581, 37.881);
  route([0.62, 38.761, 'jump'], [-0.609, 38.496, 'jump']);
  call('cheese');
  check(flags.cheese3, 'Quorum’s cheese');
  walk(-0.931, 36.25);
  go(-4.898, 25.055);
  shift('rat');
  enter();
  call('Quorum');
  check(flags.quorum && game.inv.delivered === 3 && !game.inv.cheese, 'Full delivery');
  finish(2);

  walk(-5.041, 22.313);
  await round('breaker', 'contacts');
  chat();
  check(game.W.lightsOn, 'no courtyard lights');
  leave();
  shift('cat');
  // Try one load, then both, then the other load by itself.
  go(4.249, 37.854);
  call('kettle');
  check(flags.single && game.W.lightsOn, 'failed to run the kettle');
  go(21.094, 31.484);
  call('heater');
  check(!game.W.lightsOn && flags.pair && !flags.tested, 'blackout');
  wait(2.6);
  check(game.W.lightsOn, 'lights failed to come back on');
  call('heater');
  check(flags.tested, 'missing test');
  go(15.444, 32.604);
  call('Lumen');
  reply('heaterFault');
  check(!flags.account, 'accepted the wrong explanation');
  call('Lumen');
  reply('overload');
  finish(3);

  // Chapter 4. Change scale at the pipes and time three sparks.
  go(20.433, 27.488);
  shift('rat');
  route([20.61, 27.603], [21.59, 27.61]);
  call('valve');
  route([20.425, 27.617], [18.14, 27.712]);
  shift('cat');
  route(
    [17.4, 28.329],
    [17.354, 34.95],
    [18.633, 35.53],
    [18.605, 36.212, 'jump'],
    [18.61, 37.189, 'jump'],
    [19.683, 37.286],
    [20.534, 37.5, 'jump'],
  );
  call('igniter');
  const meter = document.getElementById('pressure');
  for (let i = 0; i < hz * 9 && !flags.fire; i++) {
    const x = parseFloat(document.getElementById('needleLine').style.left);
    if (x > 44 && x < 56) tap('KeyE');
    wait(1 / hz);
  }
  check(flags.fire && meter.hidden, 'no ignition');
  finish(4);

  // Reach the stage.
  route(
    [19.486, 37.482],
    [18.698, 39.173],
    [15.679, 39.523],
    [12.527, 40.056],
    [6.028, 40.298],
    [0.622, 40.237],
    [-3.397, 40.319],
    [-13.163, 40.644],
    [-13.369, 42.36],
    [-15.137, 42.503],
    [-17.671, 42.614],
    [-22.5, 41.234],
    [-23.814, 41.017, 'jump'],
  );
  await round('climb', 'rig');
  call('Address');
  reply('retract');
  finish(5);
  check(flags.stage && game.W.lightsOn && game.W.fireOn, 'incomplete');
  return Object.keys(flags);
}

// A frame-stepped keyboard player. Only the opening approach on Telegraph
// places a character. Everywhere at the pier is reached by walking, climbing,
// swimming or travelling on a vehicle, including the optional outings.
export async function pilot() {
  const { ports } = await import('./shore-channel.js');
  const { stations } = await import('./shore-currents.js');
  const { ledges } = await import('./shore-watch.js');
  const game = window.__game,
    hero = game.P,
    lens = game.cam,
    d = game.dialog,
    { route, walkTo, stopWalk } = await import('./paths.js'),
    { annexFloor } = await import('./annex-space.js'),
    { orbit } = await import('./camera.js'),
    { save, exportSave, tracked } = await import('./story.js');
  Object.defineProperty(window, 'bay', { configurable: true, get: annexFloor });
  Object.defineProperty(window, 's', { configurable: true, get: () => game.story.book.routes.shore });
  let n = 0;
  const wait = (frames) => {
    if (frames) {
      n += frames;
      game.step(frames, 1 / 30, false);
    }
  };
  const key = (code, down = true) =>
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
    );
  const tap = (code = 'KeyE') => {
    key(code);
    wait(2);
    key(code, false);
    wait(2);
  };
  const line = () => (!d.open ? '' : d.options ? d.options.map((q) => q[0]) : d.lines[d.index]?.slice(0, 2));
  const xyz = () => [hero.pos.x - (bay ? 1200 : 0), hero.pos.y, hero.pos.z].map((v) => +v.toFixed(3));
  const spot = () => ({ steps: n, at: xyz(), form: hero.form, wet: hero.swimming, near: game.near, line: line() });
  function ensure(ok, what = 'Expected progress') {
    if (!ok) throw new Error(what + ' ' + JSON.stringify(spot()));
  }
  function answer(id) {
    ensure(d.options, 'No answers');
    const i = typeof id === 'number' ? id - 1 : d.options.findIndex((r) => r[0] === id);
    ensure(i !== -1 || id === 'esc', 'Missing ' + id);
    tap(id === 'esc' ? 'Escape' : 'Digit' + (i + 1));
  }
  function finish(...marks) {
    let i = 0;
    while (d.open && i++ < 200) {
      if (d.options) {
        if (!marks.length) break;
        answer(marks.shift());
      } else tap();
    }
    ensure(!marks.length, 'No question for ' + marks);
    ensure(i < 200, 'Infinite dialogue');
  }
  function use(title, ...marks) {
    ensure(!d.open && game.near?.toLowerCase().includes(title.toLowerCase()), 'Wanted ' + title);
    tap();
    finish(...marks);
  }
  function routeEnd() {
    let i = 0;
    key('ShiftLeft');
    while (route.points.length && i++ < 1560) wait(5);
    key('ShiftLeft', false);
    ensure(!route.points.length, 'Stuck on foot');
    wait(10);
  }
  function follow(id) {
    if (id) game.story.selected = 'shore.' + id;
    const task = tracked();
    ensure(task && (!id || task.id === 'shore.' + id), 'Wanted route ' + id + ', got ' + task?.id);
    tap('KeyQ');
    routeEnd();
  }
  function walk(x, z, bound = 0.39) {
    ensure(walkTo(x + 1200, z), 'No path to ' + [x, z]);
    routeEnd();
    ensure(Math.hypot(bay.x - x, bay.z - z) < bound, 'Too far from ' + [x, z]);
  }
  function turn(x, z) {
    lens.yaw = Math.atan2(bay.x - x, bay.z - z);
    orbit(0.00001, 0, hero.fp);
  }
  function move(x, z, run = false, end = 0, max = 480) {
    let i = 0,
      best = 999,
      still = 0;
    key('KeyW');
    if (run) key('ShiftLeft');
    for (; i < max; i++) {
      const distance = Math.hypot(x - bay.x, z - bay.z);
      if (distance < (run ? 0.172 : 0.044)) break;
      if (distance < best - 0.001) {
        still = 0;
        best = distance;
      } else if (++still > 22) break;
      turn(x, z);
      wait(1);
    }
    key('KeyW', false);
    key('ShiftLeft', false);
    wait(end);
    return i;
  }
  function leap(x, z, frames = 34, run = false) {
    key('KeyW');
    if (run) key('ShiftLeft');
    turn(x, z);
    wait(4);
    tap('Space');
    let best = 99;
    for (let i = 0; i < frames; i++) {
      const d = Math.hypot(bay.x - x, bay.z - z);
      if (d > best || d < 0.206) key('KeyW', false);
      best = Math.min(best, d);
      wait(1);
    }
    key('KeyW', false);
    key('ShiftLeft', false);
    wait(4);
  }
  function steps(path, run = false, end = 0) {
    for (const [x, z, r = run, t = end] of path) move(x, z, r, t);
  }
  function form(name) {
    if (hero.form !== name) {
      tap('KeyT');
      wait(42);
    }
    ensure(hero.form === name, 'Wanted to become a ' + name);
  }
  function sail(x, z) {
    const boat = bay.helm.boat;
    let i = 0;
    while (i++ < 1400) {
      const dx = x - boat.x,
        dz = z - boat.z;
      if (Math.hypot(dx, dz) < 1.317) break;
      const yaw = Math.atan2(dx, -dz),
        shift = yaw - boat.dir - boat.turn * 0.096;
      const angle = Math.atan2(Math.sin(shift), Math.cos(shift));
      key('KeyD', angle > 0.027);
      key('KeyA', angle < -0.027);
      key('KeyW', Math.abs(angle) < 0.693);
      key('ShiftLeft');
      wait(1);
    }
    for (const code of ['KeyW', 'KeyD', 'KeyA', 'ShiftLeft']) key(code, false);
    tap('Space');
    wait(12);
    ensure(i < 1400, 'Grounded in the channel');
  }
  function tie(i) {
    const q = ports[i];
    sail(q.x, q.z);
    use('Tie');
    ensure(s.moored === i && !s.course && !bay.helm.out, 'Wrong berth');
  }
  function wind(n) {
    const q = bay.post.gondola;
    ensure(q.mode === 'drift', 'Not yet aloft');
    let i = 0;
    while (q.n !== n && i++ < 8) tap(n > q.n ? 'KeyW' : 'KeyS');
    ensure(q.n === n, 'No wind at band ' + n);
  }
  function flyTo(i) {
    const k = stations[i],
      q = bay.post.gondola;
    let n = 0;
    while (n < 1200) {
      const dx = k.x - q.x,
        dz = k.z - q.z;
      if (Math.hypot(dx, dz) < 3.96) break;
      const a = dx - q.vx * 0.584,
        b = dz - q.vz * 0.584;
      const next = Math.abs(a) > Math.abs(b) ? (dx < 0 ? 3 : 1) : dz < 0 ? 2 : 4;
      if (q.n !== next) wind(next);
      wait(6);
      n += 6;
    }
    use('Land');
    wait(163);
    ensure(!bay.post.out && s.airport === i && !s.air, 'Missed ' + k.name);
  }
  const snapshot = () => {
    save();
    return JSON.parse(exportSave());
  };
  Object.assign(window, {
    hero,
    game,
    lens,
    d,
    line,
    spot,
    xyz,
    ensure,
    wait,
    key,
    tap,
    finish,
    answer,
    use,
    walk,
    follow,
    stopWalk,
    turn,
    move,
    leap,
    steps,
    form,
    sail,
    tie,
    wind,
    flyTo,
    ledges,
    snapshot,
  });
  wait(25);
}

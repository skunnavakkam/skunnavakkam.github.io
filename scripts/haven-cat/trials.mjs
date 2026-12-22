// In-browser playthrough. Drive the same keyboard handlers as a player.
// The music test uses a controllable AudioContext clock for frame-rate tests.
// Real track playback, pause and resume are tested separately.
export async function installTrials() {
  const { songs, chart } = await import('./events/songs.js');
  const { audio, prepareMusic } = await import('./sound.js');
  const ctx = audio();
  let clock = 0;
  if (!ctx) throw Error('Audio unavailable');
  Object.defineProperty(ctx, 'currentTime', { get: () => clock, configurable: true });
  const el = (id) => document.getElementById(id);
  const key = (code, held = true) =>
    document.body.dispatchEvent(
      new KeyboardEvent(held ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
    );
  const tap = (code) => {
    key(code);
    key(code, false);
  };
  const clicks = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
  const game = window.__game;
  const stop = () => ['done', 'miss'].includes(el('events').dataset.mode);
  const state = () => game.currentEvent().status;
  const buttons = new Set();
  function hold(desired) {
    for (const k of buttons)
      if (!desired.includes(k)) {
        key(k, false);
        buttons.delete(k);
      }
    for (const k of desired)
      if (!buttons.has(k)) {
        key(k);
        buttons.add(k);
      }
  }

  // Deduce a valid connection from the shapes on the board.
  function wiring({ tiles, n, end, budget }) {
    const turns = [],
      ports = [];
    const links = [-n, 1, n, -1];
    function valid() {
      const todo = [0],
        seen = new Set();
      while (todo.length) {
        const i = todo.pop();
        if (i < 0 || i >= tiles.length || seen.has(i)) continue;
        seen.add(i);
        for (const d of ports[i]) {
          if ((i === 0 && d === 3) || (i === end && d === 1)) continue;
          todo.push(i + links[d]);
        }
      }
      return seen.size === tiles.length;
    }
    function search(i, left) {
      if (i === tiles.length) return valid();
      const tried = new Set();
      for (let r = 0; r < 4 && r <= left; r++) {
        const next = tiles[i].map((d) => (d + r) % 4).sort();
        if (tried.has(next.join())) continue;
        tried.add(next.join());
        if (next.includes(0) !== (i >= n && ports[i - n].includes(2))) continue;
        if (next.includes(3) !== (i % n === 0 ? i === 0 : ports[i - 1].includes(1))) continue;
        if (i % n === n - 1 && next.includes(1) !== (i === end)) continue;
        if (i + n >= tiles.length && next.includes(2)) continue;
        ports[i] = next;
        turns[i] = r;
        if (search(i + 1, left - r)) return true;
      }
      return false;
    }
    if (!search(0, budget)) throw Error('Unsolvable contacts ' + JSON.stringify({ tiles, n, end, budget }));
    return turns;
  }
  function fixBreaker() {
    const { n } = state();
    const solution = wiring(state());
    for (let i = 0; i < n * n; i++) {
      if (i) {
        tap('ArrowRight');
        if (i % n === 0) tap('ArrowDown');
      }
      for (let j = 0; j < solution[i]; j++) tap('Space');
    }
  }
  window.playRound = async function (id, hz = 30, hard = false, fail = false, variant = 0) {
    const dt = 1 / hz;
    if (id === 'rhythm' && el('events').dataset.mode === 'sheets') {
      for (let i = 0; i < songs.length && state().sheet !== variant; i++) tap('ArrowRight');
      if (state().sheet !== variant) throw Error('Could not find ' + songs[variant].title);
      if (!(await prepareMusic(songs[variant].audio))) throw Error('Could not decode ' + songs[variant].audio);
      tap('KeyE');
    }
    if (el('events').hidden || el('events').dataset.mode !== 'active' || el('events').dataset.game !== id)
      throw Error('Expected ' + id + ' in the scene at ' + game.P.pos.toArray());
    if (['ribbon', 'pantry'].includes(id) || (fail && ['climb', 'breaker'].includes(id))) tap('ArrowRight');
    await Promise.resolve();
    const notes = id === 'rhythm' ? chart(songs[variant]) : [];
    let index = 0,
      solved = 0,
      delay = 0,
      prev = -1,
      elapsed = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++) {
        clock += dt;
        game.step(1, dt, false);
      }
    };
    const horizontal = (v) => hold(v < 0 ? ['KeyA'] : v > 0 ? ['KeyD'] : []);

    const turns = [];
    if (id === 'pantry' && !fail)
      turns.push(
        ...[
          [6, 5],
          [3, 5],
          [3, 7],
          [1, 7],
          [1, 1],
          [3, 1],
          [3, 3],
          [9, 3],
          [9, 1],
          [11, 1],
          [11, 4],
          [11, 7],
          [9, 7],
          [9, 5],
          [6, 5],
          [6, 7],
        ],
      );
    for (let frame = 0; !stop() && frame < hz * 100; frame++) {
      elapsed += dt;
      const s = state();
      if (id === 'breaker') {
        if (fail) tap('Space');
        else if (s.n !== solved) {
          fixBreaker();
          solved = s.n;
        }
      } else if (id === 'rhythm') {
        const t = game.currentEvent().elapsed;
        while (!fail && notes[index]?.time <= t) tap(clicks[notes[index++].lane]);
      } else if (id === 'bowling') {
        if (s.phase === 'aim') {
          const first = s.pins.reduce((a, b) => (a[1] > b[1] ? a : b));
          const angle = Math.atan2(s.x - first[0] + 0.051, 1.548 - first[1]);
          if (fail || Math.abs(s.angle - angle) < (hard ? 0.015 : 0.012)) key('Space');
        }
        if (s.phase === 'charge' && (fail || s.force > 0.93)) key('Space', false);
      } else if (id === 'ribbon' && (!fail || s.count === 0)) {
        const d = s.tx - s.x;
        horizontal(Math.abs(d) > 0.126 ? Math.sign(d) : 0);
        if (s.ready && s.y < 0.01 && s.ty < 1.125 && Math.abs(d) < 0.519) tap('Space');
      } else if (!fail && id === 'cups' && s.phase === 'guess') {
        tap('Digit' + (s.slot + 1));
      } else if (!fail && id === 'echo' && s.phase === 'echo' && delay <= 0) {
        tap(clicks[s.queue[s.idx]]);
        delay = 0.13;
      } else if (!fail && id === 'climb') {
        if (s.standing !== -1) prev = s.standing;
        const latch = (s.opened + 1) * 4;
        const next = Math.min(s.platforms.length - 1, latch, prev + 1),
          target = s.platforms[next];
        const distance = target - s.x;
        horizontal(Math.abs(distance - 0.078 * s.vx) > 0.081 ? Math.sign(distance - 0.078 * s.vx) : 0);
        const ahead = (s.x - s.platforms[prev]) * Math.sign(distance);
        if (s.ready[next] && s.standing >= 0 && s.standing < next && (ahead > 0.223 || Math.abs(distance) < 0.966))
          tap('Space');
      } else if (!fail && id === 'pantry' && frame / hz >= (hard ? 1.2 : 2.1)) {
        if (turns.length) {
          const [i, j] = turns[0];
          const dx = (i - 6) * 0.314 - s.x,
            dz = (j - 4) * 0.314 - s.z;
          if (Math.hypot(dx, dz) < 0.067) {
            turns.shift();
            hold([]);
          } else hold(Math.abs(dx) > Math.abs(dz) ? [dx > 0 ? 'KeyD' : 'KeyA'] : [dz > 0 ? 'KeyS' : 'KeyW']);
        } else hold([]);
      }
      delay -= dt;
      step();
    }
    hold([]);
    const msg = el('events').dataset.mode;
    if (!stop() || (msg === 'done') === fail)
      throw Error(
        id +
          ' ' +
          hz +
          ' Hz ' +
          (hard ? 'replay' : 'initial') +
          ' expected ' +
          (fail ? 'loss' : 'win') +
          ' got ' +
          msg +
          ' ' +
          JSON.stringify(state())?.slice(0, 410),
      );
    if (fail) el('leaveTask').click();
    else step(Math.ceil(hz * 0.78));
    if (!el('events').hidden) throw Error('Stuck in ' + id);
    return msg + ' ' + elapsed.toFixed(1) + 's';
  };
}

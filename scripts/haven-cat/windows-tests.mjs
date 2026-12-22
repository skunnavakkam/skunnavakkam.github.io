// Run in a clean local profile. We position the animal by each prop,
// then exercise the same player controller, prompts and dialogue callbacks
// as a player would. Window passages are actual running jumps.
import { launch, url, manualTime } from './browser.mjs';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

export const dawn = {
  edition: 3,
  chapter: 5,
  flags: Object.fromEntries(
    'met notice visit quorum cheese1 cheese2 cheese3 gavecheese1 gavecheese2 gavecheese3 relay paid tested single heater pair account stage fire climb valve'
      .split(' ')
      .map((k) => [k, true]),
  ),
  name: 'The morning after',
  wallet: { cash: 101, bets: [] },
};
export async function continueSave(p) {
  await manualTime(p);
  await p.addInitScript((dawn) => {
    if (!localStorage.length) localStorage.setItem('haven-cat.lights.v2', JSON.stringify(dawn));
  }, dawn);
  await p.goto(url);
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
}
export async function exercise({ variant = 0, until = Infinity, stage = 0, verbose = false, draw = false } = {}) {
  const g = window.__game;
  const { P, cam, dialog, step, continuation } = g;
  const { episodes } = await import('./windows.js');
  const { places } = await import('./sills.js');
  const { negative, readGlass } = await import('./cantor-print.js');
  const { page, exportSave } = await import('./story.js');
  const { resolve } = await import('./chapters.js');
  const r = continuation.active.run;
  const prev = r.e;
  const results = [];
  let actions = 0,
    experiments = 0,
    startActions = 0;
  const where = () =>
    [
      r.e,
      r.s,
      r.chapter?.title,
      g.near,
      ...P.pos.toArray().map((a) => +a.toFixed(2)),
      P.form,
      dialog.options?.map((o) => o[0]).join(','),
    ].join(' / ');
  const checkpoint = window.devRecorder;
  const check = (ok, msg) => {
    if (!ok) throw Error(msg + ' at ' + where());
  };
  const tick = (n = 1) => step(n, 1 / 30, false);
  function place(x, z, y, yaw = 0) {
    P.loadJump = P.pounce = null;
    P.crouch = P.jumpQueue = P.coyote = P.bearing = P.speed = P.vy = 0;
    P.onGround = true;
    P.stanceHeight = null;
    P.yaw = yaw;
    P.pos.set(x, y, z);
    P.vel.set(0, 0, 0);
    cam.tgt.copy(P.pos);
    cam.yaw = yaw - Math.PI;
    tick(10);
  }
  function key(code, down) {
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
    );
  }
  function tap(k) {
    key(k, true);
    key(k, false);
    tick();
  }
  function chat() {
    let i = 0;
    while (dialog.open && !dialog.options && i++ < 100) {
      check(typeof dialog.lines[dialog.index][1] === 'string', 'Invalid dialogue');
      tap('KeyE');
    }
    check(i < 100, 'Stuck dialogue');
    tick();
  }
  function pick(id) {
    const index = dialog.options?.findIndex((o) => o[0] === id);
    check(index >= 0, 'No option ' + id);
    tap('Digit' + (index + 1));
    chat();
  }
  function form(f) {
    if (P.form === f) return;
    if (r.data.trip) place(935, 26.421, 0);
    else place(-2.51, 7.36, 0);
    tap('KeyT');
    tick(20);
    check(P.form === f, 'Cannot become ' + f);
  }
  function reach(s) {
    const q = s.point;
    const { x, z, y, nx, nz } = q;
    if (s.wet) {
      form(s.wet);
      place(4, 42.99, 0.24);
      tick(9);
      check(P.wet > 0, 'Failed to wet feet');
    }
    form(
      s.wet ||
        (s.byVoice && s.byVoice !== true && s.byVoice) ||
        s.form ||
        (s.call && s.call !== true && s.call) ||
        (q.below && 'rat') ||
        'cat',
    );
    const side = s.side || 1;
    const low = !!(q.sash && !s.perch);
    const points = low
      ? [
          [nx * 0.496 * side, nz * 0.496 * side],
          [nx * 0.281 * side, nz * 0.281 * side],
          [0, 0],
          [nx * -0.511, nz * -0.511],
        ]
      : [
          [0.269, 0],
          [0, 0.268],
          [-0.263, 0],
          [0, -0.269],
          [0, 0],
          [0.518, 0.521],
          [-0.532, -0.518],
          [0.559, -0.392],
          [-0.528, 0.49],
          [-0.07, -0.554],
          [0, 0.551],
        ];
    if (q.district?.startsWith('inn') && !s.perch && y > 3.55) {
      for (let j = 0; j < 10; j++)
        points.push([0.735 * Math.sin((j * Math.PI) / 5), 0.735 * Math.cos((j * Math.PI) / 5), 3.158]);
    }
    if (checkpoint) points.unshift(...checkpoint.approach(s));
    for (const [dx, dz, ground, , pitch] of points) {
      place(x + dx, z + dz, ground ?? (low ? 0 : y), Math.atan2(-dx, -dz));
      if (
        dialog.open ||
        (g.near === (r.step.problem?.rub ? r.step.problem.prompt(r) : s.label) &&
          (!s.perch || Math.abs(P.pos.y - y) <= (s.reachHeight ?? 0.245)))
      ) {
        checkpoint?.position(s, pitch);
        return;
      }
    }
    check(false, 'No ' + s.label + ' near ' + s.at + ' expected ' + [x, y, z]);
  }
  function jump(s) {
    const { x, z, nx, nz } = s.point;
    form('cat');
    const side = s.dir || 1,
      dx = nx * side,
      dz = nz * side;
    const yaw = Math.atan2(dx, dz);
    for (const off of [0, -0.268, 0.268]) {
      place(x + dz * off - dx * 0.88, z - dx * off - dz * 0.88, 0, yaw);
      Object.assign(cam, { yaw: yaw - Math.PI, pitch: 0.274, dist: 1.78, d: 1.78 });
      checkpoint?.position(s);
      key('KeyW', true);
      tick(3);
      tap('Space');
      tick(52);
      key('KeyW', false);
      if (dialog.open) {
        chat();
        return;
      }
    }
    throw Error('Cannot hop at ' + s.at + ' ' + where());
  }
  function use(s, call = false) {
    actions++;
    if (s.hop) {
      jump(s);
      return;
    }
    reach(s);
    if (draw) step(1, 1 / 30, true);
    if (s.test) {
      if (!dialog.open && s.at === 'pondRim') {
        tap('KeyT');
        tick(24);
      }
      if (!dialog.open) tick(35);
      check(dialog.open, 'Expected observation at ' + s.at);
    }
    if (!dialog.open) {
      if (s.call || call) {
        tick(24);
        tap('KeyF');
      } else tap('KeyE');
    }
    chat();
    if (s.prediction) {
      pick('side' + (variant % s.prediction.sides.length));
      pick(variant ? 'none' : 'bet4');
    }
    if (s.branch) {
      // An optional discovery may add an answer between two existing ones.
      const available = dialog.options.map((o) => o[0]);
      const preferred = s.branch.id === 'ashRecord' ? ['original', 'both', 'names'][variant] : null;
      pick(available.includes(preferred) ? preferred : available[variant % available.length]);
    }
    if (s.trial) {
      const index = s.trial.answers.findIndex((a) => resolve(a[2], r) && (!a[3] || a[3](r)));
      pick('try' + index);
    }
    if (s.proof) {
      let pair;
      s.proof.choices.forEach((a, i) =>
        s.proof.lines.forEach((b, j) => {
          if (s.proof.fit(i, j, r)) pair = [i, j];
        }),
      );
      check(pair, 'No possible proof');
      pick('claim' + pair[0]);
      pick('proof' + pair[1]);
    }
    if (dialog.open) check(false, 'Unexpected prompt ' + s.at);
  }
  function solve(problem) {
    experiments++;
    if (problem.mirror) {
      use(r.sites[0]);
      const device = cam.device;
      check(device?.pencil, 'Missing mirror');
      tick(14);
      const frame = negative(r.data.seed),
        glass = readGlass(r.w);
      const top = frame.top - glass.top,
        bottom = frame.bottom - glass.bottom;
      device.drag((top + bottom) / 2 / 159, (top - bottom) / 2 / 130);
      let x = 335,
        y = 12;
      for (const {
        right: [a, b],
      } of frame.points) {
        device.move({ x: (a - x) / 518, z: (b - y) / 518 }, 1);
        tap('KeyE');
        x = a;
        y = b;
        actions++;
      }
      tap('KeyF');
      chat();
      return;
    }
    if (problem.mail) {
      use(r.sites[0]);
      const j = cam.device?.job;
      check(!!j, 'Missing postal scales');
      const cursor = (n) => {
        for (let a = 0; j.current !== n && a < 16; a++) {
          const i = j.current;
          tap(
            i === 15
              ? 'ArrowDown'
              : i >= 12 && n < 12
                ? 'ArrowUp'
                : i < 12 && n >= 12
                  ? 'ArrowDown'
                  : i < 12 && Math.floor(n / 6) !== Math.floor(i / 6)
                    ? i >= 6
                      ? 'ArrowUp'
                      : 'ArrowDown'
                    : 'ArrowRight',
          );
        }
        check(j.current === n, 'Scale focus ' + n);
      };
      const press = (n) => {
        cursor(n);
        tap('KeyE');
      };
      press(0);
      press(13);
      check(j.book.count === 0, 'Accepted unbalanced tray');
      for (const row of ['000022221111', '011100021222', '101202102012']) {
        press(12);
        for (let i = 0; i < row.length; i++) for (let n = 0; n < Number(row[i]); n++) press(i);
        press(13);
        tick(27);
      }
      check(j.book.count === 3 && j.book.log.length === 3, 'Incorrect evidence');
      const q = Math.log2(j.book.mask);
      check(Number.isInteger(q), 'Inconclusive proof');
      press(14);
      press(q % 12);
      press(q < 12 ? 14 : 12);
      chat();
      check(!cam.device && r.d.weighings === 3, 'Could not open seal');
      return;
    }
    if (problem.rub) {
      const s = r.sites[0];
      reach(s);
      use(s);
      const { x, z } = s.point;
      for (let k = 0; k < 2; k++) {
        const dir = k ? 1 : -1;
        place(x + dir * 0.725, z + (k ? 0.235 : 0.065), 0.032, (-dir * Math.PI) / 2);
        cam.yaw = P.yaw - Math.PI;
        key('KeyW', true);
        tick(78);
        key('KeyW', false);
        tick(7);
      }
      check(r.w.doneCopy, 'Unclear writing');
      use(s);
      return;
    }
    if (problem.stereo) {
      use(r.sites[0]);
      check(cam.device, 'Viewer failed to open');
      cam.device.drag(-1, 1);
      tap('KeyE');
      check(!r.w.pricks, 'Bad registration accepted');
      let i = 0;
      for (const x of [14, 78, 50, 79]) {
        if (i === 2) {
          tap('KeyF');
          check(!cam.device && r.w.pricks === 2, 'Lost readings on exit');
          use(r.sites[0]);
        }
        cam.device.drag(-1, -1);
        cam.device.drag(x / 165, 45 / 174);
        tap('KeyE');
        chat();
        ++i;
      }
      check(!cam.device && r.d.notches === '4,20,13,20', 'Camera registration failed ' + r.d.notches);
      return;
    }
    if (problem.rig) {
      if (variant === 0) {
        use(r.sites[0]);
        tick(25);
        check(r.w.dry, 'No dry run');
      }
      if (variant === 1) {
        use(r.sites[2]);
        use(r.sites[0]);
        check(r.w.pin && r.w.dry, 'Disconnected catch sent');
        use(r.sites[2]);
      }
      use(r.sites[1]);
      check(r.w.jam, 'Pencil slipped');
      if (variant === 2) {
        use(r.sites[1]);
        use(r.sites[1]);
        check(r.w.jam, 'Pencil not replaced');
      }
      use(r.sites[0]);
      tick(38);
      check(r.d.latch === 'jammed' && !r.city.b.trial.height && r.city.b.trial.locked, 'Counterexample failed');
      return;
    }
    if (problem.strips) {
      const { rolls, matches } = problem.strips,
        { bands, early, late } = rolls(r.data.seed);
      const ok = [];
      for (let x = 0; x <= 7; x++) for (let y = 0; y <= 7; y++) if (matches(bands, x, y)) ok.push([x, y]);
      check(ok.length === 1, 'Timing ambiguous');
      use(r.sites[0]);
      check(cam.device, 'Bench did not open');
      for (let j = 0; j < 9; j++) tap('KeyA');
      tap('ArrowDown');
      for (let j = 0; j < 10; j++) tap('KeyD');
      tap('KeyE');
      tick(164);
      check(cam.device && !cam.device.job.locked && !!cam.device.job.notice, 'Failed to reject out-of-time roll');
      tap('KeyF');
      use(r.sites[0]);
      const [x, y] = ok[0];
      for (let j = 0; j < x; j++) tap('ArrowRight');
      tap('KeyS');
      for (let j = 7; j > y; j--) tap('ArrowLeft');
      tap('Space');
      tick(154);
      check(
        !cam.device && dialog.open,
        'Roll still playing at ' + x + ',' + y + ' ' + r.w.first + ' ' + r.w.second,
      );
      chat();
      check(r.d.riseDelay === late - early && r.d.porchDelay === early - 4, 'Incorrect synchronisation');
      return;
    }
    if (problem.keys) {
      const { cuts, shared } = problem.keys;
      use(r.sites[0]);
      let left = cuts.map((_, i) => i);
      const goto = (i) => {
        const j = cam.device.job.current;
        const x = (i % 4) - (j % 4),
          z = (i >> 2) - (j >> 2);
        for (let n = 0; n < Math.abs(x); n++) tap(x > 0 ? 'ArrowRight' : 'ArrowLeft');
        for (let n = 0; n < Math.abs(z); n++) tap(z > 0 ? 'KeyS' : 'KeyW');
        check(cam.device.job.current === i, 'Bad peg');
      };
      for (let n = 0; n < 6; n++) {
        const i = left[variant % left.length];
        goto(i);
        const job = cam.device.job;
        tap('KeyE');
        tick(49);
        if (!cam.device) {
          chat();
          check(r.d.foundHook === i, 'Wrong key');
          return;
        }
        const hit = job.count;
        check(hit >= 0 && hit < 4, 'Impossible number of rings');
        left = left.filter((j) => shared(cuts[i], cuts[j]) === hit);
        check(left.length > 0, 'Inconsistent answers');
        if (!n) {
          tap('KeyF');
          check(!cam.device, 'Still at desk');
          use(r.sites[0]);
          check(cam.device.job.current === i, 'Lost chalk marks');
        }
      }
      check(false, 'Out of keys');
    }
    if (problem.post) {
      const { sendBack, routeSlip } = problem.post;
      // Each of four routes must be a total one-to-one correspondence
      // between all eight possible dispatches and return markings.
      for (let order = 0; order < 4; order++)
        for (let receipt = 0; receipt < 8; receipt++) {
          const file = { data: { seed: (receipt << 8) + (order << 2) + 1 } };
          check(r.sites.filter((s) => sendBack(s.i, file) === routeSlip(file)).length === 1, 'Post collision');
        }
      const candidates = r.sites.filter((s) => sendBack(s.i, r) === routeSlip(r));
      check(candidates.length === 1, 'Ambiguous route');
      if (variant === 0) use(r.sites[(candidates[0].i + 2) % 8]);
      use(candidates[0]);
      return;
    }
    if (problem.cups) {
      const c = problem.cups;
      let score = c.again ? r.d.eveningSong : variant ? '31204' : '14203';
      if (c.again && variant === 2) score = [...score].reverse().join('');
      for (const n of score.slice(c.path(r).length)) {
        use(r.sites.find((s) => c.at(r, s.i) === +n));
      }
      return;
    }
    if (problem.slumber) {
      use(r.sites[0]);
      check(P.resting && r.d.sleptInLoft, 'No sleep');
      tick(143);
      if (P.resting) tap('KeyE');
      check(!P.resting, 'Still resting');
      return;
    }
    if (problem.projection) {
      use(r.sites[0]);
      return;
    }
    if (problem.plates) {
      use(r.sites[0]);
      check(cam.device, 'No lantern controls');
      const position = problem.plates.place;
      tap('KeyT');
      check(problem.plates.glass === 0, 'Glass I failed');
      tap('KeyT');
      check(problem.plates.glass === 1, 'Glass II failed');
      tap('KeyE');
      tap('KeyE');
      chat();
      check(cam.device && r.step.problem === problem, 'Mismatched glass accepted');
      if (position.flip) tap('KeyV');
      if (position.turn) tap('Space');
      for (const axis of ['x', 'y']) {
        const code = (axis === 'x' ? ['KeyA', 'KeyD'] : ['KeyW', 'KeyS'])[position[axis] > 0 ? 0 : 1];
        key(code, true);
        for (let i = 0; i < 70 && Math.abs(position[axis]) > 6; i++) tick();
        key(code, false);
        check(Math.abs(position[axis]) <= 6, 'Cannot move slide on ' + axis);
        actions++;
      }
      tap('KeyE');
      chat();
      check(!cam.device && r.d.slides, 'Glass failed to seat');
      return;
    }
    if (problem.winch) {
      const w = problem.winch;
      const { x, y, z } = r.sites[0].point;
      cam.yaw = 0;
      // Walk each painted quarter in a series of short tangents. The
      // save is allowed to begin with a partially wound capstan.
      const point = (a, d = 1.149) => [x + d * Math.sin(a), z - d * Math.cos(a)];
      function walk(a) {
        const [u, v] = point(a);
        let last = '';
        for (let i = 0; i < 120; i++) {
          const dx = u - P.pos.x,
            dz = v - P.pos.z;
          if (Math.hypot(dx, dz) < 0.034) break;
          const dir = Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'KeyA' : 'KeyD') : dz < 0 ? 'KeyW' : 'KeyS';
          if (last !== dir) {
            if (last) key(last, false);
            key(dir, true);
            last = dir;
          }
          tick();
        }
        if (last) key(last, false);
        check(Math.hypot(P.pos.x - u, P.pos.z - v) < 0.08, 'Cannot walk on capstan');
      }
      const start = w.count(r);
      const [u, v] = point((start * Math.PI) / 2);
      place(u, v, y, -Math.PI);
      checkpoint?.position(r.sites[0]);
      cam.yaw = 0;
      tick(9);
      if (!variant && start === 0) {
        walk(-0.97);
        walk(0);
        check(!w.count(r), 'Wound backwards');
      }
      for (let j = start; j < 12; j++) {
        if (P.form !== (w.bands(r)[j] === 'c' ? 'cat' : 'rat')) {
          tick(15);
          tap('KeyT');
          tick(23);
        }
        for (let k = 1; k <= 6; k++) walk(((j + k / 6) * Math.PI) / 2);
        tick(11);
        check(w.count(r) === j + 1, 'No click at ' + (j + 1));
        actions++;
      }
      tap('KeyE');
      chat();
      check(r.d.furled, 'Did not gather kite');
      return;
    }
    if (problem.parallax) {
      const field = problem.parallax;
      const s = r.sites[variant % r.sites.length];
      use(s);
      const angle = (axis, target) => {
        check(field.aim, 'No view through the telescope');
        for (let i = 0; i < 140; i++) {
          const d = target - field.aim[axis];
          if (Math.abs(d) < 0.21) return;
          const code = (axis ? ['KeyS', 'KeyW'] : ['KeyA', 'KeyD'])[d < 0 ? 0 : 1];
          key(code, true);
          tick();
          key(code, false);
        }
        throw Error('Cannot reach angle ' + target + ' on axis ' + axis);
      };
      for (let j = 0; j < 4; j++) {
        const [x, y] = field.direction(r, s.i, j);
        angle(0, x);
        angle(1, y);
        check(g.near === 'Mark ' + field.lamps[j][0], 'Blank sight');
        tap('KeyE');
        chat();
        actions++;
        if (variant === 0 && j === 1) {
          tap('Escape');
          check(!cam.device, 'Telescope retained movement');
          tap('KeyE');
        }
      }
      check(!cam.device && !document.body.classList.contains('sighting'), 'Left view engaged');
      return;
    }
    if (problem.acoustic) {
      const { needVoice, correct } = problem.acoustic;
      const voice = resolve(needVoice, r);
      const targets = r.sites.filter((s) => correct(r, s.i)),
        falseEnds = r.sites.filter((s) => !correct(r, s.i));
      check(targets.length, 'No real source');
      const indices = (variant === 0 ? falseEnds : []).concat(targets[variant % targets.length]).map((s) => s.i);
      for (const i of indices) {
        const source = r.sites[i];
        if (variant === 0) use(source);
        if (voice !== 'rat') use({ ...source, form: 'cat' }, true);
        if (voice === 'rat' || voice === 'both') use({ ...source, form: 'rat' }, true);
        use(r.sites[i]);
      }
      return;
    }
    if (problem.case) {
      const { clues, take, accept } = problem.case;
      const sets = [];
      for (let n = 0; n < 1 << clues.length; n++) {
        const which = clues.flatMap((_, i) => (n & (1 << i) ? [i] : []));
        if (which.length === take) sets.push(which);
      }
      const ok = sets.filter((ns) => accept(ns, r)),
        bad = sets.find((ns) => !accept(ns, r));
      check(ok.length, 'No valid presentation');
      const mark = (ns) => ns.forEach((i) => use(r.sites[i]));
      mark(clues.map((_, i) => i));
      if (!variant && bad) {
        mark(bad);
        use(r.sites.at(-1));
        mark(bad);
      }
      mark(ok[variant % ok.length]);
      use(r.sites.at(-1));
      return;
    }
    if (problem.traces) {
      const ends = problem.traces;
      const all = r.sites.filter((s) => resolve(ends[s.i][4], r));
      check(all.length, 'No end of trail');
      if (variant === 0) for (const s of r.sites.filter((x) => !resolve(ends[x.i][4], r))) use(s);
      use(all[variant % all.length]);
      return;
    }
    if (problem.market) {
      const { get, condition, limits } = problem.market;
      const all = limits.reduce(
        (a, n) => a.flatMap((v) => Array.from({ length: n + 1 }, (_, i) => v.concat(i))),
        [[]],
      );
      const solutions = all.filter((a) => condition(a, r));
      check(solutions.length, 'No viable market');
      const target = solutions[variant % solutions.length];
      if (variant === 1) use(r.sites.at(-1));
      for (let i = 0; i < target.length; i++) {
        let tries = 0;
        do {
          use(r.sites[i]);
          check(++tries <= limits[i] + 1, 'Bad market');
        } while (get(r)[i] !== target[i]);
      }
      use(r.sites.at(-1));
      return;
    }
    if (problem.dinner) {
      const q = r.sites[0].point;
      form('cat');
      place(q.x - 0.162, q.z, q.y, Math.PI);
      checkpoint?.position(r.sites[0]);
      tap('KeyE');
      chat();
      check(r.step.problem === problem, 'A single place counted twice');
      place(q.x, q.z, q.y, Math.PI / 2);
      if (draw) step(1, 1 / 30, true);
      tap('KeyE');
      chat();
      actions++;
      return;
    }
    if (problem.network) {
      const { get, mask, wanted } = problem.network;
      const choices = [];
      for (let n = 0; n < 2 ** mask.length; n++) {
        let bits = get(r);
        for (let k = 0; k < mask.length; k++) if (n & (1 << k)) bits ^= mask[k];
        if (bits === wanted(r)) choices.push(n);
      }
      check(choices.length, 'Dead circuit');
      const n = choices[variant % choices.length];
      if (!variant) {
        use(r.sites[1]);
        use(r.sites[1]);
      }
      for (let i = 0; i < mask.length; i++) if (n & (1 << i)) use(r.sites[i]);
      check(get(r) === wanted(r), 'Incorrect state for bell');
      use(r.sites.at(-1));
      return;
    }
    if (problem.carpet) {
      const { initial, cell, n, valid, position } = problem.carpet;
      // Solve from the evidence, independent of any hand-picked answer.
      const options = [];
      const enumerate = (s) => {
        if (options.length > 2) return;
        const k = s.indexOf('.');
        if (k === -1) {
          if (valid(s)) options.push(s);
          return;
        }
        for (const ink of 'cr') enumerate(s.slice(0, k) + ink + s.slice(k + 1));
      };
      enumerate(initial);
      check(options.length, 'Impossible counter');
      const target = options[variant % options.length];
      const q = r.sites[0].point;
      for (const token of 'cr') {
        for (let i = 0; i < target.length; i++) {
          if (target[i] !== token || initial[i] !== '.' || r.w.ink?.[i] === token) continue;
          const a = token === 'c' ? 'cat' : 'rat';
          form(a);
          place(q.x + ((i % n) - (n - 1) / 2) * cell, q.z + (Math.floor(i / n) - (n - 1) / 2) * cell, q.y);
          check(position(r) === i, 'On wrong tile ' + i);
          checkpoint?.position(r.sites[0]);
          if (draw) step(1, 1 / 30, true);
          tap('KeyE');
          chat();
          actions++;
        }
      }
      return;
    }
    if (problem.items) {
      const all = problem.items.reduce((a, item) => a.flatMap((v) => item[2].map((_, i) => v.concat(i))), [[]]);
      const solutions = all.filter((a) => problem.works(a, r));
      check(solutions.length > 0, 'No solution');
      const target = solutions[variant % solutions.length];
      for (let i = 0; i < target.length; i++) {
        for (let j = 0; problem.get(r)[i] !== target[i]; j++) {
          check(j <= 6, 'Knob failed');
          use(r.sites[i]);
        }
      }
      use(r.sites[problem.result]);
      if (problem.flight) {
        tick(120);
        chat();
      }
      return;
    }
    if (problem.score) {
      for (const n of problem.score(r)) {
        const s = r.sites[+n];
        use(s, !!r.step.sites[n].byVoice);
      }
      return;
    }
    if (problem.actions) {
      const s = r.sites[0];
      for (let i = 0; i < problem.actions.length; i++) {
        reach(s);
        tap('KeyE');
        chat();
        pick('set' + i);
        actions++;
      }
      reach(s);
      tap('KeyE');
      chat();
      pick('result');
      actions++;
      if (problem.answer) pick('test' + resolve(problem.answer[2], r));
      return;
    }
    throw Error('Unrecognized field activity ' + where());
  }
  if (!g.story.book) {
    place(places.lumen.x, places.lumen.z - 0.54, 0);
    check(g.near?.includes('Lumen'), 'No sequel at dawn');
    tap('KeyE');
    chat();
    actions++;
  }
  let count = 0;
  while ((r.e < until || (r.e === until && r.s < stage)) && r.chapter) {
    check(++count < 5000, 'Loop');
    check(page().tasks.length, 'Missing journal');
    const e = r.e,
      s = r.s,
      before = r.sites.length;
    if (verbose) console.log('Testing ' + e + '.' + s + ' ' + r.sites.map((a) => a.at).join(' / '));
    checkpoint?.scene(r);
    if (r.step.problem) solve(r.step.problem);
    else {
      const actions = r.sites.filter((s) => !s.revisit);
      use(actions[variant % actions.length]);
    }
    check(r.e !== e || r.s !== s || r.sites.length < before, 'Stalled at ' + r.sites[0]?.at);
    if (e !== r.e) {
      const title = episodes[e].title;
      const completed = actions - startActions;
      startActions = actions;
      results.push({ title, completed });
      if (verbose) console.log('Passed ' + title + ' (' + completed + ')');
    }
  }
  if (!r.chapter) checkpoint?.end(r);
  check(!dialog.open && g.story.wallet.cash >= 0, 'Bad end state');
  check(!r.data.bets.some((o) => o.episode < r.e && o.win === null), 'Unsettled prediction');
  return {
    length: episodes.length,
    from: prev,
    to: r.e,
    actions,
    experiments,
    size: exportSave().length,
    cash: g.story.wallet.cash,
    results,
  };
}
export async function runWindows(variant = 0, verbose = false) {
  const browser = await launch();
  const errors = [];
  try {
    const p = await browser.newPage({ viewport: { width: 1100, height: 730 } });
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.log('Error', e.message);
    });
    if (verbose)
      p.on('console', (e) => {
        if (['log', 'error'].includes(e.type())) console.log(e.text().slice(0, 360));
      });
    await continueSave(p);
    const first = await p.evaluate(exercise, { variant, until: 2, verbose });
    await p.reload();
    await p.waitForFunction(() => !!window.__game);
    const rest = await p.evaluate(exercise, { variant, verbose });
    assert.equal(rest.to, rest.length);
    assert.equal(first.to, rest.from);
    assert.equal(
      first.cash +
        (rest.length - first.to) * 10 -
        (await p.evaluate(() => {
          const d = __game.story.book.routes.windows.decisions;
          return (d.advance || 0) - (d.change || 0);
        })) +
        (variant
          ? 0
          : await p.evaluate(() =>
              __game.story.book.routes.windows.bets
                .filter((b) => b.episode >= 2)
                .reduce((n, b) => n + (b.win ? b.cost : -b.cost), 0),
            )),
      rest.cash,
    );
    await p.reload();
    await p.waitForFunction(() => !!window.__game);
    assert.deepEqual(
      await p.evaluate(() => [__game.story.book.routes.windows.episode, __game.story.wallet.cash]),
      [rest.to, rest.cash],
    );
    assert.deepEqual(errors, []);
    console.log('The Window Society passed', {
      chapters: rest.length,
      actions: first.actions + rest.actions,
      experiments: first.experiments + rest.experiments,
      backupBytes: rest.size,
      cash: rest.cash,
    });
  } finally {
    await browser.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await runWindows(
    Number(process.argv.slice(2).find((x) => /^[0-9]+$/.test(x)) || 0),
    process.argv.includes('--verbose'),
  );

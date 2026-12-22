// Compare each point of interest with the real collision, sight line and
// route planner. The walking test covers motion and quest completion.
import assert from 'node:assert/strict';
import { launch, url, manualTime } from './browser.mjs';
const browser = await launch();
const errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 719, height: 516 } });
  await manualTime(p);
  p.on('pageerror', (e) => errors.push(String(e)));
  await p.goto(url);
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await p.keyboard.press('KeyH');
  await p.keyboard.press('KeyH');
  const report = await p.evaluate(async () => {
    const { P, story, flags, startQuest, continuation: cont } = __game;
    const { scenes } = await import('./dev-orchard.js');
    const { journey } = await import('./orchard-journey.js');
    const { readBook } = await import('./after-state.js');
    const { FORMS, swapForm } = await import('./player.js');
    const { touches, covers, topAt, bottomAt } = await import('./shapes.js');
    const { annexFloor } = await import('./annex-space.js');

    Object.assign(flags, {
      met: true,
      notice: true,
      paid: true,
      visit: true,
      stage: true,
      fire: true,
      climb: true,
      gavecheese1: true,
      gavecheese2: true,
      gavecheese3: true,
    });
    startQuest(5);
    const failures = [],
      tight = [],
      visited = new Set();
    let checks = 0;
    function reach(a, o, from) {
      const [u, v] = o.at;
      const swim = o.kind === 'buoy';
      const paddle = o.kind === 'wash' || o.key === 'short' || swim;
      const f = FORMS[P.form];
      const radius = o.paint.radius ?? (o.paint.speaker ? 1.148 : 0.908);
      let physical = 0;
      for (const factor of [0.613, 0.856, 0.399, 0.175, 0.969, 0.057]) {
        for (let i = 0; i < 18; i++) {
          const theta = i * 2.3999632;
          const x = u + Math.sin(theta) * factor * radius,
            z = v + Math.cos(theta) * factor * radius;
          const X = a.left + x,
            Z = a.top + z;
          let y = a.land.ground(x, z);
          for (const c of a.solids) {
            if (!c.land && covers(c, X, Z) && (c.deck || c.top <= y + f.step || (paddle && c.top <= 6.05)))
              y = Math.max(c.top, y);
          }
          const level = a.waterAt({ x: X, z: Z });
          if (level > y) {
            if (!swim) continue;
            y = level - (P.form === 'rat' ? 0.055 : 0.201);
          } else if (swim) continue;
          const clipped = a.solids.some(
            (c) =>
              !c.land &&
              topAt(c, X, Z) > y + 0.039 &&
              bottomAt(c, X, Z) < y + f.h - 0.008 &&
              touches(c, X, Z, f.r),
          );
          if (clipped) continue;
          P.pos.set(X, y, Z);
          P.yaw = theta + Math.PI;
          if (cont.active.action()?.label !== o.label) continue;
          physical++;
          if (paddle) return 2;
          const dest = a.planWalk(X, Z, from, P.form).at(-1);
          if (dest && Math.hypot(dest[0] - X, dest[1] - Z) < 0.25) return 2;
          if (physical > 6) return 1;
        }
      }
      return Number(!!physical);
    }
    const run = (data, variant = '') => {
      story.book = readBook({
        focus: 'orchard',
        routes: { windows: { episode: 41 }, orchard: { ...data, perch: null } },
      });
      cont.sync();
      __game.step(2, 1 / 45, false);
      const a = annexFloor();
      if (!a) throw Error('Missing orchard after opening ' + data.step);
      const from = P.pos.clone();
      const ctx = { P, active: true, state: story.book.routes.orchard };
      const rule = journey(ctx);
      rule.sync();
      for (const form of ['cat', 'rat']) {
        if (P.form !== form) swapForm();
        for (const node of rule.nodes) {
          if (!node.use || node.d !== a.id) continue;
          const key = [form, node.key, node.kind, node.d, ...node.at, node.label, variant].join('|');
          if (visited.has(key)) continue;
          visited.add(key);
          const result = reach(a, node, from);
          const info = [data.step, node.key, node.d, form, node.label, ...node.at];
          if (!result) failures.push(info);
          else if (result === 1) tight.push(info);
          checks++;
        }
      }
    };
    for (let d = 0; d < 4; d++) {
      for (const { data } of scenes) run({ ...data, district: d });
      for (const i of [2 * d, 2 * d + 1]) {
        for (const n of [27, 34]) run({ ...scenes[n].data, district: d, planted: 1 + i });
      }
      run({ ...scenes[14].data, district: d, dead: 2, pollen: 3, hold: 0 });
      run({ ...scenes[35].data, district: d, cycle: 1, dusk: 1, hold: 0 });
      run({ ...scenes[35].data, district: d, company: 1, spread: [3, 6, 1, 0] });
    }
    return { failures, tight, checks };
  });
  console.log(JSON.stringify(report, null, 2));
  assert.deepEqual(errors, []);
  assert.deepEqual(report.failures, []);
} finally {
  await browser.close();
}

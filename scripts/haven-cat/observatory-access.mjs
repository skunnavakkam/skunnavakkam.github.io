// Every claimed interaction in Sea Gate must have an actual stance on
// a walkable surface with a clear line at the animal's chest. Approach
// both sizes independently, including the upper and lower parts of C.
import { launch, manualTime, url } from './browser.mjs';
import { dawn } from './windows-tests.mjs';
import assert from 'node:assert/strict';
const b = await launch();
try {
  const page = await b.newPage({ viewport: { width: 887, height: 551 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await manualTime(page);
  await page.addInitScript((seed) => localStorage.setItem('haven-cat.lights.v2', JSON.stringify(seed)), {
    ...dawn,
    edition: 4,
    book: { phase: 5, focus: 'observatory', routes: { windows: { episode: 41 }, observatory: { inside: true } } },
  });
  await page.goto(url);
  await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  const report = await page.evaluate(async () => {
    const { annexFloor } = await import('./annex-space.js');
    const { scenes } = await import('./dev-observatory.js');
    const { X, Z } = await import('./observatory-plan.js');
    const { touches, covers, topAt, bottomAt } = await import('./shapes.js');
    const { readThread } = await import('./observatory-state.js');
    const { FORMS, swapForm } = await import('./player.js');
    const { plan } = await import('./paths.js');
    const { story, P } = __game,
      a = annexFloor(),
      from = P.pos.clone();
    const seen = new Set(),
      fails = [],
      narrow = [],
      poses = {};
    const val = (v) => (typeof v === 'function' ? v() : v);
    const samples = [0.645, 0.833, 0.966, 0.437, 0.313, 0.131, 0.024];
    let n = 0;
    function reach(q, pos, upper, debug) {
      const [x, z] = pos,
        f = FORMS[P.form];
      let count = 0;
      for (const fraction of samples)
        for (let j = 0; j < 18; j++) {
          const d = fraction * q.range;
          const xx = X + x + d * Math.sin(j * 2.399963),
            zz = Z + z + d * Math.cos(j * 2.399963);
          let h = 0;
          for (const c of a.solids) {
            if (!covers(c, xx, zz)) continue;
            const top = topAt(c, xx, zz);
            if (top <= f.step || (upper && top <= 0.571)) h = Math.max(h, top);
          }
          if (upper && h < 0.323) continue;
          const inside = a.solids.some(
            (c) =>
              topAt(c, xx, zz) > h + 0.037 &&
              bottomAt(c, xx, zz) < h + f.h - 0.008 &&
              touches(c, xx, zz, f.r * 0.963),
          );
          if (inside) continue;
          P.pos.set(xx, h, zz);
          const test = val(q.label);
          if (!test || a.action()?.label !== test) continue;
          count++;
          const route = upper ? [[xx, zz]] : plan(xx, zz, from, P.form);
          if (route.length && Math.hypot(route.at(-1)[0] - xx, route.at(-1)[1] - zz) < 0.331) {
            if (debug) poses[debug] = [+(xx - X).toFixed(3), +(zz - Z).toFixed(3), +h.toFixed(3)];
            return 2;
          }
          if (count > 12) break;
        }
      return count > 0 ? 1 : 0;
    }
    function check(raw) {
      const state = readThread({ ...raw, inside: true });
      story.book.routes.observatory = state;
      for (const form of ['cat', 'rat']) {
        if (P.form !== form) swapForm();
        for (const q of a.spots) {
          if (q.priority < 0 && q.key && ['Brindle', 'Oona', 'Kestrel'].includes(q.key)) continue;
          const pos = val(q.here);
          if (!pos) continue;
          const high = q.key === 'large' && [3, 30].includes(state.step);
          P.pos.set(X + pos[0], high ? 0.452 : 0, Z + pos[1]);
          const label = val(q.label);
          if (!label) continue;
          if (high && form === 'rat') continue;
          const test = [form, q.key, label, ...pos];
          if (seen.has(String(test))) continue;
          seen.add(String(test));
          n++;
          const description = [state.step, ...test];
          const result = reach(q, pos, high, form === 'cat' ? state.step + '/' + q.key : null);
          if (!result) fails.push(description);
          if (result === 1) narrow.push(description);
        }
      }
    }
    for (const s of scenes) check(s.data);
    check({ ...scenes[10].data, promise: 'west' });
    check({ ...scenes[24].data, dress: 'missed' });
    check({ ...scenes[30].data, inherit: 'museum' });
    check({ ...scenes[30].data, inherit: 'travelling' });
    check({ ...scenes[28].data, showPart: 1 });
    return { n, narrow, fails, poses };
  });
  if (process.env.OBS_POSITIONS) console.log(JSON.stringify(report.poses));
  delete report.poses;
  console.log(JSON.stringify(report));
  assert.deepEqual(errors, []);
  assert.deepEqual(report.fails, []);
  assert.deepEqual(report.narrow, []);
} finally {
  await b.close();
}

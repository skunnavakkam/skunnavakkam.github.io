// Rebuild optional rehearsal checkpoints with three real decision paths.
// The player receives an example history, never the puzzle solvers.
// These disposable browser contexts do not share a profile with the game.
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';
import { writeFileSync } from 'node:fs';

async function install(seed) {
  const { rayColliders, colliders } = await import('./engine.js');
  const { FORMS } = await import('./player.js');
  const { covers, touches, topAt, bottomAt } = await import('./shapes.js');
  const g = window.__game;
  const list = [];
  let frame;
  const round = (x) => +x.toFixed(5);
  const base = (r) => structuredClone({ data: r.data, phase: g.story.book.phase, caption: r.sites?.[0]?.title });
  // Only the campaign seed is fixed. The route tests still have to play it.
  const next = Crypto.prototype.getRandomValues;
  Crypto.prototype.getRandomValues = function (a) {
    const value = next.call(this, a);
    if (a instanceof Uint32Array && a.length === 1) a[0] = seed;
    return value;
  };
  window.devRecorder = {
    list,
    scene(r) {
      if (frame?.data.episode === r.e && frame?.data.stage === r.s) return;
      frame = base(r);
      list.push(frame);
    },
    // Try the open side of a scene first. Leave enough space between actors
    // to see the object they are discussing. The player code then checks
    // the actual contact and prompt, just as it does on an ordinary walk.
    approach(s) {
      if (!frame?.pose && s.at === 'oldLamp') return [[0.155, -0.766, 0, 0, -0.055]];
      if (!frame?.pose && s.at === 'cane') return [[0.893, 0.034, 0, 0, -0.067]];
      if (
        !frame ||
        frame.pose ||
        s.hop ||
        s.perch ||
        s.test ||
        s.wet ||
        s.swim ||
        s.side ||
        !s.point ||
        s.point.sash ||
        s.point.below
      )
        return [];
      const { x, y, z } = s.point;
      const rat = g.P.form === 'rat',
        f = FORMS[g.P.form];
      const r = f.r,
        candidates = [];
      const range = Math.min(s.radius ?? 1.08, rat ? 0.609 : s.obj?.animal ? 1.116 : 1.056);
      const objects = colliders.filter((c) => x >= c.x1 - 2 && x <= c.x2 + 2 && z >= c.z1 - 2 && z <= c.z2 + 2);
      for (const distance of [range * 0.892, range * 0.617]) {
        for (let i = 0; i < 10; i++) {
          const angle = (i * 2 * Math.PI) / 10 + 0.38;
          const sx = Math.sin(angle),
            sz = Math.cos(angle);
          const dx = sx * distance,
            dz = sz * distance,
            X = x + dx,
            Z = z + dz;
          let Y = 0;
          for (const c of objects)
            if (c.top > Y && covers(c, X, Z)) {
              const h = topAt(c, X, Z);
              if (h > Y && h <= y + 0.083) Y = h;
            }
          if (
            Math.abs(y - Y) > (s.point.district?.startsWith('inn') ? 1.025 : 0.925) ||
            objects.some(
              (c) => touches(c, X, Z, r * 1.07) && topAt(c, X, Z) > Y + 0.034 && bottomAt(c, X, Z) < Y + f.h,
            )
          )
            continue;
          const eye = Y + f.h * 0.9,
            dh = y + 0.108 - eye;
          if (rayColliders(X, eye, Z, -dx, dh, -dz, 1) < 0.837) continue;
          const tilt = Math.max(0.02, 0.317 - 0.512 * Math.max(0, dh));
          const reach =
            rayColliders(X, eye, Z, sx * Math.cos(tilt), Math.sin(tilt), sz * Math.cos(tilt), 1.92 * f.cam) /
            f.cam;
          const alignment = s.point.nx * sx + s.point.nz * sz;
          const score =
            (reach < 0.7 ? -4 : reach) +
            distance * 0.58 +
            (Number.isFinite(alignment) ? 0.129 * alignment : 0) -
            Math.abs(dh) * 0.41;
          candidates.push([dx, dz, Y, score, tilt]);
        }
      }
      return candidates.sort((a, b) => b[3] - a[3]).slice(0, 4);
    },
    position(s, pitch) {
      if (!frame || frame.pose) return;
      const p = g.P.pos;
      frame.pose = [round(p.x), round(p.y), round(p.z), round(g.P.yaw), g.P.form];
      if (Number.isFinite(pitch)) frame.pose.push(round(pitch));
      if (s.wet) frame.wet = true;
      frame.label = s.label;
    },
    end(r) {
      list.push(base(r));
    },
  };
}

function delta(frames) {
  let previous = { decisions: {}, notes: [], bets: [] };
  const state = [];
  for (const { pose, wet, data, caption, phase, label } of frames) {
    const { episode, stage, decisions, notes, ...rest } = data;
    if (!pose && caption) console.warn('Missing pose', episode, stage, caption);
    const d = {};
    for (const k of new Set([...Object.keys(decisions), ...Object.keys(previous.decisions)]))
      if (decisions[k] !== previous.decisions[k]) d[k] = decisions[k] ?? null;
    const start = previous.notes.length;
    if (!previous.notes.every((s, i) => s === notes[i])) throw Error('Note history is not additive');
    const change = {};
    for (const [k, v] of Object.entries(rest))
      if (JSON.stringify(previous[k]) !== JSON.stringify(v)) change[k] = v;
    state.push([
      episode,
      stage,
      phase,
      caption || '',
      pose ?? null,
      d,
      notes.slice(start),
      change,
      wet ? 1 : 0,
      label ?? '',
    ]);
    previous = data;
  }
  return state;
}
const browser = await launch();
const result = [];
try {
  for (const variant of [0, 1, 2]) {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error(e.message));
    await continueSave(page);
    await page.evaluate(install, [5764319, 731231, 258928][variant]);
    const summary = await page.evaluate(exercise, { variant });
    const frames = await page.evaluate(() => window.devRecorder.list);
    result.push(delta(frames));
    console.log(
      'Rehearsal',
      variant,
      summary.length,
      'chapters',
      frames.length,
      'checkpoints',
      summary.actions,
      'actions.',
    );
    await page.close();
  }
} finally {
  await browser.close();
}
const script =
  '// Generated by dev-record.mjs from playable branches. Loaded only in dev mode.\nexport const records = [\n' +
  result.map((v) => '[\n' + v.map((x) => JSON.stringify(x)).join(',\n') + '\n]').join(',\n') +
  '\n];\n';
writeFileSync(new URL('../../static/haven-cat/dev-records.js', import.meta.url), script);

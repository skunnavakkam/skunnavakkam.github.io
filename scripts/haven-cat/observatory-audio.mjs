// Render the actual cues through the host mix at the default volume.
// This probes the same sample timing on an offline clock, in seconds.
// No context, recording or network access outside the local game.
import assert from 'node:assert/strict';
import { launch, url } from './browser.mjs';
const b = await launch();
try {
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route(url, (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Sea Gate</title>' }),
  );
  const sample = async (test, muted = false) => {
    await p.goto(url);
    return p.evaluate(
      async ([test, muted]) => {
        const rate = 24000;
        const duration = ['premiere', 'cold'].includes(test) ? 17 : 5;
        const ctx = new OfflineAudioContext(2, duration * rate, rate);
        window.AudioContext = function () {
          return ctx;
        };
        const { audio, prepareMusic, mute } = await import('./sound.js');
        const { soundStage } = await import('./observatory-score.js');
        audio();
        const data = await prepareMusic('foley');
        if (!data) throw Error('Missing local Foley cues');
        mute(muted);
        const stage = { s: { pattern: [0, 1, 2, 3, 1, 0, 3] }, pos: [3, -19], night: test === 'night', rest: [] };
        const score = soundStage(stage);
        score.ready();
        if (test === 'cold' || test === 'cancelled') {
          score.passage('premiere');
          if (test === 'cancelled') score.stop();
          await prepareMusic('foley');
          await Promise.resolve();
        } else await Promise.resolve();
        if (test === 'day' || test === 'night') {
          await Promise.all([prepareMusic('garden'), prepareMusic('crickets')]);
          stage.mix(ctx, ctx.destination, null, 0, 1);
          await Promise.resolve();
          stage.mix(ctx, ctx.destination, null, 0, 1);
        } else if (test === 'premiere') score.passage('premiere');
        else if (test === 'voices') {
          for (let n = 0; n < 4; n++) score.instrument(n, 1, n * 1.17);
        } else if (test !== 'cold' && test !== 'cancelled')
          score.echo({ direct: true, wall: test === 'both', floor: test === 'both' });
        const performance = await ctx.startRendering();
        const sums = new Float64Array(duration * 10);
        let peak = 0,
          total = 0;
        for (let channel = 0; channel < 2; channel++) {
          const samples = performance.getChannelData(channel);
          for (let i = 0; i < samples.length; i++) {
            const v = samples[i];
            peak = Math.max(peak, Math.abs(v));
            total += v * v;
            sums[Math.floor((i * 10) / rate)] += v * v;
          }
        }
        return { peak, total, energy: Array.from(sums, (x) => +x.toFixed(6)) };
      },
      [test, muted],
    );
  };
  const orchestra = await sample('premiere');
  const cold = await sample('cold');
  const cancelled = await sample('cancelled');
  assert.ok(cold.peak > 0.005 && Math.abs(cold.total - orchestra.total) < 0.0001);
  assert.equal(cancelled.peak, 0);
  const voices = await sample('voices');
  const dry = await sample('direct');
  const echoes = await sample('both');
  const quiet = await sample('voices', true);
  const day = await sample('day'),
    night = await sample('night');
  assert.ok(day.peak > 0.001 && night.peak > 0.001 && Math.abs(day.peak - night.peak) > 0.0001);

  const range = (v, a, b) => v.energy.slice(Math.floor(a * 10), Math.floor(b * 10)).reduce((x, y) => x + y, 0);
  for (const performance of [orchestra, voices, dry, echoes]) {
    assert.ok(performance.peak > 0.005 && performance.peak < 0.96, JSON.stringify(performance));
    assert.ok(performance.total > 0.09);
  }
  for (let j = 0; j < 4; j++) assert.ok(range(voices, j * 1.17, j * 1.17 + 0.474) > 0.009);
  assert.ok(range(orchestra, 12, 15) > 0.5);
  assert.ok(range(echoes, 0.805, 1.803) > range(dry, 0.805, 1.803) * 1.12);
  assert.equal(quiet.peak, 0);
  assert.deepEqual(errors, []);
  console.log(
    'Sea Gate played 4 practical sounds, clear and reflected bell, mute, premiere, cold start and cancel. Peak',
    orchestra.peak.toFixed(4),
  );
} finally {
  await b.close();
}

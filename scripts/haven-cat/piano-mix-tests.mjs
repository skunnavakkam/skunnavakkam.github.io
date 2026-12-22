// Verify what reaches the music bus in real time, without a simulated
// clock or hits from a player. A silent recording must fail this test.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
const browser = await launch();
try {
  const errors = [];
  const p = await browser.newPage({ viewport: { width: 1024, height: 726 } });
  p.on('pageerror', (e) => errors.push(String(e)));
  await manualTime(p);
  const requests = [];
  p.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.includes('/assets/audio/')) requests.push(u.pathname.split('/').at(-1));
  });
  await p.goto(url + '?dev#play/rhythm');
  await p.waitForFunction(() => window.__game, null, { timeout: 60000 });
  await p.evaluate(() => __game.step(20, 1 / 30, false));
  await p.keyboard.press('e');
  const tracks = await p.evaluate(async () => {
    const { audio, musicOutput, prepareMusic } = await import('./sound.js');
    const { songs } = await import('./events/songs.js');
    const { perform, warmPiano } = await import('./events/piano-audio.js');
    const a = audio();
    await a.resume();
    await warmPiano();
    const analyser = a.createAnalyser();
    analyser.fftSize = 2048;
    musicOutput().connect(analyser);
    window.measure = async (index) => {
      const s = songs[index],
        beat = 60 / s.bpm;
      const buffer = await prepareMusic(s.audio);
      if (!buffer) throw Error('Missing band recording ' + s.audio);
      const data = buffer.getChannelData(0);
      const rms = (y) => Math.sqrt(y.reduce((sum, x) => sum + x * x, 0) / y.length);
      const section = (t, n) =>
        rms(data.subarray(Math.floor(t * buffer.sampleRate), Math.floor((t + n) * buffer.sampleRate)));
      const intros = [0, 1, 2, 3].map((i) => section(i * beat, 0.093));
      const verses = [];
      for (let t = 4; t < s.beats - 4; t += 4) verses.push(section(t * beat, beat * 4));
      const player = perform(s);
      const out = new Float32Array(analyser.fftSize);
      const levels = [[], [], [], [], []];
      const until = performance.now() + 12000;
      while (player.time() < beat * 6.5) {
        if (performance.now() > until) throw Error('Stalled music ' + s.title);
        const elapsed = player.time();
        analyser.getFloatTimeDomainData(out);
        levels[Math.min(4, Math.floor(elapsed / beat))].push(rms(out));
        await new Promise((ok) => setTimeout(ok, 12));
      }
      player.stop();
      await new Promise((ok) => setTimeout(ok, 165));
      analyser.getFloatTimeDomainData(out);
      return {
        name: s.title,
        intro: Math.min(...intros),
        bar: Math.min(...verses),
        duration: buffer.duration - s.beats * beat,
        heard: levels.map((x) => Math.max(...x)),
        rest: rms(out),
      };
    };
    return songs.map((song) => song.audio);
  });
  assert.ok(
    requests.filter((path) => tracks.includes(path.split('.')[0])).length <= 1,
    'Opening a sheet must not preload the entire library',
  );
  for (const [i, id] of tracks.entries()) {
    const r = await p.evaluate((i) => measure(i), i);
    console.log(
      r.name,
      'clicks',
      r.heard
        .slice(0, 4)
        .map((t) => t.toFixed(3))
        .join(' '),
      'band',
      r.heard[4].toFixed(3),
    );
    assert.ok(r.intro > 0.008 && r.bar > 0.04 && r.duration > 0, JSON.stringify(r));
    assert.ok(r.heard.every((n) => n > 0.005) && r.heard[4] > 0.045 && r.rest < 0.001, JSON.stringify(r));
    assert.ok(requests.includes(id + '.ogg') || requests.includes(id + '.mp3'));
  }
  assert.deepEqual(errors, []);
  console.log('Every count, backing bar and stop passed. No piano notes played.');
} finally {
  await browser.close();
}

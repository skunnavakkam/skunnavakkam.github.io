// Reproduce a tab change during a pending piano decode. One take must
// create one backing, and output delay must affect time exactly once.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 650 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await manualTime(page);
  await page.goto(url);
  await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
  await page.keyboard.press('KeyH');
  const result = await page.evaluate(async () => {
    const { audio, prepareMusic, performanceTrack } = await import('./sound.js');
    const { songs } = await import('./events/songs.js');
    const channel = audio();
    await channel.resume();
    const starts = [];
    const native = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (at, offset, ...rest) {
      starts.push({ at, offset, recording: this.buffer });
      return native.call(this, at, offset, ...rest);
    };
    let now = 4;
    Object.defineProperties(channel, {
      currentTime: { get: () => now },
      outputLatency: { value: 0.16 },
      baseLatency: { value: 0.02 },
    });
    const name = songs[0].audio;
    const track = performanceTrack(name);
    track.pause();
    track.resume();
    const recording = await prepareMusic(name);
    if (!recording) throw Error('Missing piano backing');
    const runs = () => starts.filter((item) => item.recording === recording);
    const first = runs();
    now = first[0].at + 0.18 + 2.56;
    const hit = track.time();
    track.pause();
    now += 11;
    const rest = track.time();
    track.resume(1.25);
    const take = runs().at(-1);
    now = take.at + 0.18 + 0.25;
    const pickup = track.pickup;
    const frozen = track.time();
    now += 1.5;
    const later = track.time();
    track.stop();
    track.stop();
    track.resume();
    const { perform, warmPiano } = await import('./events/piano-audio.js');
    await warmPiano();
    // The scheduled section is also the guide pulse if a recording drops out.
    const arrangement = { ...songs[0], audio: null };
    const begin = now;
    const song = perform(arrangement);
    now = begin + 0.075 + 0.18 + 3.25;
    const contact = song.time();
    song.pause();
    now += 7;
    const held = song.time();
    song.resume(1.2);
    now += 0.075 + 0.18 + 0.25;
    const replay = song.pickup;
    const leadIn = song.time();
    now += 1.25;
    const continued = song.time();
    song.stop();
    now += 4;
    song.resume();
    const ended = song.time();
    return {
      arranged: [contact, held, replay, leadIn, continued, ended],
      startCount: first.length,
      count: runs().length,
      hit,
      rest,
      offset: take.offset,
      pickup,
      frozen,
      later,
    };
  });
  const ms = (s) => Math.round(s * 1000);
  assert.equal(result.startCount, 1);
  assert.equal(result.count, 2);
  assert.deepEqual([result.hit, result.rest, result.frozen].map(ms), [2560, 2560, 2560]);
  assert.deepEqual([result.offset, result.pickup, result.later].map(ms), [1310, 1000, 3060]);
  assert.deepEqual(result.arranged.map(ms), [3250, 3250, 950, 3250, 3550, 3550]);
  assert.deepEqual(errors, []);
  console.log(
    'Piano passed. Recorded and scheduled accompaniments, delayed decode, 180 ms output delay, pause, pickup and teardown.',
  );
} finally {
  await browser.close();
}

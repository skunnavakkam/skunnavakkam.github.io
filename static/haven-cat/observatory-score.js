import { audio, musicOutput, prepareMusic, quiet } from './sound.js';
import { cues } from './cues.js';
import { zone } from './observatory-plan.js';

// The hill has its own night. It can be morning back on campus during
// the same visit. Reuse the host's two decoded outdoor recordings.
function hillside(a) {
  let current = null;
  a.mix = (ctx, out, p, yaw, fade) => {
    if (!current) {
      const session = (current = {});
      for (const name of ['garden', 'crickets'])
        prepareMusic(name).then((data) => {
          if (!data || session !== current) return;
          const loop = ctx.createBufferSource(),
            volume = ctx.createGain();
          volume.gain.value = 0;
          loop.buffer = data;
          loop.loop = true;
          loop.connect(volume).connect(out);
          loop.start(ctx.currentTime, Math.min(0.316, data.duration * 0.52));
          session[name] = { loop, volume };
        });
    }
    const room = zone(a.pos);
    const muffled = ['house', 'foyer', 'machine', 'booth', 'wings'].includes(room);
    const volume = fade * (a.device ? 0.035 : muffled ? 0.106 : room === 'meridian' ? 0.394 : 1);
    const now = ctx.currentTime;
    current.crickets?.volume.gain.setTargetAtTime(a.night ? 0.052 * volume : 0, now, 0.339);
    current.garden?.volume.gain.setTargetAtTime(a.night ? 0 : 0.083 * volume, now, 0.467);
  };
  a.rest.push(() => {
    if (!current) return;
    for (const { loop, volume } of Object.values(current)) {
      const now = volume.context.currentTime;
      volume.gain.setTargetAtTime(0, now, 0.064);
      loop.stop(now + 0.32);
    }
    current = null;
  });
}

// The operator's bell, pianos and cloth come from the game's local
// Foley reel. The accompaniment is played live through the music bus.
export function soundStage(a) {
  let reel, loading, mix;
  const live = new Set();
  hillside(a);
  function ready() {
    const ctx = audio();
    if (!ctx || quiet()) return;
    if (!reel && !loading)
      loading = prepareMusic('foley').then((b) => {
        reel = b;
      });
    if (!mix) {
      mix = ctx.createGain();
      mix.gain.value = 0.939;
      mix.connect(musicOutput());
      const shade = ctx.createBiquadFilter();
      shade.type = 'lowpass';
      shade.frequency.value = 2776;
      const ring = ctx.createDelay(0.22);
      ring.delayTime.value = 0.148;
      const air = ctx.createGain();
      air.gain.value = 0.121;
      mix.connect(shade).connect(ring).connect(air).connect(musicOutput());
    }
    return ctx;
  }
  function sample(key, gain, pitch = 1, delay = 0, pan = 0, attack = 0.006) {
    const ctx = ready();
    if (!ctx || !cues[key]) return;
    const t = ctx.currentTime + delay;
    if (reel) return cue(ctx, t, key, gain, pitch, pan, attack);
    // A scene can start straight at the last reel. Keep the downbeat's
    // clock through decoding, and discard any part that's already over
    // or belongs to a performance the player has left.
    const room = mix;
    loading.then(() => {
      if (!reel || quiet() || room !== mix || ctx.currentTime > t + 0.134) return;
      cue(ctx, Math.max(t, ctx.currentTime), key, gain, pitch, pan, attack);
    });
  }
  function cue(ctx, t, key, gain, pitch, pan, attack) {
    const source = ctx.createBufferSource(),
      weight = ctx.createGain(),
      position = ctx.createStereoPanner();
    const [offset, length] = cues[key];
    source.buffer = reel;
    source.playbackRate.value = pitch;
    position.pan.value = pan;
    weight.gain.value = 0;
    weight.gain.setValueAtTime(0, t);
    weight.gain.linearRampToValueAtTime(gain, t + attack);
    weight.gain.setTargetAtTime(0, t + (0.734 * length) / pitch, (0.081 * length) / pitch);
    source.connect(weight).connect(position).connect(mix);
    live.add(source);
    source.onended = () => live.delete(source);
    source.start(t, offset, length);
  }
  function note(midi, gain = 0.155, t = 0, pan = 0) {
    const keys = [62, 66, 69, 73, 76];
    const i = keys.reduce((best, key, j) => (Math.abs(key - midi) < Math.abs(keys[best] - midi) ? j : best), 0);
    sample('piano' + i, gain, 2 ** ((midi - keys[i]) / 12), t, pan);
  }
  function instrument(n, rate = 1, t = 0, pan = 0, gain = 1) {
    if (n === 0) {
      // A low two-voice ferry horn with a breath before each note.
      sample('air1', 0.144 * gain, 0.764, t, pan);
      sample('chime0', 0.174 * gain, 0.433 * rate, t + 0.052, pan, 0.183);
      sample('chime0', 0.123 * gain, 0.648 * rate, t + 0.081, pan, 0.213);
      note(48, 0.128 * gain, t + 0.03, pan);
    }
    if (n === 1) {
      sample('cloth0', 0.29 * gain, 0.733 * rate, t, pan);
      sample('cloth2', 0.196 * gain, 0.881 * rate, t + 0.156, pan);
    }
    if (n === 2) {
      sample('splash2', 0.217 * gain, 0.66 * rate, t, pan);
      sample('air0', 0.124 * gain, 0.483 * rate, t + 0.089, pan, 0.114);
    }
    if (n === 3) {
      sample('bell2', 0.233 * gain, 0.919 * rate, t, pan);
      sample('bell0', 0.096 * gain, 0.632 * rate, t + 0.019, pan);
    }
  }
  function stop() {
    if (!mix) return;
    const ctx = mix.context,
      old = mix;
    mix = null;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.059);
    for (const source of live) source.stop(ctx.currentTime + 0.295);
    live.clear();
    // Scheduled notes may outlive the screen by a fraction of a second.
    setTimeout(() => old.disconnect(), 370);
  }
  // Passing lights, in 6/8. Use the gestural sequence made at the
  // workbenches against different harmonies in the two performances.
  function passage(theme = 'house') {
    const bass = [50, 43, 46, 45, 47, 43, 45, 50];
    const parts = [
      [66, 69, 74, 73, 69, 66],
      [67, 69, 71, 69, 67, 62],
      [65, 69, 72, 69, 65, 62],
      [64, 61, 64, 69, 64, 61],
      [62, 66, 71, 74, 71, 69],
      [67, 71, 76, 74, 71, 67],
      [64, 69, 73, 74, 73, 69],
      [66, 69, 74, 76, 74, 69],
    ];
    const soft = theme === 'low',
      full = theme === 'premiere',
      steps = full ? 8 : theme === 'overture' ? 6 : soft ? 3 : 4;
    const beat = soft ? 0.419 : full ? 0.302 : 0.351;
    for (let bar = 0; bar < steps; bar++) {
      const phrase = bar === steps - 1 ? 7 : bar;
      const t = bar * beat * 6 + 0.041;
      note(bass[phrase], soft ? 0.113 : 0.176, t, -0.31);
      if (full || bar % 2 === 0) note(bass[phrase] + 7, 0.106, t + beat * 2.926, 0.181);
      for (const [i, n] of parts[phrase].entries()) {
        if ((soft && i % 2) || (bar === steps - 1 && i > 2)) continue;
        note(
          n - (soft ? 12 : 0),
          0.068 + (i % 3 ? 0.019 : 0.052),
          t + beat * i + 0.009 * Math.sin(i + phrase),
          Math.sin(phrase) * 0.294,
        );
      }
      if (full && bar % 2 === 0) sample('chime' + bar / 2, 0.062, 0.769, t + 0.221, -0.257 + 0.078 * bar);
    }
    const pattern = full || theme === 'overture' ? a.s.pattern : [];
    for (let i = 0; i < pattern.length; i++)
      instrument(pattern[i], 1, 0.582 + i * beat * (full ? 5 : 3), -0.341 + i * 0.116, 0.79);
    if (!pattern.length) instrument(0, 1, 0.519, -0.197, 0.76);
  }
  function echo({ direct, wall, floor }) {
    sample('woodHit1', 0.236, 0.863);
    if (direct) instrument(3, 1, 0.058, 0, 0.926);
    if (wall) instrument(3, 0.98, 0.426, -0.625, 0.503);
    if (floor) instrument(3, 0.957, 0.814, 0.575, 0.451);
  }
  a.rest.push(stop);
  return { ready, note, instrument, passage, echo, stop };
}

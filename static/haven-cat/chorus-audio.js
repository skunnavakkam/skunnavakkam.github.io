import { readRecording } from './recordings.js';
import { audio, musicOutput } from './sound.js';
import { songs, wheelTune } from './chorus-music.js';
import { wheelPlayer } from './chorus-round.js';

const stops = ['rose', 'reed', 'cup', 'glass', 'heel', 'bow', 'chrome'];
const roots = [60, 63, 66, 69, 72];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Keep only one decoded band and one mono bank of struck notes. A late
// response from a previous instrument cannot replace either of them.
export function createAudio() {
  let a, bus, bank, room, clock, warming, available;
  const voices = new Set();
  const fallback = new Map();
  const now = () => (a && a.state !== 'closed' ? a.currentTime : performance.now() / 1000);
  const load = (name, signal) => readRecording(a, name, signal);
  function wake() {
    a = audio();
    if (!a) return;
    if (!bus) {
      const comp = a.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 10;
      comp.attack.value = 0.005;
      comp.release.value = 0.19;
      comp.ratio.value = 3;
      bus = a.createGain();
      bus.gain.value = 0.935;
      bus.connect(comp).connect(musicOutput());
      // A quiet pair of early reflections keeps the direct attacks distinct.
      room = a.createGain();
      room.gain.value = 0.099;
      for (const [delay, side] of [
        [0.037, -0.54],
        [0.063, 0.54],
      ]) {
        const d = a.createDelay(0.1),
          p = a.createStereoPanner();
        d.delayTime.value = delay;
        p.pan.value = side;
        room.connect(d).connect(p).connect(bus);
      }
    }
    if (!warming) {
      const future = new AbortController();
      warming = future;
      future.ready = load('chorus-keys', future.signal).then((buf) => {
        if (warming === future) bank = buf;
      });
    }
  }
  function warm(index) {
    wake();
    if (!a) return Promise.resolve();
    const song = index === -1 ? wheelTune : songs[index];
    if (song && song.id !== available?.id) {
      available?.stop.abort();
      const future = { id: song.id, stop: new AbortController() };
      available = future;
      future.ready = load(song.id, future.stop.signal).then((buf) => (future.buf = buf));
    }
    return Promise.all([warming.ready, song ? available.ready : null]);
  }

  // A damped string for browsers with no Vorbis decoder, and for a player
  // who sits down before a recording can be fetched. Never block play.
  function wire(pitch) {
    if (fallback.has(pitch)) return fallback.get(pitch);
    const rate = a.sampleRate,
      length = Math.round(rate * 2.36);
    const buffer = a.createBuffer(1, length, rate),
      dst = buffer.getChannelData(0);
    const f = 440 * 2 ** ((pitch - 69) / 12);
    for (let i = 0; i < length; i++) {
      const t = i / rate,
        q = t * f * Math.PI * 2,
        s = Math.sin;
      dst[i] =
        0.218 *
        Math.min(1, t * 422) *
        Math.exp(-2.22 * t) *
        (s(q) + 0.326 * s(q * 2.004) + 0.177 * s(q * 3.014) * Math.exp(-7 * t) + 0.141 * s(q * 0.5));
    }
    if (fallback.size >= 16) fallback.delete(fallback.keys().next().value);
    fallback.set(pitch, buffer);
    return buffer;
  }
  function strike(voice, pitch, lane = 1.5, strength = 0.749, delay = 0, length = 0) {
    if (!bus) wake();
    if (!a || !bus) return () => {};
    const key = roots.reduce((best, n) => (Math.abs(n - pitch) < Math.abs(best - pitch) ? n : best));
    const offset = (stops.indexOf(voice) * roots.length + roots.indexOf(key)) * 2.6;
    const player = a.createBufferSource(),
      envelope = a.createGain(),
      side = a.createStereoPanner();
    const sampled = bank && offset >= 0;
    const rate = sampled ? 2 ** ((pitch - key) / 12) : 1;
    const at = now() + Math.max(0, delay);
    player.buffer = sampled ? bank : wire(pitch);
    player.playbackRate.value = rate;
    const k = envelope.gain;
    k.value = strength;
    side.pan.value = clamp((lane - 1.5) * 0.185, -0.71, 0.71);
    player.connect(envelope).connect(side);
    side.connect(bus);
    side.connect(room);
    player.start(at, sampled ? offset : 0, sampled ? 2.538 : 2.34);
    const release = at + (length ? length + 0.055 : voice === 'bow' ? 0.291 : voice === 'heel' ? 0.306 : 0.51);
    k.setTargetAtTime(0, release, voice === 'glass' || voice === 'rose' ? 0.186 : 0.093);
    let stopped = false;
    function stop() {
      if (stopped) return;
      stopped = true;
      k.cancelScheduledValues(now());
      k.setTargetAtTime(0, now(), 0.033);
      player.stop(now() + 0.151);
      voices.delete(stop);
    }
    player.onended = () => voices.delete(stop);
    if (voices.size > 28) voices.values().next().value();
    voices.add(stop);
    return stop;
  }
  function hush() {
    for (const quiet of voices) quiet();
  }
  function listen(sequence, voice = 'rose', scale = [62, 66, 69, 71], gap = 0.294) {
    warm();
    hush();
    Array.from(sequence, (v) => +v).forEach((lane, i) => {
      if (Number.isInteger(lane) && lane >= 0 && lane < 4) strike(voice, scale[lane], lane, 0.677, i * gap);
    });
  }

  function open(run, reply = {}) {
    clock?.stop();
    hush();
    const { song, seconds, from, to } = run;
    let pos = from,
      epoch,
      source,
      track,
      timer,
      muted = false,
      waiting = true,
      ended = false,
      cued = from - 0.01,
      lead = 0;
    let buffer,
      useAudio = false;
    // The samples and the backing share render time. Judgement and
    // notation follow the slightly earlier position audible to the player.
    const rendered = () => pos + (useAudio ? now() : performance.now() / 1000) - epoch;
    function audible() {
      if (waiting || muted || ended) return pos;
      const latency = useAudio ? clamp((a.outputLatency || 0) + (a.baseLatency || 0), 0, 0.24) : 0;
      return rendered() - latency;
    }
    const time = () => Math.max(pos, audible());
    function start(pickup = 0) {
      if (ended || muted) return;
      waiting = false;
      useAudio = !!(a && a.state === 'running');
      lead = pickup;
      cued = pos - lead - 0.01;
      epoch = (useAudio ? now() : performance.now() / 1000) + 0.115 + lead;
      if (!buffer || !useAudio) return;
      source = a.createBufferSource();
      track = a.createGain();
      track.gain.value = 0.001;
      track.gain.setTargetAtTime(0.767, epoch - lead, 0.014);
      source.buffer = buffer;
      source.connect(track).connect(bus);
      if (run.circular) {
        source.loop = true;
        source.loopEnd = song.duration;
        source.start(epoch, pos % song.duration);
      } else source.start(epoch - lead, pos - lead, Math.max(0.03, to - pos + lead));
    }
    function cut() {
      if (source) {
        track.gain.setTargetAtTime(0, now(), 0.029);
        source.stop(now() + 0.159);
        source = null;
      }
      hush();
    }
    const scheduled = [];
    // The choice of lilt changes the audible answer played between phrases.
    if (!run.circular) {
      for (const [i, b] of song.bars.entries()) {
        if (b.guest || b.free) continue;
        if ((i + 1) % song.fold === 0 || (song.id === 'chorus-answer' && i >= 24)) {
          const offer = [0, 1, 3, 2][reply.offer] ?? 0;
          const who = reply.access ? wheelPlayer(reply.owner, reply.access, i) : offer;
          const pick = [
            [2, 1, 0],
            [0, 2, 3],
            [3, 1, 0],
            [2, 1, 3],
            [0, 1, 0],
            [2, 3, 2],
            [1, 3, 0],
          ][who];
          const stop = ['glass', 'glass', 'cup', 'reed', 'heel', 'chrome', 'bow'][who];
          if (!reply.access && offer && !reply.recommended) pick.reverse();
          pick.forEach((lane, j) =>
            scheduled.push({
              voice: stop,
              time: (b.beat + song.beats - 1.5 + j * 0.5) * seconds,
              pitch: b.keys[lane],
              lane,
              strength: song.id === 'chorus-answer' ? 0.386 : 0.25,
            }),
          );
        }
      }
      if (run.first > 0)
        for (let i = 0; i < 4; i++) {
          scheduled.push({
            time: from + i * seconds,
            voice: 'cup',
            pitch: i === 3 ? 76 : 72,
            lane: 1.5,
            strength: i === 3 ? 0.368 : 0.297,
          });
        }
      for (const n of run.calls)
        scheduled.push({
          ...n,
          voice: 'reed',
          strength: song.id === 'chorus-answer' ? 0.761 : 0.37,
          call: true,
        });
      // A metronome and the underlying chord changes also work if the
      // backing is unavailable. All chart cues have a visual counterpart.
      for (let t = from; t < to - 0.3; t += seconds) {
        const b = song.bars[run.bar(t + 0.01)];
        const bass = Math.abs(t - b.beat * seconds) < 0.035;
        scheduled.push({
          voice: bass ? 'heel' : 'rose',
          time: t,
          pitch: bass ? b.keys[0] : b.keys[1],
          lane: 1.5,
          strength: bass ? 0.536 : 0.303,
          spare: true,
        });
      }
    }
    function tick() {
      if (!waiting && !muted && !ended) {
        const current = rendered(),
          toCue = current + 0.181;
        if (run.circular)
          run.due(
            Math.max(cued, current - 0.059),
            toCue,
            (voice, pitch, lane, force, t) => strike(voice, pitch, lane, force, t - current),
            !buffer,
          );
        for (const n of scheduled) {
          if (n.time < cued || n.time >= toCue || n.time < current - 0.059 || n.time >= to || (n.spare && buffer))
            continue;
          strike(n.voice, n.pitch, n.lane, n.strength, n.time - current);
        }
        cued = Math.max(cued, toCue);
      }
      return time();
    }
    const token = {
      time,
      tick,
      get waiting() {
        return waiting;
      },
      // Let the player hear the previous two beats and see upcoming notes
      // travel back to the brass. The score clock never crosses this seam.
      get pickup() {
        return clamp(pos - audible(), 0, lead);
      },
      get paused() {
        return muted;
      },
      get recorded() {
        return !!buffer;
      },
      pause() {
        if (muted || ended) return;
        pos = time();
        muted = true;
        cut();
      },
      resume() {
        if (!muted || ended) return;
        muted = false;
        wake();
        if (!waiting) start(run.circular ? 0 : Math.min(pos - from, 2 * seconds));
        return waiting ? 0 : 0.115 + lead;
      },
      stop() {
        if (ended) return;
        pos = time();
        ended = true;
        clearTimeout(timer);
        cut();
        if (clock === token) clock = null;
      },
    };
    clock = token;
    Promise.race([warm(songs.indexOf(song)), new Promise((resolve) => (timer = setTimeout(resolve, 2450)))]).then(
      () => {
        if (ended) return;
        clearTimeout(timer);
        buffer = available?.id === song.id ? available.buf : null;
        if (!muted) start();
        else waiting = false;
      },
    );
    return token;
  }
  function reset(dispose = false) {
    clock?.stop();
    hush();
    if (dispose) {
      warming?.abort();
      available?.stop.abort();
      bank = available = warming = null;
      fallback.clear();
    }
  }
  return { warm, open, strike, hush, listen, reset };
}

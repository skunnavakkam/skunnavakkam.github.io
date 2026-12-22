// Previews add the printed piano part to the band. During the take the
// player's keys supply that part, with the same five recorded strikes.
import { audio, musicOutput, prepareMusic, performanceTrack, playIvory } from '../sound.js';
import { cues } from '../cues.js';

const roots = [62, 66, 69, 73, 76];
let samples;
export function warmPiano() {
  return prepareMusic('foley').then((buf) => (samples = buf));
}

function strike(a, out, at, pitch, length, level, pan = 0) {
  const metronome = pitch == null;
  const base = roots.reduce((x, y) => (Math.abs(x - pitch) < Math.abs(y - pitch) ? x : y));
  // The top two samples have a much stronger initial attack. Balance
  // those hammers without losing the bright upper register.
  if (!metronome) level *= base === 76 ? 0.71 : base === 73 ? 0.83 : 1;
  const rate = metronome ? length : 2 ** ((pitch - base) / 12);
  const [offset, size] = cues[metronome ? 'tap' : 'piano' + roots.indexOf(base)];
  const damp = Math.min(length, (size / rate) * 0.8);
  const end = Math.min(size / rate, damp + 0.26);
  const src = a.createBufferSource(),
    volume = a.createGain();
  src.buffer = samples;
  src.playbackRate.value = rate;
  volume.gain.setValueAtTime(level, at);
  volume.gain.setValueAtTime(level, at + damp);
  volume.gain.exponentialRampToValueAtTime(0.0001, at + end);
  src.connect(volume);
  if (pan && a.createStereoPanner) {
    const panner = a.createStereoPanner();
    panner.pan.value = pan;
    volume.connect(panner).connect(out);
  } else volume.connect(out);
  src.start(at, offset);
  src.stop(at + end);
}

export function playPaw(lane, pitch, duration) {
  if (!samples || !duration) return playIvory(lane, pitch);
  const a = audio();
  if (a) strike(a, musicOutput(), a.currentTime, pitch, Math.max(0.1, duration * 0.92), 0.48, (lane - 1.5) * 0.18);
}

// Schedule ahead on the same clock used to judge the keys. Flipping a sheet
// or pausing silences the whole group, including scheduled future strikes.
export function perform(song, excerpt, full = false) {
  if (song.audio && !excerpt) {
    // A network interruption must not strand the player without a pulse.
    // Schedule just ahead so interrupted takes never leave future taps.
    return performanceTrack(song.audio, (a, bus, at, offset) => {
      const beat = 60 / song.bpm;
      let index = Math.ceil(offset / beat);
      return () => {
        while (index < song.beats) {
          const time = at + index * beat - offset;
          if (time > a.currentTime + 0.48) break;
          const accent = index % song.meter === 0;
          if (samples && time >= a.currentTime - 0.04)
            strike(a, bus, Math.max(a.currentTime, time), null, accent ? 1.21 : 0.96, accent ? 0.75 : 0.52);
          index++;
        }
      };
    });
  }
  const a = audio(),
    beat = 60 / song.bpm;
  const from = excerpt ? 4 : 0,
    to = excerpt && !full ? 4 + 4 * song.meter : song.beats;
  const notes = (song.backing || []).filter((n) => n.beat < to);
  if (excerpt) {
    for (const note of excerpt) if (note.beat < to) notes.push({ ...note, gain: 1 });
  } else {
    for (let i = 0; i < 4; i++) notes.push({ beat: i, length: i ? 1 : 1.22, gain: i ? 0.7 : 1 });
  }
  notes.sort((x, y) => x.beat - y.beat);
  const now = () => (a && a.state !== 'closed' ? a.currentTime : performance.now() / 1000);
  let offset = 0,
    running = false,
    held = false,
    ended = false,
    epoch,
    index,
    bus;
  let backing,
    lead = 0;
  const latency = () =>
    a && a.state === 'running' ? Math.min(0.24, Math.max(0, (a.outputLatency || 0) + (a.baseLatency || 0))) : 0;
  const audible = () => (running ? now() - epoch - latency() : offset);
  // Skip the count-in when listening to the four bars on the page.
  const ready =
    a && (!samples || song.audio)
      ? Promise.all([samples || warmPiano(), song.audio && prepareMusic(song.audio)])
      : null;
  function time() {
    if (!running) return offset;
    const t = Math.max(0, now() - epoch);
    while (index < notes.length) {
      const n = notes[index],
        pos = (n.beat - from) * beat;
      if (pos > t + 0.48) break;
      index++;
      if (!bus || !samples || pos < t - 0.055) continue;
      const len = n.pitch == null ? n.length : n.length * beat;
      const level = n.gain * (excerpt ? 0.4 : 0.252);
      strike(a, bus, Math.max(now(), epoch + pos), n.pitch, len, level, n.lane == null ? -0.16 : 0.12);
    }
    return Math.max(offset, t - latency());
  }
  function start(buffer) {
    if (held || ended || running) return;
    if (a) {
      bus = a.createGain();
      bus.connect(musicOutput());
    }
    const fromTime = offset - lead;
    epoch = now() + 0.075 - fromTime;
    if (a && buffer) {
      backing = a.createBufferSource();
      const level = a.createGain();
      level.gain.value = 0.55;
      backing.buffer = buffer;
      backing.connect(level).connect(bus);
      backing.start(epoch + fromTime, from * beat + fromTime, Math.max(0, (to - from) * beat - fromTime));
    }
    running = true;
    index = 0;
    while (index < notes.length && (notes[index].beat - from) * beat < fromTime) index++;
    time();
  }
  function resume(seconds = 0) {
    if (ended || running) return;
    lead = Math.min(offset, seconds);
    held = false;
    if (ready) ready.then(([, buf]) => start(buf));
    else start();
  }
  function pause() {
    if (held || ended) return;
    held = true;
    offset = time();
    running = false;
    if (bus) {
      bus.gain.setTargetAtTime(0, now(), 0.012);
      backing?.stop(now() + 0.07);
      backing = bus = null;
    }
  }
  resume();
  return {
    time,
    pause,
    resume,
    get pickup() {
      return Math.min(lead, Math.max(0, offset - audible()));
    },
    stop() {
      pause();
      ended = true;
    },
    duration: (to - from) * beat,
  };
}

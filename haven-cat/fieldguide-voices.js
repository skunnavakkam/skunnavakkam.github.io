// Tiny, directional sounds made only while the animal is close. Every
// event that has a sound also has a visible gesture in the animation.
import { audio, quiet, level } from './sound.js';
import { cam } from './camera.js';
import { noise, tau } from './fieldguide-studio.js';
import { range, face } from './fieldguide-habitat.js';
export function voices() {
  const voices = new Set(),
    recent = {};
  let samples;
  function make(ctx) {
    const chirp = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.219), ctx.sampleRate);
    const paper = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.28), ctx.sampleRate);
    const chips = chirp.getChannelData(0),
      leaf = paper.getChannelData(0);
    const random = noise(7251);
    let p = 0;
    for (let i = 0; i < chips.length; i++) {
      const t = i / ctx.sampleRate,
        x = t > 0.119 ? (t - 0.119) / 0.09 : t / 0.085;
      const k = Math.min(1, x);
      const f = 3020 + (t > 0.119 ? 280 : 0) + 1340 * Math.sin(k * 4.88 + 0.18) + 81 * Math.sin(t * 721);
      p += (tau * f) / ctx.sampleRate;
      chips[i] =
        Math.sin(k * Math.PI) ** 2 *
        Math.exp(-2 * k) *
        (0.84 * Math.sin(p) + 0.13 * Math.sin(p * 2.019) + 0.18 * (random() - 0.5));
    }
    let low = 0,
      soft = 0;
    for (let i = 0; i < leaf.length; i++) {
      const t = i / ctx.sampleRate,
        s = t / 0.28;
      low = low * 0.863 + (random() - 0.5) * 0.277;
      soft = soft * 0.47 + 0.53 * low;
      leaf[i] = (low - soft) * Math.sin(Math.PI * s) ** 2 * (0.46 + 0.54 * Math.sin(88 * t) ** 2);
    }
    return { chirp, paper };
  }
  function stop() {
    for (const source of voices) source.stop();
    voices.clear();
  }
  function play(name, point, p, t) {
    if (quiet() || !level('effects') || document.hidden || navigator.userActivation?.hasBeenActive === false)
      return;
    const d = range(point, p);
    if (d > 6.3 || t - (recent[name] ?? -99) < (name === 'chirp' ? 2.31 : 0.67)) return;
    const ctx = audio();
    if (ctx?.state !== 'running') return;
    recent[name] = t;
    samples ??= make(ctx);
    const sound = ctx.createBufferSource(),
      pan = ctx.createStereoPanner(),
      gain = ctx.createGain();
    sound.buffer = samples[name];
    sound.playbackRate.value = 0.961 + 0.06 * Math.cos(t * 7.113);
    gain.gain.value = (level('effects') * 0.01 * (name === 'chirp' ? 0.049 : 0.31)) / (1 + d * 0.58);
    pan.pan.value = 0.73 * Math.sin(face(p, point) - cam.yaw);
    sound.connect(gain).connect(pan).connect(ctx.destination);
    voices.add(sound);
    sound.onended = () => {
      voices.delete(sound);
      sound.disconnect();
      gain.disconnect();
      pan.disconnect();
    };
    sound.start();
  }
  return { play, stop };
}

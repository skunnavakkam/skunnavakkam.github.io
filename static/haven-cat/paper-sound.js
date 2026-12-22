// Short, quiet one-shots. A trolley's joints are linked to distance on
// the rails and its pawl can be heard snapping over the last tooth.
import { audio, quiet, level } from './sound.js';
import { cam } from './camera.js';
import { span, tau, yaw } from './paper-plan.js';
import { noise } from './paper-cut.js';
const { sin, exp, min } = Math;
function imprint(ctx, kind) {
  const random = noise(143761);
  const length = {
    joint: 0.169,
    point: 0.193,
    whistle: 1.194,
    fan: 0.496,
    paper: 0.34,
    brass: 1.371,
    steam: 1.083,
  }[kind];
  const sample = ctx.createBuffer(1, Math.ceil(length * ctx.sampleRate), ctx.sampleRate);
  const wave = sample.getChannelData(0);
  let wind = 0,
    puff = 0;
  for (let i = 0; i < wave.length; i++) {
    const t = i / ctx.sampleRate,
      n = random() - 0.5;
    wind = wind * 0.836 + n * 0.214;
    puff = puff * 0.957 + 0.06 * wind;
    const sound = (s, f) => sin(tau * f * s);
    const knock = (s, k) =>
      s < 0
        ? 0
        : min(1, s * 1251) *
          (exp(-46 * s) * (0.33 * sound(s, 193 * k) + 0.24 * sound(s, 347 * k)) +
            exp(-152 * s) * (0.25 * sound(s, 1011 * k) + 0.31 * sound(s, 2741 * k) + 0.41 * n));
    const chime = (s, k) =>
      s < 0
        ? 0
        : min(1, s * 118) *
          (0.43 * exp(-5.1 * s) * sound(s, 561 * k) +
            0.24 * exp(-4.89 * s) * sound(s, 573 * k) +
            0.18 * exp(-8 * s) * sound(s, 1299 * k) +
            0.14 * exp(-29 * s) * sound(s, 3126 * k));
    const horn = (s, f) => {
      if (s < 0 || s > 0.566) return 0;
      const breath = f * s + 0.017 * sin(32 * s);
      const envelope = (1 - exp(-s * 18)) * exp(-1.734 * s) * min(1, (0.566 - s) * 7);
      return (
        envelope *
        (0.464 * sin(tau * breath) + 0.231 * sin(2 * tau * breath) + 0.13 * sin(3 * tau * breath) + 0.16 * puff)
      );
    };
    const end = min(1, Math.max(0, (length - t) * 24));
    switch (kind) {
      case 'brass':
        wave[i] =
          end * (horn(t, 293.7) + horn(t - 0.291, 369.99) + horn(t - 0.593, 440) + 0.53 * horn(t - 0.712, 220));
        break;
      case 'steam':
        wave[i] =
          end * sin((Math.PI * t) / length) ** 2 * (puff * 2.419 + 0.32 * sin(tau * (478 * t - 38 * t * t)));
        break;
      case 'joint':
        wave[i] = end * (knock(t, 0.658) + 0.597 * knock(t - 0.057, 0.837));
        break;
      case 'point':
        wave[i] = end * (knock(t, 1.278) + 0.817 * knock(t - 0.079, 1.638));
        break;
      case 'whistle':
        wave[i] = end * (chime(t, 1) + 0.72 * chime(t - 0.18, 1.003));
        break;
      case 'fan':
        wave[i] = end * 4.722 * puff * sin((Math.PI * t) / length) ** 2;
        break;
      case 'paper':
        wave[i] = end * (wind - puff) * sin((Math.PI * t) / length) ** 2 * (1 + 0.58 * sin(66 * t));
        break;
    }
  }
  return sample;
}
export function mechanics(a) {
  const samples = {},
    active = new Set(),
    recent = {};
  function stop() {
    for (const source of active) source.stop();
    active.clear();
  }
  function play(kind, at, gain = 0.11, pitch = 1) {
    if (quiet() || !level('effects') || document.hidden || navigator.userActivation?.hasBeenActive === false)
      return;
    const d = span(a.pos, at);
    if (d > 8.8) return;
    const ctx = audio();
    if (ctx?.state !== 'running' || ctx.currentTime - (recent[kind] ?? -10) < 0.091 || active.size > 7) return;
    recent[kind] = ctx.currentTime;
    const source = ctx.createBufferSource(),
      amp = ctx.createGain(),
      p = ctx.createStereoPanner();
    source.buffer = samples[kind] ??= imprint(ctx, kind);
    source.playbackRate.value = pitch * (1 + 0.019 * sin(41.6 * a.time));
    amp.gain.value = (level('effects') * 0.008 * gain) / (1 + 0.49 * d);
    p.pan.value = 0.68 * sin(yaw(a.pos, at) - cam.yaw) * min(1, d * 0.71);
    source.connect(amp).connect(p).connect(ctx.destination);
    active.add(source);
    source.onended = () => {
      active.delete(source);
      source.disconnect();
      amp.disconnect();
      p.disconnect();
    };
    source.start();
  }
  a.actor({ stop });
  return play;
}

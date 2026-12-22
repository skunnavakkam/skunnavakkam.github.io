import { storage } from './play-mode.js';
import { annexFloor } from './annex-space.js';
// The three buses keep background recordings, the piano, and close sounds
// independent. All audio is local. The scene never waits on a download.
import { AMBIENCE, VOICES, MUSIC } from './assets.js';
import { recording, readRecording } from './recordings.js';
import { cues } from './cues.js';
let ctx,
  output,
  muted = false,
  starting = false,
  onTitle = false,
  lastMix = -1;
const channels = { effects: 0.73, ambience: 0.62, music: 0.8 };
const bus = {},
  loops = {},
  buffers = {},
  pending = {},
  recent = {},
  previous = {};
try {
  muted = storage.getItem('haven.sound') === 'off';
  const pref = JSON.parse(storage.getItem('haven.mix'));
  for (const k of Object.keys(channels))
    if (Number.isFinite(pref?.[k])) channels[k] = Math.max(0, Math.min(1, pref[k]));
} catch {}
// The band shares the music fader. Keep only the current performance in memory.
export const musicOutput = () => bus.music;
export const quiet = () => muted;
export const level = (key) => Math.round(channels[key] * 100);
// Keep sounds from the player's last location off the title screen. The
// menu theme and button sounds still use the player's music and effects mix.
const gainFor = (key) => (key === 'ambience' && onTitle ? 0 : channels[key]);
export function titleAudio(visible) {
  onTitle = visible;
  bus.ambience?.gain.setTargetAtTime(gainFor('ambience'), ctx.currentTime, 0.095);
}
export function setLevel(key, amount) {
  if (!Object.hasOwn(channels, key) || !Number.isFinite(amount)) return;
  channels[key] = Math.max(0, Math.min(1, amount / 100));
  if (bus[key]) bus[key].gain.setTargetAtTime(gainFor(key), ctx.currentTime, 0.027);
  try {
    storage.setItem('haven.mix', JSON.stringify(channels));
  } catch {}
}
const master = () => (muted || document.hidden ? 0 : 0.77);
function adjustVolume() {
  if (output) output.gain.setTargetAtTime(master(), ctx.currentTime, 0.029);
}
document.addEventListener('visibilitychange', adjustVolume);
export function mute(value) {
  muted = value;
  adjustVolume();
  if (!value) audio();
  try {
    storage.setItem('haven.sound', value ? 'off' : 'on');
  } catch {}
}
const raw = {};
for (const name of ['foley', ...VOICES]) raw[name] = recording(name);
function decode(name) {
  if (!ctx) return Promise.resolve(null);
  return (pending[name] ??= readRecording(ctx, name, undefined, raw[name])
    .then((buffer) => (buffers[name] = buffer))
    .catch(() => null));
}
export function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      output = ctx.createGain();
      output.gain.value = master();
      output.connect(ctx.destination);
      for (const k of Object.keys(channels)) {
        bus[k] = ctx.createGain();
        bus[k].gain.value = gainFor(k);
        bus[k].connect(output);
      }
      for (const name of ['foley', ...VOICES]) decode(name);
    } catch {
      ctx = null;
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (!starting && !muted && !onTitle) startAmbience();
  return ctx;
}
function startAmbience() {
  starting = true;
  for (const name of AMBIENCE)
    decode(name).then((buffer) => {
      if (!buffer) return;
      const source = ctx.createBufferSource(),
        volume = ctx.createGain(),
        pan = ctx.createStereoPanner();
      volume.gain.value = 0;
      source.buffer = buffer;
      source.loop = true;
      source.connect(volume).connect(pan).connect(bus.ambience);
      source.start();
      loops[name] = { volume: volume.gain, pan: pan.pan };
    });
}
function direction(dx, dz, yaw) {
  return (Math.cos(yaw) * dx - Math.sin(yaw) * dz) / (1 + Math.hypot(dx, dz));
}
export function ambience(p, yaw, world, buildings, hushed) {
  if (!starting || muted || ctx.currentTime - lastMix < 0.083) return;
  lastMix = ctx.currentTime;
  const inside = buildings.some((b) => b.enter && p.y < 3 && b.contains(p.x, p.z));
  let opening = 0,
    side = 0;
  if (inside)
    for (const win of world.openWindows || []) {
      const dx = win.x - p.x,
        dz = win.z - p.z;
      const strength = Math.max(0, 1 - Math.hypot(dx, dz) / 3.6);
      if (strength > opening) {
        opening = strength;
        side = direction(dx, dz, yaw) * strength;
      }
    }
  const fade = (inside ? 0.22 + 0.64 * opening : 1) * (hushed ? 0.28 : 1);
  function set(name, amount, pan = 0) {
    const loop = loops[name];
    if (!loop) return;
    loop.volume.setTargetAtTime(amount * fade, lastMix, 0.36);
    loop.pan.setTargetAtTime(pan, lastMix, 0.143);
  }
  function nearby(name, x, z, gain) {
    const dx = x - p.x,
      dz = z - p.z,
      d = Math.hypot(dx, dz);
    set(name, (gain * Math.max(0, 1 - d / 13)) / (1 + d * d * 0.063), direction(dx, dz, yaw) * 0.81);
  }
  if (annexFloor()) {
    const local = annexFloor(),
      evening = Math.min(1, world.night * 1.54);
    set('garden', local.outside?.birds * (1 - evening) || 0, side);
    set('crickets', local.outside?.night * evening || 0, side);
    set('embers', 0);
    set('fountain', local.water);
    local.mix?.(ctx, bus.ambience, p, yaw, fade);
    return;
  }
  const night = Math.min(1, world.night * 1.54);
  set('garden', 0.091 * (1 - night), side);
  set('crickets', 0.059 * night, side);
  nearby('fountain', 4, 44, 0.314);
  if (world.fireOn) {
    const [a, b] = world.fires;
    const [x, , z] = Math.abs(a[2] - p.z) < Math.abs(b[2] - p.z) ? a : b;
    nearby('embers', x, z, 0.242);
  } else set('embers', 0);
}

// Use different takes on consecutive steps, keeping the animal's pitch stable.
function take(name, n) {
  let i = Math.floor(Math.random() * n);
  if (i === previous[name]) i = (i + 1) % n;
  previous[name] = i;
  return name + i;
}
const vary = (spread = 0.04) => 1 + spread * (Math.random() * 2 - 1);
function allowed(id, interval) {
  if (!ctx || muted || ctx.currentTime - (recent[id] ?? -99) < interval) return false;
  recent[id] = ctx.currentTime;
  return true;
}
function play(id, gain, pitch = 1, delay = 0, pan = 0) {
  if (!ctx || muted || document.hidden) return;
  const key = cues[id] ? 'foley' : id,
    requested = ctx.currentTime;
  let source,
    volume,
    cancel = false;
  function start(buffer) {
    if (cancel || !buffer || muted || ctx.currentTime - requested > 0.43) return;
    const t = Math.max(ctx.currentTime, requested + delay);
    const [offset, length] = cues[id] || [0, buffer.duration];
    volume = ctx.createGain();
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = pitch;
    volume.gain.value = gain;
    source.connect(volume);
    if (pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      volume.connect(p).connect(bus.effects);
    } else volume.connect(bus.effects);
    source.start(t, offset, length);
  }
  if (buffers[key]) start(buffers[key]);
  else decode(key).then(start);
  return {
    stop() {
      cancel = true;
      if (!source) return;
      volume.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
      source.stop(ctx.currentTime + 0.134);
    },
  };
}
let lastMeow = 'meow',
  lastSqueak = 'pip2',
  catPitch = 1,
  ratPitch = 1;
function surface(p, world) {
  if (!p) return 'wood';
  if (annexFloor()) return annexFloor().foot?.(p) ?? (p.y > 0.04 ? 'wood' : annexFloor().surface);
  const { x, z, y } = p;
  if (world?.gym.contains(x, z) || world?.eigen.contains(x, z)) return 'carpet';
  if (
    y > 0.043 ||
    world?.aumann.contains(x, z) ||
    world?.bayes.contains(x, z) ||
    world?.darwin.contains(x, z) ||
    world?.studio.contains(x, z) ||
    world?.sunroom.contains(x, z)
  )
    return 'wood';
  if (
    (x < -8.5 && z > 8 && z < 33) ||
    (x > 8 && x < 13.6 && z > 19 && z < 26.2) ||
    (z > 39.4 && x > -6.7 && Math.hypot(x - 4, z - 44) > 3.7) ||
    (x > 19.7 && z < 26)
  )
    return 'concrete';
  return 'grass';
}
export const sfx = {
  poof(form) {
    // A brush of cloth, a small landing and the faint jingle of a collar.
    const cat = form === 'rat';
    play(take('air', 4), 0.41, cat ? 0.855 : 1.07);
    play(take('cloth', 3), 0.23, cat ? 0.922 : 1.22, 0.095);
    play(take('bump', 3), 0.19, cat ? 1.02 : 1.33, 0.195);
    play('bell2', 0.089, cat ? 1 : 0.84, 0.173);
  },
  meow() {
    if (allowed('voice', 0.46))
      play((lastMeow = Math.random() < 0.36 ? 'mrrp' : 'meow'), 0.51, (catPitch = vary(0.045)));
  },
  purr() {
    return play('purr', 0.243);
  },
  // The same nick in a given cylinder always falls at the same instant.
  cylinder(n) {
    if (!allowed('cylinder', 0.145)) return;
    if (n === 6) {
      play('bump1', 0.072, 1.376);
      play('trill3', 0.151, 0.947, 0.083);
      play('cloth1', 0.066, 1.248, 0.143);
      play('pip3', 0.163, 0.876, 0.332);
      play('pip4', 0.157, 0.722, 0.503);
      return;
    }
    const k = n % 6;
    play('bump1', 0.093, 1.21, 0, -0.13);
    play(
      ['pip0', 'pip4', 'pip2', 'pip5', 'pip3', 'pip1'][k],
      0.28,
      [1.024, 0.91, 1.163, 0.95, 0.789, 0.941][k],
      0.092,
    );
    if (k === 3 || k === 4) play('pip1', 0.167, k === 3 ? 1.12 : 0.923, 0.248);
    play('cloth1', 0.065, 1.481, 0.141);
  },
  squeak() {
    if (allowed('voice', 0.234)) play((lastSqueak = take('pip', 4)), 0.264, (ratPitch = vary(0.068)));
  },
  idle(form) {
    if (!allowed('voice', 3)) return false;
    if (form === 'cat') {
      play(take('trill', 5), 0.247, vary(0.025));
    } else {
      play(take('cloth', 3), 0.075, 1.41);
      play(Math.random() < 0.5 ? 'pip4' : 'pip5', 0.135, vary(0.072), 0.15);
    }
    return true;
  },
  step(speed, P, world) {
    if (!allowed('step', 0.109) || P?.wet >= 3.98) return;
    const type = surface(P?.pos, world),
      rat = P?.form === 'rat';
    play(
      take(type, 4),
      (0.049 + Math.min(speed, 3.3) * 0.023) * (rat ? 0.52 : 1) * vary(0.16),
      vary(0.069) * (rat ? 1.51 : 1),
    );
  },
  jump() {
    if (allowed('lift', 0.137)) play(take('cloth', 3), 0.142, 1.23 * vary());
  },
  land(P, world, impact = 4) {
    if (!allowed('land', 0.12)) return;
    const size = (P?.form === 'rat' ? 0.51 : 1) * Math.min(1, 0.48 + Math.abs(impact) * 0.072);
    play(take('bump', 3), 0.274 * size, vary(0.084));
    play(take(surface(P?.pos, world), 4), 0.19 * size, vary(0.086), 0.027);
    if (ctx) recent.step = ctx.currentTime + 0.059;
  },
  singe(form) {
    play(take('air', 4), 0.3, 1.5);
    if (form === 'cat') play('mrrp', 0.57, 1.21, 0.032);
    else play('pip1', 0.404, 1.165);
  },
  splash(scale = 1) {
    if (allowed('water', 0.25)) play(take('splash', 3), 0.218 * scale, vary(0.11) * (1.21 - 0.21 * scale));
  },
  pick() {
    if (allowed('pick', 0.134)) {
      play('plk2', 0.224);
      play('bell2', 0.185, 1, 0.085);
    }
  },
  page() {
    if (allowed('paper', 0.21)) play(take('page', 3), 0.202, vary());
  },
  move() {
    if (allowed('move', 0.07)) play('tap', 0.129, vary());
  },
  ok() {
    if (allowed('ok', 0.32)) play('plk3', 0.19);
  },
  quest() {
    if (!allowed('quest', 2.7)) return;
    play('piano0', 0.235);
    play('piano2', 0.225, 1, 0.105);
    play('piano4', 0.201, 1, 0.226);
  },
  power() {
    play('latch', 0.29, 0.82);
    play('switch', 0.214, 1, 0.18);
  },
  fire() {
    play('switch', 0.217);
    play('air0', 0.385, 0.73, 0.031);
  },
  no() {
    if (allowed('no', 0.25)) play('book', 0.146, 0.918);
  },
};
export function playIvory(index, pitch) {
  const notes = [62, 66, 69, 73, 76];
  const nearest = notes.reduce((a, b) => (Math.abs(a - pitch) < Math.abs(b - pitch) ? a : b));
  play('piano' + notes.indexOf(nearest), 0.276, 2 ** ((pitch - nearest) / 12), 0, (index - 1.5) * 0.195);
}
export function chime(index, bright = false) {
  play('bell' + index, bright ? 0.478 : 0.37, 1, 0, (index - 1.5) * 0.2);
  play('chime' + index, 0.125, 1, 0, (index - 1.5) * 0.22);
}
export function mousePaws() {
  if (allowed('paws', 0.086)) play(take('cloth', 3), 0.047, 1.56 * vary(0.123));
}
// The broad floorboards and the smaller window frame answer in different registers.
export function knockTwice(reply, pan, distance) {
  const gain = (reply ? 0.25 : 0.3) / (1 + 0.13 * distance + 0.039 * distance * distance);
  play(reply ? 'woodHit2' : 'woodHit1', gain, reply ? 1.31 : 0.91, 0, pan);
  play(reply ? 'woodHit1' : 'woodHit0', gain * 0.84, reply ? 1.39 : 0.96, 0.185, pan);
}
export function clack(strength = 1, kind = 'woodHit') {
  if (allowed(kind, 0.048)) play(take(kind, 3), Math.min(0.411, strength * 0.245), vary(0.085));
}
// A decoded stereo minute costs about 22 MB. Keep the current piano
// recording and one neighbour while browsing. Stopping a preview also
// leaves the same recording ready for the playable take.
const tracks = new Map();
export function prepareMusic(name) {
  const a = audio();
  if (!MUSIC.includes(name)) return decode(name);
  if (!a) return Promise.resolve(null);
  const previous = tracks.get(name);
  if (previous) {
    tracks.delete(name);
    tracks.set(name, previous);
    return previous.promise;
  }
  while (tracks.size >= 2) {
    const [key, oldest] = tracks.entries().next().value;
    tracks.delete(key);
    oldest.controller.abort();
  }
  const controller = new AbortController();
  const promise = readRecording(a, name, controller.signal)
    .catch(() => null)
    .then((buffer) => {
      if (!buffer && tracks.get(name)?.controller === controller) tracks.delete(name);
      return buffer;
    });
  tracks.set(name, { controller, promise });
  return promise;
}
export function performanceTrack(name, guide) {
  let source,
    mix,
    buffer,
    offset = 0,
    epoch,
    lead = 0,
    ended = false,
    waiting = true,
    held = false;
  const a = audio();
  // A player hears the output, not the audio block being rendered ahead
  // of it. Measure notation and input against that same point in time.
  let clock = null;
  let beatGuide;
  const now = () => (clock ? clock.currentTime : performance.now() * 0.001);
  const delay = () => (clock ? Math.min(0.24, Math.max(0, (a.outputLatency || 0) + (a.baseLatency || 0))) : 0);
  const audible = () => (held || ended || waiting ? offset : offset + now() - epoch - delay());
  const position = () => Math.max(offset, audible());
  function start(pickup = 0, join = false) {
    if (ended || held || waiting) return;
    clock = a && (buffer || guide) && a.state === 'running' ? a : null;
    lead = Math.min(offset, Math.max(0, pickup));
    const at = now() + 0.09;
    const skip = join ? 0.09 + delay() : 0;
    epoch = at + lead - skip;
    if (!clock) return;
    mix = a.createGain();
    mix.gain.value = 0;
    mix.gain.setTargetAtTime(0.74, at, 0.008);
    mix.connect(bus.music);
    if (!buffer) {
      beatGuide = guide(a, mix, at, offset - lead);
      return;
    }
    source = a.createBufferSource();
    source.buffer = buffer;
    source.connect(mix);
    source.start(at, offset - lead + skip);
  }
  function cut() {
    beatGuide = null;
    if (!mix) return;
    mix.gain.cancelScheduledValues(now());
    mix.gain.setTargetAtTime(0, now(), 0.013);
    source?.stop(now() + 0.082);
    source = mix = null;
  }
  // Own one decode callback, even across a blur and resume while loading.
  // A missing recording must not strand the player at the first beat.
  function ready(buf) {
    if (ended) return;
    const late = !waiting;
    if (late) {
      if (!buf || buffer) return;
      // Fade out the guide pulse at the same playhead as the late recording.
      offset = position();
      cut();
    }
    clearTimeout(timeout);
    buffer = buf;
    waiting = false;
    start(0, late);
  }
  const timeout = setTimeout(ready, 3800);
  prepareMusic(name).then(ready);
  return {
    time() {
      beatGuide?.();
      return position();
    },
    get pickup() {
      return Math.min(lead, Math.max(0, offset - audible()));
    },
    pause() {
      if (held || ended) return;
      offset = position();
      held = true;
      cut();
    },
    resume(seconds = 1) {
      if (!held || ended) return;
      held = false;
      audio();
      // Hear a short stretch of the backing before the clock moves again.
      start(seconds);
    },
    stop() {
      if (ended) return;
      offset = position();
      ended = true;
      clearTimeout(timeout);
      cut();
    },
  };
}
// Answering voices in the world, independent of the player's call cooldown.
// A pipe copying a sound uses the original take at its original pitch.
export function answerSound(kind, pan, level, delay) {
  const [asset, gain, pitch] = {
    cat: [lastMeow, 0.279, catPitch],
    rat: [lastSqueak, 0.251, ratPitch],
    kitten: ['trill3', 0.374, 1.124],
    mother: ['mrrp', 0.365, 0.967],
    knock: ['woodHit1', 0.227, 0.957],
    small: ['pip4', 0.313, 1.041],
    bell: ['bell2', 0.203, 1],
    cloth: ['cloth2', 0.374, 1.1],
  }[kind];
  return play(asset, gain * level, pitch, delay, pan);
}

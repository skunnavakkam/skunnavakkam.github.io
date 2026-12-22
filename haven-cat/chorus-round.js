// Record a two-bar reply on the turning wheel. The tiny score stores
// positions, including silence, so it never needs microphone access.
import { wheelTune as song } from './chorus-music.js';
import { validLoop } from './chorus-state.js';
const beat = 60 / song.bpm;
const eighth = beat * 0.5;
const silence = '.'.repeat(16);
const voices = ['rose', 'glass', 'cup', 'reed', 'heel', 'chrome', 'bow'];
const names = ['the cat', 'Ozzie', 'Nibs', 'Tess', 'Frida', 'the neighbours', 'the night shift'];

const index = (t) => Math.max(0, Math.round(t / eighth));
const bar = (t) => song.bars[Math.floor(t / 8) % 8];
const shape = (k) => (Number.isInteger(k) && k >= 1 && k <= 4 ? k : 4);
export function wheelPlayer(who, keys, loop) {
  if (keys === 1) return shape(who);
  if (keys === 3) return [1, 3, 5, 2, 4, 6][loop % 6];
  return [1, 3, 2, 4][loop % 4];
}
export function roundSession({ owner, access, line }) {
  let pattern = validLoop(line) || silence,
    last = -1;
  const scribbles = new Array(16).fill(-1);
  const stack = [];
  const save = () => {
    stack.push(pattern);
    if (stack.length > 48) stack.shift();
  };
  const due = (from, to, send, fallback = false) => {
    for (let i = Math.max(0, Math.ceil(from / eighth - 1e-7)); i * eighth < to; i++) {
      const cue = bar(i);
      const lane = pattern[i % 16];
      const guest = wheelPlayer(owner, access, Math.floor(i / 16));
      const at = i * eighth;
      if (fallback && i % 2 === 0)
        send(
          i % 8 === 0 ? 'heel' : 'rose',
          cue.keys[i % 8 === 0 ? 0 : 1] - 12,
          1.5,
          i % 8 === 0 ? 0.492 : 0.26,
          at,
        );
      if (lane === '.' || scribbles[i % 16] === i) continue;
      send(voices[guest], cue.keys[+lane], +lane, 0.534, at);
      if (access === 3 && guest === 6 && i % 4 === 0) send('glass', cue.keys[(+lane + 2) % 4], +lane, 0.323, at);
    }
  };
  function down(lane, t) {
    const i = index(t),
      slot = i % 16;
    save();
    pattern = pattern.slice(0, slot) + lane + pattern.slice(slot + 1);
    scribbles[slot] = i;
    return { pitch: bar(i).keys[lane] };
  }
  return {
    song,
    from: 0,
    to: Infinity,
    seconds: beat,
    circular: true,
    down,
    due,
    undo() {
      if (stack.length) {
        pattern = stack.pop();
        scribbles.fill(-1);
      }
    },
    wipe() {
      if (pattern !== silence) {
        save();
        pattern = silence;
        scribbles.fill(-1);
      }
    },
    get pattern() {
      return pattern;
    },
    get changed() {
      return !!stack.length;
    },
    get line() {
      return pattern === silence ? '' : pattern;
    },
    index: (t) => index(t) % 16,
    echo(t) {
      const i = Math.floor(t / eighth),
        s = i % 16;
      if (i === last || i < 0) return -1;
      last = i;
      return pattern[s] !== '.' && scribbles[s] !== i ? +pattern[s] : -1;
    },
    guest(t) {
      return names[wheelPlayer(owner, access, Math.floor(index(t) / 16))];
    },
  };
}

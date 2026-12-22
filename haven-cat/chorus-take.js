import { chart, songs } from './chorus-music.js';

// Four phrases make one performance. If a passage gets away from the band,
// retain the others and pick up at that seam. A clean replay always runs
// the whole arrangement.
export const nextPassage = (mask) => [0, 1, 2, 3].find((i) => !(mask & (1 << i))) ?? 0;
export function take(index, phrase, mask = 0, breakDown = false, question) {
  const { song, notes: full, calls: visitors } = chart(index, phrase, question);
  const f = song.fold,
    beats = song.beats,
    seconds = 60 / song.bpm;
  const retry = (mask > 0 || breakDown) && mask < 15;
  if (!retry) mask = 0;
  const first = retry ? nextPassage(mask) * f : 0;
  const stop = retry ? first + f : song.bars.length;
  const begin = (4 + first * beats) * seconds,
    end = (4 + stop * beats) * seconds;
  const from = begin - 4 * seconds,
    to = end + (stop === song.bars.length ? 0.954 : 0.2);
  const inside = (n) => n.bar >= first && n.bar < stop;
  const notes = full.filter(inside),
    calls = visitors.filter(inside);
  const tolerance = [0.158, 0.151, 0.138, 0.138, 0.127, 0.119, 0.139, 0.116, 0.128, 0.11][index];
  const held = Array(4).fill(null),
    previous = Array(4).fill(-1);
  const errors = [0, 0, 0, 0];
  const hits = notes.map((n) => ({ ...n, value: 0, played: false }));
  const bar = (time) => Math.max(0, Math.min(song.bars.length - 1, Math.floor((time / seconds - 4) / beats)));
  const part = (time) => Math.floor(bar(time) / f);
  const pitch = (lane, time) => song.bars[bar(time)].keys[lane];
  function up(lane, time) {
    const n = held[lane];
    if (!n) return;
    held[lane] = null;
    if (n.length) {
      const duration = (time - n.time) / n.length;
      if (duration < 0.88) {
        n.value *= duration < 0.57 ? 0.39 : 0.68;
        n.clipped = true;
      }
    }
  }
  function down(lane, time) {
    up(lane, time);
    let nearest,
      diff = tolerance;
    for (const n of hits) {
      const delta = Math.abs(n.time - time);
      if (n.lane === lane && !n.played && delta < diff) {
        nearest = n;
        diff = delta;
      }
    }
    let result = { pitch: pitch(lane, time), value: 0, length: 0, early: false };
    if (nearest) {
      nearest.played = true;
      nearest.value = diff < tolerance * 0.5 ? 1 : diff < tolerance * 0.8 ? 0.87 : 0.646;
      nearest.early = time < nearest.time;
      if (nearest.length) held[lane] = nearest;
      result = nearest;
    } else if (time >= begin - 0.17 && time < end && time - previous[lane] > 0.032) {
      errors[part(time)]++;
      result.error = true;
    }
    previous[lane] = time;
    return result;
  }
  const band = (section) => {
    const row = hits.filter((n) => Math.floor(n.bar / f) === section);
    if (!row.length) return null;
    const spare = errors[section];
    const made = row.filter((n) => n.played).length;
    const feel = (row.reduce((sum, n) => sum + n.value, 0) - spare * 0.59) / row.length;
    return {
      kept: feel >= song.threshold,
      flourish: feel >= 0.938,
      // Describe a real cause for the band falling apart.
      stumble:
        spare > row.length * 0.21
          ? 'crossed'
          : row.some((n) => n.clipped) && made >= row.length * 0.76
            ? 'short'
            : made < row.length * 0.45
              ? 'lost'
              : row.filter((n) => n.played && n.early && n.value < 0.9).length > row.length * 0.21
                ? 'early'
                : 'space',
    };
  };
  function finish() {
    const through = mask;
    let kept = mask,
      all = true,
      stumble;
    for (let i = 0; i < 4; i++) {
      const heard = band(i);
      if (!heard) continue;
      if (heard.kept) kept |= 1 << i;
      else stumble ??= heard.stumble;
      all &&= heard.flourish;
    }
    return {
      kept,
      through,
      flourish: all && !retry,
      stumble: stumble ?? 'next',
      start: first,
      ready: kept === 15,
    };
  }
  return {
    song,
    seconds,
    bar,
    part,
    pitch,
    first,
    stop,
    begin,
    end,
    from,
    to,
    hits,
    calls,
    down,
    up,
    band,
    finish,
    tolerance,
  };
}
export function comeback(index, kept) {
  const song = songs[index];
  return 'from bar ' + (nextPassage(kept) * song.fold + 1);
}

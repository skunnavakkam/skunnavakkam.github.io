// The four treads change tuning under the player's feet, like the courses
// of a pedal harp. Each voicing has a bass, a comping hand and four keys.
// The recording keeps the keys out. The struck notes are played live.
const chords = {
  D: [38, [49, 54, 57, 64], [62, 66, 69, 71]],
  D6: [38, [47, 54, 57, 64], [62, 64, 66, 69]],
  D7: [38, [48, 54, 57, 64], [62, 66, 69, 72]],
  Dm: [38, [48, 53, 57, 64], [62, 65, 69, 72]],
  Ds: [38, [48, 52, 55, 57], [62, 64, 67, 69]],
  Dh: [38, [48, 53, 56, 65], [62, 65, 68, 72]],
  Eb: [39, [50, 55, 58, 65], [62, 63, 67, 70]],
  Eb6: [39, [48, 55, 58, 65], [63, 65, 67, 70]],
  E7: [40, [50, 56, 59, 66], [62, 64, 68, 71]],
  Em: [40, [50, 55, 59, 66], [62, 64, 67, 71]],
  E9: [40, [50, 54, 56, 61], [64, 66, 68, 73]],
  Eh: [40, [50, 55, 58, 64], [62, 64, 67, 70]],
  F: [41, [48, 52, 57, 62], [60, 64, 65, 69]],
  F6: [41, [50, 57, 60, 64], [62, 65, 69, 72]],
  F7: [41, [51, 57, 60, 67], [63, 65, 69, 72]],
  Fs: [41, [51, 55, 58, 60], [63, 65, 67, 70]],
  Fm: [41, [51, 55, 56, 60], [60, 63, 65, 68]],
  Gb7: [42, [52, 58, 61, 66], [61, 64, 66, 70]],
  Gb9: [42, [52, 55, 58, 61], [61, 64, 67, 70]],
  Gbm: [42, [49, 52, 57, 61], [61, 64, 66, 69]],
  Gbh: [42, [52, 57, 60, 64], [60, 64, 66, 69]],
  G: [43, [50, 54, 59, 64], [62, 66, 67, 71]],
  G6: [43, [50, 55, 59, 64], [62, 64, 67, 71]],
  G7: [43, [53, 57, 59, 64], [62, 65, 67, 71]],
  Gm: [43, [50, 53, 58, 62], [62, 65, 67, 70]],
  Gm6: [43, [50, 52, 58, 62], [62, 64, 67, 70]],
  Ab: [44, [51, 55, 60, 65], [60, 63, 67, 68]],
  Ab7: [44, [51, 54, 60, 65], [60, 63, 66, 68]],
  A: [33, [49, 52, 56, 59], [61, 64, 68, 71]],
  A7: [33, [49, 55, 59, 64], [61, 64, 67, 69]],
  A9: [33, [49, 55, 58, 64], [61, 64, 67, 70]],
  As: [33, [50, 55, 59, 64], [62, 64, 67, 69]],
  Am: [33, [48, 52, 55, 62], [60, 64, 67, 69]],
  Ah: [33, [48, 51, 55, 62], [60, 63, 67, 69]],
  Bb: [34, [50, 53, 57, 60], [62, 65, 69, 70]],
  Bb6: [34, [50, 55, 58, 65], [62, 65, 67, 70]],
  Bb7: [34, [50, 56, 60, 65], [62, 65, 68, 70]],
  B7: [35, [51, 57, 61, 66], [63, 66, 69, 71]],
  B9: [35, [51, 57, 60, 66], [60, 63, 66, 69]],
  Bm: [35, [50, 54, 57, 64], [62, 64, 66, 71]],
  C: [36, [48, 52, 59, 62], [60, 64, 67, 71]],
  C6: [36, [48, 52, 57, 62], [60, 64, 67, 69]],
  C7: [36, [50, 52, 58, 67], [60, 64, 67, 70]],
  Cm: [36, [50, 51, 58, 63], [60, 63, 67, 70]],
  Db7: [37, [47, 53, 59, 63], [61, 63, 65, 71]],
};
// A cell holds one eighth, except for the three cells per pulse in the jig.
// A ~ keeps a string down. A guest sings bars marked with a leading !
// while ? leaves a bar open for the player's own eight-note answer.
const songs = [];
function score(id, title, tempo, meter, voice, pulse, threshold, fold, sections) {
  const bpm = tempo;
  const [beats, div = 2, swing = 0.5] = meter,
    bars = [];
  const seconds = 60 / bpm;
  let beat = 4;
  for (const [harmony, melody] of sections) {
    const sequence = harmony.trim().split(/ +/);
    const cells = melody.trim().split(/ +/);
    if (sequence.length !== cells.length) throw Error('Mismatched parts in ' + title + ' ' + melody);
    cells.forEach((cell, i) => {
      const name = sequence[i],
        [bass, hand, keys] = chords[name];
      const guest = cell[0] === '!',
        free = cell[0] === '?';
      if (guest || free) cell = cell.slice(1);
      if (cell.length !== beats * div) throw Error(title + ' · ' + cell);
      bars.push({ name, bass, hand, keys, beat, cell, guest, free });
      beat += beats;
    });
  }
  const duration = (beat + 2) * seconds;
  songs.push({
    id: 'chorus-' + id,
    title,
    bpm,
    beats,
    div,
    swing,
    voice,
    pulse,
    threshold,
    fold,
    bars,
    end: beat,
    duration,
  });
}
score('coals', 'The Coals Go Blue', 92, [4], 'rose', 'With the bass', 0.69, 4, [
  ['D Bm Em A7', '0.2.3.1. 1...20.. 1.3.2.0. 0..12...'],
  ['D6 Gb7 Bm D7', '1.2.31.. 2.1...0. 1.3.2.1. 2...3...'],
  ['G Gm6 Gbm B7', '3..23.1. 2.1.0... 0.1.3.21 2.1...3.'],
  ['Em As A7 D6', '3.2.1.0. 1..23.2. .21.0.1. 2.1.0...'],
]);
score('string', 'Two on a String', 108, [3], 'reed', 'Answer the starling', 0.735, 6, [
  ['Gm Gm Cm Cm D7 D7', '!2.3.10 2.3.10 !3..210 3..210 !1.02.3 1.02.3'],
  ['Gm Bb6 Eb Cm Ah D7', '2..013 2.1.0. 1.203. 2..10. 012.3. 21.01.'],
  ['Eb Eb F7 F7 Bb Bb', '!0.1.32 0.1.32 !3.1.20 3.1.20 !0.12.3 0.12.3'],
  ['Cm Gm Ah D7 Gm Gm6', '3.23.1 2.103. 2.1.0. 1.21.3 2.3.10 2.....'],
]);
score('floor', 'Half a Floorboard', 108, [4, 2, 0.606], 'cup', 'Long, short, long', 0.755, 6, [
  ['Bb6 Eb6 Bb6 Bb7 Cm F7', '0.12.10. 2..10.1. 3..2321. .2.10.2. 1.2.3..2 1.0..01.'],
  ['Eb6 Ab7 Bb6 G7 Cm F7', '2.310.1. 2.1.0..2 3.1.210. 3..2.31. 023.1..0 1.2..32.'],
  ['Dm G7 Cm F7 Dm G7', '0..120.1 2..3103. 2.1..02. .10.1.3. 2.3..210 3.2.31.0'],
  ['Cm F7 Bb6 G7 Cm F7', '1.2.3..1 2..2103. 1.321.0. 2..13..2 .10.2.1. 2..10...'],
]);
score('glass', 'Five Empty Glasses', 113, [5], 'glass', 'Three steps, two steps', 0.765, 5, [
  ['F6 Em Am Dm C6', '0.1..32.1. 3..2102.1. 1..02.3.21 0.21.30.2. 3.2.1.0...'],
  ['Bb6 C6 Am D7 Gm', '3.1..23.10 2..1031.2. .0.1231.0. 3..2120.1. 2.3..10...'],
  ['Gm C7 F6 Eb6 D7', '1.21.03.2. 1..02.3.21 0.1..32..3 .1203.1..2 3..2102..1'],
  ['Gm C7 Am Dm F6', '0.1.3.2..1 .2.03.12.3 1..2303.1. 2.10..3.12 1..20.0...'],
]);
score('boots', 'Heel of the Boot', 114, [4], 'heel', 'Behind the snare', 0.785, 6, [
  ['Em Em Am B7 Em G6', '0..23.1. .02.3.10 3..120.2 .1.32.01 2..30.12 3.21..02'],
  ['Am D7 G6 C6 Gbh B7', '3..2.01. 3..1230. .10.21.3 2..310.2 3.1..20. .12.30.1'],
  ['Em G6 Am C6 Gbh B7', '3.2..0.1 2..3102. 01..2.13 2..01.3. 31.2..01 3..2012.'],
  ['Em D6 C6 B9 Em Em', '0.2.31.0 2.310.21 .32..1.0 3..1021. 0.23.1.0 2..3.10.'],
]);
score('swallow', 'The Swallowtail Reel', 103, [2, 3], 'reed', 'In two', 0.785, 8, [
  ['G D Em D G C Am D', '0.123. 2.103. 2102.1 20.1.3 2.3120 1232.1 0.21.3 2101..'],
  ['G D Em B7 C G Am D7', '0123.2 1.23.0 2.1301 2.31.0 3212.1 0.1230 1.2312 3210..'],
  ['Em Bm C G Am Em Gbh B7', '!0.231. 0.231. !2.1032 2.1032 1.32.0 2301.2 3102.1 2013..'],
  ['Em C G G6 Am D7 G G6', '32.103 2.13.0 2.1031 2012.3 1032.1 0123.1 2.3120 2..0..'],
]);
score('june', 'Her Room in June', 79, [3], 'bow', 'Keep the long strings singing', 0.79, 6, [
  ['Bb Dm Eb Gm6 Cm F7', '0~~12. 3~2~1. 2~~~.1 0.2~3. 2~~10. 1~2~3.'],
  ['Bb6 G7 Cm F7 Bb Bb7', '3~2.1~ 2.321. 0~~23. 2~1.0. 1.2~3. 2~~~~.'],
  ['Eb F7 Dm G7 Cm F7', '0~~123 2~13.2 0.2~1. 3~~21. 2.123~ 1~23.2'],
  ['Bb D7 Gm Eb6 Fs Bb', '3~1.02 1~~23. 2.1~0. 1~~23. 2~1~3. 0~~~~.'],
]);
score('local', 'Last Local to Berkeley', 132, [4], 'chrome', 'Off the rails', 0.806, 8, [
  ['Bm G D A Bm G D Gb7', '0.230.1. 2.312.01 3.21.03. 2..30123 1.321.02 .12.310. 2.310.12 3.12..10'],
  ['Em A D G Em G Gb7 Gb9', '1.203.21 2.1032.1 012.3..2 31.02.13 .03.212. 0.321.02 3.10.123 0.23.12.'],
  ['Bm D G A Em A D Gb7', '2.1..032 1.230.12 302.3.12 012.310. 2.301.23 .10.123. 231.012. 3.2.1.0.'],
  ['Bm G D A Em G Gb7 Bm', '013.2.13 2.310.12 3.21.031 2.3.102. 123.02.1 301.2.13 2.30.123 1.2.0...'],
]);
score('answer', 'After You', 104, [4], 'rose', 'An answer at last', 0.79, 8, [
  ['D Bm Em A7 D6 Gb7 Bm D7', '0.2.3.1. 1..320.1 1.3.2.01 0..123.2 1.20.31. 2.13..0. 1.3.210. 2.1.3...'],
  ['G Gm6 D B7 Em Am D7 D7', '3..2301. 2.1.0..2 3.210.23 2.13.102 3..21.0. .1203.12 3..21.23 1.2.3...'],
  ['G6 D6 Em D6 G Em Gbh B7', '!021.3.10 ?021.3.10 !302.1.23 ?302.1.23 0.21.3.2 103.210. 3.210.12 3.1.2..0'],
  ['Em As D Gb9 Bm As A7 D', '3..2012. 1.20.31. 3.21.203 2..102.1 3.2..310 123.21.0 2.31.201 0.2.3.1.'],
]);
score('seven', 'Another Pair of Shoes', 116, [3.5], 'cup', 'Two, two, three', 0.83, 7, [
  ['Dm Dm Bb6 C6 Dm Gm A7', '0.2.312 1.0.231 301.2.3 2.31.20 123.012 3.1.201 30.12.1'],
  ['Dm C6 Bb6 Gm Em A7 Dm', '210.123 2.310.2 3.1.210 32.0.12 103.2.3 012.310 1.20.3.'],
  ['Gm C7 F6 Bb6 Em A7 A9', '3.203.1 2.310.2 1.23120 310.213 0.2.310 321.012 3.1.230'],
  ['Dm Gm C6 F6 Gm A7 Dm', '2.10312 01.32.1 2.310.2 13.2103 2.103.2 31.2.01 2.1.0..'],
]);
export { songs };
export const letters = 'DFJK';
export const spell = (phrase) => Array.from(phrase, (i) => letters[+i]).join(' ');
export const imprint = '02133102';
export function ticks(song, i) {
  const off = i % song.div;
  return Math.floor(i / song.div) + (song.div === 2 ? (off ? song.swing : 0) : off / song.div);
}
export function chart(index, phrase = imprint, question = imprint) {
  const song = songs[index],
    seconds = 60 / song.bpm,
    notes = [],
    calls = [];
  let free = 0,
    ask = 0;
  song.bars.forEach((b, bar) => {
    const row =
      b.guest && index === 8
        ? ask++
          ? question.split('').reverse().join('')
          : question
        : b.free
          ? free++
            ? phrase.split('').reverse().join('')
            : phrase
          : b.cell;
    for (let j = 0; j < row.length; j++) {
      if (row[j] === '.' || row[j] === '~') continue;
      const lane = +row[j],
        pitch = b.keys[lane];
      let stop = j + 1;
      while (row[stop] === '~') stop++;
      const time = (b.beat + ticks(song, j)) * seconds;
      const length = stop === j + 1 ? 0 : seconds * (ticks(song, stop) - ticks(song, j) - 0.15);
      (b.guest ? calls : notes).push({ time, lane, pitch, bar, length, free: b.free });
    }
  });
  return { song, notes, calls };
}

// Each of the four turns uses a different harmony. The player's live line
// can come back many times without having to repeat the same pitches.
export const wheelTune = {
  id: 'chorus-wheel',
  title: 'One more round',
  bpm: 96,
  beats: 4,
  voice: 'rose',
  bars: 'D6 G6 D A7 Bm G Em A'.split(' ').map((name, i) => {
    const [bass, hand, keys] = chords[name];
    return { name, bass, hand, keys, beat: i * 4 };
  }),
  duration: 20,
};

import { scores } from './piano-scores.js';

// Night Bus keeps its original recording, voicings and fingering.
const nightBus = {
  title: 'Night Bus',
  audio: 'nightbus',
  level: 4,
  meter: 4,
  author: 'Aumann Hall',
  pitches: [
    [65, 69, 72, 76],
    [65, 69, 72, 77],
    [65, 69, 72, 76],
    [64, 67, 72, 74],
    [65, 69, 72, 76],
    [65, 69, 72, 77],
    [65, 69, 72, 76],
    [64, 67, 72, 74],
    [67, 70, 74, 77],
    [67, 69, 72, 76],
    [65, 69, 72, 77],
    [64, 67, 73, 76],
    [65, 69, 72, 76],
    [65, 69, 72, 77],
    [65, 69, 72, 76],
    [64, 67, 72, 74],
    [65, 69, 72, 76],
    [65, 69, 72, 77],
    [65, 69, 72, 76],
    [64, 67, 72, 74],
  ],
  bpm: 124,
  beats: 84,
  melody: [
    '1-2-3-21',
    '0-2-1--2',
    '3-2-1-02',
    '1--21-0-',
    '1-23--21',
    '0-2-1-20',
    '2-1-0-13',
    '2--1--0-',
    '2-3-2--1',
    '0-1-23--',
    '2-3-1-20',
    '1--2-10-',
    '1-2-3-21',
    '0-2-1--2',
    '3-2-1-02',
    '1--21-0-',
    '3-123-21',
    '0-2-1-20',
    '2-3-2-10',
    '1--2--0-',
  ],
};
nightBus.style = 'City pop';
// Indices 0 and 1 are the story's first visit and encore.
export const songs = [scores.find((s) => s.level === 2), nightBus, ...scores.filter((s) => s.level !== 2)];
export const bookOrder = songs.map((_, i) => i).sort((a, b) => songs[a].level - songs[b].level);
export const goal = (song) => [74, 78, 79, 81, 82, 83, 84, 85, 86, 88, 90, 92][song.level - 1];
export function chart(song) {
  const timed = (n) => ({ ...n, time: (n.beat * 60) / song.bpm });
  if (song.keys) return song.keys.map(timed);
  const expert = song.level === 4;
  const notes = [];
  song.melody.forEach((bar, i) => {
    for (let j = 0; j < 8; j++) {
      if (bar[j] === '-') continue;
      const lane = Number(bar[j]);
      const beat = 4 + i * 4 + j / 2;
      const normal = j % 2 === 0 || (bar[j - 1] === '-' && (j === 7 || bar[j + 1] === '-'));
      const add = (lane) => notes.push(timed({ lane, beat, pitch: song.pitches[i][lane], length: 0.5 }));
      if (normal || expert || i >= 4) add(lane);
      if ((j === 0 && i % 4 === 2 && (expert || i > 7)) || (expert && i > 6 && j === 4 && i % 3 === 1))
        add((lane + 2) % 4);
    }
  });
  // Sustain to the next attack when a printed part omits an eighth.
  for (let i = 0; i < notes.length; i++) {
    const n = notes[i],
      end = 4 + 4 * Math.floor(n.beat / 4);
    let next = i + 1;
    while (notes[next]?.beat === n.beat) next++;
    n.length = Math.min(end, notes[next]?.beat ?? end) - n.beat;
  }
  return notes;
}

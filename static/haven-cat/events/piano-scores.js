// The piano and the band read the same bar lines. Each voicing contains
// the bass, the comping part and four melody notes, low paw to high paw.
// Alternative inversions keep a riff in one hand when the harmony moves.
const chord = {
  C: [36, [52, 55, 59, 62], [64, 67, 71, 74]],
  C6: [36, [52, 55, 57, 62], [64, 67, 69, 72]],
  Cm: [36, [51, 55, 58, 62], [63, 67, 70, 74]],
  Cs: [37, [52, 56, 59, 63], [64, 68, 71, 75]],
  D: [38, [54, 57, 61, 64], [66, 69, 73, 76]],
  D6: [38, [54, 57, 59, 64], [66, 69, 71, 74]],
  Dm: [38, [53, 57, 60, 64], [65, 69, 72, 76]],
  D7: [38, [54, 57, 60, 64], [64, 66, 69, 72]],
  Eb: [39, [55, 58, 62, 65], [67, 70, 74, 77]],
  E: [40, [51, 56, 59, 66], [64, 68, 71, 78]],
  E7: [40, [50, 56, 59, 65], [64, 68, 71, 74]],
  Em: [40, [52, 55, 59, 62], [64, 67, 71, 74]],
  Em9: [40, [50, 54, 55, 59], [66, 67, 71, 74]],
  F: [41, [52, 57, 60, 67], [65, 69, 72, 76]],
  Fm: [41, [51, 56, 60, 67], [65, 68, 72, 75]],
  F7: [41, [51, 55, 57, 60], [63, 67, 69, 72]],
  Fs: [42, [52, 57, 61, 68], [64, 69, 73, 76]],
  Fs7: [42, [52, 58, 61, 67], [64, 67, 70, 73]],
  G: [43, [54, 59, 62, 69], [67, 71, 74, 78]],
  G6: [43, [52, 59, 62, 67], [67, 71, 74, 76]],
  Gm: [43, [53, 58, 62, 69], [65, 70, 74, 77]],
  G7: [43, [53, 57, 59, 62], [65, 67, 71, 74]],
  Gs: [44, [54, 59, 63, 68], [66, 68, 71, 75]],
  Ab: [44, [51, 55, 60, 65], [63, 67, 72, 75]],
  Ab7: [44, [54, 60, 63, 68], [66, 68, 72, 75]],
  A: [33, [52, 56, 61, 66], [64, 69, 73, 76]],
  A7: [33, [49, 55, 59, 64], [64, 67, 71, 73]],
  Am: [33, [52, 55, 60, 64], [64, 67, 69, 72]],
  Am9: [33, [55, 59, 60, 64], [67, 71, 72, 76]],
  Bb: [34, [53, 57, 62, 65], [65, 69, 70, 74]],
  Bb7: [34, [50, 56, 60, 65], [65, 68, 72, 74]],
  Bm: [35, [50, 54, 57, 61], [66, 69, 71, 74]],
  B: [35, [51, 54, 58, 63], [63, 66, 71, 75]],
  B7: [35, [51, 57, 60, 66], [63, 66, 69, 71]],
};
function section(changes, pattern) {
  const bars = changes.trim().split(/\s+/);
  const phrases = pattern.trim().split(/\s+/);
  if (bars.length !== phrases.length) throw Error('Mismatched phrase ' + changes);
  return bars.map((name, i) => {
    if (!chord[name] || ![8, 16].includes(phrases[i].length) || /[^0123ABCD-]/.test(phrases[i]))
      throw Error('Check ' + name + ' ' + phrases[i]);
    return { name, riff: phrases[i] };
  });
}
function cut(audio, title, style, level, bpm, form, parts) {
  const keys = [],
    pitches = [],
    band = [];
  for (const letter of form)
    for (const { name, riff } of parts[letter]) {
      const [bass, colour, notes] = chord[name];
      const downbeat = 4 + pitches.length * 4;
      band.push({ bass, colour, section: letter });
      pitches.push(notes);
      for (let j = 0; j < riff.length; j++) {
        if (riff[j] === '-') continue;
        const pair = 'ABCD'.indexOf(riff[j]);
        const lane = pair < 0 ? Number(riff[j]) : pair;
        let end = j + 1;
        while (riff[end] === '-') end++;
        const beat = downbeat + (j * 4) / riff.length;
        const length = ((end - j) * 4) / riff.length;
        const sound = (lane) => keys.push({ beat, lane, pitch: notes[lane], length });
        sound(lane);
        if (pair >= 0) sound((lane + 2) % 4);
      }
    }
  return {
    audio,
    title,
    style,
    author: 'Aumann Hall',
    level,
    bpm,
    meter: 4,
    beats: 4 + pitches.length * 4,
    pitches,
    keys,
    band,
  };
}

// A short call from the keys and a horn reply over the empty fourth beat.
const porch = cut('porch', 'Porch Lights', 'Sunday soul', 1, 90, 'AABAC', {
  A: section('G6 Em C6 D7', '1-2-3-2- 1---0--- 0-1-2-3- 2-1-0---'),
  B: section('Bm Em Am9 D7', '2-3-1--- 1-2-1-0- 1-2-3--- 3--21---'),
  C: section('C6 Am D7 G6', '0-1-2-3- 3-2-1--- 2-3-2-1- 0-------'),
});
// A two-note pickup turns into the chorus. A different bass under the
// second statement brings the refrain home.
const tail = cut('taillights', 'Tail Lights', 'City pop', 2, 109, 'AABCCD', {
  A: section('A Gs Fs E', '1-2-3--2 0-1-2--- 1-2-3--1 2---1-0-'),
  B: section('D6 Cs Bm E', '1-2-32-1 0--12--- 1-23-2-1 0---1--2'),
  C: section('A E Fs D', '3-21-2-0 2--10--- 3-21-2-1 0-1-23--'),
  D: section('Bm Cs D A', '2-3-2--1 2--10-1- 0-1-23-1 2---1---'),
});
const pocket = cut('pocket', 'Pocket Change', 'Clavinet funk', 3, 105, 'AABACD', {
  A: section('Dm G7 Dm G7', '0-12--21 0--12-31 0-12--23 2-1--01-'),
  B: section('F Em Dm A7', '2-32-10- 1--23-21 2--10-12 1-0--13-'),
  C: section('Bb C6 Dm F', '2-10-123 2--01-20 0-12--23 3--21-02'),
  D: section('Bb C6 A7 Dm', '2-10-123 2--01-20 1--21-32 0-1-0---'),
});
// The guitar answers the upbeats. A dotted three-note figure repeats
// over a descending bass, then the chorus opens out into two-paw hits.
const hill = cut('downhill', 'Downhill', 'Skate rock', 5, 132, 'AABCCADE', {
  A: section('G6 D6 Em C6', '1-21-321 0-10-21- 0-12-321 0--12-31'),
  B: section('Am Bm C6 D7', '0-121-23 2-13-210 1-21-321 2-3-21-0'),
  C: section('G6 D6 C6 C6', 'B-321-01 2-132-10 1-210-12 3-21-010'),
  D: section('Em D7 C6 D7', '0--101-2 1--212-3 2--323-1 2-121-23'),
  E: section('G6 D6 C6 G6', 'B-321-01 2-132-10 1-210-12 A---0---'),
});
// Broken kicks under a two-step hook. The player has straight eighths
// to lean on before the bass and keys start trading sixteenths.
const tide = cut('undertow', 'Undertow', 'Two-step', 6, 118, 'AABCACDE', {
  A: section('Fm Ab Eb Cm', '0-12-321 2012-01- 10-231-2 3120-12-'),
  B: section('Fm Eb Ab Bb7', '012-3210 10-21230 012-3210 2-10321-'),
  C: section('Fm Cm Ab Eb', 'A-12B-32 1203-201 0121B-21 20-13210'),
  D: section('Ab Gm Fm G7', '0123-210 1232-103 0123-210 10-212-3'),
  E: section('Fm Cm Ab Fm', 'A-12B-32 1203-201 0121B-21 10-2A---'),
});
const orange = cut('orange', 'Orange Line', 'Disco house', 7, 127, 'AABCCBDE', {
  A: section('Bm Em A D6', '012-3210 1-231023 210123-1 0-123210'),
  B: section('G6 Fs Bm A', 'B-210-12 3210B-23 2-101232 10-1A-12'),
  C: section('D6 A Bm G6', 'C-123210 1-23C-10 2101C-13 201-3210'),
  D: section('Em Fs G6 A', '01210-23 12321-02 01210-23 12321012'),
  E: section('D6 A G6 D6', 'C-123210 1-23C-10 2101C-13 210-A---'),
});
// The mounted bell plays the cross-rhythm while the snare marks two
// and four. Three short gestures keep landing on different sides.
const roof = cut('rooftop', 'Rooftop Radio', 'Latin breaks', 8, 122, 'AABCABCD', {
  A: section('Gm C6 F Bb', '0-121-3-2-1-0-2- 3-2-1-021-0-2-1- 0-121-3-2-1-0-3- 2-1-0-212-3-2-1-'),
  B: section('Em A7 Dm Dm', '1-23-2-10-1-3-2- 1-0-2-3-210-1-2- 3-21-0-21-0-2-1- 0-1-2-3-210-2-1-'),
  C: section('Gm A7 Dm F', 'B-2-101-2-3-1-0- 1-0-2-3-210-1-2- A-1-212-3-2-1-0- 1-2-3-2-101-2-3-'),
  D: section('Gm A7 Dm Dm', 'B-2-101-2-3-1-0- 1-0-2-3-210-1-2- A-1-212-3-2-1-0- 1-2-0---A-------'),
});
const bell = cut('vesper', 'Vesper', 'Orchestral breaks', 9, 136, 'AABACBCDE', {
  A: section('Dm Bb F C6', '0-210-120-210-32 1-021-231-021-23 2-102-312-102-31 0-120-231-0-2-1-'),
  B: section('Gm Dm Bb A7', '012-3-210-1-2-1- 0-123-210-2-1-2- 012-3-210-1-2-1- 0-1-2-3-2-1-0-1-'),
  C: section('Dm F C6 Bb', 'A-1-2-3-210-210- B-2-101-2-3-1-0- 1-2-3-2-101-2-3- 210-321-0-2-1-0-'),
  D: section('Gm Bb A7 A7', '012-3-210-1-2-1- 0-123-210-2-1-2- 012-3-210-1-2-1- 0-1-2-3-2-1-0-1-'),
  E: section('Dm C6 Bb Dm', 'A-1-2-3-210-210- B-2-101-2-3-1-0- 1-2-3-2-101-2-3- 210-1-2-A-------'),
});
const cutout = cut('powercut', 'Power Cut', 'Arcade electro', 10, 144, 'AABCCADBCE', {
  A: section('Cm Ab Fm G7', '012-31-2012-3-1- 32-1032-10-123-- 012-31-2012-3-1- 32-1032-10--B---'),
  B: section('Ab G7 Cm Bb7', '0-123-102-10--12 321-0-213-20--32 0-123-102-10--12 321-0-213-2-A---'),
  C: section('Cm Bb7 Ab G7', 'A-123-210-123-2- B-230-321-23A-1- 321-012-321-01-2 103-210-123-2-1-'),
  D: section('Fm Cm Ab G7', '0123-21--123-21- 3012-30--230-12- 0123-21--123-21- 321-0-213-201-32'),
  E: section('Cm Bb7 Ab Cm', 'A-123-210-123-2- B-230-321-23A-1- 321-012-321-01-2 10-2321-A-------'),
});
// Drum and bass. The same left-right exchange plays against a sustained
// chord in the middle eight, then comes back with extra pickups.
const flight = cut('flyover', 'Flyover', 'Liquid drum and bass', 11, 168, 'AABACDABCE', {
  A: section('Fs D A E', '012-301-210-32-- 1-203-120-321-0- 312-301-210-32-- 201-302-103-2-1-'),
  B: section('Bm D Fs E', '301-210-321-20-- 0-321-203-12--1- 301-210-321-20-- 0-321-203-1-2-3-'),
  C: section('A E Fs D', 'A-123-210-12--3- A-130-321-230-1- 321-012-321-0-2- 103-210-123-2-1-'),
  D: section('D E Cs Fs', '0-123-102-103-1- 321-0-213-201-3- 0-123-102-103-1- 321-0-213-201-3-'),
  E: section('D E Cs Fs', '012-301-210-32-- 1-203-120-321-0- 312-301-210-32-- 201-30--A-------'),
});
// An answering phrase in F major connects the final run to Night Bus.
// Leave a breath every fourth bar and a single two-paw chord at the end.
const last = cut('lastcar', 'Last Car', 'Night drive', 12, 158, 'AABACDBCEF', {
  A: section('F Bb Dm C6', '1-203-210-321-03 210-3012-301-20- 3-201-230-123-20 1-230-123-210-2-'),
  B: section('Gm C6 F Dm', '0123-0120-32103- 2103-2130-12301- 2301-2302-10321- 0321-032-103-2--'),
  C: section('Bb C6 Am Dm', 'B-2031201-32012- 0-3210321-20312- B-2031201-32012- 3-012-310-231-2-'),
  D: section('F Dm Bb C6', '312-3012031-203- 120-3120312-031- 203-1203120-312- 031-203-120-3-1-'),
  E: section('Bb C6 Dm Gm', '0-3210321-20312- 3210-1230-32103- 2103-2103-21032- 1032-1032-10321-'),
  F: section('Gm C6 Bb F', '0321-0321-03210- 3210-3210-32103- 2103-2103210-12- 301-321-A-------'),
});
export const scores = [porch, tail, pocket, hill, tide, orange, roof, bell, cutout, flight, last];

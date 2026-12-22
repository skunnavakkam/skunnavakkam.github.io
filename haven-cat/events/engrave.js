// A playable incipit, typeset from the first four bars of the actual chart.
// Geometry rather than music-font glyphs keeps the offline and phone layouts
// identical, including on systems that have no clef or accidental fonts.
const clef =
  '<path d="M15 30C-4 18 34 14 23 33C16 46 -5 36 4 20C11 9 27 3 18 -17C5 -7 22 19 20 44C19 54 6 52 8 44" stroke-width="2.5" fill="none"/><path stroke="none" d="M17 -17Q8 -6 15 5Q9 -3 20 -13L18 -17M4 20Q-4 38 15 39Q-2 36 7 17M11 27Q11 15 23 22Q16 11 11 21"/><circle cx="10" cy="44" r="3"/>';
const line = (x, y, x2, y2, w = 1.15) =>
  '<path d="M' + x + ' ' + y + 'L' + x2 + ' ' + y2 + '" stroke-width="' + w + '"/>';
const sharp =
  '<path fill="none" d="M-4 -2l8 -2m-8 8l8 -2" stroke-width="2.6"/><path d="M-2 -8v18M2 -10V8" stroke-width="1.25"/>';
const flat = '<path d="M-2 -12v18q10 -7 5 -9q-2 -1 -5 2q8 -2 0 7Z"/>';
function pitchAt(midi, flatKey) {
  const n = midi % 12;
  const altered = [1, 3, 6, 8, 10].includes(n);
  const staff = (Math.floor(midi / 12) - 5) * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][n];
  return { y: 45 - 4.5 * (staff + (flatKey && altered ? 1 : 0)), altered };
}

function measure(notes, left, start, song) {
  const groups = [],
    flats = ['nightbus', 'undertow', 'pocket', 'rooftop', 'vesper', 'powercut', 'lastcar'].includes(song.audio),
    accidental = new Set();
  for (const note of notes) {
    const t = note.beat - start;
    if (t < 0 || t >= song.meter) continue;
    const { y, altered } = pitchAt(note.pitch, flats);
    if (groups.at(-1)?.t !== t) {
      groups.push({ x: left + 14 + (218 * t) / song.meter, t, length: note.length, heads: [] });
    }
    groups.at(-1).heads.push({ y, mark: altered && !accidental.has(y) });
    if (altered) accidental.add(y);
    else accidental.delete(y);
  }
  let out = '';
  for (let i = 0; i < groups.length; ) {
    const first = groups[i],
      beat = Math.floor(first.t + 0.001);
    const run = [first];
    i++;
    while (i < groups.length && Math.floor(groups[i].t + 0.001) === beat && groups[i].length < 1)
      run.push(groups[i++]);
    const ys = run.flatMap((g) => g.heads.map((h) => h.y));
    const up = Math.min(...ys) + Math.max(...ys) > 36;
    const stem = up ? Math.min(...ys) - 27 : Math.max(...ys) + 27;
    const dx = up ? 4.6 : -4.6,
      dir = up ? 1 : -1;
    if (run.length > 1) {
      const x1 = first.x + dx,
        x2 = run.at(-1).x + dx;
      out += line(x1, stem, x2, stem, 4);
      if (run.length === 3 && Math.abs(first.length - 1 / 3) < 0.001)
        out +=
          '<text stroke="none" font-style="italic" font-size="13" x="' +
          ((x1 + x2) / 2 - 3) +
          '" y="' +
          (stem + (up ? -4 : 14)) +
          '">3</text>';
      for (let j = 0; j < run.length; j++) {
        if (run[j].length > 0.26) continue;
        const x = run[j].x + dx,
          y = stem + dir * 6;
        if (run[j + 1]?.length <= 0.26) out += line(x, y, run[j + 1].x + dx, y, 3.4);
        else if (j === 0 || run[j - 1].length > 0.26) out += line(x, y, x + (j ? -7 : 7), y, 3.4);
      }
    }
    for (const { x, heads, t, length } of run) {
      const end = up ? Math.max(...heads.map((p) => p.y)) : Math.min(...heads.map((p) => p.y));
      out += '<g data-beat="' + (start + t) + '">';
      if (length < 4) out += line(x + dx, end, x + dx, stem, 1.45);
      if (length < 0.99 && run.length === 1)
        out +=
          '<path d="M0 0q13 11 6 20q3 -10 -6 -14Z" transform="translate(' +
          (x + dx) +
          ' ' +
          stem +
          ') scale(1 ' +
          dir +
          ')"/>';
      for (const { y, mark } of heads) {
        for (let j = -9; j >= y; j -= 9) out += line(x - 8, j, x + 8, j);
        for (let j = 45; j <= y; j += 9) out += line(x - 8, j, x + 8, j);
        if (mark)
          out += '<g transform="translate(' + (x - 9.6) + ' ' + y + ')">' + (flats ? flat : sharp) + '</g>';
        out +=
          '<ellipse transform="translate(' +
          x +
          ' ' +
          y +
          ') rotate(-21)" rx="5" ry="3.4"' +
          (length >= 2 ? ' fill="none" stroke-width="2.2"' : '') +
          '/>';
        if (length === 0.75 || length === 1.5 || length === 3)
          out += '<circle cx="' + (x + 8.5) + '" cy="' + (y - 2) + '" r="1.3"/>';
      }
      out += '</g>';
    }
  }
  return out;
}

export function engrave(song, notes) {
  const excerpt = notes.filter(({ beat }) => beat < 4 + 4 * song.meter);
  let out =
    '<svg class="piano-staves" aria-hidden="true" viewBox="0 0 520 224" fill="currentColor" stroke="currentColor">';
  for (let i = 0; i < 2; i++) {
    out += '<g transform="translate(1 ' + (39 + i * 110) + ')">';
    for (let y = 0; y <= 36; y += 9) out += line(0, y, 518, y, 0.92);
    out += line(0, 0, 0, 36) + clef;
    if (!i)
      out +=
        '<text x="32" y="17" font-size="22" stroke="none">' +
        song.meter +
        '<tspan x="32" dy="18">4</tspan></text>';
    for (let j = 0; j < 2; j++) {
      const x = 50 + 234 * j;
      out += measure(excerpt, x, 4 + (2 * i + j) * song.meter, song);
      out += line(x + 234, 0, x + 234, 36, 1.55);
    }
    out += '</g>';
  }
  return out + '</svg>';
}

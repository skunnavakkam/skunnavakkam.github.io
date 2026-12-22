import { paints, badges } from './events/stage.js';
const { min, max, PI } = Math;
const clamp = (x, a, b) => max(a, min(b, x));
const tau = 2 * PI;
// As the band plays the four strings run *up to* the treads on the real
// instrument. Every colour has its own silhouette and matching letter.
export function makeStrings(canvas) {
  const c = canvas.getContext('2d', { alpha: true });
  const mild = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keys = canvas.parentNode.querySelector('.br-keys');
  let w, h, line, step, length, r, ratio, span, bottom;
  function size(view) {
    w = innerWidth;
    h = innerHeight;
    line = view.line;
    span = view.span;
    ratio = min(devicePixelRatio || 1, 1.8);
    const x = Math.round(w * ratio),
      y = Math.round(h * ratio);
    if (canvas.width !== x || canvas.height !== y) {
      canvas.width = x;
      canvas.height = y;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    keys.style.setProperty('--span', span + 'px');
    step = span / 4;
    r = clamp(min(0.21 * step, 0.022 * h), 9.5, 22);
    bottom = keys.getBoundingClientRect().top - 5;
    length = bottom - line;
  }
  function text(s, x, y, font, style = '#fff7dc') {
    c.fillStyle = style;
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.font = font;
    c.fillText(s, x, y);
  }
  function pearl(x, y, radius, shade) {
    c.beginPath();
    c.arc(x, y, radius, 0, tau);
    c.fillStyle = shade;
    c.fill();
  }
  function lane(index) {
    return w / 2 + (index - 1.5) * step;
  }
  function stamp(i, x, y, b, shade, ink, letters = true) {
    c.beginPath();
    if (i === 0) {
      c.moveTo(x, y - 1.18 * b);
      c.lineTo(x + 1.24 * b, y);
      c.lineTo(x, y + b * 1.18);
      c.lineTo(x - 1.24 * b, y);
      c.closePath();
    } else if (i === 1) c.arc(x, y, b, 0, tau);
    else if (i === 2) {
      c.moveTo(x, y - 1.25 * b);
      c.lineTo(x + b * 1.17, y + b * 0.854);
      c.lineTo(x - b * 1.17, y + b * 0.854);
      c.closePath();
    } else c.roundRect(x - b, y - b, 2 * b, 2 * b, b * 0.25);
    c.lineJoin = 'round';
    c.fillStyle = shade;
    c.fill();
    c.lineWidth = 1.72;
    c.strokeStyle = ink;
    c.stroke();
    if (letters && b >= 9.1)
      text(
        badges[i],
        x,
        y + (i === 2 ? 0.211 : 0.049) * b,
        '900 ' + Math.round(b * (i === 2 ? 0.94 : 1.1)) + 'px Nunito',
        '#13262d',
      );
  }
  function clear(view) {
    size(view);
    c.clearRect(0, 0, w, h);
  }
  function placard(s, x, y, width, height, radius = height * 0.45) {
    const box = c.createLinearGradient(0, y - height / 2, 0, y + height / 2);
    box.addColorStop(0, '#173739fa');
    box.addColorStop(1, '#0e242bfb');
    c.fillStyle = box;
    c.beginPath();
    c.roundRect(x - width / 2, y - height / 2, width, height, radius);
    c.fill();
    c.lineWidth = 1.16;
    c.strokeStyle = '#f5d694bc';
    c.stroke();
    if (s) text(s, x, y + 1, '900 ' + clamp(0.451 * height, 13, 19) + 'px Nunito', '#fff1ca');
  }
  function flash(lane, age, positive) {
    const x = w / 2 + (lane - 1.5) * step;
    c.globalAlpha = Math.max(0, 0.985 - 3.8 * age);
    c.lineWidth = 2.8;
    c.strokeStyle = positive ? paints[lane] : '#ffb197';
    c.beginPath();
    c.arc(x, line, r * (1.35 + age * (mild ? 0 : 4.8)), 0, tau);
    c.stroke();
    c.globalAlpha = 1;
  }
  function draw(view, run, position, keys, waiting, pickup = 0) {
    clear(view);
    const { song, seconds, hits, calls, begin } = run;
    const time = position - pickup;
    const travel = clamp(min((seconds / song.div) * 7.96, length / 128), 0.98, 1.91);
    const yAt = (t) => line + ((t - time) * length) / travel;
    const left = w * 0.5 - span * 0.5;
    const bed = c.createLinearGradient(0, line, 0, bottom);
    bed.addColorStop(0, '#0c272cf9');
    bed.addColorStop(0.25, '#0e2730e7');
    bed.addColorStop(1, '#0a1821d2');
    c.fillStyle = bed;
    c.beginPath();
    c.roundRect(left - 4, line - 6, span + 8, length + 13, 9);
    c.fill();
    c.lineWidth = 1.1;
    c.strokeStyle = '#f1cb814d';
    c.stroke();
    for (let i = 0; i < 4; i++) {
      const x = lane(i, line);
      if (keys[i].held || keys[i].age < 0.13) {
        c.fillStyle = paints[i] + '33';
        c.fillRect(x - step * 0.49, line, step * 0.98, length);
      }
      c.fillStyle = '#bdd5d32d';
      c.fillRect(x - 0.66, line, 1.32, length);
      for (const edge of [-1, 1]) {
        c.fillStyle = '#ffffdb17';
        c.fillRect(x + edge * step * 0.5, line, 0.78, length);
      }
    }
    // Place the actual downbeats on the strings. The seven-eighths tune
    // changes the side on which the last pulse falls.
    const first = Math.floor((time / seconds - 4) / song.beats);
    for (let bar = first; bar < first + 4; bar++) {
      const start = 4 + bar * song.beats;
      for (let j = 0; j < song.beats; j++) {
        const y = yAt((start + j) * seconds);
        if (y < line || y > bottom) continue;
        c.fillStyle = j ? '#d9f0f02a' : '#ffe3a76d';
        c.fillRect(left, y, span, j ? 0.85 : 1.57);
        if (!j) for (const x of [left - 3, left + span + 3]) pearl(x, y, 2.52, '#d8aa67');
      }
    }
    c.fillStyle = '#ffdda2';
    c.fillRect(left - 3, line - 1.5, span + 6, 3);
    for (let i = 0; i < 4; i++) {
      const x = lane(i, line),
        key = keys[i];
      pearl(x, line, r * 1.33, '#0c1f25');
      stamp(i, x, line, r * 0.96, key.held || key.age < 0.114 ? paints[i] : '#0c1f25', paints[i], false);
      if (key.age < 0.289) flash(i, key.age, key.just);
    }
    c.save();
    c.beginPath();
    c.rect(left - 4, line - 1.4 * r, span + 8, length + 2 * r);
    c.clip();
    function drawNote(n, guest) {
      const y = yAt(n.time),
        x = lane(n.lane, y),
        i = n.lane;
      if (y > bottom + r || yAt(n.time + n.length) < line - 1.38 * r) return;
      const alpha = clamp((bottom + r - y) / (r * 2), 0, 1);
      c.globalAlpha = alpha;
      if (n.length) {
        const tail = yAt(n.time + n.length);
        const y0 = max(y, line),
          y1 = min(tail, bottom + r);
        if (y1 > y0) {
          c.globalAlpha = alpha * (n.clipped ? 0.213 : n.played ? 0.99 : 0.67);
          c.fillStyle = paints[i];
          c.beginPath();
          c.roundRect(x - r * 0.37, y0, r * 0.74, y1 - y0, r * 0.36);
          c.fill();
          c.fillStyle = '#fff3de';
          c.fillRect(x - 0.83, y0, 1.66, y1 - y0);
          if (tail < bottom) pearl(x, tail, 0.37 * r, paints[i]);
        }
        if (n.played) return;
      }
      if (n.played) return;
      if (guest) {
        c.globalAlpha = alpha * 0.775;
        stamp(i, x, y, r * 0.865, '#193437', paints[i], false);
        pearl(x, y, 2.1, '#fff9e8');
      } else {
        c.globalAlpha = alpha * clamp(1 - (line - y) / (1.42 * r), 0, 1);
        c.shadowColor = '#091115ea';
        c.shadowBlur = 4;
        c.shadowOffsetY = 1.3;
        stamp(i, x, y, r, paints[i], '#fff2d2');
        c.shadowBlur = 0;
        c.shadowOffsetY = 0;
      }
    }
    for (const n of calls) drawNote(n, true);
    for (const n of hits) {
      if (!pickup || n.played || n.time >= position - run.tolerance) drawNote(n, false);
    }
    c.restore();
    c.globalAlpha = 1;
    // A missed note used to vanish exactly like a successful strike.
    // Leave a brief broken mark beyond the brass, clear of incoming notes.
    if (!pickup)
      for (const n of hits) {
        if (n.played) continue;
        const age = time - n.time - run.tolerance;
        if (age < 0 || age > 0.265) continue;
        const x = lane(n.lane),
          y = line - r * 2.16 - (mild ? 0 : age * 38),
          b = r * 0.38;
        c.globalAlpha = clamp(1.5 - 5.68 * age, 0, 1);
        pearl(x, y, r * 0.84, '#381a23');
        c.strokeStyle = '#ffbca7';
        c.lineWidth = 2.1;
        c.beginPath();
        c.moveTo(x - b, y - b);
        c.lineTo(x + b, y + b);
        c.moveTo(x + b, y - b);
        c.lineTo(x - b, y + b);
        c.stroke();
        c.globalAlpha = 1;
      }
    const dy = time < begin ? (begin - time) / seconds : pickup / seconds;
    // The incoming first note must stay visible through all four taps.
    if (!waiting && dy > 0.195) {
      const which = clamp(4 - Math.ceil(dy), 0, 3);
      const caption = canvas.parentNode.querySelector('.br-heading').getBoundingClientRect();
      const y = min(line - 32, caption.bottom + 23),
        x = caption.left + 52;
      c.globalAlpha = clamp((dy - 0.208) * 2.41, 0, 1);
      placard('', x, y, 104, 27);
      for (let j = 0; j < 4; j++)
        pearl(x + (j - 1.5) * 23, y, j === which ? 6.47 : 4.3, j <= which ? '#ffd77d' : '#7a897a');
      c.globalAlpha = 1;
    }
  }
  function compose(view, spec, pending, played) {
    clear(view);
    const { length: slots } = spec;
    const y = clamp(line + Math.min((bottom - line) * 0.52, 49), line + 24, bottom - 23);
    const n = slots || 8,
      ww = Math.min(step * 0.616, (w - (w >= 480 && h <= 480 ? 222 : 44)) / n, 52);
    placard('', w * 0.5, y, n * ww + 21, clamp(ww + 0.7, 32, 48));
    for (let i = 0; i < n; i++) {
      const x = w * 0.5 + ww * (i - (n - 1) * 0.5);
      const current = played === i;
      if (current) pearl(x, y, Math.min(19, ww * 0.508), '#ffffe482');
      const index = +pending[i];
      if (Number.isInteger(index) && index < 4)
        stamp(index, x, y, clamp(ww * 0.346, 7, 14.2), paints[index], current ? '#fff7d7' : paints[index]);
      else pearl(x, y + 2, i === pending.length ? 4.7 : 3.15, i === pending.length ? '#ffd98b' : '#798f86');
    }
  }
  function round(view, lineData, beat) {
    clear(view);
    const ww = Math.min(step * 0.669, (w - (w >= 480 && innerHeight <= 480 ? 222 : 42)) / 8, 48);
    const h = clamp((bottom - line - 18) / 2, 20, 42);
    const top = (bottom + line) * 0.5 - h * 0.5;
    placard('', w * 0.5, (bottom + line) * 0.5, ww * 8 + 15, 2 * h + 13, 13);
    for (let i = 0; i < 16; i++) {
      const x = w * 0.5 + ww * ((i % 8) - 3.5),
        y = top + (i >> 3) * h;
      if (i === beat) {
        c.fillStyle = '#ffe19c43';
        c.strokeStyle = '#ffde86';
        c.lineWidth = 1.25;
        c.beginPath();
        c.roundRect(x - ww * 0.466, y - h * 0.47, ww * 0.932, h * 0.939, 6);
        c.fill();
        c.stroke();
      }
      const j = +lineData[i];
      if (Number.isInteger(j)) stamp(j, x, y, clamp(min(ww, h) * 0.338, 6, 14.2), paints[j], paints[j]);
      else pearl(x, y, i % 2 === 0 ? 3.27 : 1.75, i === beat ? '#ffdf96' : i % 2 === 0 ? '#a2c5bb' : '#729596');
    }
  }
  return { draw, compose, round };
}

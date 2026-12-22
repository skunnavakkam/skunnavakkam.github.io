import { pianoKeys } from '../instruments.js';
import { canvasTex } from '../engine.js';
import { perform, playPaw, warmPiano } from './piano-audio.js';
import { createSongbook } from './songbook.js';
import { songs, chart, goal } from './songs.js';
import {
  $,
  T,
  stage,
  actor,
  laneIndex,
  codes,
  badges,
  paints,
  PI,
  sin,
  damp,
  clamp,
  smoothstep,
  max,
  min,
} from './stage.js';

export const rhythm = {
  id: 'rhythm',
  title: 'Paw & Ivory',
  location: 'Aumann Hall',
  anchor: [1.08, 0.48, 12.435],
  radius: 1.026,
  prompt: 'Try the keys',
  form: 'cat',
  create: createRhythm,
};
const clocks = [0.136, 0.108];
export function grade(seconds, expert) {
  const diff = Math.abs(seconds);
  return diff <= (expert ? 0.049 : 0.068)
    ? 1
    : diff <= (expert ? 0.079 : 0.104)
      ? 0.8
      : diff <= clocks[+expert]
        ? 0.45
        : 0;
}
function createRhythm() {
  const a = stage([1.16, 0.034, 12.435, PI / 2], [0.027, 1.367, 0.433], [0, 0.895, -0.319], 1.26, 51);
  const g = a.group;
  const cat = actor(g);
  const pose = pianoKeys.map(({ x }, i) => {
    const map = canvasTex(128, 128, (ctx) => {
      ctx.fillStyle = paints[i];
      ctx.beginPath();
      ctx.roundRect(4, 4, 120, 120, 25);
      ctx.fill();
      ctx.fillStyle = '#12232a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 90px Nunito, sans-serif';
      ctx.fillText(badges[i], 64, 70);
    });
    const label = new T.Mesh(
      new T.PlaneGeometry(0.073, 0.073),
      new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
    );
    label.position.set(x, 0.647, -0.18);
    label.rotation.x = -0.49;
    g.add(label);
    return { x, label, age: 1, press: 0, lift: 0, z: 0 };
  });
  const ray = new T.Raycaster(),
    tapAt = new T.Vector2();
  function frame() {
    const w = innerWidth,
      h = innerHeight,
      stacked = w / h < 0.78;
    a.camera.zoom = stacked ? min(1, (0.52 * h) / w) : min(1, max(1.26, w / h) / 1.72);
    // Shift the optical centre to leave the entire keyboard clear of the score.
    a.camera.setViewOffset(w, h, stacked ? 0 : -0.213 * w, stacked ? 0.215 * h : 0, w, h);
    a.frame();
  }
  const board = $('notes'),
    pen = board.getContext('2d');
  let song, notes, track, expert, score, combo, longest, perfect, miss, done;
  let beatTime, judge, flash, errors, record, threshold, processed, hits;
  warmPiano();
  const book = createSongbook(
    (index) => {
      song = songs[index];
    },
    (code) => press(code),
  );
  let catX = 0,
    gaze = 0;
  function playKeys(dt) {
    let shift = 0,
      pressure = 0;
    pose.forEach((paw, i) => {
      const { ivory, pivot } = pianoKeys[i];
      const t = (paw.age += dt);
      const press = (paw.press = smoothstep(t, 0, 0.046) * (1 - smoothstep(t, 0.096, 0.197)));
      paw.lift = 0.021 * sin(PI * clamp(t / 0.046, 0, 1)) + 0.045 * sin(PI * clamp((t - 0.113) / 0.187, 0, 1));
      pivot.rotation.x = 0.074 * press;
      ivory.emissive.set(paints[i]);
      ivory.emissiveIntensity = 0.095 + 1.5 * press;
      paw.label.scale.setScalar(1 + 0.15 * press);
      paw.label.material.opacity = 0.758 + 0.242 * press;
      const weight = 1 - smoothstep(t, 0.112, 0.437);
      pressure += weight;
      shift += (i - 1.5) * weight;
    });
    shift /= max(1, pressure);
    catX = damp(catX, 0.037 * shift, 18, dt);
    gaze = damp(gaze, -0.56 + 0.36 * shift, 12, dt);
    for (const paw of pose) {
      const contact = 1 - smoothstep(paw.age, 0.136, 0.29);
      const home = paw.x * 0.64 + Math.sign(paw.x) * 0.047;
      paw.z = home + (paw.x - home) * contact - catX - 0.009;
    }
    cat.set(catX, 0.747, -0.302, PI / 2, dt, 0, 0, 0.747, gaze, false, pose);
  }
  function begin() {
    track?.stop();
    expert = song.level >= 7;
    threshold = goal(song);
    track = perform(song);
    board.hidden = false;
    notes = chart(song);
    score = combo = longest = perfect = miss = errors = processed = hits = 0;
    beatTime = 0;
    judge = null;
    flash = [0, 0, 0, 0];
    done = false;
    record = {};
    catX = gaze = 0;
    for (const paw of pose) paw.age = 1;
    playKeys(0);
  }
  function adjudicate(word, lane, t, amount, delta = 0) {
    if (word !== 'Off beat') hits++;
    if (amount > 0) {
      score += amount;
      longest = max(++combo, longest);
      if (amount === 1) perfect++;
      flash[lane] = 1;
    } else {
      if (word === 'Miss') miss++;
      else errors++;
      combo = 0;
      flash[lane] = -0.68;
    }
    judge = { word, t, lane, amount, delta };
  }
  function press(code, api, latency = 0) {
    const lane = laneIndex(code);
    if (lane < 0) return;
    if (book.visible) {
      pose[lane].age = 0;
      playPaw(lane, song.pitches?.[0][lane] ?? [60, 64, 67, 72][lane], 0.72);
      return;
    }
    if (done || !track) return;
    const pickup = track.pickup || 0;
    const now = track.time() - pickup - latency;
    // Only a real press can play a key. Judgement also runs for missed
    // notes and must never cause movement, including during count-in.
    pose[lane].age = 0;
    // A sixteenth run can change harmony at a bar line. Match the
    // intended note before sounding it, even on an early/late press.
    let note,
      closest = clocks[+expert];
    const window = clocks[+expert];
    if (pickup > window) return;
    for (let i = processed; i < notes.length; i++) {
      const n = notes[i];
      if (n.time > now + window) break;
      const diff = Math.abs(n.time - now);
      if (!n.played && n.lane === lane && diff <= closest) {
        note = n;
        closest = diff;
      }
    }
    const bar = clamp(Math.floor(((now * song.bpm) / 60 - 4) / song.meter), 0, (song.pitches?.length ?? 1) - 1);
    const pitch = note?.pitch ?? song.pitches?.[bar][lane] ?? [60, 64, 67, 72][lane];
    playPaw(lane, pitch, ((note?.length || 0.25) * 60) / song.bpm);
    if (now < notes[0].time - 0.28) {
      flash[lane] = 0.42;
      return;
    }
    if (!note) {
      if (now - (record[lane] ?? -1) > 0.095) adjudicate('Off beat', lane, now, 0);
    } else {
      const d = now - note.time,
        value = grade(d, expert);
      note.played = true;
      adjudicate(value === 1 ? 'Perfect' : value === 0.8 ? 'Good' : d > 0 ? 'Late' : 'Early', lane, now, value, d);
    }
    record[lane] = now;
  }
  function stop() {
    track?.stop();
    track = null;
    book.close();
    board.hidden = true;
    for (const { ivory, pivot } of pianoKeys) {
      ivory.emissiveIntensity = 0;
      pivot.rotation.x = 0;
    }
  }
  function draw(t) {
    const w = board.clientWidth,
      h = board.clientHeight;
    const dpi = min(devicePixelRatio, 2),
      width = Math.round(w * dpi),
      height = Math.round(h * dpi);
    if (board.width !== width || board.height !== height) {
      board.width = width;
      board.height = height;
    }
    const c = pen;
    c.setTransform(dpi, 0, 0, dpi, 0, 0);
    c.clearRect(0, 0, w, h);
    const line = h * 0.815,
      lane = w * 0.233,
      lead = song.level >= 10 ? 1.14 : expert ? 1.35 : 1.87,
      beat = 60 / song.bpm;
    const taper = (y) => 0.77 + 0.23 * clamp(y / line, 0, 1);
    const pos = (i, y) => w * 0.5 + (i - 2) * lane * taper(y);
    // Keep the count-in and judgement above the incoming notes. Reserve
    // the same strip for all tempos so a chord is never hidden under text.
    const readout = min(50, h * 0.127);
    const top = readout + min(14, h * 0.032);
    const yAt = (seconds) => line - ((line - top) * (seconds - t)) / lead;
    function ribbon(i, j) {
      c.beginPath();
      c.moveTo(pos(i, 0), 0);
      c.lineTo(pos(i, h), h);
      c.lineTo(pos(j, h), h);
      c.lineTo(pos(j, 0), 0);
      c.closePath();
    }
    function text(s, x, y, px, ink, font = 'Nunito', weight = '900') {
      c.fillStyle = ink;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = weight + ' ' + px + 'px ' + font;
      c.fillText(s, x, y);
    }
    function pill(x, y, w, h, color, edge) {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(x - w / 2, y - h / 2, w, h, h * 0.39);
      c.fill();
      if (edge) {
        c.lineWidth = 1.4;
        c.strokeStyle = edge;
        c.stroke();
      }
    }
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#101b2200');
    bg.addColorStop(0.13, '#0b171fb9');
    bg.addColorStop(0.8, '#0c1b24f0');
    bg.addColorStop(1, '#111d24c2');
    ribbon(-0.052, 4.052);
    c.fillStyle = bg;
    c.fill();
    for (let i = 0; i <= 4; i++) {
      c.beginPath();
      c.moveTo(pos(i, 0), 1);
      c.lineTo(pos(i, h), h);
      c.strokeStyle = i % 4 === 0 ? '#d2ad6b' : '#c7d5da44';
      c.lineWidth = i % 4 === 0 ? 2 : 1;
      c.stroke();
      if (i < 4 && Math.abs(flash[i]) > 0.01) {
        ribbon(i, i + 1);
        c.globalAlpha = Math.abs(flash[i]) * 0.27;
        c.fillStyle = flash[i] > 0 ? paints[i] : '#fc725e';
        c.fill();
        c.globalAlpha = 1;
      }
    }
    for (let i = Math.floor(t / beat); i < Math.ceil((t + lead) / beat); i++) {
      const y = yAt(i * beat);
      if (y < 0 || y > line) continue;
      const downbeat = (i - 4) % song.meter === 0;
      c.fillStyle = !downbeat ? '#d0e2ef40' : '#ffe7ac92';
      c.fillRect(pos(0, y), y, 4 * lane * taper(y), !downbeat ? 0.93 : 2);
    }
    // The rail breathes on the audible pulse. A wider accent marks beat
    // one even if the player is listening through a gap in the melody.
    const tick = Math.max(0, t / beat);
    const phase = tick % 1;
    const accent = Math.floor(tick) % song.meter === 0;
    const pulse = Math.exp(-phase * 6.4);
    const reach = 5 + (accent ? 13 : 8) * pulse;
    const weight = 2 + (accent ? 4 : 2.5) * pulse;
    c.shadowColor = '#ffc66e';
    c.shadowBlur = 6 + pulse * 9;
    c.fillStyle = pulse > 0.58 ? '#fff1ba' : '#f9c96d';
    c.fillRect(pos(0, line) - reach, line - weight / 2, lane * 4 + 2 * reach, weight);
    c.shadowBlur = 0;
    for (let i = 0; i < 4; i++) {
      const x = pos(i + 0.5, line);
      pill(x, line, lane * 0.87, min(31, lane * 0.334), '#162f35', paints[i]);
      pill(x, line, lane * 0.72, 2.2, paints[i]);
      const y = line + (h - line) * 0.5;
      pill(x, y, lane * 0.84, min(lane * 0.74, h * 0.118), flash[i] > 0.16 ? paints[i] : '#182c32', paints[i]);
      text(badges[i], x, y + 2, min(lane * 0.34, h * 0.059), flash[i] > 0.16 ? '#17262b' : paints[i]);
    }
    for (let i = processed; i < notes.length; i++) {
      const n = notes[i];
      if (n.time > t + lead) break;
      const y = yAt(n.time);
      if (y < 0 || n.played || y > h) continue;
      const x = pos(n.lane + 0.5, y),
        ww = lane * 0.829 * taper(y);
      const hh = min(lane * 0.282, h * 0.046) * taper(y);
      c.globalAlpha = clamp((y - top) / (h * 0.048), 0, 1);
      pill(x, y + 4, ww, hh, '#080e19');
      pill(x, y, ww, hh, paints[n.lane], '#ffefd5');
      pill(x, y - hh * 0.19, ww * 0.79, hh * 0.19, '#ffffff8c');
      c.globalAlpha = 1;
    }
    const pickup = track.pickup || 0;
    const count = pickup > 0.04 ? Math.ceil(pickup / beat) : t < beat * 3.94 ? 1 + Math.floor(tick) : 0;
    const age = judge ? t - judge.t : Infinity;
    const y = readout * 0.54;
    if (count) {
      const size = min(readout * 0.83, w * 0.127);
      if (pickup > 0.04) {
        pill(w / 2, y, Math.min(135, w * 0.56), readout * 0.87, '#16262ef0', '#c49a58');
        text('Resume  ' + count, w / 2, y + 1, min(22, readout * 0.56), '#ffde8f');
      } else {
        for (let i = 1; i <= 4; i++) {
          const x = w / 2 + (i - 2.5) * size * 1.25;
          const live = i === count;
          pill(x, y, size, size, live ? '#ffdf95' : '#112125ed', live ? '#fff3c4' : '#c4a06490');
          text(String(i), x, y + 1, size * 0.66, live ? '#192b2f' : '#ecdfc1');
        }
      }
    } else if (judge && age >= 0 && age < 0.495) {
      c.globalAlpha = clamp(1.65 - age * 3.33, 0, 1);
      const ink = judge.amount === 1 ? '#ffe199' : judge.amount ? '#d3fff5' : '#ffae9a';
      const label = judge.word + (combo > 1 ? '  ×' + combo : '');
      const size = min(29, lane * 0.4, readout * 0.66);
      pill(w / 2, y, min(w * 0.65, size * 7.3), readout * 0.92, '#11272cf2');
      text(label, w / 2, y + 1, size, ink, 'Alegreya', 'italic 700');
      c.globalAlpha = 1;
    }
  }
  function tick(dt, api) {
    const t = track.time(),
      beat = 60 / song.bpm;
    while (processed < notes.length) {
      const n = notes[processed];
      if (!n.played && t - n.time <= clocks[+expert] + 0.077) break;
      if (!n.played) {
        n.played = true;
        adjudicate('Miss', n.lane, t, 0);
      }
      processed++;
    }
    for (let i = 0; i < 4; i++) {
      flash[i] *= Math.exp(-dt * 9.5);
    }
    beatTime = t;
    playKeys(dt);
    const pct = Math.round((max(0, score - errors * 0.41) / max(1, hits)) * 1000) / 10;
    api.score(
      hits ? pct + '%' : '—',
      'Accuracy',
      combo + ' streak',
      threshold + '% needed',
      Math.min(1, t / (song.beats * beat)),
    );
    draw(t - (track.pickup || 0));
    if (!done && t >= song.beats * beat + 0.81) {
      done = true;
      book.record(pct);
      stop();
      api.finish(pct, pct >= threshold, perfect + ' perfect · ' + longest + ' best streak · ' + miss + ' missed');
    }
  }
  return {
    ...a,
    frame,
    book,
    get title() {
      return song.title;
    },
    browse(dt) {
      book.tick();
      playKeys(dt);
    },
    setController(pad) {
      book.setController(pad);
    },
    begin,
    tick,
    press,
    stop,
    pause() {
      track?.pause();
    },
    resume() {
      track?.resume(120 / song.bpm);
    },
    tap(event, api, latency) {
      const r = board.getBoundingClientRect();
      const x = event.clientX,
        y = event.clientY;
      if (x >= r.left && x < r.right && y >= r.top && y <= r.bottom) {
        const taper = 0.77 + 0.23 * min(1, (y - r.top) / (0.815 * r.height));
        const lane = clamp(Math.floor(2 + (x - r.left - r.width * 0.5) / (0.233 * r.width * taper)), 0, 3);
        press(codes[lane], api, latency);
      } else {
        ray.setFromCamera(tapAt.set((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight), a.camera);
        const hit = ray.intersectObjects(
          pose.map((p) => p.label),
          false,
        )[0];
        if (hit) return press(codes[pose.findIndex((p) => p.label === hit.object)], api, latency);
        const point = ray.ray.intersectPlane(new T.Plane(new T.Vector3(1, 0, 0), -0.89), new T.Vector3());
        if (!point) return;
        g.worldToLocal(point);
        if (point.y < 0.54 || point.y > 0.91 || Math.abs(point.x) > 0.29) return;
        const paw = pose.reduce((a, b) => (Math.abs(a.x - point.x) < Math.abs(b.x - point.x) ? a : b));
        press(codes[pose.indexOf(paw)], api, latency);
      }
    },
    get status() {
      return { presses: pose.map((p) => p.press), shift: catX, sheet: book.selection, title: song.title };
    },
    get elapsed() {
      return track?.time() ?? beatTime;
    },
  };
}

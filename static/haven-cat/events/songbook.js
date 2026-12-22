import { storage } from '../play-mode.js';
import { sfx } from '../engine.js';
import { prepareMusic, mute, quiet, level, setLevel } from '../sound.js';
import { chart, songs, bookOrder, goal } from './songs.js';
import { perform } from './piano-audio.js';
import { engrave } from './engrave.js';

const key = 'haven-cat.piano.v1';
const tiers = ['Gentle', 'Easy', 'Intermediate', 'Advanced', 'Expert', 'Virtuoso'];
const pageMotion = matchMedia('(prefers-reduced-motion: reduce)');
const folio = (n) => String(n).padStart(2, '0');
const icon = (path) => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">' + path + '</svg>';
const listen = icon('<path d="M10 5v11a4.6 3.3 -12 1 0 2 3V9l8-2v7a4.6 3.3 -12 1 0 2 3V2z"/>');
const arrow = icon(
  '<path d="M4 12h15m-6-7 7 7-7 7" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/>',
);
const mark =
  '<svg aria-hidden="true" class="piano-mark" viewBox="0 0 144 38" fill="currentColor">' +
  '<path d="M0 27h50l5-3 4 3-4 3-5-2H0m144-1H94l-5-3-4 3 4 3 5-2h50"/>' +
  '<path d="M67 13 66 4l5 4 6-1 4-5-1 11q4 4-2 9l2 8h2v2H63q-6 0-7-7c0-9 8-10 7-5-5-1-6 8-1 8q-2-8 5-12z"/>' +
  '<path d="m93 3 1.1 4.9L99 9l-4.9 1.1L93 15l-1.1-4.9L87 9l4.9-1.1z"/></svg>';

function history() {
  try {
    const saved = JSON.parse(storage.getItem(key));
    if (saved?.best && typeof saved.best === 'object') return saved;
  } catch {}
  return { best: {} };
}

export function createSongbook(select, tryKey) {
  const entry = document.getElementById('events');
  const root = document.createElement('section');
  root.id = 'piano-book';
  root.hidden = true;
  root.setAttribute('aria-label', 'Sheet music');
  root.innerHTML = `
    <button type="button" class="piano-leave">Step away <kbd>Esc</kbd></button>
    <div class="piano-folio">
      <div class="piano-stack">
        <div class="piano-print" aria-live="polite" aria-atomic="true"></div>
        <button type="button" class="piano-prev" aria-label="Previous sheet" title="Previous sheet (←)">${arrow}</button>
        <button type="button" class="piano-next" aria-label="Next sheet" title="Next sheet (→)">${arrow}</button>
      </div>
      <div class="piano-actions">
        <button type="button" class="piano-listen" aria-pressed="false" title="Listen to the opening (P)">${listen}<span>Listen</span></button>
        <button type="button" class="piano-play">Play <kbd>E</kbd></button>
      </div>
    </div>`;
  entry.append(root);
  const el = (name) => root.querySelector('.piano-' + name);
  const paper = el('print'),
    stack = el('stack'),
    preview = el('listen'),
    label = preview.querySelector('span');
  let page, song, notes, player, callbacks, touch, turn, old, marked, printed, saved;
  function save() {
    try {
      storage.setItem(key, JSON.stringify(saved));
    } catch {}
  }
  function record(score) {
    const id = song.id || song.audio;
    saved.best[id] = Math.max(score, +saved.best[id] || 0);
    save();
  }
  function stopMusic() {
    player?.stop();
    player = null;
    marked?.classList.remove('sounding');
    marked = null;
    preview.setAttribute('aria-pressed', 'false');
    const silent = quiet() || level('music') === 0;
    label.textContent = silent ? 'Unmute' : 'Listen';
    preview.title = silent ? 'Turn on music and listen (P)' : 'Listen to the opening (P)';
  }
  function toggleMusic() {
    if (player) return stopMusic();
    if (quiet()) mute(false);
    if (level('music') === 0) setLevel('music', 80);
    player = perform(song, notes);
    preview.title = 'Stop listening (P)';
    preview.setAttribute('aria-pressed', 'true');
    label.textContent = 'Stop';
  }
  function tick() {
    if (!player) return;
    const t = player.time();
    if (t >= player.duration) return stopMusic();
    const beat = 4 + (t * song.bpm) / 60;
    const next = printed.findLast((g) => Number(g.dataset.beat) <= beat);
    if (next !== marked) {
      marked?.classList.remove('sounding');
      next?.classList.add('sounding');
      marked = next;
    }
  }
  function settle() {
    turn?.cancel();
    old?.remove();
    old = turn = null;
  }
  let warmup;
  function show(direction = 0) {
    stopMusic();
    settle();
    if (direction) {
      sfx.page();
      if (!pageMotion.matches) {
        old = paper.cloneNode(true);
        old.setAttribute('aria-hidden', 'true');
        old.removeAttribute('aria-live');
        paper.after(old);
        const flat = { transform: 'rotateY(0deg)', filter: 'brightness(1)' };
        const lifted = { transform: 'rotateY(-94deg) skewY(3deg)', filter: 'brightness(.63)' };
        if (direction < 0) old.after(paper);
        turn = (direction > 0 ? old : paper).animate(direction > 0 ? [flat, lifted] : [lifted, flat], {
          duration: 335,
          easing: 'cubic-bezier(.28,.64,.25,1)',
        });
        turn.onfinish = settle;
      }
    }
    const index = bookOrder[page];
    song = songs[index];
    // Let a fast stack of page turns settle before fetching a full track.
    clearTimeout(warmup);
    warmup = setTimeout(() => {
      prepareMusic(song.audio);
    }, 270);
    select(index);
    notes = chart(song);
    const seconds = Math.round((song.beats * 60) / song.bpm + 0.81);
    const best = saved.best[song.id || song.audio];
    const bestText = Number.isFinite(best) ? 'Best ' + best + '%' : '';
    const bet = callbacks.bet ? 'Bet ' + callbacks.bet + '%' : '';
    const target = bet || goal(song) + '% to clear';
    paper.innerHTML = `
      <div class="piano-page">Sheet ${folio(page + 1)} <i>/</i> ${folio(songs.length)}</div>
      ${mark}
      <div class="piano-title">${song.title}</div>
      <div class="piano-by">${song.style}</div>
      <div class="piano-tempo">
        <span>${icon('<path d="M16 1h2v16a6.6 4.8 -22 1 1 -2 -4z"/>')} = ${song.bpm}</span>
        <span class="piano-best">${bestText}</span>
        <span>${notes.length} notes &nbsp;·&nbsp; ${Math.floor(seconds / 60)}:${folio(seconds % 60)}</span>
      </div>
      ${engrave(song, notes)}
      <div class="piano-grade">
        <span>${tiers[Math.floor(page / 2)]}</span>
        <span class="piano-rating" aria-label="Difficulty ${song.level} out of ${songs.length}">
          ${bookOrder.map((_, i) => '<i class="' + (i <= page ? 'ink' : '') + '"></i>').join('')}
        </span>
        <span>${target}</span>
      </div>`;
    printed = Array.from(paper.querySelectorAll('[data-beat]'));
  }
  function flip(step) {
    page = (page + step + songs.length) % songs.length;
    show(Math.sign(step));
    saved.last = song.id || song.audio;
    save();
  }
  function start() {
    saved.last = song.id || song.audio;
    save();
    callbacks.start();
  }
  function open(config, index) {
    callbacks = config;
    saved = history();
    const last = songs.findIndex((s) => (s.audio || s.id) === saved.last);
    page = bookOrder.indexOf(index ?? (last >= 0 ? last : config.initial));
    root.hidden = false;
    show();
    entry.focus({ preventScroll: true });
  }
  function close() {
    clearTimeout(warmup);
    stopMusic();
    settle();
    root.hidden = true;
    touch = null;
  }
  function press(code) {
    if (['ArrowLeft', 'PageUp'].includes(code)) flip(-1);
    else if (['ArrowRight', 'PageDown'].includes(code)) flip(1);
    else if (code === 'Home' && page) flip(-page);
    else if (code === 'End' && page < songs.length - 1) flip(songs.length - 1 - page);
    else if (['Enter', 'Space', 'KeyE', 'Pause'].includes(code)) start();
    else if (['KeyP', 'KeyX'].includes(code)) toggleMusic();
    else if (['Back', 'Escape'].includes(code)) callbacks.exit();
    else tryKey(code);
  }
  el('prev').onclick = () => flip(-1);
  el('next').onclick = () => flip(1);
  el('play').onclick = start;
  el('leave').onclick = () => callbacks.exit();
  preview.onclick = toggleMusic;
  stack.onpointerdown = (e) => {
    if (!e.isPrimary || e.target.closest('button')) return;
    stack.setPointerCapture(e.pointerId);
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  stack.onpointercancel = () => {
    touch = null;
  };
  stack.onpointerup = (e) => {
    if (touch?.id !== e.pointerId) return;
    const dx = e.clientX - touch.x,
      dy = e.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > Math.max(25, Math.abs(dy))) flip(dx < 0 ? 1 : -1);
    else if (Math.hypot(dx, dy) < 10) {
      const r = stack.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width;
      if (x < 0.2 || x > 0.8) flip(x < 0.2 ? -1 : 1);
    }
  };
  return {
    open,
    close,
    press,
    tick,
    record,
    stopMusic,
    get visible() {
      return !root.hidden;
    },
    get selection() {
      return bookOrder[page];
    },
    setController(pad) {
      el('play').querySelector('kbd').textContent = pad ? 'A' : 'E';
      el('leave').querySelector('kbd').textContent = pad ? 'B' : 'Esc';
    },
  };
}

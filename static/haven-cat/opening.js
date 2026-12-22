import { beginFile, titleFiles, story, checkpoint, restore } from './story.js';
import { audio, titleAudio, quiet, mute, level, setLevel, sfx } from './sound.js';
import { toggleJournal, closeJournal, paused } from './hud.js';
import { titleScene } from './title-scene.js';
import { songs, chart } from './events/songs.js';
import { perform } from './events/piano-audio.js';

const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function titleMenu(enter, suspend) {
  const screen = $('titleScreen'),
    list = $('titleList');
  const options = () => [...list.querySelectorAll(':scope > :not([hidden])')];
  const music = $('themeMusic');
  let active = false,
    selection,
    theatre,
    theme,
    held = [],
    elapsed = 0,
    files;
  let redraw = false;
  const invalidate = () => {
    redraw = true;
  };
  addEventListener('resize', invalidate);
  $('view').addEventListener('webglcontextrestored', invalidate);
  reduced.addEventListener('change', invalidate);
  const journal = $('journal');
  const controls = $('close');
  for (let i = 0; i < 18; i++) {
    const speck = document.createElement('i');
    speck.style.cssText =
      'left:' +
      ((i * 41 + 7) % 99) +
      '%;top:' +
      ((i * 27 + 32) % 79) +
      '%;--speed:' +
      (6 + ((i * 7) % 9)) +
      's;--offset:-' +
      i * 1.71 +
      's';
    screen.querySelector('.fireflies').append(speck);
  }
  screen.addEventListener('pointermove', (event) => {
    if (!reduced.matches && event.pointerType === 'mouse') theatre?.glance(event.clientX / innerWidth);
  });
  screen.addEventListener('click', (event) => {
    if (event.target.closest('button,a')) return;
    theatre?.greet(event.clientX / innerWidth, event.clientY / innerHeight, !reduced.matches);
  });
  const stopMusic = () => {
    theme?.stop();
    theme = null;
    music.setAttribute('aria-pressed', 'false');
    music.setAttribute('aria-label', 'Play Night Bus');
    music.title = 'Play Night Bus (M)';
  };
  function hear() {
    if (theme) return stopMusic();
    if (!audio()) return;
    if (quiet()) mute(false);
    if (!level('music')) setLevel('music', 80);
    const tune = songs.find((s) => s.audio === 'nightbus');
    theme = perform(tune, chart(tune), true);
    music.setAttribute('aria-pressed', 'true');
    music.setAttribute('aria-label', 'Stop Night Bus');
    music.title = 'Stop Night Bus (M)';
  }
  music.onclick = hear;

  function mark(item, focus = false) {
    if (!item || item.hidden) return;
    if (item !== selection) {
      selection?.classList.remove('chosen');
      selection = item;
      selection.classList.add('chosen');
    }
    if (focus) item.focus({ preventScroll: true });
  }
  function move(dir) {
    const all = options();
    mark(all[(all.indexOf(selection) + dir + all.length) % all.length], true);
    sfx.move();
  }
  function refresh() {
    files = titleFiles();
    const { last, free } = files;
    $('continueGame').hidden = !last;
    $('continueInfo').textContent = last ? ['File ' + (last.slot + 1), last.name || last.title].join(' · ') : '';
    $('newGame').querySelector('span').textContent = !last && !free ? 'Play temporarily' : 'New Game';
    $('titleNotice').textContent = story.writing && (last || free) ? '' : 'Temporary · Export to keep your save';
    if (!selection || selection.hidden) mark(options()[0]);
  }
  const filesOpen = () => {
    refresh();
    toggleJournal('files');
  };
  function refocus() {
    invalidate();
    refresh();
    mark(selection, true);
  }

  function show() {
    active = true;
    titleAudio(true);
    document.body.classList.add('at-title');
    $('hud').inert = true;
    $('view').inert = true;
    screen.hidden = false;
    screen.dataset.input = document.body.classList.contains('touch') ? 'touch' : '';
    $('resume').textContent = 'Back';
    controls.title = 'Back to title (Esc)';
    controls.setAttribute('aria-label', 'Back to title');
    $('helpTab').lastChild.textContent = 'Settings';
    controls.blur();
    $('coverCredits').href = document.querySelector('#journal footer a').href;
    selection?.classList.remove('chosen');
    selection = null;
    refocus();
    theatre ??= titleScene();
    theatre.frame(0.66);
    elapsed = 0;
  }
  function begin(slot, empty, restart = false) {
    if (!active) return;
    const current = files.files.find((f) => f.active);
    if (slot === undefined && !files.last && !files.free) restore();
    else if (!beginFile(slot, empty, restart)) {
      if (paused()) closeJournal();
      refresh();
      $('titleNotice').textContent = 'That file changed. Choose a file again.';
      return;
    }
    const same = current?.slot === slot && !restart && !empty;
    active = false;
    if (paused()) closeJournal();
    stopMusic();
    screen.hidden = true;
    $('resume').innerHTML = 'Resume <span>▸</span>';
    $('helpTab').lastChild.textContent = 'Controls';
    controls.setAttribute('aria-label', 'Resume game');
    controls.title = 'Resume game (Esc)';
    $('hud').inert = false;
    $('view').inert = false;
    $('view').focus({ preventScroll: true });
    document.body.classList.remove('at-title');
    titleAudio(false);
    audio();
    sfx.ok();
    enter(same, empty || restart, held);
    if (!reduced.matches)
      $('enterShade').animate([{ opacity: 0.98 }, { opacity: 0 }], { duration: 440, easing: 'ease-out' });
  }
  $('newGame').onclick = () => {
    if (files.last && !files.free) return filesOpen();
    begin(files.free?.slot, true);
  };
  $('continueGame').onclick = () => begin(files.last?.slot, false);
  $('titleFiles').onclick = filesOpen;
  $('titleSettings').onclick = () => toggleJournal('help');
  for (const item of list.children) {
    item.addEventListener('focus', () => mark(item));
    item.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && !paused()) mark(item);
    });
  }
  function mode(type) {
    screen.dataset.input = type;
  }
  screen.addEventListener('pointerdown', (e) => mode(e.pointerType));
  addEventListener(
    'keydown',
    (event) => {
      if (
        !active ||
        paused() ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        document.querySelector('#restoreGraphics')
      )
        return;
      const key = event.code;
      mode('keyboard');
      if (key === 'Tab') return;
      const down = ['ArrowDown', 'KeyS'].includes(key),
        up = ['ArrowUp', 'KeyW'].includes(key);
      const confirm = ['Space', 'Enter', 'NumpadEnter', 'KeyE'].includes(key);
      if (!down && !up && !confirm && !['Home', 'End', 'KeyP', 'KeyM'].includes(key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.repeat) return;
      audio();
      if (down || up) move(down ? 1 : -1);
      else if (key === 'Home' || key === 'End') mark(options().at(key === 'Home' ? 0 : -1), true);
      else if (key === 'KeyP') filesOpen();
      else if (key === 'KeyM' || document.activeElement === music) hear();
      else selection?.click();
    },
    true,
  );
  addEventListener('storage', () => {
    if (active && !paused()) refresh();
  });
  function controller() {
    let pad;
    try {
      pad = navigator.getGamepads?.()?.find((p) => p?.connected);
    } catch {}
    if (!pad) {
      held = [];
      return;
    }
    const next = pad.buttons.map((b) => b.pressed);
    next[12] ||= pad.axes[1] < -0.68;
    next[13] ||= pad.axes[1] > 0.68;
    const tapped = next.findIndex((on, i) => on && !held[i]);
    held = next;
    if (tapped < 0) return;
    mode('pad');
    const confirm = tapped === 0 || tapped === 9;
    if (paused()) {
      if (tapped === 1) return closeJournal();
      const items = [...journal.querySelectorAll('button,a,input')].filter(
        (b) => !b.disabled && b.getClientRects().length,
      );
      const item = document.activeElement;
      if (confirm) return item?.click();
      if (tapped >= 12 && tapped <= 15 && items.length) {
        if (item?.type === 'range' && tapped >= 14) {
          item.valueAsNumber += tapped === 14 ? -5 : 5;
          item.dispatchEvent(new Event('input'));
        } else {
          const d = tapped === 12 || tapped === 14 ? -1 : 1;
          items[(items.indexOf(item) + items.length + d) % items.length].focus();
        }
      }
      return;
    }
    if (confirm) selection?.click();
    else if (tapped === 12 || tapped === 13) move(tapped === 12 ? -1 : 1);
    else if (tapped === 2) hear();
  }
  function frame(dt) {
    controller();
    if (!active) return;
    if (theme && (quiet() || !level('music') || theme.time() >= theme.duration)) stopMusic();
    const still = paused() || reduced.matches;
    if (still && !redraw) return;
    elapsed += dt;
    if (!redraw && elapsed < 1 / 30 - 0.002) return;
    theatre.frame(still ? 0 : Math.min(0.1, elapsed));
    elapsed = 0;
    redraw = false;
  }
  return {
    show,
    frame,
    begin,
    refocus,
    reopen() {
      checkpoint();
      suspend();
      show();
    },
    get visible() {
      return active;
    },
    get last() {
      return files.last?.slot;
    },
    get free() {
      return files.free?.slot;
    },
    get message() {
      return files.free
        ? ''
        : files.last
          ? 'All files are in use. Choose a file’s options to export or restart it.'
          : 'No readable files. You can play temporarily.';
    },
  };
}

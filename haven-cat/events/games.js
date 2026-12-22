// Enter at the object itself. There is no activity browser. A framed view
// gives each small interaction its own controls inside the same 3D world.
import { $, T, codes, cutFrom, easeView, touchButton } from './stage.js';
import { renderer, scene, camera, sfx, rayColliders } from '../engine.js';
import { story } from '../story.js';
import { pending, encoreTarget } from '../mana.js';
import { route } from '../paths.js';
import { makeHighlight } from './affordance.js';
import { positionLights } from '../daylight.js';
import { audio, ambience } from '../sound.js';
import { W, buildings } from '../world.js';
import { cullDetails } from '../batch.js';
import { rhythm } from './rhythm.js';
import { ribbon } from './ribbon.js';
import { bowling, bowlingTarget } from './bowling.js';
import { cups } from './cups.js';
import { echo } from './echo.js';
import { pantry } from './pantry.js';
import { climb } from './climb.js';
import { breaker } from './breaker.js';

const list = [breaker, climb, pantry, echo, cups, bowling, ribbon, rhythm];
const displays = [];
const plans = {
  ribbon: ['Catch the loose pages', '← → Move   |   Space Pounce'],
  rhythm: ['Play the piano', 'D F J K Play   |   or tap the lanes'],
  pantry: ['Bring supper back to the mat', '↑ ← ↓ → Move'],
  breaker: ['Light both circuits', '↑ ← ↓ → Choose   |   Space Turn   |   or click'],
  cups: ['Follow the red bead', '1 2 3 Lift   |   or tap a cup'],
  bowling: ['Bowl five frames', '← → Move   |   Space Hold, then release'],
  echo: ['Answer the bells', 'D F J K Ring   |   or tap a bell'],
  climb: ['Press the three rig switches', '← → Move   |   Space Jump'],
};
const entry = $('events'),
  curtain = $('interval'),
  pad = $('gamePad');
const instances = new Map(),
  held = new Set(),
  pointers = new Map();
let state = 'away',
  active,
  game,
  context,
  previousPlayer,
  mastered,
  lastPad,
  usingPad;
let time = 0,
  stepAwayOnRelease = false,
  wait = 0,
  drawTime = 0;
export const currentEvent = () => (isPlaying() ? game : null);
export const isPlaying = () => state !== 'away';
export const eventPaused = () => state === 'paused' || state === 'miss';
const text = (id, value) => {
  if ($(id).textContent !== String(value)) $(id).textContent = value;
};
const touch = () => document.body.classList.contains('touch');
// Only the two story repairs are one-offs. Everything else can still be
// discovered in person after dawn, even if the family used a different route.
function available(def) {
  const f = context.flags,
    chapter = story.chapter;
  if (!f.met || story.ending || (def.available && !def.available(f))) return false;
  switch (def) {
    case ribbon:
      return f.notice;
    case echo:
    case pantry:
      return chapter >= 1;
    case breaker:
      return chapter === 2;
    case rhythm:
      return chapter >= 2 && f.paid;
    case cups:
      return chapter > 2 || (chapter === 2 && f.paid && (f.single || f.heater || f.pair || f.tested));
    case bowling:
      return chapter >= 3;
    case climb:
      return chapter === 4;
    default:
      return false;
  }
}
function reachable(def, player) {
  if (!available(def) || (def.form && player.form !== def.form)) return false;
  const p = player.pos,
    [x, y, z] = def.anchor,
    dx = x - p.x,
    dz = z - p.z;
  if (Math.hypot(dx, dz) > (def.radius ?? 0.92) || Math.abs(p.y - y) > (def.vertical ?? 0.9)) return false;
  if (def.approach && !def.approach(p)) return false;

  // Reach up first, then across the desk or counter. Being underneath
  // it, on the other side of a wall, or above the deck doesn't count.
  const eye = p.y + (player.form === 'cat' ? 0.33 : 0.08),
    target = def === rhythm ? 0.8 : y + 0.08;
  if (target > eye && rayColliders(p.x, eye, p.z, 0, 1, 0, target - eye) < target - eye) return false;
  return rayColliders(p.x, Math.max(eye, target), p.z, dx, Math.min(0, target - eye), dz, 1) === 1;
}
let lit;
function clearHighlight() {
  lit?.();
  lit = null;
}
export function showObjects(t, p) {
  clearHighlight();
  for (const { group, animate, def } of displays) {
    group.visible =
      (!isPlaying() || active !== def) &&
      group.position.distanceToSquared(p) < 15 ** 2 &&
      (!def.hidden || !def.hidden(context.flags));
    if (group.visible) animate?.(t, context.flags);
  }
}
export function nearbyGame(player) {
  if (!context || isPlaying() || route.points.length || !player.onGround || player.busy || player.resting) return;
  for (const { def, action } of displays) if (reachable(def, player)) return action;
}

function mode(value) {
  state = value;
  entry.dataset.mode = value;
  for (const b of pad.children) b.classList.remove('held');
  curtain.hidden = !eventPaused();
  pad.hidden = state !== 'active' || !active.pad;
  drawTime = 1;
}
function controls() {
  const id = active.id;
  const padTips = {
    ribbon: '← → Move   |   A Pounce',
    climb: '← → Move   |   A Jump',
    rhythm: 'X A Y B Play',
    echo: 'X A Y B Ring',
    cups: 'X A B Lift',
    breaker: '↑ ← ↓ → Choose   |   A Turn',
    pantry: '↑ ← ↓ → Move',
    bowling: '← → Move   |   A Hold and release',
  };
  const onTouch = {
    rhythm: 'Tap the keys',
    breaker: 'Tap a contact to turn it',
    echo: 'Tap the bells',
    cups: 'Tap a cup',
  };
  const binding = usingPad ? padTips[id] : touch() ? onTouch[id] || '' : plans[id][1];
  const bar = $('direction');
  bar.replaceChildren();
  bar.hidden = !binding;
  for (const section of binding.split('|')) {
    const segment = document.createElement('span');
    for (const word of section.trim().split(/\s+/)) {
      if (/^(?:[←↑↓→A-Z1-4]|Space)$/.test(word)) {
        const key = document.createElement('kbd');
        key.textContent = word;
        segment.append(key);
      } else segment.append(' ' + word);
    }
    bar.appendChild(segment);
  }
  entry.dataset.pad = usingPad ? 'controller' : touch() ? 'touch' : 'keys';
  game.setController?.(usingPad);
}
const api = {
  get record() {
    return context.flags;
  },
  checkpoint: (id) => context.checkpoint(id),
  down: (...codes) => codes.some((c) => held.has(c)),
  score(value, label, info, other, fraction) {
    text('amount', value);
    let cue = info,
      detail = other;
    switch (active.id) {
      case 'pantry':
        cue = label === 'Cheese' ? '' : 'Back to the mat';
        detail = info + '  ·  ' + other;
        break;
      case 'breaker':
        cue = info;
        detail = other;
        break;
      case 'cups':
        cue = other;
        detail = info;
        break;
      case 'echo':
        cue = other;
        detail = info;
        break;
      case 'bowling':
        cue = info;
        detail = other;
        break;
      case 'rhythm':
        detail = info;
        cue = pending(story.wallet, 'encore') ? other + ' · Bet ' + encoreTarget + '%' : other;
        break;
      case 'climb':
        cue = '';
        break;
    }
    text('cue', cue);
    text('counter', detail);
    $('taskFill').style.transform = 'scaleX(' + Math.min(1, Math.max(0, fraction)) + ')';
  },
  finish,
};
function approach(def, action) {
  if (nearbyGame(context.player) !== action) return;
  clearHighlight();
  audio();
  active = def;
  if (!instances.has(def.id)) instances.set(def.id, def.create());
  game = instances.get(def.id);
  // An unfinished objective always has one consistent set of rules.
  mastered = !!context.flags[def.id === 'breaker' ? 'paid' : def.id];
  context.clear();
  context.suspend();
  document.activeElement?.blur?.();
  for (const d of displays) if (d.def === active) d.group.visible = false;
  cutFrom(camera);
  previousPlayer = context.player.group.visible;
  context.player.group.visible = false;
  $('hud').inert = true;
  entry.hidden = false;
  document.body.classList.add('events');
  entry.dataset.game = def.id;
  game.group.visible = true;
  pad.replaceChildren();
  const arrows = { '▲': 'Up', '◀': 'Left', '▼': 'Down', '▶': 'Right' };
  for (const [code, label] of def.pad || []) {
    const b = document.createElement('button');
    b.type = 'button';
    if (arrows[label]) b.setAttribute('aria-label', arrows[label]);
    b.dataset.action = code;
    b.textContent = label;
    pad.appendChild(b);
  }
  lastPad = readPad();
  usingPad = lastPad.size > 0;
  controls();
  if (game.book) return browseMusic();
  begin();
}
function browseMusic(index) {
  game.stop();
  held.clear();
  pointers.clear();
  mode('sheets');
  game.book.open({
    initial: context.flags.rhythm && !context.flags.heardSong ? 1 : 0,
    bet: pending(story.wallet, 'encore') ? encoreTarget : null,
    start: begin,
    exit,
  }, index);
  game.browse(0);
  game.frame();
}
function begin() {
  audio();
  game.stop?.();
  held.clear();
  pointers.clear();
  time = 0;
  mode('active');
  entry.classList.remove('started');
  text(
    'intent',
    active === bowling
      ? 'Drop ' + bowlingTarget(mastered) + ' pins in five frames'
      : game.book
        ? game.title
        : plans[active.id][0],
  );
  text('cue', '');
  text('amount', '');
  text('counter', '');
  $('taskFill').style.transform = 'scaleX(1)';
  game.begin(mastered, api);
  game.frame();
  // Reading the controls shouldn't consume a timed movement challenge.
  wait = ['pantry', 'ribbon', 'climb', 'breaker'].includes(active.id);
  entry.focus({ preventScroll: true });
}
export function exit() {
  if (!isPlaying()) return;
  cutFrom(game.camera);
  game.stop?.();
  game.group.visible = false;
  held.clear();
  pointers.clear();
  context.clear();
  context.player.group.visible = previousPlayer;
  entry.hidden = true;
  curtain.hidden = true;
  pad.hidden = true;
  document.body.classList.remove('events');
  $('hud').inert = false;
  $('view').focus({ preventScroll: true });
  state = 'away';
  stepAwayOnRelease = false;
  context.restore();
}
function finish(score, won) {
  if (state !== 'active') return;
  held.clear();
  pointers.clear();
  const bet = active === rhythm ? context.songPlayed(score, won) : null;
  if (won) {
    mode('done');
    time = 0;
    sfx.ok();
    context.won(active.id);
  } else {
    sfx.no();
    mode('miss');
    const outcome = {
      rhythm: score + '% · Lost the beat',
      breaker: 'Out of turns',
      bowling: score + ' pins',
      echo: 'Out of tune',
      cups: 'Lost the bead',
      pantry: 'Out of luck',
      ribbon: 'The wind picked up',
      climb: 'Time’s up',
    };
    text('restTitle', outcome[active.id] + (bet ? ' · ' + bet : ''));
    text('again', 'Try again');
    $('again').focus({ preventScroll: true });
  }
}
function pause() {
  if (state === 'sheets') return game.book.stopMusic();
  if (state !== 'active') return;
  game.pause?.();
  mode('paused');
  held.clear();
  pointers.clear();
  text('restTitle', 'Paused');
  text('again', 'Continue');
  $('again').focus({ preventScroll: true });
}
function again() {
  if (state === 'miss') return begin();
  if (state !== 'paused') return;
  mode('active');
  entry.focus({ preventScroll: true });
  game.resume?.();
}
function press(code, latency = 0) {
  if (held.has(code) || state !== 'active') return;
  if (wait) {
    const across = ['KeyA', 'KeyD', 'ArrowRight', 'ArrowLeft'].includes(code);
    const up = code === 'KeyW' || code === 'ArrowUp';
    const direction = across || up || code === 'KeyS' || code === 'ArrowDown';
    // The timer starts with an actual move, not a stray Enter after
    // accepting a prompt or a down arrow on the side-scrolling rig.
    if (active === pantry && !direction) return;
    if (active === breaker && !direction && code !== 'Space' && code !== 'Enter') return;
    if ((active === ribbon || active === climb) && !across && !up && code !== 'Space') return;
  }
  wait = false;
  held.add(code);
  game.press?.(code, api, latency);
}
function release(code) {
  if (held.delete(code) && state === 'active') game.release?.(code, api);
}
function keyPress(e) {
  if (!isPlaying() || e.ctrlKey || e.metaKey || e.altKey) return;
  e.stopImmediatePropagation();
  const code = e.code;
  const rest = eventPaused();
  if (rest && ['Tab', 'ArrowLeft', 'ArrowRight'].includes(code)) {
    e.preventDefault();
    if (e.type === 'keydown' && !e.repeat) {
      const items = game.book ? [$('again'), $('changeSheet'), $('leaveTask')] : [$('again'), $('leaveTask')];
      const dir = code === 'ArrowLeft' || (code === 'Tab' && e.shiftKey) ? -1 : 1;
      const next = (items.indexOf(document.activeElement) + items.length + dir) % items.length;
      items[next].focus({ preventScroll: true });
    }
    return;
  }
  if (code === 'Tab') return;
  if (state === 'sheets' && code === 'Enter' && document.activeElement?.matches('button')) return;
  if (state === 'sheets' && code === 'Space' && document.activeElement?.matches('button:focus-visible')) return;
  e.preventDefault();
  if (e.type === 'keyup') return release(code);
  if (e.repeat) return;
  if (state === 'active' && document.activeElement === $('pauseTask')) {
    if (code === 'Enter' || code === 'Space') return pause();
    entry.focus({ preventScroll: true });
  }
  if (usingPad) {
    usingPad = false;
    controls();
  }
  if (state === 'sheets') return game.book.press(code);
  if (game.book && rest && code === 'KeyM') return browseMusic(game.book.selection);
  if (code === 'Escape') {
    if (state === 'paused') again();
    else if (state === 'active') pause();
    else exit();
  } else if (state === 'active')
    press(code, Math.max(0, Math.min(0.095, (performance.now() - e.timeStamp) * 0.001)));
  else if (rest && ['Enter', 'Space', 'KeyE'].includes(code)) {
    if (document.activeElement === $('leaveTask')) exit();
    else if (game.book && document.activeElement === $('changeSheet')) browseMusic(game.book.selection);
    else again();
  }
}

function readPad() {
  let controller;
  try {
    controller = navigator.getGamepads?.()?.find((g) => g?.connected);
  } catch {}
  const down = new Set();
  if (!controller) return down;
  const axis = (n) => controller.axes[n] || 0,
    buttons = controller.buttons;
  const map = [
    'Space',
    'Back',
    'KeyX',
    'KeyY',
    null,
    null,
    null,
    null,
    'Back',
    'Pause',
    null,
    null,
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
  ];
  map.forEach((key, i) => {
    if (key && buttons[i]?.pressed) down.add(key);
  });
  if (Math.abs(axis(0)) > 0.4) down.add(axis(0) > 0 ? 'ArrowRight' : 'ArrowLeft');
  if (Math.abs(axis(1)) > 0.4) down.add(axis(1) > 0 ? 'ArrowDown' : 'ArrowUp');
  return down;
}
function controlPad() {
  const down = readPad();
  if (stepAwayOnRelease) {
    if (!down.has('Back')) exit();
    return;
  }
  if (!down.size && !lastPad.size) return;
  const four = active === rhythm || active === echo;
  const face = four ? ['KeyX', 'Space', 'KeyY', 'Back'] : ['KeyX', 'Space', 'Back'];
  const map = (k) =>
    face.includes(k) && (four || active === cups)
      ? four
        ? codes[face.indexOf(k)]
        : 'Digit' + (face.indexOf(k) + 1)
      : k;
  for (const k of lastPad) if (!down.has(k)) release(map(k));
  for (const k of down) {
    if (lastPad.has(k)) continue;
    if (!usingPad) {
      usingPad = true;
      controls();
    }
    // B also uses an object in the world. Consume the release here or
    // the same press can immediately sit the player back at the piano.
    if (game.book && k === 'Back' && state !== 'active') {
      stepAwayOnRelease = true;
      break;
    }
    if (state === 'sheets') {
      game.book.press(k);
      if (!isPlaying() || state !== 'sheets') break;
    } else if (state === 'active') {
      if (k === 'Pause') pause();
      else press(map(k));
    } else if (game.book && k === 'KeyX' && (state === 'paused' || state === 'miss')) {
      browseMusic(game.book.selection);
    } else if (k === 'Back') {
      exit();
      break;
    } else if (k === 'Space' || k === 'Pause') again();
  }
  lastPad = down;
}
export function setupGames(config) {
  context = config;
  for (const def of list) {
    const group = new T.Group();
    group.position.set(...def.anchor);
    group.rotation.y = def.rotation || 0;
    scene.add(group);
    const animate = def.display?.(group);
    const light = makeHighlight(def.id, group);
    const action = {
      label: def.prompt,
      use: () => approach(def, action),
      highlight(t) {
        light(t);
        lit = light;
      },
    };
    displays.push({ def, group, animate, action });
  }
  const sheets = document.createElement('button');
  sheets.id = 'changeSheet';
  sheets.textContent = 'Sheet music';
  sheets.title = 'Choose a different piece (M)';
  sheets.onclick = () => browseMusic(game.book.selection);
  $('leaveTask').before(sheets);
  $('leaveTask').onclick = exit;
  $('again').onclick = again;
  $('pauseTask').onclick = pause;
  for (const id of ['pauseTask', 'again', 'changeSheet', 'leaveTask']) touchButton($(id));
  addEventListener('keydown', keyPress, true);
  addEventListener('keyup', keyPress, true);
  entry.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    if (state === 'sheets' && !e.target.closest('#piano-book')) game.tap(e, api, 0);
    if (state !== 'active') return;
    const button = e.target.closest('button'),
      code = button?.dataset.action;
    if (button && !code) return;
    if (usingPad || (e.pointerType === 'touch' && entry.dataset.pad !== 'touch')) {
      usingPad = false;
      controls();
    }
    if (code) {
      button.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, button);
      button.classList.add('held');
      press(code);
    } else if (game.tap) {
      wait = false;
      game.tap(e, api, Math.max(0, Math.min(0.095, (performance.now() - e.timeStamp) * 0.001)));
    }
    e.preventDefault();
  });
  function lift(e) {
    const button = pointers.get(e.pointerId);
    if (!button) return;
    pointers.delete(e.pointerId);
    if (Array.from(pointers.values()).includes(button)) return;
    button.classList.remove('held');
    release(button.dataset.action);
  }
  // With one thumb steering, slide between arrows without lifting. The
  // other thumb keeps its own jump or release, even on a moving platform.
  entry.addEventListener('pointermove', (e) => {
    const current = pointers.get(e.pointerId);
    if (!current || active === echo || active === cups || current.dataset.action === 'Space') return;
    const next = document.elementFromPoint(e.clientX, e.clientY)?.closest('#gamePad button');
    if (!next || next === current || next.dataset.action === 'Space') return;
    lift(e);
    pointers.set(e.pointerId, next);
    next.classList.add('held');
    press(next.dataset.action);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) entry.addEventListener(type, lift);
  entry.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  addEventListener('resize', () => {
    drawTime = 1;
  });
}
export function playGames(dt, render, advanceWorld) {
  controlPad();
  if (!isPlaying()) return;
  if (state === 'active' || state === 'done') advanceWorld(dt);
  if (state === 'sheets') game.browse(dt);
  else if (state === 'done') {
    time += dt;
    if (time > 0.61) return exit();
  } else if (state === 'active') {
    if (wait) game.preview?.(dt, api);
    else {
      time += dt;
      if (time > 1.4) entry.classList.add('started');
      game.tick(dt, api);
    }
  }
  drawTime += dt;
  game.frame();
  easeView(game.camera, dt);
  if (!render) return;
  if (eventPaused() && drawTime < 0.5) return;
  // The moving notes and input keep using audio time on every frame.
  if (active === rhythm && drawTime < 0.029) return;
  drawTime = 0;
  const eye = game.camera.position;
  positionLights(dt, game.focus, eye);
  ambience(game.focus, 0, W, buildings, true);
  cullDetails(eye, game.camera);
  renderer.render(scene, game.camera);
}

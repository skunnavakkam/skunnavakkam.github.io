import { annexFloor } from './annex-space.js';
import { archive } from './notebook.js';
import { asset } from './assets.js';
import { THREE as T, camera, setQuality, quality, local } from './engine.js';
import { quiet, mute, sfx, level, setLevel, audio } from './sound.js';
import { toggleFollow } from './camera.js';
import { toggleHelp, help } from './footing.js';
import { route, stopWalk } from './paths.js';
import { P, cam } from './player.js';
import {
  current,
  visible,
  tracked,
  investigating,
  distance,
  destination,
  story,
  inv,
  flags,
  observations,
  page,
  journal as campaigns,
} from './story.js';
import { markets, price, returns, net, chapterPay, performancePay } from './mana.js';
import { miniMap } from './minimap.js';
import { buildMap, drawMap, zone, focusTask, resetMap, updatePlace } from './campus-map.js';
import { setupSavePicker, showFiles } from './save-picker.js';
import { devMode } from './play-mode.js';
export const $ = (id) => document.getElementById(id);
const { clamp } = T.MathUtils;
const journal = $('journal'),
  guide = $('guide');
const metres = (d) => Math.max(1, Math.round(d)) + ' m';
const roman = ['I', 'II', 'III', 'IV', 'V'];
const text = (id, content) => {
  const el = $(id);
  if (el.textContent !== content) el.textContent = content;
};
let toastTime = 0,
  menu = null,
  prevGoal,
  prevForm;
export const paused = () => journal.open;
export const dialog = { open: false, lines: [], index: 0, shown: 0, done: null };
function instructions(line) {
  return document.body.classList.contains('touch')
    ? line.replaceAll('Double-click', 'Double-tap').replace(/ or press T( again)?/g, '')
    : line;
}
export function toast(title, detail = '', duration = 2.7) {
  text('big', title);
  text('small', instructions(detail));
  $('toast').classList.add('on');
  toastTime = duration;
}
function newLine() {
  text('who', dialog.lines[dialog.index][0]);
  text('say', '');
  text('next', dialog.index === dialog.lines.length - 1 ? 'Finish' : 'Next');
  dialog.shown = 0;
}
// Choices occupy the same subtitle space as conversations, without a
// modal takeover. No default answer on a rapid double press.
export function ask(who, question, replies, respond) {
  if (document.pointerLockElement) document.exitPointerLock();
  document.activeElement?.blur?.();
  const buttons = $('responses');
  buttons.replaceChildren();
  text('speaker', who);
  text('question', question);
  Object.assign(dialog, { open: true, options: replies, selected: -1, done: respond });
  document.body.classList.add('talking');
  $('dialog').hidden = true;
  $('answers').hidden = false;
  $('answers').scrollTop = 0;
  replies.forEach(([id, label, detail], i) => {
    const b = document.createElement('button'),
      k = document.createElement('kbd');
    k.textContent = i + 1;
    b.dataset.reply = id;
    b.append(k, document.createTextNode(label));
    if (detail) {
      const extra = document.createElement('span');
      extra.className = 'quote';
      extra.textContent = detail;
      b.append(extra);
    }
    b.onclick = () => chooseReply('Digit' + (i + 1));
    b.onfocus = () => highlight(i);
    buttons.append(b);
  });
}
function highlight(i) {
  const buttons = $('responses').children;
  dialog.selected = (i + buttons.length) % buttons.length;
  for (let n = 0; n < buttons.length; n++) buttons[n].classList.toggle('selected', n === dialog.selected);
  buttons[dialog.selected]?.scrollIntoView({ block: 'nearest' });
}
export function chooseReply(code) {
  if (!dialog.options) return;
  if (code === 'ArrowDown' || code === 'KeyS') return highlight(dialog.selected + 1);
  if (code === 'ArrowUp' || code === 'KeyW') return highlight(dialog.selected < 0 ? -1 : dialog.selected - 1);
  let idx;
  if (/^(Digit|Numpad)[1-9]$/.test(code)) idx = Number(code.at(-1)) - 1;
  else if (['Space', 'KeyE', 'Enter'].includes(code)) {
    if (dialog.selected < 0) return highlight(0);
    idx = dialog.selected;
  } else if (code !== 'Escape') return;
  if (idx !== undefined && !dialog.options[idx]) return;
  const response = dialog.options[idx]?.[0],
    done = dialog.done;
  document.activeElement?.blur?.();
  $('answers').hidden = true;
  $('responses').replaceChildren();
  document.body.classList.remove('talking');
  Object.assign(dialog, { open: false, options: null, done: null });
  sfx.move();
  if (response) done(response);
}
export function say(lines, done) {
  if (document.pointerLockElement) document.exitPointerLock();
  Object.assign(dialog, {
    open: true,
    lines: lines.map(([who, line]) => [who, instructions(line)]),
    index: 0,
    done,
  });
  $('dialog').hidden = false;
  document.body.classList.add('talking');
  newLine();
}
export function cancelDialogue() {
  document.activeElement?.blur?.();
  Object.assign(dialog, { open: false, options: null, lines: [], done: null });
  $('dialog').hidden = $('answers').hidden = true;
  $('responses').replaceChildren();
  document.body.classList.remove('talking');
}
export function advance() {
  if (!dialog.open || dialog.options) return;
  const line = dialog.lines[dialog.index][1];
  if (dialog.shown < line.length) {
    dialog.shown = line.length;
    text('say', line);
    return;
  }
  sfx.move();
  if (++dialog.index < dialog.lines.length) return newLine();
  dialog.open = false;
  $('dialog').hidden = true;
  document.body.classList.remove('talking');
  const done = dialog.done;
  dialog.done = null;
  done?.();
}
function writeDialog(dt) {
  const line = dialog.lines[dialog.index][1],
    n = Math.floor(dialog.shown);
  dialog.shown = Math.min(line.length, dialog.shown + dt * 53);
  if (n !== Math.floor(dialog.shown)) {
    text('say', line.slice(0, Math.floor(dialog.shown)));
  }
}

export function prompt(label, flight) {
  $('prompt').hidden = !label;
  if (label) text('action', label);
  const mode = flight === 'runway' || flight === 'open' ? flight : flight ? 'glide' : '';
  const state = document.body.dataset;
  if ((state.flight ?? '') !== mode) {
    if (mode) state.flight = mode;
    else delete state.flight;
    $('windKeys').hidden = !mode || mode === 'open';
    $('leap').setAttribute(
      'aria-label',
      mode === 'runway' ? 'Launch glider' : mode === 'open' ? 'Open glider' : 'Jump',
    );
    $('prompt').querySelector('kbd').textContent = mode === 'runway' || mode === 'open' ? 'E / Space' : 'E';
  }
  if (!mode || mode === 'open') return;
  const { pitch, steer, fan, v } = flight;
  const feedback =
    mode === 'runway'
      ? 'Glides forward on its own'
      : fan && v > 0
        ? 'Riding the updraft'
        : pitch < -0.15
          ? 'Diving'
          : pitch > 0.15
            ? 'Slowing down'
            : 'Gliding';
  text('wingStatus', feedback);
  $('wingL').classList.toggle('held', steer < -0.15);
  $('wingR').classList.toggle('held', steer > 0.15);
  $('wingW').classList.toggle('held', pitch < -0.15);
  $('wingS').classList.toggle('held', pitch > 0.15);
}

function ledger(log) {
  log.replaceChildren();
  const add = (text, tag = 'p', style = '', parent = log) => {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = style;
    parent.append(node);
    return node;
  };
  const predictions = page()?.predictions ?? [];
  for (const prediction of predictions) {
    const item = add('', 'div', 'entry');
    add(prediction.title, 'strong', '', item);
    const paid = prediction.net;
    add(
      paid == null ? 'Pending' : (paid > 0 ? '+' : '−') + Math.abs(paid),
      'b',
      paid == null ? 'open' : paid > 0 ? 'won' : 'lost',
      item,
    );
    add(prediction.side, 'span', '', item);
    add(prediction.wager + ' staked', 'span', '', item);
  }
  for (const bet of story.wallet.bets) {
    const closed = !!bet.result;
    const item = add('', 'div', 'entry');
    const label = { blackout: 'Garden blackout', leaves: 'Leaf race', encore: 'Piano encore' }[bet.market];
    add(label, 'strong', '', item);
    add(
      !closed ? 'Pending' : (net(bet) > 0 ? '+' : '−') + Math.abs(net(bet)),
      'b',
      !closed ? 'open' : net(bet) > 0 ? 'won' : 'lost',
      item,
    );
    add(price(bet).name + ' · ' + bet.stake + ' staked', 'span', '', item);
    add(
      !closed
        ? returns(bet) + ' back if right'
        : net(bet) > 0
          ? returns(bet) + ' returned'
          : bet.market === 'encore'
            ? bet.score + '% played'
            : markets[bet.market][bet.result].name + ' won',
      'span',
      '',
      item,
    );
  }
  // Don't name a character or activity before it's been discovered.
  if (!story.wallet.bets.length && !predictions.length)
    add(flags.met ? 'No bets yet.' : 'No bets yet. Mana is for friendly bets around campus.');
  if (flags.met && !flags.paid && !flags.betRat && !flags.betLoad)
    add('Aumann Hall is taking bets on the blackouts.');
  if (flags.koi) add('The koi takes bets on the leaves at the fountain.');
  if (story.wallet.bets.some((b) => b.market === 'encore' && b.result))
    add('The pianist chalks up new bets in Aumann Hall.');
  add(
    'Earn ' + chapterPay + ' mana per chapter and ' + performancePay + ' for a win around campus.',
    'p',
    'income',
  );
}

let mapWalk, browsingLeads;
function journalList() {
  const target = tracked(),
    tasks = visible().sort((a, b) => Number(!!flags[a.id]) - Number(!!flags[b.id]));
  const entry = page();
  text(
    'chapterName',
    current() ? 'Chapter ' + roman[story.chapter] + ' of V' : entry?.progress || entry?.name || 'Free roam',
  );
  text('chapterTitle', current()?.title || entry?.title || 'A new morning');
  const branches = $('branches');
  branches.hidden = !entry || campaigns.routes.length < 2;
  branches.replaceChildren();
  if (!branches.hidden) {
    const head = document.createElement('span');
    head.className = 'eyebrow';
    head.textContent = 'Elsewhere';
    branches.append(head);
    for (const branch of campaigns.routes)
      if (branch.id !== entry.focus) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = branch.name;
        const subtitle = document.createElement('small');
        subtitle.textContent = branch.complete ? 'Complete' : branch.title;
        b.append(subtitle);
        b.onclick = () => {
          campaigns.follow(branch.id);
          journalList();
          resetMap();
          $('log').scrollTop = 0;
          sfx.page();
        };
        branches.append(b);
      }
  }
  archive(entry?.history);
  const list = $('list');
  const leadToggle = $('leadToggle');
  const optional = investigating() && tasks.length > 0;
  const showing = !optional || !!target || entry === browsingLeads;
  text('caseQuestion', entry?.question ?? '');
  $('caseQuestion').hidden = !optional || !entry?.question;
  leadToggle.hidden = !optional;
  leadToggle.setAttribute('aria-expanded', String(showing));
  leadToggle.textContent = target ? 'Unpin lead' : showing ? 'Hide leads' : 'Show leads';
  leadToggle.onclick = () => {
    if (target) {
      if (route.task?.id === target.id) stopWalk();
      story.selected = null;
    }
    browsingLeads = showing ? null : entry;
    if (!showing) expand(true);
    journalList();
  };
  list.hidden = !showing;
  list.replaceChildren();
  for (const t of tasks) {
    const done = flags[t.id],
      b = document.createElement('button');
    b.className = 'logItem' + (t === target ? ' current' : '');
    b.disabled = !!done || !t.at;
    if (!done) b.setAttribute('aria-pressed', String(t === target));
    b.innerHTML =
      '<strong>' + (done ? '✓' : '<svg><use href="#mark"/></svg>') + '</strong><span></span><small></small>';
    b.querySelector('span').textContent = t.title;
    if (!done && t.at)
      b.querySelector('small').textContent =
        (t.level != null
          ? (annexFloor()?.atlas?.pages[t.level]?.name ?? ['Ground', 'Roof', 'Loft', 'Inn rooms'][t.level]) + ' · '
          : '') + metres(distance(t));
    b.onclick = () => choose(t);
    const routeAction = t === target && mapWalk?.(t);
    if (routeAction) {
      const row = document.createElement('div');
      row.className = 'walkRow';
      const go = document.createElement('button');
      go.id = 'mapWalk';
      go.type = 'button';
      go.title = routeAction.label === 'Stop' ? 'Stop walking' : 'Walk to the search area';
      go.setAttribute('aria-label', go.title);
      go.innerHTML = '<svg aria-hidden="true"><use href="#paw"/></svg>';
      go.append(routeAction.label);
      go.onclick = () => {
        closeJournal();
        routeAction.use();
      };
      row.append(b, go);
      list.append(row);
    } else list.append(b);
  }
  $('searchLegend').hidden = !target;
  text('funds', story.wallet.cash + ' mana · Bets');
  ledger($('ledger'));
  const entries = observations();
  const log = $('notesText');
  $('notesLog').hidden = !entries.length;
  log.replaceChildren();
  if (entries.length) {
    for (const line of entries.reverse()) {
      const p = document.createElement('p');
      p.textContent = line;
      log.append(p);
    }
  }
  const count = Object.keys(flags).filter((k) => k.startsWith('nap')).length;
  $('naps').hidden = !count;
  $('napLegend').hidden = !!annexFloor() || !count;
  $('naps').innerHTML = '<svg><use href="#moon"/></svg> Favorite places · ' + count;
  drawMap();
}
function choose(task) {
  if (!task) return;
  if (route.task && route.task.id !== task.id) stopWalk();
  story.selected = task.id;
  journalList();
  focusTask(task);
  sfx.move();
}
let title;
function updateSaveStatus() {
  const label = devMode ? 'Dev preview' : story.writing ? 'On this device' : 'Temporary';
  text('saved', 'File ' + (story.slot + 1) + ' · ' + label);
}
function showPage(tab) {
  const entering = menu !== tab;
  menu = tab;
  journal.dataset.page = tab;
  if (title?.visible) text('placeName', 'Haven Cat');
  else updatePlace();
  updateSaveStatus();
  for (const t of ['map', 'help', 'files']) {
    $(t + 'Page').hidden = t !== tab;
    $(t + 'Tab').setAttribute('aria-pressed', String(t === tab));
  }
  text('sound', quiet() ? 'Sound off' : 'Sound on');
  const music = $('musicVolume');
  music.value = level('music');
  music.nextElementSibling.textContent = level('music') + '%';
  text('quality', 'Graphics · ' + quality());
  text('tracking', cam.follow ? 'Camera · Follow' : 'Camera · Free');
  text('assist', help.enabled ? 'Steering help on' : 'Steering help off');
  if (tab === 'map' && entering) {
    browsingLeads = null;
    $('log').scrollTop = 0;
    $('memories').open = $('notesLog').open = false;
    $('bets').open = false;
    expand(false);
    resetMap();
    journalList();
  }
  if (tab === 'help' && entering && title?.visible) $('helpPage').scrollTop = 0;
  if (tab === 'files') showFiles(title?.visible ? title : null);
  if (tab !== 'files' && entering) $(tab + 'Tab').focus({ preventScroll: true });
  document.querySelector('.sheet').scrollTop = 0;
}
export function closeJournal() {
  journal.close();
  document.activeElement?.blur?.();
  document.body.classList.remove('paused');
  menu = null;
  if (title?.visible) title.refocus();
}
export function toggleJournal(tab) {
  if (journal.open && (!tab || menu === tab)) return closeJournal();
  if (!journal.open) {
    journal.showModal();
    document.body.classList.add('paused');
  }
  showPage(tab || 'map');
}
export function openBets(notes = false) {
  const alreadyOpen = journal.open && menu === 'map';
  if (!alreadyOpen) toggleJournal('map');
  const reveal = !notes ? $('bets') : $('notesLog').hidden ? $('memories') : $('notesLog');
  if (alreadyOpen && (reveal.open || (reveal.hidden && $('mapPage').classList.contains('expanded'))))
    return closeJournal();
  expand(true);
  if (reveal.hidden) return;
  for (const id of ['bets', 'notesLog', 'memories']) $(id).open = $(id) === reveal;
  reveal.querySelector('summary').focus({ preventScroll: true });
  reveal.scrollIntoView({ block: 'start' });
}
function expand(force) {
  $('mapPage').classList.toggle('expanded', force);
  $('expandLog').setAttribute('aria-expanded', String(force));
  $('expandLog').setAttribute('aria-label', force ? 'Collapse journal' : 'Expand journal');
}
export function setupHUD(home, changeStory, walkAction, opening) {
  title = opening;
  $('toTitle').hidden = !title;
  $('toTitle').onclick = () => {
    closeJournal();
    title.reopen();
  };
  mapWalk = walkAction;
  // Keep scene selection available to the author without advertising
  // shortcuts to the story in a normal public game.
  $('devLink').hidden = !(local || devMode || location.protocol === 'file:');
  buildMap(choose);
  new MutationObserver(updateSaveStatus).observe($('filesPage'), { childList: true });
  setupSavePicker((slot, created) => {
    closeJournal();
    changeStory(slot, created);
  }, closeJournal);
  $('mapTab').onclick = () => showPage('map');
  $('helpTab').onclick = () => showPage('help');
  $('expandLog').onclick = () => expand(!$('mapPage').classList.contains('expanded'));
  $('saved').onclick = $('manage').onclick = $('filesTab').onclick = () => showPage('files');
  $('resume').onclick = $('close').onclick = closeJournal;
  journal.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeJournal();
  });
  journal.addEventListener('click', (e) => {
    if (e.target === journal) closeJournal();
  });
  for (const key of ['music', 'ambience', 'effects']) {
    const slider = $(key + 'Volume');
    const update = () => (slider.nextElementSibling.textContent = level(key) + '%');
    slider.value = level(key);
    update();
    slider.oninput = () => {
      audio();
      setLevel(key, slider.valueAsNumber);
      update();
      if (quiet() && slider.valueAsNumber) {
        mute(false);
        text('sound', 'Sound on');
      }
    };
    slider.onchange = () => {
      if (key === 'effects') sfx.move();
    };
  }
  $('sound').onclick = () => {
    mute(!quiet());
    showPage('help');
    sfx.ok();
  };
  $('tracking').onclick = () => {
    toggleFollow();
    showPage('help');
  };
  $('assist').onclick = () => {
    toggleHelp();
    showPage('help');
  };
  $('quality').onclick = () => {
    setQuality();
    showPage('help');
  };
  $('home').onclick = () => {
    closeJournal();
    home();
  };
  $('prompt').onkeydown = (e) => {
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      $('prompt').click();
    }
  };
  if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
  document.fonts.ready.then(() => {
    if (menu === 'map') drawMap();
  });
}

const v = new T.Vector3();
function guideTo(task, t) {
  const a = destination(task);
  if (!a || dialog.open || story.ending || task.id !== 'met') {
    guide.hidden = true;
    return;
  }
  const x = a[0],
    z = a.at(-1),
    d = distance(task);
  if (d < task.search || (d < 1.48 && !$('prompt').hidden)) {
    guide.hidden = true;
    return;
  }
  const y = a.length === 3 ? a[1] : task.id === 'stage' ? 0.3 : 0;
  const h = task.id === 'met' ? 0.471 : Math.min(0.746, 0.29 + d * 0.042);
  v.set(x, y + h + Math.sin(t * 2.272) * 0.048, z).project(camera);
  const offscreen = v.z > 1 || v.z < -1 || Math.abs(v.x) > 0.89 || Math.abs(v.y) > 0.8;
  let u = (1 + v.x) * 0.5 * innerWidth,
    w = (1 - v.y) * 0.5 * innerHeight;
  if (offscreen) {
    const angle = cam.yaw - Math.atan2(x - P.pos.x, z - P.pos.z) + Math.PI;
    const dx = Math.sin(angle),
      dy = -Math.cos(angle);
    u = innerWidth * (0.5 + 0.441 * dx);
    w = innerHeight * (0.502 + 0.353 * dy);
    if (w < innerHeight * 0.29 && u < innerWidth * 0.405) w = Math.min(innerHeight * 0.4, 156);
    guide.style.setProperty('--bearing', angle + 'rad');
  }
  guide.classList.toggle('off', offscreen);
  guide.style.transform =
    'translate(' +
    Math.round(clamp(u, 30, innerWidth - 30)) +
    'px,' +
    Math.round(clamp(w, 46, innerHeight - 70)) +
    'px)';
  text('distance', metres(d));
}
let lastWallet, balance;
function updateWallet() {
  const wallet = story.wallet;
  if (lastWallet === wallet && balance === wallet.cash) return;
  const delta = $('changeMana');
  delta.getAnimations().forEach((a) => a.cancel());
  delta.textContent = '';
  text('mana', wallet.cash);
  $('wallet').setAttribute('aria-label', wallet.cash + ' mana. Open recent bets.');
  if (lastWallet === wallet) {
    const change = wallet.cash - balance;
    delta.textContent = (change > 0 ? '+' : '−') + Math.abs(change) + ' mana';
    delta.style.color = change > 0 ? '#a9ffe2' : '#ffdbad';
    delta.animate([{ opacity: 1 }, { opacity: 1, offset: 0.74 }, { opacity: 0 }], { duration: 2450 });
  }
  balance = wallet.cash;
  lastWallet = wallet;
}
export function hud(dt, t, travel, phase) {
  updateWallet();
  if (dialog.open && !dialog.options) writeDialog(dt);
  const goal = tracked();
  if (P.form !== prevForm) {
    prevForm = P.form;
    $('face').src = asset(P.form + '.png');
    text('changeLabel', P.form === 'cat' ? 'become a rat' : 'become a cat');
  }
  if (goal !== prevGoal || !t || goal == null) {
    const quiet = !goal && investigating();
    if ($('objective').hidden !== quiet) $('objective').hidden = quiet;
    if ($('walkKey').hidden !== quiet) $('walkKey').hidden = quiet;
    const fair = !goal && annexFloor()?.mapTitle === 'Night Fair';
    text(
      'goal',
      goal?.title || (current() || quiet ? '' : fair ? 'Explore the Night Fair' : 'Explore Lighthaven'),
    );
    text('qtitle', fair ? 'Berkeley at night' : current()?.title || page()?.title || 'A new morning');
    text('qch', current() ? 'Chapter ' + roman[story.chapter] : page()?.name || 'Free roam');
    prevGoal = goal;
  }
  text(
    'inv',
    story.chapter === 1
      ? [inv.cheese ? inv.cheese + ' carried' : '', inv.delivered ? inv.delivered + ' delivered' : '']
          .filter(Boolean)
          .join(' · ')
      : page()?.held || '',
  );
  const visit = annexFloor();
  text(
    'period',
    visit?.period ?? ['Afternoon', 'Golden hour', 'Twilight', 'Night', 'Dawn', 'Morning'][Math.round(phase) % 6],
  );
  $('skyIcon').setAttribute('href', (visit?.night ?? (phase >= 1.95 && phase < 3.624)) ? '#moon' : '#sun');
  text('zone', zone());
  $('keyStrip').classList.toggle('rest', travel > 12 || dialog.open);
  if (toastTime > 0 && (toastTime -= dt) <= 0) $('toast').classList.remove('on');
  if (P.mouse) return;
  miniMap(t);
  camera.updateMatrixWorld();
  guideTo(goal, t);
  const walking = route.points.length > 0;
  $('walking').hidden = !walking || !$('prompt').hidden;
  guide.title = walking ? 'Stop walking (Q)' : 'Walk toward this objective (Q)';
  if (route.task === goal && walking) guide.classList.add('following');
  else guide.classList.remove('following');
}

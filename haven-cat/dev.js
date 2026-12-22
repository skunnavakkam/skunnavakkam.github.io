// A directory of playable moments, loaded only for ?dev. All destinations
// resolve to authored checkpoints. Nothing supplied in a URL is run as code.
import { P, cam, FORMS, swapForm } from './player.js';
import { startView, updateCamera } from './camera.js';
import { rehearse, story, save } from './story.js';
import { $, closeJournal, cancelDialogue, paused } from './hud.js';
import { exit, isPlaying } from './events/games.js';
import { cutNow } from './events/stage.js';
import { asset } from './assets.js';
import { catalog, historyCount } from './dev-catalog.js';
const { sin, cos, atan2, PI } = Math;
const wrap = (a) => atan2(sin(a), cos(a));
const el = (tag, c, parent, text) => {
  const n = document.createElement(tag);
  n.className = c;
  if (text != null) n.textContent = text;
  parent.append(n);
  return n;
};
const button = (p, style, name, run, title) => {
  const b = el('button', style, p, name);
  b.type = 'button';
  b.onclick = run;
  if (title) {
    b.title = title;
    b.setAttribute('aria-label', title);
  }
  return b;
};
const pad = (n) => String(n).padStart(2, '0');
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '');
const features = [
  ['places/walls', 'play-places-walls', 'Inside the inn walls', 'House mouse'],
  ['places/air', 'glide', 'Launch the glider', 'Berkeley Air'],
  ['windows/51/1', 'workshop', 'The hanging keys', 'Kit’s workshop'],
  ['orchard/14', 'orchard', 'The Borrowed Orchard', 'In blossom'],
  ['windows/49/0', 'bluerug', 'The reunion', 'At the Lanterns'],
  ['windows/46/1', 'camera', 'The two prints', 'Number 18'],
  ['paper/1', 'night-fair', 'The Night Fair', 'A City of Paper'],
  ['chorus/15', 'music', 'The Swallowtail Reel', 'The Back Row'],
  ['windows/32/2', 'telescope', 'The telescope', 'Night School'],
  ['annex/1', 'annex', 'The House Below', 'Underground'],
  ['places/roof', 'bridge', 'Above the garden', 'Free roam'],
  ['places/linden', 'linden', 'Linden Street', 'Free roam'],
  ['fieldguide/1', 'field-guide', 'The Field Guide', 'Natural history'],
];
const cards = new Map(
  features.map(([key, pic, title, place]) => [
    key,
    { pic, title, place, words: normalize(title + ' ' + place) },
  ]),
);
const terms = new WeakMap();
function indexed(s) {
  if (!terms.has(s)) {
    const words = [s.title, s.place, s.label, s.root.series, s.group.title, s.key];
    if (s.group.key === 'play') words.push(s.keywords, cards.get(s.source)?.words);
    terms.set(s, normalize(words.join(' ')));
  }
  return terms.get(s);
}
function layout() {
  const bar = el('div', '', document.body);
  bar.id = 'devBar';
  const panel = el('dialog', '', document.body);
  panel.id = 'devPanel';
  panel.setAttribute('aria-labelledby', 'devTitle');
  panel.innerHTML = `
 <div class="devWrap">
  <header>
   <div class="devCap"><span class="devMark">✦</span><div><small>DEV MODE</small><h1 id="devTitle">Scene select</h1></div></div>
   <label class="devFind"><svg viewBox="0 0 24 24"><circle cx="9.75" cy="9.75" r="6.9"/><path d="m15 15 6 6"/></svg><input id="devSearch" type="search" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Search every scene" placeholder="Search all scenes"></label>
   <button id="devClose" title="Back to game (Esc)" aria-label="Back to game">×</button>
  </header>
  <div class="devBody">
   <nav id="devGroups" aria-label="Scene groups"></nav>
   <section class="devResults">
    <div class="devMeta">
      <h2 id="devHeading"></h2>
      <select id="devSeries" aria-label="Filter challenges by story" hidden><option value="">All stories</option></select>
      <div id="devHistory">
        <select id="devVolumes" aria-label="Story volume"><option value="">All volumes</option></select>
        <select id="devRoutes" title="Earlier choices and travel companion" aria-label="Earlier choices"></select>
      </div>
    </div>
    <div id="devList"></div>
   </section>
  </div>
  <footer>
    <span class="devSafe"><svg viewBox="0 0 24 24"><path d="M12 2 3.6 5v5.8c0 4.8 3.2 8.7 8.4 11.2 5.2-2.5 8.4-6.4 8.4-11.2V5Z"/><path d="m8 12 3 3 5-6"/></svg>Temporary play<span> · Regular saves untouched</span></span>
    <button id="devRestore">Restart scene</button>
    <label class="devTime"><select id="devLight" aria-label="Change the time of day">
      <option value="">Sky</option>
      <option value="4">Dawn</option><option value="5">Morning</option>
      <option value="0">Afternoon</option><option value="1">Golden hour</option>
      <option value="2">Twilight</option><option value="3">Night</option>
    </select></label>
    <a id="devExit">Exit dev mode</a>
  </footer>
 </div>`;
  return { bar, panel };
}

// Starting views at tight corners and inside props with open interiors.
// A clockwise turn from the animal’s back and an angle below the horizon.
const views = {
  'windows/2/2': [0, -0.072],
  'windows/2/3': [0, -0.095],
  'windows/4/6': [-0.113, -0.072],
  'windows/7/5': [0.61, 0.38],
  'windows/8/1': [0.61, 0.38],
  'windows/8/5': [0.345, 0.644],
  'windows/11/2': [0, 0.385],
  'windows/28/1': [0.13, 0.484],
  'windows/28/3': [0.13, 0.484],
  'windows/30/2': [0.24, 0.692],
  'windows/30/4': [0.24, 0.692],
  'windows/30/7': [0.24, 0.692],
  'windows/48/0': [-1.26, 0.415],
  'windows/51/1': [0, -0.154],
  'windows/52/5': [0.432, -0.151],
  'windows/53/4': [0.524, 0.24],
  'windows/54/6': [0.015, -0.133],
  'windows/55/2': [0.006, 0.31],
  'paper/16': [2.991, 0.38],
  'annex/12': [0, 0.21],
  'annex/14': [0.55, 0.37],
  'annex/22': [0.55, 0.37],
  'annex/28': [-0.36, 0.95],
  'annex/36': [1.291, 0.518],
  'letters/5': [-0.55, 0.37],
  'letters/17': [0.61, 0.38],
  'quiet/3': [0, 0.316],
  'quiet/4': [0, 0.212],
  'quiet/10': [0.61, 0.38],
  'quiet/30': [0.55, 0.37],
  'fieldguide/11': [1.291, 0.518],
  'fieldguide/12': [-0.57, 0.382],
  'fieldguide/15': [0.61, 0.38],
  'chorus/6': [1.38, 0.43],
  'chorus/7': [1.08, 0.33],
  'chorus/18': [-0.57, 0.382],
  'chorus/21': [-2.32, 0.28],
  'chorus/24': [-1.08, 0.33],
  'steps/1': [0.61, 0.248],
  'steps/14': [-0.97, 0.407],
  'steps/16': [1.95, 0.58],
  'steps/19': [-0.58, 0.55],
  'observatory/4': [2.37, 0.37],
  'shore/13': [-0.93, 0.23],
  'shore/15': [2.37, 0.37],
};
// Each rehearsal can start with shelving, a stool or a wall immediately
// behind the animal. Look for a clear over-the-shoulder view once at entry.
// The ordinary camera takes over as soon as the player moves.
function frameArrival(s, facing, pitch) {
  const f = FORMS[P.form];
  // A few entrances ask the follow camera to turn behind the animal.
  // Cancel that pending turn before framing this specific checkpoint.
  startView(P, f);
  const behind = wrap(facing - PI);
  const view = (arc, rise) => {
    cam.yaw = wrap(behind + arc);
    cam.pitch = Math.min(1.18, pitch + rise);
    updateCamera(P, f, 0, true);
    return cam.d / (cam.dist * f.cam);
  };
  const target = s.source ?? s.key;
  const opening = views[target];
  if (opening) return view(opening[0], opening[1] - pitch);
  const staged = target.startsWith('windows/') && s.pose.length > 5 && !target.startsWith('windows/49/0');
  const shoulder = staged ? Math.min(0.405, (0.346 * innerWidth) / innerHeight) : 0;
  const range = view(shoulder, 0);
  if (range > 0.85 || s.group.key === 'places') return;
  let best = range,
    angle = shoulder,
    lift = 0;
  for (const rise of [0, 0.296, 0.625]) {
    for (const arc of [0, -0.36, 0.36, -0.73, 0.73, -1.37, 1.37]) {
      const test = view(arc, rise) - Math.abs(Math.abs(arc) - shoulder) * 0.237 - rise * 0.352;
      if (test > best) {
        best = test;
        angle = arc;
        lift = rise;
      }
    }
  }
  view(angle, lift);
}
export function developer(api) {
  const { bar, panel } = layout();
  document.title = 'Dev mode · Haven Cat';
  const groups = $('devGroups'),
    list = $('devList'),
    heading = $('devHeading');
  const search = $('devSearch'),
    routes = $('devRoutes');
  let path = 0,
    shelf = 'quick',
    current = null,
    expanded = null,
    data = catalog();
  const regular = new URL(location.href);
  regular.searchParams.delete('dev');
  regular.hash = '';
  for (const a of [$('devExit'), $('devLink')]) {
    a.href = regular.href;
    if (a.id === 'devLink') {
      a.textContent = 'Exit dev mode';
      a.removeAttribute('target');
    }
  }
  const volumes = $('devVolumes');
  const company = ['With Sable', 'With Nettle', 'Alone'];
  for (let i = 0; i < historyCount; i++) {
    routes.add(new Option('Path ' + String.fromCharCode(65 + i) + (company[i] ? ' · ' + company[i] : ''), i));
  }
  for (const title of new Set(data.groups.find((g) => g.key === 'windows').list.map((s) => s.series))) {
    volumes.add(new Option(title, title));
  }
  const seriesPicker = $('devSeries');
  const challenges = data.groups.find((g) => g.key === 'play');
  for (const series of new Set(challenges.list.map((s) => s.series))) {
    const count = challenges.list.filter((s) => s.series === series).length;
    seriesPicker.add(new Option(series + ' · ' + count, series));
  }
  seriesPicker.options[0].text = 'All stories · ' + challenges.list.length;
  seriesPicker.onchange = () => draw();
  volumes.onchange = () => {
    expanded = null;
    draw();
  };
  function changeHistory(n) {
    path = n;
    routes.value = String(n);
    data = catalog(n);
    expanded = null;
  }
  function close() {
    updateBar();
    if (!panel.open) return;
    panel.close();
    api.clear();
    document.body.classList.remove('devPicking');
    $('view').focus({ preventScroll: true });
    document.activeElement?.blur?.();
  }
  function launch(s, record = true) {
    if (!s) return open();
    close();
    if (paused()) closeJournal();
    if (isPlaying()) exit();
    cancelDialogue();
    api.clear();
    document.body.classList.remove('hidden');
    rehearse(s.file());
    api.reset();
    api.continuation.active?.devEnter?.();
    cutNow();
    if (s.pose) {
      const [x, y, z, facing = 0, form = 'cat', pitch = 0.311] = s.pose;
      if (form !== P.form) swapForm();
      P.pos.set(x, y, z);
      P.vel.set(0, 0, 0);
      P.yaw = wrap(facing);
      P.group.position.copy(P.pos);
      P.group.rotation.y = P.yaw;
      P.stanceHeight = P.tread = null;
      P.onGround = true;
      P.vy = P.speed = P.busy = P.call = 0;
      if (s.wet) P.wet = 4;
      cam.tgt.copy(P.pos);
      frameArrival(s, facing, pitch);
    } else if (views[s.source ?? s.key]) {
      // Some worlds restore the animal's pose from a saved perch.
      frameArrival(s, P.yaw, cam.pitch);
    }
    current = { key: s.key, path, catalog: data };
    const hash =
      s.key +
      ((s.group.key === 'windows' || s.source?.startsWith('windows/')) && path ? '@' + (path + 1) : '');
    if (record && location.hash !== '#' + hash) {
      try {
        history.pushState(null, '', '#' + hash);
      } catch {
        location.hash = hash;
      }
    }
    shelf = s.group.key;
    if (shelf !== 'play' || seriesPicker.value !== s.series) seriesPicker.value = '';
    if (volumes.value && volumes.value !== s.root.series) volumes.value = '';
    expanded = s.root.steps ? s.root.key : null;
    search.value = '';
    updateBar();
    api.draw();
    save();
  }
  function selected(follow = false) {
    if (!current) return;
    const cat = current.path === path ? data : current.catalog;
    const start = cat.items.get(current.key);
    if (!follow || !start) return start;
    // A player might have finished a few scenes by hand. Skip from the
    // current beat. Restart still goes to the originally selected moment.
    if (start.group.key === 'windows' && story.book?.focus === 'windows') {
      const r = api.continuation.active?.run;
      if (r) {
        return (
          cat.items.get('windows/' + (r.e + 1) + '/' + r.s) ??
          start.group.list[r.e]?.steps.find((s) => +s.key.split('/')[2] >= r.s) ??
          start.group.list[r.e] ??
          start
        );
      }
    }
    if (start.group.key === 'opening') return start.group.list[story.chapter] ?? start;
    return start;
  }
  function poolFor(s, chapter = false) {
    const g = s.group;
    if (g.key === 'play' && seriesPicker.value && s.series === seriesPicker.value)
      return g.list.filter((row) => row.series === s.series);
    return chapter ? g.list : g.flatten;
  }
  function cycle(dir, chapter = false) {
    const from = selected(true);
    if (!from) return open();
    const pool = poolFor(from, chapter);
    const index = pool.indexOf(chapter ? from.root : from) + dir;
    if (index < 0 || index >= pool.length) return;
    if (current.path !== path) changeHistory(current.path);
    launch(pool[index]);
  }
  function restart() {
    if (!current) return;
    if (path !== current.path) changeHistory(current.path);
    launch(selected());
  }
  function open() {
    if (panel.open) return;
    if (paused()) closeJournal();
    api.clear();
    const here = selected(true);
    // A played track uses the audio clock. Leave the instrument with
    // its usual Escape handler, keeping its last completed phrase.
    if (isPlaying()) exit();
    if (cam.device?.key) cam.device.key('Escape');
    if (current && path !== current.path) changeHistory(current.path);
    document.body.classList.remove('hidden');
    document.body.classList.add('devPicking');
    $('devRestore').hidden = !current;
    if (here && here.group.key === shelf) {
      expanded = here.root.steps ? here.root.key : null;
      if (volumes.value && volumes.value !== here.root.series) volumes.value = '';
    }
    panel.showModal();
    draw();
    const focus =
      list.querySelector('.devSub [aria-current=true]') || list.querySelector('[aria-current=true]');
    if (focus) focus.scrollIntoView({ block: 'nearest' });
    if (matchMedia('(pointer:fine)').matches) search.focus({ preventScroll: true });
    else $('devClose').focus({ preventScroll: true });
  }
  function browse(id) {
    shelf = id;
    if (id === 'play') seriesPicker.value = '';
    search.value = '';
    expanded = null;
    // Direct links to the directory draw when the dialog opens.
    if (panel.open) draw();
  }
  const prev = button(bar, 'dNav', '‹', () => cycle(-1), 'Previous scene ( [ )');
  const menu = button(bar, 'dOpen', 'Dev', open, 'Scene select (F2)');
  el('span', 'dTriangle', menu, '▾');
  const next = button(bar, 'dNav', '›', () => cycle(1), 'Next scene ( ] )');
  const runway = button(bar, 'dRunway', '↺ Runway', restart, 'Return to the glider launch (R)');
  el('kbd', '', runway, 'R');
  function updateBar() {
    const s = selected(),
      pool = s && poolFor(s);
    runway.hidden = (s?.source ?? s?.key) !== 'places/air';
    prev.hidden = next.hidden = !s;
    prev.disabled = !s || pool.indexOf(s) < 1;
    next.disabled = !s || pool.at(-1) === s;
  }
  function line(s, number, inside = false, pic) {
    const row = el('div', 'devRow' + (inside ? ' devSub' : ''), list);
    const b = button(row, 'devPick', null, () => launch(s));
    b.dataset.scene = s.key;
    const playing = (s.group.key !== 'windows' || current?.path === path) && selected(true)?.key === s.key;
    if (playing) b.setAttribute('aria-current', 'true');
    if (s.group.key === 'play' || pic) {
      const img = el('img', 'devStill', b);
      img.alt = '';
      img.loading = 'lazy';
      img.src = asset('dev/' + (pic || s.key.replace('/', '-')) + '.jpg');
    } else el('span', 'devN', b, number);
    const copy = el('span', 'devCopy', b);
    el('strong', '', copy, inside ? s.place : s.title);
    const detail = inside
      ? s.label && s.label !== s.place
        ? s.label
        : ''
      : s.steps && expanded === s.key
        ? ''
        : s.place;
    if (detail) el('span', '', copy, detail);
    el('span', 'devGo', b, '›');
    if (!inside && s.steps?.length > 1) {
      const on = expanded === s.key;
      const more = button(row, 'devMore', s.steps.length + ' scenes ' + (on ? '▴' : '▾'), () => {
        const y = list.scrollTop;
        expanded = on ? null : s.key;
        draw(false);
        list.scrollTop = y;
        const q = list.querySelector('[data-expand="' + s.key + '"]');
        q?.focus({ preventScroll: true });
        if (!on) q?.parentNode.scrollIntoView({ block: 'nearest' });
      });
      more.dataset.expand = s.key;
      more.setAttribute('aria-expanded', String(on));
      more.setAttribute('aria-label', (on ? 'Hide' : 'Show') + ' scenes in ' + s.title);
      if (on) for (const [i, x] of s.steps.entries()) line(x, pad(i + 1), true);
    }
  }
  function spotlight() {
    const grid = el('div', 'devGrid', list);
    for (const [id, pic, title, source] of features) {
      const s = data.items.get(id);
      if (!s) continue;
      const b = button(grid, 'devCard', null, () => launch(s));
      b.dataset.scene = id;
      const img = el('img', '', b);
      img.src = asset('dev/' + pic + '.jpg');
      img.alt = '';
      const copy = el('span', 'devHero', b);
      el('small', '', copy, source);
      el('strong', '', copy, title);
    }
    const note = el('div', 'devGuide', list);
    el('p', '', note, 'Choose a scene to play from that moment. Each jump starts a fresh preview.');
    el(
      'p',
      'devKeys',
      note,
      'F2 opens scene select. Use [ and ] to skip a scene, or hold Shift to skip a chapter.',
    );
  }
  function draw(reset = true) {
    const words = search.value.split(/\s+/).map(normalize).filter(Boolean);
    const q = words.join('');
    const match = (text) => words.every((word) => text.includes(word));
    const play = shelf === 'play';
    seriesPicker.hidden = !play;
    search.placeholder = play ? 'Find a challenge' : 'Search all scenes';
    search.setAttribute('aria-label', play ? 'Find a challenge' : 'Search every scene');
    list.replaceChildren();
    const rebuild = !groups.childElementCount || groups.dataset.path !== String(path);
    if (rebuild) {
      groups.dataset.path = path;
      groups.replaceChildren();
      const side = (key, title, n) => {
        const b = button(groups, 'devSection', null, () => browse(key));
        b.dataset.group = key;
        el('span', '', b, title);
        if (n) el('span', 'devCount', b, n);
        return b;
      };
      side('quick', 'Quick jumps', '✦');
      for (const g of data.groups) {
        if (g.key === 'opening') el('small', 'devGroup', groups, 'Main story');
        if (g.key === 'chorus') el('small', 'devGroup', groups, 'Other stories');
        side(g.key, g.title, g.list.length);
      }
    }
    for (const b of groups.querySelectorAll('button'))
      b.setAttribute('aria-pressed', String((!q || play) && b.dataset.group === shelf));
    const nav = groups.querySelector('[aria-pressed=true]');
    nav?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    $('devHistory').hidden = play || (!q && shelf !== 'windows');
    volumes.hidden = !!q || shelf !== 'windows';
    if (play) {
      let previous = '',
        count = 0;
      const g = data.groups.find((x) => x.key === 'play');
      for (const s of g.list) {
        if (seriesPicker.value && s.series !== seriesPicker.value) continue;
        if (q && !match(indexed(s))) continue;
        if (!seriesPicker.value && s.series !== previous) el('h3', '', list, (previous = s.series));
        line(s, pad(s.number));
        count++;
      }
      heading.textContent = 'Challenges';
      if (!count)
        el(
          'p',
          'devGuide',
          list,
          seriesPicker.value
            ? 'No matches in this story. Try All stories.'
            : 'No challenges match that search.',
        );
    } else if (q) {
      // A shortcut and the challenge and story rows can all point to one
      // checkpoint. Match the title shown on the shortcut, then offer the
      // same destination only once, with the most relevant label.
      const seen = new Set();
      let previous = '',
        hasHistory = false;
      const result = (s, group, card) => {
        const source = s.source || s.key;
        if (seen.has(source)) return;
        seen.add(source);
        if (source.startsWith('windows/')) hasHistory = true;
        if (group !== previous) el('h3', '', list, (previous = group));
        line({ ...s, steps: null, ...card }, pad(s.root.number), false, card?.pic);
      };
      const find = (matches) => {
        for (const [key, card] of cards) {
          const s = data.items.get(key);
          if (s && matches(card.words)) result(s, 'Quick jumps', card);
        }
        for (const g of data.groups) for (const s of g.flatten) if (matches(indexed(s))) result(s, g.title);
      };
      find((text) => text.includes(q));
      if (!seen.size && words.length > 1) find(match);
      $('devHistory').hidden = !hasHistory;
      const count = seen.size;
      heading.textContent = count === 1 ? 'One match' : count + ' matches';
      if (!count) el('p', 'devGuide', list, 'Try a character, a place or the name of a song.');
    } else if (shelf === 'quick') {
      heading.textContent = 'Quick jumps';
      spotlight();
    } else {
      const g = data.groups.find((x) => x.key === shelf);
      heading.textContent = g.title;
      let series = '';
      for (const s of g.list) {
        if (g.key === 'windows' && volumes.value && s.series !== volumes.value) continue;
        if (s.series && series !== s.series) el('h3', '', list, (series = s.series));
        line(s, pad(s.number));
      }
    }
    if (reset) list.scrollTop = 0;
  }
  const route = () => {
    const [id, suffix] = location.hash.slice(1).split('@');
    const n = Number(suffix) - 1;
    changeHistory(Number.isInteger(n) && n > 0 && n < historyCount ? n : 0);
    const s = data.items.get(id);
    if (s) launch(s, false);
    else {
      browse(id === 'play' ? 'play' : 'quick');
      open();
    }
  };
  panel.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  panel.onclick = (e) => {
    if (e.target === panel) close();
  };
  $('devClose').onclick = close;
  $('devRestore').onclick = restart;
  $('devLight').onchange = (e) => {
    if (e.target.value === '') return;
    api.light(Number(e.target.value));
    e.target.value = '';
    close();
    api.draw();
  };
  routes.onchange = () => {
    const was = expanded && data.items.get(expanded);
    changeHistory(+routes.value);
    if (was) expanded = data.groups.find((g) => g.key === 'windows').list[was.number - 1]?.key;
    draw(false);
  };
  search.oninput = () => draw();
  function hotkey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const text = e.target.matches?.('input,textarea,[contenteditable]');
    if (panel.open) {
      e.stopImmediatePropagation();
      if (e.type === 'keyup') return;
      if (e.code === 'Escape' || e.code === 'F2' || (e.code === 'Backquote' && !text)) {
        e.preventDefault();
        if (!e.repeat) close();
      } else if (e.code === 'Enter' && e.target === search) {
        e.preventDefault();
        list.querySelector('[data-scene]')?.click();
      } else if (e.code === 'ArrowDown' && e.target === search) {
        e.preventDefault();
        list.querySelector('[data-scene]')?.focus();
      } else if (e.code === 'Slash' && !text) {
        e.preventDefault();
        search.focus();
      }
      return;
    }
    if (text || e.type !== 'keydown' || e.repeat) return;
    if (e.code === 'KeyR' && !runway.hidden && !paused() && !isPlaying()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      restart();
      return;
    }
    if (['F2', 'Backquote', 'BracketLeft', 'BracketRight'].includes(e.code)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.code.startsWith('Bracket')) cycle(e.code === 'BracketRight' ? 1 : -1, e.shiftKey);
      else open();
    }
  }
  addEventListener('keydown', hotkey, true);
  addEventListener('keyup', hotkey, true);
  addEventListener('popstate', route);
  updateBar();
  return {
    get open() {
      return panel.open;
    },
    start: route,
  };
}

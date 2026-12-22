import { inWall } from './mouse-path.js';
import { storage, devMode } from './play-mode.js';
import { readWallet } from './mana.js';
import { readBook, readLanding, names } from './after-state.js';

// The first two keys belong to the original story and its post-dawn replay.
// Neither file needs to be rewritten or moved just to show the picker.
const keys = ['haven-cat.lights.v2', 'haven-cat.encore.v2', 'haven-cat.slot3.v2', 'haven-cat.slot4.v2'];
const oldKey = 'haven-cat.lights.v1',
  activeKey = 'haven-cat.active.v2';
const useLegacy = (slot, raw) => slot === 0 && (raw === null || raw === 'null');
const validSlot = (slot) => Number.isInteger(slot) && slot >= 0 && slot < keys.length;

function fileName(value) {
  if (typeof value !== 'string') return '';
  const text = value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, '').trim();
  return Array.from(text).slice(0, 24).join('').trimEnd();
}

export function createSaveFiles({ story, flags, chapters, keep, migrate, apply }) {
  // Retain the whole library if a privacy setting or quota blocks local saves
  // mid-session. The player can keep switching files and exporting progress.
  const cache = new Map();
  function read(key) {
    if (story.writing) {
      try {
        cache.set(key, storage.getItem(key));
      } catch {
        story.writing = false;
      }
    }
    return cache.get(key) ?? null;
  }
  function write(key, value) {
    if (story.writing) {
      try {
        // A second tab may have changed this file while we were playing.
        if (key !== activeKey && storage.getItem(key) !== cache.get(key)) story.writing = false;
        else storage.setItem(key, value);
      } catch {
        story.writing = false;
      }
    }
    cache.set(key, value);
  }

  function snapshot({ chapter, flags, name, savedAt, wallet, book, seconds, burrow, landing }) {
    const at = inWall(burrow);
    const perch = !book && readLanding(landing);
    const known = {};
    for (const id of keep) if (flags[id] === true) known[id] = true;
    const dated = Number.isSafeInteger(savedAt) && savedAt > 0 && savedAt <= 8640000000000000;
    return {
      edition: book ? 4 : 3,
      ...(book && { book: readBook(book) }),
      ...(at && { burrow: at }),
      ...(perch && { landing: perch }),
      seconds: Number.isFinite(seconds) && seconds >= 0 && seconds <= 315360000 ? Math.floor(seconds) : 0,
      chapter,
      flags: known,
      wallet: readWallet(wallet),
      name: fileName(name),
      savedAt: dated ? savedAt : null,
    };
  }
  // A damaged or newer save is occupied. Never silently turn it into a new game.
  const unreadable = Symbol('unreadable');
  function load(slot) {
    let raw = read(keys[slot]);
    const original = useLegacy(slot, raw);
    if (original) raw = read(oldKey);
    if (raw === null) return null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.edition > 4) return unreadable;
      const data = migrate(parsed, original);
      return data ? snapshot(data) : unreadable;
    } catch {
      return unreadable;
    }
  }

  let current;
  const live = () =>
    snapshot({
      ...current,
      chapter: story.chapter,
      flags,
      wallet: story.wallet,
      book: story.book,
      burrow: story.burrow,
      landing: story.landing,
      seconds: story.seconds,
    });
  const get = (slot) => (current && slot === story.slot ? live() : load(slot));
  function store(slot, file) {
    write(keys[slot], JSON.stringify(file));
    if (current && slot === story.slot) current = file;
  }
  function select(slot, file) {
    story.slot = slot;
    current = file;
    apply(file);
  }
  function fresh(name) {
    return snapshot({ chapter: 0, flags: {}, name });
  }
  function restore() {
    const requested = Number(read(activeKey));
    const files = keys.map((_, i) => load(i));
    const occupied = (file) => file && file !== unreadable;
    let slot = validSlot(requested) && occupied(files[requested]) ? requested : files.findIndex(occupied);
    if (slot < 0) slot = files.indexOf(null);
    if (slot < 0) {
      // All four files are unreadable. Leave them intact, even on autosave.
      story.writing = false;
      select(0, fresh());
    } else select(slot, files[slot] || fresh());
  }
  function commit(file) {
    store(story.slot, { ...file, savedAt: Date.now() });
  }
  function save() {
    commit(live());
    write(activeKey, String(story.slot));
  }
  function checkpoint() {
    // Compare normalized snapshots, including play time. A hidden tab
    // can update its own slot without changing the next file to resume.
    const file = live();
    if (JSON.stringify(current) !== JSON.stringify(file)) commit(file);
  }
  function switchStory(slot, name) {
    if (!validSlot(slot)) return false;
    if (slot === story.slot) return true;
    const file = load(slot);
    if (file === unreadable) return false;
    checkpoint();
    select(slot, file || fresh(name));
    if (file) write(activeKey, String(slot));
    else save();
    return true;
  }
  function newGame() {
    apply(null);
    save();
  }
  function listSaves() {
    return keys.map((_, slot) => {
      const file = get(slot);
      const chapter = file?.chapter ?? null;
      return {
        slot,
        active: !!current && slot === story.slot,
        empty: file === null,
        unavailable: file === unreadable,
        name: file?.name || '',
        savedAt: file?.savedAt ?? null,
        chapter,
        mana: file?.wallet?.cash ?? null,
        seconds: file?.seconds ?? 0,
        book: file?.book ? names[file.book.focus] : null,
        title: chapter === null ? '' : file.book?.reminder || chapters[chapter]?.title || 'Dawn at Lighthaven',
      };
    });
  }
  // The title can inspect slots before we have a player. Do not manufacture
  // a file or update its timestamp by opening Settings or the file picker.
  function titleFiles() {
    const files = listSaves();
    const preferred = current ? story.slot : Number(read(activeKey));
    const occupied = (f) => !f.empty && !f.unavailable;
    const last = files.find((f) => f.slot === preferred && occupied(f)) || files.find(occupied);
    return { files, last, free: files.find((f) => f.empty) };
  }
  function beginFile(slot, empty, restart = false) {
    if (!validSlot(slot)) return false;
    if (current && slot === story.slot) {
      if (empty) return false;
      if (restart) newGame();
      return true;
    }
    // Another tab can have taken an empty slot while this menu was open.
    const file = load(slot);
    if (file === unreadable || (file === null) !== empty) return false;
    select(slot, restart || !file ? fresh(file?.name) : file);
    if (!file || restart) save();
    else write(activeKey, String(slot));
    return true;
  }
  function renameSave(slot, name) {
    if (!validSlot(slot) || typeof name !== 'string') return false;
    const file = get(slot);
    if (!file || file === unreadable) return false;
    const label = fileName(name);
    if (label !== file.name) store(slot, { ...file, name: label, savedAt: file.savedAt ?? Date.now() });
    return true;
  }
  function exportSave(slot = story.slot) {
    const file = validSlot(slot) && get(slot);
    if (!file || file === unreadable) throw Error('Choose a saved story to export.');
    return JSON.stringify({ game: 'haven-cat', ...file }, null, 2);
  }
  function importSave(slot, text) {
    if (!validSlot(slot) || get(slot) !== null) throw Error('Choose an empty file first.');
    const invalid = 'Choose a valid Haven Cat save file.';
    if (typeof text !== 'string' || text.length > 524288) throw Error(invalid);
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw Error(invalid);
    }
    if (
      parsed?.game !== 'haven-cat' ||
      ![3, 4].includes(parsed.edition) ||
      !migrate(parsed) ||
      typeof parsed.name !== 'string' ||
      Object.entries(parsed.flags).some(([key, value]) => !keep.has(key) || value !== true)
    ) {
      throw Error(invalid);
    }
    let file;
    try {
      file = snapshot(parsed);
    } catch {
      throw Error(invalid);
    }
    store(slot, { ...file, savedAt: file.savedAt ?? Date.now() });
    if (!current) return true;
    // Keep automatic resume on the current slot, even when the user
    // imported a backup before the first checkpoint of a new story.
    const raw = cache.get(keys[story.slot]);
    if ((useLegacy(story.slot, raw) ? cache.get(oldKey) : raw) === null) save();
    else write(activeKey, String(story.slot));
    return true;
  }
  function rehearse(data) {
    if (!devMode) throw Error('Open dev mode to preview a chapter.');
    const file = snapshot({ ...data, name: 'Dev preview' });
    select(0, file);
    save();
  }
  return {
    save,
    checkpoint,
    restore,
    switchStory,
    newGame,
    titleFiles,
    beginFile,
    listSaves,
    renameSave,
    exportSave,
    importSave,
    rehearse,
  };
}

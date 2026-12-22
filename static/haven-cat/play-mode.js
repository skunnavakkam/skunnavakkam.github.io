// Rehearsals live entirely in this page. The active slot, old migration
// keys and high scores use the same isolated store as the four save files.
export const devMode = typeof location !== 'undefined' && new URLSearchParams(location.search).has('dev');
const scratch = new Map();
export const storage = {
  getItem(key) {
    if (devMode) {
      if (scratch.has(key)) return scratch.get(key);
      if (!key.startsWith('haven.')) return null;
    }
    // Respect existing audio, steering and rendering preferences on entry.
    return localStorage.getItem(key);
  },
  setItem(key, value) {
    if (devMode) scratch.set(key, String(value));
    else localStorage.setItem(key, value);
  },
};

// A campaign is optional and starts in the same slot as the original ending.
// Before accepting it the file is still a normal edition 3 save.
import { readThread as windows } from './windows-state.js';

import { readThread as quiet } from './quiet-state.js';
import { readThread as letters } from './letters-state.js';
import { readThread as supper } from './supper-state.js';
import { readThread as fieldguide } from './fieldguide-state.js';
import { readThread as annex } from './annex-state.js';
import { readThread as chorus } from './chorus-state.js';
import { readThread as paper } from './paper-state.js';
import { readThread as orchard } from './orchard-state.js';
import { readThread as observatory } from './observatory-state.js';
import { readThread as shore } from './shore-state.js';
import { readThread as steps } from './steps-state.js';
export const bindings = {
  windows,
  quiet,
  steps,
  shore,
  observatory,
  orchard,
  paper,
  chorus,
  annex,
  fieldguide,
  supper,
  letters,
};
export const names = {
  shore: 'An Inch of Sea',
  observatory: 'The Last Showing',
  steps: 'The Hundred Steps',
  orchard: 'The Borrowed Orchard',
  paper: 'A City of Paper',
  chorus: 'The Back Row',
  windows: 'The Window Society',
  quiet: 'The Bell War',
  letters: 'Dead Letters',
  annex: 'The House Below',
  supper: 'The Long Table',
  fieldguide: 'The Field Guide',
};

export function readLanding(raw) {
  return Array.isArray(raw) && raw.length === 7 && raw.every(Number.isFinite) ? raw.slice() : null;
}

export function readBook(raw) {
  const focus = raw?.focus ?? 'windows';
  // An older cached build must leave a newer campaign intact.
  if (
    typeof focus !== 'string' ||
    !Object.hasOwn(bindings, focus) ||
    Object.keys(raw?.routes ?? {}).some((name) => !Object.hasOwn(bindings, name))
  )
    throw Error('Unknown part of this story.');
  const routes = {};
  for (const [name, read] of Object.entries(bindings)) {
    if (name === 'windows' || name === focus || raw?.routes?.[name]) routes[name] = read(raw?.routes?.[name]);
  }
  return {
    focus,
    phase: Number.isFinite(raw?.phase) && raw.phase >= 0 && raw.phase <= 5 ? raw.phase : 5,
    reminder: typeof raw?.reminder === 'string' ? raw.reminder.slice(0, 72) : '',
    // Grounded pose. Ignore the camera and landing together for old saves.
    landing: readLanding(raw?.landing),
    routes,
  };
}

// Some installations come down when a character packs them away.
// Keep the broad phase, camera rays and optional walking map in sync.
import { colliders, solid } from './engine.js';
import { indexWorld } from './player.js';
import { clearPaths } from './paths.js';

export function contacts() {
  const pieces = new Set();
  function reset() {
    indexWorld();
    clearPaths();
  }
  return {
    box(...bounds) {
      const c = solid(...bounds);
      pieces.add(c);
      return c;
    },
    round({ x, y, z }, r, h, offset = 0) {
      const c = this.box(x - r, z - r, x + r, z + r, y + offset + h, y + offset);
      Object.assign(c, { outer: r, cx: x, cz: z });
      return c;
    },
    mount() {
      if (pieces.size) reset();
    },
    clear() {
      if (!pieces.size) return;
      for (let i = colliders.length - 1; i >= 0; i--) if (pieces.has(colliders[i])) colliders.splice(i, 1);
      reset();
      pieces.clear();
    },
  };
}

import { rainRoom } from './annex-rain.js';
import { printRoom } from './annex-below.js';
import { sfx } from './engine.js';
import { dialog } from './hud.js';
import { resumePerch } from './player.js';
import { releaseGroup } from './annex-art.js';
import { landing, origin } from './annex-layout.js';
import { buildFloor, arrive } from './annex-floor.js';
import { invitation } from './annex-rooms.js';
import { waterRoom } from './annex-sea.js';
import { upperRoom } from './annex-upper.js';
export { readThread } from './annex-state.js';

import { information } from './annex-journal.js';

export function createThread(ctx) {
  const entry = invitation(ctx);
  const built = [];
  let area = null;
  function forget(level) {
    const deck = built[level];
    if (!deck) return;
    deck.group.removeFromParent();
    releaseGroup(deck.group);
    built[level] = null;
  }
  function go(level, resume = false) {
    if (level < 0) {
      ctx.state.visit = null;
      area?.exit();
      area = null;
      arrive(ctx, -19.814, 29.46, -Math.PI / 2);
      ctx.save();
      return;
    }
    const returning = area && area.level > level;
    // Keep the landing just left warm for a quick return trip.
    for (let k = 0; k < built.length; k++) if (k !== level && k !== area?.level) forget(k);

    area = built[level] ??= buildFloor(ctx, level, (r) => {
      if (level === 0) upperRoom(r, go);
      if (level === 1) waterRoom(r, go);
      if (level === 2) printRoom(r, go);
      if (level === 3) rainRoom(r, go);
    });
    ctx.state.floor = level;
    if (!resume) ctx.state.visit = { landing: null };
    ctx.state.seen[level] |= 1 << 5;
    area.enter();
    const [x, z] = origin(level, returning && level !== 2 ? 11 : 5);
    if (returning && level === 2) arrive(ctx, x + 4.134, z + 2.963, -Math.PI / 2);
    else if (returning) arrive(ctx, x + 1.796, z + 4.17, Math.PI + 0.459);
    else if (level === 0) arrive(ctx, x + 1.023, z + 2.86, Math.PI + 0.297);
    else arrive(ctx, x + 3.972, z + 3.781, Math.PI + 0.814);
    if (resume) {
      resumePerch(ctx.state.visit.landing, area);
      return;
    }
    ctx.save();
    sfx.power();
  }
  function meet() {
    const begin = () => {
      if (!ctx.active) ctx.follow();
      ctx.state.met = true;
      go(ctx.state.floor);
    };
    if (ctx.state.met && ctx.active) return begin();
    if (ctx.state.met)
      return ctx.ask(
        'Cantor',
        'Ride down again? Your other work will keep.',
        [
          ['ride', 'Go below'],
          ['no', 'Stay here'],
        ],
        (answer) => {
          if (answer === 'ride') begin();
        },
      );
    ctx.say(
      [
        ['A voice in the wall', 'Is anybody up there?'],
        ['Brine', 'There. You heard her too.'],
        ['You', 'Wasn’t that you?'],
        ['Brine', 'I’m the one holding the door. That voice came from three floors below us.'],
      ],
      () =>
        ctx.ask(
          'Brine',
          'Come down to the old hotel works? You can come straight back.',
          [
            ['yes', 'Get in the dumbwaiter'],
            ['no', 'Stay in Cantor'],
          ],
          (answer) => {
            if (answer === 'yes') begin();
          },
        ),
    );
  }
  function sync() {
    if (area) {
      area.exit();
      area = null;
      if (ctx.P.pos.x > 285) arrive(ctx, -19.814, 29.46, -Math.PI / 2);
      ctx.invalidate?.();
    }
    if (!ctx.awake) built.forEach((_, i) => forget(i));
    else if (ctx.active && ctx.state.visit) go(ctx.state.floor, true);
  }
  function action() {
    if (dialog.open || ctx.P.busy || ctx.P.resting) return null;
    if (area) return area.action();
    const { x, y, z } = ctx.P.pos;
    if (x > -20.34 && x < -18.767 && y < 0.392 && Math.hypot(x - landing[0], z - landing[1]) < 1.172)
      return {
        label: ctx.state.met ? 'Ride the dumbwaiter' : 'Listen at the dumbwaiter',
        use: meet,
        highlight: entry.highlight,
      };
    return null;
  }
  return {
    devEnter: () => go(ctx.state.floor),
    goHome() {
      if (area) go(-1);
    },
    sync,
    action,
    update(dt, t) {
      entry.update(dt, t, !!area);
      if (area && !ctx.active) sync();
      area?.update(dt, t);
    },
    call() {
      if (area && !dialog.open) area.call();
    },
    info() {
      return information(ctx.state, area);
    },
    indoor() {
      return !!area;
    },
    get frame() {
      return (dialog.open && area?.viewpoint) || null;
    },
    dispose() {
      sync();
      releaseGroup(ctx.group);
      built.length = 0;
    },
  };
}

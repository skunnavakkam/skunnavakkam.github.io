import { sfx } from './engine.js';
import { route } from './paths.js';
import { dialog } from './hud.js';
import { annexFloor } from './annex-space.js';
import { door, curb, span } from './paper-plan.js';
import { makeFloor, arrive, entrance } from './paper-floor.js';
import { PrintShop } from './paper-cut.js';
import { invitation, booth } from './paper-gate.js';
import { night } from './paper-sky.js';
import { downtown } from './paper-town.js';
import { campus } from './paper-campus.js';
import { works } from './paper-works.js';
import { garden } from './paper-garden.js';
import { bay } from './paper-bay.js';
import { hillside } from './paper-hills.js';
import { flying } from './paper-wing.js';
import { tracks } from './paper-car.js';
import { railway } from './paper-rail.js';
import { mechanics } from './paper-sound.js';
import { story, information } from './paper-story.js';
export { readThread } from './paper-state.js';

function town(ctx, shop, leave) {
  const a = makeFloor(ctx, shop);
  night(a);
  tracks(a);
  downtown(a);
  campus(a);
  works(a);
  bay(a);
  hillside(a);
  garden(a);
  booth(a, leave);
  a.sound = mechanics(a);
  a.rail = railway(a);
  a.air = flying(a);
  a.story = story(a);
  // All fixed architecture, set dressing and brass work share a print
  // run. Once the GPU buffers exist, discard the construction sheets.
  a.plate.bake(a.group, 'The fixed streets');
  a.plate.batches = {};
  a.plate = null;
  return a;
}
export function createThread(ctx) {
  const shop = new PrintShop(),
    paper = invitation(ctx, shop);
  let area = null,
    mounted;
  function leave() {
    if (!area) return;
    area.exit();
    area = null;
    ctx.state.inside = false;
    arrive(ctx, [...curb, 0, 0], true);
    ctx.save();
    sfx.page();
    if (mounted.story.is('done')) ctx.leave();
  }
  function go(resume = false) {
    area = mounted ??= town(ctx, shop, leave);
    ctx.state.inside = true;
    area.enter();
    if (resume) area.restore();
    else arrive(ctx, entrance);
  }
  function visit() {
    const begin = () => {
      if (!ctx.active) ctx.follow();
      if (!area) go();
      ctx.save();
      sfx.page();
    };
    const offer = () =>
      ctx.ask(
        'The paper city',
        'Come to the Night Fair? You can step out again at the ticket booth.',
        [
          ['yes', 'Ride into the model'],
          ['no', 'Stay here'],
        ],
        (answer) => {
          if (answer === 'yes') begin();
        },
      );
    if (ctx.awake && ctx.active) return begin();
    if (ctx.awake) return offer();
    ctx.say(
      [
        ['You', 'The wheels are turning.'],
        ['A small voice', 'Wait for me! I’ve got TWO tickets.'],
        ['You', 'Something the size of a dried pea comes scrambling out of a paper window.'],
      ],
      offer,
    );
  }
  function sync() {
    if (area) {
      const local = annexFloor() === area;
      area.exit();
      area = null;
      if (local && ctx.P.pos.x > 710 && (!ctx.active || !ctx.state.inside)) arrive(ctx, [...curb, 0, 0], true);
    }
    if (ctx.active && ctx.state.inside) go(true);
  }
  return {
    sync,
    // Only an explicit return dismisses the fair. File changes reset
    // the player to campus before syncing the new saved location.
    goHome() {
      if (!area) return;
      area.exit();
      area = null;
      ctx.state.inside = false;
      ctx.save();
    },
    indoor() {
      return !!area;
    },
    update(dt, t) {
      if (area && !ctx.active) sync();
      if (area) area.update(dt);
      else paper.update(t);
    },
    action() {
      if (dialog.open || ctx.P.busy || ctx.P.resting) return null;
      if (area) return area.action();
      const { x, y, z } = ctx.P.pos;
      if (ctx.P.onGround && !route.points.length && y < 0.443 && z > -20.86 && span([x, z], door) < 1.109)
        return {
          label: ctx.awake ? 'Return to the Night Fair' : 'Inspect the paper tram',
          use: visit,
          highlight: paper.highlight,
        };
      return null;
    },
    call() {
      if (area && !dialog.open) area.call();
    },
    get frame() {
      return area?.frame;
    },
    info() {
      return information(ctx, area);
    },
    dispose() {
      area?.exit();
      area = mounted = null;
      ctx.group.clear();
    },
  };
}

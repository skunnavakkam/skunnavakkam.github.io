import { sfx } from './engine.js';
import { dialog } from './hud.js';
import { route } from './paths.js';
import { annexFloor } from './annex-space.js';
import { hillFloor, arrive } from './observatory-floor.js';
import { hook, span, gate } from './observatory-plan.js';
import { hillside, invitation } from './observatory-hill.js';
import { building } from './observatory-house.js';
import { pageInfo, end } from './observatory-book.js';
import { projector, teachingRig } from './observatory-sky.js';
import { company } from './observatory-animals.js';
import { machines } from './observatory-machines.js';
import { northDome } from './observatory-north.js';
import { tomorrow } from './observatory-morning.js';
import { story, notes } from './observatory-story.js';
export { readThread } from './observatory-state.js';

function observatory(ctx, back) {
  const a = hillFloor(ctx);
  hillside(a);
  building(a);
  machines(a);
  northDome(a);
  projector(a);
  a.props.rig = teachingRig(a);
  tomorrow(a);
  a.people = company(a);
  a.script = story(a, back);
  a.compile();
  return a;
}
const returnSpot = [14.192, 4.098, 0.031, 0.209];
export function createThread(ctx) {
  const invitationCase = invitation(ctx);
  let hill = null,
    area = null;
  function back() {
    if (!area) return;
    area.exit();
    area = null;
    ctx.state.inside = false;
    arrive(ctx, returnSpot, true);
    ctx.save();
    sfx.page();
    if (ctx.state.step === end) ctx.leave();
  }
  function enter(resume) {
    area = hill ??= observatory(ctx, back);
    ctx.state.inside = true;
    area.enter();
    if (resume) area.restore();
    else {
      arrive(ctx, gate);
      area.remember(true);
      area.watch([0, 20.22, 0.91], [0, 8.592, 2.831], 59, 48, 0.923);
    }
  }
  function board() {
    if (!ctx.awake || !ctx.active) ctx.follow();
    if (!area) enter(!!ctx.state.perch);
    ctx.save();
    sfx.page();
  }
  function visit() {
    const offer = () =>
      ctx.ask(
        'The hill van',
        'The instrument case is going up to Sea Gate. You can ride back down whenever you like.',
        [
          ['yes', 'Ride up to the observatory'],
          ['no', 'Stay at registration'],
        ],
        (key) => {
          if (key === 'yes') board();
        },
      );
    if (ctx.awake && ctx.active) {
      board();
      return;
    }
    if (ctx.awake) {
      offer();
      return;
    }
    ctx.say(
      [
        ['You', 'There are little stars on the ceiling. I try to catch one.'],
        ['A voice in the case', 'That one belongs to the museum. You can have the crooked ones.'],
        ['You', 'A mouse sticks out a paw. I shake it before I remember what paws are for.'],
        ['Oona', 'They’re closing the planetarium. I’ve come for the spare lamps and two extra hands.'],
      ],
      offer,
    );
  }
  function sync() {
    if (area) {
      const owned = annexFloor() === area && area.accepts(ctx.P.pos.x, ctx.P.pos.y, ctx.P.pos.z);
      area.exit();
      area = null;
      if (owned && (!ctx.state.inside || !ctx.active)) arrive(ctx, returnSpot, true);
    }
    if (ctx.active && ctx.state.inside) enter(true);
  }
  return {
    sync,
    goHome() {
      if (!area) return;
      area.exit();
      area = null;
      ctx.state.inside = false;
      ctx.state.perch = null;
      ctx.save();
    },
    indoor: () => !!area,
    update(dt, t) {
      if (area && !ctx.active) sync();
      if (area) area.update(dt);
      else invitationCase.update(t);
    },
    action() {
      if (dialog.open || ctx.P.busy || ctx.P.resting) return null;
      if (area) return area.action();
      const { x, y, z } = ctx.P.pos;
      if (
        !ctx.P.onGround ||
        y > 0.494 ||
        z < 2.954 ||
        route.points.length ||
        span([x, z], [hook[0], hook[1] + 0.2]) > 1.083
      )
        return null;
      return {
        label: ctx.awake ? 'Return to Sea Gate' : 'Look in the star case',
        use: visit,
        highlight: invitationCase.highlight,
      };
    },
    call: () => area?.call(),
    get frame() {
      return area?.frame;
    },
    info() {
      return pageInfo(ctx.state, (n) => notes(ctx.state, n));
    },
    dispose() {
      area?.exit();
      hill = area = null;
      ctx.group.clear();
    },
  };
}

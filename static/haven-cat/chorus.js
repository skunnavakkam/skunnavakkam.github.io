import { rayColliders } from './engine.js';
import { cam } from './camera.js';
import { dialog } from './hud.js';
import { T, at, fittings, assemble, release } from './chorus-art.js';
import { band } from './chorus-band.js';
import { consoleCase } from './chorus-instruments.js';
import { props } from './chorus-props.js';
import { theatre, conversation, lastChair } from './chorus-theatre.js';
import { sit } from './chorus-session.js';
import { createAudio } from './chorus-audio.js';
import { concert } from './chorus-story.js';
export { readThread } from './chorus-state.js';

const sprites = { ...band, ...props, console: consoleCase };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export function createThread(ctx) {
  const { group, P } = ctx;
  const sound = createAudio();
  const actors = new Map();
  let shop, halo, waiting, session, last, known, drape, shot;
  let stands = [];
  const near = () => Math.abs(P.pos.x - 17.917) < 6.6 && Math.abs(P.pos.z - 31.385) < 6.6;
  function retire(key) {
    const { root, sculpt } = actors.get(key);
    sculpt.dispose?.();
    release(root);
    actors.delete(key);
  }
  function dropShot() {
    shot?.leave?.();
    shot = null;
  }
  function place(node, animate = false) {
    const [x, y, z, yaw = 0] = node.at;
    let part = actors.get(node.key);
    if (
      part &&
      (part.node.kind !== node.kind ||
        part.node.paint.voice !== node.paint.voice ||
        part.node.paint.design !== node.paint.design)
    ) {
      retire(node.key);
      part = null;
    }
    if (!part) {
      const root = at(x, y, z, yaw, group);
      root.name = 'Band · ' + node.key;
      const local = at(0, 0, 0, 0, root);
      const sculpt = sprites[node.kind](local, shop.m, node.paint);
      assemble(local);
      actors.set(node.key, (part = { node, root, local, sculpt, wave: 0 }));
    }
    part.node = node;
    part.root.position.set(x, y, z);
    part.root.rotation.y = yaw;
    part.local.scale.setScalar(node.paint.scale ?? 1);
    part.sculpt.paint?.(node.paint);
    part.wave = animate && last === node.key ? 0.417 : 0;
  }
  function closeTo([x, , z], radius) {
    return (P.pos.x - x) ** 2 + (P.pos.z - z) ** 2 < radius * radius;
  }
  function nearbyStands(refresh = false) {
    for (const n of stands) {
      const here = actors.has(n.key);
      if (!here && closeTo(n.at, 8.1)) place(n);
      else if (here && !closeTo(n.at, 13.8)) retire(n.key);
      else if (here && refresh) place(n);
    }
    const present = ctx.active && ctx.state.step >= 5 && closeTo([-24.1, 0, 40.5], 23);
    if (present && !drape) {
      drape = at(-24.787, 0.311, 40.5, Math.PI / 2, group);
      theatre(drape, shop.m);
      assemble(drape);
    }
    if (drape) drape.visible = present;
  }
  function build(nodes, animate = false) {
    dropShot();
    if (!ctx.active && !near() && !shop) {
      waiting = nodes;
      return;
    }
    waiting = null;
    if (!shop) {
      shop = fittings();
      halo = new T.Sprite(shop.m.halo);
      halo.visible = false;
      group.add(halo);
    }
    for (const key of actors.keys()) if (!nodes.some((node) => node.key === key)) retire(key);
    stands = [];
    for (const node of nodes) {
      if (node.key.startsWith('again')) stands.push(node);
      else place(node, animate);
    }
    nearbyStands(true);
  }
  const story = concert(ctx, {
    build,
    curtain() {
      dropShot();
      const seat = actors.get('seat');
      if (seat) shot = lastChair(P, seat, actors, shop.m);
    },
    sing(key, spec, done) {
      if (session || cam.device || !ctx.active || !actors.has(key)) return;
      session = sit(ctx, actors.get(key), spec, sound, (outcome) => {
        session = null;
        if (outcome) done(outcome);
      });
    },
    listen: sound.listen,
    pluck(voice, pitch, lane) {
      sound.warm();
      sound.strike(voice, pitch, lane);
    },
  });
  function update(dt, t) {
    if (waiting && near()) build(waiting);
    if (!halo) return;
    halo.visible = false;
    if (shot && (!dialog.open || session || !ctx.active)) dropShot();
    if (ctx.active) nearbyStands();
    const pulse = session?.update() ?? 0;
    if (!session && !dialog.open && ctx.active) story.walk?.(dt);
    shot?.tick?.(dt);
    let nearest,
      limit = 8.3;
    for (const a of actors.values()) {
      const { node, root, sculpt } = a;
      const dx = root.position.x - P.pos.x,
        dz = root.position.z - P.pos.z;
      const d = dx * dx + dz * dz;
      root.visible = d < (node.paint.range ?? 12.5) ** 2;
      if (!root.visible) continue;
      a.wave = Math.max(0, a.wave - dt);
      const wave = calm.matches ? 0 : Math.sin((a.wave * Math.PI) / 0.417);
      sculpt.tick?.(dt, t, node.paint, wave, shot?.at ?? P.pos, calm.matches || d > 6.25 ? 0 : pulse);
      if (node.paint.song !== undefined && d < limit) {
        nearest = node.paint.song;
        limit = d;
      }
    }
    if (ctx.active && !session && nearest !== undefined && known !== nearest) {
      known = nearest;
      sound.warm(known);
    }
  }
  function action() {
    if (session || P.busy > 0 || !P.onGround || P.hot || P.resting || P.swimming) return null;
    const p = P.pos,
      cat = P.form === 'cat';
    let found,
      limit = 1.46;
    const eye = p.y + (cat ? 0.327 : 0.093);
    for (const a of actors.values()) {
      const { node } = a;
      if (!node.use) continue;
      const [x, y, z] = node.at,
        dx = x - p.x,
        dz = z - p.z;
      const d = dx * dx + dz * dz;
      if (
        d >= limit ||
        d > (node.paint.reach ?? (ctx.active ? 0.943 : 0.814)) ** 2 ||
        y - p.y > (cat ? 0.94 : 0.431) ||
        p.y - y > 0.7
      )
        continue;
      const target = y + 0.078;
      if (target > eye && rayColliders(p.x, eye, p.z, 0, 1, 0, target - eye) < target - eye) continue;
      if (rayColliders(p.x, Math.max(eye, target), p.z, dx, Math.min(0, target - eye), dz, 1) < 1) continue;
      found = a;
      limit = d;
    }
    if (!found) return null;
    const { sculpt, node } = found;
    return {
      label: node.label,
      use() {
        if (session) return;
        last = node.key;
        node.use();
        if (ctx.active && dialog.open && node.kind in band && actors.get(node.key) === found && !calm.matches)
          shot = { frame: conversation(P, found, actors) };
      },
      highlight(t) {
        const [x, y, z] = node.at;
        halo.visible = true;
        halo.position.set(x, y + (sculpt.height ?? 0.137) * (node.paint.scale ?? 1), z);
        halo.scale.setScalar(0.321 + (calm.matches ? 0 : Math.sin(3.61 * t) * 0.025));
      },
    };
  }
  function clear() {
    dropShot();
    session?.clear();
    session = waiting = known = last = null;
    sound.reset(!ctx.active);
    for (const key of actors.keys()) retire(key);
    stands = [];
    if (drape) drape.visible = false;
  }
  return {
    info: story.info,
    sync() {
      clear();
      story.sync();
    },
    action,
    update,
    call() {
      if (!session) story.call?.();
    },
    get frame() {
      return session?.frame ?? shot?.frame;
    },
    dispose() {
      clear();
      sound.reset(true);
      if (drape) release(drape);
      halo?.removeFromParent();
      shop?.dispose();
      drape = halo = shop = null;
    },
  };
}

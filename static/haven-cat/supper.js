import { special } from './supper-feast-ware.js';
import { furniture as dining } from './supper-table.js';
import { tools } from './supper-tools.js';
import { china } from './supper-china.js';
import { THREE as T, rayColliders, sfx } from './engine.js';
import { at } from './details.js';
import { openKitchen } from './supper-kitchen.js';
import { angle } from './supper-places.js';
import { kitchenWare, enamel } from './supper-ware.js';
import { boards } from './supper-board.js';
export { readThread } from './supper-state.js';

const shapes = { ...boards, ...china, ...tools, ...dining, ...special };
function reaches(player, station, current, active) {
  const [x, y, z] = station.at,
    p = player.pos;
  const cat = player.form === 'cat';
  const dx = x - p.x,
    dz = z - p.z,
    dy = y - p.y;
  const d2 = dx * dx + dz * dz;
  if (d2 >= current || d2 > (active ? 0.953 : 0.706) ** 2 || dy > (cat ? 0.952 : 0.445) || dy < -0.646)
    return false;
  if (station.paint.under && (cat || p.z < 46.602 || p.y > 0.19)) return false;
  const eye = p.y + (cat ? 0.337 : 0.092),
    target = y + 0.084;
  // Look up before reaching onto a table. Coming back down, cast a
  // diagonal from the player's real height. No action through the tabletop.
  if (target > eye && rayColliders(p.x, eye, p.z, 0, 1, 0, target - eye) < target - eye) return false;
  if (rayColliders(p.x, Math.max(eye, target), p.z, dx, Math.min(0, target - eye), dz, 1) < 1) return false;
  return true;
}
export function createThread(ctx) {
  const group = ctx.group,
    P = ctx.P;
  const furniture = new Map();
  let halo, ware, nearest, lastHand, dormant;
  const nearPantry = () => Math.abs(P.pos.x) < 8 && Math.abs(P.pos.z - 36.4) < 8;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function retire(name) {
    const { root, sculpt } = furniture.get(name);
    sculpt.dispose?.();
    root.traverse((child) => {
      if (child.geometry && !child.isSprite && !child.userData.borrowed) child.geometry.dispose();
    });
    root.removeFromParent();
    furniture.delete(name);
  }
  function setTable(nodes, motion) {
    // A new school day needn't allocate a kitchen on the far side of campus.
    if (!ware && !ctx.active && !nearPantry()) {
      dormant = nodes;
      return;
    }
    dormant = null;
    if (!ware) {
      ware = kitchenWare();
      halo = new T.Sprite(ware.m.halo);
      group.add(halo);
    }
    halo.visible = false;
    nearest = null;
    const occupied = new Set(nodes.map((n) => n.key));
    for (const name of furniture.keys()) if (!occupied.has(name)) retire(name);
    for (const node of nodes) {
      let old = furniture.get(node.key);
      if (old && old.node.kind !== node.kind) {
        retire(node.key);
        old = null;
      }
      const [x, y, z, yaw = 0] = node.at;
      if (!old) {
        const root = at(x, y, z, yaw, group);
        root.name = 'Supper · ' + node.key;
        const local = at(0, 0, 0, 0, root);
        const sculpt = shapes[node.kind](local, ware.m, node.paint);
        enamel(local, sculpt.loose);
        furniture.set(node.key, (old = { node, root, local, sculpt, impulse: 0 }));
      }
      old.root.position.set(x, y, z);
      old.root.rotation.y = yaw;
      old.local.scale.setScalar(node.paint.scale ?? 1);
      old.node = node;
      old.sculpt.paint?.(node.paint);
      old.impulse = motion && lastHand === node.key && !calm ? 0.468 : 0;
    }
    if (motion === 'steam' || motion === 'ladle') sfx.splash(0.281);
    else if (motion === 'serve') sfx.ok();
    else if (motion === 'flip') sfx.jump();
    else if (motion && motion !== 'touch') sfx.move();
  }
  const kitchen = openKitchen(ctx, setTable);
  function update(dt, t) {
    if (dormant && nearPantry()) setTable(dormant);
    if (!halo) return;
    halo.visible = false;
    for (const part of furniture.values()) {
      const { node, root, sculpt } = part;
      const x = root.position.x - P.pos.x,
        z = root.position.z - P.pos.z;
      root.visible = x * x + z * z < (node.paint.range ?? 16) ** 2;
      if (!root.visible) continue;
      part.impulse = Math.max(0, part.impulse - dt);
      const move = Math.sin((Math.PI * part.impulse) / 0.468);
      const hand = node.paint.arms && x * x + z * z < 0.992 ? angle(node.at, P.pos, node.paint.arms) : -1;
      sculpt.tick?.(dt, t, node.paint, move, hand, P.pos);
    }
  }
  function action() {
    if (!P.onGround || P.busy > 0 || P.resting || P.swimming || P.hot) return null;
    let limit = 1;
    nearest = null;
    for (const part of furniture.values()) {
      const { node } = part;
      if (!node.use || !reaches(P, node, limit, ctx.active)) continue;
      nearest = part;
      const [x, , z] = node.at;
      limit = (x - P.pos.x) ** 2 + (z - P.pos.z) ** 2;
    }
    if (!nearest) return null;
    const { node, sculpt } = nearest;
    return {
      label: node.label,
      use() {
        lastHand = node.key;
        node.use();
      },
      highlight(t) {
        if (!halo) return;
        const [x, y, z] = node.at;
        halo.visible = true;
        halo.position.set(x, y + (sculpt.height ?? 0.12) * (node.paint.scale ?? 1), z);
        halo.scale.setScalar(0.357 + 0.028 * (calm ? 0 : Math.sin(3.64 * t)));
      },
    };
  }
  return {
    sync() {
      // A different save can be at the very same dish with different
      // fillings. Discard static decorations as well as transient poses.
      for (const name of furniture.keys()) retire(name);
      lastHand = dormant = null;
      kitchen.sync();
    },
    info: kitchen.info,
    action,
    update,
    dispose() {
      for (const name of furniture.keys()) retire(name);
      halo?.removeFromParent();
      ware?.dispose();
      halo = ware = nearest = dormant = null;
    },
  };
}

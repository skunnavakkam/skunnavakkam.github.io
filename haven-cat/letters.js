// World-facing edge. The post stays shut until the player chooses to follow it.
import { rayColliders, sfx } from './engine.js';
import { openPost } from './letters-office.js';
import { makeOfficeArt } from './letters-art.js';

export { readThread } from './letters-state.js';

function nearest(sites, P, calling = false) {
  if (!P.onGround || P.busy > 0 || P.resting || !sites) return null;
  const p = P.pos,
    cat = P.form === 'cat',
    eye = p.y + (cat ? 0.33 : 0.08);
  let found = null,
    best = 4;
  for (const site of sites) {
    if ((calling && !site.call) || (!calling && !site.use)) continue;
    const [x, y, z] = site.point,
      dx = x - p.x,
      dz = z - p.z;
    const d2 = dx * dx + dz * dz,
      dy = y - p.y;
    if (
      d2 > best ||
      d2 > (calling ? 1.35 : (site.radius ?? (site.kind === 'post' ? 1.172 : cat ? 0.96 : 0.805))) ** 2 ||
      dy > (cat ? 0.96 : site.kind === 'seat' ? 0.51 : 0.47) ||
      dy < -0.61
    )
      continue;
    const target = site.kind === 'seat' && !cat && p.y < 0.25 ? 0.341 : y + Math.max(0.081, site.height * 0.74);
    // Stations on furniture can be reached from the edge, never through
    // a desktop from underneath, a wall or the next room's skirting.
    if (target > eye && rayColliders(p.x, eye, p.z, 0, 1, 0, target - eye) < target - eye) continue;
    if (rayColliders(p.x, Math.max(eye, target), p.z, dx, Math.min(0, target - eye), dz, 1) < 1) continue;
    if (site.test && !site.test(p)) continue;
    best = d2;
    found = site;
  }
  return found;
}

export function createThread(ctx) {
  const art = makeOfficeArt(ctx);
  const post = openPost(ctx, art.paint, (effect) => sfx[effect]?.());
  function action() {
    const site = nearest(post.stops(), ctx.P);
    if (!site) return null;
    return {
      label: site.label,
      use() {
        if (nearest(post.stops(), ctx.P) === site) post.run(site);
      },
      highlight(t) {
        art.highlight(site, t);
      },
    };
  }
  function call() {
    if (ctx.active) post.run(nearest(post.stops(), ctx.P, true), 'call');
  }
  // An external resync can mean a different file. Never carry a moving
  // litter, a sighting frame or a live animal across the two saves.
  function sync() {
    art.reset();
    post.sync();
  }
  return { sync, info: post.info, action, call, update: art.update, dispose: art.dispose };
}

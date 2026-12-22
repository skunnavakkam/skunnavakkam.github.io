import {
  poolRoses,
  evening,
  smudge,
  rosebushes,
  reeds,
  young,
  lunch,
  verge,
  far,
  bask,
  cover,
  nook,
  oldCoat,
  pods,
  husk,
  opening,
  chairs,
  hosts,
  sin,
  cos,
  shift,
} from './fieldguide-habitat.js';
import { spare } from './fieldguide-instinct.js';
import { petal, hostIndex } from './fieldguide-seasonal.js';
import { eggSite } from './fieldguide-seasons.js';
import { delivery } from './fieldguide-cuttings.js';
import { wildlife, daylight } from './fieldguide-wild.js';
import { finalBeds } from './fieldguide-beds.js';
export function residents(x) {
  const { chapter, draw, state: s, id } = x;
  wildlife(x);
  if (x.d(poolRoses[1]) < 18) {
    for (const [i, p] of poolRoses.entries()) draw('pool' + i, 'salvia', p);
  }
  if (chapter >= 2 && x.d(evening[0]) < 14) {
    draw('evening', 'primrose', evening[0]);
    draw('evening', 'salvia', evening[1]);
    if (chapter > 2 || ['dust', 'tongue'].includes(id)) draw('pink', 'dust', smudge);
  }
  if (chapter >= 20) finalBeds(x);
  if (chapter >= 15) {
    draw('seedpod', 'litter', pods, 0.23);
    draw('husks', 'seed', husk, 2.81);
    draw('case', 'case', nook, 1.04);
    draw('case', 'green', shift(nook, -0.172, 0.147), -1.11);
    draw('post1', 'case', oldCoat, 0.17);
    draw('post2', 'case', shift(oldCoat, 0.173, -0.015), -0.351);
  }
  if (chapter >= 16) {
    for (const [i, place] of opening.entries()) {
      draw('dusk' + i, 'primrose', place, place[3], { open: petal(s, id, i, x.elapsed) });
    }
    draw('chair', 'primrose', chairs, chairs[3]);
    draw('second', 'primrose', shift(chairs, 0.876, 0.25), -0.746);
  }
  if (chapter >= 18) {
    const host = hosts[hostIndex(s)];
    for (const [i, p] of hosts.entries()) draw('eggs' + i, 'primrose', p);
    if (!['eggs', 'trail'].includes(id)) draw('nest', 'eggs', eggSite(host), host[3]);
    draw('sweep', 'loose', shift(host, 0.411, -0.168));
  }
  if (chapter >= 5 && x.d(young[0]) < 17) {
    const beeIndex = (s.seed >> 5) % 3,
      leaf = (s.seed >> 3) & 1;
    for (const [i, plant] of rosebushes.entries()) {
      const damage =
        i === 0 ? (id === 'edges' || (id === 'cut' && x.elapsed % 7.41 < 2.37) ? 'first' : 'disc') : 'chewed';
      draw('rose' + i, 'rose', plant, plant[3], { damage });
    }
    const second = (beeIndex + 1) % 3;
    for (const [i, p] of reeds.entries()) {
      if (chapter >= 10 && s.defend === 1 && i !== second && i !== beeIndex) continue;
      const sealed = i === beeIndex && (chapter > 6 || id === 'defend' || id === 'leaf');
      draw('reed' + i, 'reeds', p, p[3], {
        sealed,
        lined: (i === beeIndex && (id === 'wait' || sealed)) || (chapter > 6 && i === second),
      });
    }
    if (chapter >= 6) {
      for (const [i, p] of young.entries()) {
        const rustle = id === 'sound' && i === leaf && sin(x.elapsed * 2.601) > 0.56;
        draw('host' + i, 'primrose', p, p[3], { open: 0.796, roll: rustle ? 0.067 * cos(x.t * 27.513) : 0 });
      }
    }
    if (chapter >= 7) {
      for (const [i, p] of lunch.entries()) {
        const lean = id === 'feed' && i === s.guess - 1;
        draw('lunch' + i, i === 1 ? 'rose' : 'primrose', p, p[3], { pitch: lean ? 0.483 : 0.056, damage: 'rose' });
      }
    }
    if (chapter > 6 && daylight(x) && x.d(reeds[second]) < 8.3) {
      delivery({ ...x, local: (x.work.bee ??= {}) }, reeds[second], 'idle');
    }
    if (chapter >= 10) {
      draw('flat', 'stone', bask, 0.362);
      draw('fern', 'green', cover, 0.09);
      draw('fern2', 'green', spare, -2.66);
      draw('scrape', 'prints', shift(verge, -0.176, 0.247, 0.013), 0.743);
      draw('scrape2', 'prints', shift(far, -0.198, -0.284, 0.017), -0.881);
    }
    if (chapter >= 9) {
      draw('verge', 'loose', verge);
      draw('nursery', chapter >= 14 ? 'hole' : 'litter', far);
      draw('verge', 'primrose', shift(verge, 0.167, -0.312), -0.164);
      draw('verge', 'salvia', shift(verge, 0.49, -0.05), 1.943);
      draw('palm', 'green', shift(far, 0.31, 0.17), -2.06);
    }
  }
}

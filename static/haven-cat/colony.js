// Quorum, Pip and Dot share the crawlspace. Warm light and ordinary
// human objects at rat scale make the colony visible without a marker.
import { THREE as T, scene, model, cyl, box, flat, mat } from './engine.js';
import { makeCritter } from './critter.js';
import { at, rod } from './details.js';
import { W } from './world.js';
import { P } from './player.js';
import { flags, story } from './story.js';
import { say } from './hud.js';

const { damp } = T.MathUtils;
export function createColony() {
  const nest = at(-5.407, 0.006, 21.41);
  const oldBrass = flat(0x9f7648, { metalness: 0.46, roughness: 0.531 });
  const cloth = mat('plaid', 0x993b2d);
  box(nest, 1.133, 0.008, 0.737, cloth, 0, 0, 0, 0.478);
  const tin = at(-0.446, 0.008, 0.234, 0, nest);
  for (const y of [0, 0.143]) cyl(tin, 0.043, 0.045, 0.011, oldBrass, 0, y, 0, 16);
  cyl(tin, 0.031, 0.032, 0.122, flat(0xffecac, { emissive: 0xffb961, emissiveIntensity: 1.3 }), 0, 0.016, 0, 16);
  for (let i = 0; i < 3; i++) {
    const x = 0.038 * Math.cos(i * 2.094),
      z = 0.038 * Math.sin(i * 2.094);
    rod(tin, [x, 0, z], [x, 0.144, z], 0.0035, oldBrass);
  }
  const book = model('book', 0.174, 'w');
  book.rotation.set(-Math.PI / 2, -0.21, 0, 'YXZ');
  const base = new T.Box3().setFromObject(book).min.y;
  book.position.set(-0.463, 0.009 - base, -0.092);
  nest.add(book);
  const lamp = new T.PointLight(0xffc885, 0.57, 1.44, 1.6);
  lamp.position.set(-5.817, 0.146, 21.664);
  W.sources.push(lamp);
  const family = [
    ['Quorum', 1.34, [1.758, 1.542, 1.322], 0],
    ['Pip', 0.871, [2.72, 2.625, 2.424], -0.279],
    ['Dot', 0.959, [1.196, 1.38, 1.62], 0.276],
  ].map(([name, size, color, offset], i) => {
    const rat = makeCritter('rat');
    rat.group.name = name;
    rat.group.scale.setScalar(size);
    rat.mesh.material.color.setRGB(...color);
    rat.update(0.43 * i, 0, 0, false);
    scene.add(rat.group);
    return { rat, offset };
  });
  let arrived = false;
  function update(dt, t) {
    const { x, z } = P.pos;
    const here = Math.hypot(x + 5.4, z - 21.4) < 7;
    if (!flags.climb || here) arrived = false;
    else if (story.chapter === 4) arrived = true;
    const meeting = arrived && Math.hypot(x + 23.7, z - 40.5) < 11;
    nest.visible = here;
    for (const [i, { rat, offset }] of family.entries()) {
      const group = rat.group;
      group.visible = meeting || here;
      if (!group.visible) continue;
      const served = flags[['gavecheese3', 'gavecheese1', 'gavecheese2'][i]];
      const homeX = offset + (i && story.chapter === 1 && !served ? Math.sign(offset) * 0.057 : 0);
      const px = meeting ? -23.532 : -5.4 + homeX;
      const pz = meeting ? 39.38 + offset * 1.44 : 21.4 + (i ? 0.044 : 0);
      const shift = Math.abs(px - group.position.x) > 1.2;
      const last = group.position.x;
      group.position.set(shift ? px : damp(last, px, 3.6, dt), meeting ? 0.306 : 0.015, pz);
      let look = meeting ? Math.PI * 0.5 - 0.164 * i : Math.atan2(x - px, z - pz);
      if (!meeting && i && (!flags.visit || (served && story.chapter === 1))) look = -offset * 1.63;
      look += 0.12 * Math.sin(t * (0.96 + 0.22 * i) + i * 1.74);
      group.rotation.y = shift
        ? look
        : group.rotation.y +
          Math.atan2(Math.sin(look - group.rotation.y), Math.cos(look - group.rotation.y)) *
            (1 - Math.exp(-dt * 4.117));
      rat.update(dt, shift ? 0 : Math.abs(last - group.position.x) / dt, 0, false);
    }
  }
  function talk() {
    const { x, z } = P.pos;
    if (!flags.visit || (!flags.quorum && story.chapter !== 1) || Math.abs(x + 5.4) < 0.213 || z > 21.874) return;
    if (x < -5.61)
      return {
        label: 'Talk to Pip',
        use: () =>
          say([
            [
              'Pip',
              flags.stage
                ? 'Everyone wants to join our reading club now. I don’t think we’ve got enough bookmarks.'
                : flags.gavecheese1
                  ? 'I folded the wrapper on page ninety-four. When I go back I’ll know right where I was.'
                  : 'I only read the bottom half of each page. I make up the rest.',
            ],
          ]),
      };
    if (x > -5.19)
      return {
        label: 'Talk to Dot',
        use: () =>
          say([
            [
              'Dot',
              flags.stage
                ? 'I made a paper boat for the koi. It sailed right into his mouth.'
                : flags.paid
                  ? 'I heard the click before Uncle Quorum even woke up. He talks in his sleep, you know.'
                  : 'I keep the tiny screws in a thimble. Uncle Quorum still thinks it’s a hat.',
            ],
          ]),
      };
  }
  return { update, talk };
}

import {
  T,
  at,
  mesh,
  box,
  cyl,
  rod,
  mat,
  flat,
  brass,
  copper,
  iron,
  oak,
  trim,
  marble,
  luminous,
  weld,
  ring,
  disc,
  wheel,
  tube,
  post,
  textPlate,
  contact,
  sprig,
  lantern,
  sideTable,
  easel,
  character,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { chime, clack } from './sound.js';
import { trolley } from './annex-transport.js';
import { treeStart, salineBeds, freshBeds, cartsReady, neighbours, pushPlanter } from './annex-rainlogic.js';
const { PI, floor, abs, min, sin, cos } = Math;
const spacing = 1.274,
  offset = -0.142;
const xy = (n) => [((n % 6) - 2.5) * spacing, (floor(n / 6) - 2.5) * spacing + offset];
const plants = ['Plum', 'Fern', 'Rose'];
const sides = ['north', 'east', 'south', 'west'];
const tint = [0xb34f50, 0x439d81, 0xffbc45];
const wood = [0x8d4235, 0x295859, 0xb97d31];

function greenhouse(r) {
  const g = r.fixed;
  for (let i = -3; i <= 3; i++) {
    const u = i * spacing;
    const line = abs(i) === 3 ? brass() : mat('deck', 0x704731);
    box(g, 0.029, 0.009, 6 * spacing, line, u, 0.001, offset);
    box(g, 6 * spacing, 0.01, 0.029, line, 0, 0.002, u + offset);
  }
  for (let i = 0; i < 36; i++) {
    const [x, z] = xy(i);
    const bed = at(x, 0, z, 0, g);
    if (salineBeds.includes(i)) {
      box(bed, 1.039, 0.416, 1.039, mat('slate', 0x6f746d), 0, 0.009, 0);
      for (let j = 0; j < 4; j++) {
        const v = at(0, 0, 0, (j * PI) / 2, bed);
        box(v, 1.072, 0.094, 0.137, marble(), 0, 0.412, 0.478);
        box(v, 1.136, 0.049, 0.149, brass(), 0, 0.064, 0.478);
      }
      box(bed, 0.834, 0.036, 0.832, mat('mulch'), 0, 0.42, 0);
      for (let j = -1; j <= 1; j++) {
        const kind = j === 0 ? 'aloe' : 'marigold';
        sprig(bed, kind, j * 0.261, 0.425, 0.191 * sin(j * 1.942), j === 0 ? 0.42 : 0.18, j * 0.676);
      }
      r.block(x, z, 1.099, 1.091, 0.578);
      contact(g, x, 0.011, z, 1.774, 1.827);
      continue;
    }
    const k = freshBeds.indexOf(i);
    if (k < 0) {
      for (const sign of [-1, 1])
        for (const end of [-1, 1]) {
          const v = at(0, 0, 0, (sign > 0 ? PI : 0) + (end > 0 ? PI / 2 : 0), bed);
          rod(v, [0.423, 0.029, 0], [0.583, 0.029, 0], 0.018, brass());
        }
      continue;
    }
    const v = at(x, 0, z, 0, r.live);
    const m = luminous(tint[k], 0.513),
      settled = luminous(0x81ffde, 0.881);
    const light = ring(v, 0, 0.028, 0, 0.491, 0.047, m, true);
    ring(bed, 0, 0.027, 0, 0.554, 0.019, brass(), true);
    const label = textPlate(bed, 0, 0.029, 0.013, plants[k], 0.724, 0.281);
    label.rotation.x = -PI / 2;
    r.animate(() => (light.material = r.s.plants[k] === i ? settled : m));
  }
  for (const side of [-1, 1]) {
    const end = -5.335;
    tube(g, [4.763 * side, 0.157, end], [4.763 * side, 3.396, end], 0.138);
    tube(g, [4.763 * side, 3.395, end], [4.763 * side, 3.395, 5.139], 0.133);
    for (let k = -2; k < 3; k++) {
      const x = 4.764 * side,
        z = k * 2.284;
      const pot = at(x, 2.874, z, 0, g);
      cyl(pot, 0.263, 0.159, 0.364, mat('stucco', 0xac7146), 0, -0.273, 0, 13);
      for (let j = 0; j < 3; j++) {
        const a = (j * 2 * PI) / 3;
        rod(pot, [0.253 * sin(a), 0.068, 0.253 * cos(a)], [0, 0.409, 0], 0.011, brass());
      }
      sprig(pot, 'ivy', 0, -0.216, 0, 0.782, k * 0.918);
    }
  }
  tube(g, [-4.763, 3.392, -5.335], [4.763, 3.392, -5.335], 0.141);
  for (let j = -2; j <= 2; j++) {
    const x = j * 1.617;
    const pot = at(x, 0, -5.246, 0, g);
    post(pot, 0, 0, 0.013, 1.422, 0.16, iron());
    wheel(pot, 0, 1.449, 0.184, 0.396, copper());
    tube(pot, [0, 1.426, 0], [0, 3.397, 0], 0.056, brass());
    r.block(x, -5.224, 0.343, 0.341, 1.831);
  }
}
function cartArt(a, i) {
  const g = at(0, 0, 0, 0, a);
  box(g, 0.939, 0.291, 0.939, mat('deck', wood[i]), 0, -0.383, 0);
  box(g, 0.933, 0.064, 0.943, brass(), 0, -0.464, 0);
  box(g, 0.922, 0.091, 0.931, mat('mulch'), 0, -0.115, 0);
  for (let j = 0; j < 4; j++) {
    const side = at(0, 0, 0, (PI * j) / 2, g);
    box(side, 0.983, 0.049, 0.127, brass(), 0, -0.082, 0.424);
    box(side, 0.989, 0.032, 0.109, oak(), 0, -0.048, 0.424);
    box(side, 0.137, 0.317, 0.066, trim(), -0.404, -0.392, 0.462);
    textPlate(side, 0, -0.228, 0.491, plants[i], 0.564, 0.179);
    for (const d of [-1, 1]) disc(side, d * 0.283, -0.462, 0.434, 0.077, 0.069, iron());
  }
  if (i === 0) {
    const tree = sprig(g, 'hazel', 0, -0.074, 0, 1.227, 0.227);
    tree.scale.x *= 0.861;
    tree.scale.z *= 0.783;
    for (let j = 0; j < 10; j++) {
      const a = j * PI * 0.768;
      const fruit = mesh(
        g,
        new T.SphereGeometry(0.061, 9, 6),
        flat(j % 2 ? 0xad3024 : 0x8a2723),
        0.264 * sin(a),
        0.693 + 0.176 * sin(2.1 * j),
        0.284 * cos(a),
      );
      fruit.scale.y = 1.207;
    }
  } else sprig(g, i === 1 ? 'fern' : 'roses', 0, -0.073, 0, i === 1 ? 0.773 : 0.863, 0.293);
  contact(g, 0, -0.518, 0, 1.481, 1.466);
  weld(g);
}

function treeLine(r) {
  let rolling = null;
  const carts = [];
  function roll(i, to) {
    if (rolling) return;
    const from = r.s.plants[i];
    rolling = { i, u: xy(from), v: xy(to[i]), time: 0 };
    r.s.plants = to;
    clack(0.781);
    r.save();
  }
  for (const [i, n] of treeStart.entries()) {
    const trolley0 = trolley(r, ...xy(n), 0.962, 0.962, 0.539);
    cartArt(trolley0.body, i);
    carts.push(trolley0);
    const pick = () => {
      const x = r.px - trolley0.x,
        z = r.pz - trolley0.z;
      if (abs(x) > abs(z)) return x > 0 ? 3 : 1;
      return z > 0 ? 0 : 2;
    };
    trolley0.action(
      0,
      -0.246,
      0,
      () => {
        if (rolling || r.s.salt || r.p.pos.y > 0.201) return null;
        return 'Push ' + plants[i].toLowerCase() + ' ' + sides[pick()];
      },
      () => {
        if (rolling) return;
        if (r.p.form !== 'cat') return r.toast('Too heavy for a rat.');
        const d = pick(),
          next = pushPlanter(r.s.plants, i, d);
        if (!next) return r.toast('A blocked rail', 'The cart needs a clear square on both sides.');
        r.s.pruning.unshift(i * 4 + d + 1);
        r.s.pruning.pop();
        roll(i, next);
      },
      { radius: 1.111, lip: 0.707 },
    );
  }
  r.animate((dt, t, reset) => {
    if (reset) rolling = null;
    if (!rolling) {
      if (reset) for (let i = 0; i < 3; i++) carts[i].move(...xy(r.s.plants[i]), false);
      return;
    }
    const { i, u, v } = rolling;
    rolling.time = min(1, rolling.time + dt * 2.077);
    const a = rolling.time,
      s = a * a * (3 - 2 * a);
    carts[i].move(u[0] + s * (v[0] - u[0]), u[1] + s * (v[1] - u[1]), false);
    if (a < 1) return;
    rolling = null;
    r.invalidate();
    if (cartsReady(r.s.plants)) {
      r.mark('salt', [
        [
          'The three cisterns',
          'The brass sockets sink an inch. Fresh water comes up through the base of each planter.',
        ],
        [
          'Sedge',
          'Do you hear the salt going back? It runs under the landing and out to the bellows. My boots will be dry by Christmas.',
        ],
        ['You', 'How did it get into the rain barrels?'],
        [
          'Sedge',
          'It’s from the old salt bath. We share a pump. Somebody put one of those east arrows on the return.',
        ],
        ['Sedge', 'I’ve opened the door to the cloud room. There’s a dry way to the main gate.'],
        [
          'Sedge',
          'Oh, and if you go past the printworks, tell Fen she can stop apologising. The plum tree’s all right.',
        ],
      ]);
      return;
    }
    if (r.s.plants[i] === freshBeds[i]) chime(i);
    else clack(0.627);
  });
  lever(
    r,
    -4.571,
    2.547,
    'Pull the last cart back',
    () => !!r.s.pruning[0],
    () => {
      if (rolling) return;
      const code = r.s.pruning.shift() - 1;
      r.s.pruning.push(0);
      if (code < 0) return;
      const i = floor(code / 4),
        old = r.s.plants[i] - neighbours[code % 4];
      const prev = r.s.plants.slice();
      prev[i] = old;
      if (
        old < 0 ||
        old >= 36 ||
        salineBeds.includes(old) ||
        new Set(prev).size !== 3 ||
        !pushPlanter(prev, i, code % 4)
      )
        return;
      roll(i, prev);
    },
    { name: 'Undo', condition: () => !r.s.salt && !!r.s.pruning[0], yaw: PI / 2 },
  );
  lever(
    r,
    -4.591,
    3.911,
    'Pull all the carts home',
    () => false,
    () => {
      if (rolling) return;
      r.s.pruning.fill(0);
      r.s.plants = treeStart.slice();
      for (let i = 0; i < 3; i++) carts[i].move(...xy(treeStart[i]), false);
      r.save();
    },
    { name: 'Home', red: true, condition: () => !r.s.salt, yaw: PI / 2 },
  );
}

function sedge(r) {
  const table = sideTable(r.fixed, 2.943, 4.658, 2.227, 0.578, 0.838);
  r.block(2.942, 4.658, 2.232, 0.843, 0.583);
  const host = character(r.live, 'Sedge', [1.688, 2.046, 1.682], 2.262, 2.711, 0.591, 4.466);
  r.animate((dt, t) => host.pose(dt, t, r.px, r.pz));
  lantern(table, 0.866, 0.581, -0.107, 1.041, 0xffd879);
  sprig(table, 'mug', -0.812, 0.581, 0.136, 0.174);
  r.light(3.535, 1.418, 3.529, 0xffce79, 8.074, 5.299);
  r.action(
    2.559,
    0.692,
    4.206,
    'Talk to Sedge',
    () => {
      const s = r.s;
      if (s.sharedPlum)
        return r.say([
          ['Sedge', 'I’ve heard two different accounts of who ate my slice. Neither of them is convincing.'],
          ['You', 'Do you want mine?'],
          ['Sedge', 'I planted the stone. If it comes up, I’ll have the last laugh.'],
        ]);
      if (s.salt)
        return r.say([
          [
            'Sedge',
            'Brine owes me a plum. Fen owes Brine a plum. And I’ve promised Fen the first one on the tree.',
          ],
          ['You', 'So we can leave it on the tree.'],
          ['Sedge', 'Only if none of us eats it.'],
        ]);
      if (s.sedge)
        return r.say([
          [
            'Sedge',
            'Each rolling pot goes on its own brass socket. Press on the back of the cart to send it one square ahead. The two handles on the west wall will pull it back.',
          ],
          ['Sedge', 'Once the salt is behaving itself I can let you into the cloud room.'],
        ]);
      r.mark('sedge', [
        ['Sedge', 'Anything but the plum. If we have to lose a plant today I’d rather keep the plum.'],
        ['You', 'What’s wrong with it?'],
        [
          'Sedge',
          'It gets salt water every time I turn this pump on. The old salt bath is backing up through the pipes. We need the three trees on the fresh sockets.',
        ],
        ['You', 'A fern and a rose and a plum.'],
        ['Sedge', 'If I put down “tree” they let me have the good pots. Give the pots a shove, will you?'],
      ]);
    },
    { radius: 1.385, lip: 0.563 },
  );
}
export function saltGarden(r) {
  greenhouse(r);
  treeLine(r);
  sedge(r);
  easel(
    r,
    -2.339,
    4.619,
    'Fresh water',
    [
      ['Plum · Fern · Rose', 'Each brass socket has a plant’s name on it. The low stone beds are bolted down.'],
      [
        'The gardener’s cart',
        'Stand in the clear space directly behind it. Push it one square along a rail. The two handles by the west wall pull back the last move or send all the carts home.',
      ],
      ['A paper tag', 'Please keep the cloud room shut until the bathwater stops coming up.'],
    ],
    2.414,
  );
}

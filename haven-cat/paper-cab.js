// A deployable sail and Penny's bag live on the rear step so neither
// one gets in the way of a roof passenger's view.
import { offset, tau } from './paper-plan.js';
import { byCoach } from './paper-tickets.js';
import { ink, milk, cream, gold, brick, ochre, pool, vermilion, pine } from './paper-cut.js';
const { cos, sin } = Math;

function rigging(a, r) {
  const back = a.cut();
  back.block(0, 0.318, -1.232, 0.681, 0.089, 0.243, pine);
  back.block(0, 0.318, -1.337, 0.712, 0.089, 0.047, gold);
  back.label(0, 0.621, -1.184, 0.547, 0.127, 'WIND', gold, pine);
  for (const k of [-1, 1]) {
    back.strut([0.106 * k, 0.331, -1.237], [0.137 * k, 0.66, -1.236], 0.023, pine, 6);
    back.strut([0.304 * k, 0.315, -1.242], [0.278 * k, 0.741, -1.055], 0.013, ink, 6);
  }
  back.tube(0, 0.398, -1.251, 0.026, 0.023, 0.612, ochre, 7);
  const g = back.bake(a.rail.house, 'The winding post');
  const canvas = a.cut();
  canvas.strut([0, 0, 0], [0, 0.728, 0], 0.017, pine, 7);
  for (const side of [-1, 1]) {
    const l = side === -1 ? cream : brick;
    const h = side === -1 ? vermilion : cream;
    const ridge = [0, 0.632, 0.006],
      foot = [0, 0.038, 0],
      point = [0.428 * side, 0.111, -0.221],
      node = [0.136 * side, 0.264, -0.161];
    canvas.face([ridge, foot, node], l);
    canvas.face([node, foot, point], h);
    canvas.face([node, point, ridge], l);
    canvas.face(
      [
        [0, 0.692, 0],
        [0, 0.806, 0],
        [0.187, 0.744, -0.034],
      ],
      gold,
    );
    canvas.strut(point, [side * 0.167, -0.214, -0.051], 0.006, cream, 4);
  }
  const cloth = canvas.bake(g, 'Bevel’s sail');
  const bag = a.cut();
  for (let i = 0; i < 10; i++) {
    const p = (j) => [0.331 * cos((j * tau) / 10), 0.32 + 0.311 * sin((j * tau) / 10), -0.081];
    const q = (j) => [0.194 * cos((j * tau) / 10), 0.321 + 0.17 * sin((j * tau) / 10), -0.319];
    const end = [0, 0.32, -0.37],
      c = i % 2 ? pool : milk;
    bag.face([p(i), p(i + 1), q(i + 1), q(i)], c);
    bag.face([q(i), q(i + 1), end], c);
    bag.strut(p(i), [0, 0.306, 0.011], 0.005, cream, 5);
  }
  bag.strut([0, 0, 0], [0, 0.318, 0], 0.014, pine);
  const silk = bag.bake(g, 'Penny’s bag');
  cloth.position.set(0, 1.014, -1.233);
  silk.position.copy(cloth.position);
  let fill = 0.029;
  a.animate((dt, t, reset) => {
    g.visible = r.after('post');
    if (!g.visible) return;
    const q = a.rail.location;
    const full =
      a.s.sent &&
      a.s.visit % 3 === 1 &&
      (a.s.rig === 'sail' ? q[0] > 12 && q[1] > 4 && q[1] < 22 : q[0] > 12 && q[1] > 5 && q[1] < 21);
    const target = full ? 1 : 0.086;
    fill += (target - fill) * (reset ? 1 : 1 - Math.exp(-dt * 2.874));
    const useCloth = a.s.rig === 'sail';
    cloth.visible = useCloth;
    silk.visible = !useCloth;
    const trap = useCloth ? cloth : silk;
    trap.scale.set(0.19 + 0.81 * fill, fill, 0.17 + 0.83 * fill);
    trap.rotation.y = 0.161 * sin(t * 3.14) * fill;
    trap.rotation.x = -1.151 * fill;
  });
}
export function rehearsal(a, r) {
  rigging(a, r);
  const atDepot = () => a.rail.station === 'depot';
  const ready = () => r.is('rehearse') && atDepot() && !a.s.sent;
  r.near(
    ready,
    () => byCoach(a, 0.524, null),
    () => (a.pos[2] > 0.569 ? 'Look at the release' : 'Send the empty car'),
    () => {
      if (a.pos[2] > 0.569) {
        r.speak([['You', 'Better stand clear. She has to make the first stop empty.']]);
        return;
      }
      if (a.rail.send(false)) a.ctx.save();
    },
    { radius: 1.174, lip: 0.376 },
  );
  r.on('arrival', 'rehearse', () => r.next('rehearse'));
  r.inspect(
    'recount',
    () => byCoach(a, 0.632, null),
    'Examine the punch',
    () => [
      [
        'You',
        'One hole, just under ' + (r.s.wager === 'market' ? 'Market' : 'City Hall') + '. She did it on her own.',
      ],
      ['You', 'There’s something else on the back. A picture of a little horse under a striped canopy.'],
      ['In Bevel’s hand', 'The other entry. Meet me at the Fold.'],
    ],
    {
      radius: 1.173,
      lip: 0.373,
      eye: () => {
        const car = a.rail.roof;
        a.photo(offset(car, 0.713, 1.332, 0.59), offset(car, 0, 0.774, 0.043), 49);
      },
    },
  );
  r.meet('rival', 'Bevel', [
    ['Bevel', 'You didn’t think we were the only entry, did you? Oriel came to me about a horse.'],
    ['You', 'The judge? She can’t enter her own competition.'],
    ['Bevel', 'She’s been waiting eight fairs for somebody to bring that up. Ask her who made the carousel.'],
  ]);
}

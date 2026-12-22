import { bit, names } from './orchard-year.js';
const P = 'Plover',
  H = 'Hob';
const { PI } = Math;
// Chalk on the approach, a rubbing on the stone of the pass and an unbroken
// pair of tracks above it. Heading and walking speed are entirely the player's.
export const uphill = [
  [
    [11.945, 29.641],
    [11.205, 26.584],
    [11, 23.951],
    [11, 21.957],
    [11, 19.545],
    [10.649, 16.911],
  ],
  [
    [28, 30.533],
    [28, 27.88],
    [28, 25.257],
    [28, 23.15],
    [28, 20.496],
    [28, 17.869],
  ],
  [
    [42.974, 29.173],
    [44.247, 25.863],
    [44.196, 22.135],
    [45.731, 20.893],
    [45.821, 18.908],
    [44.683, 16.064],
  ],
];
const sideAt = [
  [11.664, 26.005],
  [28.664, 26.847],
  [44.831, 25.251],
];
const spareAt = [
  [10.671, 26.913],
  [27.227, 27.246],
  [43.476, 25.939],
];
export const passage = (i) => names[i] ?? 'the pass';
const hitch = (j) => (j === 0 ? 'Step on the sand box' : j === 1 ? 'Fold the hood' : 'Slip the pin out');
const explanations = [
  'The wheel chalk is skating. Even with no rain, old moss holds water.',
  'A leaf in the seat. The hood has caught the underside of the branch.',
  'The drawbar swings wide on the turn. The little iron pin wants to come out.',
];
export function rig(k, { rider = false, load = 1, route = -1, ready = true, restricted = false, finish } = {}) {
  const { s, w } = k;
  const underway = !!w.tool;
  const pass = route < 0 ? null : route;
  const stepKey = (i) => 'wheel' + i;
  const allowed = (i) => pass === null || pass === i;
  const moved = w.pins.slice(0, 3).some((n) => n > 0);
  const grip = (i) => bit(w.open, i) || (rider && (i !== 1 || s.cut === 1 || s.cut === 2));
  const reset = () => {
    w.tool = 0;
    w.pins.fill(0, 0, 3);
    w.open = 0;
    w.touched = 0;
    k.toast('Back on the turntable', 'The tracks are brushed clean.', 'roll');
  };
  k.site(
    'cart',
    3,
    [28, 36, 0.091, PI],
    'cart',
    underway ? 'Park the cart' : rider ? 'Offer Hob the front strap' : 'Slip into the traces',
    () => {
      if (underway) {
        if (!moved) return reset();
        return k.ask(
          P,
          'Brush out the marks and try from here again?',
          [['park', 'Park the cart']],
          reset,
          'Leave it hitched',
        );
      }
      if (!ready) return k.tell([[P, 'Give me a moment. I still have to check the load.']]);
      w.tool = 1;
      if (rider) {
        k.say(
          [
            [H, 'Is this the buckle you let me pull?'],
            ['You', 'It is.'],
            [H, 'Good. Don’t look behind you if you hear me make a noise. I’ve been practising the noise.'],
          ],
          'roll',
        );
      } else
        k.toast(
          'Weight on both wheels',
          route < 0
            ? 'A pair of white marks begins each climb.'
            : 'The tracks for ' + names[route] + ' begin below the rise.',
          'roll',
        );
    },
    { load: rider ? (underway ? 3 : 4) : load, follow: underway, radius: 1.248 },
  );
  for (let i = 0; i < 3; i++)
    if (allowed(i)) {
      const pts = uphill[i];
      const at = w.pins[i] % 7;
      const passed = bit(w.proof, i) || at === 6;
      if (passed) continue;
      const need = !grip(i) && at === 2;
      const take = () => {
        if (!underway) return k.tell(['The old wheel marks begin here. The turntable is lower down the hill.']);
        if (need) {
          w.touched |= 1 << i;
          return k.say([
            explanations[i],
            rider
              ? [H, 'Hold on. I’d like to try something myself.']
              : [P, 'I’ll hold the brake. The little blue box is beside the tracks.'],
          ]);
        }
        w.pins[i] = at + 1;
        w.promise = i + 1;
        if (at === 5) {
          w.proof |= 1 << i;
          return finish(i);
        }
        if (at === 0) return k.toast(names[i], 'Both wheels on the chalk.', 'roll');
        if (at === 1 && !grip(i)) {
          w.touched |= 1 << i;
          return k.say([
            explanations[i],
            rider
              ? [H, 'Hold on. I’d like to try something myself.']
              : [P, 'I’ll hold the brake. The little blue box is beside the tracks.'],
          ]);
        }
        if (at === 3 && rider) {
          return k.say([
            [
              H,
              [
                'There’s the bay. When I used to walk this bit I could never take my eyes off the boards.',
                s.cut === 1
                  ? 'The smell where you took the branch off. I’ll be sorry when it goes.'
                  : 'Here comes the branch. I know that because it just went over my nose.',
                'Oh do that again. I think I saw round the back of my own ears.',
              ][i],
            ],
          ]);
        }
        k.save('roll');
      };
      for (let j = 0; j < pts.length; j++) {
        const [x, z] = pts[j];
        const y = i === 0 && j >= 2 && j <= 3 ? 0.091 : 0.017;
        const gap = j >= 2 && j <= 3 ? 0.681 : j === 1 ? 0.971 : 1.146;
        k.site(
          stepKey(i) + 'at' + j,
          3,
          [x, z, y, j === 2 && i === 2 ? -1.007 : 0],
          'ruts',
          j > at ? 'Look back along the tracks' : j === at ? 'Line up the wheels' : 'Feel the fresh tracks',
          () => {
            if (j < at) return k.tell(['Fresh white chalk on both sides. The tracks lead uphill.']);
            if (j > at) return k.tell(['Only the old marks. There’s a gap lower down the hill.']);
            take();
          },
          { radius: j === at ? 0.648 : 0.376, set: j < at, bright: j === at && underway },
        );
        if (underway && j === at && !need) k.trigger(3, x, z, gap, () => true, take);
      }
      if (!grip(i)) {
        const [x, z] = sideAt[i];
        const [x1, z1] = spareAt[i];
        const other = bit(w.marks, i);
        const cleared = (arm) => {
          w.open |= 1 << i;
          k.say([arm, [P, 'Both wheels clear. The scuffs on the stone carry on up the pass.']], 'catch');
        };
        k.site(
          'axle' + i,
          3,
          [x, z, 0.017],
          'repair',
          hitch(i),
          () => {
            if (!underway || at < 2)
              return k.tell(['A blue box with a warning in a child’s writing. Only under load.']);
            if (at > 2) return;
            if (rider && i === 1)
              return k.tell([[H, 'There’s a second release, on my side. Let me know when you’re ready.']]);
            if (!other && restricted)
              return k.tell([
                [
                  'The sand goes straight out of the bottom. A coarse rope might hold it in place.',
                  'The hinge rattles. Something needs to take the strain.',
                  'The end of the pin is still under pressure.',
                ][i],
              ]);
            if ((i === 0 && k.rat) || (i === 2 && !k.rat))
              return k.tell([
                i === 0
                  ? 'The lid holds my whole weight without shifting.'
                  : 'My paw won’t fit through the little loop.',
              ]);
            cleared(
              [
                'The box scatters sharp sand in front of each wheel.',
                'I feel the hood settle against the seat. A hand’s breadth more space.',
                'The hinge comes free. The short handle turns with the wheels.',
              ][i],
            );
          },
          { kind: i, ready: at === 2 },
        );
        k.site(
          'layby' + i,
          3,
          [x1, z1, 0.038],
          'coil',
          other ? 'Try the doubled rope' : 'Double the rope back',
          () => {
            if (!underway || at !== 2)
              return k.tell(['A length of rope in a hank. It’s tied to the little box on the other side.']);
            if (other) return k.tell(['I can keep the wheel from moving while someone else takes the weight.']);
            w.marks |= 1 << i;
            k.toast(
              'The brake bites',
              rider ? 'Hob has the other end of the line.' : 'A second pair of paws has the free end.',
              'catch',
            );
          },
          { set: other },
        );
        const lift = () => {
          if (!underway || at !== 2 || !other) return;
          cleared(
            rider
              ? [H, 'There. I’ve let the seat down one stop. I never did like the smell of that hood.']
              : [P, 'I can hold the line. Go on. There’s room now.'],
          );
        };
        k.contact('axle' + i, lift);
        k.contact('layby' + i, lift);
      }
      if (underway && at > 0)
        k.note(
          names[i] +
            '. ' +
            (at <= 2 ? 'Chalk on both wheels below the pass.' : 'The wheels are on the way through.'),
        );
      if (need)
        k.note(
          explanations[i] +
            (rider ? ' Hob wants to use the second release.' : ' There’s a blue box beside the tracks.'),
        );
    }
}

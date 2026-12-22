import { character } from './annex-art.js';
import { liftArt, lever } from './annex-rooms.js';
const { PI } = Math;
export function operator(r, x, y, z, visible = () => true) {
  const brine = character(r.live, 'Brine', [2.64, 2.08, 1.553], 1.931, x, y, z);
  const vale = character(r.live, 'Vale', [2.41, 2.715, 3.062], 1.981, x, y, z);
  r.animate((dt, t) => {
    vale.pose(dt, t, r.px, r.pz, visible() && r.s.bet === 2);
    brine.pose(dt, t, r.px, r.pz, visible() && r.s.bet !== 2);
  });
  return () => (r.s.bet === 2 ? 'Vale' : 'Brine');
}

export function returnLift(r, go, label, x = 3.573) {
  const z = 5.542;
  liftArt(r.fixed, x, z, PI, label);
  r.lift = [x, z - 0.414];
  r.block(x, z, 1.903, 0.458, 2.413);
  r.action(
    x,
    0.544,
    z - 0.436,
    'Ride up to ' + label,
    () => {
      go(r.level - 1);
    },
    { radius: 1.134 },
  );
  // A separate brass pull serves the cottage. Unlike stepping up one
  // floor at a time this stores the current landing for the return ride.
  lever(
    r,
    x - 1.621,
    z - 0.121,
    'Ride straight to Cantor',
    () => true,
    () => go(-1),
    { name: 'Cantor', yaw: PI },
  );
}

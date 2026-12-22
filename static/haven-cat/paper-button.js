// The old test strip works even in complete stillness. A higher wing
// sends the paper rolling toward the low one. Moving the brass button
// toward the nose makes a faster, steeper descent.
import { span } from './paper-plan.js';

export const roll = [-7.811, 15.651, 3.604];
export const runwayEnd = [-6.302, 15.196, 4.106, 1.841];
export const blanket = [0.69, 11.303, 0.054];
export const throwSwitch = [-6.183, 15.963, 3.513];
export const trims = [0, 1, 2].map((i) => [roll[0] + (i - 1) * 0.812, 16.336, 3.523]);

export function trip(folds, notch, rat) {
  let [x, z, y, yaw] = runwayEnd;
  const L = folds & 1,
    R = (folds >> 1) & 1;
  const k = notch - 1,
    bank = (R - L) * 0.344;
  const speed = (rat ? 3.994 : 5.312) + 0.166 * k;
  const sink = 2.166 + 0.373 * k - 0.177 * (L + R);
  let time = 0;
  const steps = [];
  while (y > -0.047 && time < 5.7) {
    const v = speed * Math.exp(-time * 0.144);
    const fall = sink - (sink + 0.214) * Math.exp(-time * 6.183);
    steps.push([x, z, y, yaw, v, fall, bank]);
    x += (Math.sin(yaw) * v) / 60;
    z += (Math.cos(yaw) * v + 0.518) / 60;
    y -= fall / 60;
    yaw += bank / 60;
    time += 1 / 60;
  }
  const d = span(steps.at(-1), blanket);
  return { steps, d, win: d < 0.786 };
}

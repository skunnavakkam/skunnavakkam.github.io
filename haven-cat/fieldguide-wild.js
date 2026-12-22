// The animals keep their own hours when the player is following another
// story. Old observation sites change with the sun, the visitor's form,
// and the shelters that survived the investigation.
import {
  plot,
  pool,
  poolRoses,
  evening,
  lunch,
  verge,
  bask,
  cover,
  range,
  sip,
  offset,
  arc,
  yaw,
  face,
  unit,
  smooth,
  min,
  max,
  PI,
  cos,
  sin,
} from './fieldguide-habitat.js';
import { branch } from './fieldguide-beds.js';
import { footing, spare } from './fieldguide-instinct.js';
export const daylight = (x) => x.ctx.phase < 1.67 || x.ctx.phase > 3.74;
function gardenRound(x, animal, beds, sequence, period, state) {
  // Face the next stem on departure. Back out of the one just visited.
  const now = x.clock / period + (x.state.seed % 143) * 0.371;
  const step = Math.floor(now),
    v = now - step;
  const prev = beds[sequence[step % sequence.length]],
    dest = beds[sequence[(step + 1) % sequence.length]];
  const a = sip(prev, prev.high),
    b = sip(dest, dest.high);
  const k = smooth((v - 0.416) / 0.584);
  const point = arc(a, b, k, 0.544, 0.319);
  if (x.d(point) > 8.65) return;
  const bird = animal === 'Sorrel';
  const scared = x.cat && (x.d(point) < 0.523 || (x.noise > 0.371 && x.d(point) < 1.689));
  const fear = (state.fear = unit((state.fear ?? 0) + x.dt * (scared ? 2.456 : -1.185)));
  const back = unit(sin(PI * k) * 2.671);
  const aim = yaw(yaw(prev[3] + PI, face(a, b), smooth(k * 6.38)), dest[3] + PI, smooth((k - 0.663) / 0.337));
  const adjusted = offset(
    point,
    aim,
    0.019 * cos(4.3 * x.t),
    -0.072 * back - 0.148 * fear,
    0.673 * fear + 0.018 * sin(4.5 * x.t),
  );
  const cry = bird && v < 0.018;
  if (cry) x.listen('chirp', adjusted);
  x.draw(animal, bird ? 'bird' : 'hawker', adjusted, aim, {
    drink: (1 - fear) * (1 - back),
    speed: sin(PI * k),
    lean: -0.217 * sin(PI * k * 2),
    cry: Number(cry),
  });
}
function sunbath(x) {
  if (x.d(bask) > 7.933) return;
  const m = (x.work.blue ??= {});
  const loud = (x.cat && x.d(bask) < 1.733) || (x.noise > 0.677 && x.d(bask) < 1.24);
  const coverSide = range(x.p, spare) > range(x.p, cover) ? spare : cover;
  if (loud || !daylight(x)) {
    if (!m.side || m.fled < 0.1) m.side = coverSide;
    m.last = x.clock;
  }
  const hidden = x.clock - (m.last ?? -10) < 2.392;
  m.fled = unit((m.fled ?? Number(hidden)) + x.dt * (hidden ? 1.938 : -0.721));
  const p = arc(bask, m.side ?? spare, smooth(m.fled));
  p[2] = footing(p);
  const aimed = m.fled > 0.096 && m.fled < 0.943 ? face(p, hidden ? m.side : bask) : face(p, x.p);
  m.heading = yaw(m.heading ?? aimed, aimed, min(1, x.dt * 6.7));
  const raise = sin(x.clock * 1.51) > 0.592 ? 1 : 0.17;
  x.draw('Basker', 'blue', p, m.heading, { ground: p[2], show: raise * (1 - m.fled), speed: sin(PI * m.fled) });
}
const red = poolRoses.map((p) => Object.assign([...p], { high: true }));
const tea = evening.map((p, i) => Object.assign([...p], { high: !!i }));
export function wildlife(x) {
  const { id, chapter: c, state: s } = x;
  if (c < 4) return;
  const sun = daylight(x);
  if (sun && x.d(pool) < 11.81) {
    gardenRound(x, 'Sorrel', red, [0, 1, 2, 1], 6.77, (x.work.pool ??= {}));
  }
  if ((c < 16 || c > 18) && x.d(evening[0]) < 8.729) {
    if (sun) {
      const leaf = offset(evening[0], evening[0][3], -0.053, 0.115, 0.043);
      x.draw('Fennel', 'hawker', leaf, evening[0][3] + PI, { land: 1, pitch: -0.24 });
    } else gardenRound(x, 'Fennel', tea, [0, 1], 7.128, (x.work.tea ??= {}));
  }
  if (c >= 14) sunbath(x);
  if (id !== 'done') return;
  if (x.d(verge) < 7.21) {
    const p = offset(lunch[0], 1.917, 0, 0.135, 0.037);
    const stem = offset(p, 1.71, 0, 0.084 * sin(0.347 * x.clock));
    x.draw('Youngster', 'black', stem, 1.71, {
      scale: 0.522,
      speed: 0.167,
      drink: max(0, sin(7.336 * x.clock)),
      turn: 0.146 * sin(x.clock),
    });
  }
  const b = plot(s.site || 1);
  if (x.d(b.centre) < 7.62) {
    if (sun) {
      x.draw('Nine', 'hawker', branch(b), b.coat[3], { pitch: -1.224, grip: 1, land: 0.933 });
    } else {
      const beds = [b.left, Object.assign([...b.right], { high: true })];
      gardenRound(
        x,
        'Nine',
        beds,
        [Number(s.firstFlight === 2), Number(s.firstFlight !== 2)],
        7.13,
        (x.work.nine ??= {}),
      );
    }
  }
}

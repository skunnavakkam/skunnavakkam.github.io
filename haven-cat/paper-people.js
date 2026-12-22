// The four players in the fair wear things made with the same paper as
// the town. Attachment points follow the bones of the ordinary rat model.
import { rayColliders } from './engine.js';
import { makeCritter } from './critter.js';
import { X, Z, offset, onto, span, wrap, yaw, tau } from './paper-plan.js';
import {
  cream,
  milk,
  pool,
  pine,
  navy,
  ochre,
  gold,
  vermilion,
  peach,
  brick,
  wine,
  ink,
  lilac,
  rose,
} from './paper-cut.js';
import { ids } from './paper-book.js';

const { PI, cos, sin, abs, max, min } = Math;
const sizes = { Penny: 1.079, Bevel: 1.24, Oriel: 1.441, Trestle: 1.382 };
const fur = {
  Penny: [2.62, 1.523, 1.084],
  Bevel: [1.134, 1.179, 1.388],
  Oriel: [2.356, 2.083, 1.896],
  Trestle: [1.903, 1.299, 0.969],
};
function bow(head) {
  // Two folded loops from a red programme, still white on the back.
  const b = head.turn(0, 0.027, -0.015, 0, -0.253, 0.177);
  for (const k of [-1, 1]) {
    const x = k * 0.034;
    b.face(
      [
        [0, 0, 0],
        [x, 0.018, 0],
        [x * 0.871, -0.011, 0],
      ],
      brick,
    );
    b.face(
      [
        [0, 0, 0.004],
        [x, 0.018, 0],
        [x * 0.746, 0.006, 0.011],
      ],
      vermilion,
    );
    b.face(
      [
        [0, 0, 0.004],
        [x * 0.746, 0.006, 0.011],
        [x * 0.871, -0.011, 0.001],
      ],
      0xef6131,
    );
    b.face(
      [
        [x * 0.746, 0.006, 0.011],
        [x, 0.018, 0],
        [x * 0.871, -0.011, 0.001],
      ],
      milk,
    );
    b.face(
      [
        [0, 0, 0],
        [x * 0.607, -0.01, -0.006],
        [x * 0.683, -0.021, -0.014],
        [x * 0.306, -0.021, -0.015],
      ],
      brick,
    );
  }
  b.ball(0, 0.001, 0.006, 0.008, gold, 7);
}
function cap(head) {
  const b = head.turn(0, 0.022, 0.004, 0.066, 0.109, -0.091);
  for (const k of [-1, 1]) {
    const base = [k * 0.031, 0.003, 0.01];
    b.face([[0, 0.006, 0.017], base, [k * 0.018, 0.028, -0.016], [0, 0.026, -0.013]], ochre);
    b.face([base, [k * 0.023, 0.002, -0.016], [k * 0.018, 0.028, -0.016]], peach);
    b.face(
      [
        [k * 0.023, 0.002, -0.016],
        [0, 0.005, -0.02],
        [0, 0.026, -0.013],
        [k * 0.018, 0.028, -0.016],
      ],
      gold,
    );
    b.face(
      [
        [0, 0.006, 0.017],
        [k * 0.019, 0.026, -0.016],
        [0, 0.001, 0.01],
      ],
      cream,
    );
  }
  b.block(0, 0.001, 0.013, 0.054, 0.007, 0.014, pine);
  b.top(0, 0.002, 0.024, 0.046, 0.011, ink);
  b.disc(0, 0.006, 0.02, 0.005, gold, 8);
  b.top(0, 0.027, -0.015, 0.041, 0.006, cream);
}
function spectacles(head) {
  for (const k of [-1, 1]) {
    const g = head.turn(0.021 * k, 0.006, 0.024, 0.913 * k, -0.164);
    g.arc(0, 0, 0, 0.0122, 0, tau, 0.0027, 0x472d38, 15);
    g.arc(0, 0, 0.001, 0.0121, 0, tau, 0.0015, gold, 15);
    g.arc(0, 0, 0.001, 0.0091, 0.73, 1.74, 0.0011, milk, 5);
    head.strut([k * 0.027, 0.006, 0.015], [k * 0.025, 0.014, -0.011], 0.0013, ochre, 5);
    head.strut([k * 0.014, 0.007, 0.032], [0, 0.008, 0.035], 0.0013, gold, 5);
  }
  const b = head.turn(0.023, 0.017, -0.012, 0.387, -0.281, -0.486);
  b.tube(0, 0, 0, 0.014, 0.011, 0.004, rose, 9);
  b.tube(0, 0.004, 0, 0.007, 0.013, 0.018, lilac, 8);
  b.tube(0, 0.022, 0, 0.013, 0.009, 0.006, wine, 8);
  b.disc(0, 0.018, 0.013, 0.004, gold, 6);
}
function dress(a, m, name, r) {
  const hat = a.cut(),
    s = m.mesh.skeleton.bones;
  if (name === 'Penny') bow(hat);
  if (name === 'Bevel') cap(hat);
  if (name === 'Oriel') spectacles(hat);
  const field = hat.bake(s[2], name + '’s Sunday best', false);
  field.scale.setScalar(1 / 2.84);
  const tailor = a.cut(),
    colour = { Penny: vermilion, Bevel: ochre, Oriel: lilac, Trestle: pool }[name];
  // A scarf on the neck and a brass fare token.
  const t = tailor.turn(0, 0.006, 0.005, 0, PI / 2);
  t.tube(0, 0, 0, 0.037, 0.035, 0.012, colour, 11);
  t.tube(0, 0.008, 0, 0.036, 0.036, 0.0022, cream, 11);
  t.turn(0, 0, 0.037).tube(0, 0, 0, 0.007, 0.007, 0.01, ochre, 8);
  if (name === 'Trestle') {
    const coat = a.cut().turn(0, 0.008, -0.018, 0, PI / 2);
    coat.tube(0, -0.017, 0, 0.042, 0.037, 0.053, navy, 13);
    coat.tube(0, -0.017, 0, 0.043, 0.042, 0.004, jade, 12);
    for (const k of [-1, 1]) {
      coat.strut([0.041 * k, 0.003, 0], [0.038 * k, 0.019, -0.009], 0.0021, cream, 4);
      coat.ball(0.039 * k, 0.021, -0.009, 0.0029, gold, 5);
    }
    const blue = coat.bake(s[1], 'The blue coat', false);
    blue.scale.setScalar(1 / 2.84);
    a.animate(() => (blue.visible = r.s.word === 'quiet' && r.scene > ids.decision));
    const ends = tailor.turn(0.014, 0.041, 0.003);
    ends.ball(0, 0, 0, 0.009, 0x228582, 6);
    for (const k of [-1, 1]) {
      ends.face(
        [
          [0, 0.005, 0],
          [k * 0.012, 0.002, -0.002],
          [k * 0.024, 0.009, -0.032],
          [k * 0.008, 0.012, -0.019],
        ],
        pool,
      );
    }
  }
  const coat = tailor.bake(s[1], name + '’s scarf', false);
  coat.scale.setScalar(1 / 2.84);
  const shadow = a.cut();
  shadow.shadow(0, 0.005, 0.003, 0.227, 0.424);
  shadow.bake(m.group, 'Shade', false);
}
const jade = 0x2a8281;
export const firstBench = [-3.972, 17.402, 0.284];
export const firstTickets = [-3.973, 17.697, 0.302];
export const lunchSeat = [2.244, 7.698, 0, PI];
const extraSeat = [-1.097, 7.878, 0.223, -PI / 2];
function blocking(a, s, cast) {
  // Every movement between scenes takes place off stage, or from the
  // familiar little roof seat to the adjacent step.
  const on = (id, side, v) => [...onto(id, side, v).slice(0, 2), 0.089, 0];
  const rear = (x, z) => offset(a.rail.roof, x, z);
  const before = (id) => s < ids[id];
  const until = (id) => s <= ids[id];
  const behind = [3.98, 6.535, 0, 0.786];
  const theatre = [-5.483, 17.816, 0, 1.238];
  const hall = [-5.176, -8.35, 0.144, 0.921];
  if (cast === 'Penny') {
    if (until('tickets')) return [...firstBench, 0.961];
    if (until('board')) return on('depot', 1.04, 0.566);
    if (until('library')) return rear(-0.189, -0.381);
    if (until('axle')) return on('library', 1.121, 0.609);
    if (until('word')) return behind;
    if (before('loft')) return theatre;
    if (until('permission')) return [-16.816, -9.332, 3.152, 0.341];
    if (until('poster')) return theatre;
    if (until('secret')) return [-7.684, 14.878, 3.458, 0.183];
    if (until('high')) return [20.628, -16.517, 4.165, -0.574];
    if (until('wings')) return [16.721, 12.066, 0.358, 0.611];
    if (until('plans')) return behind;
    if (until('cards')) return [-8.365, -1.37, 0, -0.376];
    if (until('price')) return [-14.224, -19.194, 0, -0.242];
    if (until('measure')) return [20.829, 17.764, 0.179, -0.943];
    if (until('rival')) return [-14.241, -19.194, 0, -0.242];
    if (until('seatTwo')) return on('depot', 1.121, 0.385);
    if (until('endRun')) return rear(-0.178, -0.254);
    if (until('prize')) return [17.724, 12.139, 0.358, 0.561];
    if (until('return')) return [17.614, 10.106, 0, -2.756];
    return rear(-0.177, -0.254);
  }
  if (cast === 'Trestle') {
    if (until('decision')) return lunchSeat;
    if (until('seatTwo')) return on('depot', 1.072, -0.564);
    if (until('endRun')) return rear(0.175, -0.263);
    if (until('return')) return [18.133, 12.194, 0.358, 0.363];
    return rear(0.176, -0.258);
  }
  if (cast === 'Bevel') {
    if (until('spring')) return extraSeat;
    if (until('permission')) return [-18.214, -7.762, 0, -1.684];
    if (until('strip')) return extraSeat;
    if (until('hill')) return [18.353, -7.145, 0, -1.418];
    if (until('wings')) return [19.694, 11.496, 0.358, -0.621];
    if (until('plans')) return extraSeat;
    if (until('forks')) return [-4.847, 9.378, 0, 0.702];
    if (until('slip')) return [-17.992, -19.225, 0, 0.436];
    if (until('measure')) return [19.611, 17.767, 0.179, 1.012];
    if (until('testStrip')) return [17.397, 12.411, 0.358, 0.226];
    if (until('recount')) return extraSeat;
    if (until('rival')) return theatre;
    if (until('windUp')) return extraSeat;
    if (until('seatTwo')) return on('depot', 1.523, -0.392);
    if (until('endRun')) return rear(0.176, -0.716);
    if (until('return')) return [19.383, 11.786, 0.358, -0.331];
    return [-16.272, -19.119, 0, 0.46];
  }
  if (cast === 'Oriel') {
    if (until('terms')) return hall;
    if (until('reach')) return [19.825, 12.253, 0.358, -0.678];
    if (until('slip')) return [4.711, -19.939, 0, -0.126];
    if (until('rival')) return [19.084, 11.946, 0.358, -0.452];
    if (until('bargain')) return [4.711, -19.939, 0, -0.126];
    if (until('seatTwo')) return on('depot', 1.546, 0.382);
    if (until('endRun')) return rear(-0.176, -0.734);
    return [18.788, 12.201, 0.358, 0.25];
  }
}
// Two exits that stay in full view. The last one leads around the
// end of the theatre flats, well clear of their feet.
function exitPath(name, old, id) {
  if (name !== 'Penny') return null;
  if (old === ids.tickets && id === ids.cab)
    return [
      [-3.637, 17.056, 0],
      [-2.414, 15.529, 0],
      [-1.935, 14.154, 0],
      [-1.934, 13.831, 0.089],
    ];
  if (old === ids.prize && id === ids.coins)
    return [
      [16.321, 12.164, 0.358],
      [15.883, 12.126, 0],
      [15.873, 9.979, 0],
    ];
  return null;
}
function player(a, r, name, index) {
  const m = makeCritter('rat'),
    g = m.group;
  const scale = sizes[name];
  g.name = 'Night Fair • ' + name;
  g.scale.setScalar(scale);
  m.mesh.material.color.setRGB(...fur[name]);
  m.mesh.castShadow = false;
  a.group.add(g);
  dress(a, m, name, r);
  let d = 0,
    pos = null,
    scene = -1,
    angle = 0,
    start = null,
    travel = 0,
    path = null,
    walking = false;
  const lookAt = () => pos && offset(pos, 0, 0, 0.063 * scale);
  function portrait() {
    if (!pos) return;
    const p = a.pos,
      [x, z, h] = lookAt(),
      stride = 0.313 * scale,
      dy = 0.091 * scale;
    const toward = span(pos, p) > 0.068 ? yaw(pos, p) : angle;
    let best = -Infinity,
      direction = angle,
      reach = stride;
    // Ask the actual room how much of each camera angle is clear.
    for (const delta of [0.896, -0.896, 1.28, -1.28, 0.5, -0.5, 1.72, -1.72, 0]) {
      const heading = toward + delta,
        dx = sin(heading),
        dz = cos(heading);
      const full = rayColliders(x + X, h, z + Z, dx, 0, dz, stride + 0.073);
      const length = min(stride, full - 0.047);
      const hx = p[0] - x,
        hz = p[1] - z;
      const block = min(length, max(0, hx * dx + hz * dz));
      const clearance = Math.hypot(hx - block * dx, hz - block * dz);
      const score =
        min(1, clearance / (a.p.form === 'rat' ? 0.115 : 0.236)) + length * 4.79 - abs(delta - 0.147) * 0.132;
      if (score > best) {
        best = score;
        direction = heading;
        reach = max(0.175, length);
      }
    }
    const focus = offset([x, z, h, angle], 0, 0.021 * scale, -0.033 * scale);
    a.photo([x + sin(direction) * reach, z + cos(direction) * reach, h + dy], focus, 43);
  }
  function update(dt, t, reset, actual = dt) {
    const id = r.scene;
    const target = blocking(a, id, name);
    if (!target) {
      g.visible = false;
      return;
    }
    if (reset || id !== scene) {
      const dist = pos ? span(pos, target) : 0;
      if (!reset && walking && id === ids.board) {
        scene = id;
      } else {
        path = reset ? null : exitPath(name, scene, id);
        walking = !!path;
        start = reset || !pos || (!walking && (dist > 2.73 || dist < 0.05)) ? null : pos.slice();
        travel = 0;
        scene = id;
        if (!start) angle = target[3] || 0;
      }
    }
    let speed = 0,
      leap = 0;
    pos = target;
    let goal = path?.[0] || target;
    if (start) {
      const gap = span(start, goal);
      travel = min(1, travel + dt * (walking ? 2.263 / max(0.23, gap) : 1.352));
      pos = goal;
      if (travel === 1) {
        if (path?.length) {
          start = path.shift();
          travel = 0;
          goal = path[0] || target;
        } else {
          start = null;
          path = null;
          walking = false;
        }
      } else {
        const k = walking ? travel : travel * travel * (3 - 2 * travel);
        pos = [...goal.slice(0, 3).map((n, i) => start[i] + (n - start[i]) * k), goal[3] || 0];
        leap = (walking ? (abs(start[2] - goal[2]) > 0.16 ? 0.119 : 0) : 0.236) * sin(PI * travel);
        speed = walking ? 2.263 : gap * 1.57;
      }
    }
    const dist = span(a.pos, pos);
    g.visible = dist < 18.6;
    if (!g.visible) return;
    const h = Math.abs(pos[2] - a.pos[2]);
    const riding = Math.abs(pos[2] - 0.932) < 0.004;
    const follow = !riding && dist < 2.086 && dist > 0.116 && h < 0.76;
    const looking = riding && r.scene >= ids.send;
    const across =
      looking && (name === 'Penny' || name === 'Trestle')
        ? name === 'Trestle'
          ? -0.307 - 0.273 * sin(0.764 * a.time)
          : 0.212 + 0.202 * sin(0.934 * a.time + 0.2)
        : 0;
    const targetYaw = start ? yaw(start, goal) : follow ? yaw(pos, a.pos) : (target[3] || 0) + across;
    const turn = wrap(targetYaw - angle);
    angle += turn * (reset || riding ? 1 : 1 - Math.exp(-min(5, actual * 8)));
    const idle = sin(a.time * (0.803 + 0.026 * index) + index * 6.97);
    g.rotation.y = angle + (start || follow || riding ? 0 : 0.197 * idle);
    g.position.set(pos[0], pos[2] + leap + (looking ? 0.018 : 0.005), pos[1]);
    d += actual;
    if (d > 0.033 || reset || dist < 2.112) {
      m.update(d, speed / scale, turn * 2, leap > 0.078, 0);
      m.mesh.skeleton.bones[2].rotation.x += follow ? (a.p.form === 'rat' ? 0.03 : -0.217) : 0.058 * idle;
      d = 0;
    }
  }
  a.animate(update);
  return {
    name,
    m,
    get pos() {
      return pos;
    },
    lookAt,
    portrait,
  };
}
export function cast(a, r) {
  return Object.fromEntries(Object.keys(sizes).map((name, i) => [name, player(a, r, name, i)]));
}

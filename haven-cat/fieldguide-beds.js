// Three landscapes offer three different ways through. The choice is
// made in the actual patch. The path and the animal survive the ending.
import {
  plot,
  offset,
  arc,
  shift,
  sip,
  range,
  yaw,
  smooth,
  unit,
  PI,
  sin,
  cos,
  max,
} from './fieldguide-habitat.js';
export const windSide = (s) => (s.seed & 1 ? -1 : 1);
export const emptyReed = (s) => (s.seed >>> 3) % 3;
export const bedNames = ['the rose walk', 'the stumps', 'the trees'];
export const greenStem = (b, i) => offset(b.centre, b.theta, (i - 1) * 0.506, -0.737);
export const departure = (b) => offset(b.origin, b.theta, 0.163, 0.067, 0.006);
export const hollow = (b) => offset(b.destination, b.theta, -0.011, 0.023, 0.035);
export const routeMid = (b) => offset(b.centre, b.theta, 0, -0.128, 0.005);
export const charge = (b, angle = 0) => offset(b.centre, b.theta, 0.047, -0.411, 0.004).concat(b.theta + angle);
export const meal = (b, right) => sip(right ? b.right : b.left, right);
export const oldNest = (b) => offset(b.coat, b.coat[3], 0, 0, 0.016);
export const branch = (b) => offset(oldNest(b), b.coat[3], 0, 0.137, 0.31);
export const firstChoice = (s) => (s.seed >>> 2) & 1;

export function finalBeds(x) {
  const { state: s, chapter: c, id, draw } = x;
  for (const site of [1, 2, 3]) {
    const b = plot(site),
      key = 'garden' + site;
    if (x.d(b.centre) > 9.9) continue;
    const mine = s.site === site;
    const secure = mine && (c > 21 || ['late', 'skin', 'crack'].includes(id));
    const well = mine && (c >= 22 || id === 'skin' || id === 'crack');
    draw(key + 'start', 'primrose', b.origin, b.origin[3], { open: 0.224 });
    draw(key + 'end', well ? 'hole' : 'litter', b.destination);
    draw(key + 'twig', 'perch', oldNest(b), b.coat[3]);
    draw(key + 'left', 'primrose', b.left, b.left[3], {
      open: c > 22 || id === 'test' ? (firstChoice(s) === 0 ? 1 : 0.164) : 0.56,
    });
    draw(key + 'right', 'salvia', b.right);
    if (!mine || c !== 22 || !x.ctx.active) {
      draw(key + 'old', 'case', oldNest(b), b.coat[3], {
        open: mine && c > 22 ? 1 : 0,
        roll: mine && c === 21 && well ? 0.151 * max(0, sin(x.clock * 2.94)) ** 9 : 0,
      });
    }
    if (site === 1) {
      const d = windSide(s),
        fixed = mine && (secure || id === 'secure');
      const f = unit((x.elapsed - (x.local.gust ?? -55)) / 1.246);
      const loose = offset(b.centre, b.theta, 0.12 * d + 0.084 * d * cos(x.clock * 2.331), 0.285, 0.001);
      const at = fixed ? routeMid(b) : arc(loose, shift(loose, 0.442 * d, 0.113), sin(PI * f), 0.154);
      const tilt = d * (0.075 + 0.144 * cos(x.clock * 2.462) + sin(PI * f) * 0.76);
      draw(key + 'canopy', 'blanket', at, b.theta + PI / 2, { pitch: fixed ? 0 : tilt, roll: fixed ? 0 : -0.127 });
      draw(key + 'stop', 'green', offset(b.centre, b.theta, 0.31 * d, -0.23), b.theta);
    } else if (site === 2) {
      for (let i = 0; i < 3; i++) {
        const index = emptyReed(s);
        const p = greenStem(b, i);
        p[3] = b.theta + 0.313 * (i - 1);
        const occupied = i === (index + 1) % 3;
        draw(key + 'reeds' + i, 'reeds', p, p[3], {
          sealed: i === (index + 2) % 3,
          lined: occupied,
          scale: 0.872,
        });
        if (occupied && c <= 21 && mine) {
          const t = x.elapsed % 7.7;
          const v = smooth(t / 2.617) * (1 - smooth((t - 4.577) / 2.987));
          const traveller = offset(p, p[3], -0.012, 0.084, 0.172);
          const bee = arc(shift(traveller, 0.712, 0.287, 0.454), traveller, v, 0.193);
          draw(key + 'bee', 'bee', bee, p[3] + PI, { scale: 1.26, land: v, cargo: t < 4.433, speed: 1 - v });
        }
      }
      draw(key + 'canopy', 'bark', routeMid(b), b.theta + 1.617, {
        pitch: secure ? 0 : 0.142,
        roll: secure ? 0.02 : 0.587,
        scale: 1.271,
      });
      if (secure) {
        draw(key + 'prop', 'green', offset(b.centre, b.theta, 0.137, 0.023), b.theta, { scale: 0.51 });
      }
    } else {
      draw(key + 'red', 'salvia', charge(b), b.theta);
      if (c === 20 && (!mine || (id !== 'fix' && id !== 'secure'))) treeBird(x, b);
      if (secure) draw(key + 'quiet', 'green', offset(b.centre, b.theta, 0.015, -0.154), b.theta);
    }
  }
}

function treeBird(x, b) {
  const s = x.state,
    m = x.local,
    p = charge(b);
  const under = x.d(p) < 0.938 && x.cat;
  const shout = x.call?.cat && x.call.age < 2.1 && range(x.call.p, p) < 2.169;
  const back = x.id === 'secure';
  const t = x.elapsed % (back ? 7.819 : 5.141);
  const low = sip(p, true),
    high = sip(b.right, true);
  if (under || shout) m.alarm = x.elapsed;
  const watching = m.alarm != null && x.elapsed - m.alarm < 2.479;
  const target = under || shout || watching || back ? 1 : 0;
  m.move = unit((m.move ?? 0) + x.dt * (target ? 0.79 : -0.665));
  const panic = smooth(m.move);
  const u = back ? 0.586 + 0.414 * cos(t * 0.8036) : smooth(t / 1.722) * (1 - smooth((t - 2.94) / 1.91));
  const a = back ? shift(high, -0.38, 0.67, 0.264) : low;
  const v = back ? u : max(panic, u);
  const point = arc(a, high, v, 0.313, 0.132);
  const angle = yaw(p[3] + PI, b.right[3] + PI, v);
  if (s.site && s.site !== 3) return;
  x.draw('Sorrel', 'bird', point, angle, { speed: sin(v * PI), drink: 1 - sin(v * PI) });
  if (x.id === 'fix' && panic > 0.84 && (under || shout)) {
    x.mark(
      point,
      'Watch him take the longer route',
      [
        ['Sorrel', 'I know you. I can eat in peace at the other end.'],
        'His new route leaves a very long pause between passes.',
      ],
      { range: 2.62, width: 0.364, elevation: 0.285, set: { arrange: 3 } },
    );
  }
  if (back && x.available) {
    const at = shift(departure(b), 0, 0, 0.032);
    if (x.cat)
      x.aside(at, 'Watch from the leaf', ['A little shadow races past the leaf. My shadow stays where it is.'], {
        range: 0.982,
      });
    else if (v > 0.615) {
      x.mark(
        at,
        'Signal when the shadow passes',
        ['I turn my whiskers towards the gap. Two little feet feel their way out.'],
        { range: 0.688, width: 0.269, elevation: 0.404, glow: 0.152 },
      );
    } else x.aside(at, 'Watch the ground', ['The shadow of a bird crosses his path.'], { range: 0.688 });
  }
}
function leaves(x, b) {
  const dir = windSide(x.state);
  const point = offset(b.centre, b.theta, 0.111 * dir, 0.292, 0.062);
  if (x.id === 'fix') {
    const side = (x.p[0] - point[0]) * cos(b.theta) - (x.p[1] - point[1]) * sin(b.theta);
    if (x.cat)
      x.act(
        point,
        'Pin the loose leaf',
        () => {
          x.listen('paper', point);
          if (side * dir > -0.143) {
            x.local.gust = x.elapsed;
            x.pause(shift(point, 0, 0, 0.02), { width: 1.087, hold: 1.454, elevation: 0.657 });
            x.told('whipped', 'The leaf slips free', 'It skitters off the same way as the dry grass.');
          } else {
            x.pass(
              [
                'The wind presses my chest instead of the leaf. Now the tip rests against the grass.',
                'The stem keeps trying to spring back.',
              ],
              { arrange: dir === 1 ? 1 : 2 },
            );
          }
        },
        { range: 0.778, glow: 0.294 },
      );
    else x.aside(point, 'Test the wind', ['My whiskers are going the same way as that leaf.'], { range: 0.657 });
    return;
  }
  const tip = offset(routeMid(b), b.theta, -0.34, 0.014, 0.023);
  const nose = offset(tip, b.theta, 0.076, -0.013);
  if (!x.cat && x.d(nose) < 0.274) {
    x.mark(
      tip,
      'Tuck the stem underneath',
      ['The stem catches at the root. The leaf makes a little roof over the open stretch.'],
      { width: 0.481, glow: 0.144, elevation: 0.441 },
    );
  } else
    x.aside(tip, 'Look beneath the leaf', ['There’s a gap at the root, hardly the size of one little paw.'], {
      range: 0.711,
      width: 0.428,
      elevation: 0.296,
    });
}
function oldStems(x, b) {
  if (x.id === 'fix') {
    const empty = emptyReed(x.state);
    for (let i = 0; i < 3; i++) {
      const plant = greenStem(b, i);
      const at = offset(plant, b.theta, 0, 0.091, 0.157);
      const correct = i === empty;
      x.act(
        at,
        'Test the hollow of this stem',
        () => {
          if (correct)
            x.pass(
              [
                'An open reed. A loose bit has broken away and is lying in the grass.',
                'Just the right length to hold that roof up.',
              ],
              { arrange: i + 1 },
            );
          else if (i === (empty + 1) % 3)
            x.miss(['A roll of green leaves inside. Somebody is living in this one.']);
          else x.miss(['The end is capped like a little green drum. Best to leave this one alone.']);
        },
        { width: 0.213, elevation: 0.716, angle: b.theta, range: 0.559, glow: 0.143, calm: 0.191 },
      );
    }
    return;
  }
  const sag = shift(routeMid(b), 0, 0, 0.064);
  if (x.cat)
    x.mark(
      sag,
      'Lift the bark and brace it',
      [
        'One paw lifts the wood. The broken stalk catches underneath. There’s room now to pass without scraping a horn.',
      ],
      { width: 0.657, elevation: 0.514, range: 0.693 },
    );
  else
    x.aside(
      sag,
      'Push against the bark',
      ['A very large voice would be useful. A very large paw would be better.'],
      { range: 0.486, width: 0.394, elevation: 0.184 },
    );
}
export function intervene(x, b) {
  if (x.state.site === 1) return leaves(x, b);
  if (x.state.site === 2) return oldStems(x, b);
  return treeBird(x, b);
}

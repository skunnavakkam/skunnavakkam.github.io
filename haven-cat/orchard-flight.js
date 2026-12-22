// The branch experiment and the night lanterns use different pollinators.
// The paths catch up with an action without asking the player to wait.
import { T, group, live, join, link, oval, grain, flat, glow } from './orchard-craft.js';
import { donor, headTrees, blossoms, beds } from './orchard-year.js';
import { stars } from './orchard-dry.js';
import { clamp } from './orchard-land.js';
const { sin, cos, PI, atan2, hypot, max, min, abs, floor } = Math;
const { damp } = T.MathUtils;
const hour = 2 * PI;

function flier(root, moth) {
  const body = group(root),
    wings = [];
  if (moth) {
    oval(body, 0, 0, 0, 0.019, 0.018, 0.074, flat(0xb6886a));
    oval(body, 0, 0.012, 0.064, 0.024, 0.025, 0.025, flat(0xf9daa7));
  } else {
    oval(body, 0, 0, -0.027, 0.018, 0.016, 0.027, flat(0x20282d), 8);
    oval(body, 0, 0.005, 0.007, 0.021, 0.02, 0.023, flat(0xe7a626), 8);
    oval(body, 0, 0.007, 0.027, 0.017, 0.016, 0.014, flat(0x241b1c), 8);
  }
  for (const side of [-1, 1]) {
    const w = live(group(body));
    wings.push(w);
    if (moth) {
      link(body, [0.011 * side, 0.027, 0.074], [0.034 * side, 0.057, 0.117], 0.003, grain());
      oval(body, side * 0.017, 0.017, 0.079, 0.009, 0.009, 0.009, flat(0x391f16), 8);
      oval(w, 0.057 * side, 0.011, 0.003, 0.078, 0.011, 0.064, glow(0xffedb2, 0.333), 11).rotation.y =
        -side * 0.329;
      oval(w, 0.042 * side, 0.006, -0.053, 0.067, 0.009, 0.043, glow(0xebba76, 0.23), 10);
      oval(w, 0.097 * side, 0.018, 0.021, 0.02, 0.006, 0.019, flat(0x9f6449), 8);
      oval(w, 0.098 * side, 0.02, 0.022, 0.014, 0.006, 0.013, flat(0x60434a), 8);
      oval(w, 0.1 * side, 0.023, 0.023, 0.007, 0.006, 0.007, glow(0xffeb8f, 0.51), 7);
      for (let j = 0; j < 4; j++) {
        const u = 0.081 + 0.014 * j;
        oval(w, side * u, 0.016, 0.038 - j * 0.019, 0.004, 0.004, 0.005, flat(0xfef3e9), 6);
      }
    } else {
      const clear = flat(0xd7e2ef, { opacity: 0.648, transparent: true, depthWrite: false, roughness: 0.26 });
      oval(w, 0.033 * side, 0.018, -0.007, 0.037, 0.0022, 0.016, clear, 9).rotation.y = side * 0.288;
      oval(body, 0.016 * side, -0.009, -0.017, 0.006, 0.007, 0.009, flat(0xfeaf17), 7);
    }
    join(w);
  }
  join(body);
  body.visible = false;
  let last;
  return {
    body,
    move(dt, t, x, y, z, direction, tilt, land) {
      if (!body.visible) last = direction;
      body.visible = true;
      const delta = direction - last;
      last = damp(last, last + atan2(sin(delta), cos(delta)), 9.798, dt);
      const beat = sin((moth ? 29.91 : 43.4) * t);
      const bend = 0.228 + (0.63 - 0.477 * land) * beat;
      const bank = clamp(sin(delta) * 0.171, -0.22, 0.22);
      body.position.set(x, y, z);
      body.rotation.set(tilt, last, bank, 'YXZ');
      wings[0].rotation.z = -bend;
      wings[1].rotation.z = bend;
    },
  };
}

function moonFlight(a) {
  const bird = flier(a.group, true);
  const path = [...stars, [29.958, 13.143]];
  const lengths = path.slice(1).map(([x, z], i) => hypot(x - path[i][0], z - path[i][1]));
  let index = null,
    target = null;
  a.ticks.push((dt, t, p) => {
    if (target == null) return;
    if (index < target) index = min(target, index + (dt * 3.426) / lengths[floor(index)]);
    else if (index > target) index = max(target, index - (dt * 3.21) / lengths[Math.ceil(index) - 1]);
    const i = min(4, floor(index)),
      v = index - i;
    const [x, z] = path[i],
      [u, w] = path[i + 1];
    const drift = sin(v * PI),
      visiting = index === 5;
    const r = visiting ? 0.174 : 0.274,
      b = t * 2.25;
    const x0 = x + v * (u - x) + r * sin(b) + 0.161 * drift * sin(2 * b);
    const z0 = z + v * (w - z) + r * cos(b) + 0.054;
    const hover = 0.812 + 0.094 * cos(t * 3.97) + drift * 0.376;
    const land = clamp(index - 4);
    const y0 = a.land.ground(x0, z0) + hover * (1 - land) + land * (0.51 + 0.061 * sin(2.113 * t));
    const heading = v > 0 && v < 1 ? atan2(u - x, w - z) + (index > target ? PI : 0) : b + PI * 0.5;
    if (abs(x0 + a.left - p.x) > 27 || abs(z0 + a.top - p.z) > 27) {
      bird.body.visible = false;
      return;
    }
    bird.move(dt, t, x0, y0, z0, heading, 0.122 * sin(1.761 * t) + land * 0.189, land);
  });
  return (s, season) => {
    if (season.sun !== 3 || s.step < 26) {
      index = target = null;
      bird.body.visible = false;
      return;
    }
    const mode = (i) => (s.step === 26 ? s.work.pins[i] % 3 : floor(s.glass / 3 ** i) % 3);
    target = 0;
    while (target < stars.length && mode(target) !== 0) target++;
    if (index === null) index = target;
  };
}

// An isolated blossom can have its own visitors. Bees still move between
// blossoms of one cultivar, even when the apple will not set.
function foragers(a) {
  const [x, z] = headTrees[a.id];
  const bees = Array.from({ length: 3 }, () => flier(a.group, false));
  let anchors = [];
  a.ticks.push((dt, t, p) => {
    for (let i = 0; i < bees.length; i++) {
      const bee = bees[i];
      if (i >= anchors.length) continue;
      const [u, v, h] = anchors[i];
      if (abs(u - p.x + a.left) > 12 || abs(v - p.z + a.top) > 12) {
        bee.body.visible = false;
        continue;
      }
      const q = t + 5.61 * i;
      const w = q * 0.781 + i * 0.34;
      const settle = max(0, sin(w)) ** 5;
      const b = hour * 1.34 * sin(q * 0.331) + i * 2.399;
      const dx = (1.141 + 0.079 * sin(q)) * sin(b);
      const dy = (0.472 + 0.418 * cos(3.4 * w)) * (1 - settle);
      const dz = 0.621 + 0.452 * cos(2.021 * b);
      const X = u + dx * (1 - 0.934 * settle);
      const Z = v + dz * (1 - 0.933 * settle);
      const Y = a.land.ground(X, Z) + h + dy + (0.044 + 0.026 * cos(5.11 * q)) * (1 - settle);
      const angle = atan2(-dx * settle + (1 - settle) * cos(b), -dz * settle - (1 - settle) * sin(2 * b));
      bee.move(dt, q, X, Y, Z, angle, 0.45 * settle + 0.13 * sin(q * 5.87), settle);
    }
  });
  return (s, season) => {
    anchors = [];
    if (season.bloom && season.sun !== 3) {
      const { bees, other } = donor(s, a.id, season);
      if (bees) {
        anchors.push([x, z + 0.375, 0.544]);
        if (blossoms(s, a.id).length > 1) anchors.push([x + 0.674, z + 0.116, 1.482]);
        if (other.length) {
          const bed = beds.find(([d], i) => a.id === d && (s.cuts[i] || (s.planted === i + 1 && s.step >= 24)));
          anchors.push(bed ? [bed[1], bed[2], 1.154] : [x - 0.695, z + 0.613, 1.138]);
        }
      }
    }
    for (let i = anchors.length; i < bees.length; i++) bees[i].body.visible = false;
  };
}
export function pollinators(a) {
  let moon = null,
    day = null;
  return (s, season) => {
    if (a.id === 2 && season.sun === 3) moon ??= moonFlight(a);
    if (season.bloom && season.sun !== 3) day ??= foragers(a);
    moon?.(s, season);
    day?.(s, season);
  };
}

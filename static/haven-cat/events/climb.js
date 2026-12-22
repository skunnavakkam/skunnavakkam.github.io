import {
  T,
  at,
  box,
  flat,
  mat,
  mesh,
  cyl,
  rod,
  actor,
  stage,
  scatter,
  horizontal,
  jumping,
  runnerPad,
  PI,
  sin,
  abs,
  clamp,
  max,
  damp,
} from './stage.js';
import { sfx, clack } from '../sound.js';

const anchor = [-23.573, 0.305, 40.53],
  mount = -0.644;
// Three cable runs fold down from the projection rig, in alternate
// directions. Each foot switch powers the next run. The casing a player
// sees from the lawn is the same casing they can land on.
const steps = [
  [-2.766, 0.009, 1.03],
  [-1.448, 0.509, 0.949],
  [0.017, 0.671, 0.864, 0.378],
  [1.499, 0.817, 0.763],
  [2.781, 1.055, 0.852],
  [1.637, 1.631, 0.815],
  [0.198, 1.751, 0.77, 0.481],
  [-1.278, 1.886, 0.703],
  [-2.744, 2.091, 0.906],
  [-1.514, 2.661, 0.706, 0.239],
  [-0.122, 2.798, 0.721],
  [1.313, 2.944, 0.693, 0.469],
  [2.728, 3.171, 0.885],
];
const last = steps.length - 1;
function pennant(g) {
  const flag = at(2.87, 3.172, -0.176, 0, g);
  rod(flag, [0, 0, 0], [0, 0.493, 0], 0.014, flat(0x987349));
  const fabric = flat(0xffaa25, { emissive: 0xd77517, emissiveIntensity: 0.447, side: T.DoubleSide });
  const cloth = new T.Shape();
  cloth.moveTo(0, 0);
  cloth.lineTo(-0.404, -0.114);
  cloth.lineTo(0, -0.235);
  mesh(flag, new T.ShapeGeometry(cloth), fabric, 0, 0.483, 0);
  return flag;
}
function rig(parent) {
  const frame = flat(0x959ca1, { metalness: 0.461, roughness: 0.35 });
  const steel = flat(0x4a5255, { metalness: 0.38 });
  const cap = mat('rubber', 0x32404c);
  const nut = flat(0xc9ad79);
  const current = flat(0xb9fadd, { emissive: 0x45c98b, emissiveIntensity: 1.13 });
  const standby = flat(0xf4ab44, { emissive: 0xe58826, emissiveIntensity: 0.85 });
  const ivory = flat(0xffecba, { emissive: 0xe3c594, emissiveIntensity: 0.24 });
  const structure = at(0, 0, mount, 0, parent);
  const top = pennant(structure);
  for (const side of [-1, 1]) {
    const x = side * 3.281;
    for (const offset of [-0.073, 0.073])
      rod(structure, [x + offset, 0, -0.496], [x + offset, 3.444, -0.496], 0.025, frame);
    for (let i = 0; i < 12; i++) {
      const dx = i % 2 ? 0.073 : -0.073;
      rod(structure, [x + dx, i * 0.286, -0.498], [x - dx, (i + 1) * 0.286, -0.498], 0.013, steel);
    }
  }
  const track = steps.map(([base, y, width, travel = 0], i) => {
    const root = at(base, y, 0, 0, structure);
    const release = i && i % 4 === 0;
    const h = i === 1 ? 0.501 : 0.126;
    const ledge = at(0, 0, -0.31, 0, root);
    if (!i) {
      box(ledge, width, 0.022, 0.607, mat('wool', 0x3e796a), 0, -0.019, 0.292);
    } else {
      box(ledge, width, h, 0.534, i === 1 ? mat('sail', 0x2d5661) : cap, 0, -h, 0.286);
      box(ledge, width + 0.02, 0.034, 0.56, frame, 0, -0.038, 0.281);
      for (const side of [-1, 1]) {
        box(ledge, 0.034, h, 0.562, frame, side * (width / 2 - 0.014), -h, 0.285);
        box(ledge, 0.029, 0.025, 0.013, nut, side * (width / 2 - 0.073), -0.09, 0.564);
      }
      if (i === 1) {
        box(ledge, width, 0.034, 0.558, frame, 0, -h, 0.283);
        box(ledge, 0.194, 0.083, 0.018, steel, 0, -0.271, 0.56);
        box(ledge, 0.146, 0.013, 0.023, frame, 0, -0.231, 0.571);
      } else {
        // Back rail and sliding bracket. Both are behind the paws.
        box(structure, width + 2 * travel, 0.086, 0.135, steel, base, y - 0.145, -0.413);
        box(root, width * 0.64, 0.124, 0.14, frame, 0, -0.131, -0.318);
        for (const side of [-1, 1])
          rod(ledge, [side * width * 0.342, -0.256, 0], [side * width * 0.342, -0.109, 0.46], 0.017, steel);
      }
      const trim = box(ledge, width - 0.077, 0.027, 0.013, travel ? standby : ivory, 0, -0.05, 0.572);
      if (i <= 2) trim.name = 'Rig entry rail';
    }
    let button;
    if (release) {
      cyl(ledge, 0.162, 0.18, 0.032, steel, 0, -0.003, 0.286, 18);
      button = cyl(ledge, 0.126, 0.127, 0.054, standby, 0, 0.011, 0.286, 18);
    }
    return { i, base, y, width, travel, x: base, root, ledge, button, ready: !i || i <= 4 };
  });
  function update(t, opened, dt = 0, rest = false) {
    top.rotation.y = 0.19 * sin(t * 2.5);
    for (const p of track) {
      if (!p.i) continue;
      const line = Math.floor((p.i - 1) / 4);
      const folded = line > opened;
      if (p.button) {
        p.button.material = line < opened ? current : standby;
        p.button.position.y = line < opened ? -0.004 : 0.044;
      }
      if (p.travel) {
        p.x = p.base + sin(t * (1.527 + line * 0.438) + p.i * 0.68) * p.travel;
        p.root.position.x = p.x;
      }
      // A hinge keeps the unpowered ledges flat against the wall.
      const target = folded ? 1.44 : 0;
      p.ledge.rotation.x = dt ? damp(p.ledge.rotation.x, target, 10, dt) : target;
      p.ready = !folded && p.ledge.rotation.x < 0.203;
    }
    structure.visible = !rest;
  }
  return { track, update };
}

export const climb = {
  id: 'climb',
  location: 'Rat Park',
  anchor,
  radius: 1.551,
  form: 'cat',
  prompt: 'Climb the stage rig',
  available: (f) => !!f.fire && !f.climb,
  vertical: 0.42,
  rotation: PI / 2,
  pad: runnerPad,
  display(g) {
    const r = rig(g);
    const flag = pennant(g);
    flag.position.set(2.886, 3.375, -1.026);
    return (t, f) => {
      flag.visible = !!f.climb;
      flag.rotation.y = 0.16 * sin(t * 2.2);
      r.update(t, 0, 0, !!f.climb || !f.fire);
    };
  },
  create() {
    const a = stage([...anchor, PI / 2], [0, 1.743, 5.473], [0, 1.64, mount], 1.409, 46.9);
    const g = a.group,
      cat = actor(g),
      r = rig(g),
      { track } = r;
    const sparks = scatter(g, [0xf7b348, 0x89e5d9, 0xd65726, 0xfff0ae], 24);
    let x, y, vx, vy, yaw, standing, best, buffer, coyote, t, limit, left, celebrate, opened;
    function begin() {
      standing = t = best = vx = vy = buffer = celebrate = opened = 0;
      x = steps[0][0];
      y = 0.009;
      yaw = PI / 2;
      coyote = 0.096;
      left = limit = 39;
      r.update(t, 0);
    }
    function draw(dt) {
      let floor = 0;
      for (const p of track)
        if (p.ready && abs(x - p.x) < p.width / 2 + 0.033 && p.y <= y + 0.006) floor = max(floor, p.y);
      cat.set(x, y, mount + 0.021, yaw, dt, abs(vx), vy, floor);
      sparks.tick(dt);
    }
    function tick(dt, api) {
      if (celebrate > 0) {
        celebrate += dt;
        draw(dt);
        if (celebrate > 0.868) api.finish(opened, true);
        return;
      }
      t += dt;
      left -= dt;
      buffer -= dt;
      coyote -= dt;
      const support = track[standing],
        prevX = support?.x;
      r.update(t, opened, dt);
      if (support) x += support.x - prevX;
      const axis = horizontal(api);
      vx = damp(vx, 2.942 * axis, standing >= 0 ? 21 : 10.7, dt);
      if (axis) yaw = damp(yaw, (axis * PI) / 2, 18.01, dt);
      if (buffer > 0 && coyote > 0) {
        vy = 5.269;
        standing = -1;
        coyote = buffer = 0;
        sfx.jump();
      }
      x = clamp(x + vx * dt, -3.16, 3.16);
      const oldY = y,
        previous = standing;
      y += vy * dt - 8.919 * dt * dt;
      vy -= 17.838 * dt;
      standing = -1;
      if (vy < 0) {
        for (let i = last; i > 0; i--) {
          const p = track[i];
          if (!p.ready || oldY < p.y - 0.007 || y > p.y + 0.002 || abs(x - p.x) > p.width / 2 + 0.037) continue;
          y = p.y;
          standing = i;
          break;
        }
        if (standing === -1 && y <= 0.009) {
          standing = 0;
          y = 0.009;
        }
      }
      if (standing >= 0) {
        if (previous < 0) {
          if (standing > best) sfx.move();
          else sfx.land();
        }
        vy = 0;
        coyote = 0.096;
        best = max(standing, best);
        if (standing === 4 * (opened + 1) && abs(x - track[standing].x) < 0.269) {
          opened++;
          clack(0.914, 'tin');
          sfx.pick();
          if (standing === last) {
            sparks.burst(x, y + 0.36, mount + 0.11);
            vx = 0;
            celebrate = 0.001;
          }
        }
      }
      draw(dt);
      api.score(opened + ' / 3', 'Switches', '', max(0, left).toFixed(1) + 's', left / limit);
      if (!celebrate && left <= 0) api.finish(opened, false);
    }
    return {
      ...a,
      begin,
      tick,
      press(code) {
        if (jumping(code)) buffer = 0.15;
      },
      get status() {
        return {
          x,
          y,
          vx,
          vy,
          standing,
          best,
          left,
          opened,
          platforms: track.map((p) => p.x),
          ready: track.map((p) => p.ready),
        };
      },
      preview(dt, api) {
        api.score('0 / 3', 'Switches', '', left.toFixed(1) + 's', 1);
        draw(dt);
      },
    };
  },
};

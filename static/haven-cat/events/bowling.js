import {
  T,
  at,
  box,
  cyl,
  flat,
  mat,
  turned,
  mesh,
  loop,
  sphere,
  shadow,
  actor,
  stage,
  PI,
  sin,
  cos,
  abs,
  min,
  max,
  clamp,
  lerp,
  damp,
  hypot,
  horizontal,
} from './stage.js';
import { sfx, clack } from '../sound.js';

function skittle(parent, x, z) {
  const o = at(x, 0, z, 0, parent);
  const ceramic = flat(0xfff1d8, { roughness: 0.32 });
  turned(
    o,
    0,
    0,
    0,
    [
      [0.039, 0],
      [0.047, 0.009],
      [0.058, 0.064],
      [0.059, 0.096],
      [0.052, 0.137],
      [0.029, 0.193],
      [0.026, 0.22],
      [0.038, 0.259],
      [0.034, 0.286],
      [0.024, 0.299],
      [0, 0.306],
    ],
    ceramic,
    18,
  );
  for (const h of [0.187, 0.214]) cyl(o, 0.029, 0.033, 0.017, flat(0xd33619), 0, h, 0, 18);
  const shade = shadow(parent, 0.293, 0.202);
  return { o, shade };
}
function makeBall(g) {
  const ball = at(0, 0, 0, 0, g);
  const blue = flat(0x18b7cb, { roughness: 0.26, metalness: 0.18 });
  sphere(ball, 0.113, blue, 0, 0, 0, 24);
  loop(ball, 0.111, 0.006, flat(0xffb244)).rotation.x = 1.153;
  for (const s of [-1, 1]) loop(ball, 0.098, 0.003, flat(0xffeba2), 0, s * 0.054, 0);
  return ball;
}
// A five-frame practice lane. Each setup moves the pocket to a different
// part of the lane. The second delivery always plays what is left standing.
const start = 1.548,
  width = 0.786;
const origin = [-17.562, 0.035, -1.041];
const anchor = [origin[0], origin[1], origin[2] + start];
const offsets = [0, -0.264, 0, 0.265, 0];
function rackSpot(frame, i, x, z) {
  if (frame === 3 || frame === 5) {
    // A pair of five-pin decks. One clean delivery into each half.
    const side = i < 5 ? -1 : 1;
    const half = [
      [0, 0],
      [-0.114, -0.184],
      [0.114, -0.184],
      [-0.114, -0.403],
      [0.114, -0.403],
    ][i % 5];
    const stagger = frame === 5 && i < 5 ? 0.225 : 0;
    return [side * ((frame === 3 ? 0.403 : 0.491) + half[0]), -2.063 + half[1] + stagger];
  }
  return [x + offsets[frame - 1], z];
}
const brass = () => flat(0xf5be61, { emissive: 0xf5b346, emissiveIntensity: 0.21 });
function lane(g) {
  const bronze = brass();
  // A removable strip of pale maple with painted distance marks.
  box(g, width * 2, 0.022, 5.38, mat('laminate', 0xe1b982), 0, -0.019, -0.407, 1.94);
  for (const s of [-1, 1]) {
    box(g, 0.078, 0.074, 5.417, mat('oak', 0x68463c), s * (width + 0.032), 0, -0.417);
    box(g, 0.013, 0.008, 5.311, bronze, s * (width - 0.025), 0.004, -0.428);
    for (let i = 0; i < 14; i++) box(g, 0.05, 0.006, 0.011, flat(0x765133), s * 0.694, 0.005, 1.767 - i * 0.349);
  }
  box(g, 1.693, 0.176, 0.075, mat('wool', 0x305d5d), 0, 0, -3.05);
  box(g, 1.42, 0.007, 0.024, flat(0x714c3d), 0, 0.006, 1.331);
  const spots = [];
  for (let r = 0; r < 4; r++)
    for (let i = 0; i <= r; i++) {
      const x = (i - r * 0.5) * 0.214,
        z = -1.962 - r * 0.189;
      spots.push([x, z]);
      cyl(g, 0.048, 0.048, 0.004, flat(0x965832), x, 0.005, z, 16);
    }
  return spots;
}
let finalRack;
export function bowlingTarget(hard) {
  return hard ? 47 : 43;
}

export const bowling = {
  id: 'bowling',
  title: 'Ten Little Pins',
  location: 'Eigenspace',
  anchor,
  prompt: 'Nudge the ball',
  radius: 1.15,
  form: 'cat',
  pad: [
    ['KeyA', '◀'],
    ['KeyD', '▶'],
    ['Space', 'Hold & roll'],
  ],
  display(group) {
    const g = at(0, 0, -start, 0, group);
    const spots = lane(g);
    const ball = makeBall(g);
    ball.position.set(0, 0.121, start);
    ball.rotation.z = 0.44;
    const pins = spots.map(([x, z]) => skittle(g, x, z));
    let last = false;
    return (t, flags) => {
      if (!flags.bowling) finalRack = null;
      if (last === finalRack) return;
      last = finalRack;
      pins.forEach(({ o, shade }, i) => {
        const p = finalRack?.[i];
        const [x, z] = p ? [p.x, p.z] : spots[i];
        o.visible = shade.visible = p ? p.live : true;
        o.position.set(x, 0.008 + (p?.fall || 0) * 0.052, z);
        o.rotation.set((p?.fall || 0) * 1.59, p?.yaw || 0, 0, 'YXZ');
        shade.position.set(x, 0.011, z);
      });
    };
  },
  create() {
    const a = stage(origin, [0, 1.825, 3.82], [0, 0.054, 0.351], 1.193, 51);
    const g = a.group,
      cat = actor(g),
      ball = makeBall(g),
      bs = shadow(g, 0.391, 0.39);
    const bronze = brass(),
      pinSpots = lane(g);
    const pins = pinSpots.map(([x, z]) => skittle(g, x, z));
    const ray = at(0, 0.029, start, 0, g);
    const dots = [];
    for (let i = 0; i < 7; i++) dots.push(cyl(ray, 0.022, 0.022, 0.009, bronze, 0, 0, -0.27 - 0.18 * i, 8));
    const tip = mesh(ray, new T.ConeGeometry(0.076, 0.157, 4), bronze, 0, 0, -1.323);
    tip.rotation.x = -PI / 2;
    const meter = at(0, 0.061, start + 0.239, 0, g);
    box(meter, 0.694, 0.063, 0.064, flat(0x153433), 0, 0, 0);
    for (let i = 0; i < 12; i++)
      box(meter, 0.041, 0.064, 0.068, i > 8 ? bronze : flat(0x4ab2ac), -0.299 + i * 0.054, 0.002, 0.004);
    const gauge = box(meter, 0.02, 0.127, 0.102, flat(0xfff6e3), 0, -0.019, 0.016);
    let t = 0,
      expert,
      index,
      phase,
      charge,
      angle,
      x,
      vx,
      force,
      down,
      clock,
      xb,
      zb,
      dx,
      dz;
    let frame, total, notice, noticeTime;
    function rack() {
      down = 0;
      index = 1;

      for (let i = 0; i < 10; i++) {
        const [x, z] = rackSpot(frame, i, ...pinSpots[i]);
        const p = pins[i];
        p.o.visible = p.shade.visible = true;
        Object.assign(p, { x, z, vx: 0, vz: 0, fall: 0, yaw: 0, hit: false, live: true });
      }
    }
    function reset() {
      clock = 0;
      phase = 'aim';
      xb = x;
      zb = start;
      dx = dz = charge = 0;
      angle = 0.126;
      force = 0;
      for (const p of pins) if (p.hit) p.o.visible = p.shade.visible = p.live = false;
    }
    function begin(hard) {
      expert = hard;
      frame = 1;
      total = t = x = vx = noticeTime = 0;
      rack();
      reset();
      draw(1 / 60);
    }
    function knock(p, nx, nz, power) {
      if (!p.hit && power > 0.238) {
        p.hit = true;
        down++;
        p.yaw = Math.atan2(nx, nz);
        clack(min(1.61, 0.44 + power * 0.15));
      }
      p.vx += nx * power;
      p.vz += nz * power;
    }
    function physics(dt) {
      // Integrate the first impact and every subsequent pin-to-pin impact
      // with short steps. Separating pairs cannot keep adding energy.
      xb += dx * dt;
      zb += dz * dt;
      const speed = hypot(dx, dz);
      const friction = max(0, 1 - (dt * 2.318) / max(0.01, speed));
      dx *= friction;
      dz *= friction;
      if (abs(xb) > width - 0.114) {
        xb = Math.sign(xb) * (width - 0.114);
        dx *= -0.413;
        dz *= 0.943;
      }
      if (zb < -2.91) {
        zb = -2.91;
        dz *= -0.108;
        dx *= 0.234;
      }
      ball.rotation.x += (dz * dt) / 0.112;
      ball.rotation.z -= (dx * dt) / 0.112;
      for (let i = 0; i < 10; i++) {
        const p = pins[i];
        if (!p.live) continue;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.vx *= Math.exp(-dt * 3.49);
        p.vz *= Math.exp(-dt * 3.49);
        p.fall = min(1, p.fall + (p.hit ? dt * 3.74 : 0));
        if (abs(p.x) > width - 0.054) {
          p.x = Math.sign(p.x) * (width - 0.054);
          p.vx *= -0.51;
        }
        if (p.z < -2.91) {
          p.z = -2.91;
          p.vz *= -0.27;
        }
        for (let j = -1; j < i; j++) {
          const q = pins[j],
            isBall = j < 0;
          if (!isBall && !q.live) continue;
          const ax = p.x - (isBall ? xb : q.x),
            az = p.z - (isBall ? zb : q.z);
          const d = max(0.0001, hypot(ax, az));
          const minD = 0.061 + (isBall ? 0.113 : 0.061) + 0.042 * (p.fall + (q?.fall || 0));
          if (d >= minD) continue;
          const nx = ax / d,
            nz = az / d;
          const weight = isBall ? 0.827 : 0.5;
          p.x += nx * (minD - d) * weight;
          p.z += nz * (minD - d) * weight;
          if (!isBall) {
            q.x -= nx * (minD - d) * 0.5;
            q.z -= nz * (minD - d) * 0.5;
          }
          const relative = ((isBall ? dx : q.vx) - p.vx) * nx + ((isBall ? dz : q.vz) - p.vz) * nz;
          if (relative < 0.02) continue;
          const impulse = relative * 1.382;
          knock(p, nx, nz, weight * impulse);
          if (isBall) {
            dx -= nx * impulse * (1 - weight);
            dz -= nz * impulse * (1 - weight);
          } else knock(q, -nx, -nz, impulse * 0.5);
        }
      }
    }
    function draw(dt) {
      for (const p of pins) {
        if (!p.live) continue;
        p.o.position.set(p.x, 0.008 + 0.052 * p.fall, p.z);
        p.o.rotation.order = 'YXZ';
        p.o.rotation.set(p.fall * 1.59, p.yaw, 0);
        p.shade.position.set(p.x, 0.011, p.z);
      }
      const hit = phase === 'roll' ? sin(PI * clamp(clock / 0.314, 0, 1)) : 0;
      cat.set(
        x,
        0.011 + 0.043 * hit,
        start + 0.412 + charge * 0.073 - 0.206 * hit,
        PI + angle,
        dt,
        abs(vx),
        0,
        0.011,
        -angle * 1.4,
      );
      ball.position.set(xb, 0.121, zb);
      bs.position.set(xb, 0.012, zb);
      ray.visible = phase !== 'roll';
      ray.position.x = x;
      ray.rotation.y = angle;
      meter.visible = phase === 'charge';
      meter.position.x = clamp(x, -0.405, 0.405);
      gauge.position.x = lerp(-0.304, 0.304, force);
      for (let i = 0; i < dots.length; i++) dots[i].visible = !expert || i < 9;
    }
    function tick(dt, api) {
      clock += dt;
      t += dt;
      noticeTime -= dt;
      if (phase === 'aim') {
        angle = (expert ? 0.216 : 0.171) * cos(t * (expert ? 2.711 : 1.83) + frame * 0.461);
        vx = damp(vx, horizontal(api) * 0.861, 19, dt);
        x = clamp(x + vx * dt, -0.529, 0.529);
        xb = x;
      } else if (phase === 'charge') {
        charge = min(1, clock * 5.17);
        force = 1 - abs(((clock * (expert ? 1.883 : 1.438)) % 2) - 1);
      } else {
        const n = Math.ceil(dt * 210);
        for (let i = 0; i < n; i++) physics(dt / n);
      }
      draw(dt);
      const target = bowlingTarget(expert);
      const label =
        phase === 'aim'
          ? 'Roll ' + index
          : phase === 'charge'
            ? Math.round(force * 100) + '% power'
            : down === 10
              ? index === 1
                ? 'Strike!'
                : 'Spare!'
              : down + ' down';
      api.score(
        total + down + ' / ' + target,
        'Pins',
        'Frame ' + frame + ' of 5',
        noticeTime > 0 && phase === 'aim' ? notice : label,
        phase === 'charge' ? force : (total + down) / target,
      );
      if (phase === 'roll' && (clock > 2.231 || (clock > 1.439 && hypot(dx, dz) < 0.56))) {
        if (index === 2 || down === 10) {
          total += down;
          if (frame === 5) {
            if (total >= target) finalRack = pins.map(({ x, z, yaw, fall, live }) => ({ x, z, yaw, fall, live }));
            api.finish(total, total >= target);
          } else {
            notice = label;
            noticeTime = 0.92;
            frame++;
            rack();
            reset();
          }
        } else {
          index++;
          reset();
        }
      }
    }
    function press(code) {
      if (code === 'Space' && phase === 'aim') {
        phase = 'charge';
        clock = 0;
        vx = 0;
        sfx.move();
      }
    }
    function release(code) {
      if (code !== 'Space' || phase !== 'charge') return;
      phase = 'roll';
      clock = 0;
      charge = 0;
      const speed = lerp(2.67, 8.29, force);
      dx = -sin(angle) * speed;
      dz = -cos(angle) * speed;
      sfx.land();
      clack();
    }
    begin(false);
    return {
      ...a,
      begin,
      press,
      release,
      tick,
      pause() {
        if (phase === 'charge') {
          phase = 'aim';
          charge = 0;
        }
      },
      get status() {
        return {
          phase,
          frame,
          total,
          x,
          xb,
          zb,
          angle,
          force,
          down,
          index,
          pins: pins.filter((p) => !p.hit).map((p) => [p.x, p.z]),
        };
      },
    };
  },
};

// A service dormer in the back slope of Aumann. Its aperture and the insert
// are cut from exactly the same coordinates, including the collision skin.
import { THREE as T, box, cyl, flat, mat, solid, prop } from './engine.js';
import { at, rod } from './details.js';
import { clack, chime } from './sound.js';
import { clearPaths } from './paths.js';
import { sill, boarders } from './inn-plan.js';
import { mergeScenery } from './batch.js';
const { abs, PI, cos, sin } = Math;
export const passage = { x: 4.026, r: 0.734, back: -2.95, front: 1.151, y: 6.236 };
const { x, r, back, front, y } = passage;
const z = -3.861;
const low = 0.072;
export function northLight(pos, uv, P, a1, a2, r1, r2, b1, bc, h, tile, slope) {
  const fraction = (v) => (v - b1) / (bc - b1);
  const row = (a, b, c, d, u, v) => {
    for (const [l, n] of [
      [a, u],
      [b, u],
      [d, v],
      [a, u],
      [d, v],
      [c, v],
    ]) {
      pos.push(...P(l, n, fraction(n) * h));
      uv.push(l / tile, fraction(n) * slope);
    }
  };
  const a = a1 + (r1 - a1) * fraction(front),
    b = a2 + (r2 - a2) * fraction(front);
  row(a1, x - r, a, x - r, b1, front);
  row(x + r, a2, x + r, b, b1, front);
  row(a, b, r1, r2, front, bc);
}
export function dormer(g) {
  const slate = mat('siding', 0x343b4b),
    frame = mat('cedar', 0x70352e);
  const oak = mat('cedar', 0xc28357),
    inner = mat('siding', 0x8b9fa1);
  const chalk = flat(0xffedc9);
  const d = front - back,
    mid = (back + front) * 0.5;
  box(g, 2 * r + 0.042, 0.055, d + 0.273, oak, x, y - 0.055, mid - 0.096, 1.24);
  solid(x - r - 0.021, back - 0.204, x + r + 0.021, front + 0.032, y, y - 0.056);
  for (const side of [-1, 1]) {
    const u = x + r * side;
    box(g, 0.069, 1.156, d + 0.064, inner, u, y, mid);
    box(g, 0.047, 1.18, d + 0.156, frame, u + 0.041 * side, y - 0.041, mid - 0.046, 1.4);
    for (const k of [y + 0.049, y + 0.601, y + 1.057])
      box(g, 0.096, 0.06, d + 0.136, oak, u - 0.019 * side, k, mid - 0.038);
    for (let j = 0; j <= 4; j++) {
      box(g, 0.108, 1.169, 0.062, frame, u, y, back + j * d * 0.25);
      box(g, 0.114, 0.04, 0.073, chalk, u, y + 0.21, back + j * d * 0.25);
    }
    solid(u - 0.058, back - 0.052, u + 0.057, front + 0.039, y + 1.185, y - 0.041);
    box(g, 0.132, 1.237, 0.105, frame, u, y - 0.052, back - 0.076);
    box(g, 0.042, 1.009, 0.116, chalk, u - 0.066 * side, y + 0.036, back - 0.079);
    const e = x + 0.422 * side;
    const edge = box(g, 0.924, 0.073, d + 0.284, slate, e, y + 1.214, mid - 0.078, 0.704);
    edge.rotation.z = -0.276 * side;
    for (const q of [back - 0.2, front + 0.037])
      rod(g, [x, y + 1.317, q], [x + side * 0.866, y + 1.094, q], 0.05, frame, true);
  }
  for (const q of [back, front]) {
    for (let i = -11; i <= 11; i++) {
      box(g, 0.066, 1.402 - 0.0162 * abs(i) - 0.949, 0.103, frame, x + 0.065 * i, y + 0.949, q, 1.128);
    }
    box(g, 1.653, 0.068, 0.158, frame, x, y + 0.957, q);
    box(g, 1.516, 0.043, 0.17, chalk, x, y + 0.97, q);
    solid(x - r - 0.02, q - 0.073, x + r + 0.02, q + 0.073, y + 1.373, y + 0.953);
  }
  box(g, 2 * r, 0.047, d + 0.078, oak, x, y + 1.096, mid);
  solid(x - r - 0.08, back - 0.158, x + r + 0.082, front + 0.045, y + 1.307, y + 1.084);
  box(g, 0.093, 0.062, d + 0.354, frame, x, y + 1.359, mid - 0.058);
  // Light from the loft still has a believable source on a cloudy day.
  for (const q of [-2.471, 0.771]) {
    cyl(g, 0.133, 0.073, 0.057, frame, x, y + 0.997, q, 14);
    cyl(
      g,
      0.073,
      0.082,
      0.054,
      flat(0xffe7b5, { emissive: 0xffc675, emissiveIntensity: 1.143 }),
      x,
      y + 0.948,
      q,
      14,
    );
  }
}
export function laundry(g, W) {
  const cane = mat('cane', 0xdc9e56),
    reed = mat('cane', 0xb77448);
  const oak = mat('cedar', 0x804433),
    gilt = flat(0xe5b364, { metalness: 0.46, roughness: 0.412 });
  const steel = flat(0x303c42, { roughness: 0.474, metalness: 0.38 }),
    blue = mat('plaid', 0x518290);
  const doors = solid(x - r, front - 0.021, x + r, front + 0.026, y + 0.977, y);
  const car = solid(x - 0.687, z - 0.703, x + 0.687, z + 0.718, y, y - 0.064);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = x + 0.766 * sx,
        pz = z + 0.764 * sz;
      box(g, 0.116, y + 1.162, 0.113, oak, px, 0, pz, 1.334);
      for (const h of [0.038, 0.101, 1.983, 4.191, y - 0.072, y + 0.959])
        box(g, 0.136, 0.058, 0.146, steel, px, h, pz);
      solid(px - 0.061, pz - 0.064, px + 0.061, pz + 0.064, y + 1.172);
    }
    box(g, 0.106, 0.154, 1.558, oak, x + 0.762 * sx, y + 1.02, z);
    box(g, 1.646, 0.156, 0.104, oak, x, y + 1.02, z + 0.764 * sx);
    for (const q of sx === 1 ? [y + 0.39, 0.337] : []) {
      const bellX = q > 2 ? x + 0.6 : x - 0.805;
      const bellZ = q > 2 ? z + 0.777 : z - 0.61;
      cyl(g, 0.047, 0.091, 0.113, gilt, bellX, q, bellZ, 16);
      rod(g, [bellX, q + 0.106, bellZ], [bellX, q + 0.214, bellZ], 0.011, steel);
      rod(
        g,
        [bellX, q + 0.214, bellZ],
        [q > 2 ? x + 0.766 : x - 0.766, q + 0.214, q > 2 ? z + 0.764 : z - 0.764],
        0.014,
        steel,
      );
    }
    const pz = z + 0.62 * sx;
    rod(g, [x - 0.706, y + 1.17, pz], [x + 0.706, y + 1.17, pz], 0.024, steel);
    for (const sign of [-1, 1]) {
      const px = x + sign * 0.568;
      const wheel = cyl(g, 0.104, 0.104, 0.081, gilt, px, y + 1.131, pz, 14);
      wheel.rotation.z = PI / 2;
      cyl(g, 0.011, 0.011, y + 1.1, reed, px, 0.083, pz + 0.102 * sx, 6);
    }
  }
  // Four old espalier frames on the blank garden wall.
  for (const xx of [1.652, 3.104, 4.556, 6.008, 7.46]) {
    box(g, 1.456, 0.083, 0.164, oak, xx, 2.247, -5.493);
    for (const h of [1.049, 1.814]) box(g, 1.421, 0.044, 0.04, oak, xx, h, -5.462);
    for (let k = -3; k <= 3; k++) {
      const u = xx + 0.197 * k;
      box(g, 0.027, 1.758, 0.027, oak, u, 0.517, -5.447);
    }
    for (let j = 0; j < 3; j++) {
      const u = xx + 0.489 * (j - 1);
      const h = 0.765 + 0.316 * cos(u * 5.66);
      prop(g, 'ivy', u, -5.436, { size: h, y: 2.284 - h, collide: false, yaw: 0.018 });
    }
    for (let j = 0; j < 2; j++) {
      const u = xx + 0.695 * (j - 0.5);
      const plant = prop(g, 'roses', u, -5.409, {
        size: 0.853 + 0.364 * sin(u * 3.782),
        y: -0.036,
        collide: false,
        yaw: u * 2.153,
      });
      plant.scale.set(0.832, 1, 0.38);
    }
  }
  // A solid bottom in the shaft. The cat can go all the way around the
  // base, but cannot get underneath the descending basket.
  const guard = solid(x - 0.702, z - 0.716, x + 0.706, z + 0.732, 0.692, 0);
  // The two railings travel with the basket, leaving the room and garden
  // sides free for stepping on and off.
  const walls = [
    solid(x - 0.707, z - 0.731, x + 0.709, z - 0.652, y + 0.363, y),
    solid(x + 0.624, z - 0.694, x + 0.716, z + 0.693, y + 0.363, y),
  ];
  return (root) => {
    const lattice = at(0, 0, 0, 0, root);
    const sash = at(0, 0, 0, 0, root);
    const ropes = [];
    const paint = mat('sail', 0xa43834);
    for (const k of [-1, 1]) {
      const paneX = x + k * r * 0.5;
      box(sash, r - 0.006, 0.153, 0.037, oak, paneX, y, front);
      box(sash, r - 0.008, 0.096, 0.043, oak, paneX, y + 0.866, front);
      for (const px of [paneX - r * 0.416, paneX + r * 0.416])
        box(sash, 0.066, 0.787, 0.047, oak, px, y + 0.118, front);
      for (let j = 0; j < 12; j++) {
        const m = box(sash, r * 0.768, 0.075, 0.029, paint, paneX, y + 0.143 + 0.061 * j, front);
        m.rotation.x = -0.385;
      }
      box(sash, r - 0.124, 0.036, 0.057, oak, paneX, y + 0.514, front);
      box(sash, 0.054, 0.041, 0.052, gilt, x + k * 0.141, y + 0.417, front + 0.037);
    }
    box(sash, 0.343, 0.039, 0.034, steel, x, y + 0.41, front + 0.073);
    mergeScenery(sash);
    const x0 = x,
      z0 = z;
    box(lattice, 1.401, 0.069, 1.442, oak, x0, -0.068, z0, 0.945);
    for (let j = 0; j < 9; j++) {
      box(lattice, 1.372, 0.038, 0.151, cane, x0, -0.031, z0 - 0.638 + 0.1595 * j, 0.47);
    }
    box(lattice, 1.329, 0.022, 1.371, blue, x0, 0.001, z0, 0.881);
    for (const s of [-1, 1]) {
      for (const q of [-1, 1]) {
        const u = x0 + s * 0.574,
          v = z0 + q * 0.607;
        cyl(lattice, 0.028, 0.036, 0.086, gilt, u, 0.003, v, 9);
        const rope = cyl(root, 0.014, 0.015, 1, cane, u, 0, v, 7);
        ropes.push(rope);
      }
      const horiz = s === 1;
      for (let j = 0; j < 11; j++) {
        const h = 0.046 + 0.026 * j;
        box(
          lattice,
          horiz ? 1.417 : 0.057,
          0.025,
          horiz ? 0.059 : 1.39,
          j % 2 ? reed : cane,
          x0 + (horiz ? 0 : 0.67),
          h,
          z0 - (horiz ? 0.69 : 0),
          0.162,
        );
      }
      for (let j = 0; j < 10; j++) {
        box(
          lattice,
          0.036,
          0.343,
          0.032,
          cane,
          x0 + (horiz ? -0.623 + 0.137 * j : 0.67),
          0,
          z0 + (horiz ? -0.69 : -0.617 + 0.137 * j),
        );
      }
      box(
        lattice,
        horiz ? 1.442 : 0.083,
        0.068,
        horiz ? 0.085 : 1.425,
        oak,
        x0 + (horiz ? 0 : 0.67),
        0.31,
        z0 - (horiz ? 0.69 : 0),
      );
    }
    mergeScenery(lattice);
    const grate = at(0, 0, 0, 0, root);
    for (let k = 0; k < 8; k++) {
      box(grate, 0.057, 0.682, 0.054, steel, x - 0.692, 0, z - 0.665 + k * 0.19);
      box(grate, 0.056, 0.682, 0.056, steel, x - 0.662 + 0.19 * k, 0, z - 0.703);
    }
    for (const h of [0, 0.584]) {
      box(grate, 0.081, 0.067, 1.43, oak, x - 0.687, h, z);
      box(grate, 1.417, 0.067, 0.082, oak, x, h, z - 0.702);
    }
    mergeScenery(grate);
    const decorate = (height, open) => {
      lattice.position.y = height;
      car.top = height + 0.022;
      car.bot = height - 0.069;
      const net = T.MathUtils.smoothstep(height, low, 0.994);
      guard.top = net * 0.69;
      grate.scale.y = Math.max(0.001, net);
      grate.visible = net > 0;
      for (const wall of walls) {
        wall.top = height + 0.373;
        wall.bot = height;
      }
      for (const rope of ropes) {
        const len = y + 1.133 - height;
        rope.position.y = height + 0.027 + len * 0.5;
        rope.scale.y = len;
      }
      sash.visible = !open;
      doors.bot = open ? y + 1 : y;
    };
    let travel = null,
      height = y,
      enabled = false,
      state = null;
    const reset = (data) => {
      state = data;
      travel = null;
      height = boarders(data) && data.decisions?.basketMiddle ? sill.deck : data?.decisions?.basketDown ? low : y;
      enabled = data?.episode > 38 || !!data?.decisions?.linen;
      decorate(height, enabled);
    };
    const before = (p, dt, save) => {
      if (!travel) return false;
      const { from, to, aboard } = travel;
      const previous = height;
      travel.time = Math.min(1, travel.time + dt / travel.duration);
      const t = travel.time;
      height = t === 1 ? to : from + (to - from) * (0.5 - 0.5 * cos(PI * t));
      decorate(height, true);
      if (aboard) {
        p.pos.y += height - previous;
        if (p.stanceHeight != null) p.stanceHeight += height - previous;
        p.vy = 0;
        p.onGround = true;
      }
      if (t >= 1) {
        state.decisions.basketDown = to === low;
        if (boarders(state)) state.decisions.basketMiddle = to === sill.deck;
        if (aboard && to === low) state.decisions.tookLift = true;
        travel = null;
        clack(0.97);
        clearPaths();
        save();
      }
      return aboard;
    };
    const action = (P, clear, ask) => {
      if (!enabled || travel || !P.onGround || P.busy || P.resting) return;
      const p = P.pos;
      const top = abs(p.y - y) < 0.128,
        ground = p.y < 0.141;
      const middle = boarders(state) && abs(p.y - sill.deck) < 0.128;
      if (!top && !ground && !middle) return;
      const station = top ? y : middle ? sill.deck : low;
      if (
        top || middle
          ? abs(p.x - x) > 0.639 || p.z > back + 0.813 || p.z < z - 0.547
          : abs(p.z - z) > 0.71 || p.x < x - 1.783 || p.x > x + 0.611
      )
        return;
      const onBoard = abs(p.x - x) < 0.559 && abs(p.z - z) < 0.531;
      const present = abs(height - station) < 0.003;
      if (present && !onBoard) return;
      if (!present && ground && p.x > x - 0.919) return;
      const choose = present && boarders(state);
      const start = (to) => {
        if (present) P.vel.set(0, 0, 0);
        travel = {
          time: 0,
          from: height,
          to,
          aboard: present,
          duration: 0.84 + (2.74 * abs(to - height)) / (y - low),
        };
        if (present) clack(0.733);
        else chime(2, true);
      };
      return {
        label: choose
          ? 'Choose a floor'
          : present
            ? top
              ? 'Ride the laundry basket down'
              : 'Ride up to the loft'
            : 'Ring for the basket',
        use() {
          clear();
          if (!choose) return start(present ? (station === low ? y : low) : station);
          const stops = { rooms: sill.deck, loft: y, garden: low };
          const plates = [
            ['rooms', 'Inn rooms'],
            ['loft', 'Loft'],
            ['garden', 'Garden'],
          ];
          ask(
            'Laundry basket',
            'Pull a cord',
            [...plates.filter(([id]) => stops[id] !== station), ['stay', 'Stay here']],
            (id) => {
              if (stops[id] !== undefined) start(stops[id]);
            },
          );
        },
      };
    };
    const shot = { eye: new T.Vector3(), focus: new T.Vector3(), wide: true };
    function frame(P) {
      if (!travel?.aboard || P.fp) return;
      const rat = P.form === 'rat';
      const t = travel.time;
      shot.eye.set(x - (rat ? 1.837 : 2.133) - 0.513 * sin(PI * t), height + 0.654, z - 0.58);
      shot.focus.set(P.pos.x, height + (rat ? 0.178 : 0.253), P.pos.z);
      shot.fov = innerWidth < innerHeight ? (rat ? 58 : 67) : rat ? 32 : 39;
      return shot;
    }
    W.laundry = {
      reset,
      before,
      action,
      frame,
      get riding() {
        return !!travel?.aboard;
      },
      get open() {
        return enabled;
      },
      get height() {
        return height;
      },
    };
    return (dt, t, on, data) => {
      if (!on || state !== data) {
        reset(on ? data : null);
        return;
      }
      if (!enabled && (data.episode > 38 || data.decisions.linen)) reset(data);
    };
  };
}

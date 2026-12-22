import { FORMS } from './player.js';
import { cam, orbit } from './camera.js';
import { camera, rayColliders } from './engine.js';
import { cutFrom } from './events/stage.js';
import { dialog } from './hud.js';
import { X, Z, span, tau, wrap } from './paper-plan.js';
import { flight, breeze, pads, wingKeys, draughts, throughArch } from './paper-air.js';
import { cream, milk, brick, gold, peach, straw, ink, jade, ochre, vermilion, pine, holder } from './paper-cut.js';
const { PI, cos, sin, min, max, abs, exp } = Math;

// Scored paper, printed on one side. Each panel keeps its diagonal fold
// as well as the dashed line on an old streetcar transfer.
export function ticketWing(a, parent) {
  const cradle = holder(parent),
    b = a.cut(),
    feathers = [];
  const line = [0, 0.013, 0.706];
  b.face([line, [-0.153, 0.034, -0.411], [0.153, 0.034, -0.411]], milk);
  b.face([line, [-0.138, 0.031, -0.423], [0, -0.112, -0.464]], brick);
  b.face([line, [0.138, 0.031, -0.423], [0, -0.112, -0.464]], straw);
  b.top(0, 0.038, -0.025, 0.214, 0.613, cream);
  b.top(0, 0.039, -0.163, 0.208, 0.057, ink);
  b.top(0, 0.039, 0.164, 0.208, 0.029, vermilion);
  b.top(0, 0.039, 0.215, 0.204, 0.032, gold);
  for (const k of [-1, 1]) {
    b.face(
      [
        [0, 0.044, 0.712],
        [k * 0.142, 0.04, -0.402],
        [k * 0.159, 0.056, -0.402],
      ],
      gold,
    );
    const fin = a.cut();
    fin.face(
      [
        [0, 0.036, 0.684],
        [k * 0.994, 0.079, -0.36],
        [k * 0.475, 0.039, -0.213],
      ],
      milk,
    );
    fin.face(
      [
        [0, 0.038, 0.684],
        [k * 0.475, 0.041, -0.212],
        [k * 0.069, 0.023, -0.324],
      ],
      0xffd280,
    );
    fin.face(
      [
        [k * 0.069, 0.023, -0.324],
        [k * 0.477, 0.041, -0.212],
        [k * 0.669, 0.024, -0.536],
      ],
      cream,
    );
    fin.face(
      [
        [k * 0.993, 0.078, -0.358],
        [k * 0.669, 0.023, -0.536],
        [k * 0.474, 0.04, -0.212],
      ],
      0xf89c50,
    );
    fin.face(
      [
        [k * 0.989, 0.081, -0.355],
        [k * 0.818, 0.138, -0.37],
        [k * 0.666, 0.026, -0.535],
      ],
      brick,
    );
    fin.face(
      [
        [k * 0.99, 0.079, -0.355],
        [k * 0.447, 0.049, 0.216],
        [k * 0.747, 0.12, -0.268],
      ],
      peach,
    );
    fin.face(
      [
        [k * 0.482, 0.081, 0.181],
        [k * 0.723, 0.086, -0.079],
        [k * 0.643, 0.081, -0.162],
        [k * 0.415, 0.067, 0.042],
      ],
      jade,
    );
    fin.face(
      [
        [k * 0.671, 0.07, -0.544],
        [k * 0.254, 0.052, -0.409],
        [k * 0.347, 0.051, -0.346],
      ],
      brick,
    );
    for (let j = 0; j < 8; j++) {
      const x = 0.263 + j * 0.041;
      fin.top(k * x, 0.083, 0.031 - j * 0.038, 0.021, 0.034, ink);
    }
    fin
      .turn(k * 0.362, 0.091, -0.184, -k * 0.723, -PI / 2)
      .label(0, 0, 0, 0.274, 0.133, '07', cream, brick, 'bold serif');
    const flap = fin.bake(cradle, 'Ticket wing');
    feathers.push({ flap, k });
  }
  const tail = a.cut();
  tail.face(
    [
      [-0.145, 0.004, 0],
      [-0.317, 0.026, -0.251],
      [0.317, 0.026, -0.251],
      [0.145, 0.004, 0],
    ],
    jade,
  );
  tail.face(
    [
      [-0.302, 0.026, -0.246],
      [0.302, 0.026, -0.246],
      [0, 0.021, -0.134],
    ],
    cream,
  );
  tail.face(
    [
      [0, 0.006, 0],
      [0, 0.033, -0.29],
      [0, 0.214, -0.282],
    ],
    vermilion,
  );
  const rudder = tail.bake(cradle, 'Fare tab');
  rudder.position.set(0, 0.028, -0.365);
  b.bake(cradle, 'Transfer 07');
  function set(folds, bank = 0, tip = 0) {
    for (const { flap, k } of feathers) {
      const raised = folds & (k > 0 ? 1 : 4);
      flap.rotation.z = k * (raised ? 0.265 : 0.026) - bank * 0.114 + tip * k;
    }
    rudder.rotation.x = folds & 2 ? 0.546 : 0.007;
  }
  return { cradle, set, feathers };
}
const flowing = (a, name) =>
  !a.story || (a.story.enabled('flight') && (name !== 'Greek' || a.story.after('valve')));
function fan(a, b, d, index) {
  const { x, z, top } = d;
  const g = b.turn(x, 0, z);
  g.shadow(0, 0.007, 0, 2.279, 2.373);
  g.tube(0, 0.022, 0, 0.801, 0.747, 0.218, pine, 20);
  g.tube(0, 0.205, 0, 0.763, 0.763, 0.05, ochre, 20);
  g.tube(0, 0.247, 0, 0.72, 0.699, 0.032, ink, 20);
  if (d.name === 'Greek') {
    for (const [rad, h, col] of [
      [1.137, 0.112, 0xb15d3d],
      [0.948, 0.222, 0xf7b55a],
    ]) {
      g.tube(0, 0.013, 0, rad, rad - 0.021, h - 0.013, col, 22);
      a.round(x, z, rad, h);
    }
  }
  a.round(x, z, 0.777, 0.342);
  const blade = a.cut();
  for (let j = 0; j < 5; j++) {
    const t = blade.turn(0, 0, 0, (j * tau) / 5);
    t.face(
      [
        [0, 0, 0.07],
        [-0.107, -0.014, 0.578],
        [0.144, 0.025, 0.652],
        [0.098, 0.047, 0.107],
      ],
      j % 2 ? straw : cream,
    );
    t.face(
      [
        [-0.107, -0.014, 0.578],
        [0.144, 0.025, 0.652],
        [0.114, 0.065, 0.579],
      ],
      brick,
    );
  }
  blade.tube(0, 0.014, 0, 0.129, 0.069, 0.069, gold, 9);
  const rotor = blade.bake(a.group, 'Paper propeller', false);
  rotor.position.set(x, 0.303, z);
  for (let j = 0; j < 7; j++) {
    const v = (j - 3) * 0.173,
      len = Math.sqrt(0.659 ** 2 - v ** 2);
    g.strut([v, 0.379, -len], [v, 0.379, len], 0.012, ink, 4);
  }
  // A coil of printed cotton ribbon shows both the direction and height
  // of the flow. No target rings or prompts are attached to the air.
  const bight = a.cut();
  for (let j = 0; j < 7; j++) {
    const t = (j + 0.11) / 7;
    const theta = t * 9.81 + index;
    const r = (0.383 + 0.57 * t) * d.r;
    const u = bight.turn(cos(theta) * r, 0.267 + (top - 0.765) * t, sin(theta) * r, -theta, 0.614);
    const c = satColour(j);
    u.face(
      [
        [0, 0, -0.164],
        [0.044, 0.154, -0.021],
        [0.044, 0.151, 0.059],
        [0, 0, -0.091],
      ],
      c,
    );
    u.face(
      [
        [0.044, 0.154, -0.021],
        [0, 0.264, 0.157],
        [0, 0.261, 0.206],
        [0.044, 0.151, 0.059],
      ],
      milk,
    );
  }
  const flutter = bight.bake(a.group, 'Lift streamers', false);
  flutter.position.set(x, 0, z);
  a.animate((dt, t) => {
    const active = flowing(a, d.name);
    flutter.visible = active;
    if (active) {
      rotor.rotation.y = -(t * 5.328 + index);
      flutter.rotation.y = t * 0.869;
      flutter.position.y = 0.223 * sin(t * 2.519 + index);
    }
  });
}
const satColour = (j) => [0xff9c53, 0xdb5c41, 0xffc166][j % 3];
function padsAndBlocks(a) {
  const b = a.plate;
  for (const [id, place] of Object.entries(pads)) {
    if (id === 'tower' || id === 'garden') continue;
    const [x, z, h, yaw] = place;
    const g = b.turn(x, h, z, yaw);
    g.top(0, 0.012, 0, 1.348, 1.549, pine);
    g.top(0, 0.019, 0, 1.245, 1.466, 0x2a6c63);
    for (const n of [-1, 1]) {
      g.top(0.531 * n, 0.021, 0, 0.067, 1.346, cream);
      g.top(0.43 * n, 0.021, -0.463, 0.044, 0.272, ochre);
      g.face(
        [
          [0, 0.024, 0.521],
          [0.326 * n, 0.024, 0.126],
          [0.153 * n, 0.024, 0.221],
        ],
        gold,
      );
      g.face(
        [
          [0, 0.024, 0.521],
          [0.153 * n, 0.024, 0.221],
          [0, 0.024, -0.223],
        ],
        milk,
      );
    }
    g.turn(0, 0.024, -0.514, PI, -PI / 2).label(0, 0, 0, 0.751, 0.146, 'AIR', cream, pine);
  }
  const table = ticketWing(a, a.group);
  table.cradle.position.set(wingKeys[1][0], wingKeys[1][2] + 0.026, wingKeys[1][1]);
  table.cradle.rotation.y = PI;
  a.animate(() => table.set(a.s.folds));
  draughts.forEach((d, k) => fan(a, b, d, k));
}
export function flying(a) {
  padsAndBlocks(a);
  const rig = ticketWing(a, a.group),
    p = a.p;
  let m,
    oldDist,
    oldPitch,
    look = 0,
    flystep = 0,
    lastFoot = 0,
    foldedAt = -1;
  const available = (id) =>
    !a.story ||
    (a.story.enabled('flight') &&
      (id === 'hill' || a.story.after('launch')) &&
      (id !== 'stage' || a.story.reached('wings')) &&
      (id !== 'garden' || a.story.reached('coastHome')));
  const vents = (name) => flowing(a, name);
  const emit = (event, ...args) => a.story?.event(event, ...args);
  const wind = {
    clear,
    drag(dx, dy) {
      if (!dx && !dy) return;
      orbit(dx, dy, p.fp);
      look = 1.475;
    },
    key(code) {
      if (code === 'KeyQ' || code === 'KeyG') return true;
      // Jump is always deploy, even on a double tap. Only an intentional
      // fold (or touching down on a surface) should take the wings away.
      if (code === 'Space') return true;
      if (code === 'KeyE') {
        if (m?.age > 0.52) fold('fold');
        return true;
      }
      return false;
    },
    action() {
      return { label: 'Fold wings', flight: m, use: () => wind.key('KeyE') };
    },
    move(axes, dt) {
      if (!m || !dt || dialog.open) return;
      const start = a.pos,
        angle = m.yaw;
      m.steer = axes.x;
      m.pitch = axes.z;
      const { dx, dz, dy } = breeze(m, start, p.form, m.steer, m.pitch, dt, vents);
      const speed = Math.hypot(dx, dz);
      m.prev = start;
      m.expected = speed * dt;
      // The engine still handles collision with every wall, branch and
      // moving platform. Counteract its ordinary drag on an airborne body.
      const fall = FORMS[p.form].gravity;
      const drag = 1 + dt * 2.034;
      p.vel.set(dx * drag, 0, dz * drag);
      p.vy = dy + 0.5 * dt * fall;
      p.yaw = m.yaw;
      p.coyote = 0;
      p.loadJump = p.pounce = null;
      p.jumpQueue = 0;
      p.onGround = false;
      cam.yaw += wrap(m.yaw - angle);
      cam.dist = p.form === 'cat' ? 2.633 : 3.732;
      if (look > 0) look -= dt;
      else {
        cam.yaw += wrap(m.yaw - PI - cam.yaw) * (1 - exp(-dt * 3.165));
        const pitch = (p.fp ? 0.061 : 0.211) - 0.167 * Math.atan2(dy, speed);
        cam.pitch += (pitch - cam.pitch) * (1 - exp(-dt * 2.788));
      }
    },
  };
  function clear() {
    if (a.device !== wind) return;
    rig.cradle.visible = false;
    cam.dist = oldDist;
    cam.pitch = oldPitch;
    p.group.rotation.z = 0;
    p.group.rotation.x = 0;
    m = null;
    a.stop(wind);
  }
  function fold(cause) {
    if (!m || a.device !== wind) return;
    const stats = m;
    clear();
    foldedAt = a.time;
    p.vel.multiplyScalar(0.47);
    p.vy = min(0.31, p.vy);
    a.sound('paper', a.pos, 0.224, 1.017);
    emit('fold', cause, stats);
  }
  function launch(id, pose) {
    if (a.device || p.busy || dialog.open || !available(id)) return;
    oldDist = cam.dist;
    oldPitch = cam.pitch;
    const yaw = pose?.[3] ?? p.yaw;
    const onPad = !!pose;
    if (onPad) {
      cutFrom(camera);
      p.pos.set(X + pose[0], pose[2] + 0.116, Z + pose[1]);
      p.yaw = yaw;
      cam.yaw = yaw - PI;
    }
    m = flight(yaw, p.form, a.s.folds);
    if (!onPad) m.v = Math.max(m.v, Math.min(p.vy, 2.148));
    m.origin = id;
    m.startForm = p.form;
    look = flystep = 0;
    p.onGround = false;
    p.coyote = p.jumpQueue = 0;
    p.vy = onPad ? 1.188 : 0.733;
    p.loadJump = p.pounce = null;
    a.play(wind);
    a.sound('paper', a.pos, 0.213, 0.878);
    emit('launch', id);
  }
  function airborne(dt) {
    if (!m) return;
    const pos = a.pos;
    if (m.prev && throughArch(m.prev, pos) && !m.arch) {
      m.arch = true;
      emit('arch', m);
    }
    if (m.startForm !== p.form) m.changed = true;
    if (p.onGround) return fold('land');
    if (m.prev && m.expected > 0.021 && span(pos, m.prev) < m.expected * 0.269) return fold('touch');
    const yaw = m.yaw;
    rig.cradle.visible = true;
    rig.cradle.position.set(pos[0], pos[2], pos[1]);
    rig.cradle.position.y -= 0.039;
    const size = p.form === 'cat' ? 1 : 0.68;
    const pitch = -0.526 * Math.atan2(m.v, m.speed);
    rig.cradle.rotation.set(pitch, yaw, m.bank, 'YXZ');
    rig.cradle.scale.setScalar(size);
    p.group.rotation.z = m.bank * 0.73;
    p.group.rotation.x = pitch * 0.668;
    rig.set(m.shape, m.bank, m.fan ? 0.026 * sin(m.age * 17) : 0);
    for (const { flap, k } of rig.feathers) {
      const d = rayColliders(p.pos.x, p.pos.y + 0.091, p.pos.z, k * cos(yaw), 0.052, -k * sin(yaw), size);
      flap.scale.x = max(0.138, d / size);
    }
    flystep += dt;
    if (flystep > 0.367) {
      flystep %= 0.367;
      a.sound('fan', a.pos, m.fan ? 0.197 : 0.076, 0.767 + 0.095 * m.speed);
    }
  }
  const ready = () =>
    !m &&
    !a.device &&
    !p.onGround &&
    !p.busy &&
    !p.loadJump &&
    !p.pounce &&
    p.pos.y > 0.739 &&
    !dialog.open &&
    (!a.story || a.story.enabled('freeFlight'));
  const open = {
    label: 'Open glider',
    flight: 'open',
    use() {
      if (ready()) launch('roof');
    },
  };
  rig.cradle.visible = false;
  a.animate((dt, t, reset) => {
    if (reset) foldedAt = -1;
    if (reset || p.onGround) lastFoot = p.pos.y;
    rig.cradle.visible = false;
    if (m) airborne(dt);
    // A double jump on the way up works as well as one at the apex.
    // The second press is still buffered during the takeoff crouch.
    else if (p.jumpQueue > 0.002 && ready()) launch('roof');
  });
  for (const [id, place] of Object.entries(pads)) {
    a.point(
      () => [place[0], place[1], place[2] + 0.066],
      () =>
        available(id) && abs(p.pos.y - place[2]) < 0.127
          ? id === 'garden'
            ? 'Ride the warm air'
            : 'Launch glider'
          : null,
      () => launch(id, place),
      {
        radius: id === 'tower' ? 0.735 : 0.896,
        priority: -0.063,
        flight: 'runway',
        preview() {
          if (m) return;
          rig.cradle.visible = true;
          rig.cradle.position.set(place[0], place[2] + 0.031, place[1]);
          rig.cradle.rotation.set(-0.016, place[3], 0, 'YXZ');
          rig.cradle.scale.setScalar(p.form === 'cat' ? 1 : 0.68);
          for (const { flap } of rig.feathers) flap.scale.x = 1;
          rig.set(a.s.folds, 0, 0.048 + 0.019 * sin(a.time * 2.641));
        },
      },
    );
  }
  for (const [i, pos] of wingKeys.entries()) {
    a.point(
      pos,
      () =>
        !a.story || a.story.enabled('trim')
          ? (a.s.folds & (1 << i) ? 'Flatten ' : 'Raise ') + ['the left wing', 'the tail', 'the right wing'][i]
          : null,
      () => {
        a.s.folds ^= 1 << i;
        a.sound('paper', pos, 0.317, 1.021);
        emit('trim', i);
        a.ctx.save();
      },
      { radius: 0.791 },
    );
  }
  return {
    offer() {
      // A step over a kerb, a pounce or a jump in the street doesn't
      // need a prompt. Preserve the ordinary jump just off a ledge.
      if (ready() && !p.coyote && lastFoot > 0.735 && a.time - foldedAt > 0.205) return open;
    },
    get flight() {
      return m;
    },
    launch,
    fold,
  };
}

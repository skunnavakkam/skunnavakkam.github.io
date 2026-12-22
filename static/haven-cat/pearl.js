// The second flight. Both lights hang from the north end of the garden
// pod. The animal can work the two pulls separately and watch from below.
import { THREE as T, box, cyl, mat, flat, canvasTex } from './engine.js';
import { at, mesh, rod, arc, turned } from './details.js';
import { nightMoth } from './magic.js';
import { arrange } from './experiments.js';
import { cam } from './camera.js';
import { places } from './sills.js';

const { PI, sin, cos } = Math;
const heights = [1.49, 1.023, 0.566];
const names = ['high', 'level', 'low'];
const pulled = ['Lower', 'Lower', 'Raise'];
const brass = () => flat(0xc9904d, { metalness: 0.45, roughness: 0.44 });
let halo;
export function lantern(g, old) {
  const paint = old ? flat(0x925026, { metalness: 0.43 }) : flat(0x165857, { metalness: 0.56 });
  const gold = brass(),
    wire = flat(0x55321f),
    cotton = mat('linen', 0xd9c099);
  const side = old ? 1 : -1;
  box(g, 0.072, 0.085, 0.431, mat('cedar', 0x93633e), 0, 1.846, -0.122);
  box(g, 0.124, 0.152, 0.066, gold, 0, 1.81, -0.233);
  rod(g, [0, 1.627, -0.239], [0, 1.856, 0.043], 0.016, paint);
  cyl(g, 0.047, 0.037, 0.033, gold, 0, 1.814, 0.015);
  const cord = cyl(g, 0.004, 0.004, 1, wire, 0, 1.1, 0.023, 6);
  const yoke = at(0, 0, 0.023, 0, g);
  const fit = at(0, 0, 0, 0, yoke);
  for (const x of [-1, 1]) {
    arc(
      fit,
      [
        [x * 0.112, -0.094, 0],
        [x * 0.131, -0.029, 0],
        [x * 0.113, 0.109, 0],
        [x * 0.076, 0.134, 0],
      ],
      0.009,
      paint,
    );
    arc(
      fit,
      [
        [x * 0.105, 0.086, 0],
        [x * 0.084, 0.156, 0],
        [0, 0.202, 0],
      ],
      0.004,
      gold,
    );
  }
  turned(
    fit,
    0,
    0,
    0,
    [
      [0, -0.146],
      [0.106, -0.146],
      [0.113, -0.136],
      [0.088, -0.104],
      [0.087, -0.089],
      [0, -0.089],
    ],
    paint,
    20,
  );
  cyl(fit, 0.108, 0.11, 0.009, gold, 0, -0.141, 0, 22);
  turned(
    fit,
    0,
    0,
    0,
    [
      [0, 0.092],
      [0.112, 0.092],
      [0.103, 0.106],
      [0.059, 0.13],
      [0.059, 0.15],
      [0.065, 0.153],
      [0.066, 0.162],
      [0, 0.169],
    ],
    paint,
    20,
  );
  cyl(fit, 0.064, 0.06, 0.009, gold, 0, 0.133, 0, 22);
  const amber = flat(old ? 0xffcb8e : 0xffffce, { emissive: old ? 0xffb34e : 0xffde90, emissiveIntensity: 1.38 });
  turned(
    fit,
    0,
    0,
    0,
    [
      [0.057, -0.091],
      [0.081, -0.064],
      [0.085, -0.029],
      [0.068, 0.073],
      [0.077, 0.091],
    ],
    amber,
    20,
  );
  for (let i = 0; i < 5; i++) {
    const a = (2 * PI * i) / 5;
    rod(fit, [0.094 * cos(a), -0.109, 0.094 * sin(a)], [0.09 * cos(a), 0.093, 0.09 * sin(a)], 0.003, gold);
  }
  // Soft pool of light on the frosted glass, with no per-lantern
  // point light or change to the campus lighting shader.
  halo ??= canvasTex(128, 128, (c) => {
    const gradient = c.createRadialGradient(64, 64, 4, 64, 64, 64);
    for (const [p, a] of [
      [0, 1],
      [0.25, 0.52],
      [0.53, 0.125],
      [1, 0],
    ])
      gradient.addColorStop(p, 'rgba(255,255,255,' + a + ')');
    c.fillStyle = gradient;
    c.fillRect(0, 0, 128, 128);
  });
  const pool = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color: old ? 0xffb848 : 0xffdb83,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.64,
    }),
  );
  pool.scale.set(0.88, 0.88, 1);
  pool.position.z = 0.093;
  fit.add(pool);
  const loopX = side * 0.186;
  rod(g, [0, 1.857, 0.034], [loopX, 1.843, 0.044], 0.005, cotton);
  rod(g, [loopX, 1.843, 0.044], [loopX, 0.274, 0.044], 0.005, cotton);
  mesh(g, new T.TorusGeometry(0.054, 0.011, 7, 22), gold, loopX, 0.223, 0.044);
  cyl(g, 0.021, 0.034, 0.077, paint, loopX, 0.108, 0.044);
  let h;
  return (t, level, dt, p) => {
    const target = heights[level] ?? heights[0];
    h = h == null ? target : h + (target - h) * (1 - Math.exp(-dt * 7.6));
    const l = 1.816 - h - 0.198;
    cord.scale.y = l;
    cord.position.y = 1.816 - l / 2;
    yoke.position.y = h;
    const pos = g.parent.position;
    const close = Math.max(0, 1 - Math.hypot(pos.x - p.x, pos.z - p.z, h - p.y - 0.24) / 0.55);
    fit.rotation.z = 0.017 * sin(2.5 * t + side) + 0.043 * sin(6.3 * t) * Math.abs(target - h);
    fit.rotation.x += (-0.5 * close - fit.rotation.x) * (1 - Math.exp(-dt * 8));
    fit.position.z = fit.rotation.x * 0.18;
  };
}

const duration = 3.65;
export function mothFlight(g) {
  const moth = nightMoth(g, true);
  moth.scale.setScalar(0.76);
  const rig = g.parent.userData;
  return (t, _, dt, p) => {
    const test = rig.flight;
    const yaw = Math.atan2(p.x - g.parent.position.x, p.z - g.parent.position.z) - g.parent.rotation.y;
    if (test) {
      // Each arc starts at the middle, crosses one lamp and returns.
      const u = Math.min(2, Math.max(0, ((test.elapsed - 0.34) / (duration - 0.34)) * 2));
      const leg = u < 1 ? 0 : 1,
        s = u - leg,
        approach = sin(PI * s) ** 2;
      const level = test.positions[leg];
      const roll = level === 2 ? PI : level === 1 ? 0.46 : 0;
      const bank = roll * approach * approach;
      moth.position.set(
        (leg ? 1 : -1) * 0.925 * approach,
        0.52 + 0.503 * approach + 0.025 * sin(7 * t),
        0.135 + 0.161 * approach,
      );
      moth.rotation.set(0.085, 0.3 * sin(2 * PI * s), (leg ? -1 : 1) * bank + 0.067 * cos(2 * PI * u), 'YXZ');
    } else {
      moth.position.set(0.056 * sin(2.3 * t), 0.52 + 0.031 * sin(4 * t), 0.135 + 0.019 * cos(2 * t));
      moth.rotation.set(0.082, yaw, 0.076 * sin(t * 2.3), 'YXZ');
    }
    for (const wing of moth.userData.wings) wing.rotation.y = -0.37 + 0.91 * sin(t * (test ? 26.6 : 19.3));
  };
}

const observed = ([a, b]) => (1 << a) | (1 << (b + 3));
const halves = observed([0, 2]) | observed([2, 0]);
const result = (i) => ['straight', 'a bank', 'a roll'][i];
const log = ([a, b]) => 'Brass ' + names[a] + ', ' + result(a) + '. Green ' + names[b] + ', ' + result(b) + '.';
const flights = (r) => r.w.flights ?? observed([0, 2]);
function findings(r) {
  const record = flights(r);
  const notes = [];
  for (const i of [0, 1, 2, 3, 4, 5])
    if (record & (1 << i)) {
      notes.push((i < 3 ? 'Brass' : 'Green') + ' · ' + names[i % 3] + ' · ' + result(i % 3));
    }
  return notes;
}

export function secondFlight() {
  const note = 'Pearl rolled for both lamps when they hung low. She flew straight past both when they hung high.';
  const stage = arrange({
    title: 'Two lanterns on the garden pod',
    items: [
      ['oldLamp', 'Brass', names, 'oldLamp'],
      ['newLamp', 'Green', names, 'newLamp'],
    ],
    init: [0, 2],
    end: ['pearl', null, 'pearl'],
    control: 'Let Pearl fly',
    works: (state, r) => ((flights(r) | observed(state)) & halves) === halves,
    fail: log,
    success: [
      ['Pearl', 'Brass or green, I fly with the light on my back. It’s usually the sky.'],
      ['Lumen', 'I owe my cousin an apology.'],
      [
        'Pearl',
        'My cousin founded a school so she’d have people to do this to. Kite’s by the roses if you want to enrol.',
      ],
    ],
    note,
  });
  // Preserve the old notebook entry on a file which already did this flight.
  stage.sites[0].note = note;
  const q = stage.problem;
  for (const [i, s] of stage.sites.entries()) {
    s.radius = 0.925;
    s.gleam = i === 2 ? [0, 0.52, 0.115] : [i === 0 ? 0.186 : -0.186, 0.223, 0.044];
    if (i < 2) s.label = (r) => pulled[q.get(r)[i]] + ' the ' + (i === 0 ? 'brass' : 'green') + ' lamp';
  }
  const use = q.use;
  let flight;
  q.notes = findings;
  q.flight = true;
  q.frame = () => flight?.frame;
  q.stop = () => flight?.clear();
  q.use = (r, s) => {
    if (s.i !== 2) return use(r, s);
    const rig = s.obj.g.userData;
    const positions = q.get(r);
    const { x, z } = places.pearl;
    const frame = {
      eye: new T.Vector3(x, 1.034, z - 1.86),
      focus: new T.Vector3(x, 0.994, z - 0.075),
      get fov() {
        return (Math.atan(Math.max(0.619, (0.992 * innerHeight) / innerWidth)) * 360) / PI;
      },
      detail: true,
    };
    const pass = (flight = {
      frame,
      positions,
      elapsed: 0,
      drag() {},
      tap() {
        if (pass.elapsed > 0.49) land();
      },
      move(_, dt) {
        pass.elapsed += dt;
        if (pass.elapsed >= duration) land();
      },
      key(code) {
        if (['Escape', 'KeyP', 'KeyM', 'KeyN', 'KeyB'].includes(code)) {
          pass.clear();
          return code === 'Escape';
        }
        if (pass.elapsed > 0.42 && ['Space', 'Enter', 'KeyE'].includes(code)) land();
        return true;
      },
      clear() {
        if (flight !== pass) return;
        flight = cam.device = rig.flight = null;
        document.body.classList.remove('watchingPearl');
        r.ctx.clear();
      },
    });
    function land() {
      if (flight !== pass) return;
      pass.clear();
      r.w.flights = flights(r) | observed(positions);
      use(r, s);
    }
    document.body.classList.add('watchingPearl');
    cam.device = rig.flight = pass;
  };
  return stage;
}

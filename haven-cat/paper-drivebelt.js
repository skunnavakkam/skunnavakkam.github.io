// The winding yard is open to the street. Nothing is timed. A second
// circuit in the opposite direction even undoes a mistaken turn.
import { THREE as T } from './engine.js';
import { milk, cream, brick, gold, ochre, peach, pine, ink, wine } from './paper-cut.js';
import { tau, span } from './paper-plan.js';
import { anchor, drums, startKnot, closeKnot, wind } from './paper-rope.js';
const { PI, cos, sin, abs } = Math;
const copper = 0xbb7039,
  patina = 0x175e60,
  red = 0x9c3027,
  blue = 0x2c655f;
const pigments = [0xffaa39, 0xd45734, 0x65cbb3];
const top = 0.344;
function arrows(b, r, hand, tint) {
  const start = hand < 0 ? -2.17 : -0.781;
  const point = (t, u) => [u * cos(t), top + 0.008, u * sin(t)];
  for (let j = 0; j < 18; j++) {
    const t = start + j * 0.249 * hand,
      next = t + 0.249 * hand;
    b.face([point(t, r), point(next, r), point(next, r - 0.032), point(t, r - 0.032)], tint);
  }
  const mark = start + 4.417 * hand;
  b.face([point(mark, r + 0.038), point(mark + 0.341 * hand, r - 0.019), point(mark, r - 0.084)], tint);
}
function wheel(a, b, drum, index) {
  const [x, z, r, hand, stamp] = drum;
  const tint = pigments[index],
    base = b.turn(x, 0, z);
  base.shadow(0, 0.011, 0, 1.557, 1.586);
  base.tube(0, 0.027, 0, r + 0.073, r + 0.059, 0.074, patina, 18);
  base.tube(0, 0.098, 0, r, r, 0.167, copper, 20);
  base.tube(0, 0.242, 0, r + 0.061, r + 0.052, 0.065, patina, 18);
  base.tube(0, 0.301, 0, r + 0.053, r + 0.043, 0.043, tint, 20);
  for (let k = 0; k < 12; k++) {
    const seg = base.turn(0, 0, 0, (k * PI) / 6);
    seg.tube(0, 0.1, r, 0.011, 0.014, 0.143, ochre, 5);
    seg.top(0, top + 0.004, r + 0.024, 0.027, 0.021, patina);
  }
  if (hand) arrows(base, r - 0.009, hand, ink);
  else for (const k of [-1, 1]) base.turn(0, top + 0.01, 0, k * 0.71).top(0, 0, 0, 0.046, 0.338, wine);
  if (hand)
    base.turn(0, top + 0.013, 0, 0, -PI / 2).label(0, 0, 0, 0.294, 0.149, stamp, cream, pine, 'bold serif');
  else base.turn(0, top + 0.013, -0.141, 0, -PI / 2).label(0, 0, 0, 0.25, 0.088, stamp, cream, wine);
  a.round(x, z, r + 0.027, top);
  const pin = a.cut();
  pin.block(0, 0.052, -r - 0.045, 0.083, 0.257, 0.051, brick);
  pin.top(0, top + 0.033, -r - 0.061, 0.084, 0.166, cream);
  pin.tube(0, 0.304, -r - 0.108, 0.038, 0.038, 0.082, peach, 8);
  const m = pin.bake(a.group, 'Winding indicator');
  m.position.set(x, 0, z);
  return m;
}
function yard(a, b) {
  const g = b.turn(anchor[0], 0, 1.284);
  g.top(0, 0.016, 0, 4.234, 4.207, 0x875533);
  g.top(0, 0.022, 0, 4.122, 4.123, 0xcf8448);
  for (let i = -6; i <= 6; i++) {
    g.top(0.31 * i, 0.026, 0, 0.306, 4.088, i % 2 ? 0xc8864b : 0xc58147);
    for (let k of [-1, 1]) g.tube(0.309 * i, 0.027, 1.944 * k, 0.014, 0.016, 0.008, pine, 5);
  }
  for (let k = 0; k < 4; k++) {
    const edge = g.turn(0, 0.028, 0, (k * PI) / 2);
    edge.top(0, 0, 1.872, 3.758, 0.034, cream);
    edge.top(0, 0.001, 1.811, 3.625, 0.012, cream);
  }
  const reel = b.turn(anchor[0], 0, anchor[1]);
  reel.tube(0, 0.029, 0, 0.194, 0.187, 0.061, patina, 14);
  reel.tube(0, 0.089, 0, 0.166, 0.163, 0.057, red, 14);
  reel.tube(0, 0.143, 0, 0.137, 0.119, 0.063, brick, 14);
  reel.tube(0, 0.201, 0, 0.093, 0.083, 0.014, cream, 12);
  reel.top(0, 0.216, 0, 0.129, 0.037, patina);
  a.round(anchor[0], anchor[1], 0.142, 0.21);
  const label = g.turn(0, 0.043, 1.054, 0, -PI / 2);
  label.label(0, 0, 0, 1.286, 0.198, 'THE  WINDING  YARD', cream, pine, 'bold serif');
  a.lamp(0.129, 1.639, 1.211, 2.221, 3.778, 0xffc46b);
  for (const k of [-1, 1]) {
    const bar = g.turn(k * 0.796, 0.032, 1.554);
    bar.top(0, 0, 0, 0.577, 0.283, blue);
    bar.top(0, 0.003, 0, 0.519, 0.229, gold);
    bar.top(0, 0.005, 0, 0.484, 0.201, pine);
    for (let i = 0; i < (k < 0 ? 3 : 2); i++)
      bar.top((i - (k < 0 ? 1 : 0.5)) * 0.136, 0.009, 0, 0.071, 0.137, cream);
  }
}
function cord(a) {
  const geom = new T.BufferGeometry();
  const p = new T.BufferAttribute(new Float32Array(454 * 6 * 3), 3).setUsage(T.DynamicDrawUsage);
  const cc = new Float32Array(454 * 6 * 3);
  const indices = [];
  for (let i = 0; i < 454; i++)
    for (let j = 0; j < 6; j++) {
      const k = i * 6 + j,
        n = i * 6 + ((j + 1) % 6);
      const colour = j === 1 ? milk : j === 0 || j === 2 ? 0xffbf5e : j % 2 ? brick : 0xf15f36;
      new T.Color(colour).toArray(cc, k * 3);
      if (i < 453) indices.push(k, n, k + 6, n, n + 6, k + 6);
    }
  geom.setAttribute('position', p);
  geom.setAttribute('color', new T.BufferAttribute(cc, 3));
  geom.setIndex(indices);
  const mesh = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false }),
  );
  mesh.frustumCulled = false;
  mesh.visible = false;
  a.group.add(mesh);
  return (path, held = true) => {
    if (!path) {
      mesh.visible = false;
      return;
    }
    mesh.visible = path.length > 1;
    for (let i = 0; i < path.length; i++) {
      const [x, z] = path[i],
        last = i === path.length - 1;
      const prev = i ? path[i - 1] : path[i],
        next = last ? path[i] : path[i + 1];
      const angle = Math.atan2(next[0] - prev[0], next[1] - prev[1]);
      const y = last && held ? a.pos[2] + (a.p.form === 'cat' ? 0.231 : 0.077) : 0.172;
      for (let j = 0; j < 6; j++) {
        const arm = 0.031 * cos((j * PI) / 3);
        p.setXYZ(i * 6 + j, x + arm * cos(angle), y + 0.032 * sin((j * PI) / 3), z - arm * sin(angle));
      }
    }
    geom.setDrawRange(0, Math.max(0, path.length - 1) * 36);
    p.needsUpdate = true;
  };
}
export function driveBelt(a, r) {
  const b = a.plate;
  yard(a, b);
  const gear = drums.map((drum, index) => wheel(a, b, drum, index));
  const render = cord(a);
  let knot = null;
  const inYard = () => abs(a.pos[0] - anchor[0]) < 2.413 && abs(a.pos[1] - 1.293) < 2.469 && a.pos[2] < 0.661;
  function reset() {
    knot = null;
    render(null);
    for (const m of gear) m.rotation.y = 0;
  }
  function draw() {
    if (!a.grounded || !inYard()) return;
    knot = startKnot();
    a.study([0.261, 1.579, 5.914], [0.261, 1.461, 0], 5.369, () => !!knot, 49);
    a.sound('paper', anchor, 0.133);
  }
  function tie() {
    if (!knot) return;
    const q = closeKnot(knot);
    if (!q.ready) {
      const [sun, key, bay] = q.changes;
      const message = key
        ? 'The brake has caught the cord. There’s a whole turn round Key.'
        : abs(sun) > 1 || abs(bay) > 1
          ? 'A second turn pinches the cord.'
          : !sun || !bay
            ? 'Only a whole turn will catch the ratchet.'
            : 'It’s running backwards. The arrows on the caps go the way the ratchets have to turn.';
      reset();
      r.speak([['You', message]]);
      return;
    }
    a.photo([0.301, 1.895, 5.737], [0.261, 1.129, 0], 47);
    a.sound('whistle', anchor, 0.075, 1.632);
    r.next(
      'windUp',
      [
        ['You', 'The cord sings, the brake stays still, and the last of the five teeth drops into place.'],
        ['Penny, over the wire', 'I’ve got both tickets. He’s on the platform! Bring the car round to the Depot!'],
      ],
      reset,
    );
  }
  r.near(
    () => r.is('windUp') && !knot,
    anchor,
    'Take the end of the cord',
    () => {
      if (r.s.checks) return draw();
      r.s.checks = 1;
      a.ctx.save();
      r.speak(
        [
          ['Bevel', 'Turn each drum once, the way its arrow goes. Leave the little brake alone.'],
          [
            'Bevel',
            'Then come back to the red handle to tie off. If you leave the yard the cord rolls itself back in.',
          ],
        ],
        draw,
      );
    },
    { radius: 0.731 },
  );
  r.near(() => r.is('windUp') && !!knot, anchor, 'Tie off the cord', tie, { radius: 0.657 });
  a.animate((dt, t, first) => {
    if (first) return reset();
    if (!dt || !knot) return;
    if (a.device || !inYard() || !r.is('windUp')) return reset();
    if (span(a.pos, knot.last) < 0.012) return;
    if (!wind(knot, a.pos)) return reset();
    render(knot.foot);
    gear.forEach((m, i) => (m.rotation.y = -tau * knot.turns[i]));
  });
  a.actor({ stop: reset });
}

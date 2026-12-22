// Kit's full-scale test sash is the size of a cat flap. The flag is on
// the pull, the marble is on the door. They have different travel.
import { T, flat, mat, at, box, mesh, rod, badge, placard, sans, serif } from './street-craft.js';
import { flatFloor as Y } from './street-chart.js';
import { arc } from './details.js';
import { clack } from './sound.js';
const X = 21.789,
  Z = 5.123,
  yaw = -Math.PI / 2;
const { PI, max, min, abs, exp } = Math;
const place = (b, parent) => at(X, Y, Z, yaw, parent);
function printed(label, c = '#fae5b9', back = '#184040', w = 564, h = 115) {
  const p = placard(w, h, (g, w, h) => {
    g.fillStyle = back;
    g.fillRect(0, 0, w, h);
    g.lineWidth = 4;
    g.strokeStyle = '#dda959';
    g.strokeRect(8, 8, w - 16, h - 16);
    serif(g, label, w / 2, h * 0.521, h * 0.661, w - 44, c);
  });
  p.emissiveMap = p.map;
  p.emissive.setHex(0xffe3cd);
  p.emissiveIntensity = 0.276;
  return p;
}
export function demonstrator(b, ctx) {
  const outer = place(b, b.fixed),
    parts = place(b, b.group);
  const teal = mat('oak', 0x26736a),
    oak = mat('cedar', 0x9e603d),
    brass = flat(0xe4ad55, { metalness: 0.45, roughness: 0.376 });
  const lip = mat('oak', 0xffd995),
    red = mat('sail', 0xad4935),
    black = flat(0x2d2923);
  // Two upright guides and the shallow observation bay behind them.
  for (const k of [-1, 1]) {
    box(outer, 0.145, 1.546, 0.951, oak, 0.602 * k, 0, -0.425);
    box(outer, 0.219, 0.083, 0.975, teal, k * 0.61, 0, -0.412);
    box(outer, 0.051, 1.476, 0.109, teal, k * 0.542, 0.024, 0.041);
    box(outer, 0.128, 1.515, 0.043, teal, k * 0.61, 0.038, 0.062);
    box(outer, 0.025, 1.416, 0.023, lip, k * 0.55, 0.081, 0.098);
    box(outer, 0.048, 1.421, 0.074, black, 0.512 * k, 0.031, -0.064);
    box(outer, 0.173, 1.423, 0.806, teal, 0.715 * k, 0.022, -0.319);
    box(outer, 0.05, 1.39, 0.066, brass, 0.787 * k, 0.042, 0.081);
    box(outer, 0.249, 0.083, 0.147, brass, 0.675 * k, 1.404, 0.023);
    b.hit(X - 0.115, Z + k * 0.64 - 0.14, X + 0.921, Z + k * 0.64 + 0.14, Y + 1.529, Y);
    // A rope over a real cast wheel for each side.
    rod(outer, [0.637 * k, 1.315, 0.081], [0.637 * k, 1.315, 0.164], 0.096, brass, 24);
    rod(outer, [0.637 * k, 1.315, 0.152], [0.637 * k, 1.315, 0.173], 0.073, teal, 24);
    rod(outer, [0.637 * k, 1.315, 0.152], [0.637 * k, 1.315, 0.179], 0.027, brass, 10);
    for (let h = 0; h < 4; h++)
      rod(outer, [k * 0.546, 0.182 + h * 0.344, 0.074], [k * 0.546, 0.182 + h * 0.344, 0.117], 0.012, brass, 8);
  }
  box(outer, 1.08, 0.721, 0.079, teal, 0, 0.737, -0.122);
  box(outer, 1.695, 0.084, 0.984, oak, 0, 1.474, -0.38);
  box(outer, 1.734, 0.041, 0.996, teal, 0, 1.548, -0.38);
  box(outer, 1.622, 0.02, 0.849, teal, 0, 0, -0.398);
  // The measuring sheet catches light through the bars at the very back.
  const sheet = flat(0xffefbb, { emissive: 0xffe4ae, emissiveIntensity: 0.58 });
  box(outer, 0.978, 0.006, 0.792, sheet, 0, 0.019, -0.381);
  box(outer, 0.978, 0.305, 0.016, sheet, 0, 0.015, -0.756);
  for (let j = -4; j <= 4; j++) box(outer, 0.006, 0.003, 0.758, black, j * 0.101, 0.025, -0.387);
  box(outer, 1.359, 0.752, 0.076, oak, 0, 0.737, -0.789);
  box(outer, 1.231, 0.079, 0.826, teal, 0, 0.694, -0.42);
  b.hit(X - 0.107, Z - 0.788, X + 0.917, Z + 0.788, Y + 1.585, Y + 0.694);
  b.hit(X - 0.032, Z - 0.679, X + 0.886, Z + 0.679, Y + 0.027, Y);
  for (let j = -4; j < 5; j++) box(outer, 0.046, 0.667, 0.059, lip, j * 0.115, 0.022, -0.816);
  b.hit(X + 0.778, Z - 0.514, X + 0.895, Z + 0.514, Y + 0.683, Y);
  b.spot(X + 0.361, Y, Z, 1.721, 2.342);
  badge(
    outer,
    0,
    1.506,
    0.114,
    1.321,
    0.083,
    printed('A L D E R   &   A L D E R      •      N º   4', '#fde9c3', '#432618', 1024, 74),
  );
  const gate = at(0, 0, 0, 0, parts);
  box(gate, 0.997, 0.658, 0.046, oak, 0, 0.016, -0.001);
  box(gate, 0.947, 0.588, 0.014, teal, 0, 0.059, 0.029);
  box(gate, 0.909, 0.555, 0.016, oak, 0, 0.076, 0.044);
  for (const k of [-1, 1]) box(gate, 0.067, 0.643, 0.06, teal, k * 0.466, 0.036, 0.036);
  box(gate, 0.995, 0.063, 0.117, teal, 0, 0.021, 0.011);
  box(gate, 0.986, 0.017, 0.108, brass, 0, 0.064, 0.019);
  box(gate, 0.941, 0.053, 0.071, teal, 0, 0.641, 0.031);
  box(gate, 0.827, 0.32, 0.021, teal, 0, 0.239, 0.058);
  const plaque = printed('Easy Exit', '#ffe3a2', '#1c4441');
  badge(gate, 0, 0.394, 0.071, 0.687, 0.154, plaque);
  rod(gate, [-0.193, 0.18, 0.064], [0.193, 0.18, 0.064], 0.019, brass);
  for (const k of [-1, 1]) rod(gate, [k * 0.178, 0.176, 0.033], [k * 0.178, 0.176, 0.064], 0.026, brass);
  const edge = b.hit(X - 0.078, Z - 0.506, X + 0.083, Z + 0.506, Y + 0.697, Y);
  // The catch over the left rail, the signal, and three small dust marks
  // from the positions of the brass pointer.
  const control = at(-0.642, 0.611, 0.137, 0, parts);
  rod(control, [0, 0, -0.037], [0, 0, 0.052], 0.052, brass);
  rod(control, [0, 0, 0.05], [0.209, 0.118, 0.073], 0.022, brass);
  rod(control, [0.15, 0.084, 0.067], [0.241, 0.136, 0.078], 0.033, red);
  const signal = at(0, 0.893, 0.135, 0, parts);
  box(outer, 0.759, 0.156, 0.047, teal, 0, 0.811, 0.101);
  for (const k of [-1, 1]) {
    box(outer, 0.058, 0.033, 0.116, brass, 0.56 * k, 0.696, 0.084);
    box(outer, 0.055, 0.076, 0.034, brass, 0.56 * k, 0.703, 0.155);
  }
  const pointer = mesh(signal, new T.SphereGeometry(0.033, 15, 9), brass, 0.345, 0.009, 0);
  pointer.scale.z = 0.63;
  const flag = badge(signal, 0, 0, 0.007, 0.539, 0.109, printed('AT REST', '#f9e7c4', '#653125'));
  const sent = printed('SENT', '#ffedac', '#236449'),
    home = flag.material;
  const weight = at(0.658, 0.94, 0.124, 0, parts);
  box(weight, 0.151, 0.237, 0.148, brass, 0, -0.119, 0);
  box(weight, 0.174, 0.025, 0.158, black, 0, -0.068, 0);
  box(weight, 0.174, 0.025, 0.158, lip, 0, 0.085, 0);
  badge(weight, 0, 0.019, 0.078, 0.13, 0.081, printed('12', '#fbefd7', '#69301a', 166, 109));
  const wires = [-0.542, 0.542, 0.734].map((x) => box(parts, 0.009, 1, 0.009, black, x, 0, 0.127));
  // A school pencil can be left across both tracks as a positive stop.
  const pencil = at(0.069, 0.748, 0.124, 0, parts);
  rod(pencil, [-0.61, 0, 0], [0.541, 0, 0], 0.033, flat(0xe69719), 6);
  rod(pencil, [0.461, 0, 0], [0.551, 0, 0], 0.035, red, 9);
  rod(pencil, [-0.653, 0, 0], [-0.591, 0, 0], 0.023, lip, 7);
  // Contact on the inside frame. A scrap of red ribbon lets a rat reach.
  const hook = at(-0.347, 0.32, -0.574, 0, outer);
  box(hook, 0.19, 0.229, 0.067, teal, 0, -0.109, -0.142);
  box(hook, 0.143, 0.142, 0.047, brass, 0, -0.061, -0.093);
  rod(hook, [0, 0, -0.096], [0, 0, -0.03], 0.052, black, 12);
  const string = flat(0xe34229, { emissive: 0x771813, emissiveIntensity: 0.227, roughness: 0.74 });
  rod(hook, [0, -0.075, -0.012], [0, 0, -0.045], 0.008, string, 8);
  const loop = at(0, -0.077, -0.012, 0.399, hook);
  arc(
    loop,
    [
      [-0.006, 0.007, 0],
      [-0.034, -0.058, 0.003],
      [-0.043, -0.109, 0.006],
      [0, -0.141, 0.008],
      [0.043, -0.109, 0.006],
      [0.034, -0.058, 0.003],
      [0.006, 0.007, 0],
    ],
    0.0086,
    string,
    23,
  );
  const knot = mesh(loop, new T.SphereGeometry(0.015, 12, 9), string, 0, -0.145, 0.008);
  knot.scale.x = 1.456;
  rod(loop, [-0.015, 0, 0], [0.014, -0.004, 0.004], 0.011, lip, 8);
  for (let i = -2; i <= 2; i++)
    rod(
      loop,
      [i * 0.003, -0.144, 0.006],
      [i * 0.006, -0.166 + Math.abs(i) * 0.004, 0.013 + i * 0.003],
      0.0025,
      string,
      6,
    );
  badge(hook, 0, 0.081, -0.062, 0.138, 0.039, printed('RELEASE', '#ffe3a2', '#611a0a', 388, 108));
  const spring = at(0.398, 0.077, 0.137, 0, gate);
  const strap = at(0, 0.24, 0, 0, spring);
  for (const y of [0.081, 0.504]) rod(gate, [0.398, y, 0.044], [0.398, y, 0.14], 0.021, brass, 10);
  rod(strap, [0, 0.17, 0], [0, 0.195, 0], 0.01, red);
  rod(strap, [0, 0.195, 0], [0.039, 0.195, 0], 0.01, red);
  rod(strap, [0.039, 0.195, 0], [0.039, 0.161, 0], 0.01, red);
  rod(strap, [0, -0.237, 0], [0, 0.17, 0], 0.008, red);
  const ball = mesh(strap, new T.SphereGeometry(0.027, 14, 10), flat(0xce3521), 0, -0.24, 0);
  ball.scale.y = 1.44;
  let slack = 0,
    raised = 0,
    pulled = 0,
    held = false,
    jam = false,
    age = 0,
    goal = 0;
  function position(h, lift) {
    raised = h;
    gate.position.y = h;
    edge.bot = Y + 0.016 + h;
    edge.top = Y + 0.69 + h;
    weight.position.y = 0.946 - h;
    signal.position.y = 0.889;
    control.rotation.z = lift * -1.31;
    pencil.visible = jam;
    spring.rotation.z = slack * 1.461;
    control.rotation.z -= slack * 0.633;
    const ends = [0.577 + h, 0.607 + h, weight.position.y + 0.036];
    for (let i = 0; i < 3; i++) {
      wires[i].scale.y = 1.333 - ends[i];
      wires[i].position.y = ends[i] + 0.5 * wires[i].scale.y;
    }
    flag.material = held ? sent : home;
  }
  function reset() {
    const d = ctx.state.decisions;
    slack = +!!ctx.state.work?.pin;
    age = 1;
    held = ['raised', 'jammed', 'small'].includes(d.latch);
    jam = d.latch === 'jammed' || d.latch === 'braced';
    goal = d.latch === 'raised' ? 0.664 : d.latch === 'small' ? 0.142 : 0;
    pulled = +held;
    position(goal, pulled);
  }
  const instrument = {
    get height() {
      return raised;
    },
    get free() {
      return !jam;
    },
    get locked() {
      return held;
    },
    prepareTest(test) {
      ctx.state.decisions.latch = test;
      if (test === 'braced') {
        this.down();
        jam = true;
      } else if (test === 'raised') this.push();
      else if (test === 'jammed') this.push(true);
      else if (test === 'small') this.push(false, 0.142);
      else this.down();
    },
    pose(h, load = true) {
      held = load;
      position(h, load ? 1 : 0);
    },
    push(block = false, height = 0.664) {
      jam = block;
      held = true;
      age = 0;
      goal = block ? 0 : height;
      clack(0.76);
    },
    down() {
      jam = held = false;
      age = 0;
      goal = 0;
      clack(0.493);
    },
    reset,
    update(dt, t, p) {
      if (p.y < Y - 1.23) return;
      age += dt;
      // No pinch on a moving door or a cold resume inside the bay.
      // Walking up to it from the outside cannot trigger this interlock.
      const inside = p.x >= X && p.z > Z - 0.555 && p.z < Z + 0.555 && p.y < Y + 0.71;
      const spare = ctx.P.form === 'rat' ? 0.141 : 0.453;
      const crossing =
        abs(p.x - X) < (ctx.P.form === 'rat' ? 0.161 : 0.236) && abs(p.z - Z) < 0.628 && p.y < Y + 0.71;
      const occupied = inside || (crossing && raised > spare - 0.02);
      const wants = occupied ? Math.max(goal, spare) : goal;
      const ready = age > 0.428 || occupied;
      const target = ready ? wants : raised;
      const next =
        Math.abs(raised - target) < 0.00075 ? target : raised + (target - raised) * (1 - exp(-dt * 5.21));
      const loose = +!!ctx.state.work?.pin;
      slack += (loose - slack) * (1 - exp(-dt * 9.04));
      pulled += (Number(held) - pulled) * (1 - exp(-dt * 14.71));
      if (raised < 0.642 && next >= 0.642 && age < 2) clack(0.51);
      const quiet = raised === next && abs(slack - loose) < 0.0001;
      if (
        quiet &&
        abs(pulled - +held) < 0.0001 &&
        pencil.visible === jam &&
        flag.material === (held ? sent : home)
      )
        return;
      position(next, pulled);
    },
  };
  b.moving.push(instrument);
  b.trial = instrument;
}

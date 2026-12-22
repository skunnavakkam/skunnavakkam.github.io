// Sea Gate's three operators. The dimensions are metres. Head, eye, ear
// and tail pivots move independently, even in a low-angle seat shot.
import { T, at, flat, mat, arc, die, tube, egg, hoop, pin, disc, shade, weld } from './observatory-art.js';
import { animals, station } from './observatory-book.js';
import { bearing, span, wrap } from './observatory-plan.js';
import { dialog } from './hud.js';
const { PI, sin, min, max } = Math;
const { damp } = T.MathUtils;
const black = () => flat(0x211e26, { roughness: 0.521 });
const cream = () => mat('wool', 0xffeaca, { rough: 0.821 });
const lip = () => flat(0xe79782);
const gold = () => flat(0xe8ad5a, { metalness: 0.284, roughness: 0.36 });
const fur = (tone) => mat('wool', tone, { rough: 0.78 });
const night = () => flat(0x11111b, { roughness: 0.167, emissive: 0x161529, emissiveIntensity: 0.55 });
function glint(g, x, y, z, r, tint) {
  const p = at(x, y, z, 0, g);
  egg(p, 0, 0, 0, r, r * 1.081, r * 0.676, night(), 16);
  if (tint) hoop(p, 0, 0, r * 0.389, r * 0.829, r * 0.114, flat(tint), false, 14);
  egg(p, -0.208 * r, 0.322 * r, r * 0.631, r * 0.238, r * 0.212, r * 0.117, die(0xfff5d9), 8);
  return weld(p);
}
function whiskers(g, x, y, z, w) {
  const strand = flat(0xf7e7c7);
  for (let k = -1; k <= 1; k++) {
    const yy = y + k * w * 0.072;
    arc(
      g,
      [
        [x, yy, z],
        [x + w * 0.641, yy + 0.087 * w * k, z + w * 0.041],
        [x + w, yy + (0.26 * k - 0.118) * w, z - w * 0.214],
      ],
      Math.abs(w) * 0.0064,
      strand,
      6,
    );
  }
}
function breast(g, y, z, s, bg, ink) {
  const cloth = fur(bg);
  const f = at(0, y, z, 0, g);
  f.scale.setScalar(s);
  egg(f, 0, 0, 0, 0.093, 0.031, 0.083, cloth);
  egg(f, 0.031, -0.016, 0.059, 0.033, 0.027, 0.025, cloth);
  const knot = egg(f, 0.047, -0.051, 0.051, 0.026, 0.068, 0.016, cloth);
  knot.rotation.z = 0.416;
  disc(f, 0, -0.033, 0.086, 0.021, 0.014, gold(), 16);
  disc(f, 0, -0.033, 0.095, 0.018, 0.008, flat(ink), 16);
  pin(f, 0, -0.033, 0.1, 0.014, gold());
}
function build(name, a, index) {
  const main = at(0, 0, 0, 0, a.live),
    shadow = at(0, 0, 0, 0, main),
    body = at(0, 0, 0, 0, main),
    furRoot = at(0, 0, 0, 0, body),
    head = at(0, 0, 0, 0, body),
    skull = at(0, 0, 0, 0, head);
  const bird = name === 'Kestrel',
    small = name === 'Oona',
    eyes = [],
    ears = [],
    details = [];
  let grip;
  const h = bird ? 0.391 : small ? 0.167 : 0.316;
  const size = bird ? 0.414 : small ? 0.189 : 0.374;
  if (small) {
    // Red neckerchief, hands full of brass screws and a second thread in
    // the ear. The nose and paws are deliberately a different pink.
    const ash = fur(0xb58468),
      sable = fur(0x795d4d),
      milk = cream();
    shade(shadow, 0, 0.007, 0, 0.316, 0.258);
    egg(furRoot, 0, 0.063, -0.011, 0.063, 0.063, 0.054, ash, 14);
    egg(furRoot, 0, 0.081, 0.021, 0.042, 0.056, 0.034, milk, 15);
    egg(furRoot, 0, 0.111, 0.005, 0.048, 0.045, 0.044, ash, 14);
    for (const side of [-1, 1]) {
      egg(furRoot, side * 0.042, 0.042, 0, 0.024, 0.034, 0.031, sable, 11);
      egg(furRoot, side * 0.038, 0.011, 0.035, 0.017, 0.011, 0.033, lip(), 12);
      const arm = at(side * 0.04, 0.108, 0.027, 0, body);
      tube(arm, [0, 0, 0], [-side * 0.014, -0.027, 0.023], 0.016, 0.013, ash, 10);
      egg(arm, -side * 0.017, -0.024, 0.025, 0.011, 0.009, 0.012, lip());
      weld(arm);
      if (side > 0) grip = arm;
      details.push((dt, t) => {
        const give = a.props.coda?.give;
        const k = give == null ? 0 : min(1, (t - give) / 0.624);
        const reach = sin(k * PI);
        arm.rotation.x = side > 0 ? 0.196 * reach + 0.024 * k : -0.448 * reach;
        arm.rotation.y = side > 0 ? -0.374 * reach : 0.394 * reach;
      });
    }
    disc(furRoot, 0, 0.087, 0.057, 0.015, 0.008, gold());
    breast(furRoot, 0.112, 0.004, 0.611, 0xd94d35, 0x226068);
    head.position.set(0, 0.151, 0.026);
    egg(skull, 0, 0, 0, 0.063, 0.059, 0.067, ash, 18);
    egg(skull, 0, -0.014, 0.037, 0.051, 0.036, 0.053, milk, 16);
    egg(skull, 0, 0.01, 0.049, 0.022, 0.025, 0.04, ash);
    for (const side of [-1, 1]) {
      const e = at(side * 0.045, 0.04, -0.015, side * 0.144, head);
      egg(e, 0, 0.006, 0, 0.032, 0.039, 0.014, sable, 15);
      egg(e, 0, 0.007, 0.007, 0.026, 0.032, 0.01, lip(), 15);
      if (side === 1) hoop(e, 0.017, -0.014, 0.012, 0.009, 0.0018, gold());
      ears.push(weld(e));
      const eye = glint(head, side * 0.033, 0.008, 0.055, 0.013, 0x7a5232);
      eye.rotation.y = side * 0.456;
      eyes.push(eye);
      egg(skull, side * 0.019, -0.012, 0.071, 0.023, 0.016, 0.018, milk);
      whiskers(skull, side * 0.019, -0.007, 0.081, side * 0.047);
    }
    egg(skull, 0, -0.002, 0.092, 0.01, 0.007, 0.008, lip());
    const tail = at(0, 0.046, -0.042, 0, body);
    arc(
      tail,
      [
        [0, 0, 0],
        [0, -0.034, -0.064],
        [0.051, -0.035, -0.13],
        [0.119, -0.038, -0.114],
        [0.156, -0.037, -0.059],
      ],
      0.0047,
      lip(),
      18,
    );
    details.push((dt, t) => {
      tail.rotation.y = 0.201 * sin(1.835 * t);
    });
  } else if (bird) {
    const buff = fur(0xb98547),
      moss = fur(0x8a603a),
      milk = cream(),
      henna = fur(0x573b30);
    shade(shadow, 0, 0.006, 0, 0.532, 0.428);
    egg(furRoot, 0, 0.209, -0.021, 0.13, 0.186, 0.138, buff, 16).rotation.x = 0.195;
    egg(furRoot, 0, 0.203, 0.04, 0.119, 0.157, 0.091, milk, 16);
    for (let j = 0; j < 24; j++) {
      const ang = 2.3999 * j;
      const y = 0.139 + 0.116 * (j / 24);
      const x = sin(ang) * 0.09;
      const z = 0.041 + 0.092 * Math.sqrt(max(0.01, 1 - (x / 0.119) ** 2 - ((y - 0.203) / 0.157) ** 2));
      egg(furRoot, x, y, z, 0.0029, 0.004, 0.002, henna, 6);
    }
    for (const side of [-1, 1]) {
      const u = side * 0.047;
      tube(furRoot, [u, 0.092, -0.025], [u, 0.023, 0.019], 0.027, 0.014, buff);
      for (const toe of [-1, 0, 1]) {
        tube(
          furRoot,
          [u, 0.025, 0.019],
          [u + toe * 0.023, 0.014, 0.073 - Math.abs(toe) * 0.009],
          0.009,
          0.006,
          gold(),
          8,
        );
        tube(
          furRoot,
          [u + toe * 0.023, 0.016, 0.073 - Math.abs(toe) * 0.009],
          [u + toe * 0.026, 0.004, 0.089 - Math.abs(toe) * 0.009],
          0.0069,
          0.001,
          henna,
          6,
        );
      }
      const wing = at(0.079 * side, 0.289, -0.012, side * 0.109, body);
      egg(wing, side * 0.036, -0.084, -0.018, 0.047, 0.127, 0.095, moss, 14).rotation.x = 0.418;
      for (let j = 0; j < 7; j++) {
        const p = egg(
          wing,
          side * (0.048 + j * 0.001),
          -0.13 + j * 0.005,
          -0.139 + j * 0.029,
          0.018,
          0.146,
          0.029,
          j % 2 === 0 ? buff : moss,
          11,
        );
        p.rotation.x = 0.533;
        for (let k = 0; k < 3; k++) {
          egg(
            wing,
            side * 0.067,
            -0.082 + j * 0.005 - k * 0.044,
            -0.108 + j * 0.029 - 0.024 * k,
            0.0032,
            0.0038,
            0.004,
            milk,
            6,
          );
        }
      }
      weld(wing);
      details.push((dt, t) => {
        wing.rotation.z = side * (0.024 + 0.024 * sin(t * 1.332 + side));
      });
    }
    head.position.set(0, 0.352, 0.017);
    egg(skull, 0, 0, 0, 0.153, 0.131, 0.128, buff, 22);
    for (const side of [-1, 1]) {
      const rim = egg(skull, side * 0.048, 0.007, 0.074, 0.089, 0.121, 0.068, henna, 18);
      rim.rotation.z = -side * 0.375;
      const face = egg(skull, side * 0.045, 0.009, 0.085, 0.085, 0.114, 0.064, milk, 18);
      face.rotation.z = -side * 0.375;
      egg(skull, side * 0.055, 0.012, 0.14, 0.038, 0.047, 0.011, fur(0xdcba8a));
      eyes.push(glint(head, side * 0.054, 0.014, 0.146, 0.029));
      const brow = egg(skull, side * 0.051, 0.069, 0.137, 0.049, 0.014, 0.013, milk);
      brow.rotation.z = -side * 0.107;
    }
    egg(skull, 0, -0.034, 0.117, 0.045, 0.059, 0.026, milk);
    tube(skull, [0, 0.006, 0.143], [0, -0.046, 0.176], 0.019, 0.009, gold());
    tube(skull, [0, -0.046, 0.176], [0, -0.074, 0.159], 0.01, 0.001, gold());
    // A silver chain with one spectacle lens left on it.
    arc(
      furRoot,
      [
        [-0.089, 0.263, 0.104],
        [0, 0.18, 0.142],
        [0.089, 0.263, 0.104],
      ],
      0.0029,
      gold(),
      16,
    );
    hoop(furRoot, 0, 0.153, 0.139, 0.028, 0.0031, gold());
  } else {
    const tawny = fur(0x9a7461),
      grey = fur(0x6e594e),
      bistre = fur(0x382d30),
      pale = cream();
    shade(shadow, 0, 0.006, 0, 0.771, 0.639);
    egg(furRoot, 0, 0.143, -0.018, 0.13, 0.137, 0.184, tawny, 17);
    egg(furRoot, 0, 0.177, 0.066, 0.102, 0.133, 0.09, pale, 15);
    for (const side of [-1, 1]) {
      egg(furRoot, side * 0.096, 0.085, -0.085, 0.067, 0.083, 0.096, grey);
      egg(furRoot, side * 0.1, 0.023, 0.016, 0.037, 0.026, 0.06, bistre);
      tube(furRoot, [side * 0.079, 0.213, 0.059], [side * 0.061, 0.047, 0.137], 0.037, 0.026, grey, 10);
      egg(furRoot, side * 0.063, 0.027, 0.151, 0.029, 0.026, 0.049, bistre);
      for (const j of [-1, 0, 1])
        egg(furRoot, side * 0.063 + j * 0.013, 0.018, 0.186, 0.008, 0.011, 0.014, bistre, 8);
    }
    breast(furRoot, 0.245, 0.064, 1.181, 0x488b8f, 0x7a3022);
    head.position.set(0, 0.326, 0.102);
    egg(skull, 0, 0, 0, 0.131, 0.101, 0.114, tawny, 18);
    egg(skull, 0, -0.032, 0.018, 0.104, 0.066, 0.102, pale, 16);
    for (const side of [-1, 1]) {
      const e = at(side * 0.089, 0.055, -0.022, side * 0.251, head);
      egg(e, 0, 0.024, 0, 0.053, 0.064, 0.023, bistre, 14);
      egg(e, 0, 0.024, 0.018, 0.045, 0.056, 0.014, pale, 14);
      egg(e, 0, 0.023, 0.025, 0.033, 0.042, 0.012, fur(0xb58276), 14);
      ears.push(weld(e));
      const patch = egg(skull, side * 0.073, 0.004, 0.081, 0.055, 0.044, 0.03, bistre, 14);
      patch.rotation.y = side * 0.49;
      egg(skull, side * 0.054, 0.011, 0.102, 0.039, 0.04, 0.021, pale, 15);
      eyes.push(glint(head, side * 0.055, 0.011, 0.119, 0.024, 0xc68643));
      egg(skull, side * 0.058, 0.055, 0.093, 0.031, 0.013, 0.012, pale);
      egg(skull, side * 0.019, -0.034, 0.128, 0.031, 0.023, 0.033, pale);
      whiskers(skull, side * 0.018, -0.027, 0.14, side * 0.079);
    }
    egg(skull, 0, -0.006, 0.116, 0.023, 0.042, 0.047, grey).rotation.x = -0.94;
    egg(skull, 0, -0.021, 0.161, 0.018, 0.012, 0.014, black());
    const tail = at(-0.029, 0.096, -0.129, 0, body);
    function loop(t) {
      return [-sin(t * 2.625) * 0.289, 0.019 - 0.053 * sin(t * PI), -0.183 * sin(t * 4.356)];
    }
    for (let j = 0; j < 16; j++) {
      const radius = (t) => 0.044 + 0.011 * sin(t * PI) - 0.025 * max(0, (t - 0.811) / 0.189);
      const u = j / 16,
        v = (j + 1.111) / 16;
      tube(tail, loop(u), loop(v), radius(u), radius(v), j % 2 ? bistre : pale, 12);
    }
    egg(tail, ...loop(1), 0.024, 0.026, 0.027, bistre);
    weld(tail);
    details.push((dt, t) => {
      tail.rotation.y = 0.139 * sin(t * 1.02) - 0.111;
    });
  }
  weld(furRoot);
  weld(skull);
  const pace = small ? 3.52 : bird ? 1.516 : 2.149;
  let target = null,
    reset = true;
  function place(dt, t, first) {
    const coda = name === 'Oona' && a.props.coda;
    const next = coda ? coda.seat : station(a.s, name);
    if (first || !target || ((!dialog.open || a.props.coda) && target !== next)) {
      target = next;
      reset = true;
    }
    const [x, z, y, initial] = target;
    const near = span(target, a.pos) < 3.048;
    if (reset) {
      main.position.set(x, y, z);
      main.rotation.y = initial;
      reset = false;
    }
    const bend = coda && coda.give != null ? sin(PI * min(1, (t - coda.give) / 0.763)) : 0;
    const wanted = coda ? initial - 0.319 * bend : near ? bearing(target, a.pos) : initial;
    const diff = wrap(wanted - main.rotation.y);
    main.rotation.y += diff * (first ? 1 : 1 - Math.exp(-dt * 4.022));
    const phase = index * 2.338;
    head.rotation.y = damp(head.rotation.y, max(-0.72, min(0.72, diff * 0.793)) + 0.059 * sin(t + phase), 9, dt);
    const active = dialog.open && dialog.lines[dialog.index]?.[0] === name;
    head.rotation.x =
      (coda ? 0.124 + 0.189 * bend : 0) + 0.044 * sin(t * pace + phase) + (active ? 0.056 * sin(11.129 * t) : 0);
    head.rotation.z = 0.044 * sin(t * 0.738 + phase) + (near ? 0.079 : 0);
    body.position.y = h * (0.009 + 0.011 * sin(t * pace));
    body.rotation.z = 0.011 * sin(t * 0.884);
    body.rotation.x = 0.133 * bend;
    const eye = max(0.049, min(1, Math.abs(((t + phase) % 4.237) - 2.433) * 12.82));
    for (const o of eyes) o.scale.y = eye;
    for (let k = 0; k < ears.length; k++)
      ears[k].rotation.z = (k * 2 - 1) * (-0.258 + sin(t * 2.311 + phase) * 0.097);
    for (const f of details) f(dt, t);
  }
  a.animate(place);
  return {
    main,
    name,
    grip,
    get point() {
      const [x, z, y] = station(a.s, name);
      return [x, z, y + h];
    },
    portrait() {
      a.portrait(this.point, size);
    },
  };
}
export function company(a) {
  return Object.fromEntries(animals.map((name, i) => [name, build(name, a, i)]));
}

import {
  T,
  at,
  mesh,
  box,
  cyl,
  rod,
  mat,
  flat,
  brass,
  copper,
  iron,
  oak,
  trim,
  pale,
  luminous,
  weld,
  ring,
  contact,
  easel,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { chime } from './sound.js';
import { buildings } from './world.js';
import { masts, pulleyRun, strand, cordLength } from './annex-rainlogic.js';
const { PI, sin, cos, abs, hypot, min } = Math;
const x0 = -0.554,
  z0 = -1.341,
  scale = 0.1,
  base = 0.514;
const atX = (x) => x0 + scale * x,
  atZ = (z) => z0 + scale * z;
const pitch = 1.947;

function buildingsOn(r) {
  const tops = [];
  const sashes = [];
  const red = flat(0x8b3830),
    wood = trim(),
    cream = flat(0xffecb8);
  const windows = luminous(0xffb867, 0.414);
  for (const part of buildings) {
    if (!part.enter) continue;
    const name = part.name;
    const isBayes = name.startsWith('Bayes'),
      isCantor = name.startsWith('Cantor'),
      isHall = name.startsWith('Aumann');
    const light = mat('siding', isBayes ? 0xe1ae52 : isHall ? 0xeddbb1 : 0xe9e7d9);
    const tile = mat('slate', isCantor ? 0x934c2c : isBayes ? 0x804136 : 0x404354);
    const timber = isBayes || isHall ? red : wood;
    for (const [ax, az, bx, bz] of part.rects) {
      const x = atX((ax + bx) / 2),
        z = atZ((az + bz) / 2);
      const w = scale * (bx - ax),
        d = scale * (bz - az),
        h = part.h * scale;
      const g = at(x, base, z, 0, r.fixed);
      box(g, w, h, d, light, 0, 0, 0, 0.249);
      const levels = h > 0.49 ? 2 : 1;
      for (const [b, a, phi] of [
        [w, d, 0],
        [w, d, PI],
        [d, w, PI / 2],
        [d, w, -PI / 2],
      ]) {
        const side = at(0, 0, 0, phi, g);
        const n = Math.max(1, Math.round(b / 0.287));
        for (let j = 0; j < levels; j++) {
          const y = (j * h) / levels;
          box(side, b, 0.021, 0.019, timber, 0, y + 0.017, a / 2);
          for (let i = 0; i < n; i++) {
            const u = ((i - (n - 1) * 0.5) * b) / n;
            if (isHall) {
              box(side, 0.019, h / levels, 0.019, timber, u - b / n / 2, y, a / 2);
              if ((i + j) % 3 === 0)
                rod(
                  side,
                  [u - 0.102, y + 0.034, a / 2],
                  [u + 0.121, y + h / levels - 0.042, a / 2],
                  0.009,
                  timber,
                );
            }
            if (i === n - 1 && j === 0) continue;
            if (i === 0 && b > 0.49 && j === levels - 1) {
              const holder = at(x, base + y + 0.213, z, phi, r.live);
              const curtain = at(u, 0, a / 2 + 0.035, 0, holder);
              box(curtain, 0.092, 0.141, 0.011, pale(), 0, -0.141, 0);
              sashes.push(curtain);
            }
            box(side, 0.118, 0.153, 0.016, timber, u, y + 0.074, a / 2 + 0.004);
            box(side, 0.097, 0.124, 0.011, (i + j) % 4 ? flat(0x456169) : windows, u, y + 0.089, a / 2 + 0.014);
            box(side, 0.008, 0.124, 0.008, cream, u, y + 0.089, a / 2 + 0.021);
            box(side, 0.097, 0.009, 0.009, cream, u, y + 0.161, a / 2 + 0.021);
          }
        }
      }
      for (const sign of [-1, 1])
        for (const end of [-1, 1]) box(g, 0.019, h, 0.019, timber, (sign * w) / 2, 0, (end * d) / 2);
      // Turned roof tiles give the model stepped ridges with matching footholds.
      box(g, w + 0.058, 0.024, d + 0.056, timber, 0, h - 0.019, 0);
      const count = levels === 2 ? 5 : 3;
      r.block(x, z, w + 0.021, d + 0.021, base + h);
      for (let n = 0; n < count; n++) {
        const a = (n + 0.04) / count;
        const u = w + 0.052 - a * min(0.56, w * 0.614),
          v = d + 0.051 - a * min(0.512, d * 0.609);
        const y = h + 0.031 * n;
        box(g, u, 0.034, v, tile, 0, y, 0, 0.213);
        r.block(x, z, u, v, base + y + 0.034);
      }
      const y = h + 0.031 * (count - 1) + 0.034;
      tops.push({ x, z, y: y + base, w, d });
      if ((isHall && d > 1) || (isBayes && w > 1)) {
        box(g, 0.127, 0.304, 0.147, mat('brick', 0xba704d), -0.273 * w, h, -0.271 * d, 0.195);
        box(g, 0.153, 0.029, 0.173, trim(), -0.273 * w, h + 0.284, -0.271 * d);
      }
    }
  }
  r.animate((dt, t) => {
    for (const [j, a] of sashes.entries()) {
      a.visible = r.s.kite;
      if (a.visible) a.rotation.x = -0.675 - 0.419 * sin(t * 2.941 + j * 0.729);
    }
  });
  return tops;
}

function terrain(r) {
  const g = at(0, base, 0, 0, r.fixed);
  const w = 6.513,
    d = 7.389;
  box(g, w, 0.429, d, mat('oak', 0x61422d), 0, -0.472, 0);
  for (const y of [-0.491, -0.116]) box(g, w + 0.037, 0.051, d + 0.031, brass(), 0, y, 0);
  box(g, w, 0.067, d, mat('carpet', 0x598253), 0, -0.069, 0, 0.316);
  for (const [x, z, u, v] of [
    [6.6, 20, 27, 0.78],
    [-5, 27, 1.33, 18],
    [-11, 25.7, 1.532, 18],
    [13, 22, 14, 4],
    [25, 12, 1.8, 34],
    [22, 5.7, 19, 2.14],
  ]) {
    box(g, u * scale, 0.009, v * scale, mat('sandstone', 0xe4ce9e), atX(x), -0.004, atZ(z), 0.281);
  }
  for (const [x, z, size] of [
    [-7.13, 4.58, 0.286],
    [-1.1, 3.58, 0.171],
    [-8.04, 8.4, 0.214],
    [-9.66, 47.34, 0.181],
    [-6.683, 17.633, 0.137],
    [21.704, 11.78, 0.317],
    [22.31, 29.6, 0.242],
    [27.5, 17.739, 0.314],
    [6.2, 41.513, 0.296],
    [14.847, 43.72, 0.168],
    [18.44, 45.3, 0.229],
  ]) {
    const a = at(atX(x), 0, atZ(z), 0, g);
    cyl(a, 0.015, 0.026, size * 0.639, trim(), 0, 0, 0);
    cyl(a, 0.026, 0.449 * size, size * 0.729, mat('carpet', 0x2d6048), 0, 0.381 * size, 0, 8);
    cyl(a, 0.006, 0.336 * size, size * 0.659, mat('carpet', 0x44734b), 0, 0.741 * size, 0, 8);
  }
  const gazebo = at(atX(-3.38), 0, atZ(15.43), 0, g);
  cyl(gazebo, 0.193, 0.193, 0.036, oak(), 0, 0, 0, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + PI / 8;
    rod(gazebo, [0.151 * sin(a), 0.031, 0.151 * cos(a)], [0.151 * sin(a), 0.233, 0.151 * cos(a)], 0.013, pale());
  }
  cyl(gazebo, 0.026, 0.211, 0.101, trim(), 0, 0.233, 0, 8);
  cyl(gazebo, 0.207, 0.207, 0.017, pale(), 0, 0.216, 0, 8);
  r.block(atX(-3.38), atZ(15.43), 0.294, 0.294, base + 0.32);
  const campfire = at(atX(20.5), 0, atZ(37.5), 0, g);
  ring(campfire, 0, 0.031, 0, 0.164, 0.031, copper(), true);
  for (let i = 0; i < 3; i++)
    cyl(campfire, 0.007, 0.034, 0.111, luminous(0xfa6b31, 0.553), 0.053 * sin(i * 2), 0, 0.052 * cos(i * 2), 7);
  for (let j = -1; j <= 1; j++) {
    const a = at(atX(22.5 + j * 2.419), 0.142, atZ(21.07), 0, g);
    cyl(a, 0.09, 0.091, 0.024, mat('woodtable'), 0, 0, 0, 10);
    rod(a, [0, 0, 0], [0, -0.142, 0], 0.012, iron());
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = atX(-20 + 3.743 * i);
      box(g, 0.296, 0.046, 0.278, mat('brick', 0x7c3423), x, 0, atZ(44.79 + side * 1.801), 0.149);
      for (let j = 0; j < 3; j++)
        cyl(
          g,
          0.026,
          0.039,
          0.052,
          flat([0x922e37, 0xe59c5e, 0xc3595e][(i + j) % 3]),
          x + 0.087 * (j - 1),
          0.047,
          atZ(44.79 + side * 1.801),
          8,
        );
    }
  }
  contact(r.fixed, 0, 0, 0, w + 0.976, d + 1.415);
  r.block(0, 0, w, d, base);
  for (const side of [-1, 1]) {
    const x = (w / 2 + 0.317) * side;
    box(r.fixed, 0.639, 0.234, 1.746, trim(), x, 0, 0);
    box(r.fixed, 0.649, 0.028, 1.761, oak(), x, 0.222, 0);
    r.block(x, 0, 0.635, 1.752, 0.254);
    box(r.fixed, 0.193, 0.413, 1.702, trim(), (w / 2 + 0.041) * side, 0, 0);
    r.block((w / 2 + 0.041) * side, 0, 0.192, 1.705, 0.421);
  }
}

function weatherKite(r) {
  const g = at(0, 0, 0, 0, r.live);
  const colors = [0xd5512f, 0xd89235, 0x532933, 0xf5cf78];
  const cap = [0, 0, 0.087],
    pts = [
      [0, 0.344, 0],
      [0.312, 0.135, 0],
      [0, -0.517, 0],
      [-0.312, 0.135, 0],
    ];
  for (let i = 0; i < 4; i++) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute([...cap, ...pts[i], ...pts[(i + 1) % 4]], 3));
    geo.computeVertexNormals();
    mesh(g, geo, flat(colors[i], { side: T.DoubleSide }));
    rod(g, pts[i], cap, 0.017, brass());
  }
  const leg = masts[0],
    x = atX(leg[1]),
    z = atZ(leg[2]);
  let previous = [0, -0.511, 0];
  for (let i = 0; i < 6; i++) {
    const next = [0.087 * sin(i * 1.736), -0.633 - 0.129 * i, 0.093 * sin(i * 1.729)];
    rod(g, previous, next, 0.009, trim());
    const tail = box(g, 0.173, 0.049, 0.051, flat(colors[i % 4]), ...next);
    tail.rotation.z = 0.317 * cos(i * 2.47);
    previous = next;
  }
  weld(g);
  r.animate((dt, t) => {
    g.position.set(
      x + 0.117 * sin(0.68 * t),
      (r.s.kite ? 3.238 : 2.836) + 0.067 * sin(t * 0.947),
      z + 0.12 * cos(0.913 * t),
    );
    g.rotation.set(0.297 + 0.116 * sin(t * 0.534), 0.973 + 0.516 * sin(t * 0.811), 0.257 * sin(t * 1.714));
  });
}

function stations(r, tops) {
  let state;
  const line = at(0, 0, 0, 0, r.live),
    segments = [];
  const warm = luminous(0xffbc64, 0.843),
    cool = luminous(0x79ece9, 0.788),
    idle = iron();
  const brassKnot = luminous(0xf49849, 0.863);
  const knots = [];
  const pegs = masts.map(([, u, v], i) => {
    const x = atX(u),
      z = atZ(v);
    const roof = tops.find((q) => abs(q.x - x) <= q.w / 2 && abs(q.z - z) <= q.d / 2);
    const h = roof ? roof.y : base + (i === 0 ? 0.331 : 0);
    const post = at(x, h, z, 0, r.live);
    cyl(post, 0.018, 0.023, 1, copper(), 0, 0, 0, 8);
    const catchment = at(x, pitch, z, 0, r.live);
    ring(catchment, 0, -0.026, 0, 0.067, 0.011, brass(), true);
    const halo = cyl(catchment, 0.047, 0.061, 0.057, idle, 0, -0.017, 0);
    const tip = at(x, 0, z, 0, line);
    const cord = mesh(tip, new T.CylinderGeometry(0.011, 0.011, 1, 7), brassKnot);
    segments.push(cord);
    knots.push(halo);
    return { x, z, h, post, catchment, y: pitch };
  });
  const used = () => pulleyRun(r.s.line);
  const report = () =>
    r.toast(
      'Cable · ' + state.used + ' of ' + cordLength + ' marks',
      state.chain.length === masts.length
        ? 'Home by the gazebo · ' + state.loop + ' marks'
        : state.chain.length + ' of ' + masts.length + ' masts',
    );
  const rewind = () => {
    if (!state.end) return;
    r.s.line[state.chain.length - 2] = 0;
    state = used();
    r.save();
    report();
  };
  for (const [i, { x, z, h }] of pegs.entries()) {
    const name = masts[i][0];
    r.action(
      x,
      h + 0.217,
      z,
      () => {
        if (r.s.kite || !state || r.p.pos.y < h - (i ? 0.176 : 0.456) || r.p.pos.y > h + 0.174) return null;
        if (!i) {
          if (!r.s.spinning) return 'Tie the kite line to the gazebo';
          if (state.chain.length === masts.length) return 'Close the loop · ' + state.loop + ' marks';
          return state.end ? 'Rewind one span' : 'Read the brass tag';
        }
        if (!r.s.spinning) return 'Read the stamp on ' + name;
        if (state.end === i) return 'Unhook the last span';
        if (state.chain.includes(i)) return null;
        return name + ' · ' + (state.used + strand(state.end, i)) + ' of ' + cordLength + ' marks';
      },
      () => {
        if (!i && !r.s.spinning) {
          r.s.spinning = true;
          r.save();
          chime(1);
          return report();
        }
        if (!r.s.spinning || (!i && !state.end))
          return r.say([
            [name, 'The nine masts take one continuous line. The ends meet over the gazebo.'],
            ['Reel', 'One hundred and seventy-eight marks. There isn’t a foot to spare.'],
          ]);
        if (state.end === i || (!i && state.chain.length < masts.length)) return rewind();
        if (!i) {
          if (!state.ready)
            return r.toast('The reel runs out.', state.loop + ' marks needed · ' + cordLength + ' on the reel');
          r.mark('kite', [
            ['The last loop', 'The little kite rises. All the curtains on the little houses billow out at once.'],
            ['Wick', 'That was Orlo’s first model. He picked out every building from memory.'],
            ['You', 'He remembered the flowers.'],
            ['Wick', 'He grew them. The strings run through the north door. They wind the old rain clock.'],
          ]);
          return;
        }
        if (state.used + strand(state.end, i) > cordLength)
          return r.toast(
            'Not enough line.',
            strand(state.end, i) + ' marks to the next mast · ' + (cordLength - state.used) + ' left',
          );
        r.s.line[state.chain.length - 1] = i;
        state = used();
        r.save();
        chime(state.end % 4);
        report();
      },
      { radius: i ? 0.631 : 0.697, lip: 0.629 },
    );
  }
  const up = new T.Vector3(0, 1, 0),
    span = new T.Vector3();
  r.animate((dt, t, reset) => {
    if (reset || !state) state = used();
    for (const p of pegs) {
      // The little masts telescope into their roof sockets as a paw passes.
      const margin = T.MathUtils.smoothstep(hypot(r.px - p.x, r.pz - p.z), 0.397, 0.977);
      const high = r.p.pos.y >= p.h - 0.411 ? margin : 1;
      p.y = T.MathUtils.damp(p.y, p.h + 0.041 + (pitch - p.h - 0.041) * high, 18, dt);
      p.post.scale.y = p.y - p.h;
      p.catchment.position.y = p.y;
    }
    for (const [i, p] of pegs.entries()) {
      knots[i].material = !r.s.spinning
        ? !i
          ? warm
          : idle
        : state.end === i && !r.s.kite
          ? warm
          : state.chain.includes(i)
            ? cool
            : idle;
      const node = segments[i];
      node.visible = false;
      if (!r.s.spinning) continue;
      const next = state.chain.indexOf(i);
      if (next === -1) continue;
      const loose = i === state.end && !r.s.kite;
      if (loose && r.area.current() !== r) continue;
      const end = pegs[state.chain[next + 1] || 0];
      span.set(
        loose ? r.px - p.x : end.x - p.x,
        loose ? r.p.pos.y + (r.p.form === 'cat' ? 0.232 : 0.068) - p.y : end.y - p.y,
        loose ? r.pz - p.z : end.z - p.z,
      );
      const length = span.length();
      if (length < 0.11 || (loose && length > 4.02)) continue;
      node.visible = true;
      node.position.set(0, p.y, 0).addScaledVector(span, 0.5);
      node.scale.y = length;
      node.quaternion.setFromUnitVectors(up, span.normalize());
    }
  });
  lever(
    r,
    -4.712,
    -1.756,
    'Wind in the whole line',
    () => false,
    () => {
      r.s.line.fill(0);
      state = used();
      r.save();
      report();
    },
    { red: true, yaw: 1.681, name: 'Reel', condition: () => r.s.spinning && !r.s.kite && state?.end > 0 },
  );
}

export function roofModel(r) {
  terrain(r);
  const tops = buildingsOn(r);
  weatherKite(r);
  stations(r, tops);
  easel(
    r,
    4.299,
    -1.59,
    'Wind chart',
    [
      [
        'An entry in Orlo’s hand',
        'A flying kite can wind a clock. This one needs a continuous loop of line touching all nine masts. Use each once. The loop starts and ends at the gazebo.',
      ],
      [
        'Stencilled on the reel',
        '178 marks. One to the metre. The last turn can be unhooked. To start again, turn the red handle on the west side of the table.',
      ],
      ['At the foot of the page', 'The surveyor’s ledger is on the north side.'],
    ],
    -1.427,
  );
  easel(
    r,
    -2.441,
    -4.777,
    'Distances',
    () => {
      const records = masts.slice(0, -1).map(([name], i) => [
        name,
        masts
          .slice(i + 1)
          .map(([dest], j) => dest + ' ' + strand(i, i + j + 1))
          .join(' · '),
      ]);
      const path = pulleyRun(r.s.line);
      return [
        ['Surveyor’s book', 'Straight spans between masts, in marks of the line. The results are symmetric.'],
        ...records,
        ['On the drum', path.chain.map((id) => masts[id][0]).join(' · ') + ' · ' + path.used + ' marks'],
      ];
    },
    0.434,
  );
  easel(
    r,
    2.836,
    4.802,
    'Thin paper',
    [
      [
        'A letter in a small square hand',
        'Sorry I took the kite down. The person living in the yellow house had washed his curtains and I wanted them back on the line.',
      ],
      [
        'On the reverse',
        'If anybody mentions the biscuit tin, I know nothing about it. I have never met that biscuit tin in my life.',
      ],
    ],
    -2.784,
  );
  for (const side of [-1, 1]) r.light(1.6 * side, 2.318, 1.592 * side, 0xffd5a0, 7.818, 5.897);
}

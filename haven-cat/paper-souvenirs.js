// Little things the traveller can recognise twice. A stiff sleeve on a
// peg, a place on a lid, and a picture on a stick of gum.
import { cream, ink, navy, pine, jade, gold, ochre, brick, wine, vermilion, peach } from './paper-cut.js';
import { ids } from './paper-book.js';
import { tau } from './paper-plan.js';
import { deck } from './paper-car.js';
export const coat = [2.815, 4.379, 0.386];
export const drawing = [16.796, 10.208, 0.499];
const { PI, sin, cos } = Math;

function peg(a, r) {
  const [x, z, h] = coat;
  const wood = a.plate,
    wall = wood.turn(x, h, z);
  wall.block(0, 0.16, -0.042, 0.823, 0.076, 0.061, pine);
  for (const u of [-0.306, 0, 0.306]) {
    const hook = wall.turn(u, 0.191, -0.029, 0, PI / 2 - 0.185);
    hook.tube(0, 0, 0, 0.015, 0.021, 0.094, ochre, 9);
    hook.tube(0, 0.079, 0, 0.019, 0.027, 0.014, cream, 9);
  }
  wall.block(0, -0.297, -0.027, 0.714, 0.064, 0.032, 0x56372a);
  wall.block(0, -0.281, -0.023, 0.168, 0.031, 0.042, gold);
  wall.label(0, 0.294, -0.052, 0.684, 0.091, 'OFF   DUTY', cream, pine, 'bold serif');
  const cloth = a.cut(),
    s = cloth.turn(x, h, z + 0.04, 0, 0, 0.042);
  s.arc(0, 0.192, 0.003, 0.036, 0.04, 4.95, 0.008, ochre, 13);
  s.strut([0, 0.157, 0], [0, 0.087, 0], 0.006, ochre, 6);
  s.block(0, -0.208, -0.008, 0.272, 0.323, 0.047, navy);
  for (const side of [-1, 1]) {
    const p = (u) => u * side;
    const light = side > 0 ? 0x40618e : navy;
    s.strut([0, 0.114, 0], [p(0.163), 0.067, 0], 0.006, ochre, 5);
    s.face(
      [
        [0, 0.08, 0.009],
        [p(0.158), 0.059, 0.011],
        [p(0.139), -0.199, 0.024],
        [0, -0.222, 0.019],
      ],
      light,
    );
    s.face(
      [
        [p(0.085), 0.091, 0.019],
        [p(0.157), 0.047, 0.014],
        [p(0.257), -0.127, 0.038],
        [p(0.203), -0.17, 0.019],
      ],
      navy,
    );
    s.face(
      [
        [p(0.192), -0.147, 0.037],
        [p(0.242), -0.096, 0.046],
        [p(0.252), -0.12, 0.047],
        [p(0.202), -0.164, 0.035],
      ],
      jade,
    );
    s.face(
      [
        [0, 0.083, 0.015],
        [p(0.083), 0.114, 0.023],
        [p(0.069), 0.039, 0.052],
        [0, -0.049, 0.056],
      ],
      0x387584,
    );
    s.strut([p(0.085), 0.109, 0.031], [0, -0.047, 0.059], 0.004, gold, 5);
    s.face(
      [
        [p(0.036), -0.098, 0.026],
        [p(0.119), -0.091, 0.028],
        [p(0.112), -0.154, 0.033],
        [p(0.044), -0.162, 0.029],
      ],
      0x2f4c75,
    );
    s.strut([p(0.037), -0.102, 0.029], [p(0.122), -0.094, 0.031], 0.004, peach, 4);
  }
  for (let j = 0; j < 3; j++) {
    const v = -0.053 - 0.061 * j;
    if (j === 1) {
      s.disc(0, v, 0.037, 0.013, ink, 8);
      s.strut([-0.006, v, 0.039], [0.007, v - 0.031, 0.058], 0.002, cream, 4);
      s.strut([0.004, v, 0.039], [-0.004, v - 0.023, 0.063], 0.002, cream, 4);
    } else {
      s.disc(0, v, 0.038, 0.016, ochre, 11);
      s.disc(0, v, 0.039, 0.011, gold, 9);
      for (const k of [-1, 1]) s.disc(0.005 * k, v, 0.04, 0.0023, wine, 5);
    }
  }
  const blue = cloth.bake(a.group, 'One button missing');
  a.animate(() => (blue.visible = r.scene <= ids.decision || r.s.word === 'open'));
  a.lamp(x - 0.184, 0.664, z + 0.527, 0.73, 1.617, 0xffcf8d);
}

function seats(a, r) {
  const b = a.cut();
  for (const k of [-1, 1]) {
    for (const z of [-0.263, -0.688]) {
      const g = b.turn(0.171 * k, 0, z);
      g.block(0, 0, 0, 0.307, 0.008, 0.373, wine);
      g.top(0, 0.009, 0, 0.294, 0.366, ochre);
      g.top(0, 0.011, 0, 0.282, 0.356, brick);
      for (const side of [-1, 1]) {
        g.top(side * 0.126, 0.013, 0, 0.008, 0.324, peach);
        g.tube(side * 0.127, 0.013, -0.146, 0.009, 0.008, 0.005, gold, 6);
      }
      g.block(0, 0.008, -0.174, 0.291, 0.032, 0.015, wine);
      g.top(0, 0.041, -0.174, 0.29, 0.017, ochre);
    }
    const guard = b.turn(k * 0.349, 0, -0.49);
    guard.strut([0, 0.076, -0.374], [0, 0.076, 0.427], 0.008, ochre, 6);
    for (const u of [-0.381, -0.014, 0.439]) {
      guard.strut([0, 0, u], [0, 0.074, u], 0.009, pine, 6);
      guard.ball(0, 0.077, u, 0.012, cream, 6);
    }
  }
  const roof = b.bake(a.rail.house, 'Four places on a matchbox');
  roof.position.y = deck + 0.002;
  let size = 0;
  a.animate((dt, t, reset, actual = dt) => {
    const target = r.after('reserve') ? 1 : 0;
    size += (target - size) * (reset ? 1 : 1 - Math.exp(-actual * 6.65));
    roof.visible = size > 0.011;
    roof.scale.x = roof.scale.y = Math.max(0.001, size);
  });
}

// Two crayon windows on the back of a wrapper, with enough room for
// everything Penny saw from the train.
function illustration(g, w, h) {
  const line = (points, col, r = 3.5) => {
    g.strokeStyle = col;
    g.lineWidth = r;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.stroke();
  };
  const disk = (x, y, r, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
  };
  const red = '#b73f29',
    hat = '#fdb239',
    pen = '#332e47',
    sky = '#578da3',
    fur = '#7b493d';
  g.fillStyle = '#ffe5aa';
  g.fillRect(0, 0, w, h);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (let k = 0; k < 6; k++) {
    g.fillStyle = k % 2 ? '#ffd17f' : '#ef875a';
    g.fillRect(k * 7, 0, 7, h);
    g.fillRect(w - 42 + k * 7, 0, 7, h);
  }
  for (let i = 0; i < 7; i++) {
    const u = i * 70 + 86;
    line(
      [
        [u, 51 + 19 * cos(i)],
        [u + 15, 26 + 16 * sin(i)],
        [u + 17, 52],
        [u, 36],
        [u + 24, 38],
        [u, 51],
      ],
      '#be7144',
      2.4,
    );
  }
  g.fillStyle = '#ef8747';
  g.fillRect(74, 113, 429, 127);
  line(
    [
      [76, 231],
      [70, 118],
      [91, 93],
      [490, 91],
      [506, 110],
      [501, 235],
      [76, 241],
      [74, 194],
    ],
    red,
    6,
  );
  line(
    [
      [53, 109],
      [227, 105],
      [529, 106],
    ],
    pen,
    6,
  );
  for (const u of [164, 416]) {
    disk(u, 245, 18, pen);
    disk(u, 245, 9, hat);
    disk(u, 245, 4, pen);
  }
  for (let j = 0; j < 2; j++) {
    const x = j ? 366 : 219,
      y = j ? 163 : 178,
      r = j ? 37 : 24;
    g.fillStyle = '#fff1c0';
    g.fillRect(x - 66, 118, 132, 86);
    line(
      [
        [x - 65, 195],
        [x - 68, 117],
        [x + 64, 118],
        [x + 67, 206],
        [x - 66, 202],
        [x - 65, 178],
      ],
      red,
      4.5,
    );
    line(
      [
        [x - 44, 197],
        [x - 56, 139],
        [x - 44, 129],
      ],
      sky,
      3.3,
    );
    disk(x, y + 12, r + 1.8, pen);
    disk(x, y + 12, r, fur);
    for (const k of [-1, 1]) {
      disk(x + 22 * k, y - r * 0.4, 13, pen);
      disk(x + 22 * k, y - r * 0.4, 11, fur);
      disk(x + 22 * k, y - r * 0.4, 7, '#f49876');
      const glance = j ? -13 : 1,
        u = x + glance;
      disk(u + (j ? 9 : 12) * k, y + 6, 6, '#fff5cc');
      disk(u - 3 + (j ? 9 : 12) * k, y + 6, 4.5, pen);
      disk(u - 4 + (j ? 9 : 12) * k, y + 4, 1.6, '#fffbea');
      line(
        [
          [u + 11 * k, y + 18],
          [u + 35 * k, y + 12],
        ],
        pen,
        2.6,
      );
      line(
        [
          [u + 11 * k, y + 24],
          [u + 33 * k, y + 27],
        ],
        pen,
        2.6,
      );
    }
    const nose = x - (j ? 21 : 0);
    disk(nose, y + 18, 6, '#fb9585');
    disk(nose, y + 17, 3.4, pen);
    if (j)
      line(
        [
          [x - 25, 201],
          [x + 17, 203],
          [x + 30, 196],
        ],
        sky,
        7,
      );
    else
      line(
        [
          [x, 158],
          [x - 16, 150],
          [x - 13, 162],
          [x + 15, 153],
          [x + 17, 164],
          [x, 158],
        ],
        red,
        6,
      );
  }
  line(
    [
      [69, 257],
      [516, 257],
    ],
    pen,
    4,
  );
  line(
    [
      [73, 264],
      [524, 262],
    ],
    pen,
    2,
  );
  // The rail under the drawing has a floor and a little empty chair.
  line(
    [
      [212, 273],
      [211, 302],
      [250, 302],
      [250, 317],
    ],
    red,
    4,
  );
  line(
    [
      [211, 302],
      [211, 317],
    ],
    red,
    4,
  );
  line(
    [
      [264, 291],
      [334, 292],
      [334, 297],
      [263, 297],
      [264, 291],
    ],
    sky,
    4,
  );
  line(
    [
      [278, 298],
      [278, 319],
      [321, 319],
      [321, 297],
    ],
    sky,
    3,
  );
  for (const u of [281, 312]) {
    line(
      [
        [u - 8, 281],
        [u + 8, 281],
        [u + 6, 289],
        [u - 6, 289],
        [u - 8, 280],
      ],
      pen,
      2.4,
    );
  }
  g.fillStyle = '#fff3ce77';
  g.fillRect(292, 0, 5, h);
  g.fillStyle = '#94442f2d';
  g.fillRect(297, 0, 2, h);
}
function keepsake(a, r) {
  const [x, z, y] = drawing;
  const rack = a.cut(),
    easel = rack.turn(x, y, z, PI);
  easel.block(0, -0.247, -0.039, 0.867, 0.639, 0.048, pine);
  easel.block(0, -0.232, -0.013, 0.832, 0.606, 0.006, ochre);
  easel.block(0, -0.212, -0.009, 0.804, 0.569, 0.005, wine);
  for (const s of [-1, 1]) {
    easel.block(0.32 * s, -0.5, -0.084, 0.058, 0.824, 0.084, pine);
    easel.tube(0.32 * s, 0.313, -0.083, 0.043, 0.038, 0.092, gold, 7);
  }
  rack.bake(a.group, 'Theatre notices', false);
  a.block(x, z + 0.049, 0.872, 0.127, 0.893);
  const b = a.cut(),
    p = b.turn(x, y, z, PI);
  p.block(0, -0.195, -0.009, 0.693, 0.382, 0.009, cream);
  p.stamp(0, 0, 0.002, 0.682, 0.381, 'a ride', 576, 330, illustration);
  for (const side of [-1, 1]) {
    const k = p.turn(0.371 * side, 0, 0, side > 0 ? -0.236 : 0.236);
    k.front(0, 0, 0, 0.047, 0.382, brick);
    for (let i = -7; i <= 7; i++) {
      k.face(
        [
          [side * 0.023, 0.025 * i, 0.001],
          [0.023 * side, 0.025 * i + 0.017, 0.001],
          [side * 0.037, 0.025 * i + 0.009, 0.001],
        ],
        vermilion,
      );
    }
  }
  for (let i = 0; i < 2; i++) {
    const ticket = p.turn(-0.219 + 0.264 * i, 0.248 + 0.015 * i, 0.013 + i * 0.003, 0, 0, -0.153 + i * 0.28);
    ticket.front(0, 0, 0, 0.237, 0.117, i ? cream : gold);
    ticket.label(0, 0, 0.001, 0.236, 0.117, 'ONE RIDE', wine, i ? cream : gold, 'bold serif');
    for (let j = 0; j < 4; j++) ticket.disc(0.1, 0.025 * (j - 1.5), 0.003, 0.008, ink, 7);
  }
  b.shadow(x, 0.012, z, 1.614, 0.81);
  b.light(x, 0.012, z, 1.924, 1.654);
  const sketch = b.bake(a.group, 'Two windows on a gum wrapper', false);
  a.animate(() => (sketch.visible = r.scene > ids.prize));
}
export function souvenirs(a, r) {
  peg(a, r);
  seats(a, r);
  keepsake(a, r);
}

import { detail } from './annex-closeup.js';
// An unmarked coda to three promises, over tea in the pump gallery.
import {
  T,
  at,
  box,
  cyl,
  turned,
  face,
  mesh,
  rod,
  mat,
  flat,
  pale,
  trim,
  brass,
  post,
  ring,
  textPlate,
  contact,
  painted,
  weld,
} from './annex-art.js';
import { clack } from './sound.js';
const { PI, sin, cos } = Math;
const slice = (2 * PI) / 3;
function saucer() {
  return painted(
    'promises',
    512,
    512,
    (c) => {
      const dot = (x, y, r, fill) => {
        c.beginPath();
        c.arc(x, y, r, 0, 2 * PI);
        c.fillStyle = fill;
        c.fill();
      };
      const almond = (x, y, w, h, a, fill) => {
        c.beginPath();
        c.ellipse(x, y, w, h, a, 0, 2 * PI);
        c.fillStyle = fill;
        c.fill();
      };
      c.translate(256, 256);
      dot(0, 0, 255, '#bb833c');
      dot(0, 0, 251, '#174248');
      dot(0, 0, 228, '#ecb45d');
      dot(0, 0, 224, '#ffedc2');
      for (let i = 0; i < 72; i++) {
        almond(0, 239, 6, 4, 0.56, i % 6 ? '#ddb560' : '#fff4b9');
        c.rotate(PI / 36);
      }
      for (const [i, name] of ['Fen', 'Brine', 'Sedge'].entries()) {
        c.save();
        c.rotate(-i * slice);
        const fur = ['#a96a4a', '#d9a763', '#6c8371'][i];
        // Three little cameo portraits, like the ones on the old tea service.
        dot(0, 116, 62, '#be8441');
        dot(0, 116, 57, '#1a5051');
        dot(0, 116, 52, '#ffdba4');
        c.beginPath();
        c.moveTo(-42, 148);
        c.bezierCurveTo(-26, 138, -38, 98, -12, 94);
        c.bezierCurveTo(20, 87, 13, 107, 43, 115);
        c.lineTo(39, 122);
        c.quadraticCurveTo(32, 131, 12, 131);
        c.lineTo(18, 155);
        c.quadraticCurveTo(-9, 176, -42, 148);
        c.fillStyle = fur;
        c.fill();
        dot(-14, 95, 17, fur);
        dot(-14, 95, 12, '#cf8b74');
        dot(43, 116, 5, '#48222b');
        dot(11, 111, 6, '#301b21');
        dot(13, 109, 2, '#fffed5');
        c.lineWidth = 2;
        c.strokeStyle = '#53352c';
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          c.moveTo(26, 119 + j * 3);
          c.lineTo(63, 106 + j * 11);
          c.stroke();
        }
        c.textAlign = 'center';
        c.fillStyle = '#602d24';
        c.font = 'italic 700 38px Alegreya,Georgia,serif';
        c.fillText(name, 0, 211);
        c.rotate(-slice / 2);
        for (let j = 0; j < 3; j++) {
          for (const s of [-1, 1]) almond(s * 17, 96 + j * 44, 8, 25, s * 0.815, j % 2 ? '#688354' : '#2e7157');
        }
        almond(0, 140, 2, 68, 0, '#876040');
        dot(0, 82, 19, '#824051');
        dot(-4, 75, 7, '#bd756f');
        c.restore();
      }
      dot(0, 0, 41, '#b67f31');
      dot(0, 0, 37, '#ffedc2');
      for (let j = 0; j < 6; j++) {
        almond(0, 19, 7, 13, 0, '#20615f');
        c.rotate(PI / 3);
      }
      dot(0, 0, 8, '#bb8041');
    },
    { alphaTest: 0.498, roughness: 0.312 },
  );
}
function fruit(g) {
  const plum = at(0, 0.068, 0, 0, g);
  for (const s of [-1, 1]) {
    const half = mesh(
      plum,
      new T.SphereGeometry(0.055, 14, 10),
      flat(s > 0 ? 0x932f45 : 0xa3353c, { roughness: 0.542 }),
      s * 0.012,
      0,
      0,
    );
    half.scale.set(0.89, 1.173, 1);
  }
  rod(plum, [0, 0.057, 0], [-0.014, 0.108, 0.012], 0.005, trim());
  const leaf = mesh(plum, new T.SphereGeometry(0.021, 10, 6), flat(0x4c7c39), 0.013, 0.094, 0.008);
  leaf.scale.set(2.076, 0.202, 1);
  leaf.rotation.set(0.483, 0.083, -0.237);
  rod(plum, [-0.014, 0.108, 0.012], [0.048, 0.092, 0.006], 0.002, flat(0x90aa52));
  return weld(plum);
}
function afters(r, who) {
  if (r.s.sharedPlum)
    return r.say([
      ['Three signatures', 'All debts settled, including interest.'],
      ['A violet stain', 'Four little crescents on the saucer. Somebody got two.'],
    ]);
  if (!r.s.complete)
    return r.say([
      [
        'A loose page',
        'A drawing of this room. There’s a second, smaller drawing of the very page you’re holding, and a plum on the saucer beside it.',
      ],
      ['You', 'On the real saucer there’s nothing.'],
      [who(), 'Have you checked the back?'],
      ['On the back, in Fen’s hand', 'After the flood.'],
    ]);
  r.mark('sharedPlum', [
    ['Fen', 'The first plum! Sedge promised it to me.'],
    ['Brine', 'Which, if you remember, is mine by right of wager.'],
    ['You', 'And you owe Sedge a plum.'],
    ['Brine', 'There it goes. I hope it’s enjoying the ride.'],
    ['Fen', 'I’ve spent the whole day wondering how to give you a plum.'],
    ['Brine', 'I spent the whole day wondering if I’d see you again.'],
    ['The saucer', 'For a moment neither sister moves. Then there’s a very small sound of chewing.'],
    ['Brine', 'I’ve asked Sedge to take the stone upstairs. There’s a pot in the booking hall.'],
    ['Fen', 'Right. I owe you a tree.'],
  ]);
}

export function teaTray(r, who) {
  const x = -2.321,
    z = 3.276,
    h = 0.396;
  const base = at(x, 0, z, 0, r.fixed);
  post(base, 0, 0, 0.018, h - 0.061, 0.159, trim());
  cyl(base, 0.162, 0.289, 0.049, brass(), 0, 0.015, 0, 18);
  cyl(base, 0.51, 0.483, 0.076, mat('woodtable', 0x835237), 0, h - 0.081, 0, 24);
  ring(base, 0, h - 0.031, 0, 0.501, 0.013, brass(), true);
  contact(base, 0, 0, 0, 1.482, 1.471);
  r.block(x, z, 0.922, 0.922, h);
  const tray = at(x, h, z, 0, r.live);
  turned(
    tray,
    0,
    0,
    0,
    [
      [0.268, 0],
      [0.269, 0.021],
      [0.431, 0.056],
      [0.464, 0.099],
      [0.437, 0.106],
      [0.428, 0.089],
    ],
    pale(),
  );
  ring(tray, 0, 0.102, 0, 0.451, 0.011, brass(), true);
  face(tray, 0, 0.097, 0, 0.874, 0.874, saucer()).rotation.x = -PI / 2;
  weld(tray);
  const leaf = at(x - 0.368, h + 0.121, z - 0.139, -0.744, r.live);
  box(leaf, 0.281, 0.007, 0.382, pale(), 0, 0, 0);
  for (let k = 0; k < 8; k++)
    box(leaf, 0.178 + 0.047 * cos(k * 3), 0.001, 0.004, trim(), 0, 0.007, -0.101 + 0.031 * k);
  cyl(leaf, 0.027, 0.031, 0.013, flat(0xaa3c28), 0.074, 0.007, 0.148, 12);
  weld(leaf);
  const turn = at(x, h + 0.101, z, 0, r.live);
  fruit(at(0, 0, 0.177, 0, turn));
  contact(turn, 0, 0, 0.177, 0.218, 0.181);
  const stains = at(x, h + 0.098, z, 0, r.live);
  for (const [u, v, k] of [
    [0.124, -0.284, -0.413],
    [0.068, -0.061, 1.526],
    [-0.174, 0.194, 0.835],
    [0.18, 0.188, -0.147],
  ]) {
    const print = mesh(stains, new T.RingGeometry(0.042, 0.061, 12, 1, k, 2.234), flat(0x97384a), u, 0.001, v);
    print.rotation.x = -PI / 2;
  }
  weld(stains);
  let spin = 0;
  r.animate((dt, t, reset) => {
    if (reset) spin = 0;
    tray.visible = r.s.opened;
    leaf.visible = r.s.opened && !r.s.complete;
    stains.visible = r.s.sharedPlum && spin <= 0;
    turn.visible = r.s.complete && (!r.s.sharedPlum || spin > 0);
    if (spin > 0) {
      const start = Math.ceil(spin);
      spin = Math.max(0, spin - dt * 0.816);
      if (Math.ceil(spin) !== start) clack(0.422);
    }
    const step = 3 - spin,
      fraction = Math.min(1, (step % 1) * 1.398);
    turn.rotation.y = slice * (Math.floor(step) + fraction * fraction * (3 - 2 * fraction));
    turn.position.y = h + 0.101 + 0.016 * sin(PI * fraction);
  });
  r.action(
    x,
    0.551,
    z,
    () =>
      !r.s.opened
        ? null
        : r.s.sharedPlum
          ? 'Check the saucer'
          : r.s.complete
            ? 'Pass the plum'
            : 'Read a page from the atlas',
    () => {
      if (r.p.pos.y < 0.223) {
        r.area.viewpoint = detail(r, [x + 0.669, 1.385, z + 0.168], [x + 0.071, 0.408, z + 0.032], 1.314, 1.082);
      }
      if (r.s.complete && !r.s.sharedPlum) spin = 3;
      afters(r, who);
    },
    { radius: 1.09, lip: 0.653 },
  );
}

export function planting(r) {
  const x = -1.802,
    z = 2.439;
  const g = at(x, 0, z, 0.631, r.live);
  turned(
    g,
    0,
    0,
    0,
    [
      [0.188, 0],
      [0.213, 0.039],
      [0.269, 0.314],
      [0.306, 0.322],
      [0.309, 0.391],
      [0.269, 0.396],
      [0.257, 0.344],
    ],
    mat('stucco', 0xbc7254),
  );
  cyl(g, 0.261, 0.254, 0.054, mat('mulch'), 0, 0.289, 0);
  ring(g, 0, 0.303, 0, 0.269, 0.012, brass(), true);
  const sign = at(0, 0.314, -0.125, 0, g);
  sign.rotation.z = 0.169;
  box(sign, 0.055, 0.391, 0.031, trim(), 0, 0, 0);
  box(sign, 0.504, 0.173, 0.026, pale(), 0, 0.271, 0.026);
  textPlate(sign, 0, 0.361, 0.042, 'Plum', 0.481, 0.159, 0, 'paper');
  contact(g, 0, 0, 0, 0.819, 0.761);
  weld(g);
  const pot = r.block(x, z, 0.521, 0.521, 0);
  r.animate(() => {
    g.visible = r.s.sharedPlum;
    pot.top = r.s.sharedPlum ? 0.442 : 0;
  });
  r.action(
    x,
    0.491,
    z,
    () => (r.s.sharedPlum ? 'Inspect the flowerpot' : null),
    () =>
      r.say([
        ['Two crossed-out labels', 'Fen’s tree. Brine’s tree.'],
        ['Sedge’s label', 'Plum. The first bit grows down. No digging.'],
      ]),
    { lip: 0.411 },
  );
}

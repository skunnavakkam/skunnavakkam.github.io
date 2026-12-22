// At the Red Ark the scenery is still in working order. The audience
// gets to be the orchestra, and occasionally the moon as well.
import {
  T,
  at,
  flat,
  mat,
  box,
  cyl,
  ring,
  disc,
  beam,
  egg,
  brass,
  iron,
  cedar,
  paint,
  face,
  laid,
  dice,
  plaque,
  join,
  panel,
  timber,
} from './shore-art.js';
import { stations } from './shore-currents.js';
import { roof, bench, pot, bulbs } from './shore-joinery.js';
import { view } from './shore-company.js';
import { envelope } from './shore-postcards.js';
const { PI, sin, hypot, min, max } = Math;
const h = stations[1].h;
const redwood = () => mat('siding', 0xab402e);
const teal = () => mat('stucco', 0x2e6063);
const cx = 125.027,
  cz = 12.572;
const step = h + 0.263;
const stage = () => view([124.838, h + 1.034, 16.041], [cx, h + 1.277, 11.969], 44);
const script = () => view([125.089, h + 1.108, 14.839], [125.161, h + 0.377, 14.735], 49);
const note = () => view([126.619, h + 1.382, 13.441], [126.832, h + 0.591, 13.033], 42);
function paintPort(c, w, h) {
  c.fillStyle = '#27455e';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#f2d6a5';
  const r = dice(3287);
  for (let i = 0; i < 72; i++) {
    const x = r() * w,
      y = r() * 0.7 * h;
    c.beginPath();
    c.arc(x, y, r() * 2 + 1, 0, PI * 2);
    c.fill();
  }
  const path = (d, fill) => {
    c.fillStyle = fill;
    c.fill(new Path2D(d));
  };
  path('M-23 299L91 126 244 287 333 204 454 313 824 278 920 201 1226 283V574H0Z', '#33666b');
  path('M-13 343L18 248 174 292 346 237 552 349 930 302 1061 197 1121 189 1208 267V551H-13Z', '#457c79');
  path('M-8 342Q342 299 606 348T1208 332V497H-8Z', '#609291');
  c.fillStyle = '#cfe0b5';
  for (let i = 0; i < 86; i++) c.fillRect(r() * w, h * 0.692 + r() * 211, 11 + 31 * r(), 2 + r() * 3);
}
function player(g, x, z, scale = 1) {
  const p = at(x, h, z, 0, g);
  cyl(p, 0.193, 0.229, 0.15, redwood(), 0, 0, 0);
  cyl(p, 0.159, 0.157, 0.054, brass(), 0, 0.14, 0);
  const scroll = at(0, 0.222, 0, -0.189, p);
  scroll.rotation.x = 0.282;
  box(scroll, 0.527, 0.149, 0.427, cedar(), 0, 0, 0);
  box(scroll, 0.467, 0.033, 0.401, flat(0xeace9f), 0, 0.131, 0);
  const letter = paint(
    'ark-leaf',
    647,
    548,
    (c) => {
      c.fillStyle = '#f1d69d';
      c.fillRect(0, 0, 647, 548);
      c.fillStyle = '#ac3e27';
      c.font = 'bold 64px Georgia,serif';
      c.textAlign = 'center';
      c.fillText('The Cast', 323, 91);
      c.font = 'italic bold 47px Georgia,serif';
      c.fillStyle = '#293f38';
      c.fillText('The moon', 323, 167);
      c.fillText('A wolf on the left.', 323, 224);
      c.fillText('The ship', 323, 317);
      c.fillText('A rat on the right.', 323, 375);
      c.fillText('The storm', 323, 458);
      c.fillText('All together now.', 323, 510);
    },
    0.429,
  );
  laid(scroll, 0, 0.171, 0, 0.444, 0.378, letter);
}
function moveable(a) {
  const moon = at(cx - 1.096, h, 11.901, 0, a.live);
  disc(moon, 0, 0, 0, 0.297, 0.052, flat(0xffce76, { emissive: 0xf7c767, emissiveIntensity: 0.419 }), 31);
  disc(moon, 0.113, 0.053, 0.04, 0.25, 0.026, flat(0x28485b), 27);
  egg(moon, -0.174, 0.014, 0.031, 0.031, 0.031, 0.021, iron());
  join(moon);
  const boat = at(cx - 0.33, h + 0.443, 12.167, 0, a.live);
  box(boat, 0.782, 0.164, 0.142, redwood(), 0, 0, 0);
  beam(boat, [-0.33, 0.042, 0], [-0.491, 0.211, 0], 0.123, 0.098, cedar());
  beam(boat, [0.33, 0.041, 0], [0.524, 0.186, 0], 0.123, 0.098, cedar());
  box(boat, 0.812, 0.051, 0.154, brass(), 0, 0.147, 0);
  cyl(boat, 0.011, 0.024, 0.942, timber(), 0.081, 0.041, 0);
  panel(
    boat,
    mat('sail', 0xffe1a3, { side: T.DoubleSide }),
    [-0.402, 0.299, 0],
    [0.044, 0.264, 0],
    [0.061, 0.946, 0],
    [-0.034, 0.832, 0],
  );
  panel(
    boat,
    mat('sail', 0xbf4442, { side: T.DoubleSide }),
    [0.097, 0.268, 0],
    [0.452, 0.334, 0],
    [0.167, 0.789, 0],
    [0.097, 0.875, 0],
  );
  join(boat);
  const wave = at(cx, h + 0.19, 12.283, 0, a.live);
  for (let j = 0; j < 16; j++) {
    const q = at((j - 7.5) * 0.24, 0, 0, 0, wave);
    egg(q, 0, 0.124, 0, 0.163, 0.193, 0.012, flat(j % 2 ? 0x255f6a : 0x297880));
    egg(q, -0.031, 0.294, 0.016, 0.082, 0.043, 0.008, flat(0xc6ddbf));
  }
  join(wave);
  const drawer = at(126.832, h + 0.561, 12.687, 0, a.live);
  box(drawer, 0.553, 0.084, 0.453, cedar(), 0, 0, 0);
  envelope(drawer, 0, 0, 0.09, 0, 0.448, 0.113);
  join(drawer);
  const ropes = [];
  for (const s of [-1, 1]) {
    const q = at(cx + 2.143 * s, h, 11.934, 0, a.live);
    for (let j = 0; j < 10; j++) {
      const u = -j * 0.208 * s;
      cyl(q, 0.137, 0.137, 1.968, mat('sail', j % 2 ? 0x9c392d : 0xbd4528), u, 0.361, 0.006 * (j % 2), 7);
      cyl(q, 0.143, 0.143, 0.061, brass(), u, 0.337, 0.006 * (j % 2), 7);
    }
    join(q);
    ropes.push(q);
  }
  a.on((dt, t, reset) => {
    if (!reset && hypot(a.x - cx, a.z - cz) > 23) return;
    const v = a.s.scene,
      k = reset ? 1 : min(1, dt * 3.229);
    for (const c of ropes) c.scale.x += ((v ? 0.161 : 1) - c.scale.x) * k;
    moon.position.y += (h + (v >= 2 ? 1.792 : 0.251) - moon.position.y) * k;
    moon.visible = v >= 2;
    boat.position.x += (cx + (v >= 3 ? 0.721 : -1.727) - boat.position.x) * k;
    boat.visible = v >= 3;
    boat.rotation.z = 0.176 * sin(t * 2.75);
    wave.position.x = cx + 0.114 * sin(t * 2.55);
    wave.position.y += (h + 0.034 + (v >= 4 ? 0.391 : 0.111) + 0.041 * sin(t * 4.171) - wave.position.y) * k;
    drawer.position.z += (12.687 + (v >= 4 ? 0.371 : 0) - drawer.position.z) * k;
    drawer.visible = v >= 4;
  });
}
function takePart(a) {
  const scriptX = 125.161,
    scriptZ = 14.726;
  player(a.fixed, scriptX, scriptZ);
  a.pillar(scriptX, scriptZ, 0.236, h + 0.373, h);
  a.action(
    scriptX,
    h + 0.357,
    scriptZ,
    () => (a.s.mail ? 'Read the cast list' : ''),
    () => {
      const { s } = a;
      if (!s.mail) return;
      s.scene = max(1, s.scene);
      a.save();
      a.say([
        [
          'Red Ark',
          '“The sea on its best behaviour. A play for four paws in the smallest company on the bay.”',
          script,
        ],
        [
          'The cast',
          '“The wolf calls up the moon from the gold star on the left. A squeak from the right, and the ship goes by.”',
          stage,
        ],
        ['The cast', '“And when all is lost, a roar like thunder from the very middle of the sea.”', stage],
        ['The prompter', 'A blue envelope pokes out of a slit under the right curtain.'],
      ]);
    },
    { radius: 0.923, free: true },
  );
  const marks = [cx - 1.117, cx + 1.117, cx];
  for (const [i, x] of marks.entries()) {
    const z = 13.211;
    const base = at(x, step + 0.008, z, 0, a.fixed);
    cyl(base, 0.318, 0.326, 0.019, teal(), 0, 0, 0, 18);
    ring(base, 0, 0.016, 0, 0.289, 0.014, brass(), true);
    for (let j = 0; j < 3; j++) {
      const s = at(0, 0.021, 0, (PI * j) / 3, base);
      box(s, 0.127, 0.009, 0.384, flat(i === 0 ? 0xf3d197 : i === 1 ? 0xffe7c4 : 0xe07d4b), 0, 0, 0);
    }
    const activate = () => {
      const { s } = a;
      if (!s.scene || s.scene >= 4) return;
      const role = i === 1 ? 'rat' : 'cat';
      if (i !== s.scene - 1 || role !== a.p.form) {
        const sound =
          a.p.form === 'rat'
            ? 'A small echo comes back from the flats.'
            : 'A voice in the wings answers yours very faintly.';
        a.toast('Red Ark', sound, 1.941);
        return;
      }
      s.scene++;
      a.save();
      const line = [
        'At the sound of a howl a large yellow moon comes up with a jerk and sticks there, apparently very pleased with itself.',
        'A wooden boat sets off from the wings, one squeak ahead of schedule.',
        'The sea rises, the audience holds its breath, and the prompter’s letterbox opens.',
      ][i];
      a.say([['Red Ark', line, stage]]);
    };
    a.signal(x, step + 0.161, z, activate, {
      label: () => (a.s.scene && a.s.scene < 4 ? 'A call' : ''),
      radius: 0.376,
      free: true,
      below: 0.358,
      above: 0.308,
    });
    a.action(
      x,
      step + 0.161,
      z,
      () => (a.s.scene && a.s.scene < 4 ? 'Read the star' : ''),
      () => {
        const role = [
          '“The wolf. A splendid howl, please.”',
          '“A rat. Squeak once from the hold.”',
          '“Thunder. As loud as a whole theatre full of cats.”',
        ][i];
        a.say([['Red Ark', role, stage]]);
      },
      { radius: 0.433, free: true },
    );
  }
  a.action(
    126.857,
    h + 0.674,
    13.177,
    () => (a.s.mail ? (a.s.scene === 4 ? 'Look in the drawer' : 'Try the drawer') : ''),
    () => {
      if (a.s.scene < 4)
        return a.say([['A brass latch', '“Uncollected letters at the end of the performance.”', stage]]);
      a.stamp(0, note);
    },
    { radius: 0.749, free: true },
  );
}
export function ark(a) {
  const g = at(cx, h, cz, 0, a.fixed);
  box(g, 4.776, 0.247, 2.549, cedar(), 0, 0, 0);
  box(g, 4.827, 0.044, 2.547, mat('deck', 0x997858), 0, 0.219, 0);
  a.block(cx, cz, 4.794, 2.558, step, h, 'deck');
  box(g, 4.77, 2.617, 0.124, teal(), 0, 0.179, -0.812);
  face(g, 0, 1.27, -0.721, 4.501, 2.071, paint('ark', 1208, 497, paintPort, 0.377));
  a.block(cx, 11.76, 4.791, 0.171, h + 2.649, h);
  for (const s of [-1, 1]) {
    const u = s * 2.239;
    box(g, 0.176, 2.628, 1.061, redwood(), u, 0.177, -0.116);
    box(g, 0.277, 0.761, 1.158, teal(), u, 0.239, -0.147);
    for (const v of [0.996, 2.308, 2.551]) box(g, 0.292, 0.064, 1.141, brass(), u, v, -0.107);
    a.block(cx + u, cz - 0.148, 0.281, 1.149, h + 2.679, step);
  }
  box(g, 4.752, 0.369, 1.155, redwood(), 0, 2.277, -0.099);
  plaque(g, 0, 2.444, 0.489, 2.463, 0.329, 'T H E    R E D    A R K', 0, '#8e3c29');
  for (let i = 0; i < 15; i++)
    egg(g, (i - 7) * 0.296, 2.248, 0.447, 0.218, 0.14, 0.093, mat('sail', i % 2 ? 0x963622 : 0xb94e2c));
  roof(a.fixed, cx, h + 2.66, cz - 0.169, 4.894, 1.822, 0.697, 0x325964);
  for (const x of [123.433, 126.749]) bench(a, x, h, 16.444, PI);
  for (const x of [122.978, 127.196]) {
    pot(a.fixed, x, h, 14.422, 0.612, 'marigold');
    a.lamp(x, h + 1.443, 13.178, 0xffcf77, 0.644, 2.232);
  }
  box(g, 0.661, 0.264, 0.373, teal(), 1.796, 0.254, 0.16);
  box(g, 0.706, 0.096, 0.459, cedar(), 1.795, 0.519, 0.116);
  plaque(g, 1.793, 0.385, 0.353, 0.519, 0.18, 'POST');
  for (const [i, x] of [120.293, 128.149].entries()) {
    const pole = at(x, h, 16.677, 0, a.fixed);
    cyl(pole, 0.041, 0.058, 2.643, iron(), 0, 0, 0);
    egg(pole, 0, 2.703, 0, 0.071, 0.071, 0.071, brass());
    a.pillar(x, 16.677, 0.061, h + 2.773, h);
    bulbs(a.fixed, [x, h + 2.602, 16.677], [cx + (i ? 2.14 : -2.14), h + 2.502, 12.693], 0.333, 11);
  }
  moveable(a);
  takePart(a);
}

// Walk an actual turn around the capstan. A rat can cross the silk. A
// cat can pull on the rope. Each stop is a real pawl, so changing form,
// leaving for another case, or reloading won't unwind a finished length.
import { THREE as T, flat, cyl, box, mat } from './engine.js';
import { clack, chime } from './sound.js';
import { at, mesh } from './details.js';
import { loop } from './events/stage.js';
import { site, field } from './chapters.js';
import { fieldView, releaseModel } from './field-view.js';

const { PI, sin, cos, hypot, atan2, abs } = Math,
  quarter = PI / 2;
const signs = ['north', 'east', 'south', 'west'];
const word = (k) => (k === 'c' ? 'cat' : 'rat');
const bands = (r) => ['ccccrrrccrrc', 'cccrrcccrrcc', 'ccccrrccrrrc', 'cccrrrcccrrc'][r.data.seed % 4];
const count = (r) => Math.max(0, Math.min(12, Number.isInteger(r.w.turn) ? r.w.turn : 0));
function makeDrum(g, q) {
  const stand = at(q.x, q.y, q.z, 0, g);
  const iron = flat(0x223738, { roughness: 0.66, metalness: 0.28 }),
    brass = flat(0xe8a340, { roughness: 0.42, metalness: 0.48 }),
    cedar = mat('cedar', 0x97532d),
    cord = mat('cane', 0xf4d389);
  const drum = at(0, 0, 0, 0, stand);
  for (const h of [0.09, 0.31]) {
    cyl(drum, 0.313, 0.315, 0.029, cedar, 0, h, 0, 24);
    loop(drum, 0.309, 0.012, brass, 0, h + 0.02, 0);
    for (let j = 0; j < 6; j++) {
      const g = at(0, h + 0.026, 0, (j * PI) / 3, drum);
      box(g, 0.061, 0.026, 0.291, iron, 0, 0, 0.231);
      cyl(g, 0.016, 0.017, 0.011, brass, 0, 0.026, 0.33, 8);
    }
  }
  cyl(drum, 0.213, 0.23, 0.277, cedar, 0, 0.095, 0, 18);
  for (let i = 0; i < 7; i++) loop(drum, 0.231 - i * 0.003, 0.017, cord, 0, 0.132 + 0.026 * i, 0);
  cyl(drum, 0.133, 0.152, 0.059, brass, 0, 0.344, 0, 18);
  for (let n = 0; n < 6; n++)
    cyl(drum, 0.011, 0.014, 0.011, iron, 0.088 * cos((n * PI) / 3), 0.405, 0.088 * sin((n * PI) / 3));
  const material = new T.MeshStandardMaterial({
    map: null,
    transparent: true,
    depthWrite: false,
    roughness: 0.77,
    emissive: 0xffffff,
    emissiveIntensity: 0.19,
  });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const c = canvas.getContext('2d');
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  material.map = material.emissiveMap = texture;
  const rug = mesh(stand, new T.PlaneGeometry(3.46, 3.46), material, 0, 0.0015, 0);
  rug.castShadow = false;
  rug.rotation.x = -PI / 2;
  const flash = flat(0xffe5a0, { emissive: 0xf8a543, emissiveIntensity: 0.58 });
  const pointer = at(0, 0, 0, 0, stand);
  cyl(pointer, 0.043, 0.054, 0.031, flash, 0, 0.014, -0.764, 8);
  const circle = (x, y, r, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * PI);
    c.fill();
  };
  const sweep = (a, b, r, width, col) => {
    c.beginPath();
    c.strokeStyle = col;
    c.lineWidth = width;
    c.arc(0, 0, r, a * quarter - quarter, b * quarter - quarter);
    c.stroke();
  };
  const arrow = (x, y, w, h, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(x - w, y - h);
    c.lineTo(x, y);
    c.lineTo(x - w, y + h);
    c.lineTo(x - w * 0.35, y + h);
    c.lineTo(x + w * 0.78, y);
    c.lineTo(x - w * 0.35, y - h);
    c.closePath();
    c.fill();
  };
  const paw = (kind) => {
    c.save();
    c.rotate(0.75);
    c.translate(0, -253);
    c.rotate(PI / 2);
    c.scale(0.89, 0.89);
    const fill = '#fff2c5';
    if (kind === 'c') {
      circle(0, 6, 26, fill);
      circle(-18, 18, 17, fill);
      circle(18, 18, 17, fill);
      for (let i = 0; i < 4; i++) {
        const a = (i - 1.5) * 0.63;
        circle(43 * sin(a), -44 * cos(a), 10.7, fill);
      }
    } else {
      c.fillStyle = fill;
      c.beginPath();
      c.ellipse(0, 15, 19, 23, 0, 0, PI * 2);
      c.fill();
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * 0.475;
        c.save();
        c.rotate(a);
        c.beginPath();
        c.ellipse(0, -24, 3.8, i === 0 ? 17 : 23, 0, 0, PI * 2);
        c.fill();
        c.restore();
      }
    }
    c.restore();
  };
  function draw(r) {
    const n = count(r),
      k = n % 4,
      code = bands(r);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 768, 768);
    c.translate(384, 384);
    sweep(0, 4, 256, 173, '#172f32');
    sweep(0, 4, 337, 5, '#b68950');
    sweep(0, 4, 172, 4, '#d2a15a');
    for (let j = 0; j < 4; j++) {
      c.save();
      c.rotate(quarter * j);
      const glyph = code[n - k + j],
        finished = j < k || n === 12;
      sweep(0.019, 0.981, 254, 129, finished ? '#305653' : glyph === 'c' ? '#973e21' : '#135578');
      c.globalAlpha = finished ? 0.48 : 1;
      sweep(0.024, 0.976, 321, 4, '#ebc790');
      sweep(0.024, 0.976, 189, 4, '#ebc790');
      if (!finished) paw(glyph);
      else {
        c.save();
        c.rotate(PI / 4);
        circle(0, -248, 15, '#e8cc9c');
        c.restore();
      }
      for (const a of [0.224, 1.207]) {
        c.save();
        c.rotate(a);
        c.translate(0, -250);
        arrow(0, 0, 18, 25, '#f8d38f');
        c.restore();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#f8dc96';
      c.fillRect(-3, -334, 6, 161);
      circle(0, -148, 24, j === k ? '#fbe499' : '#412627');
      c.fillStyle = j === k ? '#412627' : '#e1bf86';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 29px Georgia';
      c.fillText('NESW'[j], 0, -147);
      c.restore();
    }
    for (let j = 0; j < 3; j++) {
      circle((j - 1) * 32, 98, 11, '#3c1d16');
      circle((j - 1) * 32, 98, 7.5, j < Math.floor(n / 4) ? '#ffc35a' : '#f3e8ba');
    }
    // Chipped paint and concentric wear, cut into the enamel.
    c.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 159; i++) {
      const k = i / 158;
      const a = (i * 0.1385) % 4;
      sweep(
        a,
        a + 0.374 + 2.51 * Math.abs(sin(i * 5)),
        174 + 163 * k,
        i % 7 ? 0.91 : 1.8,
        i % 4 ? '#7536273a' : '#ffedbf28',
      );
    }
    for (let i = 0; i < 12; i++) {
      c.rotate(PI / 6);
      for (const y of [180, 331]) {
        circle(0, y, 4.95, '#392928');
        circle(-0.55, y - 1, 3.291, '#d1a462');
      }
    }
    c.globalCompositeOperation = 'source-over';
    texture.needsUpdate = true;
    pointer.rotation.y = -k * quarter;
  }
  return {
    draw,
    tick(n, dt) {
      drum.rotation.y = T.MathUtils.damp(drum.rotation.y, -n * quarter, 8, dt);
    },
    remove() {
      releaseModel(stand);
      material.dispose();
      texture.dispose();
    },
  };
}
export function windlass() {
  let table,
    view,
    holding = false,
    pulled = false;
  const rule =
    'Walk clockwise from the brass stud. A cat can pull the broad red rope. Only a rat can cross the blue silk without tearing it. At every quarter the pawl clicks and you can change paws. Three turns bring it down.';
  const model = site(
    'reel',
    'Wind in the kite above Aumann',
    'Read the drum',
    null,
    'On the kite’s tail a lock of hair and a house key.',
    null,
    { radius: 2.04, height: 0.279, mark: 'furled' },
  );
  const latch = (r, v) => {
    r.w.turn = v;
    holding = pulled = false;
    table.draw(r);
    r.ctx.save();
  };
  const stop = () => {
    table?.remove();
    table = null;
    view?.clear();
    view = null;
  };
  return {
    ...field(model),
    problem: {
      winch: { bands, count },
      begin(r) {
        const q = r.sites[0].point;
        view = fieldView(q, 3.75, 3.75, 0.442);
        table = makeDrum(r.ctx.group, q);
        table.draw(r);
        holding = pulled = false;
      },
      stop,
      frame: (r) => view?.get(r.p),
      notes: (r) => [
        rule,
        'The stop is at ' + signs[count(r) % 4] + '. ' + Math.floor(count(r) / 4) + ' of three turns wound.',
      ],
      update(r, dt) {
        const q = r.sites[0].point,
          p = r.p.pos;
        const x = p.x - q.x,
          z = p.z - q.z,
          d = hypot(x, z);
        const n = count(r);
        const a = atan2(x, -z) - quarter * n,
          angle = atan2(sin(a), cos(a));
        const winding = holding ? Math.min(1, Math.max(0, angle / quarter)) : 0;
        table.tick(n + winding, dt);
        if (n === 12 || r.p.busy) return;
        const live = d >= 0.734 && d <= 1.596 && abs(q.y - p.y) < 0.089 && r.p.onGround;
        if (!live || angle < -0.49 || angle > quarter + 0.34) {
          holding = pulled = false;
          return;
        }
        if (abs(angle) < 0.282) {
          holding = r.p.form === word(bands(r)[n]);
          pulled = false;
          return;
        }
        if (!holding || angle < 0.31) return;
        if (r.p.form !== word(bands(r)[n])) {
          holding = pulled = false;
          return;
        }
        if (angle > 0.454 && angle < 1.143) pulled = true;
        if (angle > quarter - 0.173 && pulled) {
          latch(r, n + 1);
          clack(0.816);
          if (n % 4 === 3) chime(n === 11 ? 3 : n === 7 ? 2 : 0, true);
        }
      },
      prompt(r) {
        const n = count(r);
        if (n === 12) return 'Untie the kite';
        return holding ? 'Feel the tension' : 'Read the drum';
      },
      use(r, s) {
        if (count(r) === 12)
          return r.say(
            [
              [
                'The drum',
                'The last loop settles on the peg. A house key falls out of the tail, tied to a little twist of white hair.',
              ],
              ['You', 'This is a very long way to go to get something into a locked building.'],
            ],
            () => r.done(s.i),
          );
        const size = word(bands(r)[count(r)]);
        const u = signs[count(r) % 4];
        r.say([
          ['On the drum', rule],
          [
            'You',
            holding
              ? 'I can feel the pull on the line.'
              : 'The stop is at ' + u + '. The next stretch has the print of a ' + size + '.',
          ],
        ]);
      },
    },
  };
}

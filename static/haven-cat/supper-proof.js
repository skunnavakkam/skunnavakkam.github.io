// Watch actual front and rear feet above two neighbouring napkins. The
// contact flags follow the animal in real time, even in the middle of a turn.
import { THREE as T, canvasTex, flat, cyl, model, floors } from './engine.js';
import { site, field } from './chapters.js';
import { chime, sfx } from './sound.js';
import { at, turned, mesh } from './details.js';
import { fieldView, releaseModel } from './field-view.js';

const cloths = new Map();
function runner(base) {
  if (cloths.has(base)) return cloths.get(base);
  const map = canvasTex(
    256,
    256,
    (c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = '#f8e4c1';
      c.lineWidth = 7;
      c.strokeRect(9, 9, 238, 238);
      c.globalAlpha = 0.4;
      c.lineWidth = 2;
      c.strokeRect(20, 20, 216, 216);
      c.globalAlpha = 0.079;
      c.fillStyle = '#fff';
      for (let i = 0; i < 256; i += 4) {
        c.fillRect(i, 0, 2, 256);
        c.fillRect(0, i, 256, 2);
      }
      c.globalAlpha = 0.69;
      c.lineWidth = 2;
      for (let a = 0; a < 8; a++) {
        c.save();
        c.translate(128, 128);
        c.rotate((a * Math.PI) / 4);
        c.beginPath();
        c.ellipse(0, -37, 11, 26, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
    },
    'wool',
  );
  const mat = flat(0xffffff, { map });
  cloths.set(base, mat);
  return mat;
}
function dishes(g, x, colour, green) {
  const mat = flat(0xfdf7e4, { roughness: 0.26 });
  const gold = flat(0xcd9e4a, { metalness: 0.46 });
  const cloth = mesh(g, new T.PlaneGeometry(0.304, 0.346), runner(colour), x, 0.006, 0);
  cloth.rotation.x = -Math.PI / 2;
  const bowl = at(x, 0.004, -0.312, 0, g);
  turned(
    bowl,
    0,
    0,
    0,
    [
      [0.086, 0],
      [0.089, 0.012],
      [0.136, 0.063],
      [0.13, 0.067],
      [0.082, 0.022],
      [0, 0.022],
    ],
    mat,
    32,
  );
  for (const y of [0.051, 0.058])
    turned(
      bowl,
      0,
      y,
      0,
      [
        [0.124 + (y - 0.051), 0],
        [0.127 + (y - 0.051), 0.003],
      ],
      gold,
      32,
    );
  if (green) {
    cyl(bowl, 0.107, 0.08, 0.027, flat(0xe6d5b7, { roughness: 0.12 }), 0, 0.022, 0, 32);
  } else {
    const cheese = model('cheese', 0.074);
    cheese.traverse((o) => {
      if (o.geometry) o.geometry = o.geometry.clone();
    });
    bowl.add(cheese);
    cheese.position.y = 0.021;
  }
  const frame = at(x, 0.007, 0.202, 0, g);
  cyl(frame, 0.039, 0.044, 0.009, gold, 0, 0, 0, 16);
  const light = cyl(frame, 0.029, 0.029, 0.012, mat, 0, 0.004, 0, 16);
  const on = flat(0xffd065, { emissive: 0xffb24a, emissiveIntensity: 0.98 });
  return (v) => (light.material = v ? on : mat);
}

export function placesAtSupper({ at: spot, title, rule, note, success, mark }) {
  let g,
    view,
    lamps,
    pressed = 0;
  function bits(r) {
    const { pos, yaw, form } = r.p;
    if (Math.abs(pos.y - g.position.y) > 0.14 || !r.p.onGround) return 0;
    const dx = pos.x - g.position.x,
      dz = pos.z - g.position.z;
    let b = 0;
    for (const paw of [-1, 1]) {
      const l = paw * (form === 'cat' ? 0.149 : 0.053);
      const x = dx + l * Math.sin(yaw),
        z = dz + l * Math.cos(yaw);
      if (Math.abs(z) < 0.18 && Math.abs(x) < 0.347 && Math.abs(x) > 0.087) b |= x < 0 ? 1 : 2;
    }
    return b;
  }
  const problem = {
    dinner: true,
    begin(r) {
      const p = r.sites[0].point;
      const floor = Math.max(
        ...floors.filter((f) => f.x1 < p.x && f.x2 > p.x && f.z1 < p.z && f.z2 > p.z).map((f) => f.y),
        0,
      );
      g = at(p.x, floor + 0.002, p.z, 0, r.ctx.group);
      lamps = [dishes(g, -0.177, '#843128'), dishes(g, 0.177, '#166358', true)];
      pressed = 0;
      view = fieldView(p, 1.24, 1.22);
    },
    update(r) {
      const b = bits(r);
      if (b !== pressed) {
        if (b & ~pressed) chime(b === 1 ? 1 : 3);
        pressed = b;
      }
      lamps[0](!!(b & 1));
      lamps[1](!!(b & 2));
    },
    stop() {
      view?.clear();
      view = null;
      if (g) {
        releaseModel(g);
        g = null;
      }
    },
    frame: (r) => view?.get(r.p),
    notes: () => [rule],
    prompt: () => (pressed === 3 ? 'Call both places' : pressed ? 'One place · Ring' : 'Read the place cards'),
    use(r) {
      const b = bits(r);
      if (b === 3) {
        if (mark) r.d[mark] = true;
        sfx.ok();
        r.say(success, () => r.done(0));
      } else if (b === 0) r.say(rule, null, 'The place cards');
      else r.say('One bell. The other place is empty.');
    },
  };
  return { ...field(site(spot, title, 'Read the place cards', null, note, null, { radius: 0.873 })), problem };
}

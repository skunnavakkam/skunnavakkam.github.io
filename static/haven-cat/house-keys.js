// Kit's samples hang in an old, repeatedly mended cabinet in the flat.
// The selected hook and his little grease-pencil tags stay in the world
// when the camera moves in. No separate drawing of the answers.
import { T, box, at, mesh, mat, flat, rod, badge, placard, sans, serif } from './street-craft.js';
import { flatFloor, blockX } from './street-chart.js';
import { cuts, lock, shared, description, visited } from './key-cuts.js';
import { dialog } from './hud.js';
import { work } from './chapters.js';
import { mount, gridShift, shot } from './workbench.js';
import { chime, clack, sfx } from './sound.js';

const X = 16.83,
  Y = flatFloor + 1.944,
  Z = 4.919;
const pitch = 0.39;
const u = (i) => ((i % 4) - 1.5) * pitch;
const v = (i) => (1.5 - Math.floor(i / 4)) * pitch - 0.055;
const FRONT = 0.17;
const point = (i) => i.toString(16);
function labelMaterial(width, height, fn) {
  const paper = placard(width, height, fn);
  paper.emissiveMap = paper.map;
  paper.emissive.setHex(0xffffff);
  paper.emissiveIntensity = 0.354;
  return paper;
}
export function pegboard(b) {
  const wall = at(X, Y, Z, Math.PI / 2, b.fixed);
  const wood = mat('cedar', 0x744632),
    lip = mat('oak', 0xe2b471),
    dark = flat(0x181d20),
    brass = flat(0xffbf4d, { metalness: 0.32, roughness: 0.412, emissive: 0x734005, emissiveIntensity: 0.62 }),
    steel = flat(0xc9e9fc, { metalness: 0.281, roughness: 0.348, emissive: 0x69889e, emissiveIntensity: 0.54 }),
    screw = flat(0xe2a765, { metalness: 0.32, roughness: 0.612 });
  box(wall, 1.819, 1.855, 0.103, wood, 0, -0.925, 0);
  box(wall, 1.705, 1.745, 0.044, mat('linen', 0x30514d), 0, -0.877, 0.062);
  for (const k of [-1, 1]) {
    box(wall, 1.843, 0.055, 0.201, wood, 0, 0.898 * k - 0.023, 0.017);
    box(wall, 0.035, 1.754, 0.042, lip, 0.851 * k, -0.875, 0.085);
    box(wall, 1.723, 0.017, 0.043, screw, 0, 0.861 * k - 0.0085, 0.085);
    box(wall, 0.137, 0.059, 0.031, screw, 0.819 * k, -0.929, 0.061);
    for (const l of [-1, 1])
      rod(wall, [k * 0.853, l * 0.894, 0.114], [k * 0.853, l * 0.894, 0.127], 0.018, dark, 9);
  }
  b.hit(X - 0.064, Z - 0.922, X + 0.193, Z + 0.922, Y + 0.938, Y - 0.928);
  // All sixteen shadows and the pen lines are one worn felt lining.
  badge(
    wall,
    0,
    0,
    0.087,
    1.652,
    1.689,
    placard(940, 960, (g, w, h) => {
      g.fillStyle = '#294340';
      g.fillRect(0, 0, w, h);
      g.lineWidth = 2;
      g.strokeStyle = '#bd975b';
      g.strokeRect(13, 12, w - 26, h - 24);
      for (let j = 0; j < 1200; j++) {
        const x = (j * 371.36) % w,
          y = (j * 48.19) % h;
        g.fillStyle = j % 2 ? '#111c1b23' : '#c0e19413';
        g.fillRect(x, y, 1.5, 4);
      }
      for (let i = 0; i < 16; i++) {
        const x = w * 0.5 + (u(i) * w) / 1.652,
          y = h * 0.5 - (v(i) * h) / 1.689;
        g.fillStyle = i % 2 ? '#0618191a' : '#3c777511';
        g.fillRect(x - 106, y - 106, 212, 211);
        g.strokeStyle = '#ffe8aa42';
        g.strokeRect(x - 106, y - 106, 212, 211);
        const grad = g.createRadialGradient(x - 6, y + 6, 7, x - 6, y + 6, 101);
        grad.addColorStop(0, '#061618a1');
        grad.addColorStop(1, '#041e2000');
        g.fillStyle = grad;
        g.fillRect(x - 106, y - 101, 205, 211);
      }
    }),
  );
  badge(
    wall,
    0,
    0.778,
    0.092,
    1.138,
    0.089,
    labelMaterial(900, 76, (g, w, h) => {
      g.fillStyle = '#f7da97';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#674b26';
      g.lineWidth = 3;
      g.strokeRect(6, 6, w - 12, h - 12);
      sans(g, 'A L D E R   &   A L D E R     •     S A M P L E S', w * 0.5, h * 0.514, 39, w - 66, '#462b1d');
    }),
  );
  const scores = at(X, Y, Z, Math.PI / 2, b.group);
  scores.visible = false;
  const tickets = Array.from({ length: 5 }, (_, i) =>
    labelMaterial(126, 148, (g, w, h) => {
      g.fillStyle = i === 4 ? '#ffca5e' : '#ffedbe';
      g.fillRect(0, 0, w, h);
      g.lineWidth = 5;
      g.strokeStyle = '#a36b45';
      g.strokeRect(7, 7, w - 14, h - 14);
      serif(g, String(i), w * 0.5, h * 0.548, 116, w - 17, '#562721');
      g.fillStyle = '#b1813c';
      g.beginPath();
      g.arc(w * 0.5, 17, 6, 0, 2 * Math.PI);
      g.fill();
    }),
  );
  const marks = [];
  for (const [i, n] of cuts.entries()) {
    const x = u(i),
      y = v(i);
    // The cast bow sits on a steel pin, with the cutting facing right.
    const key = at(x - 0.031, y + 0.078, 0.155, 0, wall);
    rod(key, [0, 0.035, -0.081], [0, 0.035, 0.022], 0.011, screw, 12);
    rod(key, [0, 0.035, 0.019], [0, 0.035, 0.028], 0.016, lip, 9);
    const metal = n & 1 ? steel : brass;
    const length = n & 4 ? 0.215 : 0.154;
    const loop = new T.TorusGeometry(n & 2 ? 0.069 : 0.056, 0.014, 9, n & 2 ? 4 : 30);
    mesh(key, loop, metal);
    box(key, 0.028, length - 0.048, 0.027, metal, 0, -length, 0);
    for (const offset of [0.065, 0.081]) box(key, 0.046, 0.012, 0.038, metal, 0, -offset, 0);
    const teeth = n & 8 ? 2 : 1;
    for (let j = 0; j < teeth; j++) {
      box(key, 0.068, 0.022, 0.026, metal, 0.036, -length + 0.006 + j * 0.037, 0);
      box(key, 0.019, 0.029, 0.031, metal, 0.061, -length + 0.002 + j * 0.037, 0);
    }
    const tag = badge(scores, x + 0.115, y + 0.093, 0.128, 0.093, 0.107, tickets[0]);
    tag.rotation.z = 0.058 * Math.sin(i + 3.53);
    marks.push(tag);
  }
  const pointer = at(0, 0, 0.136, 0, scores);
  const trim = new T.MeshBasicMaterial({ color: 0xffda85 });
  for (const h of [-1, 1])
    for (const k of [-1, 1]) {
      box(pointer, 0.076, 0.012, 0.006, trim, h * 0.148, k * 0.184 - 0.006, 0);
      box(pointer, 0.012, 0.064, 0.006, trim, h * 0.18, k * 0.152 - 0.032, 0);
    }
  b.keyRack = {
    show(i, history, target) {
      scores.visible = true;
      pointer.position.set(u(i), v(i), 0.151);
      for (let j = 0; j < 16; j++) {
        marks[j].visible = history.includes(j);
        if (marks[j].visible) marks[j].material = tickets[shared(cuts[j], target)];
      }
    },
    ring(t) {
      pointer.scale.setScalar(1 + 0.062 * Math.sin(Math.min(1, t) * Math.PI));
    },
    end() {
      scores.visible = false;
      pointer.scale.setScalar(1);
    },
  };
}

function watch(r, s) {
  const rack = r.city.b.keyRack,
    tried = visited(r.w),
    target = lock(r);
  const slot = tried.at(-1) ?? 0;
  const model = {
    current: slot,
    wait: 0,
    count: 0,
    bells: 0,
    locked: false,
    frame: (aspect) => shot(blockX + X + FRONT, Y, Z, 2.015, 1.862, 1.928, aspect),
    pick(ray) {
      // In the close view the cabinet's local right points north.
      const t = (blockX + X + FRONT - ray.origin.x) / ray.direction.x;
      if (t < 0) return -1;
      const x = Math.floor(2 + (Z - ray.origin.z - ray.direction.z * t) / pitch);
      const y = Math.floor(2 + (Y - 0.055 - ray.origin.y - ray.direction.y * t) / pitch);
      return x >= 0 && x < 4 && y >= 0 && y < 4 ? x + 4 * y : -1;
    },
    caption() {
      const answered = tried.includes(this.current);
      const replies = shared(cuts[this.current], target);
      const line = this.locked
        ? this.bells
          ? '♢  '.repeat(this.bells).trim()
          : '…'
        : answered
          ? replies === 0
            ? '“No.”'
            : replies === 1
              ? 'One ring'
              : replies + ' rings'
          : '';
      return [
        description(cuts[this.current]),
        line,
        this.locked ? 'Listening…' : answered ? 'Ask again' : 'Point to this key',
      ];
    },
    shift(x, z) {
      return gridShift(this.current, x, z, 4, 4);
    },
    draw() {
      rack.show(this.current, tried, target);
    },
    use() {
      clack(0.91);
      this.wait = 0.156;
      this.locked = true;
      this.bells = 0;
      this.count = shared(cuts[this.current], target);
    },
    update(dt, device) {
      if (!this.locked) return;
      this.wait -= dt;
      rack.ring(1 - this.wait / 0.29);
      if (this.wait > 0) return;
      if (this.bells < this.count) {
        chime(1, false);
        this.bells++;
        this.wait = 0.305;
        return;
      }
      if (!this.bells) sfx.cylinder(1);
      this.locked = false;
      if (!tried.includes(this.current)) tried.push(this.current);
      r.w.tried = tried.map(point).join('');
      this.draw();
      if (this.count !== 4) return r.save();
      r.d.foundHook = this.current;
      r.d.rings = tried.length;
      device.clear();
      r.say(
        [
          ['The bell', 'Four clear notes.'],
          [
            'You',
            tried.length === 1
              ? 'I’d like credit for my method, which consisted of starting at this end.'
              : tried.length < 6
                ? 'I think I could get that down to one fewer question.'
                : 'You might have stopped me going through quite so many.',
          ],
          ['Your voice', tried.length > 5 ? 'I can’t.' : 'No.'],
          ['The bell', 'She slips the handle over her wrist like a bracelet.'],
        ],
        () => r.done(s.i),
      );
    },
    stop() {
      rack.end();
    },
  };
  return mount(r, model);
}
export function cutKeys(cast) {
  let viewer;
  return work(
    'Find the key she means on Kit’s wall',
    'keys',
    'glimmer',
    {
      keys: { cuts, shared },
      label: 'Study the hanging keys',
      note: (r) =>
        'She rang four times for the ' +
        description(cuts[r.d.foundHook] || 0)
          .replaceAll(' · ', ', ')
          .toLowerCase() +
        ' key.',
      use(r, s) {
        viewer = watch(r, s);
      },
      frame() {
        return viewer?.frame;
      },
      stop() {
        viewer?.clear();
        viewer = null;
      },
    },
    { radius: 1.227, cast, gleam: [0, 1.167, -0.572] },
  );
}
// An old biscuit tin. The loose page in the lid is a scrap of the sixth
// volume. The flap pivots round the same wire that holds it to the box.
export function letterTin(b, ctx) {
  const metal = flat(0x436e64, { metalness: 0.39, roughness: 0.56 }),
    gold = flat(0xf7c07d, { metalness: 0.32, roughness: 0.54 }),
    inner = flat(0x31413c),
    paper = flat(0xffedd0),
    burgundy = mat('linen', 0x883c31);
  const x = 19.224,
    z = 3.417,
    y = flatFloor + 0.007;
  const base = at(x, y, z, 0, b.fixed);
  b.spot(x, flatFloor, z, 0.737, 0.592);
  b.hit(x - 0.237, z - 0.18, x + 0.237, z + 0.18, y + 0.204, y - 0.007);
  box(base, 0.464, 0.031, 0.347, inner, 0, 0, 0);
  for (const k of [-1, 1]) {
    box(base, 0.47, 0.172, 0.011, metal, 0, 0, k * 0.171);
    box(base, 0.012, 0.17, 0.342, metal, 0.228 * k, 0, 0);
    box(base, 0.472, 0.009, 0.015, gold, 0, 0.008, 0.171 * k);
    box(base, 0.013, 0.009, 0.351, gold, k * 0.228, 0.008, 0);
    box(base, 0.44, 0.006, 0.016, gold, 0, 0.138, k * 0.171);
    box(base, 0.021, 0.082, 0.011, gold, k * 0.199, 0.038, 0.18);
  }
  const emblem = labelMaterial(600, 164, (g, w, h) => {
    g.fillStyle = '#153631';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fcc573';
    g.lineWidth = 6;
    g.strokeRect(5, 6, w - 10, h - 12);
    serif(g, 'Sixpence', w * 0.5, h * 0.47, 102, w - 90, '#ffecba', 'italic bold');
    sans(g, 'B  I  S  C  U  I  T  S', w * 0.5, h * 0.85, 26, w - 100, '#efbb65');
    for (const j of [54, w - 54])
      for (let i = 0; i < 6; i++) {
        g.fillStyle = '#ffd170';
        g.beginPath();
        g.arc(j + 18 * Math.cos((i * Math.PI) / 3), h * 0.5 + 18 * Math.sin((i * Math.PI) / 3), 8, 0, 2 * Math.PI);
        g.fill();
      }
  });
  badge(base, 0, 0.08, 0.178, 0.338, 0.096, emblem);
  for (let j = 0; j < 8; j++) {
    const slip = at(0, 0.033 + 0.014 * j, 0, 0.133 * Math.cos(j * 18.334), base);
    box(slip, 0.356, 0.012, 0.254, j % 3 === 0 ? burgundy : paper, 0, 0, 0);
    box(slip, 0.031, 0.013, 0.257, burgundy, -0.081, 0, 0);
  }
  const hinge = at(x, y + 0.17, z - 0.175, 0, b.group);
  rod(base, [-0.237, 0.17, -0.175], [0.237, 0.17, -0.175], 0.009, gold);
  box(hinge, 0.472, 0.027, 0.355, metal, 0, 0.003, 0.176);
  box(hinge, 0.474, 0.006, 0.36, gold, 0, 0, 0.176);
  box(hinge, 0.047, 0.053, 0.018, gold, 0, -0.031, 0.36);
  rod(hinge, [0, -0.014, 0.361], [0, -0.014, 0.372], 0.009, inner);
  box(hinge, 0.006, 0.012, 0.007, inner, 0, -0.025, 0.371);
  badge(hinge, 0, 0.0307, 0.179, 0.311, 0.089, emblem).rotation.x = -Math.PI / 2;
  const lining = labelMaterial(564, 402, (g, w, h) => {
    g.fillStyle = '#efca87';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe4a2';
    g.fillRect(8, 8, w - 16, h - 16);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = '#86503745';
      g.fillRect(38, 76 + 36 * i, w - 76, 2);
    }
    sans(g, 'N E T T L E     •     V I', w * 0.5, 55, 31, w - 110, '#954822');
    serif(g, 'My name is Briar.', w * 0.5, 162, 59, w - 65, '#262c2a', 'italic bold');
    serif(g, 'I have resigned.', w * 0.5, 234, 55, w - 68, '#262c2a', 'italic bold');
    serif(g, 'B.', w * 0.78, 324, 63, 120, '#b14328', 'italic bold');
    g.fillStyle = '#cb652e';
    g.fillRect(7, 163, 25, 13);
  });
  badge(hinge, 0, -0.001, 0.18, 0.373, 0.274, lining).rotation.x = Math.PI / 2;
  b.jobs.push((dt, t, local) => {
    if (local.y < 16) return;
    const revealed = dialog.open && dialog.lines?.[0]?.[0] === 'The keyhole' && dialog.index >= 1;
    const target = ctx.state.decisions.openTin || revealed ? -1.748 : 0;
    hinge.rotation.x += (target - hinge.rotation.x) * (1 - Math.exp(-dt * 6.93));
  });
}

// The strip reader was built for the automatic piano downstairs. Three
// paper carriages run on one shaft. None of the sliding parts get baked
// into the walls when the neighbourhood is flattened.
import { T, flat, mat, at, box, mesh, rod, placard, sans, serif, badge } from './street-craft.js';
import { blockX, flatFloor } from './street-chart.js';
import { rolls, slide, soundAt, agrees } from './intervals.js';
import { mount, shot } from './workbench.js';
import { work } from './chapters.js';
import { clack, playIvory } from './sound.js';
const X = 11.701,
  Z = 7.408,
  Y = flatFloor + 1.433,
  face = 0.18;
const dx = 0.094,
  dy = 0.301,
  centre = 0.087;
const mid = (i) => centre + (i - 10.5) * dx;
const name = ['Handle', 'Door', 'Porch'];
const print = ['P U L L', 'D O O R', 'Nº 1 8'];
const hue = ['#84603a', '#93362d', '#23635f'];
const pitch = [0, 57, 62, 66];
export const punches = [4, 12, 8];
const on = (n) => Math.max(0, Math.min(slide, n));
const mark = (i, place) => (i === 0 ? 4 : punches[i] + place[i - 1]);
function band(notes, i) {
  const cell = 65;
  const strip = placard(notes.length * cell, 142, (g, w, h) => {
    g.fillStyle = '#f7e0af';
    g.fillRect(0, 0, w, h);
    for (let k = 0; k < w; k += 8) {
      g.fillStyle = k % 7 === 0 ? '#8146190b' : '#feffff15';
      g.fillRect(k, 2, 1, h - 4);
    }
    for (let j = 0; j < notes.length; j++) {
      const n = notes[j];
      const x = cell * (0.5 + j);
      g.strokeStyle = '#98674092';
      g.lineWidth = 2;
      if (j !== 0) {
        g.beginPath();
        g.moveTo(x - cell / 2, 21);
        g.lineTo(x - cell / 2, 123);
        g.stroke();
      }
      for (const y of [9, 131]) {
        g.fillStyle = hue[i];
        g.fillRect(x - 7, y - 4, 14, 9);
        g.fillRect(x - 21, y - 4, 5, 9);
        g.fillRect(x + 16, y - 4, 5, 9);
      }
      if (n) {
        g.fillStyle = ['', '#204c55', '#ac3b22', '#654077'][n];
        g.beginPath();
        if (n === 3) g.rect(x - 17, 50, 34, 34);
        if (n === 2) {
          g.moveTo(x, 43);
          g.lineTo(x + 22, 85);
          g.lineTo(x - 22, 85);
          g.closePath();
        }
        if (n === 1) g.arc(x, 67, 18, 0, Math.PI * 2);
        g.fill();
      }
      if (j === punches[i]) {
        g.fillStyle = '#dc5b25';
        g.beginPath();
        g.moveTo(x, 91);
        g.lineTo(x - 19, 118);
        g.lineTo(x + 19, 118);
        g.closePath();
        g.fill();
        g.fillStyle = '#fffbd4';
        g.fillRect(x - 4, 105, 8, 12);
      }
    }
  });
  strip.emissiveMap = strip.map;
  strip.emissive.setHex(0xfff2cb);
  strip.emissiveIntensity = 0.382;
  return strip;
}
export function timingBoard(b, ctx) {
  const g = at(X, Y, Z, Math.PI / 2, b.fixed);
  const walnut = mat('cedar', 0x6f4029),
    iron = flat(0x203739),
    brass = flat(0xe5b863, { metalness: 0.256, roughness: 0.45 });
  box(g, 2.592, 1.372, 0.105, walnut, 0, -0.698, 0.018);
  b.hit(X - 0.055, Z - 1.307, X + 0.216, Z + 1.297, Y + 0.718, Y - 0.708);
  box(g, 2.506, 1.202, 0.076, iron, 0, -0.609, 0.068);
  const rack = at(X, Y, Z, Math.PI / 2, b.group);
  const runners = [],
    labels = [];
  const active = new T.MeshBasicMaterial({ color: 0xffda71 });
  for (const k of [-1, 1]) {
    box(g, 2.657, 0.05, 0.203, walnut, 0, 0.692 * k - 0.023, 0.034);
    box(g, 2.502, 0.012, 0.049, brass, 0, 0.617 * k - 0.017, 0.095);
    box(g, 0.029, 1.309, 0.056, brass, 1.267 * k, -0.651, 0.089);
    for (const j of [-1, 1]) rod(g, [1.267 * k, 0.64 * j, 0.099], [1.267 * k, 0.64 * j, 0.121], 0.025, b.iron, 10);
  }
  const title = placard(924, 86, (c, w, h) => {
    c.fillStyle = '#ffe49f';
    c.fillRect(0, 0, w, h);
    c.lineWidth = 4;
    c.strokeStyle = '#673f27';
    c.strokeRect(8, 8, w - 16, h - 16);
    serif(c, 'Odd Volumes     •     The Musical Library', w * 0.5, h * 0.535, 51, w * 0.93, '#4e2e1a');
  });
  badge(g, 0, 0.538, 0.119, 1.046, 0.106, title);
  const plate = placard(1496, 94, (c, w, h) => {
    c.fillStyle = '#d4a365';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#673716';
    c.lineWidth = 4;
    c.strokeRect(3, 3, w - 6, h - 6);
    for (let j = 0; j < 22; j++) {
      const x = (w * (j + 0.5)) / 22;
      c.fillStyle = '#693816';
      c.fillRect(x - 2, 0, 4, 22);
      sans(c, String(j + 1), x, 53, 40, 58, '#3f2919');
    }
  });
  badge(g, centre, -0.518, 0.119, 22 * dx, 0.115, plate);
  for (let j = 0; j < 3; j++) {
    const y = (1 - j) * dy;
    box(g, 22 * dx, 0.225, 0.052, b.iron, centre, y - 0.109, 0.113);
    for (const n of [-1, 1]) {
      box(g, 2.142, 0.016, 0.053, brass, centre, y + n * 0.128 - 0.009, 0.129);
      if (j !== 0) {
        const u = centre + 1.114 * n;
        rod(g, [u, y, 0.114], [u, y, 0.181], 0.065, walnut, 14);
        rod(g, [u, y, 0.177], [u, y, 0.185], 0.053, brass, 14);
        const arrow = placard(96, 96, (c, w, h) => {
          c.fillStyle = '#ffde8a';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#302521';
          c.beginPath();
          c.moveTo(48 + n * 37, 48);
          c.lineTo(48 - n * 26, 88);
          c.lineTo(48 - n * 26, 8);
          c.closePath();
          c.fill();
        });
        badge(g, u, y, 0.186, 0.078, 0.078, arrow);
      }
      const key = at(0, 0, 0, 0, g);
      for (let k = 0; k < 22; k++) {
        box(key, 0.003, 0.074, 0.012, brass, mid(k), y + n * 0.142 - 0.036, 0.126);
      }
    }
    const face = placard(400, 146, (c, w, h) => {
      c.fillStyle = hue[j];
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#f1d798';
      c.lineWidth = 7;
      c.strokeRect(8, 8, w - 16, h - 16);
      sans(c, print[j], w / 2, h * 0.5, 73, w * 0.82, '#fff8dd');
    });
    const label = badge(g, -1.146, y, 0.159, 0.214, 0.114, face);
    label.rotation.z = Math.PI * 0.5;
    const frame = at(-1.146, y, 0.147, 0, rack);
    box(frame, 0.136, 0.24, 0.017, active, 0, -0.12, 0);
    frame.visible = false;
    labels.push(frame);
    const roller = at(0, y, 0.157, 0, rack);
    runners.push(roller);
  }
  const needle = at(0, 0.011, 0.203, 0, rack);
  box(needle, 0.006, 0.899, 0.005, active, 0, -0.441, 0);
  for (const k of [-1, 1]) box(needle, 0.052, 0.032, 0.026, active, 0, 0.436 * k - 0.026, 0);
  needle.visible = false;
  const reset = () => {
    const record = rolls(ctx.state.seed);
    for (let j = 0; j < 3; j++) {
      if (runners[j].userData.tune === record) continue;
      const piece = runners[j].children[0];
      if (piece) {
        piece.material.map.dispose();
        piece.material.dispose();
        piece.geometry.dispose();
        runners[j].remove(piece);
      }
      runners[j].userData.tune = record;
      const notes = record.bands[j];
      badge(runners[j], 0, 0, 0.009, dx * notes.length, 0.207, band(notes, j));
      runners[j].position.x = j === 0 ? centre : mid((j === 1 ? 0 : slide) + 7);
    }
  };
  const end = () => {
    needle.visible = false;
    for (const n of labels) n.visible = false;
  };
  b.moving.push({ reset, stop: end });
  b.reader = {
    draw(place, current) {
      reset();
      for (let j = 1; j < 3; j++) {
        runners[j].position.x = mid(place[j - 1] + 7);
        labels[j].visible = j === current;
      }
    },
    play(i) {
      needle.visible = i != null;
      if (i != null) needle.position.x = mid(i);
    },
    end,
  };
}

function moveStrips(r, s) {
  const rack = r.city.b.reader;
  const bands = rolls(r.data.seed).bands;
  const place = [on(+r.w.first || 0), on(r.w.second == null ? slide : +r.w.second || 0)];
  const width = 2.753;
  let last = -1,
    drag = 0,
    grabbed = false;
  const setup = {
    interruptible: true,
    skipHover: true,
    current: 1,
    locked: false,
    notice: '',
    get moveLabel() {
      return '↑ ↓ Pick a strip　← → Slide';
    },
    frame: (aspect) => shot(blockX + X + face, Y, Z, 2.49, width, 1.52, aspect),
    pick(ray) {
      const t = (blockX + X + face - ray.origin.x) / ray.direction.x;
      const x = Z - ray.origin.z - ray.direction.z * t,
        y = ray.origin.y + ray.direction.y * t - Y;
      const j = Math.round(1 - y / dy);
      if (t < 0 || j < 1 || j > 2 || Math.abs(y - (1 - j) * dy) > 0.16 || Math.abs(x) > 1.351) return null;
      return [j, x < centre - 1.013 ? -1 : x > centre + 1.013 ? 1 : 0];
    },
    contact(sel, choose) {
      drag = 0;
      grabbed = !!sel && !sel[1];
      if (sel) choose(sel[0]);
    },
    dragBy(pixels) {
      if (this.locked || !grabbed) return;
      const f = this.frame(innerWidth / innerHeight);
      const scale = innerHeight / (2 * Math.tan((f.fov * Math.PI) / 360) * 2.49);
      drag += pixels / scale / dx;
      const steps = Math.round(drag);
      if (steps) {
        drag -= steps;
        this.shift(steps, 0);
      }
    },
    tap([j, x], choose) {
      choose(j);
      if (x) this.shift(x, 0);
    },
    shift(x, z) {
      if (!x) return z === 0 ? this.current : 3 - this.current;
      const i = this.current - 1;
      place[i] = on(place[i] + x);
      this.notice = '';
      r.w.first = place[0];
      r.w.second = place[1];
      clack(0.376);
      this.draw();
      r.ctx.save();
      return this.current;
    },
    caption() {
      const current = this.current;
      return [
        name[current] + '  ·  Beat ' + (1 + mark(current, place)),
        this.locked
          ? 'Playing…'
          : this.notice || 'Pull 5　Door ' + (1 + mark(1, place)) + '　Porch ' + (1 + mark(2, place)),
        this.locked ? 'Stop' : 'Play the roll',
      ];
    },
    draw() {
      rack.draw(place, this.current);
    },
    use() {
      this.locked = !this.locked;
      this.notice = '';
      last = -1;
      this.time = 0;
      if (!this.locked) rack.play(null);
    },
    update(dt, device) {
      if (!this.locked) return;
      this.time += dt;
      const j = Math.floor(this.time / 0.222);
      if (j === last) return;
      last = j;
      if (j >= 22) {
        const step = mark(2, place) - 4,
          after = mark(1, place) - mark(2, place);
        device.clear();
        r.d.porchDelay = step;
        r.d.riseDelay = after;
        r.say(
          [
            ['The reader', 'The last tooth slips through the comb. All three rolls turn freely on the shaft.'],
            [
              'On the scale',
              'The handle moves on the fifth beat. The cat arrives on the porch ' + step + ' beats later.',
            ],
            ['You', 'Where was the door?'],
            [
              'On the scale',
              'The first sliver of daylight under the door appears another ' +
                after +
                ' beats after the cat arrives.',
            ],
            ['You', 'Then the boy put them up in the right order.'],
          ],
          () => r.done(s.i),
        );
        return;
      }
      rack.play(j);
      const notes = new Set(
        [bands[0][j], soundAt(bands[1], j - place[0]), soundAt(bands[2], j - place[1])].filter(Boolean),
      );
      if (notes.size > 1) {
        this.locked = false;
        this.notice = 'Two notes at beat ' + (j + 1);
        clack(1.2);
        return;
      }
      for (const n of notes) playIvory(n - 1, pitch[n]);
    },
    stop() {
      rack.end();
    },
  };
  return mount(r, setup);
}
export function contactTime(cast) {
  let desk;
  return work(
    'Reconstruct the tune on the west wall of Prints',
    'proofFrame',
    'glimmer',
    {
      strips: {
        rolls,
        matches: (bands, x, y) =>
          agrees(bands[0], 0, bands[1], x) && agrees(bands[0], 0, bands[2], y) && agrees(bands[1], x, bands[2], y),
      },
      label: 'Fit the paper rolls',
      use(r, s) {
        desk = moveStrips(r, s);
      },
      note: (r) =>
        'The tin cat reached the porch ' +
        r.d.porchDelay +
        ' beats after the handle moved. The door stayed shut for another ' +
        r.d.riseDelay +
        '.',
      frame() {
        return desk?.frame;
      },
      stop() {
        desk?.clear();
        desk = null;
      },
    },
    { radius: 1.119, cast, gleam: [0, 1.377, -0.522] },
  );
}

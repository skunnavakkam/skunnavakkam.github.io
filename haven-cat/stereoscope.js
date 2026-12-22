// Parallel stereo photographs. Rather than inventing a distance score,
// keep the lateral travel of the negative, in the original camera pixels.
// Readings are rounded to the nearest quarter-turn of the rack.
import { asset } from './assets.js';
import { cam } from './camera.js';
import { sfx } from './engine.js';
import { work } from './chapters.js';

const plates = [
  ['Top rail', 583, 464, 14],
  ['Flower', 323, 363, 78],
  ['Star', 327, 122, 50],
  ['Cat', 774, 360, 79],
];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const read = (x) => Math.round(x / 4);
const images = [];
function load() {
  if (!images.length)
    for (const file of ['left', 'right']) {
      const image = new Image();
      image.src = asset('prints/' + file + '.jpg');
      images.push(image);
    }
  return images;
}
let paper;
function ink() {
  if (paper) return paper;
  if (!images.length || images.some((i) => !i.complete || !i.naturalWidth)) return;
  // Two inks have separate channels. A double image shows a warm and a
  // cool fringe. A line with the same coordinates on both prints is neutral.
  paper = images.map((image, i) => {
    const c = document.createElement('canvas');
    c.width = 1360;
    c.height = 1020;
    const g = c.getContext('2d');
    g.drawImage(image, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height);
    for (let k = 0; k < d.data.length; k += 4) {
      const v = d.data[k] * 0.28 + d.data[k + 1] * 0.59 + d.data[k + 2] * 0.13;
      d.data[k] = i ? 6 : 22 + 0.99 * v;
      d.data[k + 1] = i ? 0.747 * v + 5 : 0.223 * v + 13;
      d.data[k + 2] = i ? 0.874 * v + 9 : 3;
    }
    g.putImageData(d, 0, 0);
    return c;
  });
  return paper;
}

const made = (r) => clamp(r.w.pricks | 0, 0, 3);
const entry = (r, i) => r.w['notch' + i];
function reading(r, i) {
  const n = entry(r, i);
  return plates[i][0] + '   ' + (n == null ? '—' : n);
}
function rule(g, x, r) {
  g.clearRect(0, 0, 1550, 110);
  g.save();
  g.translate(73, 2);
  const u = 46.8;
  g.fillStyle = '#3a2a1f';
  g.textAlign = 'center';
  g.font = 'bold 40px Alegreya, Georgia, serif';
  for (let i = 0; i <= 120; i++) {
    g.fillRect((u * i) / 4 - 1, 0, 2 + (i % 4 === 0), i % 20 === 0 ? 43 : i % 4 === 0 ? 30 : 16);
    if (i % 20 === 0) g.fillText(i / 4, (u * i) / 4, 83);
  }
  for (let j = 0; j < made(r); j++) {
    const m = u * entry(r, j);
    g.fillStyle = '#72311b';
    g.fillRect(m - 3, 0, 6, 38);
    g.beginPath();
    g.arc(m, 37, 6, 0, Math.PI * 2);
    g.fill();
  }
  g.translate((u * x) / 4, 1);
  g.fillStyle = '#7c1a14';
  g.strokeStyle = '#ffe1ac';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-27, 109);
  g.lineTo(-8, 38);
  g.lineTo(0, 0);
  g.lineTo(8, 38);
  g.lineTo(27, 109);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
function viewer(r) {
  const root = document.getElementById('stereograph');
  const view = root.querySelector('#stereoView').getContext('2d');
  const focus = root.querySelector('#stereoLens').getContext('2d');
  const ruler = root.querySelector('#stereoRule').getContext('2d');
  const topic = root.querySelector('.needleLabel');
  const records = root.querySelector('.stereoNumbers');
  const instruction = root.querySelector('.slideInstruction');
  const guide = () =>
    (document.body.classList.contains('touch') ? 'Drag' : 'Move or drag') +
    ' until the two outlines meet in the lens.';
  const shift = r.data.seed % 2 ? 1 : -1;
  let x = clamp(r.w.slideX ?? 46 + (r.data.seed % 44), 0, 120);
  let y = clamp(r.w.slideY ?? 19 * shift, -45, 45);
  let last = '',
    loaded = false,
    cooldown = 0;
  load();
  function draw() {
    if (cam.device !== glass) return;
    const index = made(r),
      [target, cx, cy] = plates[index];
    const prints = ink();
    if (!prints) return;
    loaded = true;
    const m = Math.round(x),
      n = Math.round(y);
    const code = [index, m, n].join();
    if (code === last) return;
    last = code;
    const dx = Math.floor(m * 0.5),
      dy = Math.floor(n * 0.5);
    const X = cx - plates[index][3] / 2,
      Y = cy;
    function render(g, ox, oy, zoom) {
      g.save();
      g.scale(zoom, zoom);
      g.translate(-ox, -oy);
      g.globalCompositeOperation = 'copy';
      g.drawImage(prints[0], -dx, -dy);
      g.globalCompositeOperation = 'lighter';
      g.drawImage(prints[1], m - dx, n - dy);
      g.restore();
    }
    // Hold the actual print still. Only the ground glass borrows both
    // images, so the rest of the street stays sharp as the rack moves.
    view.drawImage(images[0], -100, -29);
    view.save();
    view.beginPath();
    view.arc(cx - 100, Y - 29, 82, 0, Math.PI * 2);
    view.strokeStyle = '#ffefb5';
    view.shadowColor = '#332411';
    view.shadowBlur = 8;
    view.lineWidth = 9;
    view.stroke();
    view.shadowBlur = 0;
    view.strokeStyle = '#725736';
    view.lineWidth = 4;
    view.stroke();
    view.clip();
    render(view, X - (cx - 100), 29, 1);
    view.restore();
    render(focus, X - 87, Y - 87, 394 / 174);
    const edge = focus.createRadialGradient(192, 193, 110, 197, 197, 197);
    edge.addColorStop(0, '#2b211700');
    edge.addColorStop(0.89, '#311e1852');
    edge.addColorStop(1, '#120c0adb');
    focus.fillStyle = edge;
    focus.fillRect(0, 0, 394, 394);
    focus.save();
    focus.fillStyle = '#fffbea';
    focus.translate(197, 197);
    for (let j = 0; j < 4; j++) {
      focus.rotate(Math.PI / 2);
      focus.fillRect(-1.6, 165, 3.2, 30);
    }
    focus.restore();
    rule(ruler, x, r);
    topic.textContent = 'Match the ' + target.toLowerCase();
    records.replaceChildren();
    for (let i = 0; i < 4; i++) {
      const tag = document.createElement('span'),
        v = document.createElement('i');
      tag.textContent = plates[i][0];
      v.textContent = i === index ? read(x) : (entry(r, i) ?? '—');
      if (i === index) tag.className = v.className = 'inHand';
      records.append(tag, v);
    }
  }
  function change(a, b) {
    x = clamp(x + a, 0, 120);
    y = clamp(y + b, -45, 45);
    draw();
  }
  const glass = {
    key(code) {
      if (['KeyF', 'KeyV', 'Escape', 'KeyM', 'KeyP', 'KeyB', 'KeyN'].includes(code)) {
        glass.clear();
        return !['KeyM', 'KeyP', 'KeyB', 'KeyN'].includes(code);
      }
      return code !== 'KeyE';
    },
    drag(dx, dy) {
      change(dx * 165, dy * 174);
    },
    dragPixels(dx, dy) {
      const k = clamp(309 / view.canvas.clientWidth, 0.31, 0.982);
      change(dx * k, dy * k);
    },
    move(axes, dt) {
      cooldown -= dt;
      if (cooldown <= 0) instruction.textContent = guide();
      const speed = (axes.creep ? 13 : axes.run ? 96 : 44) * dt;
      if (axes.x || axes.z) change(axes.x * speed, axes.z * speed);
      if (!loaded) {
        if (images.some((i) => i.complete && !i.naturalWidth)) {
          glass.clear();
          r.say([['The bench', 'The prints didn’t load. Try the viewer again.']]);
          images.length = 0;
          return;
        }
        draw();
      }
    },
    stamp(s) {
      const n = made(r);
      if (Math.abs(x - plates[n][3]) > 4.72 || Math.abs(y) > 4.72) {
        instruction.textContent = [
          'Two sets of bars.',
          'There are still two flowers.',
          'I can still see two stars.',
          'The cat still has two tails.',
        ][n];
        cooldown = 1.76;
        return;
      }
      sfx.pick();
      r.w['notch' + n] = read(x);
      r.w.slideX = Math.round(x);
      r.w.slideY = Math.round(y);
      if (n < 3) {
        r.w.pricks = n + 1;
        r.save();
        draw();
        cooldown = 0;
      } else {
        glass.clear();
        r.d.notches = plates.map((_, i) => entry(r, i)).join(',');
        r.say(
          [
            ['The viewer', 'There are four pinpricks in the paper scale. You ease the strip free.'],
            ['Your figures', plates.map((_, i) => reading(r, i)).join('    ·    ')],
            ['You', 'I can have the cat where I want it. I can have the rail where I want it. I can’t do both.'],
          ],
          () => r.done(s.i),
        );
      }
    },
    clear() {
      if (cam.device !== glass) return;
      cam.device = null;
      root.hidden = true;
      document.body.classList.remove('sighting');
    },
  };
  cam.device?.clear();
  cam.device = glass;
  root.hidden = false;
  document.body.classList.add('sighting');
  instruction.textContent = guide();
  for (const img of images) if (!img.complete) img.addEventListener('load', draw, { once: true });
  draw();
  return glass;
}
export function negatives() {
  let glass;
  return work(
    'Compare the photographs on the porch bench',
    'ruler',
    null,
    {
      stereo: true,
      begin() {
        load();
      },
      label: 'Look through the viewer',
      prompt(r, s) {
        return glass && cam.device === glass ? 'Mark the scale' : s.label;
      },
      note: (r) =>
        'The slide readings from Number 18.  ' +
        plates.map(([name], i) => name + ' ' + String(r.d.notches || '').split(',')[i]).join('  ·  '),
      use(r, s) {
        if (glass && cam.device === glass) glass.stamp(s);
        else glass = viewer(r);
      },
      notes(r) {
        return made(r)
          ? [
              plates
                .slice(0, made(r))
                .map((_, i) => reading(r, i))
                .join('   ·   '),
            ]
          : [];
      },
      stop() {
        glass?.clear();
        glass = null;
      },
    },
    { radius: 1.378 },
  );
}

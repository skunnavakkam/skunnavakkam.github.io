import { T, at, flat, box, face, canvasTex, dice } from './shore-art.js';
import { actor } from './events/stage.js';
import { view } from './shore-company.js';
import { canvas, develop } from './shore-frame.js';
import { held } from './shore-paper.js';
import { DECK as H } from './shore-coast.js';
import { sfx } from './sound.js';
import { slots, lens, expose, outcome } from './shore-strip.js';
const { sin, min, exp } = Math;
const paperW = 1942,
  paperH = 574;
export function border(strip, good) {
  const card = canvas(paperW, paperH);
  const c = card.getContext('2d');
  const w = card.width,
    h = card.height;
  const r = dice(25797);
  c.save();
  // A deckle edge, a slightly uneven border and two crop marks.
  c.translate(4, 4);
  c.beginPath();
  for (const [x, z, u, v] of [
    [0, 0, w - 8, 0],
    [w - 8, 0, w - 8, h - 8],
    [w - 8, h - 8, 0, h - 8],
    [0, h - 8, 0, 0],
  ]) {
    for (let i = 0; i < 320; i++) {
      const k = i / 320;
      c.lineTo(x * (1 - k) + u * k + 3 * r(), z * (1 - k) + v * k + 3 * r());
    }
  }
  c.closePath();
  c.clip();
  const bg = c.createLinearGradient(40, h, w, 80);
  for (const [x, v] of [
    [0, '#d9bf8e'],
    [0.079, '#f8e9c6'],
    [0.45, '#ede0b9'],
    [0.74, '#f7e9c9'],
    [1, '#ead3a1'],
  ])
    bg.addColorStop(x, v);
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = '#89694791';
  c.lineWidth = 2;
  c.strokeRect(25, 23, w - 60, h - 54);
  c.strokeStyle = '#8c7247b0';
  c.strokeRect(32, 30, w - 74, h - 68);
  const x = 69,
    y = 55,
    sw = w - 146,
    sh = (sw * strip.height) / strip.width;
  c.fillStyle = '#3c322d';
  c.fillRect(x - 4, y - 4, sw + 8, sh + 8);
  c.drawImage(strip, x, y, sw, sh);
  const img = c.getImageData(x, y, sw, Math.floor(sh));
  const pixels = img.data;
  for (let i = 0, j = 0; i < pixels.length; i += 4, j++) {
    const R = pixels[i],
      G = pixels[i + 1],
      B = pixels[i + 2];
    const gray = (R * 3 + G * 5 + B * 2) * 0.1;
    const q = (j % sw) / sw - 0.5;
    const w = Math.floor(j / sw) / sh - 0.5;
    const grain = 13 * (r() + r() - 1);
    const k = 0.826 - 0.241 * q * q - 0.162 * w * w;
    pixels[i] = R * k + gray * 0.145 + grain + 19;
    pixels[i + 1] = G * k + gray * 0.136 + grain * 0.897 + 15;
    pixels[i + 2] = B * k + gray * 0.073 + grain * 0.816 + 12;
  }
  c.putImageData(img, x, y);
  const u = y + sh + 63;
  c.font = 'bold italic 63px Alegreya, Georgia, serif';
  c.fillStyle = '#354745';
  c.fillText('Apricot Pier', x, u);
  c.font = 'bold 26px Lato, sans-serif';
  c.textAlign = 'center';
  c.fillStyle = '#a0462a';
  c.fillText('S A T U R D A Y', w * 0.496, u - 5);
  c.font = 'italic 43px Alegreya, Georgia, serif';
  c.textAlign = 'right';
  c.fillStyle = '#5c4737';
  c.fillText(good ? 'One inch of sea. Any length.' : 'Printer’s proof', x + sw, u - 1);
  for (let i = 0; i < 29762; i++) {
    c.fillStyle = i % 3 ? '#36291e0a' : '#fff5ee19';
    c.fillRect(r() * w, r() * h, 1 + 3 * r(), 0.5 + 2 * r());
  }
  c.restore();
  return card;
}
function keeper(g) {
  const tex = canvasTex(964, 280, () => {});
  tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
  const m = new T.MeshBasicMaterial({ map: tex, toneMapped: false });
  const folio = at(0, 0, 0, 0, g);
  box(folio, 0.282, 0.096, 0.007, flat(0xe5cba2), 0, -0.048, 0);
  face(folio, 0, 0, 0.004, 0.269, 0.083, m);
  folio.visible = false;
  return {
    folio,
    material: m,
    print(card) {
      const c = tex.image.getContext('2d');
      c.drawImage(card, 0, 0, 964, 280);
      tex.needsUpdate = true;
    },
  };
}

export function darkroom(a, rig) {
  const layer = at(0, 0, 0, 0, a.live);
  const doubles = {};
  const lensData = lens();
  const roll = canvas(slots * lensData.w, lensData.h);
  const copy = keeper(a.live);
  copy.folio.position.set(78, H + 0.49, 7.146);
  copy.folio.rotation.x = -0.802;
  let request = 0,
    progress = 0,
    swing = 0,
    opened = false,
    target = null,
    lastPrint = '';
  let now = null;
  const photo = held(
    a.live,
    paperW,
    paperH,
    () => {},
    (eye) => {
      const wide = min(0.918 * eye.aspect, (0.539 * paperW) / paperH);
      const zoom = min(2.26, 1.954 / wide + 0.697);
      const k = wide * (1 + (zoom - 1) * progress);
      return [k, (k * paperH) / paperW, -0.023 + 0.021 * progress, (k - wide) * -swing, 0.203];
    },
  );
  const camera = () => view([78.247, H + 0.916, 7.927], [78, H + 0.382, 6.992], 41);
  function shadow(form) {
    const g = at(0, 0, 0, 0, layer);
    const doll = actor(g, form);
    g.visible = false;
    return { g, doll };
  }
  function shoot(i, v) {
    const hidden = [a.mount, a.p.group, photo.plane, copy.folio, a.spark];
    const was = hidden.map((g) => g.visible);
    const form = v?.[4] ? 'rat' : 'cat';
    let double = null;
    if (v) {
      double = doubles[form] ??= shadow(form);
      double.g.visible = true;
      const [u, y, z, dir] = v;
      double.doll.set(u, y, z, dir, 0.137, 0, 0, y, 0.06 * sin(dir * 2));
    }
    try {
      for (const g of hidden) g.visible = false;
      expose(roll, i, lensData, develop);
    } finally {
      hidden.forEach((g, i) => (g.visible = was[i]));
      if (double) double.g.visible = false;
    }
  }
  function fix() {
    const { s } = a;
    lastPrint = JSON.stringify(s.negative);
    now = border(roll, outcome(s.negative) === 'both' && !s.crossed);
    photo.print(now);
    copy.print(now);
  }
  function prepare() {
    const { s } = a;
    if (!now || lastPrint !== JSON.stringify(s.negative)) {
      rig.poseForPrint(() => s.negative.forEach((v, i) => shoot(i, v)));
      fix();
    }
    return now;
  }
  function refresh() {
    if (copy.folio.visible && (!now || lastPrint !== JSON.stringify(a.s.negative))) copy.folio.visible = false;
  }
  function look(x = null) {
    return () => {
      opened = true;
      request = x == null ? 0 : 1;
      target = x;
      photo.plane.visible = true;
      return camera();
    };
  }
  function close() {
    opened = false;
    photo.plane.visible = false;
    progress = request = swing = 0;
    target = null;
  }
  function show(lines, done) {
    prepare();
    close();
    look()();
    sfx.page();
    a.say(
      lines.map(([who, words, x]) => [who, words, look(x)]),
      () => {
        close();
        done?.();
      },
    );
  }
  function reset() {
    close();
    now = null;
    lastPrint = '';
    copy.folio.visible = false;
  }
  a.reset(reset);
  a.onExit(close);
  a.on((dt, t) => {
    const gift = rig.visible() && a.s.iris >= 6;
    copy.folio.visible = gift && !!now;
    refresh();
    if (!opened) return;
    if (!a.talking()) {
      close();
      return;
    }
    progress += (request - progress) * (1 - exp(-dt * 9.22));
    if (target != null) swing += (target - swing) * (1 - exp(-dt * 7.441));
  });
  return {
    shoot,
    fix,
    prepare,
    show,
    close,
    get material() {
      return copy.material;
    },
    get held() {
      return opened;
    },
  };
}

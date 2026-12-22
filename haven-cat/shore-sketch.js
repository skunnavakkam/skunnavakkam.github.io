import { clamp } from './shore-art.js';
import { ways, things, member, pages, pictureOf, readDrawing } from './shore-atlas.js';
import { margin, kit, labelOf, folio } from './shore-paper.js';
import { develop, pencils } from './shore-frame.js';
import { wrap } from './shore-channel.js';
import { cam } from './camera.js';
import { camera, rayColliders } from './engine.js';
import { view } from './shore-company.js';
import { EAST } from './shore-coast.js';

const { PI, max, tan, atan, sin, cos, hypot } = Math;
const sizes = [35, 19, 54];

function find(pose) {
  const [x, y, z] = pose;
  return pictureOf(pose, (dx, dy, dz, span) => {
    const d = hypot(dx, dy, dz);
    return rayColliders(x + EAST, y, z, dx / d, dy / d, dz / d, d) >= d - max(0.367, span * 0.503);
  });
}
function caption(d) {
  const [i, j] = d;
  if (i || j) return (i ? things[i] : ways[j])[5];
  const [, , , y, z, bearing, pitch] = d;
  if (pitch < -0.479) return 'For a long time I thought a cloud had to have a dark side down.';
  if (pitch > 0.671) return 'That’s how much of the beach my eyes are at the same height as.';
  if (z < 11 && cos(bearing) > 0.482)
    return 'The water moves before I’ve got to the end of the line. I hope you don’t mind the way the two bits don’t quite join.';
  if (y < 1.206) return 'I wish we could save a drawing of a smell.';
  return 'I like it. Let’s keep one just because we like it.';
}
function prompt(s) {
  if (s.headline) return '';
  const [a, b] = pages(s.album);
  if (a && b)
    return 'I think we can make a poster of our own now. Theirs is on Apricot Walk, at the east end of the Tea Garden.';
  return a
    ? 'And a picture of what it takes to get there.'
    : b
      ? 'What would you come all this way for?'
      : 'I want a drawing of somewhere worth coming for, and one of how you’d get there.';
}
export function drawingKit(a) {
  const kitBag = kit(a.live);
  const { frame, book, sheet } = kitBag;
  const shot = view([0, 0, 0], [0, 0, 0], 48);
  const pad = new Map();
  const old = a.peek,
    call = a.callFriend;
  let up = false,
    bearing = 0,
    pitch = 0,
    setting = 0,
    review = false,
    leaf = 0,
    age = 0;
  let before = null;
  const helper = a.friends.Minnow.obj.g;
  const close = () => {
    frame.visible = sheet.visible = false;
    if (!up) return;
    if (cam.device === device) {
      cam.device = null;
      cam.anchored = false;
    }
    if (a.frame === shot) a.frame = null;
    if (before) {
      a.p.group.visible = before.player;
      helper.visible = before.rat;
      before = null;
    }
    up = false;
    review = false;
  };
  function lines(d) {
    const k = d.join('/');
    if (!pad.has(k)) {
      // Redraw from a saved pose in the present light. Leave the viewer's
      // own head, the frame and the held book out of the scene.
      const groups = [a.p.group, helper, frame, sheet, a.spark];
      const flags = groups.map((obj) => obj.visible);
      try {
        groups.forEach((o) => (o.visible = false));
        const image = pencils(develop(d.slice(2), 870, 500));
        if (pad.size >= 7) pad.delete(pad.keys().next().value);
        pad.set(k, image);
      } finally {
        groups.forEach((o, i) => (o.visible = flags[i]));
      }
    }
    return pad.get(k);
  }
  const pose = () => [a.x, a.y + (a.p.form === 'cat' ? 0.372 : 0.116), a.z, bearing, pitch, sizes[setting]];
  function sight() {
    const [x, y, z, t, p, fov] = pose();
    shot.eye.set(EAST + x, y, z);
    shot.focus.set(shot.eye.x - sin(t) * cos(p), y - sin(p), z - cos(t) * cos(p));
    shot.fov = (360 / PI) * atan(tan((fov * PI) / 360) / margin(camera.aspect));
    a.frame = shot;
    cam.yaw = bearing;
    frame.visible = !review;
    sheet.visible = !!review;
    a.p.group.visible = helper.visible = false;
  }
  function show(k) {
    leaf = k;
    const d = a.s.album[k];
    const credit = 'Minnow    ' + (k + 1) + ' / ' + a.s.album.length;
    book.print(folio(lines(d), labelOf(d), credit, d[0] || d[1]));
    review = true;
    age = 0;
    sight();
  }
  function lift(read = false) {
    if (up || a.talking() || !a.p.onGround || a.p.busy || a.p.swimming || a.frame || !a.walking('Minnow')) return;
    a.ctx.clear();
    cam.device?.clear();
    cam.device = device;
    cam.anchored = true;
    bearing = wrap(cam.yaw);
    pitch = a.p.fp ? cam.shoulderPitch : clamp(cam.pitch * 0.351 - 0.086, -0.354, 0.064);
    before = { player: a.p.group.visible, rat: helper.visible };
    up = true;
    age = 0;
    review = false;
    sight();
    if (read && a.s.album.length) show(0);
    else if (a.s.album.length === 0)
      a.toast('Minnow’s drawing frame', 'Turn to aim. Jump changes the view. Call to put it down.', 2.82);
  }
  function draw() {
    if (!up) return;
    if (review) return leaf + 1 < a.s.album.length ? show(leaf + 1) : close();
    const d = readDrawing(find(pose()));
    if (!d) {
      close();
      return;
    }
    const { s } = a;
    const previous = pages(s.album);
    const first = !s.album.length;
    s.album = member(s.album, d);
    a.save();
    show(0);
    const words = [['Minnow', caption(d), shot]];
    const another = prompt(s);
    if (another && (first || (!previous[0] && d[0]) || (!previous[1] && d[1])))
      words.push(['Minnow', another, shot]);
    a.say(words, close);
  }
  const spin = (dx, dy) => {
    if (!up || review || a.talking()) return;
    const m = [1, 0.59, 1.22][setting];
    bearing = wrap(bearing - dx * m);
    pitch = clamp(pitch + dy * m, -1.254, 1.254);
  };
  const device = {
    move(axes, dt) {
      if (!a.talking() && !review) spin(axes.x * dt * 1.266, axes.z * dt * 0.782);
    },
    drag: spin,
    clear: close,
    key(code) {
      if (code === 'Escape' || code === 'KeyF') {
        close();
        return true;
      }
      if (review) {
        if (['KeyD', 'ArrowRight', 'KeyA', 'ArrowLeft'].includes(code)) {
          const n = a.s.album.length;
          show((leaf + n + (code === 'KeyD' || code === 'ArrowRight' ? 1 : -1)) % n);
          return true;
        }
      }
      if (code === 'Space') {
        if (review) draw();
        else setting = (setting + 1) % sizes.length;
        return true;
      }
      return ['KeyQ', 'KeyV', 'KeyG', 'KeyT', 'KeyR'].includes(code);
    },
  };
  a.callFriend = () => {
    if (a.walking('Minnow') && !a.frame && a.p.onGround && !a.p.swimming) {
      if (a.friends.Minnow.nearby(2.614)) return lift();
    }
    return call?.();
  };
  a.peek = () => {
    if (!up) return old?.();
    return {
      label: review ? (leaf + 1 < a.s.album.length ? 'Turn a page' : 'Close the book') : 'Draw this view',
      use: draw,
    };
  };
  a.on((dt) => {
    if (!up) return;
    if (!a.walking('Minnow') || cam.device !== device) return close();
    sight();
    age += dt;
    if (review) kitBag.rise(1 - (1 - clamp(age / 0.253)) ** 3, a.talking());
  });
  const clear = () => {
    close();
    pad.clear();
    setting = 0;
  };
  a.reset(clear);
  a.onExit(clear);
  return {
    lift,
    lines,
    get held() {
      return up;
    },
  };
}

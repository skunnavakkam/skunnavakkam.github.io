// A pair of independently exposed positives in a two-lens lantern.
// All the light, dust and glass stay in the room if the cat walks away.
import { THREE as T, camera, sfx } from './engine.js';
import { cam } from './camera.js';
import { clack } from './sound.js';
import { field, site } from './chapters.js';
import { imageBox } from './lantern-plates.js';
import { glimmer } from './optics.js';

function dustBeam(group) {
  const base = new T.Vector3(8.762, 6.931, 6.522);
  const p = [],
    v = [],
    idx = [];
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 4; i++) {
      const a = i === 1 || i === 2 ? 1 : -1,
        b = i < 2 ? -1 : 1;
      p.push(j * 1.994, 0.244 * j + a * (j ? 0.608 : 0.043), b * (j ? 1.277 : 0.046));
      const u = j ? 0.077 : 0.89;
      v.push(u, u * 0.76, u * 0.38);
      if (!j) idx.push(i, i + 4, (i + 1) % 4, (i + 1) % 4, ((i + 1) % 4) + 4, i + 4);
    }
  const body = new T.BufferGeometry();
  body.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  body.setAttribute('color', new T.Float32BufferAttribute(v, 3));
  body.setIndex(idx);
  const style = { transparent: true, toneMapped: false, depthWrite: false, blending: T.AdditiveBlending };
  const cone = new T.Mesh(
    body,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, opacity: 0.153, ...style }),
  );
  cone.position.copy(base);
  group.add(cone);
  const sprite = glimmer(group, 0xffda9d, 6, 0.403);
  sprite.position.copy(base);
  sprite.position.x += 0.002;
  const grains = new T.BufferGeometry();
  const xyz = new T.BufferAttribute(new Float32Array(84 * 3), 3);
  grains.setAttribute('position', xyz);
  const specks = new T.Points(
    grains,
    new T.PointsMaterial({ color: 0xffd890, size: 0.0052, opacity: 0.53, ...style }),
  );
  specks.position.copy(base);
  specks.frustumCulled = false;
  group.add(specks);
  return {
    update(t, viewing) {
      sprite.material.opacity = 0.93 + 0.038 * Math.cos(t * 17);
      cone.visible = !viewing;
      specks.material.opacity = viewing ? 0.23 : 0.57;
      for (let n = 0; n < xyz.count; n++) {
        const z = Math.sin(5.436712 * n + t * 0.091),
          y = Math.sin(2.819 * n + t * 0.127);
        const f = 0.112 + ((0.619424 * n) % 0.874);
        xyz.setXYZ(n, 1.991 * f, 0.235 * f + 0.516 * f * y, 1.218 * f * z);
      }
      xyz.needsUpdate = true;
    },
    dispose() {
      body.dispose();
      grains.dispose();
      for (const o of [cone, sprite, specks]) {
        o.material.dispose();
        o.removeFromParent();
      }
    },
  };
}
const { clamp } = T.MathUtils;
const offset = (value, max, initial) => clamp(Number.isInteger(value) ? value : initial, -max, max);
const strip = () => document.getElementById('plateControls');
const fovSpan = () => Math.max(innerHeight < 552 ? 1.05 : 0.894, 1.459 / camera.aspect);
function fixture(r) {
  const seed = r.data.seed;
  const x = offset(r.w.slideX, 232, (seed & 1 ? 1 : -1) * (113 + ((seed >>> 4) % 63)));
  const y = offset(r.w.slideY, 125, (seed & 2 ? 1 : -1) * (55 + ((seed >>> 10) % 45)));
  const mode = 1 + ((seed >>> 7) % 3);
  return { x, y, flip: r.w.flipGlass ?? !!(mode & 1), turn: r.w.turnGlass ?? !!(mode & 2) };
}
export function registration() {
  let light,
    slide,
    eye,
    position,
    shutter = -1,
    blocked = false;
  const frame = {
    eye: new T.Vector3(8.859, 7.171, 6.523),
    focus: new T.Vector3(10.759, 7.171, 6.523),
  };
  const paint = () =>
    slide.draw(Math.round(position.x), Math.round(position.y), position.flip, position.turn, shutter);
  function write(r) {
    r.w.slideX = Math.round(position.x);
    r.w.slideY = Math.round(position.y);
    r.w.flipGlass = !!position.flip;
    r.w.turnGlass = !!position.turn;
    paint();
  }
  const seat = () => !position.flip && !position.turn && Math.abs(position.x) < 9 && Math.abs(position.y) < 9;
  function pickUp(r) {
    function drag(dx, dy) {
      if ((!dx && !dy) || blocked) return;
      position.x = clamp(position.x + dx, -232, 232);
      position.y = clamp(position.y + dy, -125, 125);
      write(r);
    }
    const instrument = {
      key(code) {
        if (['KeyF', 'Escape', 'KeyM', 'KeyB', 'KeyN', 'KeyP'].includes(code)) {
          instrument.clear();
          r.ctx.save();
          return code === 'KeyF' || code === 'Escape';
        }
        if (code === 'KeyV' || code === 'Space' || code === 'KeyT') {
          if (code === 'KeyT') shutter = shutter === 1 ? -1 : shutter + 1;
          else {
            if (shutter === 0) shutter = -1;
            if (code === 'KeyV') position.flip = !position.flip;
            else position.turn = !position.turn;
          }
          clack(0.676);
          write(r);
          r.ctx.save();
        }
        return code !== 'KeyE';
      },
      move(axes, dt) {
        const s = (axes.creep ? 55 : axes.run ? 382 : 193) * dt;
        drag(axes.x * s, axes.z * s);
      },
      drag(dx, dy) {
        drag(194 * dx, 268 * dy);
      },
      dragPixels(dx, dy) {
        const k = (fovSpan() * 1000) / innerHeight;
        drag(dx * k, dy * k);
      },
      clear() {
        if (cam.device !== instrument) return;
        eye = cam.device = null;
        document.body.classList.remove('projecting');
        strip().hidden = true;
        shutter = -1;
        paint();
        r.ctx.clear();
      },
    };
    cam.device?.clear();
    eye = cam.device = instrument;
    strip().hidden = false;
    document.body.classList.add('projecting');
    clack(0.46);
  }
  const problem = {
    plates: {
      get place() {
        return position;
      },
      get glass() {
        return shutter;
      },
    },
    begin(r) {
      light = dustBeam(r.ctx.group);
      slide = imageBox(r.ctx.group);
      position = fixture(r);
      blocked = false;
      shutter = -1;
      paint();
    },
    update(r, dt, t) {
      light.update(t, !!eye);
    },
    frame() {
      if (!eye) return;
      frame.fov = (360 / Math.PI) * Math.atan(fovSpan() / 1.9);
      return frame;
    },
    prompt() {
      if (eye) return shutter === -1 ? 'Close the brass clip' : 'Open both shutters';
    },
    use(r, s) {
      if (!eye) return pickUp(r);
      if (shutter !== -1) {
        shutter = -1;
        clack(0.34);
        paint();
        return;
      }
      if (!seat()) {
        clack(0.741);
        r.ctx.save();
        return r.say([
          ['The lantern', 'The two brass pins rattle against the edge of the glass. The clip springs open.'],
        ]);
      }
      position.x = position.y = 0;
      blocked = true;
      write(r);
      sfx.pick();
      strip().hidden = true;
      r.say(
        [
          ['The lantern', 'The pins fall into place with a single click.'],
          ['Sable', 'Your bell. And look who’s sitting opposite you.'],
          ['You', 'I think I’ve seen this room before.'],
        ],
        () => r.done(s.i),
      );
    },
    stop() {
      eye?.clear();
      light?.dispose();
      slide?.dispose();
      light = slide = position = null;
    },
  };
  return {
    ...field(
      site(
        'garretLamp',
        'Fit the two plates together in the lantern',
        'Take hold of the red glass',
        null,
        'In the image on the sheet I can see the cat and the rat, face to face. Four crosses mark the same window.',
        null,
        { mark: 'slides', radius: 1.05 },
      ),
    ),
    problem,
  };
}
// Leave the exposures visible during the ensuing argument. A player can
// walk up to the sheet, even if they turned away during the conversation.
export function screening(stage) {
  let light, slide;
  return {
    ...field(stage),
    problem: {
      projection: true,
      begin(r) {
        light = dustBeam(r.ctx.group);
        slide = imageBox(r.ctx.group);
      },
      update(r, dt, t) {
        light.update(t, false);
      },
      stop() {
        light.dispose();
        slide.dispose();
      },
    },
  };
}

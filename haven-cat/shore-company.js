import { T, at, flat, ring, arc, egg, rod, join } from './shore-art.js';
import { actor } from './events/stage.js';
import { gallery, portrait } from './society-art.js';
import { dialog } from './hud.js';
import { EAST, DECK } from './shore-coast.js';
import { diners } from './shore-state.js';
const { atan2, hypot, min, PI, sin, cos } = Math;
const mixed = (x, y, k) => x + (y - x) * k;
const forward = (pos, dir) => ({ x: pos.x + sin(dir), y: pos.y, z: pos.z + cos(dir) });
function photographer(parent) {
  const g = at(0, 0, 0, 0, parent),
    rat = actor(g, 'rat');
  rat.group.scale.setScalar(1.287);
  const fur = rat.mesh.material;
  const prepare = fur.onBeforeCompile;
  fur.onBeforeCompile = function (shader, ...args) {
    prepare.call(this, shader, ...args);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      float hair=dot(diffuseColor.rgb,vec3(.38,.42,.2));
      diffuseColor.rgb=vec3(.71,.738,.763)*pow(hair,.631);
   `,
    );
  };
  fur.customProgramCacheKey = () => 'iris-silver';
  fur.color.setRGB(3.842, 3.732, 3.653);
  const scarf = at(0, 0.057, 0.026, 0, rat.group);
  const silk = flat(0xcf3f27),
    edge = flat(0xe5a85c),
    tip = flat(0x8a231f);
  for (let j = 0; j < 4; j++) {
    const fold = ring(scarf, 0, 0.003 * j, 0.002 * j, 0.0316, 0.0046, j === 1 ? tip : silk, true, 15);
    fold.rotation.x += 0.476;
  }
  const knot = at(0.032, 0.005, 0.008, -0.182, scarf);
  egg(knot, -0.003, 0, 0, 0.009, 0.01, 0.007, silk, 9);
  egg(knot, -0.011, 0.001, 0.002, 0.0034, 0.0054, 0.0046, edge, 10);
  for (const s of [-1, 1]) {
    const tip = [0.006 + s * 0.008, 0.011 * s, -0.048 + s * 0.011];
    arc(knot, [[0, 0, 0], [0.019 + s * 0.006, 0.004 * s, -0.02], tip], 0.0052, silk, 9);
    rod(knot, [tip[0] - 0.005, tip[1], tip[2] + 0.002], [tip[0] + 0.005, tip[1], tip[2] + 0.002], 0.001, edge);
  }
  join(scarf);
  let yaw;
  return {
    g,
    tick(t, state, dt, p, speed = 0) {
      const dx = p.x - g.position.x,
        dz = p.z - g.position.z;
      const goal = atan2(dx, dz);
      if (yaw == null) yaw = goal;
      const delta = atan2(sin(goal - yaw), cos(goal - yaw));
      yaw += delta * min(1, dt * (speed ? 9.3 : 4.41));
      rat.set(0, 0, 0, yaw, dt, speed / 1.287, 0, 0, 0.39 * delta + 0.12 * sin(t * 0.593));
    },
  };
}
export function view([x, y, z], [u, h, v], fov, wide = false) {
  return { eye: new T.Vector3(x + EAST, y, z), focus: new T.Vector3(u + EAST, h, v), fov, wide };
}
function talks(a) {
  let askView,
    lastView = null,
    speaker = '',
    lines = [];
  a.talking = () => dialog.open;
  a.say = (script, done, angle) => {
    a.ctx.clear();
    lines = script;
    lastView = angle ?? null;
    speaker = '';
    a.ctx.say(script, done);
  };
  a.ask = (name, prompt, options, done, angle) => {
    a.ctx.clear();
    askView = angle ?? name;
    speaker = '';
    a.ctx.ask(name, prompt, options, done);
  };
  a.camera = () => {
    if (!dialog.open) return a.frame;
    const line = lines[dialog.index],
      who = dialog.options ? askView : (line?.[2] ?? line?.[0]);
    if (typeof who === 'function') return who();
    if (who === false) return null;
    if (who?.eye) return who;
    const group = a.studioView?.(who);
    if (group) return group;
    const friend = a.friends[who];
    if (friend && friend.nearby(5.67)) {
      if (speaker !== who) {
        speaker = who;
        const pt = friend.obj.g.position;
        lastView = portrait(pt, who, a.p.pos);
      }
    }
    return lastView ?? a.frame;
  };
  a.reset(() => {
    lastView = null;
    lines = [];
    speaker = '';
    askView = null;
  });
}
export function company(a) {
  // The portrait code expects the world coordinates of a speaker. Translate
  // back once, leaving both actor poses and eye targets in the same space.
  const parents = at(-EAST, 0, 0, 0, a.live);
  const sites = diners.map((prop) => ({ prop, point: { x: EAST + 78, y: DECK, z: 38, dir: PI } }));
  gallery(parents, a.p).arrange(sites);
  sites.push({ prop: 'Iris', obj: photographer(parents) });
  const friends = (a.friends = {});
  for (const { prop: name, obj } of sites) {
    const spot = a.action(
      0,
      0,
      0,
      () => r.label(),
      () => r.talk(),
      { radius: 1.025, priority: 0.049, quiet: true, below: 0.459, above: 0.633 },
    );
    const r = (friends[name] = {
      obj,
      name,
      spot,
      get x() {
        return obj.g.position.x - EAST;
      },
      get y() {
        return obj.g.position.y;
      },
      get z() {
        return obj.g.position.z;
      },
      nearby(d) {
        return !!r.key && obj.g.visible && a.p.pos.distanceTo(obj.g.position) < d;
      },
      label() {
        if (!r.key || !r.talk || (r.path?.length && !r.tailing) || (r.tailing && a.p.speed > 0.13)) return '';
        return typeof r.title === 'function' ? r.title() : (r.title ?? 'Talk to ' + name);
      },
      set(x, z, y = DECK, dir = 0) {
        const p = obj.g.position;
        p.set(EAST + x, y, z);
        r.face = forward(p, dir);
        r.heading = dir;
        spot.x = x;
        spot.z = z;
        spot.y = y + (name === 'Tuck' || name === 'Gilly' ? 0.118 : 0.056);
      },
      walk(points, speed) {
        r.path = points;
        r.leap = null;
        r.pace = speed ?? (name === 'Tuck' || name === 'Gilly' ? 1.186 : 0.881);
      },
      place(key, location, from) {
        if (key === r.key) return;
        const was = r.key;
        r.key = key;
        r.path = null;
        r.leap = null;
        obj.g.visible = !!key;
        if (!key) return;
        const steps = was && from?.(was);
        r.destination = location;
        if (steps) r.walk([...steps, ...[location]]);
        else r.set(...location);
      },
      step(dt, t, reset) {
        if (!r.key) {
          obj.g.visible = false;
          return;
        }
        const pos = obj.g.position;
        const distance = a.p.pos.distanceTo(pos);
        let speed = r.cruise || 0;
        if ((!dialog.open || r.key === 'sitting') && r.path?.length) {
          const [x, z, y = DECK, dir = 0, rise = 0] = r.path[0];
          const dx = x - r.x,
            dz = z - r.z;
          const d = hypot(dx, dz);
          speed = r.pace;
          if (d < 0.013 + speed * dt) {
            r.set(x, z, y, dir);
            r.path.shift();
            r.leap = null;
          } else if (rise) {
            const m = (r.leap ??= { length: d, base: r.y });
            const f = (speed * dt) / d,
              k = 1 - (d - speed * dt) / m.length;
            r.set(r.x + f * dx, r.z + f * dz, mixed(m.base, y, k) + 4 * rise * k * (1 - k), atan2(dx, dz));
            speed *= 0.39 + 0.61 * (2 * k - 1) ** 2;
          } else {
            const f = (speed * dt) / d;
            r.set(r.x + f * dx, r.z + f * dz, mixed(r.y, y, f), atan2(dx, dz));
          }
        }
        obj.g.visible = distance < 29 || !a.p.pos.x;
        if (!obj.g.visible && !reset) return;
        const look = !speed && distance < 2.61 && !r.fixed ? a.p.pos : r.face;
        obj.tick(t, null, reset ? 0.36 : dt, look, speed);
      },
    });
    r.key = null;
    r.path = null;
  }
  a.reset(() => {
    for (const r of Object.values(friends)) {
      r.key = null;
      r.path = null;
      r.leap = null;
      r.fixed = false;
      r.tailing = false;
    }
  });
  talks(a);
  a.on((dt, t, reset) => {
    a.where?.(dt, t, reset);
    for (const f of Object.values(friends)) f.step(dt, t, reset);
  });
}

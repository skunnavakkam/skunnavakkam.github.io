// A trail can be followed from either end. The journal names only the last
// place the animal was actually seen. Compare impressions in the world.
import { THREE as T, floors, canvasTex, colliders } from './engine.js';
import { covers } from './shapes.js';
import { places } from './sills.js';
import { site, field, resolve } from './chapters.js';
import { sfx } from './sound.js';

const { sin, PI } = Math;
const maps = new Map();
function impression(kind, colour) {
  const key = kind + colour;
  if (maps.has(key)) return maps.get(key);
  const map = canvasTex(128, 128, (c) => {
    const dot = (x, y, a, b = a, angle = 0) => {
      c.beginPath();
      c.ellipse(x, y, a, b, angle, 0, 2 * PI);
      c.fill();
    };
    c.fillStyle = '#fff';
    if (kind === 'shoe') {
      c.beginPath();
      c.roundRect(40, 12, 48, 66, 21);
      c.fill();
      c.beginPath();
      c.roundRect(43, 85, 42, 34, 13);
      c.fill();
      c.clearRect(43, 39, 42, 4);
      c.clearRect(43, 53, 42, 4);
      c.clearRect(43, 100, 42, 4);
    } else if (kind === 'rat') {
      dot(62, 76, 18, 17);
      dot(57, 92, 11, 14);
      for (let a = -2; a <= 2; a++) dot(62 + a * 19, 32 + 6 * a * a, 5.81, 18, 0.42 * a);
    } else if (kind === 'wheel') {
      c.fillRect(54, 2, 20, 124);
      for (let i = 2; i < 126; i += 14) c.clearRect(54, i, 18, 4);
    } else {
      dot(64, 86, 23, 18);
      dot(46, 91, 16, 14, 0.31);
      dot(81, 91, 16, 14, -0.31);
      dot(64, 74, 17);
      for (let k = 0; k < 4; k++) {
        const a = k - 1.5;
        if (kind !== 'nick' || k !== 1) dot(64 + 23 * a, 33 + a * a * 9.25, 10, 15, 0.29 * a);
      }
      if (kind === 'thumb') dot(109, 81, 9, 12, 0.54);
    }
    // Wear away the edges, keeping the little identifying marks legible.
    for (let i = 0; i < 968; i++) {
      const x = 62 * (1 + sin(i * 282.37)),
        y = 62 * (1 + sin(i * 11.318));
      c.clearRect(x, y, 1.65, 1.67);
    }
  });
  const m = new T.MeshBasicMaterial({
    map,
    color: colour,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  maps.set(key, m);
  return m;
}
const xyz = (p) => (typeof p === 'string' ? [places[p].x, places[p].z] : p);
function impressions(parent, trail) {
  const { path, kind = 'cat', colour = 0xf4d59f, scale = 1, flip = false } = trail;
  const shoe = kind === 'shoe',
    wheel = kind === 'wheel',
    rat = kind === 'rat';
  const width = (shoe ? 0.334 : wheel ? 0.123 : rat ? 0.078 : 0.11) * scale;
  const stride = (shoe ? 0.634 : wheel ? 0.126 : rat ? 0.129 : 0.243) * scale;
  const gap = shoe ? 0.091 : wheel ? 0.164 : rat ? 0.028 : 0.045;
  const pairs = path.map(xyz);
  const bands = new Map(),
    m = new T.Matrix4();
  let step = 0,
    rem = 0;
  const nearby = colliders.filter((c) => c.top > 0.015 && c.top < 0.6 && c.bot < 0.3);
  for (let i = 1; i < pairs.length; i++) {
    const [x, z] = pairs[i - 1],
      [u, v] = pairs[i];
    const d = Math.hypot(x - u, z - v);
    if (!d) continue;
    const dx = (u - x) / d,
      dz = (v - z) / d;
    while (rem <= d) {
      const dist = rem;
      for (const side of wheel ? [-1, 1] : [step % 2 ? -1 : 1]) {
        const px = x + dx * dist + side * gap * dz,
          pz = z + dz * dist - side * gap * dx;
        let h = 0;
        for (const f of floors) if (f.x1 <= px && f.x2 >= px && f.z1 <= pz && f.z2 >= pz) h = Math.max(h, f.y);
        for (const c of nearby) if (covers(c, px, pz)) h = Math.max(h, c.top);
        const name = kind === 'thumb' && side > 0 ? 'cat' : kind;
        const list = bands.get(name) || [];
        const angle = Math.atan2(-dx, -dz) + (flip ? PI : 0) + (wheel ? 0 : sin(step * 6.1) * 0.17);
        m.makeRotationY(angle);
        m.setPosition(px, h + 0.002, pz);
        list.push(m.clone());
        bands.set(name, list);
      }
      step++;
      rem += stride * (wheel ? 1 : 1 + 0.115 * sin(step * 2.54));
    }
    rem -= d;
  }
  const result = [];
  for (const [name, list] of bands) {
    const g = new T.PlaneGeometry(width, width).rotateX(-PI / 2);
    const prints = new T.InstancedMesh(g, impression(name, colour), list.length);
    list.forEach((mat, i) => prints.setMatrixAt(i, mat));
    parent.add(prints);
    result.push(prints);
  }
  return result;
}

export function trail({ title, start, rule, paths, ends, note, record }) {
  let prints = [];
  const h = xyz(start);
  const sites = ends.map(([spot, label, prop, , , extra], i) =>
    site(spot, i ? null : title, label, prop, note, null, { area: h, range: 2.1, ...extra }),
  );
  return {
    ...field(...sites),
    need: 1,
    problem: {
      traces: ends,
      begin(r) {
        prints = resolve(paths, r).flatMap((o) => impressions(r.ctx.group, o));
      },
      stop() {
        for (const mesh of prints) {
          mesh.removeFromParent();
          mesh.geometry.dispose();
          mesh.dispose();
        }
        prints = [];
      },
      notes: (r) => [resolve(rule, r)],
      use(r, s) {
        const [, , , reply, yes] = ends[s.i];
        const correct = resolve(yes, r);
        if (correct) {
          if (record) r.d[record] = correct === true ? s.i : correct;
          sfx.pick();
          r.say(reply, () => r.done(s.i));
        } else {
          r.w.seen = (r.w.seen || 0) | (1 << s.i);
          r.save();
          r.say(reply);
        }
      },
    },
  };
}

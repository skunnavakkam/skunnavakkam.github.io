// A measured baseline on the roof. The distant sources have a direction
// only. One has a real position over the Hall. Moving to the other tube
// changes its direction by a measurable amount. Allow either order.
import { THREE as T } from './engine.js';
import { eyepiece, glimmer, bearing, fromAngles } from './optics.js';
import { found } from './chapters.js';

const lamps = [
  ['Cinder', 76, 11.35, 0xff7757, 6],
  ['Flax', 81, 18.2, 0xffdf9a, 4],
  ['Ice', 86, 8.45, 0x6feaff, 8],
  ['Lilac', 90, 15, 0xe999ff, 5],
];
const points = [12.585, 14.998].map((z) => new T.Vector3(-14.79, 9.779, z - 0.068));
const plates = ['North', 'South'];
const key = (i) => 'chart' + i;
export const stars = lamps.map(([n]) => n);
export const intruder = (r) => ((r.data.seed >>> 4) + r.data.seed) % 4;
const reach = (r) => 18.53 + ((r.data.seed >>> 8) % 4) * 0.61;
const sky = (r, i, j) => {
  const ray = fromAngles(lamps[j][1], lamps[j][2]);
  return j === intruder(r)
    ? points[0].clone().addScaledVector(ray, reach(r))
    : points[i].clone().addScaledVector(ray, 76);
};
export const fromKite = (data) => {
  const r = { data },
    j = intruder(r);
  return { point: sky(r, 0, j), color: lamps[j][3] };
};
const direction = (r, i, j) => bearing(sky(r, i, j).sub(points[i]));
export const track = (r, i, j) =>
  direction(r, i, j)
    .map((x) => x.toFixed(1) + '°')
    .join(' / ');
const book = (r, i, mask = 15) =>
  plates[i] +
  ' glass · ' +
  lamps.flatMap(([name], j) => (mask & (1 << j) ? [name + ' ' + track(r, i, j)] : [])).join(' · ');
const readings = (r, i) => (r.w[key(i)] ?? 0) & 15;

export function parallax() {
  let light = null,
    flares = [],
    stars = [],
    scope = null,
    side = 0;
  const populate = (r) => {
    light = new T.Group();
    r.ctx.group.add(light);
    flares = lamps.map((a) => glimmer(light, a[3], a[4], 1));
    // The fainter field around the four targets, normally lost in the haze.
    const bg = [];
    for (let k = 0; k < 271; k++) {
      const x = 51 + 64 * ((k * 0.4673221) % 1),
        y = 6 + 28 * ((k * 0.1913493) % 1);
      const p = fromAngles(x, y).multiplyScalar(83);
      bg.push(...p.toArray());
    }
    stars = new T.Points(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(bg, 3)),
      new T.PointsMaterial({
        size: 1.42,
        opacity: 0.583,
        sizeAttenuation: false,
        transparent: true,
        color: 0xc4dafa,
        depthWrite: false,
        fog: false,
      }),
    );
    light.add(stars);
  };
  const locate = (r) => {
    stars.position.copy(points[side]);
    for (const [j, ray] of flares.entries()) {
      const p = sky(r, side, j);
      const size = points[side].distanceTo(p) * 0.045;
      ray.position.copy(p);
      ray.scale.set(size, size, 1);
    }
  };
  const match = (r) => {
    if (!scope) return -1;
    return lamps.findIndex((_, j) => {
      const [x, y] = direction(r, side, j);
      return Math.hypot(x - scope.az, y - scope.alt) < 0.996;
    });
  };
  const device = (r, i) => {
    side = i;
    locate(r);
    const eye = points[i];
    return eyepiece({
      eye,
      name: plates[i] + ' glass',
      az: 82,
      alt: 12,
      span: 30,
      ranges: [64, 99, 1.65, 24],
      leave() {
        scope = null;
        r.ctx.clear();
      },
      graticule(g) {
        const mask = readings(r, side);
        for (let j = 0; j < 4; j++) {
          const a = (j - 1.5) * 0.214;
          g.save();
          g.rotate(a);
          g.translate(0, -405);
          g.strokeStyle = '#e7d493';
          g.fillStyle = '#fff1c1';
          g.lineWidth = 2.4;
          g.rotate(Math.PI / 4);
          g.strokeRect(-7, -7, 14, 14);
          if (mask & (1 << j)) g.fillRect(-7, -7, 14, 14);
          g.restore();
        }
      },
    });
  };
  const putDown = () => {
    scope?.clear();
    scope = null;
  };
  const problem = {
    parallax: {
      direction,
      lamps,
      get aim() {
        return scope ? [scope.az, scope.alt] : null;
      },
    },
    begin(r) {
      populate(r);
      locate(r);
    },
    update(r, dt, t) {
      stars.visible = !!scope;
      for (const [j, ray] of flares.entries()) {
        ray.material.opacity =
          (scope ? 1 : 0.85) * (0.84 + 0.143 * Math.cos(3 * t + j) + 0.115 * Math.sin(6 * t + j));
      }
    },
    stop() {
      putDown();
      light?.removeFromParent();
      for (const ray of flares) ray.material.dispose();
      stars?.geometry?.dispose();
      stars?.material?.dispose();
      light = null;
      flares = [];
      stars = null;
    },
    frame() {
      return scope?.frame();
    },
    prompt(r) {
      if (!scope) return;
      const j = match(r);
      return j === -1 ? 'Take a bearing' : (readings(r, side) & (1 << j) ? 'Read ' : 'Mark ') + lamps[j][0];
    },
    use(r, s) {
      if (!scope) {
        scope = device(r, s.i);
        return;
      }
      const j = match(r);
      if (j < 0) {
        scope.blank();
        return;
      }
      const i = side;
      const mask = readings(r, i) | (1 << j);
      r.w[key(i)] = mask;
      scope.mark();
      if (mask !== 15) return r.ctx.save();
      putDown();
      r.say(
        [
          ['The setting circles', book(r, i)],
          [
            'You',
            readings(r, 1 - i) === 15
              ? 'Same hour. Same scale. A different patch of sky.'
              : 'I’ve scratched all four readings in the margin of the chart.',
          ],
        ],
        () => r.done(i),
      );
    },
    notes(r) {
      const out = [];
      for (let i = 0; i < 2; i++) if (readings(r, i) && !r.w['done' + i]) out.push(book(r, i, readings(r, i)));
      return out;
    },
  };
  return {
    sites: ['nightBox', 'glassEye'].map((at, i) =>
      found(
        at,
        'Take four bearings at the ' + plates[i].toLowerCase() + ' glass',
        'Look through the ' + plates[i].toLowerCase() + ' glass',
        'dial',
        (r) => book(r, i),
        null,
        { radius: 0.912 },
      ),
    ),
    problem,
  };
}

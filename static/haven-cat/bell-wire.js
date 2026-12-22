import { field, site, resolve } from './chapters.js';
import { chime, clack, sfx } from './sound.js';
import { THREE as T, canvasTex, box, cyl, mat, flat } from './engine.js';
import { at, rod, mesh, turned } from './details.js';
import { sphere } from './events/stage.js';

const plates = new Map();
function plaque(name) {
  if (!plates.has(name)) {
    const map = canvasTex(512, 132, (c) => {
      c.fillStyle = '#173234';
      c.fillRect(0, 0, 512, 132);
      c.strokeStyle = '#bc985c';
      c.lineWidth = 5;
      c.strokeRect(8, 8, 496, 116);
      c.fillStyle = '#fff6d7';
      c.textAlign = 'center';
      c.font = 'bold 78px Georgia';
      c.fillText(name, 256, 92, 464);
    });
    plates.set(name, flat(0xffffff, { map, roughness: 0.67 }));
  }
  return plates.get(name);
}

// Each old room call has a latch. The catch rotates away from the striker,
// and a little ivory flag remains up even after the bell falls silent.
export function bellBox(g) {
  const brass = flat(0xd6a45d, { metalness: 0.52, roughness: 0.34 });
  const gilt = flat(0xffde88, { metalness: 0.39, roughness: 0.41 });
  const metal = flat(0x263335);
  const base = mat('oak', 0x733d24);
  box(g, 0.358, 0.039, 0.26, base, 0, 0, 0, 0.415);
  box(g, 0.344, 0.011, 0.242, brass, 0, 0.035, 0);
  box(g, 0.334, 0.009, 0.234, base, 0, 0.045, 0, 0.415);
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      cyl(g, 0.008, 0.009, 0.004, gilt, s * 0.15, 0.054, k * 0.105, 12);
      box(g, 0.01, 0.002, 0.002, metal, s * 0.15, 0.058, k * 0.105).rotation.y = 0.8 * s;
    }
    rod(g, [s * 0.118, 0.052, -0.078], [s * 0.118, 0.21, -0.078], 0.009, brass);
  }
  const holder = at(0, 0.158, -0.077, -0.086, g);
  box(holder, 0.278, 0.081, 0.021, base, 0, -0.04, 0, 0.304);
  const face = mesh(holder, new T.PlaneGeometry(0.264, 0.068), metal, 0, 0, 0.011);
  turned(
    g,
    -0.048,
    0.06,
    0.024,
    [
      [0.035, 0],
      [0.102, 0.004],
      [0.098, 0.011],
      [0.079, 0.022],
      [0.068, 0.058],
      [0.044, 0.077],
      [0.011, 0.081],
      [0, 0.081],
    ],
    brass,
    26,
  );
  cyl(g, 0.011, 0.017, 0.018, gilt, -0.048, 0.14, 0.024, 12);
  const arm = at(0.082, 0.067, 0.023, 0, g);
  rod(arm, [0, 0, 0], [0, 0.101, 0], 0.005, metal);
  sphere(arm, 0.022, gilt, 0, 0.092, 0);
  const flag = at(0, 0.197, -0.094, 0, g);
  const enamel = flat(0x97e8bc, { emissive: 0x219453, emissiveIntensity: 0.79 });
  box(flag, 0.137, 0.061, 0.009, brass, 0, 0, 0);
  box(flag, 0.118, 0.05, 0.01, enamel, 0, 0.006, 0);
  const button = cyl(g, 0.036, 0.032, 0.023, metal, 0.119, 0.063, 0.073, 24);
  cyl(g, 0.044, 0.042, 0.011, brass, 0.119, 0.054, 0.073, 24);
  let seen = false,
    v = 0,
    last;
  return (t, info, dt) => {
    const on = !!info?.on;
    if (last !== info?.name) face.material = plaque((last = info?.name ?? 'Call'));
    if (!seen) v = Number(on);
    else v = T.MathUtils.damp(v, Number(on), 10, dt);
    seen = true;
    arm.rotation.z = 0.388 + (on ? 0.4 : 0.08) * v + 0.65 * Math.sin(15 * v) * Math.sin(Math.PI * v);
    flag.rotation.x = (1 - v) * Math.PI;
    flag.position.y = 0.192 + 0.016 * v;
    button.material = on ? enamel : metal;
  };
}
const state = (r, start) => (Number.isInteger(r.w.ringing) ? r.w.ringing : resolve(start, r));
const bit = (i) => 1 << i;
const word = (arr, bits) => arr.filter((_, i) => bits & bit(i)).join(' · ') || 'silence';

// Operate the real levers in any order. The house keeps its state while
// investigating other things. The next call reports the circuit exactly.
export function exchange({
  title,
  stations,
  start,
  send,
  rule,
  goal,
  success,
  note,
  record,
  feedback,
  kind = 'wire',
}) {
  const labels = stations.map((s) => s[1]);
  const mask = stations.map((s) => s[2].reduce((m, i) => m | bit(i), 0));
  const get = (r) => state(r, start);
  const current = (r) => word(labels, get(r));
  const wanted = (r) => resolve(goal, r);
  const response = (r) => get(r) === wanted(r);
  const learned = (r) =>
    stations.flatMap((s, i) => (r.w.tried & bit(i) ? [labels[i] + ' lever · ' + word(labels, mask[i])] : []));
  const entries = stations.map(([spot, name, , , objective], i) =>
    site(
      spot,
      objective ?? (i === 0 ? title : null),
      (r) => name + (get(r) & bit(i) ? ' · on' : ' · off') + ' · Pull',
      'bellBox',
      null,
      null,
      { indicator: (r) => ({ name, on: !!(get(r) & bit(i)) }), form: stations[i][3], radius: 0.93 },
    ),
  );
  const [where, task, control, prop] = send;
  const action = site(where, task, control, prop ?? 'bell', note, null);
  const problem = {
    network: { mask, get, wanted },
    notes: (r) => [resolve(rule, r), ...(r.w.tried ? learned(r) : []), 'Now connected · ' + current(r)],
    use(r, s) {
      if (s.i === stations.length) {
        if (response(r)) {
          if (record) r.d[record] = r.w.pulls || 0;
          sfx.ok();
          r.say(success, () => r.done(s.i));
        } else {
          const msg = feedback?.(get(r), r) || 'Only the stations with their little flags up answer the call.';
          r.say([
            [kind === 'wire' ? 'On the line' : 'The shutters', current(r)],
            ['You', msg],
          ]);
        }
        return;
      }
      const i = s.i;
      r.w.tried = (r.w.tried || 0) | bit(i);
      r.w.pulls = (r.w.pulls || 0) + 1;
      r.w.ringing = get(r) ^ mask[i];
      r.save();
      clack(0.91);
      if (get(r) & bit(i)) chime(i % 4);
      r.tell(labels[i] + ' lever', word(labels, mask[i]), 2.8);
    },
  };
  return { ...field(...entries, action), need: 1, problem };
}

import {
  T,
  at,
  flat,
  mat,
  box,
  cyl,
  loop,
  sphere,
  turned,
  shadow,
  stage,
  max,
  rowTap,
  sin,
  laneIndex,
  codes,
  badges,
  paints,
} from './stage.js';
import { sfx, chime } from '../sound.js';
const anchor = [16.6, 0.782, 3.669],
  spacing = 0.227;
function deskBells(parent) {
  const brass = flat(0xe9b46b, { metalness: 0.58, roughness: 0.3 });
  const stand = mat('oak', 0x664432);
  box(parent, 1.043, 0.034, 0.259, stand, 0, 0.001, 0);
  box(parent, 1.022, 0.012, 0.004, brass, 0, 0.013, 0.129);
  return paints.map((color, i) => {
    const center = (i - 1.5) * spacing;
    const pad = at(center, 0.035, 0, 0, parent);
    const enamel = new T.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.049,
      roughness: 0.38,
    });
    turned(
      pad,
      0,
      0,
      0,
      [
        [0.083, 0],
        [0.094, 0.008],
        [0.094, 0.019],
        [0.086, 0.028],
        [0.077, 0.029],
        [0, 0.029],
      ],
      brass,
      24,
    );
    const cap = at(0, 0.026, 0, 0, pad);
    turned(
      cap,
      0,
      0,
      0,
      [
        [0.088, 0],
        [0.089, 0.013],
        [0.079, 0.021],
        [0.071, 0.057],
        [0.051, 0.078],
        [0.019, 0.09],
        [0, 0.09],
      ],
      enamel,
      30,
    );
    loop(cap, 0.084, 0.002, brass, 0, 0.017);
    cyl(cap, 0.012, 0.012, 0.022, brass, 0, 0.084, 0);
    sphere(cap, 0.026, brass, 0, 0.109, 0).scale.y = 0.439;
    const shade = shadow(parent, 0.264, 0.287);
    shade.position.set(center, 0.036, 0);
    return { cap, enamel, glow: 0 };
  });
}
export const echo = {
  id: 'echo',
  title: 'Room Service',
  location: 'Aumann Hall',
  anchor,
  radius: 1.015,
  vertical: 0.846,
  prompt: 'Ring for service',
  pad: codes.map((c, i) => [c, badges[i]]),
  display(g) {
    deskBells(g);
  },
  create() {
    const a = stage(anchor, [0, 0.495, 0.906], [0, 0.082, -0.035], 1.497, 44);
    const bells = deskBells(a.group);
    // The cap movement alone is just a few pixels in portrait view.
    // A short ripple marks each strike, including two on the same bell.
    for (const [i, bell] of bells.entries()) {
      const glow = new T.MeshBasicMaterial({
        color: 0xffedbc,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      });
      bell.halo = loop(a.group, 0.077, 0.004, glow, (i - 1.5) * spacing, 0.187);
      bell.halo.visible = false;
    }
    let t = 0,
      phase,
      queue,
      expert,
      step,
      beat,
      idx,
      broken,
      high,
      inputTime,
      target;
    function show() {
      phase = 'listen';
      idx = 0;
      step = 0.711;
      beat = (expert ? 0.461 : 0.586) - Math.max(0, queue.length - 4) * 0.028;
      for (const b of bells) b.glow = 0;
    }
    function addNote() {
      const i = Math.floor(Math.random() * 4);
      // Limit immediate repeats to pairs.
      queue.push(i === queue.at(-1) && i === queue.at(-2) ? (i + 2) % 4 : i);
    }
    function begin(hard) {
      expert = hard;
      queue = [];
      high = broken = 0;
      target = hard ? 10 : 8;
      for (let i = 0; i < (hard ? 5 : 3); i++) addNote();
      show();
    }
    function ring(n, bright) {
      chime(n, bright);
      bells[n].glow = 1;
    }
    function mistake() {
      broken++;
      phase = 'retry';
      step = 1.11;
      sfx.no();
    }
    function repeat(n) {
      if (phase !== 'echo' || n < 0 || n > 3) return;
      ring(n, true);
      if (n !== queue[idx]) return mistake();
      idx++;
      inputTime = 0;
      if (idx === queue.length) {
        high = idx;
        phase = 'correct';
        step = 0.82;
      }
    }
    function illuminate(dt) {
      for (const bell of bells) {
        bell.glow = max(0, bell.glow - dt * 3.786);
        bell.enamel.emissiveIntensity = 0.12 + bell.glow * 2.33;
        bell.halo.visible = bell.glow > 0;
        bell.halo.scale.setScalar(1.35 - 0.63 * bell.glow);
        bell.halo.position.y = 0.239 - 0.068 * bell.glow;
        bell.halo.material.opacity = Math.min(1, 1.55 * bell.glow);
        bell.cap.scale.y = 1 - 0.304 * bell.glow;
        bell.cap.rotation.z = 0.226 * bell.glow * sin(33 * t);
      }
    }
    function tick(dt, api) {
      t += dt;
      step -= dt;
      if (phase === 'listen' && step <= 0) {
        if (idx < queue.length) {
          ring(queue[idx++]);
          step = beat;
        } else {
          phase = 'echo';
          idx = 0;
          inputTime = 0;
        }
      } else if (phase === 'echo') {
        inputTime += dt;
        if (inputTime > (expert ? 1.86 : 2.98)) mistake();
      } else if (phase === 'correct' && step <= 0) {
        if (high === target) return api.finish(high, true, broken ? 'A good recovery.' : 'Every note in order.');
        addNote();
        show();
      } else if (phase === 'retry' && step <= 0) {
        if (broken > 1) return api.finish(high, false, 'Watch which bells light up. Start after the last note.');
        show();
      }
      illuminate(dt);
      const label = {
        listen: 'Listen…',
        echo: 'Your turn',
        correct: 'In tune!',
        retry: broken > 1 ? 'Out of tune' : 'Listen again',
      }[phase];
      const remaining = phase === 'echo' ? 1 - inputTime / (expert ? 1.86 : 2.98) : idx / queue.length;
      api.score(
        idx + ' / ' + queue.length,
        'Notes',
        broken ? 'Last chance' : 'Phrase ' + queue.length + ' / ' + target,
        label,
        remaining,
      );
    }
    return {
      ...a,
      begin,
      tick,

      press(code) {
        repeat(laneIndex(code));
      },
      tap(e) {
        repeat(rowTap(a, e, 4, spacing, 0.107));
      },
      get status() {
        return { phase, queue: [...queue], idx, high, broken, target };
      },
    };
  },
};

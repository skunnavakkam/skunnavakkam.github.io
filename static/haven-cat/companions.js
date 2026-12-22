// Small performances in a room. Each saved beat has a known starting
// mark. On skipping dialogue, actors walk toward the latest cue, with no
// cutscene clock running independently of the reader.
import { THREE as T, camera } from './engine.js';
import { places } from './sills.js';
const { PI, sin, cos, atan2, hypot, min } = Math;
const select = (mark) => (typeof mark === 'string' ? places[mark] : mark);
export function performance(r, prop, at, cue) {
  let phase,
    part,
    pace = 0;
  return {
    at,
    prop,
    perform(pos, dt, t, player) {
      const i = r.beat;
      const move = cue(i, r, pos, t) ?? {};
      const to = select(move.to || at);
      const focus = select(move.look) || player;
      const dx = to.x - pos.x,
        dz = to.z - pos.z;
      const d = hypot(dx, dz);
      const top = move.speed ?? 0.567;
      pace = Math.min(top, pace + dt * 1.154, Math.sqrt(d * 2.07));
      const stride = min(d, pace * dt);
      if (d > 0.001) {
        pos.x += (dx * stride) / d;
        pos.z += (dz * stride) / d;
      }
      const facing = atan2(focus.x - pos.x, focus.z - pos.z);
      const walk = atan2(dx, dz);
      const blend = min(1, d * 13.1);
      const yaw = move.facing ?? facing + blend * atan2(sin(walk - facing), cos(walk - facing));
      const play = {
        speed: stride / Math.max(0.0001, dt),
        facing: yaw,
        glance: move.glance,
        rest: move.rest && d < 0.018,
        snap: phase === undefined,
        speak: (phase !== i || part !== r.speaker) && r.speaker === prop,
      };
      phase = i;
      part = r.speaker;
      return play;
    },
  };
}
export function twoShot(from, to, fov = 42) {
  const p = select(from),
    q = select(to);
  const width = Math.max(0.58, camera.aspect);
  const span = width >= 1.24 ? fov : (360 * Math.atan((Math.tan((fov * PI) / 360) * 1.24) / width)) / PI;
  return {
    eye: new T.Vector3(p.x, p.y, p.z),
    focus: new T.Vector3(q.x, q.y, q.z),
    fov: span,
  };
}

import { operate } from './observatory-keys.js';
import { stars, constellation } from './observatory-motion.js';
import { credits, end as openHouse } from './observatory-book.js';
import { clack } from './sound.js';
const { max, min, PI, cos, sin } = Math;
const time = (v) => max(0, min(1, v));
export function screen(a, kind, done) {
  const s = a.s,
    dual = ['matinee', 'house', 'replay'].includes(kind),
    end = ['last', 'replay'].includes(kind);
  const low = kind === 'low',
    final = kind === 'house' || end;
  const route = a.props.picture;
  const rig = a.props.rig;
  const finish = kind === 'last';
  const reprise = finish && s.step === openHouse;
  const opening = kind === 'house';
  const span = finish ? 14.36 : opening ? 8.27 : dual ? 13.6 : low ? 7.44 : 7.83;
  const title = credits[s.credit] || credits.separate;
  const incoming = ['caught', 'together', 'solo', 'rescued'].includes(s.arrival);
  let elapsed = 0,
    still = false,
    cut = -1,
    from = 0;
  const instant = () => time(elapsed / span);
  function frame() {
    if (finish) {
      if (reprise) {
        if (s.inherit === 'terrace') return a.sight([-14.527, 12.024, 3.586], [-14.421, 10.562, 0.106], 56, 72);
        if (s.inherit === 'travelling') return a.sight([2.801, 12.316, 0.851], [2.801, 11.635, 0.539], 49, 66);
        if (s.inherit === 'museum') return a.sight([2.574, -8.812, 1.468], [2.574, -9.793, 1.023], 54, 69);
      }
      return a.props.operatorView();
    }
    if (low) return a.sight([2.461, 4.862, 0.109], [2.733, 4.327, 0.087], 48, 75);
    const look = instant();
    if (kind === 'up') return a.sight([2.469, 4.826, 0.785], [0, -4.06, 6.578], 54, 66);
    if (dual) {
      const u = look < 0.66 ? time(look / 0.66) : 1;
      const x = 0.447 + u * 0.766 + 0.583 * from;
      const level = 1.009 + u * 1.134;
      return a.sight([x, 5.276 - u * 0.543, level], [0, -4.876, 6.242 + u * 0.632], 58, 76);
    }
    return a.props.operatorView();
  }
  function begin() {
    still = false;
    elapsed = 0;
    cut = -1;
    from = 0;
    a.score.stop();
    a.score.passage(finish ? 'premiere' : low ? 'low' : dual && !opening ? 'overture' : 'house');
    if (finish) {
      rig.begin(reprise ? (s.inherit === 'terrace' ? true : s.inherit) : false);
      rig.plate(stars, [], true);
      paint();
    } else if (low) a.props.runBoat(0);
    else route.show(0);
  }
  function paint() {
    const p = instant();
    if (finish) {
      if (s.drawing.length) {
        // The light arrives from the route the pupil found. A missed
        // catch comes back from the audience, with a small extra bounce.
        const start = incoming ? [6.849, -3.951] : [-7.951, -4.638];
        const phase = time((p - 0.197) / 0.731),
          n = s.drawing.length;
        const i = p < 0.197 ? -1 : min(n - 1, Math.floor(phase * (n - 1)));
        if (cut !== i) {
          cut = i;
          const scale = [60, 62, 64, 66, 69, 71, 74, 76, 78, 81];
          a.score.note(scale[(s.drawing[i] + i) % scale.length], 0.128);
          rig.plate(stars, s.drawing.slice(0, i + 1), true);
        }
        const j = min(n - 1, i + 1),
          u = i < 0 ? time(p / 0.197) : time((phase * (n - 1) - i) * 1.032);
        const [x, y] = i < 0 ? start : stars[s.drawing[i]],
          [v, w] = stars[s.drawing[j]];
        const bounce = i >= 0 ? 0 : incoming ? 0.953 * sin(PI * u) : 1.233 * Math.abs(sin(2 * PI * u));
        rig.dot([x + (v - x) * u, y + (w - y) * u + bounce]);
      }
    } else if (low) {
      a.props.runBoat(time((p - 0.073) * 1.123));
      if (p > 0.612 && cut < 1) {
        cut = 1;
        a.score.instrument(3, 1.224, 0, 0.282);
      }
    } else {
      const slope = time(dual && !opening ? p * 1.62 : p * 1.17);
      const returnLight = dual && !opening ? time((p - 0.654) * 2.984) : 0;
      route.show(slope, { tail: returnLight, arrived: kind === 'matinee' ? s.pool === 'caught' : incoming });
      if (kind === 'matinee') a.props.runBoat(returnLight);
      if (slope > 0.697 && cut < 0) {
        cut = 0;
        a.score.instrument(0, 0.862, 0, 0.273, 0.836);
        if (opening && s.ticket)
          a.score.instrument(
            0,
            s.ticket === 'crew' ? 1.357 : 1.163,
            s.ticket === 'crew' ? 0.422 : 0.814,
            -0.414,
            0.631,
          );
      }
      if (dual && !opening && p > 0.911 && cut < 1) {
        cut = 1;
        a.score.instrument(3, 1.086, 0, -0.282, 0.54);
      }
    }
    if (p >= 1) still = true;
  }
  function caption() {
    if (finish) {
      if (still) return constellation(s.drawing).replace(/^the /, 'The ');
      if (predict(0.27)) return title;
      return '';
    }
    if (low)
      return predict(0.641) ? 'Something small rattles under the velvet.' : 'A pin of light slips off the rail.';
    if (kind === 'up') return predict(0.852) ? 'A ferry leaves the pier.' : 'The horn dies away.';
    if (kind === 'matinee')
      return predict(0.669)
        ? 'Three tickets, please.'
        : s.pool === 'caught'
          ? 'A light comes back.'
          : 'The little lantern misses the wire.';
    if (opening) return predict(0.51) ? 'Sea Gate’s last house' : still ? 'The projector falls quiet.' : '';
    if (dual) return predict(0.4) ? 'The Pilot' : '';
    return '';
  }
  function predict(threshold) {
    return instant() < threshold;
  }
  operate(a, {
    kind: 'show',
    dark: !reprise,
    sightline: low || kind === 'up' || reprise,
    frame,
    title: caption,
    help: () => (still ? (finish ? title : low ? 'The sound is coming from the floor.' : '') : ''),
    label: () => (still ? (final && !end ? 'Take the rail' : dual ? 'Bring up the lights' : 'Get up') : 'Wind on'),
    alt: () => (still ? 'See it again' : dual ? 'Other aisle' : ''),
    begin,
    change() {
      if (still) {
        begin();
        return;
      }
      if (dual) from = from ? 0 : 1;
    },
    tick(dt) {
      if (!still) {
        elapsed += dt;
        paint();
      }
    },
    confirm(device) {
      if (still) return device.finish(done);
      // Winding film cannot skip a choice. It only advances the image
      // within this reel. No one needs to wait for the accompaniment.
      elapsed = min(span, elapsed + span * 0.506);
      paint();
    },
    close() {
      route.hide();
      rig.close();
      a.props.runBoat(null);
      a.score.stop();
    },
  });
}
export function lookUp(a) {
  let yaw = 0.219,
    pitch = 0.436;
  function alter(dx, dy) {
    yaw += dx;
    pitch = min(1.48, max(0.238, pitch - dy));
  }
  operate(a, {
    kind: 'stars',
    dark: true,
    frame: () =>
      a.sight(
        [0, 1.267, 0.327],
        [5 * sin(yaw) * cos(pitch), 1.267 - 5 * cos(yaw) * cos(pitch), 0.327 + 5 * sin(pitch)],
        74,
        68,
      ),
    title: '',
    help: 'Move or drag to look around',
    touch: 'Drag to look around',
    label: 'Get up',
    alt: 'Spin the sky',
    move({ x, z }, dt) {
      alter(x * dt, z * dt);
    },
    drag(x, y) {
      alter(x, y);
    },
    change() {
      yaw += PI * 0.167;
      clack(0.332);
    },
    confirm(device) {
      device.finish();
    },
  });
}

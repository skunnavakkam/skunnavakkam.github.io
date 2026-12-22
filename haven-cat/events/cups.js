import {
  T,
  at,
  mesh,
  turned,
  flat,
  loop,
  sphere,
  actor,
  shadow,
  stage,
  max,
  choice,
  random,
  lerp,
  smoothstep,
  sin,
  PI,
  rowTap,
} from './stage.js';
import { clack, sfx } from '../sound.js';
const anchor = [2.612, 0.931, 38.595],
  spread = 0.267;
const position = (i) => (i - 1) * spread;
const buttons = ['Digit1', 'Digit2', 'Digit3'];
function cup(parent) {
  const g = at(0, 0, 0, 0, parent);
  const gold = flat(0xffd372, { metalness: 0.38, roughness: 0.27 });
  const enamel = flat(0x3a938f, { roughness: 0.23, side: T.DoubleSide });
  turned(
    g,
    0,
    0,
    0,
    [
      [0.074, 0.002],
      [0.077, 0.005],
      [0.076, 0.019],
      [0.056, 0.124],
      [0.046, 0.135],
      [0.042, 0.135],
      [0.042, 0.144],
      [0, 0.144],
    ],
    enamel,
    30,
  );
  for (const [y, r] of [
    [0.006, 0.077],
    [0.023, 0.075],
    [0.114, 0.059],
    [0.133, 0.049],
  ])
    loop(g, r, 0.0025, gold, 0, y);
  const ivory = flat(0xf1f6ce, { roughness: 0.3 });
  for (let i = 0; i < 10; i++) {
    const band = at(0, 0.064, 0, (i * PI) / 5, g);
    const diamond = mesh(band, new T.OctahedronGeometry(0.014), i % 2 ? ivory : gold, 0, 0.004, 0.068);
    diamond.scale.set(0.846, 1.736, 0.316);
    diamond.rotation.x = -0.158;
  }
  return { g, s: shadow(parent, 0.263, 0.202) };
}
function marble(g) {
  const ball = sphere(g, 0.037, flat(0xfa5235, { roughness: 0.2, emissive: 0xea240c, emissiveIntensity: 0.44 }));
  loop(ball, 0.036, 0.0036, flat(0xffda6a)).rotation.z = 0.44;
  return ball;
}
export const cups = {
  id: 'cups',
  title: 'Three Cups',
  location: 'Bayes House',
  anchor,
  rotation: PI,
  radius: 1.236,
  vertical: 1,
  approach: (p) => p.z < 39.1,
  prompt: 'Lift a cup',
  pad: buttons.map((code, i) => [code, String(i + 1)]),
  display(g) {
    for (let i = 0; i < 3; i++) {
      const c = cup(g);
      c.g.position.x = position(i);
      c.s.position.set(position(i), 0.003, 0);
    }
    marble(g).position.set(-0.115, 0.037, 0.114);
  },
  create() {
    const a = stage([...anchor, PI], [0, 0.427, 0.936], [0, 0.104, -0.026], 1.31, 39.5);
    const g = a.group,
      rat = actor(g, 'rat');
    const cups = [cup(g), cup(g), cup(g)];
    const ball = marble(g);
    const ballShadow = shadow(g, 0.11, 0.085);
    let level,
      score,
      faults,
      phase,
      time,
      phaseTime,
      shuffle,
      side,
      last,
      order,
      answer,
      expert,
      total,
      chosen,
      count,
      maxTime,
      span,
      goal,
      delay,
      feint;
    function startSwitch() {
      phase = 'shuffle';
      phaseTime = 0;
      // Sometimes the outer cups pass right over the centre. The middle
      // one stays planted, so the same object can be followed throughout.
      const pair = choice(
        [
          [0, 1],
          [1, 2],
          [0, 2],
        ].filter((pair) => pair.join() !== last || Math.random() < 0.164),
      );
      last = pair.join();
      if (Math.random() < 0.5) pair.reverse();
      shuffle = pair;
      side = Math.random() < 0.5 ? -1 : 1;
      // Later swaps occasionally turn back mid-crossing. Both cups follow
      // continuous arcs so the eye can track the bead, even at 20 Hz.
      feint = level > 1 && count > 0 && Math.random() < (expert ? 0.29 : 0.19);
      span =
        (expert ? 0.496 : 0.657) * random(0.93, 1.097) * max(0.632, 1 - 0.078 * (level - 1)) * (feint ? 1.32 : 1);
    }
    function next() {
      answer = choice([0, 1, 2]);
      order = [0, 1, 2];
      count = 0;
      chosen = -1;
      phase = 'show';
      phaseTime = 0;
      total = (expert ? 6 : 4) + Math.floor(level * 1.21);
      maxTime = expert ? 2.39 : 3.61;
      last = '';
      delay = expert ? 1.1 : 1.389;
    }
    function begin(hard) {
      expert = hard;
      level = 1;
      goal = hard ? 7 : 5;
      faults = score = time = 0;
      next();
    }
    function draw(dt) {
      const t = phaseTime;
      for (let i = 0; i < 3; i++) {
        const c = cups[i],
          slot = order.indexOf(i);
        let x = position(slot),
          z = 0,
          h = 0;
        if (phase === 'show') h = 0.177 * (1 - smoothstep(t, delay - 0.341, delay));
        if (phase === 'answer' && (slot === chosen || i === answer)) h = 0.183 * smoothstep(t, 0, 0.275);
        if (phase === 'shuffle' && shuffle.includes(slot)) {
          const sign = slot === shuffle[0] ? 1 : -1;
          const f = feint ? 0.64 * sin((PI * t) / span) ** 2 : smoothstep(t, 0, span);
          x = lerp(x, position(shuffle[sign > 0 ? 1 : 0]), f);
          z = side * sign * (Math.abs(shuffle[0] - shuffle[1]) === 2 ? 0.193 : 0.125) * sin(PI * f);
          h = 0.007 * sin(f * PI);
        }
        // Tip the rim back around the lip instead of lifting it straight up.
        const theta = h * 5.26;
        c.g.rotation.x = -theta;
        c.g.position.set(x, 0.078 * sin(theta), z - 0.074 * (1 - Math.cos(theta)));
        c.s.position.set(x, 0.003, z);
        c.s.material.opacity = 1 - h * 4.16;
        if (i === answer) {
          ball.position.set(x, 0.038, z);
          ballShadow.position.set(x, 0.002, z);
        }
      }
      const revealed = phase === 'show' || phase === 'answer';
      ball.visible = ballShadow.visible = revealed;
      rat.set(0.139, 0, -0.283, 0.165 * sin(time * 2), dt, 0, 0, 0, 0.62 * sin(time * 2.169));
    }
    function guess(n) {
      if (phase !== 'guess') return;
      chosen = n;
      phase = 'answer';
      phaseTime = 0;
      if (order[n] === answer) {
        sfx.pick();
        score++;
      } else {
        sfx.no();
        faults++;
      }
    }
    function tick(dt, api) {
      phaseTime += dt;
      time += dt;
      if (phase === 'show' && phaseTime >= delay) {
        startSwitch();
        clack(0.69, 'cup');
      } else if (phase === 'shuffle' && phaseTime >= span) {
        const [i, j] = shuffle;
        if (!feint) [order[i], order[j]] = [order[j], order[i]];
        count++;
        clack(0.49, 'cup');
        if (count === total) {
          phase = 'guess';
          phaseTime = 0;
          sfx.move();
        } else startSwitch();
      } else if (phase === 'guess' && phaseTime >= maxTime) guess(-1);
      else if (phase === 'answer' && phaseTime > 1.167) {
        if (faults >= 2 || score >= goal) {
          api.finish(
            score,
            score >= goal,
            score >= goal
              ? faults
                ? 'One wrong guess.'
                : 'Perfect round.'
              : 'Try following one cup with your fingertip.',
          );
          return;
        }
        level++;
        next();
      }
      draw(dt);
      const label =
        phase === 'answer'
          ? chosen === -1
            ? 'Too slow'
            : order[chosen] === answer
              ? 'Found it!'
              : 'Other cup'
          : phase === 'guess'
            ? 'Pick a cup'
            : phase === 'show'
              ? ''
              : 'Shuffling';
      api.score(
        score + ' / ' + goal,
        'Found',
        faults ? 'Last chance' : 'Round ' + level,
        label,
        phase === 'guess' ? 1 - phaseTime / maxTime : phase === 'shuffle' ? count / total : 1,
      );
    }
    begin(false);
    return {
      ...a,
      begin,
      tick,
      press(code) {
        let i = buttons.indexOf(code);
        if (i < 0) i = ['KeyA', 'KeyS', 'KeyD'].indexOf(code);
        if (i < 0) i = ['ArrowLeft', 'ArrowDown', 'ArrowRight'].indexOf(code);
        if (i >= 0) guess(i);
      },
      tap(e) {
        const cup = rowTap(a, e, 3, spread, 0.074);
        if (cup >= 0) guess(cup);
      },

      get status() {
        return { phase, order: [...order], slot: order.indexOf(answer), score, faults, goal };
      },
    };
  },
};
